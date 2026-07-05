/**
 * ═══════════════════════════════════════════════════════════════
 *  HERO SECTION — Anti-Gravity Pod
 *  AI-generated avatar image in holographic frame with
 *  floating platform & orbiting info panels
 * ═══════════════════════════════════════════════════════════════
 *
 *  Design tokens used:
 *    --accent-violet  #8b5cf6
 *    --accent-blue    #00d4ff
 *    --accent-cyan    #06ffc7
 *    --bg-primary     #040410
 */

import * as THREE from 'three';

// ─── Design Tokens ───
const VIOLET  = 0x8b5cf6;
const BLUE    = 0x00d4ff;
const CYAN    = 0x06ffc7;

// ─── Holographic Frame Shader ───
const holoFrameVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const holoFrameFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    // Animated border glow
    float borderX = smoothstep(0.0, 0.03, vUv.x) * smoothstep(1.0, 0.97, vUv.x);
    float borderY = smoothstep(0.0, 0.03, vUv.y) * smoothstep(1.0, 0.97, vUv.y);
    float border = 1.0 - (borderX * borderY);

    // Scan line effect
    float scanLine = sin(vUv.y * 120.0 + uTime * 3.0) * 0.5 + 0.5;
    scanLine = smoothstep(0.3, 0.7, scanLine) * 0.08;

    // Horizontal scan bar
    float scanBar = smoothstep(0.0, 0.01, abs(vUv.y - fract(uTime * 0.15))) * 0.15;
    scanBar = (1.0 - scanBar);

    // Color: violet border with cyan pulse
    float pulse = sin(uTime * 2.0) * 0.5 + 0.5;
    vec3 borderColor = mix(vec3(0.54, 0.36, 0.96), vec3(0.0, 0.83, 1.0), pulse * 0.5);

    float alpha = border * (0.6 + pulse * 0.4) + scanLine;
    gl_FragColor = vec4(borderColor, alpha * 0.7);
  }
`;

// ─── Orbit Panel Data ───
const PANEL_DATA = [
  { text: 'CGPA 3.82',      radius: 3.2, speed: 0.35,  yOffset: 1.8, phase: 0.0   },
  { text: '96/100 DSA',     radius: 3.6, speed: -0.28, yOffset: 1.2, phase: 1.25  },
  { text: 'Full-Stack Dev', radius: 2.8, speed: 0.42,  yOffset: 0.5, phase: 2.50  },
  { text: 'Problem Solver', radius: 3.4, speed: -0.38, yOffset: -0.1, phase: 3.75 },
  { text: 'COMSATS 28',     radius: 3.0, speed: 0.30,  yOffset: 2.4, phase: 5.00  },
];


/**
 * Injects the orbit-panel stylesheet into <head> once.
 */
function injectOrbitPanelStyles() {
  if (document.getElementById('orbit-panel-styles')) return;

  const style = document.createElement('style');
  style.id = 'orbit-panel-styles';
  style.textContent = `
    .orbit-panel {
      position: absolute;
      white-space: nowrap;
      pointer-events: none;
      background: rgba(10, 10, 30, 0.6);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(139, 92, 246, 0.2);
      border-radius: 8px;
      padding: 8px 16px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.7rem;
      color: #00d4ff;
      text-shadow: 0 0 6px rgba(0, 212, 255, 0.3);
      transform-style: preserve-3d;
      will-change: transform, opacity;
      opacity: 0;
      transition: opacity 0.8s ease;
      z-index: 2;
      user-select: none;
    }
    .orbit-panel.visible {
      opacity: 1;
    }
    .orbit-panel::before {
      content: '›';
      margin-right: 6px;
      color: #8b5cf6;
      font-weight: 700;
    }
  `;
  document.head.appendChild(style);
}


/**
 * Creates the floating circular platform (neon ring + dark disk).
 */
function createPlatform() {
  const group = new THREE.Group();

  // ── Neon Torus Ring ──
  const torusGeo = new THREE.TorusGeometry(2, 0.05, 16, 64);
  const torusMat = new THREE.MeshStandardMaterial({
    color:             VIOLET,
    emissive:          VIOLET,
    emissiveIntensity: 0.6,
    metalness:         0.5,
    roughness:         0.3,
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  torus.rotation.x = -Math.PI / 2;
  group.add(torus);

  // ── Second ring (cyan, slightly larger) ──
  const torus2Geo = new THREE.TorusGeometry(2.3, 0.025, 16, 64);
  const torus2Mat = new THREE.MeshStandardMaterial({
    color:             BLUE,
    emissive:          BLUE,
    emissiveIntensity: 0.4,
    metalness:         0.5,
    roughness:         0.3,
    transparent:       true,
    opacity:           0.5,
  });
  const torus2 = new THREE.Mesh(torus2Geo, torus2Mat);
  torus2.rotation.x = -Math.PI / 2;
  group.add(torus2);

  // ── Semi-transparent Dark Disk ──
  const diskGeo = new THREE.CylinderGeometry(1.8, 1.8, 0.02, 64);
  const diskMat = new THREE.MeshStandardMaterial({
    color:       0x060618,
    transparent: true,
    opacity:     0.45,
    metalness:   0.2,
    roughness:   0.8,
  });
  const disk = new THREE.Mesh(diskGeo, diskMat);
  group.add(disk);

  return group;
}


/**
 * Creates the avatar as a textured plane with the AI-generated image
 * + holographic frame overlay with scan lines.
 */
function createAvatarImage(scene) {
  const avatarGroup = new THREE.Group();
  avatarGroup.name = 'avatar';

  // ── Load avatar texture ──
  const textureLoader = new THREE.TextureLoader();
  const avatarTexture = textureLoader.load('/avatar.png');
  avatarTexture.colorSpace = THREE.SRGBColorSpace;

  // ── Avatar Image Plane ──
  const imgWidth = 2.8;
  const imgHeight = 2.8;
  const planeGeo = new THREE.PlaneGeometry(imgWidth, imgHeight);
  const planeMat = new THREE.MeshBasicMaterial({
    map: avatarTexture,
    transparent: true,
    side: THREE.DoubleSide,
  });
  const avatarPlane = new THREE.Mesh(planeGeo, planeMat);
  avatarPlane.position.y = 1.6;
  avatarGroup.add(avatarPlane);

  // ── Holographic Frame Overlay ──
  const frameGeo = new THREE.PlaneGeometry(imgWidth + 0.15, imgHeight + 0.15);
  const frameMat = new THREE.ShaderMaterial({
    vertexShader: holoFrameVertexShader,
    fragmentShader: holoFrameFragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0.0 },
    },
  });
  const framePlane = new THREE.Mesh(frameGeo, frameMat);
  framePlane.position.y = 1.6;
  framePlane.position.z = 0.01; // Slightly in front
  avatarGroup.add(framePlane);

  // ── Corner Brackets (decorative) ──
  const cornerMat = new THREE.MeshBasicMaterial({
    color: CYAN,
    transparent: true,
    opacity: 0.7,
  });

  const cornerSize = 0.3;
  const cornerThickness = 0.02;
  const halfW = imgWidth / 2 + 0.05;
  const halfH = imgHeight / 2 + 0.05;

  // Create L-shaped corners
  const corners = [
    { x: -halfW, y: halfH + 1.6,  rx: 0, ry: 0 },    // top-left
    { x: halfW, y: halfH + 1.6,   rx: 0, ry: Math.PI },  // top-right
    { x: -halfW, y: -halfH + 1.6, rx: Math.PI, ry: 0 },  // bottom-left
    { x: halfW, y: -halfH + 1.6,  rx: Math.PI, ry: Math.PI }, // bottom-right
  ];

  corners.forEach(c => {
    // Horizontal line
    const hGeo = new THREE.PlaneGeometry(cornerSize, cornerThickness);
    const hMesh = new THREE.Mesh(hGeo, cornerMat);
    hMesh.position.set(c.x + (c.ry ? -cornerSize/2 : cornerSize/2), c.y, 0.02);
    avatarGroup.add(hMesh);

    // Vertical line
    const vGeo = new THREE.PlaneGeometry(cornerThickness, cornerSize);
    const vMesh = new THREE.Mesh(vGeo, cornerMat);
    vMesh.position.set(c.x, c.y + (c.rx ? cornerSize/2 : -cornerSize/2), 0.02);
    avatarGroup.add(vMesh);
  });

  return { group: avatarGroup, frameMaterial: frameMat };
}


/**
 * Creates 3 holographic scan rings orbiting around the avatar.
 */
function createScanRings() {
  const group = new THREE.Group();
  const rings = [];

  const ringConfigs = [
    { radius: 1.6, tubeRadius: 0.015, color: VIOLET, yPos: 2.2, speed: 1.2 },
    { radius: 1.3, tubeRadius: 0.012, color: BLUE,   yPos: 1.6, speed: -0.9 },
    { radius: 1.0, tubeRadius: 0.010, color: CYAN,   yPos: 1.0, speed: 1.5 },
  ];

  ringConfigs.forEach((cfg) => {
    const geo = new THREE.TorusGeometry(cfg.radius, cfg.tubeRadius, 12, 48);
    const mat = new THREE.MeshStandardMaterial({
      color:             cfg.color,
      emissive:          cfg.color,
      emissiveIntensity: 0.8,
      transparent:       true,
      opacity:           0.5,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.position.y = cfg.yPos;
    ring.userData.speed = cfg.speed;
    ring.userData.baseY = cfg.yPos;
    group.add(ring);
    rings.push(ring);
  });

  return { group, rings };
}


/**
 * Creates the 5 HTML orbit panels.
 */
function createOrbitPanels(mountEl) {
  const panels = [];

  PANEL_DATA.forEach((data) => {
    const panel = document.createElement('div');
    panel.className = 'orbit-panel';
    panel.textContent = data.text;
    panel.dataset.radius  = data.radius;
    panel.dataset.speed   = data.speed;
    panel.dataset.yOffset = data.yOffset;
    panel.dataset.phase   = data.phase;
    mountEl.appendChild(panel);
    panels.push(panel);
  });

  requestAnimationFrame(() => {
    panels.forEach((p) => p.classList.add('visible'));
  });

  return panels;
}


/**
 * Updates orbit panel positions using CSS 3D transforms.
 */
function updateOrbitPanels(panels, elapsed) {
  panels.forEach((panel) => {
    const radius  = parseFloat(panel.dataset.radius);
    const speed   = parseFloat(panel.dataset.speed);
    const yOffset = parseFloat(panel.dataset.yOffset);
    const phase   = parseFloat(panel.dataset.phase);

    const angle = elapsed * speed + phase;

    const x = Math.sin(angle) * radius * 60;
    const z = Math.cos(angle) * radius * 30;
    const y = yOffset * -30 + Math.sin(elapsed * 0.6 + phase) * 8;

    const depthFactor = Math.max(0.2, (z + radius * 30) / (radius * 60));
    const scale = 0.7 + 0.3 * depthFactor;

    panel.style.transform = `
      translate(-50%, -50%)
      translate3d(${x}px, ${y}px, 0px)
      scale(${scale.toFixed(3)})
    `;
    panel.style.opacity = (depthFactor * 0.95).toFixed(3);
    panel.style.zIndex  = z > 0 ? '3' : '1';
  });
}


/**
 * Main factory — creates the full hero section.
 */
export function createHeroSection(scene) {
  injectOrbitPanelStyles();

  const group = new THREE.Group();
  group.name = 'heroSection';

  // ── 1. FLOATING PLATFORM ──
  const platform = createPlatform();
  platform.position.y = 0;
  group.add(platform);

  // ── 2. AVATAR (image + holographic frame) ──
  const { group: avatarGroup, frameMaterial } = createAvatarImage(scene);
  group.add(avatarGroup);

  // ── 3. SCAN RINGS ──
  const { group: scanRingGroup, rings: scanRings } = createScanRings();
  group.add(scanRingGroup);

  // ── Add to scene ──
  scene.add(group);

  // ── 4. HTML ORBIT PANELS ──
  const mountEl = document.getElementById('hero-3d-mount');
  let orbitPanels = [];
  if (mountEl) {
    mountEl.style.position = 'relative';
    orbitPanels = createOrbitPanels(mountEl);
  }

  // ── 5. LIGHTING ──
  const pointLight = new THREE.PointLight(VIOLET, 1.5, 8);
  pointLight.position.set(0, 3, 2);
  group.add(pointLight);

  const rimLight = new THREE.PointLight(BLUE, 0.8, 6);
  rimLight.position.set(-2, 1.5, -1);
  group.add(rimLight);

  const bottomLight = new THREE.PointLight(CYAN, 0.4, 5);
  bottomLight.position.set(0, -0.5, 1);
  group.add(bottomLight);


  // ══════════════════════════════════════════════
  //  UPDATE (called every frame)
  // ══════════════════════════════════════════════
  function update(elapsed) {
    // ── Idle float (sin wave) ──
    const floatY = Math.sin(elapsed * 0.5) * 0.15;
    avatarGroup.position.y = floatY;

    // ── Rotate platform ──
    platform.rotation.y = elapsed * 0.15;

    // ── Rotate scan rings ──
    scanRings.forEach((ring) => {
      const spd = ring.userData.speed;
      ring.rotation.x = elapsed * spd * 0.8;
      ring.rotation.z = elapsed * spd * 0.5;
      ring.position.y = ring.userData.baseY + Math.sin(elapsed * spd + 1.0) * 0.05;
    });

    // ── Update holographic frame shader ──
    frameMaterial.uniforms.uTime.value = elapsed;

    // ── Update HTML orbit panels ──
    if (orbitPanels.length > 0) {
      updateOrbitPanels(orbitPanels, elapsed);
    }
  }


  // ══════════════════════════════════════════════
  //  DISPOSE
  // ══════════════════════════════════════════════
  function dispose() {
    scene.remove(group);

    group.traverse((child) => {
      if (child.isMesh || child.isLineSegments) {
        child.geometry?.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            if (child.material.map) child.material.map.dispose();
            child.material.dispose();
          }
        }
      }
    });

    orbitPanels.forEach((panel) => panel.remove());
    orbitPanels.length = 0;

    const styleEl = document.getElementById('orbit-panel-styles');
    if (styleEl) styleEl.remove();
  }


  return {
    group,
    orbitPanels,
    update,
    dispose,
  };
}
