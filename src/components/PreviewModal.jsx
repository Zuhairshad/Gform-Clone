import { useEffect, useMemo, useState } from 'react'
import { X } from 'lucide-react'

function validate(q, v) {
  if (!isVisible(q)) return true
  if (q.required) {
    if (Array.isArray(v)) { if (v.length === 0) return false }
    else if (!v || String(v).trim().length === 0) return false
  }
  if (q.type === 'shortText' && q.validations) {
    const { pattern, minLen } = q.validations
    if (minLen && String(v||'').length < Number(minLen)) return false
    if (pattern) { try { if (!new RegExp(pattern).test(String(v||''))) return false } catch {} }
    if (q.inputType === 'email') { if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return false }
    if (q.inputType === 'number') { if (v && isNaN(Number(v))) return false }
  }
  return true
}

// logic helper (defined below after function component to access answers via closure)
let isVisible = () => true

function pipe(text, answers, questions) {
  if (!text) return ''
  return text.replace(/\{\{(.*?)\}\}/g, (_, token) => {
    const key = token.trim()
    const q = questions.find(x => x.id === key || (x.prefillKey && x.prefillKey === key))
    const v = q ? answers[q.id] : null
    if (Array.isArray(v)) return v.join(', ')
    if (typeof v === 'object' && v) return v.name || ''
    return v || ''
  })
}

export default function PreviewModal({ open, onClose, form, onSubmitResponse }) {
  const [answers, setAnswers] = useState({})
  const [sectionIndex, setSectionIndex] = useState(0)
  const [startAt, setStartAt] = useState(null)
  const [captcha, setCaptcha] = useState({ a: 0, b: 0, ans: '' })
  const [shuffled, setShuffled] = useState({ questions: {}, options: {} })

  useEffect(() => {
    if (!open) return
    setAnswers({})
    setSectionIndex(0)
    setStartAt(Date.now())
    if (form.settings?.captcha) {
      const a = Math.floor(Math.random()*9)+1, b = Math.floor(Math.random()*9)+1
      setCaptcha({ a, b, ans: '' })
    }
    // shuffle calc
    const qOrder = {}
    const optOrder = {}
    form.sections.forEach(sec => {
      const ids = sec.questions.map(q => q.id)
      qOrder[sec.id] = form.settings?.shuffleQuestions ? ids.sort(()=>Math.random()-0.5) : ids
      sec.questions.forEach(q => {
        if (['multipleChoice','checkboxes','dropdown'].includes(q.type)) {
          const idxs = (q.options||[]).map((_,i)=>i)
          optOrder[q.id] = form.settings?.shuffleOptions ? idxs.sort(()=>Math.random()-0.5) : idxs
        }
      })
    })
    setShuffled({ questions: qOrder, options: optOrder })
  }, [open])

  // prefill from URL
  useEffect(() => {
    if (!open) return
    const params = new URLSearchParams(location.search)
    const allQs = form.sections.flatMap(s => s.questions)
    const next = {}
    allQs.forEach(q => {
      const key = q.prefillKey
      if (key && params.has(key)) next[q.id] = params.get(key)
    })
    setAnswers(a => ({ ...next, ...a }))
  }, [open])

  if (!open) return null

  // date window check
  const now = new Date()
  if (form.settings?.openAt && now < new Date(form.settings.openAt)) {
    return <Blocked onClose={onClose} msg="This form isn’t accepting responses yet." />
  }
  if (form.settings?.closeAt && now > new Date(form.settings.closeAt)) {
    return <Blocked onClose={onClose} msg="This form is no longer accepting responses." />
  }

  const sections = form.sections || []
  const questionsFlat = sections.flatMap(s => s.questions)

  // logic evaluator closure
  isVisible = (q) => {
    const rules = q.logic?.when || []
    if (!rules.length) return true
    return rules.every(r => {
      const v = answers[r.qid]
      if (r.op === 'equals') return String(v) === r.value
      if (r.op === 'not_equals') return String(v) !== r.value
      if (r.op === 'contains') return Array.isArray(v) ? v.includes(r.value) : String(v||'').includes(r.value)
      if (r.op === 'gt') return Number(v) > Number(r.value)
      if (r.op === 'lt') return Number(v) < Number(r.value)
      return true
    })
  }

  const currentSection = sections[sectionIndex]
  const currentIds = shuffled.questions[currentSection.id] || currentSection.questions.map(q=>q.id)
  const currentQs = currentIds.map(id => currentSection.questions.find(q => q.id===id)).filter(q => isVisible(q))

  const isSectionValid = currentQs.every(q => validate(q, answers[q.id]))

  const handleChange = (qid, value) => setAnswers(a => ({ ...a, [qid]: value }))

  const handleNext = () => { if (!isSectionValid) return; if (sectionIndex < sections.length - 1) setSectionIndex(i => i + 1) }

  const onSubmit = () => {
    if (form.settings?.captcha) {
      if (Number(captcha.ans) !== (captcha.a + captcha.b)) return
    }
    onSubmitResponse(answers, { durationMs: Date.now() - (startAt||Date.now()) })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-x-0 top-6 mx-auto max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold">Form Preview</h3>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 max-h-[70vh] overflow-auto">
          <div className="flex items-center gap-3">
            {form.logo && <img src={form.logo} alt="logo" className="h-10 w-10 rounded-lg object-cover" />}
            <div>
              <h1 className="text-2xl font-bold">{form.title || 'Untitled form'}</h1>
              {form.description && <p className="text-slate-600 dark:text-slate-300">{pipe(form.description, answers, questionsFlat)}</p>}
            </div>
          </div>

          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div className="h-2 bg-brand-600" style={{ width: `${Math.round(((sectionIndex) / sections.length) * 100)}%` }} />
          </div>

          {(currentSection?.title) && <h2 className="font-semibold">{pipe(currentSection.title, answers, questionsFlat)}</h2>}
          {(currentSection?.description) && <p className="text-sm text-slate-500">{pipe(currentSection.description, answers, questionsFlat)}</p>}

          {currentQs.map((q) => (
            <div key={q.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-medium">{pipe(q.title, answers, questionsFlat) || 'Untitled question'}</span>
                {q.required && <span className="text-xs text-rose-600">*</span>}
              </div>
              {q.help && <div className="text-sm text-slate-500">{pipe(q.help, answers, questionsFlat)}</div>}

              {q.type === 'shortText' && (<input type={q.inputType||'text'} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none" onChange={(e)=>handleChange(q.id, e.target.value)} />)}
              {q.type === 'paragraph' && (<textarea className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none" rows={4} onChange={(e)=>handleChange(q.id, e.target.value)} />)}
              {q.type === 'multipleChoice' && (
                <div className="space-y-2">
                  {(q.options || []).map((opt, idx) => {
                    const order = shuffled.options[q.id] || (q.options||[]).map((_,i)=>i)
                    const realIdx = order[idx]
                    const label = (q.options||[])[realIdx]
                    return (
                      <label key={idx} className="flex items-center gap-2">
                        <input type="radio" name={q.id} className="accent" onChange={()=>handleChange(q.id, label)} />
                        <span>{label || `Option ${realIdx+1}`}</span>
                      </label>
                    )
                  })}
                </div>
              )}
              {q.type === 'checkboxes' && (
                <div className="space-y-2">
                  {(q.options || []).map((opt, idx) => {
                    const order = shuffled.options[q.id] || (q.options||[]).map((_,i)=>i)
                    const realIdx = order[idx]
                    const label = (q.options||[])[realIdx]
                    return (
                      <label key={idx} className="flex items-center gap-2">
                        <input type="checkbox" className="accent" onChange={(e)=>{
                          const prev = Array.isArray(answers[q.id]) ? answers[q.id] : []
                          if (e.target.checked) handleChange(q.id, [...prev, label])
                          else handleChange(q.id, prev.filter(x => x !== label))
                        }} />
                        <span>{label || `Option ${realIdx+1}`}</span>
                      </label>
                    )
                  })}
                </div>
              )}
              {q.type === 'dropdown' && (
                <select className="w-56 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none" onChange={(e)=>handleChange(q.id, e.target.value)}>
                  <option value="">Select...</option>
                  {(q.options || []).map((opt, idx) => {
                    const order = shuffled.options[q.id] || (q.options||[]).map((_,i)=>i)
                    const realIdx = order[idx]
                    return <option key={idx} value={(q.options||[])[realIdx]}>{(q.options||[])[realIdx]}</option>
                  })}
                </select>
              )}
              {q.type === 'date' && (<input type="date" className="w-56 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none" onChange={(e)=>handleChange(q.id, e.target.value)} />)}
              {q.type === 'time' && (<input type="time" className="w-40 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none" onChange={(e)=>handleChange(q.id, e.target.value)} />)}
              {q.type === 'file' && (<input type="file" className="block" onChange={async (e)=>{ const f=e.target.files?.[0]; if(!f)return; const data=await f.arrayBuffer(); const b64=btoa(String.fromCharCode(...new Uint8Array(data))); handleChange(q.id, { name:f.name,size:f.size,type:f.type,data:b64 }) }} />)}
              {q.type === 'linear' && (<div className="flex items-center gap-2"><span className="text-sm text-slate-500">{q.minLabel||'Low'}</span><input type="range" min="1" max={q.scale||5} defaultValue={Math.ceil((q.scale||5)/2)} onChange={(e)=>handleChange(q.id, Number(e.target.value))} className="flex-1"/><span className="text-sm text-slate-500">{q.maxLabel||'High'}</span></div>)}
              {q.type === 'matrix' && (
                <div className="overflow-auto">
                  <table className="w-full border border-slate-200 dark:border-slate-700 text-sm">
                    <thead><tr><th className="p-2 border-b"></th>{(q.cols||[]).map((c,ci)=>(<th key={ci} className="p-2 border-b">{c}</th>))}</tr></thead>
                    <tbody>
                      {(q.rows||[]).map((r,ri)=>(
                        <tr key={ri}><td className="p-2 border-b">{r}</td>{(q.cols||[]).map((c,ci)=>(
                          <td key={ci} className="p-2 text-center border-b"><input type="radio" name={q.id+'-'+ri} onChange={()=>{ const prev=answers[q.id]||{}; const next={...prev,[r]:c}; handleChange(q.id,next) }} /></td>
                        ))}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}

          {form.settings?.captcha && (
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
              <div className="font-medium">Verify</div>
              <div className="flex items-center gap-2">
                <span className="text-sm">{captcha.a} + {captcha.b} = </span>
                <input className="w-24 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" value={captcha.ans} onChange={(e)=>setCaptcha({...captcha, ans:e.target.value})} />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <div className="text-sm">{sectionIndex+1} / {sections.length}</div>
          <div className="flex gap-2">
            {sectionIndex < sections.length - 1 ? (
              <button disabled={!isSectionValid} onClick={handleNext} className={`px-4 py-2 rounded-lg text-white transition ${isSectionValid ? 'bg-brand-600 hover:bg-brand-700' : 'bg-slate-400 cursor-not-allowed'}`}>Next</button>
            ) : (
              <button disabled={!isSectionValid || (form.settings?.captcha && Number(captcha.ans)!==(captcha.a+captcha.b))} onClick={onSubmit} className={`px-4 py-2 rounded-lg text-white transition ${isSectionValid && (!form.settings?.captcha || Number(captcha.ans)===(captcha.a+captcha.b)) ? 'bg-brand-600 hover:bg-brand-700' : 'bg-slate-400 cursor-not-allowed'}`}>Submit</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Blocked({ msg, onClose }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 max-w-md text-center space-y-3">
        <div className="text-lg font-semibold">{msg}</div>
        <button onClick={onClose} className="px-4 py-2 rounded-lg bg-brand-600 text-white">Close</button>
      </div>
    </div>
  )
}
