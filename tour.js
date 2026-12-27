// Heritage flyover: OGL (3D) renderer, loaded on demand so it isn't part of the first download.
// PreviewOGL falls back to 2D itself when WebGL can't start; if the module fails to load, the intro is skipped.
export function openTour(host, geos, i, tee, cb, cup) {
  let stop = null, dead = false
  import('./v2/PreviewOGL.js').then((m) => { if (!dead) stop = m.openTour(host, geos, i, tee, cb, cup) }).catch(() => { if (!dead) cb && cb(true) })
  return () => { dead = true; if (stop) stop() }
}
