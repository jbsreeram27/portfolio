/**
 * Dual-Video 120fps Canvas Scrollytelling Engine for JB SREERAM Portfolio
 * Powered by Canvas 2D + GSAP ScrollTrigger + Dual Sequence Buffering
 */

import { sound } from './audio.js';

export class ScrollerEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.seq1Count = 169;
    this.seq2Count = 169;
    this.totalFrames = this.seq1Count + this.seq2Count; // 338 frames

    this.seq1Frames = [];
    this.seq2Frames = [];

    this.loadedCount = 0;
    this.currentFrame = 0;
    this.targetFrame = 0;
    this.lastDrawnFrame = -1;

    // Modes: 'UNIFIED', 'SEQ1', 'SEQ2', 'VIDEO'
    this.currentMode = 'UNIFIED';

    this.onProgress = options.onProgress || (() => {});
    this.onLoaded = options.onLoaded || (() => {});
    this.isReady = false;
    this.animId = null;
  }

  padIndex(index) {
    return String(index).padStart(4, '0');
  }

  getSeq1Url(index) {
    return `/frames/seq1/frame_${this.padIndex(index)}.jpg`;
  }

  getSeq2Url(index) {
    return `/frames/seq2/frame_${this.padIndex(index)}.jpg`;
  }

  async preloadAllFrames() {
    return new Promise((resolve) => {
      let loaded = 0;
      const total = this.totalFrames;

      const checkFinish = () => {
        loaded++;
        this.loadedCount = loaded;
        const pct = Math.round((loaded / total) * 100);
        this.onProgress(pct, loaded, total);

        if (loaded === total) {
          this.isReady = true;
          this.renderFrame(0);
          this.startLoop();
          this.onLoaded();
          resolve();
        }
      };

      // 1. Preload Sequence 1 (Futuristic Armor Suit-up)
      for (let i = 1; i <= this.seq1Count; i++) {
        const img = new Image();
        img.src = this.getSeq1Url(i);
        img.onload = checkFinish;
        img.onerror = () => {
          console.warn(`Failed to load seq1 frame ${i}`);
          checkFinish();
        };
        this.seq1Frames.push(img);
      }

      // 2. Preload Sequence 2 (Cinematic Flight & Repulsor Thrust)
      for (let i = 1; i <= this.seq2Count; i++) {
        const img = new Image();
        img.src = this.getSeq2Url(i);
        img.onload = checkFinish;
        img.onerror = () => {
          console.warn(`Failed to load seq2 frame ${i}`);
          checkFinish();
        };
        this.seq2Frames.push(img);
      }
    });
  }

  setMode(mode) {
    this.currentMode = mode;
    this.lastDrawnFrame = -1;
    sound.playModeSwitch();
    this.renderFrame(Math.round(this.currentFrame));
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.scale(dpr, dpr);
    this.lastDrawnFrame = -1;
    this.renderFrame(Math.round(this.currentFrame));
  }

  getImageForMasterIndex(masterIdx) {
    if (this.currentMode === 'SEQ1') {
      const idx = Math.min(Math.max(masterIdx, 0), this.seq1Count - 1);
      return { img: this.seq1Frames[idx], seqName: 'SEQ 01 // SUIT UP', relFrame: idx + 1, total: this.seq1Count };
    }
    if (this.currentMode === 'SEQ2') {
      const idx = Math.min(Math.max(masterIdx, 0), this.seq2Count - 1);
      return { img: this.seq2Frames[idx], seqName: 'SEQ 02 // FLIGHT DYNAMICS', relFrame: idx + 1, total: this.seq2Count };
    }

    // UNIFIED Mode (0 - 168 = Seq1, 169 - 337 = Seq2)
    if (masterIdx < this.seq1Count) {
      const idx = Math.min(Math.max(masterIdx, 0), this.seq1Count - 1);
      return { img: this.seq1Frames[idx], seqName: 'PHASE 1 // ARMOR MATRIX', relFrame: idx + 1, total: this.seq1Count };
    } else {
      const idx = Math.min(Math.max(masterIdx - this.seq1Count, 0), this.seq2Count - 1);
      return { img: this.seq2Frames[idx], seqName: 'PHASE 2 // HYPERFLIGHT ASCENT', relFrame: idx + 1, total: this.seq2Count };
    }
  }

  renderFrame(frameIndex) {
    const { img, seqName, relFrame, total } = this.getImageForMasterIndex(frameIndex);
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const screenRatio = w / h;

    let drawW, drawH, offsetX, offsetY;

    if (screenRatio > imgRatio) {
      drawW = w;
      drawH = w / imgRatio;
      offsetX = 0;
      offsetY = (h - drawH) / 2;
    } else {
      drawH = h;
      drawW = h * imgRatio;
      offsetX = (w - drawW) / 2;
      offsetY = 0;
    }

    this.ctx.fillStyle = '#05080f';
    this.ctx.fillRect(0, 0, w, h);
    this.ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    this.lastDrawnFrame = frameIndex;

    // Update Telemetry Header badge if available
    const videoSeqBadge = document.getElementById('hud-video-seq');
    if (videoSeqBadge) {
      videoSeqBadge.textContent = `${seqName} [${relFrame}/${total}]`;
    }
  }

  startLoop() {
    const render = () => {
      const diff = this.targetFrame - this.currentFrame;
      if (Math.abs(diff) > 0.001) {
        this.currentFrame += diff * 0.18;
        const frameToDraw = Math.round(this.currentFrame);
        if (frameToDraw !== this.lastDrawnFrame) {
          this.renderFrame(frameToDraw);
        }
      }
      this.animId = requestAnimationFrame(render);
    };
    render();
  }

  setupScrollTrigger(gsap, ScrollTrigger, containerElement) {
    window.addEventListener('resize', () => this.resize());
    this.resize();

    ScrollTrigger.create({
      trigger: containerElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (self) => {
        let maxIndex = this.totalFrames - 1;
        if (this.currentMode === 'SEQ1') maxIndex = this.seq1Count - 1;
        if (this.currentMode === 'SEQ2') maxIndex = this.seq2Count - 1;

        const frameIndex = Math.min(
          Math.floor(self.progress * maxIndex),
          maxIndex
        );
        this.targetFrame = frameIndex;

        // Audio scroll tick
        const velocity = Math.abs(self.getVelocity() / 450);
        if (velocity > 0.25) {
          sound.playScrollTick(velocity);
        }

        // Dispatch progress event for HUD telemetry and stage switching
        window.dispatchEvent(
          new CustomEvent('stark-scroll-progress', {
            detail: {
              progress: self.progress,
              frame: frameIndex,
              total: maxIndex + 1,
              velocity: self.getVelocity(),
            },
          })
        );
      },
    });
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}
