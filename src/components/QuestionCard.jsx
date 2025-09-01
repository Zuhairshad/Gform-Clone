import { useMemo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Copy, Trash, Plus, Circle, Square, CalendarDays, ChevronDown, Clock, Upload } from 'lucide-react'

function OptionEditor({ options, onChange }) {
  return (
    <div className="space-y-2">
      {options.map((opt, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <div className="text-slate-400"><Square className="h-4 w-4" /></div>
          <input value={opt} onChange={(e)=>onChange(idx, e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none bg-white dark:bg-slate-900" placeholder={`Option ${idx+1}`} />
        </div>
      ))}
      <button onClick={()=>onChange(options.length,'')} className="inline-flex items-center gap-2 text-sm text-brand-600 hover:underline">
        <Plus className="h-4 w-4" /> Add option
      </button>
    </div>
  )
}

export default function QuestionCard({
  q, index, isActive, onUpdate, onDuplicate, onDelete, onToggleRequired, setActive, isQuiz, questionsBefore
}) {
  const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({ id: q.id })
  const style = { transform: CSS.Transform.toString(transform), transition }
  const typeBadge = useMemo(() => ({
    shortText: 'Short answer', paragraph: 'Paragraph', multipleChoice: 'Multiple choice', checkboxes: 'Checkboxes',
    dropdown: 'Dropdown', date: 'Date', time: 'Time', file: 'File upload', linear: 'Linear scale', matrix: 'Grid / Matrix'
  }[q.type] || 'Question'), [q.type])

  const validations = q.validations || {}

  const logic = q.logic || { when: [], action: 'show' } // when all met, show else hide

  const addLogicRow = () => onUpdate(q.id, { logic: { ...logic, when: [...logic.when, { qid: '', op: 'equals', value: '' }] } })
  const updateLogicRow = (i, patch) => {
    const next = [...logic.when]
    next[i] = { ...next[i], ...patch }
    onUpdate(q.id, { logic: { ...logic, when: next } })
  }
  const removeLogicRow = (i) => {
    const next = logic.when.filter((_,idx)=>idx!==i)
    onUpdate(q.id, { logic: { ...logic, when: next } })
  }

  return (
    <div ref={setNodeRef} style={style} className={`relative group border rounded-2xl bg-white dark:bg-slate-900 shadow-subtle transition p-4 sm:p-5 cursor-default
      ${isActive ? 'ring-2 ring-accent border-brand-300 dark:border-slate-700' : 'border-slate-200 dark:border-slate-700 hover:shadow-md'}
      ${isDragging ? 'opacity-75' : ''}`} onClick={()=>setActive(q.id)}>
      <div className="flex items-start gap-3">
        <button className="mt-2 p-2 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition" {...attributes} {...listeners} title="Drag to reorder">
          <GripVertical className="h-5 w-5" />
        </button>

        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <input className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none bg-white dark:bg-slate-900"
              placeholder="Question title (use {{qid}} to reference answers)" value={q.title} onChange={(e)=>onUpdate(q.id,{ title:e.target.value })} />
            <span className="text-xs px-2 py-1 rounded-full bg-brand-50 text-brand-600 border border-brand-100">{typeBadge}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" placeholder="Description / help (optional)" value={q.help || ''} onChange={(e)=>onUpdate(q.id,{ help:e.target.value })} />
            <input className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" placeholder="Prefill key (optional)" value={q.prefillKey || ''} onChange={(e)=>onUpdate(q.id,{ prefillKey:e.target.value })} />
          </div>

          {q.type === 'shortText' && (
            <div className="grid grid-cols-3 gap-2 text-sm">
              <select value={q.inputType||'text'} onChange={(e)=>onUpdate(q.id,{ inputType:e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
                <option value="text">Text</option><option value="email">Email</option><option value="number">Number</option>
              </select>
              <input placeholder="Regex pattern" value={validations.pattern||''} onChange={(e)=>onUpdate(q.id,{ validations:{...validations, pattern:e.target.value}})} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" />
              <input placeholder="Min length" value={validations.minLen||''} onChange={(e)=>onUpdate(q.id,{ validations:{...validations, minLen:e.target.value}})} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" />
            </div>
          )}

          {q.type === 'paragraph' && (<textarea disabled className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="Long answer text" />)}

          {(q.type === 'multipleChoice' || q.type === 'checkboxes' || q.type === 'dropdown') && (
            <OptionEditor options={q.options || []} onChange={(idx,val)=>{
              const next=[...(q.options||[])]; if(idx===next.length) next.push(val); else next[idx]=val; onUpdate(q.id,{ options: next })
            }} />
          )}

          {q.type === 'dropdown' && (<div className="w-48 flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500"><ChevronDown className="h-4 w-4" /><span className="text-sm">Preview</span></div>)}
          {q.type === 'date' && (<div className="w-56 flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500"><CalendarDays className="h-4 w-4" /><span className="text-sm">MM/DD/YYYY</span></div>)}
          {q.type === 'time' && (<div className="w-40 flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500"><Clock className="h-4 w-4" /><span className="text-sm">HH:MM</span></div>)}
          {q.type === 'file' && (<div className="flex items-center gap-2 px-3 py-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-500"><Upload className="h-4 w-4" /><span className="text-sm">Files accepted in preview</span></div>)}
          {q.type === 'linear' && (<div className="grid grid-cols-3 gap-2"><input placeholder="Min label" value={q.minLabel||''} onChange={(e)=>onUpdate(q.id,{minLabel:e.target.value})} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" /><input placeholder="Max label" value={q.maxLabel||''} onChange={(e)=>onUpdate(q.id,{maxLabel:e.target.value})} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" /><input placeholder="Scale (e.g., 5)" value={q.scale||5} onChange={(e)=>onUpdate(q.id,{scale:Number(e.target.value)||5})} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" /></div>)}
          {q.type === 'matrix' && (<div className="grid grid-cols-2 gap-2"><textarea placeholder="Rows (one per line)" value={(q.rows||[]).join('\n')} onChange={(e)=>onUpdate(q.id,{rows:e.target.value.split('\n')})} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" /><textarea placeholder="Columns (one per line)" value={(q.cols||[]).join('\n')} onChange={(e)=>onUpdate(q.id,{cols:e.target.value.split('\n')})} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" /></div>)}

          <details className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
            <summary className="text-sm font-medium cursor-pointer">Conditional logic (show when…)</summary>
            <div className="mt-3 space-y-2">
              {(logic.when||[]).map((row,i)=>(
                <div key={i} className="grid grid-cols-4 gap-2 text-sm">
                  <select value={row.qid} onChange={(e)=>updateLogicRow(i,{qid:e.target.value})} className="px-2 py-2 rounded border border-slate-200 dark:border-slate-700">
                    <option value="">Pick question…</option>
                    {questionsBefore.map(pb => <option key={pb.id} value={pb.id}>{pb.title||pb.id}</option>)}
                  </select>
                  <select value={row.op} onChange={(e)=>updateLogicRow(i,{op:e.target.value})} className="px-2 py-2 rounded border border-slate-200 dark:border-slate-700">
                    <option value="equals">equals</option>
                    <option value="not_equals">not equals</option>
                    <option value="contains">contains</option>
                    <option value="gt">greater than</option>
                    <option value="lt">less than</option>
                  </select>
                  <input value={row.value} onChange={(e)=>updateLogicRow(i,{value:e.target.value})} className="px-2 py-2 rounded border border-slate-200 dark:border-slate-700" placeholder="value" />
                  <button onClick={()=>removeLogicRow(i)} className="px-2 py-2 rounded border border-slate-200 dark:border-slate-700">Remove</button>
                </div>
              ))}
              <button onClick={addLogicRow} className="px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-sm">Add condition</button>
              <div className="text-xs text-slate-500 mt-1">If no conditions are set, the question is always shown.</div>
            </div>
          </details>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={!!q.required} onChange={()=>onToggleRequired(q.id)} className="h-4 w-4 rounded border-slate-300 accent" />
              Required
            </label>
            <div className="flex items-center gap-1">
              <button onClick={()=>onDuplicate(q.id)} className="p-2 rounded-md text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition">Copy</button>
              <button onClick={()=>onDelete(q.id)} className="p-2 rounded-md text-rose-600 hover:bg-rose-50 transition">Delete</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
