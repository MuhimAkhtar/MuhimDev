// ─────────────────────────────────────────────────────────────
// techTokens.js — Floating tech tokens with low-gravity physics
// ─────────────────────────────────────────────────────────────

const TOKENS = [
  { name: 'Python', icon: '🐍' },
  { name: 'Flask', icon: '⚗️' },
  { name: 'C++', icon: '⚙️' },
  { name: 'Java', icon: '☕' },
  { name: 'HTML', icon: '🌐' },
  { name: 'CSS', icon: '🎨' },
  { name: 'JavaScript', icon: '⚡' },
  { name: 'MongoDB', icon: '🍃' },
  { name: 'GitHub', icon: '🐙' },
  { name: 'Vercel', icon: '▲' },
  { name: 'Cloudflare', icon: '☁️' },
  { name: 'DSA', icon: '🧮' },
  { name: 'OOP', icon: '🔷' },
  { name: 'Software Eng', icon: '📐' },
  { name: 'SRS', icon: '📋' },
];

// ── Physics constants ──────────────────────────────────────
const GRAVITY        = 0.01;   // Subtle downward pull per frame
const FRICTION       = 0.995;  // Velocity damping each frame
const BOUNCE_DAMPING = 0.7;    // Energy retained on wall bounce
const CURSOR_RADIUS  = 80;     // Interaction radius in px
const CURSOR_FORCE   = 0.35;   // Base push strength from cursor
const MAX_VELOCITY   = 8;      // Hard cap to prevent runaway tokens

/**
 * Initialise the floating tech-token physics system.
 * Call once after the DOM is ready. The container must exist as #tokens-container.
 */
export function initTechTokens() {
  const container = document.getElementById('tokens-container');
  if (!container) {
    console.warn('[techTokens] #tokens-container not found — skipping init.');
    return;
  }

  // ── Cursor state (tracked relative to container) ─────────
  const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, prevX: -9999, prevY: -9999 };

  // ── Read container dimensions once, re-read on resize ────
  let bounds = container.getBoundingClientRect();

  const onResize = () => {
    bounds = container.getBoundingClientRect();
    // Re-clamp token positions so they stay inside after a resize
    particles.forEach((p) => {
      p.x = Math.min(p.x, bounds.width - p.w);
      p.y = Math.min(p.y, bounds.height - p.h);
    });
  };
  window.addEventListener('resize', onResize);

  // ── Build DOM elements & particle state ──────────────────
  const particles = TOKENS.map((token) => {
    // Create element
    const el = document.createElement('div');
    el.className = 'tech-token';
    el.innerHTML = `<span class="token-icon">${token.icon}</span><span class="token-name">${token.name}</span>`;
    el.style.position = 'absolute';
    el.style.left = '0';
    el.style.top = '0';
    el.style.willChange = 'transform'; // Hint for GPU layer promotion
    container.appendChild(el);

    // Measure element size (force layout once during init — acceptable)
    const rect = el.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    // Random starting position inside container
    const x = Math.random() * (bounds.width - w);
    const y = Math.random() * (bounds.height - h);

    // Small random initial velocity for organic drift
    const vx = (Math.random() - 0.5) * 2;
    const vy = (Math.random() - 0.5) * 2;

    return { el, x, y, vx, vy, w, h };
  });

  // ── Mouse tracking ───────────────────────────────────────
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  container.addEventListener('mouseleave', () => {
    // Park cursor off-screen so it stops affecting tokens
    mouse.x = -9999;
    mouse.y = -9999;
    mouse.vx = 0;
    mouse.vy = 0;
  });

  // ── Animation loop ───────────────────────────────────────
  let animId = null;

  function tick() {
    // Compute mouse velocity (delta between frames)
    mouse.vx = mouse.x - mouse.prevX;
    mouse.vy = mouse.y - mouse.prevY;
    mouse.prevX = mouse.x;
    mouse.prevY = mouse.y;

    const containerW = bounds.width;
    const containerH = bounds.height;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // ── Apply gravity ─────────────────────────────────
      p.vy += GRAVITY;

      // ── Cursor interaction ────────────────────────────
      // Token centre
      const cx = p.x + p.w * 0.5;
      const cy = p.y + p.h * 0.5;

      const dx = cx - mouse.x;
      const dy = cy - mouse.y;
      const distSq = dx * dx + dy * dy;

      if (distSq < CURSOR_RADIUS * CURSOR_RADIUS && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        // Normalised direction away from cursor
        const nx = dx / dist;
        const ny = dy / dist;
        // Mouse speed magnitude influences push strength
        const mouseSpeed = Math.sqrt(mouse.vx * mouse.vx + mouse.vy * mouse.vy);
        const force = CURSOR_FORCE * (1 + mouseSpeed * 0.15) * (1 - dist / CURSOR_RADIUS);

        p.vx += nx * force;
        p.vy += ny * force;
      }

      // ── Apply friction ────────────────────────────────
      p.vx *= FRICTION;
      p.vy *= FRICTION;

      // ── Clamp velocity ────────────────────────────────
      if (p.vx > MAX_VELOCITY)  p.vx = MAX_VELOCITY;
      if (p.vx < -MAX_VELOCITY) p.vx = -MAX_VELOCITY;
      if (p.vy > MAX_VELOCITY)  p.vy = MAX_VELOCITY;
      if (p.vy < -MAX_VELOCITY) p.vy = -MAX_VELOCITY;

      // ── Integrate position ────────────────────────────
      p.x += p.vx;
      p.y += p.vy;

      // ── Boundary collision (bounce) ───────────────────
      if (p.x < 0) {
        p.x = 0;
        p.vx = Math.abs(p.vx) * BOUNCE_DAMPING;
      } else if (p.x + p.w > containerW) {
        p.x = containerW - p.w;
        p.vx = -Math.abs(p.vx) * BOUNCE_DAMPING;
      }

      if (p.y < 0) {
        p.y = 0;
        p.vy = Math.abs(p.vy) * BOUNCE_DAMPING;
      } else if (p.y + p.h > containerH) {
        p.y = containerH - p.h;
        p.vy = -Math.abs(p.vy) * BOUNCE_DAMPING;
      }

      // ── Write to DOM via transform (GPU-composited) ───
      p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }

    animId = requestAnimationFrame(tick);
  }

  // Kick off the loop
  animId = requestAnimationFrame(tick);

  // Return a cleanup handle so the caller can tear down if needed
  return {
    destroy() {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      particles.forEach((p) => p.el.remove());
    },
  };
}
