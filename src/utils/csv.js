export function toCSV(form, responses) {
  const questions = form.sections.flatMap(s => s.questions)
  const headers = ['ResponseID','SubmittedAt', ...questions.map(q => q.title || q.id)]
  const rows = responses.map(r => {
    const ans = questions.map(q => {
      const v = r.answers[q.id]
      if (Array.isArray(v)) return '"'+v.join('; ')+'"'
      if (typeof v === 'object' && v && v.name) return v.name
      return v != null ? String(v).replaceAll('"','""') : ''
    })
    return [r.id, r.submittedAt, ...ans]
  })
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
}
