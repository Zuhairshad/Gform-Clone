export async function suggestQuestions(contextText) {
  const url = import.meta.env.VITE_AI_API_URL
  const key = import.meta.env.VITE_AI_API_KEY
  if (url && key) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
        body: JSON.stringify({ prompt: `Suggest 5 survey questions for: ${contextText}` })
      })
      const data = await res.json()
      if (Array.isArray(data?.questions)) return data.questions
      if (typeof data?.text === 'string') return data.text.split('\n').filter(Boolean).slice(0,5)
    } catch {}
  }
  // fallback
  return [
    'How satisfied are you overall?',
    'What did you like the most?',
    'What can we improve?',
    'How likely are you to recommend us?',
    'Any additional comments?'
  ]
}
