// ═══════════════════════════════════════════════════════════════
// dsaSandbox.js — Interactive DSA Visualization
// Binary Search Tree canvas + syntax-highlighted code editor
// ═══════════════════════════════════════════════════════════════

/**
 * Initializes the DSA sandbox:
 *  • HiDPI BST canvas with animated nodes, hover tooltips, click highlighting
 *  • Syntax-highlighted C++ code editor panel with line numbers
 */
export function initDSASandbox() {
  const canvas = document.getElementById('bst-canvas');
  const tooltip = document.getElementById('bst-tooltip');
  const codeEditor = document.getElementById('code-editor');

  if (!canvas || !codeEditor) return;

  const ctx = canvas.getContext('2d');

  // ── State ──
  const state = {
    tree: null,
    nodes: [],           // flat list of { value, x, y, targetX, targetY, depth, parentValue, side, left, right }
    hoveredNode: null,
    highlightedPath: [],  // search path node values
    highlightTimer: null,
    animationStart: performance.now(),
    dpr: window.devicePixelRatio || 1,
  };

  // ── Build BST & compute layout ──
  state.tree = buildBST([50, 30, 70, 20, 40, 60, 80, 10, 25]);
  computeNodePositions(state, canvas);

  // ── Render code editor ──
  renderCodeEditor(codeEditor);

  // ── Setup interactions ──
  setupCanvasInteractions(canvas, ctx, state, tooltip, codeEditor);

  // ── Handle resize ──
  const onResize = () => {
    computeNodePositions(state, canvas);
    // Reset lerp animation
    state.animationStart = performance.now();
    state.nodes.forEach(n => {
      n.x = canvas.width / (2 * state.dpr);
      n.y = 40;
    });
  };
  window.addEventListener('resize', onResize);

  // ── Kick off render loop ──
  setupHiDPI(canvas, ctx, state);
  startRenderLoop(canvas, ctx, state);
}


// ─────────────────────────────────────────────────────────────
// BST DATA STRUCTURE
// ─────────────────────────────────────────────────────────────

class BSTNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

function bstInsert(root, value) {
  if (!root) return new BSTNode(value);
  if (value < root.value) {
    root.left = bstInsert(root.left, value);
  } else {
    root.right = bstInsert(root.right, value);
  }
  return root;
}

function buildBST(values) {
  let root = null;
  for (const v of values) {
    root = bstInsert(root, v);
  }
  return root;
}


// ─────────────────────────────────────────────────────────────
// CANVAS: HiDPI SETUP
// ─────────────────────────────────────────────────────────────

function setupHiDPI(canvas, ctx, state) {
  const dpr = state.dpr;
  const parent = canvas.parentElement;
  const rect = parent.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height || 350;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.scale(dpr, dpr);
}


// ─────────────────────────────────────────────────────────────
// NODE POSITION CALCULATION
// ─────────────────────────────────────────────────────────────

function computeNodePositions(state, canvas) {
  const dpr = state.dpr;
  const parent = canvas.parentElement;
  const rect = parent.getBoundingClientRect();
  const canvasW = rect.width;
  const canvasH = rect.height || 350;

  // Update canvas dims
  canvas.width = canvasW * dpr;
  canvas.height = canvasH * dpr;
  canvas.style.width = canvasW + 'px';
  canvas.style.height = canvasH + 'px';

  // Reset context scale
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);

  state.nodes = [];

  const levelGap = 60;
  const topMargin = 40;

  // Traverse tree to compute target positions
  function traverse(node, depth, xCenter, xSpread, parentVal, side) {
    if (!node) return;

    state.nodes.push({
      value: node.value,
      // Start from center-top for lerp animation
      x: canvasW / 2,
      y: topMargin,
      targetX: xCenter,
      targetY: topMargin + depth * levelGap,
      depth: depth,
      parentValue: parentVal,
      side: side,          // 'left' | 'right' | 'root'
      hasLeft: !!node.left,
      hasRight: !!node.right,
    });

    const childSpread = xSpread / 2;
    traverse(node.left, depth + 1, xCenter - childSpread, childSpread, node.value, 'left');
    traverse(node.right, depth + 1, xCenter + childSpread, childSpread, node.value, 'right');
  }

  const initialSpread = canvasW / 4;
  traverse(state.tree, 0, canvasW / 2, initialSpread, null, 'root');
}


// ─────────────────────────────────────────────────────────────
// RENDER LOOP
// ─────────────────────────────────────────────────────────────

const NODE_RADIUS = 20;

function startRenderLoop(canvas, ctx, state) {
  function frame(timestamp) {
    const elapsed = timestamp - state.animationStart;
    const dpr = state.dpr;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    // Clear
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Lerp nodes toward target positions
    const lerpSpeed = 0.06;
    state.nodes.forEach(node => {
      node.x += (node.targetX - node.x) * lerpSpeed;
      node.y += (node.targetY - node.y) * lerpSpeed;
    });

    // Build a quick lookup map for parent positions
    const posMap = {};
    state.nodes.forEach(n => {
      posMap[n.value] = { x: n.x, y: n.y };
    });

    // ── Draw edges ──
    state.nodes.forEach(node => {
      if (node.parentValue !== null && posMap[node.parentValue]) {
        const parent = posMap[node.parentValue];

        // Check if this edge is in the highlighted path
        const isHighlighted =
          state.highlightedPath.includes(node.value) &&
          state.highlightedPath.includes(node.parentValue);

        ctx.beginPath();
        ctx.moveTo(parent.x, parent.y);
        ctx.lineTo(node.x, node.y);

        if (isHighlighted) {
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = 'rgba(245, 158, 11, 0.4)';
          ctx.shadowBlur = 8;
        } else {
          ctx.strokeStyle = 'rgba(0, 212, 255, 0.2)';
          ctx.lineWidth = 1.5;
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
        }

        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    });

    // ── Draw nodes ──
    state.nodes.forEach(node => {
      const isHovered = state.hoveredNode && state.hoveredNode.value === node.value;
      const isInPath = state.highlightedPath.includes(node.value);

      ctx.beginPath();
      ctx.arc(node.x, node.y, NODE_RADIUS, 0, Math.PI * 2);

      // Fill
      if (isHovered) {
        ctx.fillStyle = '#002233';
      } else {
        ctx.fillStyle = 'rgba(0, 30, 50, 0.8)';
      }
      ctx.fill();

      // Stroke
      if (isInPath) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = 'rgba(245, 158, 11, 0.6)';
        ctx.shadowBlur = 15;
      } else if (isHovered) {
        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(0, 255, 204, 0.6)';
        ctx.shadowBlur = 15;
      } else {
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Value text
      ctx.fillStyle = '#ffffff';
      ctx.font = "bold 12px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.value, node.x, node.y);
    });

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}


// ─────────────────────────────────────────────────────────────
// CANVAS INTERACTIONS: Hover tooltip + click search path
// ─────────────────────────────────────────────────────────────

function setupCanvasInteractions(canvas, ctx, state, tooltip, codeEditor) {
  const dpr = state.dpr;

  // ── Pointer move: hover detection + tooltip ──
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    let found = null;
    for (const node of state.nodes) {
      const dx = mx - node.x;
      const dy = my - node.y;
      if (Math.sqrt(dx * dx + dy * dy) < NODE_RADIUS) {
        found = node;
        break;
      }
    }

    state.hoveredNode = found;

    if (found && tooltip) {
      // Build relationship string
      let relationship = 'root';
      if (found.side === 'left') relationship = 'parent.left';
      else if (found.side === 'right') relationship = 'parent.right';

      tooltip.textContent = `node.value = ${found.value} | depth: ${found.depth} | ${relationship}`;
      tooltip.style.left = (found.x + NODE_RADIUS + 10) + 'px';
      tooltip.style.top = (found.y - 15) + 'px';
      tooltip.classList.add('visible');
    } else if (tooltip) {
      tooltip.classList.remove('visible');
    }

    canvas.style.cursor = found ? 'pointer' : 'default';
  });

  // ── Pointer leave: hide tooltip ──
  canvas.addEventListener('pointerleave', () => {
    state.hoveredNode = null;
    if (tooltip) tooltip.classList.remove('visible');
    canvas.style.cursor = 'default';
  });

  // ── Click: highlight search path ──
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    let clicked = null;
    for (const node of state.nodes) {
      const dx = mx - node.x;
      const dy = my - node.y;
      if (Math.sqrt(dx * dx + dy * dy) < NODE_RADIUS) {
        clicked = node;
        break;
      }
    }

    if (!clicked) return;

    // Find search path from root to this node
    const path = findSearchPath(state.tree, clicked.value);
    if (!path.length) return;

    // Clear previous timer
    if (state.highlightTimer) {
      clearTimeout(state.highlightTimer);
    }

    // Animate path highlighting with delays
    state.highlightedPath = [];
    path.forEach((val, i) => {
      setTimeout(() => {
        state.highlightedPath.push(val);
      }, i * 300);
    });

    // Highlight relevant code line in the editor
    highlightCodeLine(codeEditor, clicked.value);

    // Reset highlights after 2 seconds past last animation
    state.highlightTimer = setTimeout(() => {
      state.highlightedPath = [];
      clearCodeHighlights(codeEditor);
    }, path.length * 300 + 2000);
  });
}

/**
 * Traverses the BST to find the search path to a target value.
 * Returns an array of node values from root to target.
 */
function findSearchPath(root, target) {
  const path = [];
  let current = root;

  while (current) {
    path.push(current.value);
    if (current.value === target) break;
    if (target < current.value) {
      current = current.left;
    } else {
      current = current.right;
    }
  }

  return path;
}


// ─────────────────────────────────────────────────────────────
// CODE EDITOR: Syntax-Highlighted C++ Panel
// ─────────────────────────────────────────────────────────────

/** The raw C++ source lines to render in the editor */
const CPP_SOURCE = [
  '// Binary Search Tree — In-Order Traversal',
  '// Muhim Akhtar | DSA Score: 96/100',
  '',
  '#include <iostream>',
  'using namespace std;',
  '',
  'struct Node {',
  '    int data;',
  '    Node* left;',
  '    Node* right;',
  '    Node(int val) : data(val), left(nullptr), right(nullptr) {}',
  '};',
  '',
  'void inOrder(Node* root) {',
  '    if (root == nullptr) return;',
  '    inOrder(root->left);',
  '    cout << root->data << " ";',
  '    inOrder(root->right);',
  '}',
  '',
  'Node* insert(Node* root, int val) {',
  '    if (!root) return new Node(val);',
  '    if (val < root->data)',
  '        root->left = insert(root->left, val);',
  '    else',
  '        root->right = insert(root->right, val);',
  '    return root;',
  '}',
  '',
  'int main() {',
  '    Node* root = nullptr;',
  '    int values[] = {50,30,70,20,40,60,80};',
  '    for (int v : values)',
  '        root = insert(root, v);',
  '    inOrder(root);  // Output: 20 30 40 50 60 70 80',
  '    return 0;',
  '}',
];

/**
 * C++ syntax highlighter — maps tokens to CSS classes.
 * Processes one line at a time and returns HTML with <span> wrappers.
 */
function highlightCppLine(line) {
  if (!line) return '';

  // Escape HTML entities first
  let escaped = line
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Order matters: comments first (they override everything on the line)
  if (escaped.trimStart().startsWith('//')) {
    return `<span class="syn-comment">${escaped}</span>`;
  }

  // #include directive
  if (escaped.trimStart().startsWith('#include')) {
    return escaped.replace(
      /(#include)\s*(&lt;.*?&gt;)/,
      '<span class="syn-keyword">$1</span> <span class="syn-string">$2</span>'
    );
  }

  // Inline comments (everything after //)
  let inlineComment = '';
  const commentIdx = escaped.indexOf('//');
  if (commentIdx !== -1) {
    inlineComment = `<span class="syn-comment">${escaped.slice(commentIdx)}</span>`;
    escaped = escaped.slice(0, commentIdx);
  }

  // String literals "..."
  escaped = escaped.replace(
    /"([^"]*)"/g,
    '<span class="syn-string">"$1"</span>'
  );

  // Keywords
  const keywords = [
    'int', 'void', 'if', 'return', 'using', 'namespace', 'struct',
    'for', 'nullptr', 'include', 'new', 'else', 'public', 'private',
    'class', 'extends', 'implements',
  ];
  const kwPattern = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
  escaped = escaped.replace(kwPattern, '<span class="syn-keyword">$1</span>');

  // Type names (Node, cout, string, etc.)
  const types = ['Node', 'cout', 'string', 'endl'];
  const typePattern = new RegExp(`\\b(${types.join('|')})\\b`, 'g');
  escaped = escaped.replace(typePattern, '<span class="syn-type">$1</span>');

  // Function names (word followed by parenthesis)
  escaped = escaped.replace(
    /\b(inOrder|insert|main)\s*(?=\()/g,
    '<span class="syn-function">$1</span>'
  );

  // Numbers (standalone digits)
  escaped = escaped.replace(
    /\b(\d+)\b/g,
    '<span class="syn-number">$1</span>'
  );

  // Pointer/reference operators
  escaped = escaped.replace(
    /(\*|&amp;)(?=\s|[a-zA-Z])/g,
    '<span class="syn-ptr">$1</span>'
  );

  // Operators: << >> = < > ! :
  escaped = escaped.replace(
    /(&lt;&lt;|&gt;&gt;|==|!=|&lt;=|&gt;=|&lt;|&gt;|=)/g,
    '<span class="syn-operator">$1</span>'
  );

  return escaped + inlineComment;
}

/**
 * Renders the full code editor panel with line numbers,
 * syntax-highlighted code, and a blinking cursor at the end.
 */
function renderCodeEditor(container) {
  container.innerHTML = '';

  CPP_SOURCE.forEach((line, index) => {
    const lineDiv = document.createElement('div');
    lineDiv.className = 'code-line';
    lineDiv.dataset.lineNum = index + 1;

    // Line number
    const lineNum = document.createElement('span');
    lineNum.className = 'code-line-num';
    lineNum.textContent = index + 1;

    // Code content
    const codeContent = document.createElement('span');
    codeContent.className = 'code-content';
    codeContent.innerHTML = highlightCppLine(line);

    lineDiv.appendChild(lineNum);
    lineDiv.appendChild(codeContent);
    container.appendChild(lineDiv);
  });

  // Blinking cursor at the end
  const cursorDiv = document.createElement('div');
  cursorDiv.className = 'code-cursor';
  container.appendChild(cursorDiv);
}


// ─────────────────────────────────────────────────────────────
// CODE ↔ BST LINKING
// ─────────────────────────────────────────────────────────────

/**
 * Maps clicked BST node values to relevant code lines.
 * Highlights the insert function when any node is clicked,
 * since every value passes through insert().
 *
 * Special mappings:
 *  - Root node (50) → main() line with root = nullptr
 *  - Leaf nodes    → the recursive insert calls
 *  - Any node      → the inOrder traversal call
 */
function highlightCodeLine(codeEditor, nodeValue) {
  clearCodeHighlights(codeEditor);

  const lines = codeEditor.querySelectorAll('.code-line');

  // Lines to highlight (1-indexed line numbers)
  const highlightLines = new Set();

  // Always highlight the insert function signature (line 21)
  highlightLines.add(21);

  // Always highlight the for loop that inserts values (line 33)
  highlightLines.add(33);

  // Highlight main() insert call (line 34)
  highlightLines.add(34);

  // If root node, also highlight root declaration (line 31)
  if (nodeValue === 50) {
    highlightLines.add(31);
  }

  // Highlight the inOrder call (line 35) — traversal visits all nodes
  highlightLines.add(35);

  // If it's a left-child insert, highlight left branch (line 23-24)
  if (nodeValue < 50) {
    highlightLines.add(23);
    highlightLines.add(24);
  } else if (nodeValue > 50) {
    // Right-child insert (line 25-26)
    highlightLines.add(25);
    highlightLines.add(26);
  }

  lines.forEach(line => {
    const num = parseInt(line.dataset.lineNum, 10);
    if (highlightLines.has(num)) {
      line.classList.add('active');
    }
  });
}

function clearCodeHighlights(codeEditor) {
  if (!codeEditor) return;
  codeEditor.querySelectorAll('.code-line.active').forEach(el => {
    el.classList.remove('active');
  });
}
