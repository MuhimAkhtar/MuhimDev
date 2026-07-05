/**
 * sceneManager.js
 * ─────────────────────────────────────────────────────────────
 * Core Three.js scene manager for the portfolio.
 *
 * Responsibilities:
 *   • Scene, Camera, Renderer setup (on #webgl-canvas)
 *   • ACES Filmic tone-mapping, capped pixel ratio
 *   • Exponential fog (#040410)
 *   • Ambient + two coloured point lights
 *   • Post-processing via EffectComposer + UnrealBloomPass
 *   • Mouse-driven parallax camera offset (smooth lerp)
 *   • Window resize handling
 *   • Clean dispose() teardown
 * ─────────────────────────────────────────────────────────────
 */

import * as THREE from 'three';
import { EffectComposer }  from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }      from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

/* ── Design tokens ──────────────────────────────────────────── */
const COLOR_BG_PRIMARY  = 0x040410;
const COLOR_VIOLET      = 0x8b5cf6;
const COLOR_CYAN        = 0x00d4ff;
const COLOR_AMBIENT     = 0x6a5acd; // soft blue-purple

/* ── Defaults ───────────────────────────────────────────────── */
const FOG_DENSITY            = 0.012;
const AMBIENT_INTENSITY      = 0.4;
const BLOOM_STRENGTH         = 0.8;
const BLOOM_RADIUS           = 0.4;
const BLOOM_THRESHOLD        = 0.6;
const PARALLAX_STRENGTH      = 0.35;   // max camera offset in world units
const PARALLAX_EASE          = 0.05;   // lerp factor per frame

export class SceneManager {
  /**
   * @param {object}  [opts]
   * @param {string}  [opts.canvasId='webgl-canvas']
   */
  constructor(opts = {}) {
    const canvasId = opts.canvasId || 'webgl-canvas';

    /* ── Canvas ──────────────────────────────────────────── */
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`[SceneManager] Canvas #${canvasId} not found.`);
    }

    /* ── Sizes (updated on resize) ───────────────────────── */
    this.sizes = {
      width:  window.innerWidth,
      height: window.innerHeight,
    };

    /* ── Mouse state (normalised -1 → 1) ─────────────────── */
    this.mouse   = new THREE.Vector2(0, 0);
    this.target  = new THREE.Vector2(0, 0); // smoothed target
    this._cameraBasePos = new THREE.Vector3(0, 0, 5); // rest position

    /* ── Scene ───────────────────────────────────────────── */
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(COLOR_BG_PRIMARY);
    this.scene.fog = new THREE.FogExp2(COLOR_BG_PRIMARY, FOG_DENSITY);

    /* ── Camera ──────────────────────────────────────────── */
    this.camera = new THREE.PerspectiveCamera(
      60,
      this.sizes.width / this.sizes.height,
      0.1,
      200,
    );
    this.camera.position.copy(this._cameraBasePos);

    /* ── Renderer ────────────────────────────────────────── */
    this.renderer = new THREE.WebGLRenderer({
      canvas:    this.canvas,
      antialias: true,
      alpha:     false,
    });
    this.renderer.setSize(this.sizes.width, this.sizes.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    /* ── Lights ──────────────────────────────────────────── */
    this._setupLights();

    /* ── Post-processing ─────────────────────────────────── */
    this._setupPostProcessing();

    /* ── Event listeners ─────────────────────────────────── */
    this._onResize    = this._handleResize.bind(this);
    this._onMouseMove = this._handleMouseMove.bind(this);

    window.addEventListener('resize',    this._onResize);
    window.addEventListener('mousemove', this._onMouseMove);
  }

  /* ─────────────────────────────────────────────────────────
   * LIGHTS
   * ───────────────────────────────────────────────────────── */
  _setupLights() {
    // Ambient – soft blue-purple fill
    this.ambientLight = new THREE.AmbientLight(COLOR_AMBIENT, AMBIENT_INTENSITY);
    this.scene.add(this.ambientLight);

    // Point light 1 – Violet
    this.pointLightViolet = new THREE.PointLight(COLOR_VIOLET, 1.5, 50);
    this.pointLightViolet.position.set(5, 5, 5);
    this.scene.add(this.pointLightViolet);

    // Point light 2 – Cyan
    this.pointLightCyan = new THREE.PointLight(COLOR_CYAN, 1.5, 50);
    this.pointLightCyan.position.set(-5, 3, -5);
    this.scene.add(this.pointLightCyan);
  }

  /* ─────────────────────────────────────────────────────────
   * POST-PROCESSING
   * ───────────────────────────────────────────────────────── */
  _setupPostProcessing() {
    const renderTarget = new THREE.WebGLRenderTarget(
      this.sizes.width,
      this.sizes.height,
      {
        type:      THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      },
    );

    this.composer = new EffectComposer(this.renderer, renderTarget);

    // Base render pass
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    // Unreal Bloom
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.sizes.width, this.sizes.height),
      BLOOM_STRENGTH,
      BLOOM_RADIUS,
      BLOOM_THRESHOLD,
    );
    this.composer.addPass(this.bloomPass);
  }

  /* ─────────────────────────────────────────────────────────
   * EVENT HANDLERS
   * ───────────────────────────────────────────────────────── */
  _handleResize() {
    this.sizes.width  = window.innerWidth;
    this.sizes.height = window.innerHeight;

    // Camera
    this.camera.aspect = this.sizes.width / this.sizes.height;
    this.camera.updateProjectionMatrix();

    // Renderer
    this.renderer.setSize(this.sizes.width, this.sizes.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Composer
    this.composer.setSize(this.sizes.width, this.sizes.height);
    this.bloomPass.resolution.set(this.sizes.width, this.sizes.height);
  }

  _handleMouseMove(event) {
    // Normalise to -1 … 1
    this.mouse.x =  (event.clientX / this.sizes.width)  * 2 - 1;
    this.mouse.y = -(event.clientY / this.sizes.height) * 2 + 1;
  }

  /* ─────────────────────────────────────────────────────────
   * PUBLIC API
   * ───────────────────────────────────────────────────────── */

  /**
   * Add an Object3D (mesh, group, etc.) to the scene.
   * @param {THREE.Object3D} object
   */
  addToScene(object) {
    this.scene.add(object);
  }

  /** @returns {THREE.PerspectiveCamera} */
  getCamera() {
    return this.camera;
  }

  /** @returns {THREE.Scene} */
  getScene() {
    return this.scene;
  }

  /**
   * Main render loop tick — call once per rAF.
   * Applies mouse parallax and renders through the composer.
   */
  render() {
    // ── Smooth parallax camera ──────────────────────────
    this.target.x += (this.mouse.x - this.target.x) * PARALLAX_EASE;
    this.target.y += (this.mouse.y - this.target.y) * PARALLAX_EASE;

    this.camera.position.x = this._cameraBasePos.x + this.target.x * PARALLAX_STRENGTH;
    this.camera.position.y = this._cameraBasePos.y + this.target.y * PARALLAX_STRENGTH;

    // Keep camera looking at origin
    this.camera.lookAt(0, 0, 0);

    // ── Render via post-processing composer ─────────────
    this.composer.render();
  }

  /**
   * Clean up all GPU resources and event listeners.
   */
  dispose() {
    window.removeEventListener('resize',    this._onResize);
    window.removeEventListener('mousemove', this._onMouseMove);

    // Dispose lights
    this.scene.remove(this.ambientLight);
    this.scene.remove(this.pointLightViolet);
    this.scene.remove(this.pointLightCyan);

    // Dispose post-processing
    this.composer.dispose();

    // Dispose renderer
    this.renderer.dispose();
    this.renderer.forceContextLoss();

    // Clear scene
    this.scene.traverse((child) => {
      if (child.isMesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else if (child.material) {
          child.material.dispose();
        }
      }
    });
  }
}
