const UI = {
    initParticles() {
        const canvas = document.getElementById("particles-canvas");
        const ctx = canvas.getContext("2d");
        let particles = [];
        const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
        resize();
        window.addEventListener("resize", resize);

        for (let i = 0; i < 80; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                r: Math.random() * 2.5 + 0.5,
                opacity: Math.random() * 0.3 + 0.05,
                pulse: Math.random() * Math.PI * 2,
                pulseSpeed: 0.01 + Math.random() * 0.02
            });
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.pulse += p.pulseSpeed;
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                const pulseOpacity = p.opacity + Math.sin(p.pulse) * 0.08;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(108, 99, 255, ${Math.max(0, pulseOpacity)})`;
                ctx.fill();
            });

            particles.forEach((a, i) => {
                particles.slice(i + 1).forEach(b => {
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 160) {
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = `rgba(108, 99, 255, ${0.06 * (1 - dist / 160)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                });
            });

            requestAnimationFrame(animate);
        }
        animate();
    },

    updateAmbient(color) {
        const layer = document.getElementById("ambient-layer");
        layer.style.setProperty("--ambient-color", color);
        layer.classList.add("active");
    },

    showScreen(screenId) {
        document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
        const target = document.getElementById(`screen-${screenId}`);
        if (target) target.classList.add("active");
    },

    renderCompanyGrid() {
        const grid = document.getElementById("company-grid");
        grid.innerHTML = "";
        GAME_DATA.companies.forEach((company, idx) => {
            const card = document.createElement("div");
            card.className = "company-card";
            card.style.setProperty("--company-color", company.color);
            card.style.animationDelay = `${idx * 0.08}s`;

            const svgIllustration = this._getCompanySVG(company.illustration, company.color);

            card.innerHTML = `
                <div class="company-illustration">${svgIllustration}</div>
                <div class="company-icon-badge">${company.icon}</div>
                <h3 class="company-name">${company.name}</h3>
                <p class="company-tagline">${company.tagline}</p>
                <div class="company-select-btn">Choisir</div>
            `;
            card.addEventListener("click", () => Game.selectCompany(company.id));
            grid.appendChild(card);
        });
    },

    renderEpreuveGrid() {
        const grid = document.getElementById("epreuve-grid");
        if (!grid) return;
        grid.innerHTML = "";

        // "All challenges" card (no épreuve filter)
        const allCard = document.createElement("div");
        allCard.className = "epreuve-card epreuve-all";
        allCard.style.setProperty("--epreuve-color", "#6C63FF");
        allCard.innerHTML = `
            <div class="epreuve-icon-badge">🎲</div>
            <h3 class="epreuve-name">Tous les défis</h3>
            <p class="epreuve-tagline">Scénarios mixtes issus de toutes les dimensions</p>
            <div class="epreuve-select-btn">Lancer</div>
        `;
        allCard.addEventListener("click", () => Game.skipEpreuve());
        grid.appendChild(allCard);

        GAME_DATA.epreuves.forEach((epreuve, idx) => {
            const card = document.createElement("div");
            card.className = "epreuve-card";
            card.style.setProperty("--epreuve-color", epreuve.color);
            card.style.animationDelay = `${idx * 0.08}s`;

            const svgIllustration = this._getEpreuveSVG(epreuve.illustration, epreuve.color);

            card.innerHTML = `
                <div class="epreuve-illustration">${svgIllustration}</div>
                <div class="epreuve-icon-badge">${epreuve.icon}</div>
                <h3 class="epreuve-name">${epreuve.name}</h3>
                <p class="epreuve-tagline">${epreuve.tagline}</p>
                <div class="epreuve-select-btn">Choisir</div>
            `;
            card.addEventListener("click", () => Game.selectEpreuve(epreuve.id));
            grid.appendChild(card);
        });
    },

    _getEpreuveSVG(type, color) {
        const svgs = {
            leadership_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg">
                <polygon points="100,15 115,45 85,45" fill="${color}" opacity="0.3" stroke="${color}" stroke-width="0.5"/>
                <rect x="90" y="45" width="20" height="30" rx="2" fill="${color}" opacity="0.2"/>
                <circle cx="100" cy="30" r="5" fill="${color}" opacity="0.4"/>
                <rect x="60" y="80" width="80" height="4" rx="2" fill="${color}" opacity="0.15"/>
                <circle cx="70" cy="90" r="6" fill="${color}" opacity="0.12"/><circle cx="100" cy="90" r="6" fill="${color}" opacity="0.15"/><circle cx="130" cy="90" r="6" fill="${color}" opacity="0.1"/>
                <line x1="100" y1="60" x2="100" y2="80" stroke="${color}" stroke-width="0.5" opacity="0.2"/>
            </svg>`,
            communication_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg">
                <circle cx="70" cy="50" r="15" fill="${color}" opacity="0.12" stroke="${color}" stroke-width="0.5"/>
                <circle cx="130" cy="50" r="15" fill="${color}" opacity="0.12" stroke="${color}" stroke-width="0.5"/>
                <path d="M 85 50 Q 100 35, 115 50" stroke="${color}" fill="none" stroke-width="1" opacity="0.3"/>
                <path d="M 85 50 Q 100 65, 115 50" stroke="${color}" fill="none" stroke-width="1" opacity="0.2"/>
                <rect x="60" y="80" width="80" height="3" rx="1" fill="${color}" opacity="0.15"/>
                <rect x="70" y="88" width="60" height="3" rx="1" fill="${color}" opacity="0.1"/>
                <rect x="80" y="96" width="40" height="3" rx="1" fill="${color}" opacity="0.08"/>
            </svg>`,
            empathie_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg">
                <path d="M 80 45 Q 100 25, 120 45 Q 100 75, 80 45" fill="${color}" opacity="0.2" stroke="${color}" stroke-width="0.5"/>
                <circle cx="100" cy="48" r="8" fill="${color}" opacity="0.15"/>
                <circle cx="70" cy="85" r="8" fill="${color}" opacity="0.1"/><circle cx="100" cy="90" r="8" fill="${color}" opacity="0.12"/><circle cx="130" cy="85" r="8" fill="${color}" opacity="0.08"/>
                <line x1="78" y1="85" x2="92" y2="90" stroke="${color}" stroke-width="0.5" opacity="0.15"/>
                <line x1="108" y1="90" x2="122" y2="85" stroke="${color}" stroke-width="0.5" opacity="0.12"/>
            </svg>`,
            strategie_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg">
                <rect x="30" y="30" width="140" height="70" rx="4" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/>
                <circle cx="60" cy="55" r="10" fill="${color}" opacity="0.15"/><circle cx="100" cy="45" r="10" fill="${color}" opacity="0.2"/><circle cx="140" cy="65" r="10" fill="${color}" opacity="0.12"/>
                <line x1="70" y1="55" x2="90" y2="45" stroke="${color}" stroke-width="0.8" opacity="0.3"/>
                <line x1="110" y1="45" x2="130" y2="65" stroke="${color}" stroke-width="0.8" opacity="0.25"/>
                <rect x="50" y="80" width="100" height="3" rx="1" fill="${color}" opacity="0.1"/>
                <path d="M 60 85 L 80 78 L 100 82 L 120 75 L 140 80" stroke="${color}" fill="none" stroke-width="1" opacity="0.2"/>
            </svg>`,
            adaptabilite_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg">
                <circle cx="100" cy="55" r="30" fill="none" stroke="${color}" stroke-width="1" opacity="0.15" stroke-dasharray="4,4">
                    <animateTransform attributeName="transform" type="rotate" from="0 100 55" to="360 100 55" dur="12s" repeatCount="indefinite"/>
                </circle>
                <circle cx="100" cy="55" r="18" fill="${color}" opacity="0.1"/>
                <path d="M 90 55 L 100 45 L 110 55 L 100 65 Z" fill="${color}" opacity="0.25">
                    <animateTransform attributeName="transform" type="rotate" from="0 100 55" to="360 100 55" dur="6s" repeatCount="indefinite"/>
                </path>
                <circle cx="60" cy="90" r="5" fill="${color}" opacity="0.1"/><circle cx="80" cy="95" r="4" fill="${color}" opacity="0.08"/>
                <circle cx="120" cy="90" r="5" fill="${color}" opacity="0.1"/><circle cx="140" cy="95" r="4" fill="${color}" opacity="0.08"/>
            </svg>`,
            crisis_epreuve: `<svg viewBox="0 0 200 120" class="scene-svg">
                <path d="M 80 30 L 100 15 L 120 30" fill="${color}" opacity="0.2" stroke="${color}" stroke-width="0.5"/>
                <path d="M 70 50 L 100 25 L 130 50" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="0.5"/>
                <rect x="85" y="50" width="30" height="40" rx="2" fill="${color}" opacity="0.12"/>
                <rect x="60" y="90" width="80" height="6" rx="2" fill="${color}" opacity="0.2"/>
                <circle cx="100" cy="65" r="5" fill="${color}" opacity="0.3">
                    <animate attributeName="opacity" values="0.2;0.5;0.2" dur="1.5s" repeatCount="indefinite"/>
                </circle>
                <rect x="40" y="100" width="120" height="3" rx="1" fill="${color}" opacity="0.08"/>
            </svg>`
        };
        return svgs[type] || svgs.leadership_epreuve;
    },

    _getCompanySVG(type, color) {
        const svgs = {
            esn: `<svg viewBox="0 0 200 120" class="scene-svg">
                <rect x="10" y="60" width="45" height="55" rx="3" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/>
                <rect x="15" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.3"/><rect x="35" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.2"/>
                <rect x="15" y="80" width="14" height="10" rx="1" fill="${color}" opacity="0.25"/><rect x="35" y="80" width="14" height="10" rx="1" fill="${color}" opacity="0.15"/>
                <circle cx="30" cy="55" r="6" fill="${color}" opacity="0.4"/>
                <rect x="70" y="60" width="45" height="55" rx="3" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/>
                <rect x="75" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.35"/><rect x="95" y="65" width="14" height="10" rx="1" fill="${color}" opacity="0.2"/>
                <rect x="130" y="60" width="60" height="55" rx="3" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/>
                <rect x="135" y="65" width="50" height="8" rx="1" fill="${color}" opacity="0.15"/>
                <rect x="135" y="78" width="50" height="8" rx="1" fill="${color}" opacity="0.1"/>
                <rect x="135" y="91" width="30" height="8" rx="1" fill="${color}" opacity="0.12"/>
                <line x1="60" y1="115" x2="60" y2="30" stroke="${color}" stroke-width="0.3" opacity="0.3" stroke-dasharray="2,4"/>
                <circle cx="60" cy="25" r="4" fill="${color}" opacity="0.5"><animate attributeName="opacity" values="0.5;0.8;0.5" dur="2s" repeatCount="indefinite"/></circle>
            </svg>`,
            conseil: `<svg viewBox="0 0 200 120" class="scene-svg">
                <rect x="30" y="30" width="140" height="80" rx="5" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/>
                <rect x="30" y="30" width="140" height="3" rx="1" fill="${color}" opacity="0.4"/>
                <rect x="45" y="45" width="60" height="6" rx="1" fill="${color}" opacity="0.2"/>
                <rect x="45" y="55" width="40" height="4" rx="1" fill="${color}" opacity="0.1"/>
                <rect x="120" y="42" width="35" height="25" rx="2" fill="${color}" opacity="0.15"/>
                <rect x="125" y="47" width="10" height="5" rx="1" fill="${color}" opacity="0.3"/>
                <rect x="140" y="47" width="10" height="5" rx="1" fill="${color}" opacity="0.2"/>
                <rect x="45" y="75" width="110" height="3" rx="1" fill="${color}" opacity="0.08"/>
                <rect x="45" y="82" width="90" height="3" rx="1" fill="${color}" opacity="0.06"/>
                <rect x="45" y="89" width="70" height="3" rx="1" fill="${color}" opacity="0.05"/>
                <circle cx="50" cy="97" r="5" fill="${color}" opacity="0.2"/><circle cx="65" cy="97" r="5" fill="${color}" opacity="0.15"/><circle cx="80" cy="97" r="5" fill="${color}" opacity="0.1"/>
            </svg>`,
            banque: `<svg viewBox="0 0 200 120" class="scene-svg">
                <polygon points="100,15 170,40 30,40" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="0.5"/>
                <rect x="40" y="40" width="8" height="60" fill="${color}" opacity="0.2"/>
                <rect x="65" y="40" width="8" height="60" fill="${color}" opacity="0.25"/>
                <rect x="90" y="40" width="8" height="60" fill="${color}" opacity="0.3"/>
                <rect x="115" y="40" width="8" height="60" fill="${color}" opacity="0.25"/>
                <rect x="140" y="40" width="8" height="60" fill="${color}" opacity="0.2"/>
                <rect x="30" y="100" width="140" height="8" rx="2" fill="${color}" opacity="0.3"/>
                <rect x="35" y="38" width="130" height="5" rx="1" fill="${color}" opacity="0.2"/>
                <circle cx="100" cy="28" r="5" fill="${color}" opacity="0.4"/>
            </svg>`,
            independant: `<svg viewBox="0 0 200 120" class="scene-svg">
                <rect x="50" y="50" width="100" height="60" rx="8" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-width="0.5"/>
                <rect x="60" y="55" width="80" height="45" rx="3" fill="${color}" opacity="0.1"/>
                <rect x="65" y="60" width="30" height="3" rx="1" fill="${color}" opacity="0.3"/>
                <rect x="65" y="66" width="20" height="3" rx="1" fill="${color}" opacity="0.2"/>
                <rect x="65" y="72" width="25" height="3" rx="1" fill="${color}" opacity="0.15"/>
                <circle cx="120" cy="68" r="8" fill="${color}" opacity="0.15"/>
                <rect x="70" y="85" width="20" height="3" rx="1" fill="${color}" opacity="0.1"/>
                <path d="M 45 85 Q 50 75, 55 85" stroke="${color}" fill="none" opacity="0.2" stroke-width="1"/>
                <circle cx="48" cy="80" r="4" fill="${color}" opacity="0.15"/>
                <rect x="55" y="95" width="15" height="10" rx="2" fill="${color}" opacity="0.08"/>
            </svg>`,
            scaleup: `<svg viewBox="0 0 200 120" class="scene-svg">
                <rect x="20" y="50" width="160" height="60" rx="4" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/>
                <circle cx="45" cy="75" r="12" fill="${color}" opacity="0.12"/>
                <circle cx="45" cy="75" r="6" fill="${color}" opacity="0.2"/>
                <rect x="70" y="55" width="4" height="50" rx="2" fill="${color}" opacity="0.08"/>
                <rect x="95" y="60" width="60" height="8" rx="2" fill="${color}" opacity="0.15"/>
                <rect x="95" y="72" width="40" height="6" rx="1" fill="${color}" opacity="0.1"/>
                <rect x="95" y="82" width="50" height="6" rx="1" fill="${color}" opacity="0.08"/>
                <path d="M 165 55 L 170 50 L 175 60" stroke="${color}" fill="none" stroke-width="1.5" opacity="0.4"><animate attributeName="opacity" values="0.2;0.6;0.2" dur="1.5s" repeatCount="indefinite"/></path>
                <path d="M 25 45 L 30 35 L 35 45" stroke="${color}" fill="none" stroke-width="1" opacity="0.3"><animate attributeName="opacity" values="0.3;0.7;0.3" dur="2s" repeatCount="indefinite"/></path>
            </svg>`,
            public: `<svg viewBox="0 0 200 120" class="scene-svg">
                <rect x="20" y="40" width="160" height="70" rx="3" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-width="0.5"/>
                <rect x="20" y="40" width="160" height="4" fill="${color}" opacity="0.2"/>
                <polygon points="100,20 85,40 115,40" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="0.3"/>
                <circle cx="100" cy="32" r="3" fill="${color}" opacity="0.3"/>
                <rect x="40" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.08"/>
                <rect x="75" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.1"/>
                <rect x="110" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.08"/>
                <rect x="145" y="55" width="25" height="35" rx="2" fill="${color}" opacity="0.06"/>
                <rect x="45" y="60" width="15" height="4" rx="1" fill="${color}" opacity="0.15"/>
                <rect x="45" y="68" width="15" height="4" rx="1" fill="${color}" opacity="0.1"/>
            </svg>`,
            audit: `<svg viewBox="0 0 200 120" class="scene-svg">
                <circle cx="100" cy="55" r="35" fill="none" stroke="${color}" stroke-width="1" opacity="0.2"/>
                <circle cx="100" cy="55" r="28" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15"/>
                <circle cx="100" cy="55" r="12" fill="${color}" opacity="0.15"/>
                <line x1="123" y1="78" x2="155" y2="105" stroke="${color}" stroke-width="3" opacity="0.3" stroke-linecap="round"/>
                <rect x="30" y="95" width="50" height="18" rx="3" fill="${color}" opacity="0.08"/>
                <rect x="35" y="99" width="40" height="3" rx="1" fill="${color}" opacity="0.15"/>
                <rect x="35" y="105" width="30" height="3" rx="1" fill="${color}" opacity="0.1"/>
                <rect x="120" y="95" width="50" height="18" rx="3" fill="${color}" opacity="0.08"/>
                <rect x="125" y="99" width="40" height="3" rx="1" fill="${color}" opacity="0.15"/>
                <rect x="125" y="105" width="25" height="3" rx="1" fill="${color}" opacity="0.1"/>
            </svg>`,
            ngo: `<svg viewBox="0 0 200 120" class="scene-svg">
                <circle cx="100" cy="55" r="25" fill="${color}" opacity="0.12" stroke="${color}" stroke-width="0.5"/>
                <path d="M 88 55 Q 94 45, 100 55 Q 106 65, 112 55" stroke="${color}" fill="none" stroke-width="1.5" opacity="0.3"/>
                <circle cx="100" cy="55" r="4" fill="${color}" opacity="0.4"/>
                <line x1="100" y1="30" x2="100" y2="80" stroke="${color}" stroke-width="0.5" opacity="0.2"/>
                <line x1="75" y1="55" x2="125" y2="55" stroke="${color}" stroke-width="0.5" opacity="0.2"/>
                <circle cx="80" cy="90" r="6" fill="${color}" opacity="0.1"/><circle cx="95" cy="92" r="5" fill="${color}" opacity="0.08"/>
                <circle cx="110" cy="88" r="6" fill="${color}" opacity="0.1"/><circle cx="122" cy="93" r="4" fill="${color}" opacity="0.06"/>
                <rect x="30" y="95" width="140" height="20" rx="5" fill="${color}" opacity="0.06"/>
            </svg>`
        };
        return svgs[type] || svgs.esn;
    },

    renderScenario(scenario, mode) {
        const company = GAME_DATA.companies.find(c => c.id === Engine.state.selectedCompany);
        document.getElementById("hud-company").innerHTML = `${company.icon} ${company.name}`;
        document.getElementById("hud-counter").textContent = `${Engine.state.currentScenarioIndex + 1}/${Engine.state.totalScenarios}`;

        const progress = Engine.getProgress();
        document.getElementById("xp-bar").style.width = `${progress * 100}%`;

        this.renderDimensionPills();

        const dim = GAME_DATA.dimensions.find(d => d.id === scenario.dimension);
        const dimBadge = document.getElementById("scenario-dim-badge");
        dimBadge.innerHTML = `${dim.icon} ${dim.name}`;
        dimBadge.style.setProperty("--dim-color", dim.color);

        document.getElementById("scenario-title").textContent = scenario.title;
        document.getElementById("scenario-desc").textContent = scenario.context;

        this._renderSceneIllustration(company, scenario);
        this._renderScenarioImage(scenario);

        const modeLabel = mode === 'employee' ? ' (vu par un collaborateur)' : '';
        if (mode === 'employee') {
            dimBadge.innerHTML = `${dim.icon} ${dim.name} <span style="opacity:0.6;font-size:0.7em">— perspective collaborateur</span>`;
        }

        const choicesEl = document.getElementById("choices-container");
        choicesEl.innerHTML = "";
        scenario.choices.forEach((choice, idx) => {
            const btn = document.createElement("button");
            btn.className = "choice-btn";
            btn.style.setProperty("--choice-delay", `${idx * 0.08 + 0.15}s`);
            const letter = String.fromCharCode(65 + idx);
            btn.innerHTML = `
                <span class="choice-letter">${letter}</span>
                <span class="choice-text">${choice.text}</span>
            `;
            btn.addEventListener("click", () => Game.submitAnswer(idx));
            choicesEl.appendChild(btn);
        });

        const card = document.getElementById("scenario-card");
        card.classList.remove("animate-in");
        void card.offsetWidth;
        card.classList.add("animate-in");
    },

    _renderSceneIllustration(company, scenario) {
        const container = document.getElementById("scene-illustration");
        const scenes = GAME_DATA.sceneIllustrations[company.illustration];
        const scene = scenes[Engine.state.currentScenarioIndex % scenes.length];

        const elements = scene.elements.map((el, i) => {
            const x = 10 + (i * 22) + Math.random() * 5;
            const y = 20 + Math.random() * 50;
            return this._getElementSVG(el, x, y, company.color, i);
        }).join("");

        container.innerHTML = `
            <svg viewBox="0 0 200 120" class="scene-scenario-svg">
                <defs>
                    <filter id="sceneGlow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>
                ${elements}
            </svg>
        `;
    },

    _getElementSVG(element, x, y, color, idx) {
        const els = {
            desk: `<rect x="${x}" y="${y}" width="25" height="15" rx="2" fill="${color}" opacity="0.15"/>`,
            screens: `<rect x="${x+2}" y="${y-8}" width="10" height="8" rx="1" fill="${color}" opacity="0.25"><animate attributeName="opacity" values="0.25;0.4;0.25" dur="3s" begin="${idx*0.5}s" repeatCount="indefinite"/></rect>`,
            headphones: `<circle cx="${x+12}" cy="${y-3}" r="4" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.2"/>`,
            coffee: `<circle cx="${x+20}" cy="${y-2}" r="3" fill="${color}" opacity="0.2"><animate attributeName="opacity" values="0.15;0.3;0.15" dur="2s" begin="${idx*0.3}s" repeatCount="indefinite"/></circle>`,
            table: `<rect x="${x}" y="${y}" width="35" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
            suits: `<circle cx="${x+5}" cy="${y-5}" r="4" fill="${color}" opacity="0.15"/><rect x="${x+2}" y="${y-1}" width="6" height="10" rx="1" fill="${color}" opacity="0.1"/>`,
            slides: `<rect x="${x+15}" y="${y-10}" width="15" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
            tension: `<path d="M ${x} ${y+5} Q ${x+10} ${y-5}, ${x+20} ${y+5}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.3"><animate attributeName="opacity" values="0.15;0.4;0.15" dur="1.5s" repeatCount="indefinite"/></path>`,
            marble_table: `<rect x="${x}" y="${y}" width="40" height="4" rx="1" fill="${color}" opacity="0.25"/><rect x="${x+5}" y="${y+4}" width="3" height="15" fill="${color}" opacity="0.15"/><rect x="${x+32}" y="${y+4}" width="3" height="15" fill="${color}" opacity="0.15"/>`,
            powerpoint: `<rect x="${x}" y="${y-5}" width="18" height="12" rx="1" fill="${color}" opacity="0.15"><animate attributeName="opacity" values="0.1;0.25;0.1" dur="3s" repeatCount="indefinite"/></rect>`,
            long_table: `<rect x="${x}" y="${y}" width="50" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
            phones: `<rect x="${x}" y="${y}" width="5" height="8" rx="1" fill="${color}" opacity="0.2"/>`,
            documents: `<rect x="${x}" y="${y}" width="10" height="14" rx="1" fill="${color}" opacity="0.12" transform="rotate(-5,${x+5},${y+7})"/>`,
            stamps: `<rect x="${x}" y="${y}" width="6" height="10" rx="1" fill="${color}" opacity="0.15"/>`,
            red_tape: `<path d="M ${x} ${y} L ${x+30} ${y} L ${x+30} ${y+15} L ${x} ${y+15} Z" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.2" stroke-dasharray="2,2"/>`,
            doors: `<rect x="${x}" y="${y}" width="12" height="20" rx="1" fill="${color}" opacity="0.15"/>`,
            cameras: `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.2"/><circle cx="${x}" cy="${y}" r="1.5" fill="${color}" opacity="0.3"><animate attributeName="opacity" values="0.2;0.5;0.2" dur="4s" repeatCount="indefinite"/></circle>`,
            silence: `<path d="M ${x} ${y+8} Q ${x+5} ${y}, ${x+10} ${y+8}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.15"/>`,
            laptop: `<rect x="${x}" y="${y}" width="18" height="12" rx="1" fill="${color}" opacity="0.2"/><rect x="${x-2}" y="${y+12}" width="22" height="2" rx="1" fill="${color}" opacity="0.1"/>`,
            cat: `<circle cx="${x+5}" cy="${y}" r="3" fill="${color}" opacity="0.15"/><path d="M ${x+2} ${y-3} L ${x+3} ${y-6} L ${x+5} ${y-3}" fill="${color}" opacity="0.15"/><path d="M ${x+5} ${y-3} L ${x+7} ${y-6} L ${x+8} ${y-3}" fill="${color}" opacity="0.15"/>`,
            badge: `<rect x="${x}" y="${y}" width="8" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
            new_faces: `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.15"/><circle cx="${x+10}" cy="${y}" r="3" fill="${color}" opacity="0.1"/>`,
            meeting_room: `<rect x="${x}" y="${y}" width="25" height="18" rx="2" fill="${color}" opacity="0.08"/>`,
            beanbag: `<ellipse cx="${x+8}" cy="${y+5}" rx="10" ry="6" fill="${color}" opacity="0.1"/>`,
            pingpong: `<rect x="${x}" y="${y}" width="25" height="2" rx="1" fill="${color}" opacity="0.15"/><circle cx="${x+20}" cy="${y-3}" r="2" fill="${color}" opacity="0.2"><animate attributeName="cy" values="${y-3};${y-5};${y-3}" dur="1s" repeatCount="indefinite"/></circle>`,
            whiteboard: `<rect x="${x}" y="${y}" width="30" height="18" rx="2" fill="${color}" opacity="0.1"/><rect x="${x+3}" y="${y+3}" width="10" height="2" fill="${color}" opacity="0.15"/><rect x="${x+3}" y="${y+7}" width="15" height="2" fill="${color}" opacity="0.1"/>`,
            postits: `<rect x="${x}" y="${y}" width="8" height="8" fill="${color}" opacity="0.2" transform="rotate(3,${x+4},${y+4})"/><rect x="${x+10}" y="${y+2}" width="8" height="8" fill="${color}" opacity="0.15" transform="rotate(-2,${x+14},${y+6})"/>`,
            energy_drinks: `<rect x="${x}" y="${y}" width="5" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
            chaos: `<path d="M ${x} ${y} L ${x+5} ${y-5} L ${x+10} ${y+3} L ${x+15} ${y-2}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.2"/>`,
            stage: `<rect x="${x}" y="${y}" width="35" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
            clapping: `<path d="M ${x} ${y} Q ${x+2} ${y-4}, ${x+5} ${y}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.2"><animate attributeName="opacity" values="0.1;0.3;0.1" dur="0.8s" repeatCount="indefinite"/></path>`,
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
            passion: `<path d="M ${x} ${y+3} Q ${x+5} ${y}, ${x+10} ${y+3} Q ${x+5} ${y+8}, ${x} ${y+3}" fill="${color}" opacity="0.2"><animate attributeName="opacity" values="0.15;0.3;0.15" dur="2s" repeatCount="indefinite"/></path>`,
            circle_chairs: `<circle cx="${x+10}" cy="${y+8}" r="10" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15" stroke-dasharray="3,3"/>`,
            handmade: `<path d="M ${x} ${y} Q ${x+5} ${y-5}, ${x+10} ${y}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/>`,
            warmth: `<circle cx="${x+5}" cy="${y}" r="6" fill="${color}" opacity="0.1"><animate attributeName="r" values="6;8;6" dur="3s" repeatCount="indefinite"/></circle>`,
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
    },

    renderDimensionPills() {
        const container = document.getElementById("dimension-pills");
        container.innerHTML = "";
        GAME_DATA.dimensions.forEach(dim => {
            const score = Engine.state.scores[dim.id];
            const pill = document.createElement("div");
            pill.className = "dim-pill";
            pill.innerHTML = `${dim.icon} ${score}`;
            pill.style.setProperty("--dim-color", dim.color);
            container.appendChild(pill);
        });
    },

    _timerDisplayInterval: null,

    startTimerDisplay() {
        this.stopTimerDisplay();
        const timerText = document.getElementById("timer-text");
        const timerRingFill = document.getElementById("timer-ring-fill");
        const timerContainer = document.getElementById("timer-container");
        const sandTop = document.getElementById("sand-top");
        const sandBottom = document.getElementById("sand-bottom");
        const sandStream = document.getElementById("sand-stream");
        const circumference = 2 * Math.PI * 36;

        timerContainer.classList.remove("urgent", "critical", "expired");
        timerContainer.classList.add("active");

        const updateDisplay = () => {
            const info = Engine.getTimerInfo();
            timerText.textContent = info.remaining;

            const offset = circumference * (1 - info.progress);
            timerRingFill.style.strokeDashoffset = offset;

            if (info.isCritical) {
                timerContainer.classList.add("critical");
                timerContainer.classList.remove("urgent");
            } else if (info.isUrgent) {
                timerContainer.classList.add("urgent");
                timerContainer.classList.remove("critical");
            } else {
                timerContainer.classList.remove("urgent", "critical");
            }

            const topHeight = Math.max(0, 36 * info.progress);
            sandTop.setAttribute("height", topHeight);
            sandTop.setAttribute("y", 10 + (36 - topHeight));

            const bottomHeight = Math.max(0, 32 * (1 - info.progress));
            sandBottom.setAttribute("height", bottomHeight);
            sandBottom.setAttribute("y", 112 - bottomHeight);

            if (info.progress > 0.02) {
                sandStream.setAttribute("opacity", "0.8");
            } else {
                sandStream.setAttribute("opacity", "0");
            }

            timerText.classList.toggle("tick", info.remaining % 2 === 0 && info.isUrgent);
        };

        updateDisplay();
        this._timerDisplayInterval = setInterval(updateDisplay, 200);
    },

    stopTimerDisplay() {
        if (this._timerDisplayInterval) {
            clearInterval(this._timerDisplayInterval);
            this._timerDisplayInterval = null;
        }
        const timerContainer = document.getElementById("timer-container");
        if (timerContainer) timerContainer.classList.remove("active");
    },

    async showTimeUpOverlay() {
        const timerContainer = document.getElementById("timer-container");
        timerContainer.classList.add("expired");

        const overlay = document.getElementById("choice-reaction");
        const iconEl = document.getElementById("reaction-icon");
        const labelEl = document.getElementById("reaction-label");
        const particlesEl = document.getElementById("reaction-particles");

        iconEl.textContent = "⏱️";
        iconEl.style.color = "#FF6B6B";
        labelEl.textContent = "Temps écoulé !";
        labelEl.style.color = "#FF6B6B";

        particlesEl.innerHTML = "";
        overlay.classList.add("active");
        overlay.style.setProperty("--reaction-color", "#FF6B6B");

        await this._delay(1500);
        overlay.classList.remove("active");
    },

    _renderScenarioImage(scenario) {
        const container = document.getElementById("scenario-image");
        const company = GAME_DATA.companies.find(c => c.id === Engine.state.selectedCompany);
        const dim = GAME_DATA.dimensions.find(d => d.id === scenario.dimension);
        const svg = this._generateSceneSVG(scenario, company, dim);
        container.innerHTML = svg;
        container.classList.add("visible");
    },

    _generateSceneSVG(scenario, company, dim) {
        const c = company.color;
        const dc = dim.color;
        const key = scenario.challengeKey || "";
        const scenes = {
            intercontrat: `<svg viewBox="0 0 480 200" class="scenario-img-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.3)" rx="12"/>
                <rect x="20" y="30" width="440" height="60" rx="6" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="30" y="40" width="80" height="40" rx="4" fill="${c}" opacity="0.1"/><rect x="35" y="45" width="30" height="20" rx="2" fill="${c}" opacity="0.2"/><rect x="70" y="45" width="30" height="20" rx="2" fill="${c}" opacity="0.15"/>
                <rect x="130" y="40" width="80" height="40" rx="4" fill="${c}" opacity="0.1"/><rect x="135" y="45" width="30" height="20" rx="2" fill="${c}" opacity="0.15"/><rect x="170" y="45" width="30" height="20" rx="2" fill="${c}" opacity="0.1"/>
                <rect x="230" y="40" width="80" height="40" rx="4" fill="none" stroke="${c}" stroke-width="0.8" stroke-dasharray="3,3" opacity="0.3"/>
                <text x="270" y="65" text-anchor="middle" fill="${c}" font-size="11" opacity="0.4" font-family="Inter">VIDE</text>
                <rect x="330" y="40" width="80" height="40" rx="4" fill="${c}" opacity="0.1"/><rect x="335" y="45" width="30" height="20" rx="2" fill="${c}" opacity="0.2"/>
                <circle cx="50" cy="60" r="8" fill="${c}" opacity="0.15"/><circle cx="150" cy="60" r="8" fill="${c}" opacity="0.12"/>
                <circle cx="270" cy="60" r="8" fill="none" stroke="${c}" stroke-width="0.5" stroke-dasharray="2,2" opacity="0.2"/>
                <circle cx="350" cy="60" r="8" fill="${c}" opacity="0.15"/>
                <rect x="20" y="110" width="440" height="70" rx="6" fill="rgba(255,255,255,0.02)"/>
                <rect x="40" y="125" width="100" height="6" rx="3" fill="${c}" opacity="0.1"/>
                <rect x="40" y="137" width="70" height="6" rx="3" fill="${c}" opacity="0.07"/>
                <rect x="40" y="149" width="85" height="6" rx="3" fill="${c}" opacity="0.05"/>
                <rect x="200" y="120" width="80" height="50" rx="4" fill="${c}" opacity="0.06"/>
                <rect x="210" y="130" width="25" height="4" rx="1" fill="${dc}" opacity="0.25"/><rect x="240" y="130" width="25" height="4" rx="1" fill="${dc}" opacity="0.15"/>
                <rect x="210" y="138" width="60" height="4" rx="1" fill="${dc}" opacity="0.1"/>
                <rect x="210" y="146" width="40" height="4" rx="1" fill="${dc}" opacity="0.08"/>
                <circle cx="370" cy="145" r="20" fill="${c}" opacity="0.04"/>
                <text x="370" y="150" text-anchor="middle" fill="${c}" font-size="14" opacity="0.3">?</text>
                <line x1="270" y1="95" x2="270" y2="115" stroke="${c}" stroke-width="0.5" opacity="0.15" stroke-dasharray="2,3"/>
            </svg>`,
            client_exigeant: `<svg viewBox="0 0 480 200" class="scenario-img-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.3)" rx="12"/>
                <rect x="20" y="20" width="200" height="160" rx="8" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="30" y="30" width="180" height="100" rx="4" fill="${c}" opacity="0.08"/>
                <rect x="40" y="40" width="60" height="6" rx="1" fill="${c}" opacity="0.2"/>
                <rect x="40" y="52" width="40" height="4" rx="1" fill="${c}" opacity="0.12"/>
                <rect x="40" y="62" width="50" height="4" rx="1" fill="${c}" opacity="0.08"/>
                <rect x="120" y="40" width="80" height="50" rx="2" fill="${c}" opacity="0.1"/>
                <rect x="125" y="45" width="30" height="4" rx="1" fill="${dc}" opacity="0.3"/>
                <rect x="160" y="45" width="30" height="4" rx="1" fill="${dc}" opacity="0.2"/>
                <rect x="125" y="55" width="70" height="4" rx="1" fill="${dc}" opacity="0.15"/>
                <circle cx="60" cy="150" r="12" fill="${c}" opacity="0.12"/>
                <circle cx="100" cy="150" r="12" fill="${c}" opacity="0.1"/>
                <circle cx="140" cy="150" r="12" fill="${c}" opacity="0.08"/>
                <rect x="240" y="20" width="220" height="160" rx="8" fill="rgba(255,255,255,0.03)" stroke="${dc}" stroke-width="0.5"/>
                <rect x="260" y="35" width="180" height="100" rx="4" fill="${dc}" opacity="0.06"/>
                <rect x="270" y="45" width="80" height="6" rx="1" fill="${dc}" opacity="0.2"/>
                <rect x="360" y="45" width="60" height="6" rx="1" fill="${dc}" opacity="0.15"/>
                <rect x="270" y="55" width="50" height="4" rx="1" fill="${dc}" opacity="0.1"/>
                <rect x="270" y="63" width="70" height="4" rx="1" fill="${dc}" opacity="0.07"/>
                <rect x="270" y="90" width="160" height="30" rx="3" fill="${dc}" opacity="0.08"/>
                <rect x="280" y="98" width="60" height="5" rx="1" fill="${dc}" opacity="0.2"/>
                <rect x="350" y="98" width="40" height="5" rx="1" fill="${dc}" opacity="0.15"/>
                <circle cx="300" cy="150" r="12" fill="${dc}" opacity="0.15"/>
                <circle cx="340" cy="150" r="12" fill="${dc}" opacity="0.1"/>
                <path d="M 230 100 L 240 100" stroke="${c}" stroke-width="1" opacity="0.3" marker-end="url(#arrowhead)"/>
                <path d="M 230 130 Q 245 120, 240 130" stroke="${c}" fill="none" stroke-width="0.8" opacity="0.2"/>
            </svg>`,
            compliance: `<svg viewBox="0 0 480 200" class="scenario-img-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.3)" rx="12"/>
                <rect x="30" y="20" width="120" height="160" rx="6" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="40" y="30" width="100" height="8" rx="2" fill="${c}" opacity="0.15"/>
                <rect x="40" y="45" width="100" height="3" rx="1" fill="${c}" opacity="0.08"/>
                <rect x="40" y="52" width="80" height="3" rx="1" fill="${c}" opacity="0.06"/>
                <rect x="40" y="59" width="90" height="3" rx="1" fill="${c}" opacity="0.05"/>
                <rect x="40" y="70" width="100" height="3" rx="1" fill="${c}" opacity="0.08"/>
                <rect x="40" y="77" width="70" height="3" rx="1" fill="${c}" opacity="0.06"/>
                <rect x="40" y="84" width="85" height="3" rx="1" fill="${c}" opacity="0.05"/>
                <rect x="45" y="100" width="20" height="20" rx="2" fill="none" stroke="${c}" stroke-width="0.5" opacity="0.2"/>
                <rect x="70" y="100" width="20" height="20" rx="2" fill="none" stroke="${c}" stroke-width="0.5" opacity="0.15"/>
                <rect x="95" y="100" width="20" height="20" rx="2" fill="none" stroke="${c}" stroke-width="0.5" opacity="0.1"/>
                <rect x="45" y="130" width="70" height="30" rx="3" fill="${dc}" opacity="0.08"/>
                <text x="80" y="149" text-anchor="middle" fill="${dc}" font-size="8" opacity="0.3">BLOCKED</text>
                <rect x="170" y="40" width="140" height="120" rx="6" fill="rgba(255,255,255,0.02)" stroke="${c}" stroke-width="0.3"/>
                <rect x="180" y="50" width="120" height="80" rx="3" fill="${c}" opacity="0.05"/>
                <line x1="180" y1="70" x2="300" y2="70" stroke="${c}" stroke-width="0.3" opacity="0.1"/>
                <line x1="180" y1="90" x2="300" y2="90" stroke="${c}" stroke-width="0.3" opacity="0.1"/>
                <line x1="180" y1="110" x2="300" y2="110" stroke="${c}" stroke-width="0.3" opacity="0.1"/>
                <line x1="220" y1="50" x2="220" y2="130" stroke="${c}" stroke-width="0.3" opacity="0.1"/>
                <line x1="260" y1="50" x2="260" y2="130" stroke="${c}" stroke-width="0.3" opacity="0.1"/>
                <rect x="330" y="20" width="120" height="160" rx="6" fill="rgba(255,255,255,0.03)" stroke="${dc}" stroke-width="0.5"/>
                <circle cx="390" cy="50" r="15" fill="${dc}" opacity="0.1"/>
                <text x="390" y="54" text-anchor="middle" fill="${dc}" font-size="10" opacity="0.3">&#x2713;</text>
                <rect x="345" y="75" width="90" height="4" rx="1" fill="${dc}" opacity="0.15"/>
                <rect x="345" y="85" width="60" height="4" rx="1" fill="${dc}" opacity="0.1"/>
                <rect x="345" y="95" width="80" height="4" rx="1" fill="${dc}" opacity="0.08"/>
                <rect x="345" y="120" width="90" height="40" rx="3" fill="${dc}" opacity="0.06"/>
                <rect x="355" y="130" width="50" height="4" rx="1" fill="${dc}" opacity="0.12"/>
                <rect x="355" y="140" width="70" height="4" rx="1" fill="${dc}" opacity="0.08"/>
            </svg>`,
            burnout: `<svg viewBox="0 0 480 200" class="scenario-img-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.3)" rx="12"/>
                <rect x="30" y="30" width="420" height="60" rx="6" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="40" y="40" width="60" height="40" rx="3" fill="${c}" opacity="0.1"/>
                <circle cx="70" cy="55" r="8" fill="${c}" opacity="0.15"/>
                <rect x="45" y="67" width="50" height="4" rx="1" fill="${c}" opacity="0.2"/>
                <rect x="45" y="74" width="30" height="3" rx="1" fill="${c}" opacity="0.12"/>
                <rect x="120" y="40" width="60" height="40" rx="3" fill="${c}" opacity="0.1"/>
                <circle cx="150" cy="55" r="8" fill="${c}" opacity="0.12"/>
                <rect x="125" y="67" width="50" height="4" rx="1" fill="${c}" opacity="0.15"/>
                <rect x="200" y="40" width="60" height="40" rx="3" fill="none" stroke="${c}" stroke-width="0.5" stroke-dasharray="3,3" opacity="0.2"/>
                <circle cx="230" cy="55" r="8" fill="none" stroke="${dc}" stroke-width="0.5" opacity="0.4"/>
                <line x1="226" y1="51" x2="234" y2="59" stroke="${dc}" stroke-width="1" opacity="0.4"/>
                <line x1="234" y1="51" x2="226" y2="59" stroke="${dc}" stroke-width="1" opacity="0.4"/>
                <rect x="280" y="40" width="60" height="40" rx="3" fill="${c}" opacity="0.1"/>
                <circle cx="310" cy="55" r="8" fill="${c}" opacity="0.15"/>
                <rect x="285" y="67" width="50" height="4" rx="1" fill="${c}" opacity="0.18"/>
                <rect x="360" y="40" width="80" height="40" rx="3" fill="${c}" opacity="0.08"/>
                <circle cx="400" cy="55" r="8" fill="${c}" opacity="0.1"/>
                <rect x="365" y="67" width="70" height="4" rx="1" fill="${c}" opacity="0.12"/>
                <rect x="30" y="110" width="420" height="70" rx="6" fill="rgba(255,255,255,0.02)"/>
                <rect x="50" y="120" width="100" height="5" rx="2" fill="${c}" opacity="0.12"/>
                <rect x="50" y="130" width="80" height="5" rx="2" fill="${c}" opacity="0.08"/>
                <circle cx="300" cy="145" r="25" fill="${dc}" opacity="0.06"/>
                <circle cx="300" cy="145" r="15" fill="${dc}" opacity="0.1"/>
                <text x="300" y="149" text-anchor="middle" fill="${dc}" font-size="10" opacity="0.4">SOS</text>
                <rect x="370" y="125" width="60" height="40" rx="3" fill="${dc}" opacity="0.05"/>
                <rect x="378" y="133" width="44" height="4" rx="1" fill="${dc}" opacity="0.12"/>
                <rect x="378" y="141" width="30" height="4" rx="1" fill="${dc}" opacity="0.08"/>
                <rect x="378" y="149" width="38" height="4" rx="1" fill="${dc}" opacity="0.06"/>
            </svg>`,
            default: `<svg viewBox="0 0 480 200" class="scenario-img-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.3)" rx="12"/>
                <rect x="30" y="20" width="200" height="160" rx="8" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="40" y="30" width="180" height="8" rx="2" fill="${c}" opacity="0.15"/>
                <rect x="40" y="45" width="120" height="4" rx="1" fill="${c}" opacity="0.08"/>
                <rect x="40" y="55" width="150" height="4" rx="1" fill="${c}" opacity="0.06"/>
                <rect x="40" y="65" width="100" height="4" rx="1" fill="${c}" opacity="0.05"/>
                <rect x="50" y="85" width="160" height="70" rx="4" fill="${c}" opacity="0.04"/>
                <rect x="60" y="95" width="60" height="4" rx="1" fill="${dc}" opacity="0.15"/>
                <rect x="60" y="105" width="80" height="4" rx="1" fill="${dc}" opacity="0.1"/>
                <rect x="60" y="115" width="50" height="4" rx="1" fill="${dc}" opacity="0.08"/>
                <rect x="60" y="125" width="70" height="4" rx="1" fill="${dc}" opacity="0.06"/>
                <rect x="250" y="20" width="200" height="160" rx="8" fill="rgba(255,255,255,0.03)" stroke="${dc}" stroke-width="0.5"/>
                <rect x="260" y="30" width="180" height="8" rx="2" fill="${dc}" opacity="0.12"/>
                <circle cx="300" cy="80" r="15" fill="${dc}" opacity="0.08"/>
                <circle cx="350" cy="80" r="15" fill="${dc}" opacity="0.06"/>
                <circle cx="400" cy="80" r="15" fill="${dc}" opacity="0.04"/>
                <rect x="270" y="110" width="160" height="50" rx="4" fill="${dc}" opacity="0.05"/>
                <rect x="280" y="120" width="80" height="4" rx="1" fill="${dc}" opacity="0.12"/>
                <rect x="280" y="130" width="100" height="4" rx="1" fill="${dc}" opacity="0.08"/>
                <rect x="280" y="140" width="60" height="4" rx="1" fill="${dc}" opacity="0.06"/>
            </svg>`
        };

        return scenes[key] || scenes.default;
    },

    async showChoiceReaction(reactionType, scoresGained) {
        const reaction = GAME_DATA.reactionTypes[reactionType];
        const overlay = document.getElementById("choice-reaction");
        const iconEl = document.getElementById("reaction-icon");
        const labelEl = document.getElementById("reaction-label");
        const particlesEl = document.getElementById("reaction-particles");

        iconEl.textContent = reaction.icon;
        iconEl.style.color = reaction.color;
        labelEl.textContent = reaction.label;
        labelEl.style.color = reaction.color;

        particlesEl.innerHTML = "";
        const particleCount = reactionType === "positive" ? 24 : reactionType === "good" ? 16 : 8;
        for (let i = 0; i < particleCount; i++) {
            const p = document.createElement("div");
            p.className = "reaction-particle";
            const angle = (Math.PI * 2 * i) / particleCount;
            const distance = 60 + Math.random() * 80;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;
            p.style.setProperty("--tx", `${tx}px`);
            p.style.setProperty("--ty", `${ty}px`);
            p.style.setProperty("--delay", `${Math.random() * 0.2}s`);
            p.style.backgroundColor = reaction.color;
            particlesEl.appendChild(p);
        }

        overlay.classList.add("active");
        overlay.style.setProperty("--reaction-color", reaction.color);

        await this._delay(1200);
        overlay.classList.remove("active");
    },

    async showTransition(dimension, scoresGained, reactionType) {
        const dim = GAME_DATA.dimensions.find(d => d.id === dimension);

        const gainTexts = Object.entries(scoresGained)
            .filter(([, v]) => v > 0)
            .map(([k, v]) => {
                const d = GAME_DATA.dimensions.find(dd => dd.id === k);
                return `<span class="score-gain" style="color:${d.color}">${d.icon} +${v}</span>`;
            }).join(" ");

        document.getElementById("transition-icon").textContent = dim.icon;
        document.getElementById("transition-scores").innerHTML = gainTexts;
        document.getElementById("transition-dimension").textContent = dim.name;
        document.getElementById("transition-dimension").style.color = dim.color;

        const transition = document.getElementById("scenario-transition");
        transition.classList.add("active");

        await this._delay(1400);
        transition.classList.remove("active");
    },

    async playAnalysis() {
        this.showScreen("analysis");
        const logs = document.getElementById("analysis-logs");
        logs.innerHTML = "";

        const orb = document.getElementById("ai-orb");
        orb.classList.add("active");

        for (let i = 0; i < GAME_DATA.analysisSteps.length; i++) {
            const step = GAME_DATA.analysisSteps[i];
            document.getElementById("analysis-step").textContent = step.text;

            const logLine = document.createElement("div");
            logLine.className = "log-line";
            logLine.innerHTML = `<span class="log-prompt">&gt;</span> ${step.text}`;
            logs.appendChild(logLine);

            await this._delay(step.delay);
            logLine.classList.add("complete");
            logs.scrollTop = logs.scrollHeight;
        }

        orb.classList.remove("active");
        await this._delay(500);
        Game.showResults();
    },

    renderResults(diagnosis, session, history, trend) {
        const container = document.getElementById("results-container");

        const dimensionsHTML = GAME_DATA.dimensions.map(dim => {
            const d = diagnosis.profileDiagnoses[dim.id];
            const pct = d.percentage;
            const levelClass = d.level === "high" ? "level-high" : d.level === "medium" ? "level-med" : "level-low";
            return `
                <div class="result-dimension ${levelClass}">
                    <div class="dim-header">
                        <span class="dim-icon">${dim.icon}</span>
                        <span class="dim-name">${dim.name}</span>
                        <span class="dim-pct">${pct}%</span>
                    </div>
                    <div class="dim-bar-track">
                        <div class="dim-bar-fill" style="--target-width: ${pct}%; --fill-color: ${dim.color}"></div>
                    </div>
                    <div class="dim-level-title">${d.title}</div>
                    <p class="dim-desc">${d.description}</p>
                    <div class="dim-actions">
                        ${d.actions.map(a => `<div class="action-item"><span class="action-bullet">&#9654;</span> ${a}</div>`).join("")}
                    </div>
                </div>
            `;
        }).join("");

        const priorityHTML = diagnosis.priorityActions.map(a => {
            const priorityClass = a.priority === "haute" ? "priority-high" : "priority-med";
            return `
                <div class="priority-action ${priorityClass}">
                    <div class="priority-badge">${a.priority === "haute" ? "URGENT" : "IMPORTANT"}</div>
                    <div class="priority-dim">${a.dimensionIcon} ${a.dimensionName}</div>
                    <div class="priority-text">${a.action}</div>
                </div>
            `;
        }).join("");

        const trendHTML = trend ? `
            <div class="results-trend trend-${trend.direction}">
                <span class="trend-icon">${trend.direction === 'up' ? '📈' : trend.direction === 'down' ? '📉' : '➡️'}</span>
                <div>
                    <div class="trend-label">Tendance (${trend.sessions} dernières sessions)</div>
                    <div class="trend-value">${trend.direction === 'up' ? '+' : ''}${trend.delta} pts — moyenne ${trend.average}/100</div>
                </div>
            </div>
        ` : '';

        const debrief = GAME_DATA.debriefNotes;
        const debriefHTML = `
            <div class="results-debrief">
                <h4 class="debrief-title">📋 ${debrief.intro}</h4>
                <ul class="debrief-list">
                    ${debrief.points.map(p => `<li>${p}</li>`).join('')}
                </ul>
                <p class="debrief-disclaimer">${debrief.disclaimer}</p>
            </div>
        `;

        const historyHTML = history && history.length > 1 ? `
            <h3 class="section-title">Historique des sessions</h3>
            <div class="results-history">
                ${history.slice(-5).reverse().map(s => `
                    <div class="history-row">
                        <span class="history-date">${new Date(s.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                        <span class="history-company">${s.companyIcon}</span>
                        <span class="history-score ${s.overallType}">${s.overallScore}/100</span>
                        <span class="history-title">${s.overallTitle}</span>
                    </div>
                `).join('')}
            </div>
        ` : '';

        container.innerHTML = `
            <div class="results-header">
                <div class="results-mode-badge">${Engine.state.gameMode === 'employee' ? '👥 Mode Collaborateur' : '👔 Mode Manager'}</div>
                <div class="results-badge">${diagnosis.overallTitle}</div>
                <div class="results-score-ring">
                    <svg viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/>
                        <circle cx="60" cy="60" r="52" fill="none" stroke="url(#scoreGrad)" stroke-width="8"
                            stroke-dasharray="${2 * Math.PI * 52 * diagnosis.overallScore / 100} ${2 * Math.PI * 52}"
                            stroke-linecap="round" transform="rotate(-90 60 60)"/>
                        <text x="60" y="56" text-anchor="middle" dominant-baseline="central" fill="white" font-size="28" font-weight="800">${diagnosis.overallScore}</text>
                        <text x="60" y="76" text-anchor="middle" fill="rgba(255,255,255,0.4)" font-size="9" font-weight="600">/ 100</text>
                        <defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style="stop-color:#6C63FF"/>
                            <stop offset="100%" style="stop-color:#00D9FF"/>
                        </linearGradient></defs>
                    </svg>
                </div>
                <p class="results-company">${diagnosis.companyIcon} ${diagnosis.companyName}${diagnosis.epreuveName ? ` — ${diagnosis.epreuveIcon} ${diagnosis.epreuveName}` : ''}</p>
                <p class="results-desc">${diagnosis.overallDescription}</p>
                ${trendHTML}
            </div>

            <div class="results-strengths">
                <div class="strength-card">
                    <span class="strength-icon">${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dimension).icon}</span>
                    <div>
                        <div class="strength-label">Point fort</div>
                        <div class="strength-name">${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dimension).name} (${diagnosis.strongest.percentage}%)</div>
                    </div>
                </div>
                <div class="weakness-card">
                    <span class="weakness-icon">${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dimension).icon}</span>
                    <div>
                        <div class="weakness-label">A renforcer</div>
                        <div class="weakness-name">${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dimension).name} (${diagnosis.weakest.percentage}%)</div>
                    </div>
                </div>
            </div>

            <div class="results-timer-stats">
                <div class="timer-stat">
                    <span class="timer-stat-icon">⏱️</span>
                    <div>
                        <div class="timer-stat-value">${diagnosis.avgTimeTaken}s</div>
                        <div class="timer-stat-label">Temps moyen / scénario</div>
                    </div>
                </div>
                <div class="timer-stat">
                    <span class="timer-stat-icon">⚡</span>
                    <div>
                        <div class="timer-stat-value">${diagnosis.fastAnswerCount}</div>
                        <div class="timer-stat-label">Réponses rapides (&le;10s)</div>
                    </div>
                </div>
                <div class="timer-stat">
                    <span class="timer-stat-icon">⏰</span>
                    <div>
                        <div class="timer-stat-value">${diagnosis.timedOutCount}</div>
                        <div class="timer-stat-label">Temps écoulé</div>
                    </div>
                </div>
            </div>

            <div class="results-radar-container">
                <svg class="radar-chart" viewBox="0 0 300 300" id="radar-chart"></svg>
            </div>

            <h3 class="section-title">Détail par dimension</h3>
            <div class="results-dimensions">${dimensionsHTML}</div>

            <h3 class="section-title">Plan d'action prioritaire</h3>
            <div class="results-priority">${priorityHTML}</div>

            ${historyHTML}

            ${debriefHTML}

            <div class="results-footer">
                <div class="results-footer-actions">
                    <button class="btn-primary" onclick="Game.restart()">
                        <span>Refaire le diagnostic</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
                    </button>
                    <button class="btn-secondary" onclick="Game.exportPDF()">
                        <span>📥 Exporter PDF</span>
                    </button>
                </div>
            </div>
        `;

        this.showScreen("results");

        requestAnimationFrame(() => {
            document.querySelectorAll(".dim-bar-fill").forEach(bar => {
                bar.style.width = bar.style.getPropertyValue("--target-width");
            });
            this._renderRadarChart(diagnosis);
        });
    },

    _renderRadarChart(diagnosis) {
        const svg = document.getElementById("radar-chart");
        if (!svg) return;

        const dims = GAME_DATA.dimensions;
        const n = dims.length;
        const cx = 150, cy = 140, r = 100;
        const levels = 5;

        let html = "";

        for (let l = 1; l <= levels; l++) {
            const lr = (r / levels) * l;
            let points = "";
            for (let i = 0; i < n; i++) {
                const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
                const x = cx + Math.cos(angle) * lr;
                const y = cy + Math.sin(angle) * lr;
                points += `${x},${y} `;
            }
            html += `<polygon points="${points.trim()}" fill="rgba(108,99,255,${0.02 * l})" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>`;
        }

        for (let i = 0; i < n; i++) {
            const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;
            html += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>`;

            const labelX = cx + Math.cos(angle) * (r + 25);
            const labelY = cy + Math.sin(angle) * (r + 25);
            html += `<text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="central" fill="${dims[i].color}" font-size="11" font-weight="600">${dims[i].icon} ${dims[i].name}</text>`;
        }

        let dataPoints = "";
        for (let i = 0; i < n; i++) {
            const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
            const pct = diagnosis.percentages[dims[i].id] / 100;
            const x = cx + Math.cos(angle) * r * pct;
            const y = cy + Math.sin(angle) * r * pct;
            dataPoints += `${x},${y} `;
            html += `<circle cx="${x}" cy="${y}" r="4" fill="${dims[i].color}" opacity="0.8"><animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/></circle>`;
        }

        html += `<polygon points="${dataPoints.trim()}" fill="rgba(108,99,255,0.15)" stroke="url(#scoreGrad)" stroke-width="2"/>`;

        svg.innerHTML = html;
    },

    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    renderModeSelector() {
        const welcomeContainer = document.querySelector('.welcome-container');
        if (!welcomeContainer) return;
        let modeSection = welcomeContainer.querySelector('.mode-selector');
        if (modeSection) modeSection.remove();

        modeSection = document.createElement('div');
        modeSection.className = 'mode-selector';
        modeSection.innerHTML = `
            <p class="mode-label">Choisissez votre perspective :</p>
            <div class="mode-buttons">
                <button class="mode-btn mode-manager" onclick="Game.start('manager')">
                    <span class="mode-icon">👔</span>
                    <span class="mode-text">
                        <strong>Je suis Manager</strong>
                        <small>Diagnostic de mes pratiques managériales</small>
                    </span>
                </button>
                <button class="mode-btn mode-employee" onclick="Game.start('employee')">
                    <span class="mode-icon">👥</span>
                    <span class="mode-text">
                        <strong>Je suis Managé(e)</strong>
                        <small>Évaluez votre manager depuis votre perspective</small>
                    </span>
                </button>
            </div>
        `;
        const startBtn = welcomeContainer.querySelector('.btn-primary');
        if (startBtn) startBtn.style.display = 'none';
        welcomeContainer.appendChild(modeSection);
    },

    renderHistoryPanel() {
        const welcomeContainer = document.querySelector('.welcome-container');
        if (!welcomeContainer) return;
        let historyPanel = welcomeContainer.querySelector('.history-panel');
        if (historyPanel) historyPanel.remove();

        const history = Engine.getHistory();
        if (history.length === 0) return;

        const trend = Engine.getProgressTrend();
        historyPanel = document.createElement('div');
        historyPanel.className = 'history-panel';
        historyPanel.innerHTML = `
            <div class="history-panel-header">
                <span class="history-panel-title">📋 Sessions précédentes (${history.length})</span>
                <button class="history-clear-btn" onclick="Game.clearHistory()" title="Effacer l'historique">🗑️</button>
            </div>
            <div class="history-panel-list">
                ${history.slice(-4).reverse().map(s => `
                    <div class="history-panel-row">
                        <span class="hpr-date">${new Date(s.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                        <span class="hpr-icon">${s.companyIcon}</span>
                        <span class="hpr-score">${s.overallScore}/100</span>
                        <span class="hpr-mode">${s.epreuveIcon ? s.epreuveIcon : ''} ${s.mode === 'employee' ? '👥' : '👔'}</span>
                    </div>
                `).join('')}
            </div>
            ${trend ? `<div class="history-panel-trend trend-${trend.direction}">
                ${trend.direction === 'up' ? '📈' : trend.direction === 'down' ? '📉' : '➡️'} ${trend.direction === 'up' ? '+' : ''}${trend.delta} pts sur ${trend.sessions} sessions
            </div>` : ''}
        `;
        welcomeContainer.appendChild(historyPanel);
    },

    triggerPDFExport() {
        const resultsContainer = document.getElementById('results-container');
        if (!resultsContainer) return;

        // Use window.print() as a reliable cross-browser PDF export
        const printStyles = document.createElement('style');
        printStyles.id = 'print-export-styles';
        printStyles.textContent = `
            @media print {
                body { background: white !important; color: #1a1a1a !important; overflow: visible !important; }
                #app { overflow: visible !important; position: static !important; }
                #particles-canvas, .ambient-layer, .choice-reaction,
                .results-footer, .btn-primary, .btn-secondary,
                .results-mode-badge { display: none !important; }
                .screen { position: static !important; opacity: 1 !important; visibility: visible !important;
                    transform: none !important; overflow: visible !important; height: auto !important;
                    padding: 20px !important; }
                .results-container { max-width: 100% !important; }
                .result-dimension, .priority-action, .strength-card, .weakness-card,
                .timer-stat, .results-debrief, .results-history, .history-row {
                    background: white !important; border-color: #ddd !important;
                    color: #1a1a1a !important; break-inside: avoid !important; }
                .dim-name, .dim-pct, .dim-level-title, .priority-text, .action-item,
                .strength-name, .weakness-name, .results-desc, .dim-desc, .debrief-title,
                .debrief-list, .debrief-disclaimer, .trend-value, .history-title {
                    color: #1a1a1a !important; }
                .text-secondary, .dim-desc, .priority-text, .action-item, .debrief-list,
                .debrief-disclaimer { color: #555 !important; }
                .section-title { color: #1a1a1a !important; }
                .section-title::before { background: #6C63FF !important; }
                .results-badge { background: #6C63FF !important; color: white !important; -webkit-text-fill-color: white !important; }
                .results-score-ring svg text { fill: #1a1a1a !important; }
                .results-header, .results-strengths, .results-timer-stats,
                .results-radar-container, .results-dimensions, .results-priority,
                .results-debrief, .results-history { page-break-inside: avoid; }
            }
        `;
        document.head.appendChild(printStyles);

        window.print();

        setTimeout(() => {
            const el = document.getElementById('print-export-styles');
            if (el) el.remove();
        }, 1000);
    }
};
