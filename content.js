// Rule that flips images back to normal, injected inside every shadow root
const css = `img, video, [style*="background-image"] {
  filter: invert(1) hue-rotate(180deg) !important;
}`;

const patched = new WeakSet();

function scan(root) {
  for (const el of root.querySelectorAll('*')) {
    const sr = el.openOrClosedShadowRoot || el.shadowRoot;
    if (!sr) continue;
    if (!patched.has(sr)) {
      patched.add(sr);
      const style = document.createElement('style');
      style.textContent = css;
      sr.appendChild(style);
      // watch for things D2L adds inside this component later
      new MutationObserver(schedule).observe(sr, { childList: true, subtree: true });
    }
    scan(sr); // components can contain other components
  }
}

// D2L loads things gradually, so rescan when the page changes (at most once per frame)
let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; scan(document); });
}

new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
schedule();