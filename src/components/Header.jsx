import { Eye, BarChart3, PanelsTopLeft, Download, Upload, Share2, Moon, Sun, History } from 'lucide-react'

export default function Header({
  title, setTitle, onPreview, view, setView,
  onExportCSV, onExportJSON, onImportJSON, onShare, onLoadFromLink,
  dark, setDark, onUndo, onRedo, canUndo, canRedo
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-brand-600 text-white grid place-items-center shadow-subtle">
            <PanelsTopLeft className="h-5 w-5" />
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg sm:text-xl font-semibold outline-none bg-transparent px-2 py-1 rounded-md focus:ring-2 ring-accent"
            placeholder="Untitled form"
          />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onUndo} disabled={!canUndo} className={`p-2 rounded-lg border text-sm ${canUndo?'hover:bg-slate-50 dark:hover:bg-slate-800':'opacity-40'} border-slate-200 dark:border-slate-700`} title="Undo"><History className="h-4 w-4 rotate-180" /></button>
          <button onClick={onRedo} disabled={!canRedo} className={`p-2 rounded-lg border text-sm ${canRedo?'hover:bg-slate-50 dark:hover:bg-slate-800':'opacity-40'} border-slate-200 dark:border-slate-700`} title="Redo"><History className="h-4 w-4" /></button>
          <button onClick={() => setDark(!dark)} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800" title="Toggle dark mode">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={onExportCSV} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm"><Download className="h-4 w-4" /> CSV</button>
          <button onClick={onExportJSON} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm"><Download className="h-4 w-4" /> JSON</button>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm cursor-pointer">
            <Upload className="h-4 w-4" /> Import
            <input type="file" accept="application/json" className="hidden" onChange={onImportJSON} />
          </label>
          <button onClick={onShare} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm"><Share2 className="h-4 w-4" /> Share link</button>
          <button onClick={onLoadFromLink} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm">Load link</button>
          <button onClick={() => setView('build')} className={`hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition ${view==='build' ? 'border-brand-600 text-brand-600 bg-brand-50 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>Builder</button>
          <button onClick={() => setView('responses')} className={`hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition ${view==='responses' ? 'border-brand-600 text-brand-600 bg-brand-50 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}><BarChart3 className="h-4 w-4" /> Responses</button>
          <button onClick={onPreview} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white shadow-subtle hover:bg-brand-700 transition"><Eye className="h-4 w-4" /> Preview</button>
        </div>
      </div>
    </header>
  )
}
