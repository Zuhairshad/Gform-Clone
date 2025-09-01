import { useEffect, useMemo, useRef, useState } from 'react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import QuestionCard from './components/QuestionCard'
import PreviewModal from './components/PreviewModal'
import Responses from './components/Responses'
import TemplateGallery from './components/TemplateGallery'
import { useLocalStorage } from './hooks/useLocalStorage'
import { uid } from './utils/id'
import { toCSV } from './utils/csv'
import { suggestQuestions } from './ai/suggest'
import { formToLink, linkToForm } from './utils/share'
import './styles.css'

const DEFAULT_FORM = {
  title: 'Ultra Survey',
  description: 'Help us improve.',
  logo: '',
  theme: { accent: '#4f46e5' },
  settings: {
    isQuiz: false,
    quota: 0,
    captcha: false,
    shuffleQuestions: false,
    shuffleOptions: false,
    openAt: '',
    closeAt: '',
    thankYou: 'Thanks for your response!',
    allowPrefill: true,
  },
  sections: [
    { id: uid(), title: 'Basics', description: 'Tell us about yourself', questions: [
      { id: uid(), type: 'shortText', title: 'Your name', required: true, prefillKey: 'name' },
      { id: uid(), type: 'multipleChoice', title: 'Overall experience', required: true, options: ['Excellent', 'Good', 'Okay', 'Poor'] },
    ]},
    { id: uid(), title: 'Details', description: '', questions: [
      { id: uid(), type: 'paragraph', title: 'What can we improve, {{name}}?', required: false },
    ]}
  ]
}

const KEY_FORM = 'fbu_form'
const KEY_RESP = 'fbu_responses'
const KEY_UI = 'fbu_ui'
const KEY_HIST = 'fbu_hist'

export default function App() {
  const [form, setForm] = useLocalStorage(KEY_FORM, DEFAULT_FORM)
  const [responses, setResponses] = useLocalStorage(KEY_RESP, [])
  const [ui, setUi] = useLocalStorage(KEY_UI, { view: 'build', dark: false })
  const [history, setHistory] = useLocalStorage(KEY_HIST, { stack: [], index: -1 })
  const view = ui.view, dark = ui.dark

  useEffect(() => { document.documentElement.classList.toggle('dark', !!dark) }, [dark])
  useEffect(() => { document.documentElement.style.setProperty('--accent', form.theme?.accent || '#4f46e5') }, [form.theme?.accent])

  const [activeSection, setActiveSection] = useState(form.sections[0]?.id || null)
  const [activeId, setActiveId] = useState(form.sections[0]?.questions[0]?.id || null)
  const [showPreview, setShowPreview] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  const currentSection = form.sections.find(s => s.id === activeSection) || form.sections[0]
  const ids = useMemo(() => currentSection?.questions.map(q => q.id) || [], [currentSection])

  // history helpers
  const pushHist = (nextForm) => {
    const newStack = history.stack.slice(0, history.index + 1)
    newStack.push(nextForm)
    setHistory({ stack: newStack.slice(-50), index: Math.min(newStack.length - 1, 49) }) // cap at 50
  }
  useEffect(() => { // seed history once
    if (history.index === -1) pushHist(form)
    // eslint-disable-next-line
  }, [])
  const setFormTracked = (updater) => {
    setForm(prev => {
      const nf = typeof updater === 'function' ? updater(prev) : updater
      pushHist(nf)
      return nf
    })
  }
  const undo = () => {
    if (history.index <= 0) return
    const idx = history.index - 1
    setHistory({ ...history, index: idx })
    setForm(history.stack[idx])
  }
  const redo = () => {
    if (history.index >= history.stack.length - 1) return
    const idx = history.index + 1
    setHistory({ ...history, index: idx })
    setForm(history.stack[idx])
  }

  const addQuestion = (type) => {
    const base = { id: uid(), type, title: '', required: false }
    if (['multipleChoice','checkboxes','dropdown'].includes(type)) base.options = ['Option 1', 'Option 2']
    if (type === 'linear') base.scale = 5
    if (type === 'matrix') { base.rows = ['Row 1','Row 2']; base.cols = ['Col 1','Col 2'] }
    setFormTracked(prev => ({ ...prev, sections: prev.sections.map(s => s.id===currentSection.id ? { ...s, questions: [...s.questions, base] } : s) }))
    setActiveId(base.id)
  }

  const questionsBefore = useMemo(() => {
    const list = []
    for (const s of form.sections) {
      for (const q of s.questions) {
        if (s.id === currentSection.id && q.id === activeId) break
        list.push(q)
      }
      if (s.id === currentSection.id) break
    }
    return list
  }, [form, currentSection, activeId])

  const updateQuestion = (id, patch) => {
    setFormTracked(prev => ({ ...prev, sections: prev.sections.map(s => ({ ...s, questions: s.questions.map(q => q.id===id ? { ...q, ...patch } : q) })) }))
  }

  const duplicateQuestion = (id) => {
    const sIdx = form.sections.findIndex(s => s.questions.some(q => q.id===id))
    if (sIdx < 0) return
    const qIdx = form.sections[sIdx].questions.findIndex(q => q.id===id)
    const copy = { ...form.sections[sIdx].questions[qIdx], id: uid(), title: (form.sections[sIdx].questions[qIdx].title||'') + ' (copy)' }
    const next = [...form.sections]
    const arr = [...next[sIdx].questions]; arr.splice(qIdx+1,0,copy); next[sIdx] = { ...next[sIdx], questions: arr }
    setFormTracked({ ...form, sections: next })
  }

  const deleteQuestion = (id) => {
    setFormTracked(prev => ({ ...prev, sections: prev.sections.map(s => ({ ...s, questions: s.questions.filter(q => q.id !== id) })) }))
  }

  const toggleRequired = (id) => {
    setFormTracked(prev => ({ ...prev, sections: prev.sections.map(s => ({ ...s, questions: s.questions.map(q => q.id===id ? { ...q, required: !q.required } : q) })) }))
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = ids.indexOf(active.id)
    const newIndex = ids.indexOf(over.id)
    setFormTracked(prev => ({ ...prev, sections: prev.sections.map(s => s.id === currentSection.id ? { ...s, questions: arrayMove(s.questions, oldIndex, newIndex) } : s) }))
  }

  const onSubmitResponse = (answers, meta={}) => {
    if (form.settings?.quota && responses.length >= form.settings.quota) { alert('Response quota reached.'); return }
    const entry = { id: uid(), submittedAt: new Date().toISOString(), answers, meta }
    setResponses(prev => [entry, ...prev])
    setUi({ ...ui, view: 'responses' })
    if (form.settings?.thankYou) alert(form.settings.thankYou)
  }

  const onExportCSV = () => {
    const csv = toCSV(form, responses)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = (form.title||'form-responses').replace(/\s+/g,'-') + '.csv'; a.click(); URL.revokeObjectURL(url)
  }

  const onExportJSON = () => {
    const out = { form, answers: responses }
    const blob = new Blob([JSON.stringify(out,null,2)], { type: 'application/json;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = (form.title||'form-export').replace(/\s+/g,'-') + '.json'; a.click(); URL.revokeObjectURL(url)
  }

  const onImportJSON = (e) => {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result)
        if (obj.sections && Array.isArray(obj.sections)) setFormTracked(obj)
        else if (obj.answers) setResponses(obj.answers)
      } catch { alert('Invalid JSON') }
    }
    reader.readAsText(file)
  }

  const shareLink = () => {
    const url = formToLink(form)
    navigator.clipboard?.writeText(url)
    alert('Share link copied to clipboard!')
  }
  const loadFromLink = () => {
    const f = linkToForm()
    if (f) setFormTracked(f); else alert('No form found in URL.')
  }

  const addSection = () => {
    const s = { id: uid(), title: 'New Section', description: '', questions: [] }
    setFormTracked({ ...form, sections: [...form.sections, s] })
    setActiveSection(s.id)
  }

  const removeSection = (sid) => {
    const next = form.sections.filter(s => s.id !== sid)
    setFormTracked({ ...form, sections: next })
    setActiveSection(next[0]?.id || null)
  }

  const handleSuggest = async () => {
    const context = [form.title, form.description].filter(Boolean).join(' - ')
    const ideas = await suggestQuestions(context)
    const base = ideas.map(t => ({ id: uid(), type: 'shortText', title: t, required: false }))
    setFormTracked(prev => ({ ...prev, sections: prev.sections.map(s => s.id === currentSection.id ? { ...s, questions: [...s.questions, ...base] } : s) }))
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        title={form.title}
        setTitle={(v)=>setFormTracked({ ...form, title: v })}
        onPreview={()=>setShowPreview(true)}
        view={view}
        setView={(v)=>setUi({ ...ui, view: v })}
        onExportCSV={onExportCSV}
        onExportJSON={onExportJSON}
        onImportJSON={onImportJSON}
        onShare={shareLink}
        onLoadFromLink={loadFromLink}
        dark={dark}
        setDark={(d)=>setUi({ ...ui, dark: d })}
        onUndo={undo}
        onRedo={redo}
        canUndo={history.index>0}
        canRedo={history.index<history.stack.length-1}
      />

      {view === 'build' && (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-sm"><span>Quiz</span><input type="checkbox" checked={!!form.settings?.isQuiz} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, isQuiz:e.target.checked}})} /></label>
                <label className="inline-flex items-center gap-2 text-sm"><span>Quota</span><input type="number" min="0" value={form.settings?.quota||0} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, quota:Number(e.target.value)||0}})} className="w-24 px-2 py-1 border rounded" /></label>
                <label className="inline-flex items-center gap-2 text-sm"><span>Captcha</span><input type="checkbox" checked={!!form.settings?.captcha} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, captcha:e.target.checked}})} /></label>
                <label className="inline-flex items-center gap-2 text-sm"><span>Shuffle Qs</span><input type="checkbox" checked={!!form.settings?.shuffleQuestions} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, shuffleQuestions:e.target.checked}})} /></label>
                <label className="inline-flex items-center gap-2 text-sm"><span>Shuffle options</span><input type="checkbox" checked={!!form.settings?.shuffleOptions} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, shuffleOptions:e.target.checked}})} /></label>
                <label className="inline-flex items-center gap-2 text-sm"><span>Open at</span><input type="datetime-local" value={form.settings?.openAt||''} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, openAt:e.target.value}})} className="px-2 py-1 border rounded" /></label>
                <label className="inline-flex items-center gap-2 text-sm"><span>Close at</span><input type="datetime-local" value={form.settings?.closeAt||''} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, closeAt:e.target.value}})} className="px-2 py-1 border rounded" /></label>
                <label className="inline-flex items-center gap-2 text-sm ml-auto"><span>Accent</span><input type="color" value={form.theme?.accent||'#4f46e5'} onChange={(e)=>setFormTracked({...form, theme:{...form.theme, accent:e.target.value}})} /></label>
              </div>

              <label className="block text-sm text-slate-600 dark:text-slate-300">Form description</label>
              <textarea value={form.description || ''} onChange={(e)=>setFormTracked({ ...form, description: e.target.value })} rows={2} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 ring-accent outline-none bg-white dark:bg-slate-900" placeholder="Describe your form (optional)" />
              <label className="block text-sm text-slate-600 dark:text-slate-300">Thank-you message</label>
              <input value={form.settings?.thankYou||''} onChange={(e)=>setFormTracked({...form, settings:{...form.settings, thankYou:e.target.value}})} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700" />
            </div>

            <div className="flex items-center gap-2">
              {form.sections.map(s => (
                <button key={s.id} onClick={()=>setActiveSection(s.id)} className={`px-3 py-2 rounded-xl border text-sm ${activeSection===s.id?'border-brand-600 text-brand-600 bg-brand-50 dark:bg-slate-800':'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>{s.title||'Section'}</button>
              ))}
              <button onClick={addSection} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-sm">Add section</button>
              {form.sections.length>1 && <button onClick={()=>removeSection(activeSection)} className="ml-auto text-rose-600 text-sm">Remove section</button>}
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                {currentSection?.questions.length === 0 ? (
                  <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-500 grid place-items-center h-48">
                    Drag items here from the right to start building your form
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentSection.questions.map((q, index) => (
                      <QuestionCard
                        key={q.id}
                        q={q}
                        index={index}
                        isActive={activeId === q.id}
                        onUpdate={updateQuestion}
                        onDuplicate={duplicateQuestion}
                        onDelete={deleteQuestion}
                        onToggleRequired={toggleRequired}
                        setActive={setActiveId}
                        isQuiz={!!form.settings?.isQuiz}
                        questionsBefore={questionsBefore}
                      />
                    ))}
                  </div>
                )}
              </SortableContext>
            </DndContext>
          </div>

          <div className="lg:col-span-4">
            <Sidebar onAdd={addQuestion} onSuggest={handleSuggest} onAddSection={addSection} onOpenTemplates={()=>setShowTemplates(true)} />
          </div>
        </main>
      )}

      {view === 'responses' && (
        <div className="py-6"><Responses form={form} responses={responses} /></div>
      )}

      <PreviewModal open={showPreview} onClose={()=>setShowPreview(false)} form={form} onSubmitResponse={onSubmitResponse} />

      <TemplateGallery open={showTemplates} onClose={()=>setShowTemplates(false)} onApply={(tpl)=>{ setShowTemplates(false); setFormTracked(tpl) }} />

      <footer className="mt-auto py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        React • Tailwind • dnd-kit • lucide-react • Recharts • Vite — Client-only. AI via VITE env (optional).
      </footer>
    </div>
  )
}
