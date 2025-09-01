
import { X, CheckCircle2 } from 'lucide-react'
import { TEMPLATES } from '../templates'

export default function TemplateGallery({ open, onClose, onApply }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 mx-auto max-w-5xl p-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl h-full overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-semibold">Choose a template</h3>
            <button onClick={onClose} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="p-4 sm:p-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 overflow-auto">
            {TEMPLATES.map(t => (
              <div key={t.key} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex flex-col">
                <div className="font-medium">{t.name}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t.description}</div>
                <div className="mt-auto">
                  <button
                    onClick={()=>onApply(t.form)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition">
                    <CheckCircle2 className="h-4 w-4" /> Use this
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
