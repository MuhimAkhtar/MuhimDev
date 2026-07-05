// ═══════════════════════════════════════════════════════════════
// projectPods.js — Interactive Project Cards
// CampusConnect architecture diagram + Digital Diary vault UI
// ═══════════════════════════════════════════════════════════════

/**
 * Initializes all project pod interactions:
 *  • CampusConnect flip card with SVG architecture diagram
 *  • Digital Diary vault keypad, decrypt animation, code reveal
 */
export function initProjectPods() {
  initCampusConnect();
  initDigitalDiary();
}

// ─────────────────────────────────────────────────────────────
// PROJECT 1 — CampusConnect: Flip Card + Architecture Diagram
// ─────────────────────────────────────────────────────────────

function initCampusConnect() {
  const pod = document.getElementById('project-campusconnect');
  const btnView = document.getElementById('btn-view-arch');
  const btnClose = document.getElementById('btn-close-arch');
  const diagramContainer = document.getElementById('arch-diagram');

  if (!pod || !btnView || !btnClose || !diagramContainer) return;

  // Flip card open/close
  btnView.addEventListener('click', () => {
    pod.classList.add('flipped');
  });

  btnClose.addEventListener('click', () => {
    pod.classList.remove('flipped');
  });

  // Render the architecture diagram as SVG
  renderArchDiagram(diagramContainer);
}

/**
 * Renders an animated SVG architecture diagram with 4 tech nodes
 * connected by animated dashed flow lines.
 */
function renderArchDiagram(container) {
  // Clear any existing content
  container.innerHTML = '';

  // Architecture nodes definition
  const nodes = [
    { id: 'flask',      label: 'Python Flask',  color: '#06ffc7', x: 0 },
    { id: 'mongodb',    label: 'MongoDB',        color: '#28ca42', x: 1 },
    { id: 'vercel',     label: 'Vercel',         color: '#ffffff', x: 2 },
    { id: 'cloudflare', label: 'Cloudflare',     color: '#f59e0b', x: 3 },
  ];

  // Create SVG element
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 520 180');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.style.overflow = 'visible';

  // ── Inject animation stylesheet into SVG ──
  const style = document.createElementNS(svgNS, 'style');
  style.textContent = `
    @keyframes dashFlow {
      to { stroke-dashoffset: -20; }
    }
    .arch-flow-line {
      animation: dashFlow 0.8s linear infinite;
    }
    @keyframes nodeGlowPulse {
      0%, 100% { filter: drop-shadow(0 0 4px var(--glow)); }
      50%      { filter: drop-shadow(0 0 12px var(--glow)); }
    }
    .arch-node-group {
      animation: nodeGlowPulse 2.5s ease-in-out infinite;
    }
  `;
  svg.appendChild(style);

  // ── Defs: arrow marker ──
  const defs = document.createElementNS(svgNS, 'defs');
  const marker = document.createElementNS(svgNS, 'marker');
  marker.setAttribute('id', 'arrowhead');
  marker.setAttribute('markerWidth', '8');
  marker.setAttribute('markerHeight', '6');
  marker.setAttribute('refX', '8');
  marker.setAttribute('refY', '3');
  marker.setAttribute('orient', 'auto');
  const arrowPath = document.createElementNS(svgNS, 'path');
  arrowPath.setAttribute('d', 'M0,0 L8,3 L0,6 Z');
  arrowPath.setAttribute('fill', 'rgba(0,212,255,0.6)');
  marker.appendChild(arrowPath);
  defs.appendChild(marker);
  svg.appendChild(defs);

  // Layout constants
  const nodeW = 100;
  const nodeH = 40;
  const nodeR = 8; // corner radius
  const gapX = 130; // center-to-center horizontal gap
  const startX = 30;
  const nodeY = 55;

  // ── Draw connecting lines with animated dashes ──
  for (let i = 0; i < nodes.length - 1; i++) {
    const x1 = startX + i * gapX + nodeW;
    const x2 = startX + (i + 1) * gapX;
    const y = nodeY + nodeH / 2;

    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y);
    line.setAttribute('stroke', 'rgba(0,212,255,0.45)');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('stroke-dasharray', '6 4');
    line.setAttribute('marker-end', 'url(#arrowhead)');
    line.classList.add('arch-flow-line');
    // stagger animation slightly per connection
    line.style.animationDelay = `${i * 0.15}s`;
    svg.appendChild(line);
  }

  // ── Draw nodes ──
  nodes.forEach((node, i) => {
    const x = startX + i * gapX;
    const y = nodeY;

    const group = document.createElementNS(svgNS, 'g');
    group.classList.add('arch-node-group');
    group.style.setProperty('--glow', node.color);
    // Stagger the glow pulse
    group.style.animationDelay = `${i * 0.4}s`;

    // Rounded rectangle
    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', x);
    rect.setAttribute('y', y);
    rect.setAttribute('width', nodeW);
    rect.setAttribute('height', nodeH);
    rect.setAttribute('rx', nodeR);
    rect.setAttribute('ry', nodeR);
    rect.setAttribute('fill', 'rgba(4,4,16,0.85)');
    rect.setAttribute('stroke', node.color);
    rect.setAttribute('stroke-width', '1.5');
    group.appendChild(rect);

    // Label text
    const text = document.createElementNS(svgNS, 'text');
    text.setAttribute('x', x + nodeW / 2);
    text.setAttribute('y', y + nodeH / 2 + 1);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('fill', node.color);
    text.setAttribute('font-family', "'JetBrains Mono', monospace");
    text.setAttribute('font-size', '11');
    text.setAttribute('font-weight', '600');
    text.textContent = node.label;
    group.appendChild(text);

    svg.appendChild(group);
  });

  // ── "FLOW DIRECTION" small arrow label at top ──
  const flowLabel = document.createElementNS(svgNS, 'text');
  flowLabel.setAttribute('x', '260');
  flowLabel.setAttribute('y', '30');
  flowLabel.setAttribute('text-anchor', 'middle');
  flowLabel.setAttribute('fill', 'rgba(0,212,255,0.4)');
  flowLabel.setAttribute('font-family', "'JetBrains Mono', monospace");
  flowLabel.setAttribute('font-size', '9');
  flowLabel.setAttribute('letter-spacing', '2');
  flowLabel.textContent = 'DATA FLOW →';
  svg.appendChild(flowLabel);

  // ── SEO Optimized badge ──
  const badgeGroup = document.createElementNS(svgNS, 'g');

  const badgeRect = document.createElementNS(svgNS, 'rect');
  badgeRect.setAttribute('x', '195');
  badgeRect.setAttribute('y', '120');
  badgeRect.setAttribute('width', '130');
  badgeRect.setAttribute('height', '28');
  badgeRect.setAttribute('rx', '14');
  badgeRect.setAttribute('ry', '14');
  badgeRect.setAttribute('fill', 'rgba(6,255,199,0.1)');
  badgeRect.setAttribute('stroke', '#06ffc7');
  badgeRect.setAttribute('stroke-width', '1');
  badgeGroup.appendChild(badgeRect);

  const badgeText = document.createElementNS(svgNS, 'text');
  badgeText.setAttribute('x', '260');
  badgeText.setAttribute('y', '138');
  badgeText.setAttribute('text-anchor', 'middle');
  badgeText.setAttribute('fill', '#06ffc7');
  badgeText.setAttribute('font-family', "'JetBrains Mono', monospace");
  badgeText.setAttribute('font-size', '10');
  badgeText.setAttribute('font-weight', '700');
  badgeText.setAttribute('letter-spacing', '1.5');
  badgeText.textContent = '✓ SEO Optimized';
  badgeGroup.appendChild(badgeText);

  svg.appendChild(badgeGroup);

  container.appendChild(svg);
}


// ─────────────────────────────────────────────────────────────
// PROJECT 2 — Digital Diary: Vault Keypad + Decrypt Sequence
// ─────────────────────────────────────────────────────────────

function initDigitalDiary() {
  const keypadContainer = document.getElementById('vault-keypad');
  const btnDecrypt = document.getElementById('btn-decrypt');
  const vaultReveal = document.getElementById('vault-reveal');
  const projectNameEl = document.querySelector('#project-diary .project-name');

  if (!keypadContainer || !btnDecrypt) return;

  // ── Build the glowing numeric keypad ──
  buildKeypad(keypadContainer);

  // ── Decrypt button handler ──
  let decrypting = false;
  btnDecrypt.addEventListener('click', () => {
    if (decrypting) return;
    decrypting = true;
    runDecryptSequence(projectNameEl, vaultReveal, () => {
      decrypting = false;
    });
  });
}

/**
 * Builds a 3-column numeric keypad (1-9, then wide 0).
 * Each key has glow hover + press animation.
 */
function buildKeypad(container) {
  container.innerHTML = '';

  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

  keys.forEach((num) => {
    const key = document.createElement('div');
    key.className = 'vault-key';
    key.textContent = num;

    // The '0' key spans the full width
    if (num === 0) {
      key.classList.add('wide');
    }

    // Press animation
    key.addEventListener('mousedown', () => {
      key.style.transform = 'scale(0.9)';
    });
    key.addEventListener('mouseup', () => {
      key.style.transform = 'scale(1)';
    });
    key.addEventListener('mouseleave', () => {
      key.style.transform = 'scale(1)';
    });

    // Touch support
    key.addEventListener('touchstart', (e) => {
      e.preventDefault();
      key.style.transform = 'scale(0.9)';
    }, { passive: false });
    key.addEventListener('touchend', () => {
      key.style.transform = 'scale(1)';
    });

    container.appendChild(key);
  });
}

/**
 * Runs the full decrypt sequence:
 *  1. Matrix text-scramble on project name (1.5s)
 *  2. Flash "ACCESS GRANTED" in green
 *  3. Reveal vault content with code snippet + OOP principles
 */
function runDecryptSequence(nameEl, revealEl, onComplete) {
  const originalText = nameEl ? nameEl.textContent : 'Digital Diary';
  const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*!?<>{}[]';
  const scrambleDuration = 1500; // 1.5 seconds
  const scrambleInterval = 50;
  let elapsed = 0;

  // ── Phase 1: Matrix text scramble ──
  const scrambler = setInterval(() => {
    elapsed += scrambleInterval;

    if (nameEl) {
      // Progressively reveal original characters
      const progress = elapsed / scrambleDuration;
      const revealCount = Math.floor(progress * originalText.length);
      let scrambled = '';

      for (let i = 0; i < originalText.length; i++) {
        if (i < revealCount) {
          scrambled += originalText[i];
        } else {
          scrambled += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        }
      }
      nameEl.textContent = scrambled;
    }

    if (elapsed >= scrambleDuration) {
      clearInterval(scrambler);
      if (nameEl) nameEl.textContent = originalText;

      // ── Phase 2: Flash ACCESS GRANTED ──
      flashAccessGranted(nameEl, originalText, () => {
        // ── Phase 3: Show vault reveal ──
        showVaultReveal(revealEl);
        if (onComplete) onComplete();
      });
    }
  }, scrambleInterval);
}

/**
 * Briefly replaces the project name with "ACCESS GRANTED" in green,
 * then restores the original text.
 */
function flashAccessGranted(nameEl, originalText, callback) {
  if (!nameEl) {
    if (callback) callback();
    return;
  }

  nameEl.textContent = 'ACCESS GRANTED';
  nameEl.style.color = '#06ffc7';
  nameEl.style.textShadow = '0 0 20px rgba(6,255,199,0.6), 0 0 40px rgba(6,255,199,0.3)';

  setTimeout(() => {
    nameEl.textContent = originalText;
    nameEl.style.color = '';
    nameEl.style.textShadow = '';
    if (callback) callback();
  }, 1200);
}

/**
 * Populates and reveals the vault content panel with
 * a Java Swing code snippet and OOP principles.
 */
function showVaultReveal(revealEl) {
  if (!revealEl) return;

  // Build content if not already populated
  if (!revealEl.querySelector('.vault-content')) {
    revealEl.innerHTML = `
      <div class="vault-content">
        <h4 class="vault-title">🔓 Vault Decrypted — OOP Blueprint</h4>

        <pre class="vault-code"><code><span class="syn-keyword">public class</span> <span class="syn-type">DigitalDiary</span> <span class="syn-keyword">extends</span> <span class="syn-type">JFrame</span> {

    <span class="syn-comment">// Encapsulation: private fields with controlled access</span>
    <span class="syn-keyword">private</span> <span class="syn-type">String</span> encryptedPassword;
    <span class="syn-keyword">private</span> <span class="syn-type">ArrayList</span>&lt;<span class="syn-type">DiaryEntry</span>&gt; entries;
    <span class="syn-keyword">private</span> <span class="syn-type">AuthManager</span> auth;

    <span class="syn-comment">// Serialization: persist diary state to disk</span>
    <span class="syn-keyword">implements</span> <span class="syn-type">Serializable</span>

    <span class="syn-keyword">public void</span> <span class="syn-function">authenticate</span>(<span class="syn-type">String</span> input) {
        <span class="syn-keyword">if</span> (auth.<span class="syn-function">verify</span>(input, encryptedPassword)) {
            <span class="syn-function">unlockDiary</span>();
        }
    }

    <span class="syn-keyword">private void</span> <span class="syn-function">unlockDiary</span>() {
        entries <span class="syn-operator">=</span> <span class="syn-function">deserialize</span>(<span class="syn-string">"diary.dat"</span>);
        <span class="syn-function">renderSwingUI</span>(entries);
    }
}</code></pre>

        <div class="vault-principles">
          <div class="principle-tag">
            <span class="principle-icon">◆</span> Encapsulation
          </div>
          <div class="principle-tag">
            <span class="principle-icon">◆</span> Serialization
          </div>
          <div class="principle-tag">
            <span class="principle-icon">◆</span> Authentication
          </div>
        </div>
      </div>
    `;
  }

  // Activate reveal with animation class
  revealEl.classList.add('active');
}
