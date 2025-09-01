export function formToLink(form) {
  const json = JSON.stringify(form)
  const b64 = btoa(unescape(encodeURIComponent(json)))
  return location.origin + location.pathname + '#form=' + b64
}
export function linkToForm() {
  const hash = location.hash
  const m = hash.match(/form=([^&]+)/)
  if (!m) return null
  try { const json = decodeURIComponent(escape(atob(m[1]))); return JSON.parse(json) } catch { return null }
}
