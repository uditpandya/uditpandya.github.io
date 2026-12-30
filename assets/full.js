// A real full screen for a project's stage. <script src="/assets/full.js" data-stage="#view" data-into=".time" defer>
// Uses the browser's own full screen. Where a phone will not give that to a page, the stage covers the whole window instead.
(() => {
  const me = document.currentScript, stage = document.querySelector(me.dataset.stage), home = document.querySelector(me.dataset.into); if (!stage || !home) return;
  const root = document.documentElement, whole = stage === root, real = () => document.fullscreenElement || document.webkitFullscreenElement, ask = stage.requestFullscreen || stage.webkitRequestFullscreen;
  if (whole && !ask) return;
  const css = document.createElement('style'); css.textContent = `.fs { display: inline-flex; align-items: center; justify-content: center; gap: 8px; white-space: nowrap; flex: none; } .fs svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.is-full { position: fixed !important; inset: 0 !important; z-index: 1000; width: 100% !important; height: 100vh !important; height: 100dvh !important; min-height: 0 !important; max-height: none !important; margin: 0 !important; border: 0 !important; border-radius: 0 !important; }
@media (max-width: 1000px) { .fs { min-width: 44px !important; padding-inline: 12px !important; } .fs span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }`; document.head.append(css);
  const b = document.createElement('button'); b.type = 'button'; b.className = `fs ${me.dataset.class || ''}`; home.append(b); let on = false, held = false;
  const draw = () => { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'}"/></svg><span>${on ? 'Exit full screen' : 'Full screen'}</span>`; b.title = on ? 'Exit full screen (F or Esc)' : 'Full screen (F)'; b.setAttribute('aria-pressed', on); };
  const set = v => { if (on === v) return; on = v; if (!whole) stage.classList.toggle('is-full', v); held = v && !real(); root.style.overflow = held ? 'hidden' : ''; draw(); };
  const enter = async () => { if (ask) try { await ask.call(stage, { navigationUI: 'hide' }); if (real()) return set(true); } catch { /* covered below */ } if (!whole) set(true); };
  const leave = () => { if (real()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); set(false); };
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { if (real() === stage) set(true); else if (!held) set(false); });
  b.onclick = () => (on ? leave() : enter()); document.addEventListener('full:exit', leave);
  document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input:not([type=range]), textarea, select, [contenteditable]')) return; if (e.key.toLowerCase() === 'f') { e.preventDefault(); on ? leave() : enter(); } else if (e.key === 'Escape' && held && !e.defaultPrevented) leave(); });
  draw();
})();
