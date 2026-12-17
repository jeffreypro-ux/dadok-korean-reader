import { createHash } from 'node:crypto'
import { readFile, mkdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = path.join(root, 'public', 'audio')
const manifestPath = path.join(outputDir, 'manifest.json')
const dryRun = process.argv.includes('--dry-run')

async function importTypeScript(relativePath) {
  const result = await build({
    entryPoints: [path.join(root, relativePath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    logLevel: 'silent',
  })
  const source = result.outputFiles[0].text
  return import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)
}

const [{ seedArticles }, { sentencePairs, tokenizeKoreanWords }] = await Promise.all([
  importTypeScript('src/data/articles.ts'),
  importTypeScript('src/lib/text.ts'),
]).catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})

const entries = new Map()
function addText(text) {
  const normalized = text.trim()
  if (!normalized || entries.has(normalized)) return
  const id = createHash('sha256').update(normalized).digest('hex').slice(0, 20)
  entries.set(normalized, `${id}.mp3`)
}

for (const article of seedArticles) {
  addText(article.blocks.map((block) => block.ko).join(' '))
  for (const block of article.blocks) {
    for (const sentence of sentencePairs(block.ko, block.zh)) {
      addText(sentence.ko)
      for (const part of tokenizeKoreanWords(sentence.ko, article.vocab)) {
        if (part.isWord) addText(part.text)
      }
    }
  }
  for (const vocab of article.vocab) {
    addText(vocab.lemma)
    vocab.forms.forEach(addText)
  }
}

let previousManifest = {}
try {
  previousManifest = JSON.parse(await readFile(manifestPath, 'utf8'))
} catch {
  // First generation.
}

async function exists(filePath) {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

const pending = []
for (const [text, filename] of entries) {
  if (previousManifest[text] !== filename || !(await exists(path.join(outputDir, filename)))) {
    pending.push({ text, filename })
  }
}
const pendingCharacters = pending.reduce((sum, item) => sum + item.text.length, 0)
console.log(`内置文章 ${seedArticles.length} 篇，共 ${entries.size} 段唯一文本。`)
console.log(`已缓存 ${entries.size - pending.length} 个，待生成 ${pending.length} 个，预计消耗 ${pendingCharacters} 字符。`)

if (dryRun) process.exit(0)
if (!pending.length) {
  console.log('所有语音均已缓存，无需调用 API。')
  process.exit(0)
}
if (pendingCharacters > 18000) {
  throw new Error(`待生成字符数 ${pendingCharacters} 超过 18000 的安全上限，已停止，未调用 API。`)
}

const config = JSON.parse(await readFile(path.join(root, 'tts.local.json'), 'utf8'))
if (!config.apiKey || config.apiKey.includes('粘贴')) throw new Error('请先在 tts.local.json 中填写 API Key')
await mkdir(outputDir, { recursive: true })

async function synthesize(text) {
  const voiceId = encodeURIComponent(config.voiceId)
  const response = await fetch(`https://voice.cn-beijing.volces.com/api/v3/text-to-speech/${voiceId}/streaming`, {
    method: 'POST',
    headers: {
      'X-Api-Key': config.apiKey,
      'Content-Type': 'application/json',
      'X-Request-Id': crypto.randomUUID(),
    },
    body: JSON.stringify({
      text,
      model_id: config.model,
      language_code: 'ko',
      output_format: { format: 'mp3', sample_rate: 24000, bit_rate: 64000 },
    }),
    signal: AbortSignal.timeout(60000),
  })
  const body = await response.text()
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${body.slice(0, 500)}`)

  const chunks = []
  for (const line of body.split(/\r?\n/)) {
    if (!line.trim()) continue
    const event = JSON.parse(line)
    if (event.event === 'audio' && event.audio) chunks.push(Buffer.from(event.audio, 'base64'))
    if (event.event === 'error') throw new Error(JSON.stringify(event.error))
  }
  const audio = Buffer.concat(chunks)
  if (!audio.length) throw new Error('接口未返回音频')
  return audio
}

const manifest = { ...previousManifest }
let completed = 0
let cursor = 0
let manifestWrite = Promise.resolve()
function saveManifest() {
  manifestWrite = manifestWrite.then(() => writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8'))
  return manifestWrite
}

async function worker() {
  while (cursor < pending.length) {
    const item = pending[cursor]
    cursor += 1
    const audio = await synthesize(item.text)
    await writeFile(path.join(outputDir, item.filename), audio)
    manifest[item.text] = item.filename
    await saveManifest()
    completed += 1
    console.log(`[${completed}/${pending.length}] ${item.text.slice(0, 45)}`)
  }
}

await Promise.all(Array.from({ length: 3 }, () => worker()))
await manifestWrite
console.log(`完成：新增 ${completed} 个音频，清单共 ${Object.keys(manifest).length} 项。`)
