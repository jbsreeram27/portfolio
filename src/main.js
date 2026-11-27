/**
 * Main Application Orchestration for JB SREERAM 3D Portfolio
 * Dual-Video 120fps Canvas Scroller + Stark HUD Telemetry
 */

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { sound } from './audio.js';
import { ParticleEngine } from './particles.js';
import { ScrollerEngine } from './scroller.js';
import { StarkTerminal } from './terminal.js';
import { ProjectModal } from './modal.js';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lenis Smooth Scroll
  const lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    orientation: 'vertical',
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // 2. DOM Elements
  const heroCanvas = document.getElementById('hero-canvas');
  const particleCanvas = document.getElementById('particle-canvas');
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderPct = document.getElementById('loader-pct');
  const audioToggle = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  const customReticle = document.getElementById('custom-reticle');
  const hudCoords = document.getElementById('hud-coords');
  const scrollIndicator = document.getElementById('scroll-indicator-bar');
  const scrollPctLabel = document.getElementById('scroll-pct-label');
  const shockwave = document.getElementById('shockwave-overlay');
  const coreTempEl = document.getElementById('core-temp');
  const modeToggleBtn = document.getElementById('mode-toggle-btn');
  const modeBtnLabel = document.getElementById('mode-btn-label');
  const terminalHud = document.getElementById('stark-terminal-hud');
  const terminalInput = document.getElementById('terminal-input');
  const terminalOutput = document.getElementById('terminal-output');

  const stages = [
    document.getElementById('stage-1'),
    document.getElementById('stage-2'),
    document.getElementById('stage-3'),
    document.getElementById('stage-4'),
  ];

  let currentStageIndex = 0;

  // 3. Initialize Nanotech Particle Engine
  const particles = new ParticleEngine(particleCanvas);

  // 4. Custom Reticle Cursor Follow & Target Lock
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let reticleX = mouseX;
  let reticleY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (hudCoords) {
      hudCoords.textContent = `X: ${Math.round(mouseX)} | Y: ${Math.round(mouseY)}`;
    }
  });

  function updateReticle() {
    reticleX += (mouseX - reticleX) * 0.22;
    reticleY += (mouseY - reticleY) * 0.22;
    if (customReticle) {
      customReticle.style.left = `${reticleX}px`;
      customReticle.style.top = `${reticleY}px`;
    }
    requestAnimationFrame(updateReticle);
  }
  updateReticle();

  // Attach hover sounds & reticle expansion to interactive elements
  function bindInteractiveSounds() {
    document.querySelectorAll('button, a, .tech-card, .project-item, .uplink-node, .term-chip').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        customReticle?.classList.add('active-target');
        sound.playHoverBlip();
      });
      el.addEventListener('mouseleave', () => {
        customReticle?.classList.remove('active-target');
      });
      el.addEventListener('click', () => {
        sound.playClickBlip();
      });
    });
  }
  bindInteractiveSounds();

  // 5. Initialize Dual-Video Scroller Canvas Engine
  const scroller = new ScrollerEngine(heroCanvas, {
    onProgress: (pct) => {
      if (loaderBar) loaderBar.style.width = `${pct}%`;
      if (loaderPct) loaderPct.textContent = `${pct}%`;
    },
    onLoaded: () => {
      setTimeout(() => {
        preloader?.classList.add('loaded');
        // Initial Repulsor Shockwave
        triggerRepulsorShockwave();
      }, 400);
    },
  });

  scroller.preloadAllFrames().then(() => {
    scroller.setupScrollTrigger(gsap, ScrollTrigger, '#scroll-wrapper');
  });

  // 6. Mode Switcher (Unified 338F -> Seq 1 Suit -> Seq 2 Flight)
  const modes = ['UNIFIED', 'SEQ1', 'SEQ2'];
  const modeLabels = ['MODE: DUAL 338F', 'MODE: SEQ 1 SUIT', 'MODE: SEQ 2 FLIGHT'];
  let currentModeIdx = 0;

  modeToggleBtn?.addEventListener('click', () => {
    currentModeIdx = (currentModeIdx + 1) % modes.length;
    const selectedMode = modes[currentModeIdx];
    scroller.setMode(selectedMode);
    if (modeBtnLabel) {
      modeBtnLabel.textContent = modeLabels[currentModeIdx];
    }
    triggerRepulsorShockwave();
  });

  // 7. Repulsor Blast Function
  function triggerRepulsorShockwave() {
    sound.playThrusterBurn();
    if (shockwave) {
      shockwave.classList.remove('active');
      void shockwave.offsetWidth;
      shockwave.classList.add('active');
    }
    particles.triggerRepulsorBurst(window.innerWidth / 2, window.innerHeight / 2);
  }

  window.addEventListener('stark-repulsor-blast', () => {
    triggerRepulsorShockwave();
  });

  document.getElementById('btn-fire-thrusters')?.addEventListener('click', () => {
    triggerRepulsorShockwave();
  });

  // 8. Handle Stage Switching & Telemetry from Scroll Progress
  window.addEventListener('stark-scroll-progress', (e) => {
    const { progress } = e.detail;
    const pct = Math.round(progress * 100);

    // Update right sidebar progress track
    if (scrollIndicator) {
      scrollIndicator.style.top = `${progress * 75}%`;
    }

    let activeStageIndex = 0;
    let stageName = 'STAGE 01 // IDENTITY';

    if (progress < 0.25) {
      activeStageIndex = 0;
      stageName = `STAGE 01 // ${pct}%`;
    } else if (progress < 0.52) {
      activeStageIndex = 1;
      stageName = `STAGE 02 // ${pct}%`;
    } else if (progress < 0.78) {
      activeStageIndex = 2;
      stageName = `STAGE 03 // ${pct}%`;
    } else {
      activeStageIndex = 3;
      stageName = `STAGE 04 // ${pct}%`;
    }

    if (scrollPctLabel) {
      scrollPctLabel.textContent = stageName;
    }

    // Play stage transition sound when stage changes
    if (activeStageIndex !== currentStageIndex) {
      currentStageIndex = activeStageIndex;
      sound.playStageTransition(currentStageIndex + 1);
    }

    stages.forEach((stage, idx) => {
      if (stage) {
        if (idx === activeStageIndex) {
          stage.classList.add('active');
        } else {
          stage.classList.remove('active');
        }
      }
    });

    // Dynamic temperature fluctuation simulation
    if (coreTempEl) {
      const temp = (37.2 + Math.sin(progress * Math.PI * 4) * 2.8).toFixed(1);
      coreTempEl.textContent = `${temp}°C // NOMINAL`;
    }
  });

  // 9. Smooth Scroll Buttons
  document.getElementById('btn-scroll-skills')?.addEventListener('click', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    lenis.scrollTo(maxScroll * 0.35, { duration: 1.5 });
  });

  document.getElementById('btn-scroll-projects')?.addEventListener('click', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    lenis.scrollTo(maxScroll * 0.65, { duration: 1.5 });
  });

  document.getElementById('nav-contact-btn')?.addEventListener('click', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    lenis.scrollTo(maxScroll, { duration: 1.8 });
  });

  // 10. Initialize Audio Toggle
  audioToggle?.addEventListener('click', () => {
    const isUnmuted = sound.toggleMute();
    if (audioToggle) {
      if (isUnmuted) {
        audioToggle.classList.add('audio-active');
        if (audioLabel) audioLabel.textContent = 'AUDIO: ON';
      } else {
        audioToggle.classList.remove('audio-active');
        if (audioLabel) audioLabel.textContent = 'AUDIO: OFF';
      }
    }
  });

  // 11. Initialize Interactive Terminal
  const terminal = new StarkTerminal(terminalHud, terminalInput, terminalOutput, scroller);

  const openTerminalBtn = document.getElementById('open-terminal-btn');
  const btnQuickTerminal = document.getElementById('btn-quick-terminal');
  const btnContactTerminal = document.getElementById('btn-contact-terminal');
  const termMinBtn = document.getElementById('term-min-btn');
  const termCloseBtn = document.getElementById('term-close-btn');

  function openTerminal() {
    terminalHud?.classList.remove('hidden', 'minimized');
    terminalInput?.focus();
    sound.playClickBlip();
  }

  openTerminalBtn?.addEventListener('click', openTerminal);
  btnQuickTerminal?.addEventListener('click', openTerminal);
  btnContactTerminal?.addEventListener('click', openTerminal);

  termMinBtn?.addEventListener('click', () => {
    terminalHud?.classList.toggle('minimized');
    sound.playHoverBlip();
  });

  termCloseBtn?.addEventListener('click', () => {
    terminalHud?.classList.add('hidden');
    sound.playHoverBlip();
  });

  // 12. Initialize Project Modal System
  new ProjectModal();
});
