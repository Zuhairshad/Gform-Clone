import { AlignLeft, TextQuote, CheckSquare, ListChecks, CalendarDays, ListFilter, Clock, Upload, Grid3X3, Gauge, Wand2, FilePlus2 } from 'lucide-react'

const types = [
  { key: 'shortText', label: 'Short answer', icon: AlignLeft },
  { key: 'paragraph', label: 'Paragraph', icon: TextQuote },
  { key: 'multipleChoice', label: 'Multiple choice', icon: CheckSquare },
  { key: 'checkboxes', label: 'Checkboxes', icon: ListChecks },
  { key: 'dropdown', label: 'Dropdown', icon: ListFilter },
  { key: 'date', label: 'Date', icon: CalendarDays },
  { key: 'time', label: 'Time', icon: Clock },
  { key: 'file', label: 'File upload', icon: Upload },
  { key: 'linear', label: 'Linear scale', icon: Gauge },
  { key: 'matrix', label: 'Grid / Matrix', icon: Grid3X3 },
]

export default function Sidebar({ onAdd, onSuggest, onAddSection, onOpenTemplates }) {
  return (
    <aside className="bg-slate-100 dark:bg-slate-800 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-700 h-fit sticky top-20 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Add a question</h3>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {types.map((t) => {
            const Icon = t.icon
            return (
              <button key={t.key} onClick={() => onAdd(t.key)} className="group flex items-center gap-2 p-2 sm:p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-600 hover:shadow-subtle transition text-left">
                <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand-600 grid place-items-center"><Icon className="h-4 w-4" /></div>
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">AI assist</h3>
        <button onClick={onSuggest} className="w-full inline-flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-600">
          <Wand2 className="h-4 w-4 text-brand-600" /> Suggest next questions
        </button>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">Structure</h3>
        <button onClick={onAddSection} className="w-full inline-flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-600">
          <FilePlus2 className="h-4 w-4 text-brand-600" /> Add section
        </button>
      </div>
    
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">Templates</h3>
        <button onClick={onOpenTemplates} className="w-full inline-flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-600">
          Browse templates
        </button>
      </div>
    </aside>
    
  )
}
