/**
 * bootSequence.js
 * ─────────────────────────────────────────────────────────────
 * Cinematic terminal-style boot sequence that plays on page load.
 * Uses GSAP timeline to orchestrate typewriter text, a progress
 * bar fill, and a final fade-out before handing control back to
 * the main application via `onComplete`.
 *
 * DOM requirements:
 *   #boot-screen        – full-screen overlay container
 *   #boot-lines         – container for boot text lines
 *   #boot-progress-fill – the inner bar element (width is animated)
 *   #boot-progress-text – label that shows "XX%" during loading
 * ─────────────────────────────────────────────────────────────
 */

import { gsap } from 'gsap';

/* ── Boot messages ──────────────────────────────────────────── */
const BOOT_MESSAGES = [
  '[SYSTEM INITIALIZING]',
  '> Connecting to CUI_CONNECT_NODE... Success.',
  '> Fetching Academic Data (CGPA: 3.82)... Verified.',
  '> Loading Tech Arsenal [Python, C++, Java, Flask]... Armed.',
  '> Spawning Anti-Gravity Environment...',
];

/* ── Timing constants (seconds) ─────────────────────────────── */
const LINE_APPEAR_INTERVAL = 0.55;   // gap between each boot line
const TYPEWRITER_SPEED     = 0.025;  // per-character delay
const PROGRESS_DURATION    = 2.8;    // how long the bar takes to fill
const FADE_OUT_DURATION    = 0.6;    // boot screen fade-out length
const TOTAL_HOLD           = 0.3;    // small pause after 100 %

/**
 * Simulates a typewriter effect by revealing characters one-by-one.
 *
 * @param {HTMLElement} element  – target element to type into
 * @param {string}      text    – full string to type
 * @param {number}      speed   – seconds per character
 * @returns {gsap.core.Timeline}
 */
function typewriterEffect(element, text, speed = TYPEWRITER_SPEED) {
  const tl = gsap.timeline();
  const chars = text.split('');

  // Start with an empty element and a blinking cursor via CSS
  element.textContent = '';

  chars.forEach((char, i) => {
    tl.call(
      () => { element.textContent += char; },
      null,
      i * speed,
    );
  });

  return tl;
}

/**
 * Creates a single boot-line div, appends it to the container,
 * and returns a mini-timeline that types out the text then marks
 * the line as visible.
 *
 * @param {HTMLElement} container – #boot-lines
 * @param {string}      message  – the boot text
 * @returns {gsap.core.Timeline}
 */
function createBootLine(container, message) {
  const line = document.createElement('div');
  line.classList.add('boot-line');
  container.appendChild(line);

  const tl = gsap.timeline();

  // Type out the message
  tl.add(typewriterEffect(line, message));

  // After typing finishes, mark the line as fully visible
  tl.call(() => { line.classList.add('visible'); });

  return tl;
}

/**
 * Initialises and plays the full boot sequence.
 *
 * @param {Function} onComplete – callback fired once the boot
 *                                screen has completely faded out.
 */
export function initBootSequence(onComplete) {
  /* ── Grab DOM elements ──────────────────────────────────── */
  const bootScreen   = document.getElementById('boot-screen');
  const bootLines    = document.getElementById('boot-lines');
  const progressFill = document.getElementById('boot-progress-fill');
  const progressText = document.getElementById('boot-progress-text');

  if (!bootScreen || !bootLines || !progressFill || !progressText) {
    console.warn('[bootSequence] Missing required DOM elements – skipping.');
    if (typeof onComplete === 'function') onComplete();
    return;
  }

  /* ── Reset state ────────────────────────────────────────── */
  bootLines.innerHTML      = '';
  progressFill.style.width = '0%';
  progressText.textContent = '0%';

  /* ── Master timeline ────────────────────────────────────── */
  const master = gsap.timeline({
    onComplete: () => {
      // Final fade-out of the entire boot screen
      bootScreen.classList.add('fade-out');

      // Wait for CSS transition / GSAP tween, then remove & callback
      gsap.to(bootScreen, {
        opacity: 0,
        duration: FADE_OUT_DURATION,
        ease: 'power2.inOut',
        onComplete: () => {
          bootScreen.style.display = 'none';
          if (typeof onComplete === 'function') onComplete();
        },
      });
    },
  });

  /* ── Phase 1 – Boot lines ───────────────────────────────── */
  BOOT_MESSAGES.forEach((msg, index) => {
    const lineTl = createBootLine(bootLines, msg);
    // Stagger each line's start
    master.add(lineTl, index * LINE_APPEAR_INTERVAL);
  });

  /* ── Phase 2 – Progress bar ─────────────────────────────── */
  // Begin the progress bar shortly after the first lines start appearing
  const progressStart = BOOT_MESSAGES.length * LINE_APPEAR_INTERVAL * 0.35;

  // Animate fill width from 0 → 100 %
  const progressObj = { value: 0 };

  master.to(
    progressObj,
    {
      value: 100,
      duration: PROGRESS_DURATION,
      ease: 'power1.inOut',
      onUpdate: () => {
        const pct = Math.round(progressObj.value);
        progressFill.style.width = `${pct}%`;
        progressText.textContent = `${pct}%`;
      },
    },
    progressStart,
  );

  /* ── Phase 3 – Small hold at 100 % before fade-out ─────── */
  master.addPause('+=', TOTAL_HOLD);
}
