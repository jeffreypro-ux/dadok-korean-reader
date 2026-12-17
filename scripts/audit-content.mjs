import { build } from 'esbuild'

async function loadModule(entryPoint) {
  const result = await build({
    entryPoints: [entryPoint],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    logLevel: 'silent',
  })
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`)
}

const [{ seedArticles }, { sentencePairs, tokenizeKoreanWords }] = await Promise.all([
  loadModule('src/data/articles.ts'),
  loadModule('src/lib/text.ts'),
])

const errors = []
const ids = new Set()
let wordCount = 0
let sentenceCount = 0

for (const article of seedArticles) {
  if (ids.has(article.id)) errors.push(`${article.id}: 文章编号重复`)
  ids.add(article.id)
  if (!article.sourceName || !article.sourceUrl) errors.push(`${article.id}: 缺少文章来源`)
  if (!article.vocab.length) errors.push(`${article.id}: 词汇表为空`)

  for (const item of article.vocab) {
    if (!item.meaningZh.trim() || item.meaningZh.includes('暂未添加')) {
      errors.push(`${article.id}: ${item.lemma} 缺少中文释义`)
    }
  }

  article.blocks.forEach((block, blockIndex) => {
    const pairs = sentencePairs(block.ko, block.zh)
    pairs.forEach((pair, sentenceIndex) => {
      sentenceCount += 1
      if (pair.isParagraph || !pair.zh) {
        errors.push(`${article.id}: 第 ${blockIndex + 1} 段第 ${sentenceIndex + 1} 句翻译未对齐`)
      }
      for (const part of tokenizeKoreanWords(pair.ko, article.vocab)) {
        if (!part.isWord) continue
        wordCount += 1
        if (!part.vocab?.meaningZh) errors.push(`${article.id}: ${part.text} 没有中文释义`)
      }
    })
  })
}

if (seedArticles.length < 10) errors.push(`内置文章只有 ${seedArticles.length} 篇，不足 10 篇`)
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`内容检查通过：${seedArticles.length} 篇文章，${sentenceCount} 个句次，${wordCount} 个词次，全部具备中文释义和逐句翻译。`)
