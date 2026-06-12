import { GAME_DATA } from "./data";
import { ExoEngine, GeneratedScenario } from "./engine";

interface Particle {
  x: number; y: number; vx: number; vy: number; r: number;
  opacity: number; pulse: number; pulseSpeed: number;
}

export class UI {
  private engine: ExoEngine;
  private _timerDisplayInterval: ReturnType<typeof setInterval> | null = null;
  private onAnalysisComplete?: () => void;

  constructor(engine: ExoEngine) {
    this.engine = engine;
  }

  setOnAnalysisComplete(fn: () => void): void {
    this.onAnalysisComplete = fn;
  }

  initParticles(): void {
    const canvas = document.getElementById("particles-canvas") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    const particles: Particle[] = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2.5 + 0.5, opacity: Math.random() * 0.3 + 0.05,
        pulse: Math.random() * Math.PI * 2, pulseSpeed: 0.01 + Math.random() * 0.02
      });
    }
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.pulse += p.pulseSpeed;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        const po = p.opacity + Math.sin(p.pulse) * 0.08;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(108, 99, 255, ${Math.max(0, po)})`;
        ctx.fill();
      });
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach(b => {
          const dx = a.x - b.x, dy = a.y - b.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(108, 99, 255, ${0.06 * (1 - dist / 160)})`;
            ctx.lineWidth = 0.5; ctx.stroke();
          }
        });
      });
      requestAnimationFrame(animate);
    };
    animate();
  }

  updateAmbient(color: string): void {
    const layer = document.getElementById("ambient-layer")!;
    layer.style.setProperty("--ambient-color", color);
    layer.classList.add("active");
  }

  showScreen(screenId: string): void {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    const target = document.getElementById(`screen-${screenId}`);
    if (target) target.classList.add("active");
  }

  renderCompanyGrid(): void {
    const grid = document.getElementById("company-grid")!;
    grid.innerHTML = "";
    GAME_DATA.companies.forEach((company, idx) => {
      const card = document.createElement("div");
      card.className = "company-card";
      card.style.setProperty("--company-color", company.color);
      card.style.animationDelay = `${idx * 0.08}s`;
      card.innerHTML = `
        <div class="company-illustration">${this._getCompanySVG(company.illustration, company.color)}</div>
        <div class="company-icon-badge">${company.icon}</div>
        <h3 class="company-name">${company.name}</h3>
        <p class="company-tagline">${company.tagline}</p>
        <div class="company-select-btn">Choisir</div>`;
      card.addEventListener("click", () => (window as any).Game.selectCompany(company.id));
      grid.appendChild(card);
    });
  }

  renderEpreuveGrid(): void {
    const grid = document.getElementById("epreuve-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const allCard = document.createElement("div");
    allCard.className = "epreuve-card epreuve-all";
    allCard.style.setProperty("--epreuve-color", "#6C63FF");
    allCard.innerHTML = `
      <div class="epreuve-icon-badge">🎲</div>
      <h3 class="epreuve-name">Tous les défis</h3>
      <p class="epreuve-tagline">Scénarios mixtes issus de toutes les dimensions</p>
      <div class="epreuve-select-btn">Lancer</div>`;
    allCard.addEventListener("click", () => (window as any).Game.skipEpreuve());
    grid.appendChild(allCard);
    GAME_DATA.epreuves.forEach((epreuve, idx) => {
      const card = document.createElement("div");
      card.className = "epreuve-card";
      card.style.setProperty("--epreuve-color", epreuve.color);
      card.style.animationDelay = `${idx * 0.08}s`;
      card.innerHTML = `
        <div class="epreuve-illustration">${this._getEpreuveSVG(epreuve.illustration, epreuve.color)}</div>
        <div class="epreuve-icon-badge">${epreuve.icon}</div>
        <h3 class="epreuve-name">${epreuve.name}</h3>
        <p class="epreuve-tagline">${epreuve.tagline}</p>
        <div class="epreuve-select-btn">Choisir</div>`;
      card.addEventListener("click", () => (window as any).Game.selectEpreuve(epreuve.id));
      grid.appendChild(card);
    });
  }

  renderScenario(scenario: GeneratedScenario, mode: string): void {
    const company = GAME_DATA.companies.find(c => c.id === this.engine.selectedCompany);
    if (company) {
      document.getElementById("hud-company")!.innerHTML = `${company.icon} ${company.name}`;
    }
    document.getElementById("hud-counter")!.textContent = `${this.engine.scenarioIndex + 1}/${this.engine["state"].totalScenarios}`;
    document.getElementById("xp-bar")!.style.width = `${this.engine.getProgress() * 100}%`;
    this.renderDimensionPills();

    const dim = GAME_DATA.dimensions.find(d => d.id === scenario.dimension);
    if (dim) {
      const badge = document.getElementById("scenario-dim-badge")!;
      badge.innerHTML = `${dim.icon} ${dim.name}`;
      badge.style.setProperty("--dim-color", dim.color);
    }
    document.getElementById("scenario-title")!.textContent = scenario.title;
    document.getElementById("scenario-desc")!.textContent = scenario.context;
    this._renderSceneIllustration(company, scenario);

    if (mode === "employee" && dim) {
      const badge = document.getElementById("scenario-dim-badge")!;
      badge.innerHTML = `${dim.icon} ${dim.name} <span style="opacity:0.6;font-size:0.7em">— perspective collaborateur</span>`;
    }

    const choicesEl = document.getElementById("choices-container")!;
    choicesEl.innerHTML = "";
    scenario.choices.forEach((choice, idx) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.style.setProperty("--choice-delay", `${idx * 0.08 + 0.15}s`);
      const letter = String.fromCharCode(65 + idx);
      btn.innerHTML = `<span class="choice-letter">${letter}</span><span class="choice-text">${choice.text}</span>`;
      btn.addEventListener("click", () => (window as any).Game.submitAnswer(idx));
      choicesEl.appendChild(btn);
    });

    const card = document.getElementById("scenario-card")!;
    card.classList.remove("animate-in");
    void card.offsetWidth;
    card.classList.add("animate-in");
  }

  private _renderSceneIllustration(company: (typeof GAME_DATA.companies)[0] | undefined, scenario: GeneratedScenario): void {
    const container = document.getElementById("scene-illustration")!;
    const scenes = (GAME_DATA as any).sceneIllustrations;
    if (!company || !scenes) return;
    const sceneArr = scenes[company.illustration];
    if (!sceneArr) return;
    const scene = sceneArr[this.engine.scenarioIndex % sceneArr.length];
    const elements = scene.elements.map((el: string, i: number) => {
      const x = 10 + (i * 22) + Math.random() * 5;
      const y = 20 + Math.random() * 50;
      return this._getElementSVG(el, x, y, company.color, i);
    }).join("");
    container.innerHTML = `<svg viewBox="0 0 200 120" class="scene-scenario-svg"><defs><filter id="sceneGlow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${elements}</svg>`;
  }

  private _getElementSVG(element: string, x: number, y: number, color: string, idx: number): string {
    const els: Record<string, string> = {
      desk: `<rect x="${x}" y="${y}" width="25" height="15" rx="2" fill="${color}" opacity="0.15"/>`,
      screens: `<rect x="${x+2}" y="${y-8}" width="10" height="8" rx="1" fill="${color}" opacity="0.25"><animate attributeName="opacity" values="0.25;0.4;0.25" dur="3s" begin="${idx*0.5}s" repeatCount="indefinite"/></rect>`,
      headphones: `<circle cx="${x+12}" cy="${y-3}" r="4" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.2"/>`,
      coffee: `<circle cx="${x+20}" cy="${y-2}" r="3" fill="${color}" opacity="0.2"><animate attributeName="opacity" values="0.15;0.3;0.15" dur="2s" begin="${idx*0.3}s" repeatCount="indefinite"/></circle>`,
      table: `<rect x="${x}" y="${y}" width="35" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
      suits: `<circle cx="${x+5}" cy="${y-5}" r="4" fill="${color}" opacity="0.15"/><rect x="${x+2}" y="${y-1}" width="6" height="10" rx="1" fill="${color}" opacity="0.1"/>`,
      slides: `<rect x="${x+15}" y="${y-10}" width="15" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
      tension: `<path d="M ${x} ${y+5} Q ${x+10} ${y-5}, ${x+20} ${y+5}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.3"><animate attributeName="opacity" values="0.15;0.4;0.15" dur="1.5s" repeatCount="indefinite"/></path>`,
      marble_table: `<rect x="${x}" y="${y}" width="40" height="4" rx="1" fill="${color}" opacity="0.25"/><rect x="${x+5}" y="${y+4}" width="3" height="15" fill="${color}" opacity="0.15"/><rect x="${x+32}" y="${y+4}" width="3" height="15" fill="${color}" opacity="0.15"/>`,
      powerpoint: `<rect x="${x}" y="${y-5}" width="18" height="12" rx="1" fill="${color}" opacity="0.15"/>`,
      long_table: `<rect x="${x}" y="${y}" width="50" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
      phones: `<rect x="${x}" y="${y}" width="5" height="8" rx="1" fill="${color}" opacity="0.2"/>`,
      documents: `<rect x="${x}" y="${y}" width="10" height="14" rx="1" fill="${color}" opacity="0.12" transform="rotate(-5,${x+5},${y+7})"/>`,
      stamps: `<rect x="${x}" y="${y}" width="6" height="10" rx="1" fill="${color}" opacity="0.15"/>`,
      red_tape: `<path d="M ${x} ${y} L ${x+30} ${y} L ${x+30} ${y+15} L ${x} ${y+15} Z" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.2" stroke-dasharray="2,2"/>`,
      doors: `<rect x="${x}" y="${y}" width="12" height="20" rx="1" fill="${color}" opacity="0.15"/>`,
      cameras: `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.2"/><circle cx="${x}" cy="${y}" r="1.5" fill="${color}" opacity="0.3"/>`,
      silence: `<path d="M ${x} ${y+8} Q ${x+5} ${y}, ${x+10} ${y+8}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.15"/>`,
      laptop: `<rect x="${x}" y="${y}" width="18" height="12" rx="1" fill="${color}" opacity="0.2"/><rect x="${x-2}" y="${y+12}" width="22" height="2" rx="1" fill="${color}" opacity="0.1"/>`,
      cat: `<circle cx="${x+5}" cy="${y}" r="3" fill="${color}" opacity="0.15"/><path d="M ${x+2} ${y-3} L ${x+3} ${y-6} L ${x+5} ${y-3}" fill="${color}" opacity="0.15"/><path d="M ${x+5} ${y-3} L ${x+7} ${y-6} L ${x+8} ${y-3}" fill="${color}" opacity="0.15"/>`,
      badge: `<rect x="${x}" y="${y}" width="8" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
      new_faces: `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.15"/><circle cx="${x+10}" cy="${y}" r="3" fill="${color}" opacity="0.1"/>`,
      meeting_room: `<rect x="${x}" y="${y}" width="25" height="18" rx="2" fill="${color}" opacity="0.08"/>`,
      beanbag: `<ellipse cx="${x+8}" cy="${y+5}" rx="10" ry="6" fill="${color}" opacity="0.1"/>`,
      pingpong: `<rect x="${x}" y="${y}" width="25" height="2" rx="1" fill="${color}" opacity="0.15"/><circle cx="${x+20}" cy="${y-3}" r="2" fill="${color}" opacity="0.2"/>`,
      whiteboard: `<rect x="${x}" y="${y}" width="30" height="18" rx="2" fill="${color}" opacity="0.1"/><rect x="${x+3}" y="${y+3}" width="10" height="2" fill="${color}" opacity="0.15"/><rect x="${x+3}" y="${y+7}" width="15" height="2" fill="${color}" opacity="0.1"/>`,
      postits: `<rect x="${x}" y="${y}" width="8" height="8" fill="${color}" opacity="0.2" transform="rotate(3,${x+4},${y+4})"/><rect x="${x+10}" y="${y+2}" width="8" height="8" fill="${color}" opacity="0.15" transform="rotate(-2,${x+14},${y+6})"/>`,
      energy_drinks: `<rect x="${x}" y="${y}" width="5" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
      chaos: `<path d="M ${x} ${y} L ${x+5} ${y-5} L ${x+10} ${y+3} L ${x+15} ${y-2}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.2"/>`,
      stage: `<rect x="${x}" y="${y}" width="35" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
      clapping: `<path d="M ${x} ${y} Q ${x+2} ${y-4}, ${x+5} ${y}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.2"/>`,
      vision: `<circle cx="${x+8}" cy="${y}" r="8" fill="${color}" opacity="0.08"/><circle cx="${x+8}" cy="${y}" r="4" fill="${color}" opacity="0.15"/>`,
      wooden_desk: `<rect x="${x}" y="${y}" width="30" height="20" rx="2" fill="${color}" opacity="0.1"/>`,
      files: `<rect x="${x}" y="${y}" width="8" height="12" rx="1" fill="${color}" opacity="0.12"/><rect x="${x+3}" y="${y+2}" width="8" height="12" rx="1" fill="${color}" opacity="0.08"/>`,
      stamp: `<rect x="${x}" y="${y}" width="8" height="12" rx="1" fill="${color}" opacity="0.15"/>`,
      microphones: `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.15"/><rect x="${x-1}" y="${y+3}" width="2" height="6" fill="${color}" opacity="0.1"/>`,
      protocol: `<rect x="${x}" y="${y}" width="20" height="15" rx="2" fill="${color}" opacity="0.08"/>`,
      marble: `<rect x="${x}" y="${y}" width="40" height="4" rx="1" fill="${color}" opacity="0.12"/>`,
      echoes: `<path d="M ${x} ${y} Q ${x+10} ${y+5}, ${x+20} ${y}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.15"/>`,
      slowness: `<circle cx="${x+5}" cy="${y+5}" r="5" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15" stroke-dasharray="1,3"><animateTransform attributeName="transform" type="rotate" from="0 ${x+5} ${y+5}" to="360 ${x+5} ${y+5}" dur="8s" repeatCount="indefinite"/></circle>`,
      spreadsheets: `<rect x="${x}" y="${y}" width="15" height="12" rx="1" fill="${color}" opacity="0.1"/><line x1="${x+5}" y1="${y}" x2="${x+5}" y2="${y+12}" stroke="${color}" stroke-width="0.3" opacity="0.1"/><line x1="${x+10}" y1="${y}" x2="${x+10}" y2="${y+12}" stroke="${color}" stroke-width="0.3" opacity="0.1"/>`,
      focus: `<circle cx="${x+5}" cy="${y}" r="3" fill="${color}" opacity="0.2"/><path d="M ${x+10} ${y} L ${x+18} ${y}" stroke="${color}" stroke-width="0.5" opacity="0.15"/>`,
      pizza_boxes: `<rect x="${x}" y="${y}" width="14" height="4" rx="1" fill="${color}" opacity="0.1"/><rect x="${x+2}" y="${y-4}" width="14" height="4" rx="1" fill="${color}" opacity="0.08"/>`,
      exhaustion: `<path d="M ${x} ${y} L ${x+5} ${y} L ${x+5} ${y+5}" stroke="${color}" fill="none" stroke-width="1" opacity="0.2"/>`,
      findings: `<circle cx="${x+5}" cy="${y}" r="4" fill="${color}" opacity="0.12"/><text x="${x+5}" y="${y+3}" text-anchor="middle" fill="${color}" font-size="5" opacity="0.3">!</text>`,
      maps: `<rect x="${x}" y="${y}" width="15" height="12" rx="1" fill="${color}" opacity="0.08"/>`,
      photos: `<rect x="${x}" y="${y}" width="10" height="8" rx="1" fill="${color}" opacity="0.15"/>`,
      passion: `<path d="M ${x} ${y+3} Q ${x+5} ${y}, ${x+10} ${y+3} Q ${x+5} ${y+8}, ${x} ${y+3}" fill="${color}" opacity="0.2"/>`,
      circle_chairs: `<circle cx="${x+10}" cy="${y+8}" r="10" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15" stroke-dasharray="3,3"/>`,
      handmade: `<path d="M ${x} ${y} Q ${x+5} ${y-5}, ${x+10} ${y}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/>`,
      warmth: `<circle cx="${x+5}" cy="${y}" r="6" fill="${color}" opacity="0.1"/>`,
      presentation: `<rect x="${x}" y="${y}" width="20" height="14" rx="1" fill="${color}" opacity="0.15"/>`,
      donors: `<circle cx="${x}" cy="${y}" r="4" fill="${color}" opacity="0.2"/><circle cx="${x+12}" cy="${y}" r="4" fill="${color}" opacity="0.15"/>`,
      empty_chair: `<rect x="${x}" y="${y}" width="12" height="10" rx="2" fill="${color}" opacity="0.08" stroke="${color}" stroke-width="0.5" stroke-dasharray="2,2"/>`,
      laptop_closed: `<rect x="${x}" y="${y}" width="18" height="2" rx="1" fill="${color}" opacity="0.1"/>`,
      clock: `<circle cx="${x+5}" cy="${y+5}" r="5" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.2"/><line x1="${x+5}" y1="${y+5}" x2="${x+5}" y2="${y+1}" stroke="${color}" stroke-width="0.5" opacity="0.3"><animateTransform attributeName="transform" type="rotate" from="0 ${x+5} ${y+5}" to="360 ${x+5} ${y+5}" dur="6s" repeatCount="indefinite"/></line>`,
      plants: `<path d="M ${x+3} ${y+10} Q ${x} ${y}, ${x+3} ${y-5}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/><path d="M ${x+3} ${y+10} Q ${x+6} ${y}, ${x+3} ${y-5}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/>`,
      open_desk: `<rect x="${x}" y="${y}" width="20" height="12" rx="2" fill="${color}" opacity="0.08"/>`,
      diversity: `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.15"/><circle cx="${x+8}" cy="${y}" r="3" fill="${color}" opacity="0.12"/><circle cx="${x+16}" cy="${y}" r="3" fill="${color}" opacity="0.1"/>`,
      luggage: `<rect x="${x}" y="${y}" width="12" height="16" rx="2" fill="${color}" opacity="0.1"/>`,
      cowoking_placeholder: `<rect x="${x}" y="${y}" width="20" height="15" rx="3" fill="${color}" opacity="0.06"/>`
    };
    return els[element] || `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.15"/>`;
  }

  renderDimensionPills(): void {
    const container = document.getElementById("dimension-pills")!;
    container.innerHTML = "";
    GAME_DATA.dimensions.forEach(dim => {
      const score = this.engine["state"].scores[dim.id] || 0;
      const pill = document.createElement("div");
      pill.className = "dim-pill";
      pill.innerHTML = `${dim.icon} ${score}`;
      pill.style.setProperty("--dim-color", dim.color);
      container.appendChild(pill);
    });
  }

  startTimerDisplay(): void {
    this.stopTimerDisplay();
    const timerText = document.getElementById("timer-text")!;
    const timerRingFill = document.getElementById("timer-ring-fill")!;
    const timerContainer = document.getElementById("timer-container")!;
    const sandTop = document.getElementById("sand-top")!;
    const sandBottom = document.getElementById("sand-bottom")!;
    const sandStream = document.getElementById("sand-stream")!;
    const circumference = 2 * Math.PI * 36;
    timerContainer.classList.remove("urgent", "critical", "expired");
    timerContainer.classList.add("active");
    const updateDisplay = () => {
      const info = this.engine.getTimerInfo();
      timerText.textContent = String(info.remaining);
      timerRingFill.style.strokeDashoffset = String(circumference * (1 - info.progress));
      if (info.isCritical) { timerContainer.classList.add("critical"); timerContainer.classList.remove("urgent"); }
      else if (info.isUrgent) { timerContainer.classList.add("urgent"); timerContainer.classList.remove("critical"); }
      else { timerContainer.classList.remove("urgent", "critical"); }
      const topHeight = Math.max(0, 36 * info.progress);
      sandTop.setAttribute("height", String(topHeight));
      sandTop.setAttribute("y", String(10 + (36 - topHeight)));
      const bottomHeight = Math.max(0, 32 * (1 - info.progress));
      sandBottom.setAttribute("height", String(bottomHeight));
      sandBottom.setAttribute("y", String(112 - bottomHeight));
      sandStream.setAttribute("opacity", info.progress > 0.02 ? "0.8" : "0");
      timerText.classList.toggle("tick", info.remaining % 2 === 0 && info.isUrgent);
    };
    updateDisplay();
    this._timerDisplayInterval = setInterval(updateDisplay, 200);
  }

  stopTimerDisplay(): void {
    if (this._timerDisplayInterval) {
      clearInterval(this._timerDisplayInterval);
      this._timerDisplayInterval = null;
    }
    const tc = document.getElementById("timer-container");
    if (tc) tc.classList.remove("active");
  }

  async showTimeUpOverlay(): Promise<void> {
    const timerContainer = document.getElementById("timer-container")!;
    timerContainer.classList.add("expired");
    const overlay = document.getElementById("choice-reaction")!;
    const iconEl = document.getElementById("reaction-icon")!;
    const labelEl = document.getElementById("reaction-label")!;
    const particlesEl = document.getElementById("reaction-particles")!;
    iconEl.textContent = "⏱️";
    iconEl.style.color = "#FF6B6B";
    labelEl.textContent = "Temps écoulé !";
    labelEl.style.color = "#FF6B6B";
    particlesEl.innerHTML = "";
    overlay.classList.add("active");
    overlay.style.setProperty("--reaction-color", "#FF6B6B");
    await this._delay(1500);
    overlay.classList.remove("active");
  }

  async showChoiceReaction(reactionType: string, scoresGained: Record<string, number>): Promise<void> {
    const reaction = (GAME_DATA as any).reactionTypes[reactionType] || { icon: "🤔", color: "#FFD93D", label: "Peut mieux faire" };
    const overlay = document.getElementById("choice-reaction")!;
    const iconEl = document.getElementById("reaction-icon")!;
    const labelEl = document.getElementById("reaction-label")!;
    const particlesEl = document.getElementById("reaction-particles")!;
    iconEl.textContent = reaction.icon;
    iconEl.style.color = reaction.color;
    labelEl.textContent = reaction.label;
    labelEl.style.color = reaction.color;
    particlesEl.innerHTML = "";
    const count = reactionType === "positive" ? 24 : reactionType === "good" ? 16 : 8;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "reaction-particle";
      const angle = (Math.PI * 2 * i) / count;
      const dist = 60 + Math.random() * 80;
      p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      p.style.setProperty("--delay", `${Math.random() * 0.2}s`);
      p.style.backgroundColor = reaction.color;
      particlesEl.appendChild(p);
    }
    overlay.classList.add("active");
    overlay.style.setProperty("--reaction-color", reaction.color);
    await this._delay(1200);
    overlay.classList.remove("active");
  }

  async showTransition(result: { scoresGained: Record<string, number>; reactionType: string }): Promise<void> {
    const dim = GAME_DATA.dimensions.find(d => d.id === result.reactionType);
    if (!dim) {
      const transition = document.getElementById("scenario-transition")!;
      transition.classList.add("active");
      await this._delay(1400);
      transition.classList.remove("active");
      return;
    }
    const entries = Object.entries(result.scoresGained).filter(([, v]) => v > 0);
    const texts = entries.map(([k, v]) => {
      const d = GAME_DATA.dimensions.find(dd => dd.id === k);
      return d ? `<span class="score-gain" style="color:${d.color}">${d.icon} +${v}</span>` : "";
    }).join(" ");
    document.getElementById("transition-icon")!.textContent = dim.icon;
    document.getElementById("transition-scores")!.innerHTML = texts;
    document.getElementById("transition-dimension")!.textContent = dim.name;
    document.getElementById("transition-dimension")!.style.color = dim.color;
    const trans = document.getElementById("scenario-transition")!;
    trans.classList.add("active");
    await this._delay(1400);
    trans.classList.remove("active");
  }

  async playAnalysis(): Promise<void> {
    this.showScreen("analysis");
    const logs = document.getElementById("analysis-logs")!;
    logs.innerHTML = "";
    const orb = document.getElementById("ai-orb")!;
    orb.classList.add("active");
    const steps = (GAME_DATA as any).analysisSteps as Array<{ text: string; delay: number }>;
    for (const step of steps) {
      document.getElementById("analysis-step")!.textContent = step.text;
      const line = document.createElement("div");
      line.className = "log-line";
      line.innerHTML = `<span class="log-prompt">&gt;</span> ${step.text}`;
      logs.appendChild(line);
      await this._delay(step.delay);
      line.classList.add("complete");
      logs.scrollTop = logs.scrollHeight;
    }
    orb.classList.remove("active");
    await this._delay(500);
    (window as any).Game.showResults();
  }

  renderResults(diagnosis: Record<string, unknown>, session: Record<string, unknown> | null, history: unknown[], trend: unknown): void {
    const container = document.getElementById("results-container")!;
    const dims = GAME_DATA.dimensions;
    const profileDiag = diagnosis.profileDiagnoses as Record<string, { percentage: number; level: string; title: string; description: string; actions: string[] }>;
    const priActions = diagnosis.priorityActions as Array<{ dimension: string; dimensionName: string; dimensionIcon: string; priority: string; action: string }>;
    const strongest = diagnosis.strongest as { dimension: string; percentage: number };
    const weakest = diagnosis.weakest as { dimension: string; percentage: number };
    const pcts = diagnosis.percentages as Record<string, number>;
    const diagScores = diagnosis.scores as Record<string, number>;

    const dimensionsHTML = dims.map(dim => {
      const d = profileDiag[dim.id];
      if (!d) return "";
      const pct = d.percentage;
      const lc = d.level === "high" ? "level-high" : d.level === "medium" ? "level-med" : "level-low";
      return `<div class="result-dimension ${lc}"><div class="dim-header"><span class="dim-icon">${dim.icon}</span><span class="dim-name">${dim.name}</span><span class="dim-pct">${pct}%</span></div><div class="dim-bar-track"><div class="dim-bar-fill" style="--target-width: ${pct}%; --fill-color: ${dim.color}"></div></div><div class="dim-level-title">${d.title}</div><p class="dim-desc">${d.description}</p><div class="dim-actions">${d.actions.map(a => `<div class="action-item"><span class="action-bullet">▶</span> ${a}</div>`).join("")}</div></div>`;
    }).join("");

    const priorityHTML = priActions.map(a => {
      const pc = a.priority === "haute" ? "priority-high" : "priority-med";
      return `<div class="priority-action ${pc}"><div class="priority-badge">${a.priority === "haute" ? "URGENT" : "IMPORTANT"}</div><div class="priority-dim">${a.dimensionIcon} ${a.dimensionName}</div><div class="priority-text">${a.action}</div></div>`;
    }).join("");

    const trendObj = trend as { direction: string; delta: number; sessions: number; average: number } | null;
    const trendHTML = trendObj ? `<div class="results-trend trend-${trendObj.direction}"><span class="trend-icon">${trendObj.direction === "up" ? "📈" : trendObj.direction === "down" ? "📉" : "➡️"}</span><div><div class="trend-label">Tendance (${trendObj.sessions} dernières sessions)</div><div class="trend-value">${trendObj.direction === "up" ? "+" : ""}${trendObj.delta} pts — moyenne ${trendObj.average}/100</div></div></div>` : "";

    const historyArr = history as Array<Record<string, unknown>>;
    const historyHTML = historyArr && historyArr.length > 1 ? `<h3 class="section-title">Historique des sessions</h3><div class="results-history">${historyArr.slice(-5).reverse().map(s => `<div class="history-row"><span class="history-date">${new Date(s.date as string).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span><span class="history-company">${s.companyIcon as string}</span><span class="history-score ${s.overallType as string}">${s.overallScore as number}/100</span><span class="history-title">${s.overallTitle as string}</span></div>`).join("")}</div>` : "";

    const companyName = diagnosis.companyName as string || "";
    const companyIcon = diagnosis.companyIcon as string || "";
    const epreuveName = diagnosis.epreuveName as string | null;
    const epreuveIcon = diagnosis.epreuveIcon as string | null;

    container.innerHTML = `
      <div class="results-header"><div class="results-mode-badge">👔 Mode Manager</div><div class="results-badge">${diagnosis.overallTitle as string}</div>
      <div class="results-score-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/><circle cx="60" cy="60" r="52" fill="none" stroke="url(#scoreGrad)" stroke-width="8" stroke-dasharray="${2 * Math.PI * 52 * (diagnosis.overallScore as number) / 100} ${2 * Math.PI * 52}" stroke-linecap="round" transform="rotate(-90 60 60)"/><text x="60" y="56" text-anchor="middle" dominant-baseline="central" fill="white" font-size="28" font-weight="800">${diagnosis.overallScore as number}</text><text x="60" y="76" text-anchor="middle" fill="rgba(255,255,255,0.4)" font-size="9" font-weight="600">/ 100</text><defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#6C63FF"/><stop offset="100%" style="stop-color:#00D9FF"/></linearGradient></defs></svg></div>
      <p class="results-company">${companyIcon} ${companyName}${epreuveName ? ` — ${epreuveIcon} ${epreuveName}` : ""}</p>
      <p class="results-desc">${diagnosis.overallDescription as string}</p>${trendHTML}</div>
      <div class="results-strengths"><div class="strength-card"><span class="strength-icon">${(dims.find(d => d.id === strongest.dimension) || {}).icon || "?"}</span><div><div class="strength-label">Point fort</div><div class="strength-name">${(dims.find(d => d.id === strongest.dimension) || {}).name || "?"} (${strongest.percentage}%)</div></div></div>
      <div class="weakness-card"><span class="weakness-icon">${(dims.find(d => d.id === weakest.dimension) || {}).icon || "?"}</span><div><div class="weakness-label">A renforcer</div><div class="weakness-name">${(dims.find(d => d.id === weakest.dimension) || {}).name || "?"} (${weakest.percentage}%)</div></div></div></div>
      <div class="results-timer-stats"><div class="timer-stat"><span class="timer-stat-icon">⏱️</span><div><div class="timer-stat-value">${diagnosis.avgTimeTaken as number}s</div><div class="timer-stat-label">Temps moyen / scénario</div></div></div><div class="timer-stat"><span class="timer-stat-icon">⚡</span><div><div class="timer-stat-value">${diagnosis.fastAnswerCount as number}</div><div class="timer-stat-label">Réponses rapides (≤10s)</div></div></div><div class="timer-stat"><span class="timer-stat-icon">⏰</span><div><div class="timer-stat-value">${diagnosis.timedOutCount as number}</div><div class="timer-stat-label">Temps écoulé</div></div></div></div>
      <div class="results-radar-container"><svg class="radar-chart" viewBox="0 0 300 300" id="radar-chart"></svg></div>
      <h3 class="section-title">Détail par dimension</h3><div class="results-dimensions">${dimensionsHTML}</div>
      <h3 class="section-title">Plan d'action prioritaire</h3><div class="results-priority">${priorityHTML}</div>
      ${historyHTML}
      <div class="results-footer"><div class="results-footer-actions">
      <button class="btn-primary" onclick="window.Game.restart()"><span>Refaire le diagnostic</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg></button>
      <button class="btn-secondary" onclick="window.Game.exportPDF()"><span>📥 Exporter PDF</span></button></div></div>`;

    this.showScreen("results");
    requestAnimationFrame(() => {
      document.querySelectorAll(".dim-bar-fill").forEach(bar => {
        (bar as HTMLElement).style.width = (bar as HTMLElement).style.getPropertyValue("--target-width");
      });
      this._renderRadarChart(pcts);
    });
  }

  private _renderRadarChart(percentages: Record<string, number>): void {
    const svg = document.getElementById("radar-chart");
    if (!svg) return;
    const dims = GAME_DATA.dimensions;
    const n = dims.length;
    const cx = 150, cy = 140, r = 100;
    const levels = 5;
    let html = "";
    for (let l = 1; l <= levels; l++) {
      const lr = (r / levels) * l;
      let pts = "";
      for (let i = 0; i < n; i++) {
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        pts += `${cx + Math.cos(angle) * lr},${cy + Math.sin(angle) * lr} `;
      }
      html += `<polygon points="${pts.trim()}" fill="rgba(108,99,255,${0.02 * l})" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>`;
    }
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const lx = cx + Math.cos(angle) * r;
      const ly = cy + Math.sin(angle) * r;
      html += `<line x1="${cx}" y1="${cy}" x2="${lx}" y2="${ly}" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>`;
      const lx2 = cx + Math.cos(angle) * (r + 25);
      const ly2 = cy + Math.sin(angle) * (r + 25);
      html += `<text x="${lx2}" y="${ly2}" text-anchor="middle" dominant-baseline="central" fill="${dims[i].color}" font-size="11" font-weight="600">${dims[i].icon} ${dims[i].name}</text>`;
    }
    let dataPts = "";
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const pct = (percentages[dims[i].id] || 0) / 100;
      const dx = cx + Math.cos(angle) * r * pct;
      const dy = cy + Math.sin(angle) * r * pct;
      dataPts += `${dx},${dy} `;
      html += `<circle cx="${dx}" cy="${dy}" r="4" fill="${dims[i].color}" opacity="0.8"><animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/></circle>`;
    }
    html += `<polygon points="${dataPts.trim()}" fill="rgba(108,99,255,0.15)" stroke="url(#scoreGrad)" stroke-width="2"/>`;
    svg.innerHTML = html;
  }

  renderModeSelector(): void {
    const container = document.querySelector(".welcome-container");
    if (!container) return;
    let ms = container.querySelector(".mode-selector");
    if (ms) ms.remove();
    ms = document.createElement("div");
    ms.className = "mode-selector";
    ms.innerHTML = `<p class="mode-label">Choisissez votre perspective :</p><div class="mode-buttons">
      <button class="mode-btn mode-manager" onclick="window.Game.start('manager')"><span class="mode-icon">👔</span><span class="mode-text"><strong>Je suis Manager</strong><small>Diagnostic de mes pratiques managériales</small></span></button>
      <button class="mode-btn mode-employee" onclick="window.Game.start('employee')"><span class="mode-icon">👥</span><span class="mode-text"><strong>Je suis Managé(e)</strong><small>Évaluez votre manager depuis votre perspective</small></span></button></div>`;
    const startBtn = container.querySelector(".btn-primary") as HTMLElement | null;
    if (startBtn) startBtn.style.display = "none";
    container.appendChild(ms);
  }

  renderHistoryPanel(): void {
    const container = document.querySelector(".welcome-container");
    if (!container) return;
    let hp = container.querySelector(".history-panel");
    if (hp) hp.remove();
    const history = this.engine.getHistory() as Array<Record<string, unknown>>;
    if (history.length === 0) return;
    const trend = this.engine.getProgressTrend();
    hp = document.createElement("div");
    hp.className = "history-panel";
    hp.innerHTML = `<div class="history-panel-header"><span class="history-panel-title">📋 Sessions précédentes (${history.length})</span><button class="history-clear-btn" onclick="window.Game.clearHistory()" title="Effacer l'historique">🗑️</button></div><div class="history-panel-list">${history.slice(-4).reverse().map(s => `<div class="history-panel-row"><span class="hpr-date">${new Date(s.date as string).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span><span class="hpr-icon">${s.companyIcon as string}</span><span class="hpr-score">${s.overallScore as number}/100</span><span class="hpr-mode">${s.epreuveIcon as string || ""} ${s.mode as string === "employee" ? "👥" : "👔"}</span></div>`).join("")}</div>${trend ? `<div class="history-panel-trend trend-${trend.direction}">${trend.direction === "up" ? "📈" : trend.direction === "down" ? "📉" : "➡️"} ${trend.direction === "up" ? "+" : ""}${trend.delta} pts sur ${trend.sessions} sessions</div>` : ""}`;
    container.appendChild(hp);
  }

  triggerPDFExport(): void {
    const style = document.createElement("style");
    style.id = "print-export-styles";
    style.textContent = `@media print{body{background:white!important;color:#1a1a1a!important}#particles-canvas,.ambient-layer,.choice-reaction,.results-footer,.btn-primary,.btn-secondary,.results-mode-badge{display:none!important}.screen{position:static!important;opacity:1!important;visibility:visible!important;transform:none!important;overflow:visible!important;height:auto!important;padding:20px!important}.results-container{max-width:100%!important}.result-dimension,.priority-action,.strength-card,.weakness-card,.timer-stat,.results-history,.history-row{background:white!important;border-color:#ddd!important;color:#1a1a1a!important;break-inside:avoid!important}.dim-name,.dim-pct,.dim-level-title,.priority-text,.action-item,.strength-name,.weakness-name,.results-desc,.dim-desc,.trend-value,.history-title{color:#1a1a1a!important}.results-badge{background:#6C63FF!important;color:white!important;-webkit-text-fill-color:white!important}.results-score-ring svg text{fill:#1a1a1a!important}.results-header,.results-strengths,.results-timer-stats,.results-radar-container,.results-dimensions,.results-priority,.results-debrief,.results-history{page-break-inside:avoid}}`;
    document.head.appendChild(style);
    window.print();
    setTimeout(() => {
      const el = document.getElementById("print-export-styles");
      if (el) el.remove();
    }, 1000);
  }

  private _getEpreuveSVG(type: string, color: string): string {
    const svgs: Record<string, string> = {
      leadership_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg"><polygon points="100,15 115,45 85,45" fill="${color}" opacity="0.3" stroke="${color}" stroke-width="0.5"/><rect x="90" y="45" width="20" height="30" rx="2" fill="${color}" opacity="0.2"/><circle cx="100" cy="30" r="5" fill="${color}" opacity="0.4"/><rect x="60" y="80" width="80" height="4" rx="2" fill="${color}" opacity="0.15"/><circle cx="70" cy="90" r="6" fill="${color}" opacity="0.12"/><circle cx="100" cy="90" r="6" fill="${color}" opacity="0.15"/><circle cx="130" cy="90" r="6" fill="${color}" opacity="0.1"/><line x1="100" y1="60" x2="100" y2="80" stroke="${color}" stroke-width="0.5" opacity="0.2"/></svg>`,
      communication_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg"><circle cx="70" cy="50" r="15" fill="${color}" opacity="0.12" stroke="${color}" stroke-width="0.5"/><circle cx="130" cy="50" r="15" fill="${color}" opacity="0.12" stroke="${color}" stroke-width="0.5"/><path d="M 85 50 Q 100 35, 115 50" stroke="${color}" fill="none" stroke-width="1" opacity="0.3"/><path d="M 85 50 Q 100 65, 115 50" stroke="${color}" fill="none" stroke-width="1" opacity="0.2"/><rect x="60" y="80" width="80" height="3" rx="1" fill="${color}" opacity="0.15"/><rect x="70" y="88" width="60" height="3" rx="1" fill="${color}" opacity="0.1"/><rect x="80" y="96" width="40" height="3" rx="1" fill="${color}" opacity="0.08"/></svg>`,
      empathie_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg"><path d="M 80 45 Q 100 25, 120 45 Q 100 75, 80 45" fill="${color}" opacity="0.2" stroke="${color}" stroke-width="0.5"/><circle cx="100" cy="48" r="8" fill="${color}" opacity="0.15"/><circle cx="70" cy="85" r="8" fill="${color}" opacity="0.1"/><circle cx="100" cy="90" r="8" fill="${color}" opacity="0.12"/><circle cx="130" cy="85" r="8" fill="${color}" opacity="0.08"/><line x1="78" y1="85" x2="92" y2="90" stroke="${color}" stroke-width="0.5" opacity="0.15"/><line x1="108" y1="90" x2="122" y2="85" stroke="${color}" stroke-width="0.5" opacity="0.12"/></svg>`,
      strategie_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg"><rect x="30" y="30" width="140" height="70" rx="4" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/><circle cx="60" cy="55" r="10" fill="${color}" opacity="0.15"/><circle cx="100" cy="45" r="10" fill="${color}" opacity="0.2"/><circle cx="140" cy="65" r="10" fill="${color}" opacity="0.12"/><line x1="70" y1="55" x2="90" y2="45" stroke="${color}" stroke-width="0.8" opacity="0.3"/><line x1="110" y1="45" x2="130" y2="65" stroke="${color}" stroke-width="0.8" opacity="0.25"/><rect x="50" y="80" width="100" height="3" rx="1" fill="${color}" opacity="0.1"/><path d="M 60 85 L 80 78 L 100 82 L 120 75 L 140 80" stroke="${color}" fill="none" stroke-width="1" opacity="0.2"/></svg>`,
      adaptabilite_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg"><circle cx="100" cy="55" r="30" fill="none" stroke="${color}" stroke-width="1" opacity="0.15" stroke-dasharray="4,4"><animateTransform attributeName="transform" type="rotate" from="0 100 55" to="360 100 55" dur="12s" repeatCount="indefinite"/></circle><circle cx="100" cy="55" r="18" fill="${color}" opacity="0.1"/><path d="M 90 55 L 100 45 L 110 55 L 100 65 Z" fill="${color}" opacity="0.25"><animateTransform attributeName="transform" type="rotate" from="0 100 55" to="360 100 55" dur="6s" repeatCount="indefinite"/></path><circle cx="60" cy="90" r="5" fill="${color}" opacity="0.1"/><circle cx="80" cy="95" r="4" fill="${color}" opacity="0.08"/><circle cx="120" cy="90" r="5" fill="${color}" opacity="0.1"/><circle cx="140" cy="95" r="4" fill="${color}" opacity="0.08"/></svg>`,
      crisis_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg"><path d="M 80 30 L 100 15 L 120 30" fill="${color}" opacity="0.2" stroke="${color}" stroke-width="0.5"/><path d="M 70 50 L 100 25 L 130 50" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="0.5"/><rect x="85" y="50" width="30" height="40" rx="2" fill="${color}" opacity="0.12"/><rect x="60" y="90" width="80" height="6" rx="2" fill="${color}" opacity="0.2"/><circle cx="100" cy="65" r="5" fill="${color}" opacity="0.3"><animate attributeName="opacity" values="0.2;0.5;0.2" dur="1.5s" repeatCount="indefinite"/></circle><rect x="40" y="100" width="120" height="3" rx="1" fill="${color}" opacity="0.08"/></svg>`
    };
    return svgs[type] || svgs.leadership_epreuve;
  }

  private _getCompanySVG(type: string, color: string): string {
    const svgs: Record<string, string> = {
      esn: `<svg viewBox="0 0 200 120" class="scene-svg"><rect x="10" y="60" width="45" height="55" rx="3" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/><rect x="15" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.3"/><rect x="35" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.2"/><rect x="15" y="80" width="14" height="10" rx="1" fill="${color}" opacity="0.25"/><rect x="35" y="80" width="14" height="10" rx="1" fill="${color}" opacity="0.15"/><circle cx="30" cy="55" r="6" fill="${color}" opacity="0.4"/><rect x="70" y="60" width="45" height="55" rx="3" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/><rect x="75" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.35"/><rect x="95" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.2"/><rect x="130" y="60" width="60" height="55" rx="3" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/><rect x="135" y="65" width="50" height="8" rx="1" fill="${color}" opacity="0.15"/><rect x="135" y="78" width="50" height="8" rx="1" fill="${color}" opacity="0.1"/><rect x="135" y="91" width="30" height="8" rx="1" fill="${color}" opacity="0.12"/><line x1="60" y1="115" x2="60" y2="30" stroke="${color}" stroke-width="0.3" opacity="0.3" stroke-dasharray="2,4"/><circle cx="60" cy="25" r="4" fill="${color}" opacity="0.5"><animate attributeName="opacity" values="0.5;0.8;0.5" dur="2s" repeatCount="indefinite"/></circle></svg>`,
      conseil: `<svg viewBox="0 0 200 120" class="scene-svg"><rect x="30" y="30" width="140" height="80" rx="5" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/><rect x="30" y="30" width="140" height="3" rx="1" fill="${color}" opacity="0.4"/><rect x="45" y="45" width="60" height="6" rx="1" fill="${color}" opacity="0.2"/><rect x="45" y="55" width="40" height="4" rx="1" fill="${color}" opacity="0.1"/><rect x="120" y="42" width="35" height="25" rx="2" fill="${color}" opacity="0.15"/><rect x="125" y="47" width="10" height="5" rx="1" fill="${color}" opacity="0.3"/><rect x="140" y="47" width="10" height="5" rx="1" fill="${color}" opacity="0.2"/><rect x="45" y="75" width="110" height="3" rx="1" fill="${color}" opacity="0.08"/><rect x="45" y="82" width="90" height="3" rx="1" fill="${color}" opacity="0.06"/><rect x="45" y="89" width="70" height="3" rx="1" fill="${color}" opacity="0.05"/><circle cx="50" cy="97" r="5" fill="${color}" opacity="0.2"/><circle cx="65" cy="97" r="5" fill="${color}" opacity="0.15"/><circle cx="80" cy="97" r="5" fill="${color}" opacity="0.1"/></svg>`,
      banque: `<svg viewBox="0 0 200 120" class="scene-svg"><polygon points="100,15 170,40 30,40" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="0.5"/><rect x="40" y="40" width="8" height="60" fill="${color}" opacity="0.2"/><rect x="65" y="40" width="8" height="60" fill="${color}" opacity="0.25"/><rect x="90" y="40" width="8" height="60" fill="${color}" opacity="0.3"/><rect x="115" y="40" width="8" height="60" fill="${color}" opacity="0.25"/><rect x="140" y="40" width="8" height="60" fill="${color}" opacity="0.2"/><rect x="30" y="100" width="140" height="8" rx="2" fill="${color}" opacity="0.3"/><rect x="35" y="38" width="130" height="5" rx="1" fill="${color}" opacity="0.2"/><circle cx="100" cy="28" r="5" fill="${color}" opacity="0.4"/></svg>`,
      independant: `<svg viewBox="0 0 200 120" class="scene-svg"><rect x="50" y="50" width="100" height="60" rx="8" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/><rect x="60" y="55" width="80" height="45" rx="3" fill="${color}" opacity="0.1"/><rect x="65" y="60" width="30" height="3" rx="1" fill="${color}" opacity="0.3"/><rect x="65" y="66" width="20" height="3" rx="1" fill="${color}" opacity="0.2"/><rect x="65" y="72" width="25" height="3" rx="1" fill="${color}" opacity="0.15"/><circle cx="120" cy="68" r="8" fill="${color}" opacity="0.15"/><rect x="70" y="85" width="20" height="3" rx="1" fill="${color}" opacity="0.1"/><path d="M 45 85 Q 50 75, 55 85" stroke="${color}" fill="none" opacity="0.2" stroke-width="1"/><circle cx="48" cy="80" r="4" fill="${color}" opacity="0.15"/><rect x="55" y="95" width="15" height="10" rx="2" fill="${color}" opacity="0.08"/></svg>`,
      scaleup: `<svg viewBox="0 0 200 120" class="scene-svg"><rect x="20" y="50" width="160" height="60" rx="4" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/><circle cx="45" cy="75" r="12" fill="${color}" opacity="0.12"/><circle cx="45" cy="75" r="6" fill="${color}" opacity="0.2"/><rect x="70" y="55" width="4" height="50" rx="2" fill="${color}" opacity="0.08"/><rect x="95" y="60" width="60" height="8" rx="2" fill="${color}" opacity="0.15"/><rect x="95" y="72" width="40" height="6" rx="1" fill="${color}" opacity="0.1"/><rect x="95" y="82" width="50" height="6" rx="1" fill="${color}" opacity="0.08"/><path d="M 165 55 L 170 50 L 175 60" stroke="${color}" fill="none" stroke-width="1.5" opacity="0.4"><animate attributeName="opacity" values="0.2;0.6;0.2" dur="1.5s" repeatCount="indefinite"/></path><path d="M 25 45 L 30 35 L 35 45" stroke="${color}" fill="none" stroke-width="1" opacity="0.3"><animate attributeName="opacity" values="0.3;0.7;0.3" dur="2s" repeatCount="indefinite"/></path></svg>`,
      public: `<svg viewBox="0 0 200 120" class="scene-svg"><rect x="20" y="40" width="160" height="70" rx="3" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/><rect x="20" y="40" width="160" height="4" fill="${color}" opacity="0.2"/><polygon points="100,20 85,40 115,40" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="0.3"/><circle cx="100" cy="32" r="3" fill="${color}" opacity="0.3"/><rect x="40" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.08"/><rect x="75" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.1"/><rect x="110" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.08"/><rect x="145" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.06"/><rect x="45" y="60" width="15" height="4" rx="1" fill="${color}" opacity="0.15"/><rect x="45" y="68" width="15" height="4" rx="1" fill="${color}" opacity="0.1"/></svg>`,
      audit: `<svg viewBox="0 0 200 120" class="scene-svg"><circle cx="100" cy="55" r="35" fill="none" stroke="${color}" stroke-width="1" opacity="0.2"/><circle cx="100" cy="55" r="28" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15"/><circle cx="100" cy="55" r="12" fill="${color}" opacity="0.15"/><line x1="123" y1="78" x2="155" y2="105" stroke="${color}" stroke-width="3" opacity="0.3" stroke-linecap="round"/><rect x="30" y="95" width="50" height="18" rx="3" fill="${color}" opacity="0.08"/><rect x="35" y="99" width="40" height="3" rx="1" fill="${color}" opacity="0.15"/><rect x="35" y="105" width="30" height="3" rx="1" fill="${color}" opacity="0.1"/><rect x="120" y="95" width="50" height="18" rx="3" fill="${color}" opacity="0.08"/><rect x="125" y="99" width="40" height="3" rx="1" fill="${color}" opacity="0.15"/><rect x="125" y="105" width="25" height="3" rx="1" fill="${color}" opacity="0.1"/></svg>`,
      ngo: `<svg viewBox="0 0 200 120" class="scene-svg"><circle cx="100" cy="55" r="25" fill="${color}" opacity="0.12" stroke="${color}" stroke-width="0.5"/><path d="M 88 55 Q 94 45, 100 55 Q 106 65, 112 55" stroke="${color}" fill="none" stroke-width="1.5" opacity="0.3"/><circle cx="100" cy="55" r="4" fill="${color}" opacity="0.4"/><line x1="100" y1="30" x2="100" y2="80" stroke="${color}" stroke-width="0.5" opacity="0.2"/><line x1="75" y1="55" x2="125" y2="55" stroke="${color}" stroke-width="0.5" opacity="0.2"/><circle cx="80" cy="90" r="6" fill="${color}" opacity="0.1"/><circle cx="95" cy="92" r="5" fill="${color}" opacity="0.08"/><circle cx="110" cy="88" r="6" fill="${color}" opacity="0.1"/><circle cx="122" cy="93" r="4" fill="${color}" opacity="0.06"/><rect x="30" y="95" width="140" height="20" rx="5" fill="${color}" opacity="0.06"/></svg>`
    };
    return svgs[type] || svgs.esn;
  }

  private _delay(ms: number): Promise<void> {
    return new Promise(r => setTimeout(r, ms));
  }
}