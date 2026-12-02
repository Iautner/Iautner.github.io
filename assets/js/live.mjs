// Only the verified server snapshot contract can feed this optional component.
const lifetime = 5 * 60 * 1000
const expirations = new WeakMap()
export function confirmedStreams(snapshot, now = Date.now()) {
  if (snapshot?.state !== 'confirmed' || !Array.isArray(snapshot.streams)) return []
  const checked = Date.parse(snapshot.checked_at)
  if (!Number.isFinite(checked) || checked > now || now - checked >= lifetime) return []
  const streams = new Map()
  for (const item of snapshot.streams) {
    if (item?.platform === 'youtube' && /^[\w-]{11}$/.test(item.video_id || '')) {
      streams.set('YouTube', 'https://www.youtube.com/watch?v=' + item.video_id)
    }
    if (item?.platform === 'twitch' && item.channel === 'lautnergames') {
      streams.set('Twitch', 'https://www.twitch.tv/lautnergames')
    }
  }
  return [...streams]
}
export function presentLive(section, snapshot) {
  clearTimeout(expirations.get(section))
  expirations.delete(section)
  const target = section.querySelector('[data-live-links]')
  const links = confirmedStreams(snapshot)
  target.replaceChildren(...links.map(([platform, destination]) => {
    const anchor = document.createElement('a')
    anchor.href = destination
    anchor.textContent = 'Watch on ' + platform
    return anchor
  }))
  section.hidden = links.length === 0
  if (links.length) {
    const remaining = Date.parse(snapshot.checked_at) + lifetime - Date.now()
    expirations.set(section, setTimeout(() => presentLive(section, snapshot), remaining))
  }
}
if (typeof document !== 'undefined') {
  const script = document.querySelector('script[type="module"][data-snapshot]')
  const section = document.querySelector('#live-now')
  if (script && section) {
    try { presentLive(section, JSON.parse(script.dataset.snapshot)) } catch { section.hidden = true }
  }
}
