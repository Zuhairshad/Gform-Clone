import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts'

function topWords(responses, form) {
  const textAnswers = []
  const allIds = form.sections.flatMap(s => s.questions.filter(q => q.type==='paragraph' || q.type==='shortText').map(q => q.id))
  for (const r of responses) for (const id of allIds) {
    const v = r.answers[id]; if (typeof v === 'string') textAnswers.push(v.toLowerCase())
  }
  const stop = new Set(['the','a','and','is','of','to','in','it','for','on','this','that','with','as','was','are','be','at','or','we','you','i'])
  const freq = {}
  for (const sentence of textAnswers) for (const word of sentence.replace(/[^a-z0-9\s]/g,'').split(/\s+/)) {
    if (!word || stop.has(word)) continue; freq[word] = (freq[word]||0)+1
  }
  return Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([name,value])=>({name, value}))
}

export default function Responses({ form, responses }) {
  const [qFilter, setQFilter] = useState('')
  const [textFilter, setTextFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const filtered = useMemo(() => {
    return responses.filter(r => {
      const t = new Date(r.submittedAt)
      if (dateFrom && t < new Date(dateFrom)) return false
      if (dateTo && t > new Date(dateTo)) return false
      if (textFilter) {
        const blob = JSON.stringify(r.answers).toLowerCase()
        if (!blob.includes(textFilter.toLowerCase())) return false
      }
      return true
    })
  }, [responses, textFilter, dateFrom, dateTo])

  const total = filtered.length

  const typeBreakdown = useMemo(() => {
    const counts = {}
    for (const s of form.sections) for (const q of s.questions) counts[q.type] = (counts[q.type] || 0) + 1
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [form])

  const chartsByQuestion = useMemo(() => {
    const arr = []
    for (const s of form.sections) for (const q of s.questions) {
      if (!['multipleChoice', 'checkboxes', 'dropdown'].includes(q.type)) continue
      const counts = (q.options || []).map((opt) => ({
        name: opt || '—',
        value: filtered.reduce((acc, r) => {
          const ans = r.answers[q.id]
          if (!ans) return acc
          if (Array.isArray(ans)) return acc + (ans.includes(opt) ? 1 : 0)
          return acc + (ans === opt ? 1 : 0)
        }, 0)
      }))
      arr.push({ q, data: counts })
    }
    return arr
  }, [form, filtered])

  const trendData = useMemo(() => {
    const byDay = {}
    for (const r of filtered) {
      const d = new Date(r.submittedAt).toISOString().slice(0,10)
      byDay[d] = (byDay[d]||0)+1
    }
    return Object.entries(byDay).sort(([a],[b])=>a.localeCompare(b)).map(([date, count])=>({ date, count }))
  }, [filtered])

  const avgDuration = useMemo(() => {
    if (!filtered.length) return 0
    return Math.round(filtered.reduce((a,b)=>a+(b.meta?.durationMs||0),0)/filtered.length/1000)
  }, [filtered])

  const words = useMemo(()=> topWords(filtered, form), [filtered, form])

  const printResponses = () => window.print()

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 print:bg-white">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex flex-wrap gap-3 items-end">
        <div>
          <div className="text-sm text-slate-500">Total Responses</div>
          <div className="text-3xl font-bold">{total}</div>
        </div>
        <div className="ml-auto grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <input placeholder="Search text" value={textFilter} onChange={(e)=>setTextFilter(e.target.value)} className="px-3 py-2 rounded border border-slate-200 dark:border-slate-700" />
          <input type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="px-3 py-2 rounded border border-slate-200 dark:border-slate-700" />
          <input type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="px-3 py-2 rounded border border-slate-200 dark:border-slate-700" />
          <button onClick={printResponses} className="px-3 py-2 rounded border border-slate-200 dark:border-slate-700">Print</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
        <div className="text-sm text-slate-500 mb-2">Question types</div>
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={typeBreakdown}><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" /></BarChart></ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
        <div className="text-sm text-slate-500 mb-2">Responses over time</div>
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%"><LineChart data={trendData}><XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip /><Line dataKey="count" /></LineChart></ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
        <div className="text-sm text-slate-500 mb-2">Top words (open answers)</div>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={words}><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" /></BarChart></ResponsiveContainer>
        </div>
      </div>

      {chartsByQuestion.map(({ q, data }) => (
        <div key={q.id} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <div className="font-medium mb-2">{q.title || 'Question'}</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%"><BarChart data={data}><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="value" name="Responses" /></BarChart></ResponsiveContainer>
          </div>
        </div>
      ))}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
        <div className="font-semibold mb-2">Individual Responses</div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {filtered.map(r => (
            <details key={r.id} className="py-3">
              <summary className="cursor-pointer text-sm text-slate-600 dark:text-slate-300">{new Date(r.submittedAt).toLocaleString()} • ID {r.id}</summary>
              <div className="mt-3 grid sm:grid-cols-2 gap-3">
                {form.sections.flatMap(s => s.questions).map(q => (
                  <div key={q.id} className="border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                    <div className="text-xs text-slate-500">{q.title}</div>
                    <div className="text-sm break-words">
                      {(() => {
                        const v = r.answers[q.id]
                        if (v == null) return '—'
                        if (Array.isArray(v)) return v.join(', ')
                        if (typeof v === 'object') return v.name || '[file]'
                        return String(v)
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            </details>
          ))}
          {filtered.length === 0 && (<div className="text-center text-slate-600 py-6">No responses in filter.</div>)}
        </div>
      </div>
    </div>
  )
}
