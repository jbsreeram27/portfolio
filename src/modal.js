/**
 * Tactical Project Modal & Deep-Dive Viewer for JB SREERAM Portfolio
 */

import { sound } from './audio.js';

const PROJECT_DOSSIERS = {
  aegis: {
    id: 'aegis',
    title: 'PROJECT A.E.G.I.S.',
    subtitle: 'Autonomous Multi-Agent AI Swarm Engine',
    category: 'AI & AGENTIC SYSTEMS',
    metrics: [
      { label: 'Agent Throughput', val: '2,400 msg/sec' },
      { label: 'Latency', val: '< 18ms' },
      { label: 'Orchestration', val: 'Graph RAG + Vector DB' }
    ],
    description: `
      PROJECT A.E.G.I.S. is an enterprise-grade autonomous multi-agent intelligence platform capable of concurrent multi-step reasoning, real-time code synthesis, self-healing memory caches, and cross-tool execution.
    `,
    architecture: `
      - <strong>Core Agent Engine:</strong> Powered by Gemini 1.5 Pro & Claude 3.5 Sonnet with function-calling fallbacks.<br/>
      - <strong>State Management:</strong> Redis stream pub/sub with PostgreSQL vector embeddings for dynamic RAG retrieval.<br/>
      - <strong>Execution Sandbox:</strong> Dockerized micro-containers with gRPC communication and fine-grained permissions.
    `,
    tags: ['Python', 'Gemini API', 'LangChain', 'FastAPI', 'Redis', 'Docker', 'PostgreSQL'],
    liveUrl: '#',
    githubUrl: 'https://github.com/jbsreeram'
  },
  vision: {
    id: 'vision',
    title: 'PROJECT V.I.S.I.O.N.',
    subtitle: 'Real-Time WebGL 3D Spatial Audio Visualizer',
    category: '3D GRAPHICS & AUDIO',
    metrics: [
      { label: 'FPS Target', val: '120 FPS' },
      { label: 'FFT Bins', val: '2048 Bins' },
      { label: 'Shader Pass', val: 'Custom GLSL Post' }
    ],
    description: `
      An ultra-performant 3D audio-reactive spatial visualization engine running in browser WebGL shaders. Dynamically transforms spatial audio frequencies into geometric deformations and holographic particle ripples.
    `,
    architecture: `
      - <strong>Audio Pipeline:</strong> Web Audio API AnalyserNode with custom Fast Fourier Transform (FFT) smoothing.<br/>
      - <strong>3D Renderer:</strong> Three.js + custom GLSL vertex/fragment displacement shaders.<br/>
      - <strong>Post-Processing:</strong> UnrealBloomPass, Chromatic Aberration, and Scanline distortion.
    `,
    tags: ['Three.js', 'WebGL', 'GLSL Shaders', 'Web Audio API', 'GSAP', 'TypeScript'],
    liveUrl: '#',
    githubUrl: 'https://github.com/jbsreeram'
  },
  mark: {
    id: 'mark',
    title: 'PROJECT M.A.R.K. LXXXV',
    subtitle: 'Ultra-High Performance 120fps Canvas Scroller',
    category: 'CREATIVE FRONTEND',
    metrics: [
      { label: 'Render Budget', val: '8.33ms (120fps)' },
      { label: 'Asset Pre-cache', val: '338 Frames' },
      { label: 'Scroll Engine', val: 'Lenis + GSAP' }
    ],
    description: `
      The cinematic scrollytelling engine powering this exact portfolio. Seamlessly stitches high-resolution cinematic sequences with buttery inertial scrolling, procedural Web Audio synthesizer, and floating Stark HUD telemetry.
    `,
    architecture: `
      - <strong>Canvas Pipeline:</strong> Double-buffered 2D context with hardware cover-fit calculations.<br/>
      - <strong>Inertial Sync:</strong> Lenis RAF loop mapped directly to GSAP ScrollTrigger scrub timeline.<br/>
      - <strong>Telemetry HUD:</strong> Real-time coordinate math, nanite swarm interaction, and dynamic CSS variables.
    `,
    tags: ['JavaScript ESNext', 'HTML5 Canvas', 'Lenis', 'GSAP', 'Web Audio API', 'Vite'],
    liveUrl: '#',
    githubUrl: 'https://github.com/jbsreeram'
  },
  arc: {
    id: 'arc',
    title: 'PROJECT A.R.C. CLOUD',
    subtitle: 'Decentralized Microservices Telemetry & Edge Hub',
    category: 'CLOUD & DEVOPS',
    metrics: [
      { label: 'Global Edge PoPs', val: '32 Regions' },
      { label: 'Cold Start', val: '< 5ms' },
      { label: 'Uptime SLA', val: '99.999%' }
    ],
    description: `
      A resilient serverless cloud mesh architecture designed for global edge compute, real-time distributed telemetry, Prometheus metric aggregation, and automated zero-downtime rolling deploys.
    `,
    architecture: `
      - <strong>Edge Routing:</strong> Cloudflare Workers + AWS Lambda@Edge with geodistributed KV storage.<br/>
      - <strong>Telemetry Stream:</strong> Kafka message pipelines into ClickHouse time-series analytics.<br/>
      - <strong>Infrastructure:</strong> Terraform declarative IAC with automated GitHub Actions CI/CD.
    `,
    tags: ['Kubernetes', 'AWS', 'Docker', 'Terraform', 'Kafka', 'Prometheus', 'Go'],
    liveUrl: '#',
    githubUrl: 'https://github.com/jbsreeram'
  },
  jarvis: {
    id: 'jarvis',
    title: 'PROJECT J.A.R.V.I.S. STREAM',
    subtitle: 'Multimodal Real-Time Voice & Vision Assistant',
    category: 'LIVE AI & WEBSOCKETS',
    metrics: [
      { label: 'Voice Latency', val: '< 280ms' },
      { label: 'Vision FPS', val: '15 FPS stream' },
      { label: 'VAD Detection', val: 'Client Native' }
    ],
    description: `
      A real-time bidirectional multimodal assistant built on WebSocket streaming. Seamlessly combines live microphone audio input, screen capture vision, and low-latency audio response synthesis.
    `,
    architecture: `
      - <strong>Live Protocol:</strong> Bidirectional WebSocket streaming with PCM audio encoding & Opus compression.<br/>
      - <strong>VAD Processing:</strong> Client-side Voice Activity Detection with barge-in interruption support.<br/>
      - <strong>Tool Calling:</strong> Integrated system telemetry, search APIs, and local automation commands.
    `,
    tags: ['Gemini Live API', 'WebSockets', 'WebRTC', 'AudioWorklet', 'Node.js', 'React'],
    liveUrl: '#',
    githubUrl: 'https://github.com/jbsreeram'
  }
};

export class ProjectModal {
  constructor() {
    this.modal = document.getElementById('project-modal');
    this.backdrop = document.getElementById('modal-backdrop');
    this.closeBtn = document.getElementById('modal-close-btn');
    this.contentEl = document.getElementById('modal-dynamic-content');

    this.init();
  }

  init() {
    if (!this.modal) return;

    this.closeBtn?.addEventListener('click', () => this.close());
    this.backdrop?.addEventListener('click', () => this.close());

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal.classList.contains('active')) {
        this.close();
      }
    });

    // Hook up project card clicks
    document.querySelectorAll('[data-project-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-project-id');
        this.open(id);
      });
    });
  }

  open(projectId) {
    const data = PROJECT_DOSSIERS[projectId];
    if (!data || !this.contentEl) return;

    sound.playClickBlip();

    this.contentEl.innerHTML = `
      <div class="modal-header-block">
        <div class="modal-badge-cat">${data.category}</div>
        <h2 class="modal-title">${data.title}</h2>
        <div class="modal-subtitle">${data.subtitle}</div>
      </div>

      <div class="modal-metrics-grid">
        ${data.metrics.map(m => `
          <div class="metric-box">
            <span class="metric-label">${m.label}</span>
            <span class="metric-val">${m.val}</span>
          </div>
        `).join('')}
      </div>

      <div class="modal-body-section">
        <h3>// SYSTEM OVERVIEW</h3>
        <p>${data.description}</p>
      </div>

      <div class="modal-body-section">
        <h3>// TECHNICAL ARCHITECTURE & PIPELINE</h3>
        <div class="arch-box">${data.architecture}</div>
      </div>

      <div class="modal-body-section">
        <h3>// DEPLOYED TECH STACK</h3>
        <div class="modal-tags-wrap">
          ${data.tags.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
      </div>

      <div class="modal-actions-bar">
        <a href="${data.githubUrl}" target="_blank" class="hud-btn hud-btn-gold">
          <span>INSPECT REPOSITORY â†’</span>
        </a>
        <button class="hud-btn" id="modal-inner-close">
          <span>DISMISS DOSSIER</span>
        </button>
      </div>
    `;

    document.getElementById('modal-inner-close')?.addEventListener('click', () => this.close());

    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    if (!this.modal) return;
    sound.playHoverBlip();
    this.modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}
