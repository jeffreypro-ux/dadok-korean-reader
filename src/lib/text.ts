import type { VocabItem } from '@/types'

export function splitSentences(text: string) {
  return (text.match(/[^.!?！？。]+[.!?！？。]+[”"']?|[^.!?！？。]+$/g) ?? [text])
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

export function sentencePairs(ko: string, zh: string) {
  const korean = splitSentences(ko)
  const chinese = splitSentences(zh)
  const aligned = chinese.length === korean.length
  return korean.map((sentence, index) => ({
    ko: sentence,
    zh: aligned ? chinese[index] : index === 0 ? zh : '',
    isParagraph: !aligned && index === 0,
  }))
}

export function vocabForms(vocab: VocabItem[]) {
  const map = new Map<string, VocabItem>()
  vocab.forEach((item) => {
    item.forms.forEach((form) => map.set(form, item))
    if (!item.forms.length) map.set(item.lemma, item)
  })
  return map
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function highlightVocabulary(sentence: string, vocab: VocabItem[]) {
  const forms = vocabForms(vocab)
  const keys = [...forms.keys()].sort((a, b) => b.length - a.length)
  if (!keys.length) return [{ text: sentence, vocab: undefined }]
  const regex = new RegExp(`(${keys.map(escapeRegExp).join('|')})`, 'g')
  return sentence.split(regex).filter(Boolean).map((text) => ({
    text,
    vocab: forms.get(text),
  }))
}

export function tokenizeKoreanWords(sentence: string, vocab: VocabItem[]) {
  const forms = new Map<string, VocabItem>()
  vocab.forEach((item) => forms.set(item.lemma, item))
  vocab.forEach((item) => {
    item.forms.forEach((form) => {
      const words = form.match(/[가-힣]+/g) ?? []
      words.forEach((word) => {
        if (!forms.has(word)) forms.set(word, item)
      })
    })
  })

  return sentence.split(/([가-힣]+)/g).filter(Boolean).map((text) => {
    const isWord = /^[가-힣]+$/.test(text)
    return {
      text,
      isWord,
      vocab: isWord ? forms.get(text) : undefined,
    }
  })
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric' }).format(new Date(date))
}

export function formatDue(date: string) {
  const diff = new Date(date).getTime() - Date.now()
  if (diff <= 0) return '现在到期'
  const minutes = Math.ceil(diff / 60000)
  if (minutes < 60) return `${minutes} 分钟后`
  const days = Math.ceil(diff / 86400000)
  return `${days} 天后`
}
