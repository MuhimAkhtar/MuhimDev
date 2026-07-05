// ─────────────────────────────────────────────────────────────
// modeToggle.js — Dual-read mode toggle (Human / AI)
// ─────────────────────────────────────────────────────────────
// The toggle sets `data-mode` on <html> so CSS rules can drive
// content visibility. A custom 'modechange' event is dispatched
// on `document` for any JS module that needs to react (e.g. the
// Three.js scene manager can dispose / reinitialise scenes).
// ─────────────────────────────────────────────────────────────

/**
 * Initialise the Human ↔ AI mode toggle buttons.
 * Expects two buttons in the DOM: #mode-human and #mode-ai.
 */
export function initModeToggle() {
  const btnHuman = document.getElementById('mode-human');
  const btnAI    = document.getElementById('mode-ai');

  if (!btnHuman || !btnAI) {
    console.warn('[modeToggle] #mode-human or #mode-ai not found — skipping init.');
    return;
  }

  const root = document.documentElement; // <html>

  /**
   * Apply a mode and broadcast the change.
   * @param {'human'|'ai'} mode
   */
  function setMode(mode) {
    // Update the root attribute for CSS selectors
    root.setAttribute('data-mode', mode);

    // Toggle active class on buttons
    if (mode === 'human') {
      btnHuman.classList.add('active');
      btnAI.classList.remove('active');
    } else {
      btnAI.classList.add('active');
      btnHuman.classList.remove('active');
    }

    // Dispatch a bubbling custom event so any listener on document can react
    document.dispatchEvent(
      new CustomEvent('modechange', { detail: { mode }, bubbles: true }),
    );
  }

  // ── Click handlers ────────────────────────────────────
  btnHuman.addEventListener('click', () => setMode('human'));
  btnAI.addEventListener('click', () => setMode('ai'));

  // ── Set initial state (default to human) ──────────────
  // Respect any pre-existing data-mode on <html>, else default
  const initial = root.getAttribute('data-mode') || 'human';
  setMode(initial);
}
