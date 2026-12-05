/**
 * EFECTOS VISUALES EN CANVAS (60fps, liviano para móvil y escritorio)
 * -------------------------------------------------------------------
 * 1. MapleLeavesCanvas: Hojas de arce otoñales (Goblin) + luciérnagas doradas
 *    interactivas sobre la experiencia principal.
 * 2. CandleSparksCanvas: Chispas doradas y voluta de humo en el Acto I.
 * 3. SunflowerGlowCanvas: Destellos y pequeños pétalos al tocar el relicario.
 */

class MapleLeavesCanvas {
  constructor(canvas, onCatchLeaf) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onCatchLeaf = onCatchLeaf;
    this.leaves = [];
    this.motes = [];
    this.bursts = [];
    this.running = false;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.palette = [
      { fill: "#B83B2A", stroke: "#7C1E14" },
      { fill: "#D4652F", stroke: "#923915" },
      { fill: "#E19C2B", stroke: "#9F6512" },
      { fill: "#9E2A2B", stroke: "#611417" }
    ];

    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.bindPointer();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const targetLeaves = this.width < 640 ? 6 : 9;
    while (this.leaves.length < targetLeaves) {
      this.leaves.push(this.createLeaf(true));
    }
    const targetMotes = this.width < 640 ? 12 : 20;
    while (this.motes.length < targetMotes) {
      this.motes.push(this.createMote());
    }
  }

  createLeaf(randomY = false) {
    const color = this.palette[Math.floor(Math.random() * this.palette.length)];
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -35 - Math.random() * 80,
      size: 11 + Math.random() * 8,
      speedY: 0.42 + Math.random() * 0.55,
      swayAmp: 0.48 + Math.random() * 0.75,
      swayFreq: 0.008 + Math.random() * 0.011,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.016,
      opacity: 0.55 + Math.random() * 0.25,
      color,
      glow: Math.random() > 0.65
    };
  }

  createMote() {
    return {
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.1 + Math.random() * 2.1,
      speedY: -0.15 - Math.random() * 0.25,
      drift: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2
    };
  }

  bindPointer() {
    const handleTap = (clientX, clientY) => {
      if (!this.running) return;
      // Radio generoso para tocar cómodamente en celular
      const hitRadius = 42;
      for (let i = this.leaves.length - 1; i >= 0; i--) {
        const l = this.leaves[i];
        const dx = clientX - l.x;
        const dy = clientY - l.y;
        if (dx * dx + dy * dy <= hitRadius * hitRadius) {
          this.spawnBurst(l.x, l.y);
          this.leaves[i] = this.createLeaf(false);
          if (typeof this.onCatchLeaf === "function") {
            this.onCatchLeaf(clientX, clientY);
          }
          return;
        }
      }
    };

    window.addEventListener("pointerdown", (e) => {
      // No interceptar botones, links ni elementos interactivos explícitos
      if (e.target.closest("button, a, .ticket-card, .envelope-stage, .sunflower-stage, .modal-card")) {
        return;
      }
      handleTap(e.clientX, e.clientY);
    });
  }

  spawnBurst(x, y) {
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      const speed = 1.2 + Math.random() * 2.6;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 1.8 + Math.random() * 2.4,
        alpha: 1,
        color: i % 2 === 0 ? "#F2C14E" : "#E57A44"
      });
    }
  }

  drawMapleLeaf(ctx, size, fill, stroke, glow) {
    ctx.save();
    if (glow) {
      ctx.shadowColor = "rgba(242, 193, 78, 0.45)";
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.8;

    const s = size / 18;
    ctx.beginPath();
    ctx.moveTo(0, -16 * s);
    ctx.lineTo(3.5 * s, -7 * s);
    ctx.lineTo(12 * s, -11 * s);
    ctx.lineTo(8 * s, -2 * s);
    ctx.lineTo(15 * s, 2 * s);
    ctx.lineTo(6 * s, 5 * s);
    ctx.lineTo(8 * s, 11 * s);
    ctx.lineTo(0, 7.5 * s);
    ctx.lineTo(-8 * s, 11 * s);
    ctx.lineTo(-6 * s, 5 * s);
    ctx.lineTo(-15 * s, 2 * s);
    ctx.lineTo(-8 * s, -2 * s);
    ctx.lineTo(-12 * s, -11 * s);
    ctx.lineTo(-3.5 * s, -7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tallo sutil
    ctx.beginPath();
    ctx.moveTo(0, 7.5 * s);
    ctx.lineTo(0, 15 * s);
    ctx.stroke();
    ctx.restore();
  }

  start() {
    if (this.running) return;
    this.running = true;
    const tick = (t) => {
      if (!this.running) return;
      this.ctx.clearRect(0, 0, this.width, this.height);

      // Luciérnagas doradas
      for (const m of this.motes) {
        m.y += m.speedY;
        m.x += m.drift + Math.sin(t * 0.001 + m.phase) * 0.15;
        if (m.y < -10) {
          m.y = this.height + 10;
          m.x = Math.random() * this.width;
        }
        const pulse = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0022 + m.phase));
        this.ctx.beginPath();
        this.ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(242, 193, 78, ${pulse.toFixed(3)})`;
        this.ctx.fill();
      }

      // Hojas de arce
      for (let i = 0; i < this.leaves.length; i++) {
        const l = this.leaves[i];
        l.y += l.speedY;
        l.x += Math.sin(l.y * l.swayFreq + l.phase) * l.swayAmp;
        l.rot += l.rotSpeed;

        if (l.y > this.height + 40 || l.x < -50 || l.x > this.width + 50) {
          this.leaves[i] = this.createLeaf(false);
          continue;
        }

        this.ctx.save();
        this.ctx.translate(l.x, l.y);
        this.ctx.rotate(l.rot);
        this.ctx.globalAlpha = l.opacity;
        this.drawMapleLeaf(this.ctx, l.size, l.color.fill, l.color.stroke, l.glow);
        this.ctx.restore();
      }

      // Destellos al atrapar
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const p = this.bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.025;
        if (p.alpha <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = p.alpha;
        this.ctx.fill();
        this.ctx.globalAlpha = 1;
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

/**
 * Chispas suaves y partículas del Acto I (Ritual de la vela)
 */
class CandleSparksCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.active = true;
    this.resize();
    window.addEventListener("resize", () => this.resize());

    for (let i = 0; i < 36; i++) {
      this.particles.push(this.makeEmber(true));
    }
    this.loop();
  }

  resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  makeEmber(randomY = false) {
    return {
      x: this.w * 0.5 + (Math.random() - 0.5) * this.w * 0.85,
      y: randomY ? Math.random() * this.h : this.h + 15,
      r: 0.9 + Math.random() * 2.2,
      vy: -0.25 - Math.random() * 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      alpha: 0.2 + Math.random() * 0.55,
      twinkle: Math.random() * Math.PI * 2,
      burst: false
    };
  }

  triggerWishBurst(cx, cy) {
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.1 + Math.random() * 4.2;
      this.particles.push({
        x: cx,
        y: cy,
        r: 1.5 + Math.random() * 2.8,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.2,
        alpha: 1,
        twinkle: Math.random() * 6,
        burst: true
      });
    }
  }

  stop() {
    this.active = false;
  }

  loop() {
    if (!this.active) return;
    this.ctx.clearRect(0, 0, this.w, this.h);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.twinkle += 0.04;

      if (p.burst) {
        p.vy += 0.03;
        p.alpha -= 0.014;
        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
      } else if (p.y < -15) {
        this.particles[i] = this.makeEmber(false);
        continue;
      }

      const a = p.burst ? p.alpha : p.alpha * (0.55 + 0.45 * Math.sin(p.twinkle));
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(246, 206, 114, ${Math.max(0, a).toFixed(3)})`;
      this.ctx.fill();
    }
    requestAnimationFrame(() => this.loop());
  }
}

window.MapleLeavesCanvas = MapleLeavesCanvas;
window.CandleSparksCanvas = CandleSparksCanvas;
