/**
 * Stark Industries Interactive Command Terminal for JB SREERAM
 */

import { sound } from './audio.js';

export class StarkTerminal {
  constructor(containerEl, inputEl, outputEl, scrollerEngine) {
    this.container = containerEl;
    this.input = inputEl;
    this.output = outputEl;
    this.scroller = scrollerEngine;
    this.history = [];
    this.historyIndex = -1;

    this.commands = {
      help: () => `
<span class="cmd-cyan">AVAILABLE PROTOCOLS:</span>
  <span class="cmd-gold">skills</span>        - Inspect Neural & Architecture Stack
  <span class="cmd-gold">projects</span>      - Display Tactical Arsenal & Deployed Systems
  <span class="cmd-gold">bio</span>           - Background Dossier for JB SREERAM
  <span class="cmd-gold">contact</span>       - Establish Direct Uplink / Communication Nodes
  <span class="cmd-gold">mode &lt;type&gt;</span>  - Switch Video Scroller Mode (unified, seq1, seq2, video)
  <span class="cmd-gold">thruster</span>      - Fire Mark LXXXV Nanite Repulsors
  <span class="cmd-gold">audio</span>         - Toggle Stark Synthesizer (ON/OFF)
  <span class="cmd-gold">clear</span>         - Flush Terminal Buffer
      `,
      skills: () => `
<span class="cmd-cyan">-- JB SREERAM // SYSTEM ARCHITECTURE STACK --</span>
[FRONTEND & 3D]   React 19, Next.js 15, Three.js, WebGL, GSAP, TailwindCSS, Canvas 120fps
[BACKEND & CLOUD] Node.js, Python, FastAPI, Docker, Kubernetes, AWS Lambda, PostgreSQL, Redis
[AI & AGENTS]     Gemini API, LangChain, Multi-Agent Swarms, Computer Vision, RAG Systems
[SYSTEMS & PERF]  Web Audio API, WebAssembly, Hardware-Accelerated Canvas Pipelines
      `,
      projects: () => `
<span class="cmd-cyan">-- DEPLOYED TACTICAL ARSENAL --</span>
1. <span class="cmd-gold">PROJECT A.E.G.I.S.</span>    - Autonomous Multi-Agent AI Swarm Engine
2. <span class="cmd-gold">PROJECT V.I.S.I.O.N.</span>  - Real-time WebGL 3D Spatial Audio Visualizer
3. <span class="cmd-gold">PROJECT M.A.R.K.</span>    - Ultra-High Performance 120fps Canvas Scroller
4. <span class="cmd-gold">PROJECT A.R.C.</span>      - Decentralized Cloud Infrastructure & Telemetry
5. <span class="cmd-gold">PROJECT J.A.R.V.I.S.</span>  - Multimodal Real-Time Streaming Agent
Type <span class="cmd-cyan">contact</span> to request repository access or initiate collaboration.
      `,
      bio: () => `
<span class="cmd-cyan">-- DOSSIER: JB SREERAM --</span>
ROLE: Full-Stack Architect & Creative AI Engineer
EXPERTISE: Next-Gen Web Applications, 3D WebGL Experiences & Autonomous AI Systems
PHILOSOPHY: "Engineering state-of-the-art digital experiences with mathematical precision and uncompromising visual aesthetics."
STATUS: ACTIVE // OPEN FOR HIGH-IMPACT ROLES & INNOVATION LABS
      `,
      contact: () => `
<span class="cmd-cyan">-- DIRECT UPLINK CHANNELS --</span>
EMAIL:    <a href="mailto:jbsreeram@gmail.com" class="term-link">jbsreeram@gmail.com</a>
GITHUB:   <a href="https://github.com" target="_blank" class="term-link">github.com/jbsreeram</a>
LINKEDIN: <a href="https://linkedin.com" target="_blank" class="term-link">linkedin.com/in/jbsreeram</a>
RESUME:   <a href="#" class="term-link" id="term-resume-btn">[DOWNLOAD_TELEMETRY_CV.PDF]</a>
      `,
      mode: (arg) => {
        if (!arg) return `<span class="cmd-gold">Usage: mode &lt;unified | seq1 | seq2 | video&gt;</span>`;
        const m = arg.toLowerCase();
        if (m === 'unified' || m === 'all') {
          this.scroller?.setMode('UNIFIED');
          return `<span class="cmd-green">SCROLLER MODE: UNIFIED (Phase 1 Armor + Phase 2 Flight) [338 Frames]</span>`;
        } else if (m === 'seq1' || m === 'suit') {
          this.scroller?.setMode('SEQ1');
          return `<span class="cmd-green">SCROLLER MODE: SEQUENCE 1 (Futuristic Armor Assembly) [169 Frames]</span>`;
        } else if (m === 'seq2' || m === 'flight') {
          this.scroller?.setMode('SEQ2');
          return `<span class="cmd-green">SCROLLER MODE: SEQUENCE 2 (Cinematic Flight & Repulsor Thrust) [169 Frames]</span>`;
        } else if (m === 'video') {
          const videoOverlay = document.getElementById('video-player-modal');
          if (videoOverlay) videoOverlay.classList.add('active');
          return `<span class="cmd-green">LIVE 4K CINEMATIC VIDEO PLAYER ACTIVATED</span>`;
        }
        return `<span class="cmd-red">Unknown mode '${arg}'. Choose: unified, seq1, seq2, video</span>`;
      },
      thruster: () => {
        sound.playThrusterBurn();
        const shockwave = document.getElementById('shockwave-overlay');
        if (shockwave) {
          shockwave.classList.remove('active');
          void shockwave.offsetWidth;
          shockwave.classList.add('active');
        }
        window.dispatchEvent(new CustomEvent('stark-repulsor-blast'));
        return `<span class="cmd-gold">REPULSOR THRUSTERS ENGAGED: 100% MAXIMUM POWER</span>`;
      },
      audio: () => {
        const active = sound.toggleMute();
        return `<span class="cmd-cyan">STARK SYNTHESIZER:</span> ${active ? '<span class="cmd-green">ONLINE [ACTIVE]</span>' : '<span class="cmd-red">MUTED</span>'}`;
      },
      clear: () => {
        this.output.innerHTML = '';
        return null;
      },
    };

    this.init();
    this.initDraggable();
  }

  init() {
    if (!this.input || !this.output) return;

    this.printLine(`STARK OS [v9.8.5-MARK-LXXXV]`);
    this.printLine(`User: <span class="cmd-cyan">JB SREERAM</span> // Authorization: <span class="cmd-gold">OMEGA-LEVEL</span>`);
    this.printLine(`Dual-Video Scroller System: <span class="cmd-green">ONLINE [338 FRAMES READY]</span>`);
    this.printLine(`Type <span class="cmd-cyan">'help'</span> for operational protocols.\n`);

    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = this.input.value.trim();
        if (val) {
          this.history.push(val);
          this.historyIndex = this.history.length;
          this.execute(val);
          this.input.value = '';
        }
      } else if (e.key === 'ArrowUp') {
        if (this.historyIndex > 0) {
          this.historyIndex--;
          this.input.value = this.history[this.historyIndex] || '';
        }
      } else if (e.key === 'ArrowDown') {
        if (this.historyIndex < this.history.length - 1) {
          this.historyIndex++;
          this.input.value = this.history[this.historyIndex] || '';
        } else {
          this.historyIndex = this.history.length;
          this.input.value = '';
        }
      }
    });

    // Quick Command Buttons
    document.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        sound.playClickBlip();
        this.execute(cmd);
      });
    });
  }

  initDraggable() {
    const header = this.container.querySelector('.terminal-header');
    if (!header) return;

    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    header.addEventListener('mousedown', (e) => {
      if (e.target.closest('.terminal-ctrl-btn')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = this.container.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;
      this.container.style.bottom = 'auto';
      this.container.style.right = 'auto';
      this.container.style.left = `${initialLeft}px`;
      this.container.style.top = `${initialTop}px`;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      this.container.style.left = `${Math.max(10, Math.min(window.innerWidth - 300, initialLeft + dx))}px`;
      this.container.style.top = `${Math.max(10, Math.min(window.innerHeight - 150, initialTop + dy))}px`;
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });
  }

  printLine(html) {
    const p = document.createElement('div');
    p.className = 'term-line';
    p.innerHTML = html;
    this.output.appendChild(p);
    this.output.scrollTop = this.output.scrollHeight;
  }

  execute(cmdStr) {
    this.printLine(`<span class="term-prompt">stark@sreeram:~$</span> ${cmdStr}`);
    sound.playHoverBlip();

    const parts = cmdStr.trim().split(/\s+/);
    const mainCmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    const handler = this.commands[mainCmd];
    if (handler) {
      const response = handler(arg);
      if (response) {
        this.printLine(response);
      }
    } else {
      this.printLine(`<span class="cmd-red">Command not recognized: '${mainCmd}'. Type 'help' for protocols.</span>`);
    }
  }
}
