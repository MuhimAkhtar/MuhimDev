/* ═══════════════════════════════════════════════════════════════
   ANTIGRAVITY CYBER CHAMBER — Master Orchestrator
   Muhim Akhtar's Portfolio
   ═══════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Module imports
import { initBootSequence } from './modules/bootSequence.js';
import { SceneManager } from './modules/sceneManager.js';
import { createParticles } from './modules/particles.js';
import { createHeroSection } from './modules/heroSection.js';
import { initProjectPods } from './modules/projectPods.js';
import { initDSASandbox } from './modules/dsaSandbox.js';
import { initTechTokens } from './modules/techTokens.js';
import { initChatbot } from './modules/chatbot.js';
import { initModeToggle } from './modules/modeToggle.js';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// ─── State ───
let sceneManager = null;
let particles = null;
let heroSection = null;
let clock = null;
let animationRunning = false;
let isAIMode = false;

// ─── Initialize Everything ───
function init() {
  // Start boot sequence first
  initBootSequence(onBootComplete);
}

// ─── Called when boot sequence finishes ───
function onBootComplete() {
  // Initialize 3D scene
  initScene();

  // Initialize UI modules
  initProjectPods();
  initDSASandbox();
  initTechTokens();
  initChatbot();
  initModeToggle();

  // Show navigation and UI elements
  showUI();

  // Setup scroll animations
  setupScrollAnimations();

  // Listen for mode changes
  document.addEventListener('modechange', handleModeChange);

  // Start the render loop
  startRenderLoop();
}

// ─── 3D Scene Initialization ───
function initScene() {
  // Create scene manager (Three.js core)
  sceneManager = new SceneManager();
  const scene = sceneManager.getScene();

  // Add particles
  particles = createParticles(scene);

  // Add hero section (avatar + platform + orbit panels)
  heroSection = createHeroSection(scene);

  // Initialize clock
  clock = new THREE.Clock();
}

// ─── Show UI Elements with Staggered Animation ───
function showUI() {
  const nav = document.querySelector('.main-nav');
  const modeToggle = document.querySelector('.mode-toggle');
  const chatTrigger = document.querySelector('.chatbot-trigger');

  // Stagger reveal
  setTimeout(() => {
    if (nav) nav.classList.add('visible');
  }, 300);

  setTimeout(() => {
    if (modeToggle) modeToggle.classList.add('visible');
  }, 500);

  setTimeout(() => {
    if (chatTrigger) chatTrigger.classList.add('visible');
  }, 800);

  // Animate hero content in
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    gsap.fromTo(heroContent,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: 0.3 }
    );
  }

  // Animate hero badge
  const heroBadge = document.querySelector('.hero-badge');
  if (heroBadge) {
    gsap.fromTo(heroBadge,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)', delay: 0.5 }
    );
  }

  // Animate hero title lines
  const heroLines = document.querySelectorAll('.hero-line');
  heroLines.forEach((line, i) => {
    gsap.fromTo(line,
      { opacity: 0, x: i % 2 === 0 ? -60 : 60 },
      { opacity: 1, x: 0, duration: 1, ease: 'expo.out', delay: 0.6 + i * 0.15 }
    );
  });

  // Animate hero subtitle
  const heroSubtitle = document.querySelector('.hero-subtitle');
  if (heroSubtitle) {
    gsap.fromTo(heroSubtitle,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, delay: 1.0 }
    );
  }

  // Animate CTA buttons
  const heroCTA = document.querySelectorAll('.hero-cta .btn');
  heroCTA.forEach((btn, i) => {
    gsap.fromTo(btn,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.7)', delay: 1.2 + i * 0.12 }
    );
  });
}

// ─── Scroll-Triggered Animations ───
function setupScrollAnimations() {
  // Nav link highlighting on scroll
  const sections = document.querySelectorAll('.section');
  const navLinks = document.querySelectorAll('.nav-link');

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onEnter: () => updateActiveNav(section.id),
      onEnterBack: () => updateActiveNav(section.id),
    });
  });

  // Section headers reveal animation
  const sectionHeaders = document.querySelectorAll('.section-header');
  sectionHeaders.forEach((header) => {
    gsap.fromTo(header,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: header,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Project pods reveal
  const projectPods = document.querySelectorAll('.project-pod');
  projectPods.forEach((pod, i) => {
    gsap.fromTo(pod,
      { opacity: 0, y: 60, rotateX: 5 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.9,
        ease: 'expo.out',
        delay: i * 0.15,
        scrollTrigger: {
          trigger: pod,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // DSA container reveal
  const dsaContainer = document.querySelector('.dsa-container');
  if (dsaContainer) {
    gsap.fromTo(dsaContainer,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: dsaContainer,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  // Tokens container reveal
  const tokensContainer = document.querySelector('.tokens-container');
  if (tokensContainer) {
    gsap.fromTo(tokensContainer,
      { opacity: 0, scale: 0.95 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: tokensContainer,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  // Contact cards stagger reveal
  const contactCards = document.querySelectorAll('.contact-card');
  contactCards.forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 30, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: 'back.out(1.7)',
        delay: i * 0.1,
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Parallax camera movement on scroll (subtle)
  if (sceneManager) {
    ScrollTrigger.create({
      trigger: '#main-content',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (!isAIMode && sceneManager) {
          const camera = sceneManager.getCamera();
          // Subtle camera drift on scroll
          const scrollY = self.progress * 2;
          camera.position.y = -scrollY * 0.5;
        }
      },
    });
  }
}

// ─── Update Active Nav Link ───
function updateActiveNav(sectionId) {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach((link) => {
    if (link.dataset.section === sectionId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// ─── Smooth Scroll for Nav Links ───
document.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = link.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── Render Loop ───
function startRenderLoop() {
  animationRunning = true;

  function animate() {
    if (!animationRunning) return;
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Update particles
    if (particles) {
      particles.update(elapsed);
    }

    // Update hero section (avatar float, orbiting panels, shaders)
    if (heroSection) {
      heroSection.update(elapsed);
    }

    // Render scene with post-processing
    if (sceneManager) {
      sceneManager.render();
    }
  }

  animate();
}

// ─── Mode Change Handler ───
function handleModeChange(e) {
  const mode = e.detail.mode;
  isAIMode = mode === 'ai';

  if (isAIMode) {
    // Dispose 3D scene for performance
    stopRenderLoop();

    if (particles) {
      particles.dispose();
      particles = null;
    }
    if (heroSection) {
      heroSection.dispose();
      heroSection = null;
    }
    if (sceneManager) {
      sceneManager.dispose();
      sceneManager = null;
    }

    // Kill ScrollTrigger instances
    ScrollTrigger.getAll().forEach((st) => st.kill());

  } else {
    // Reinitialize 3D scene
    initScene();
    startRenderLoop();
    setupScrollAnimations();
  }
}

// ─── Stop Render Loop ───
function stopRenderLoop() {
  animationRunning = false;
}

// ─── Smooth scroll anchor links ───
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── Start the application ───
let initialized = false;

function safeInit() {
  if (initialized) return;
  initialized = true;
  init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', safeInit);
} else {
  safeInit();
}

