const UI = {
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(`screen-${screenId}`);
        if (target) target.classList.add('active');
    },

    // ============ WELCOME ============
    renderWelcome() {
        const el = document.getElementById('welcome-content');
        if (!el) return;
        el.innerHTML = `
            <div class="welcome-inner">
                <div class="welcome-logo">
                    <svg viewBox="0 0 120 120" class="quest-logo">
                        <defs>
                            <linearGradient id="questGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#FFD93D"/>
                                <stop offset="100%" style="stop-color:#FF9F43"/>
                            </linearGradient>
                        </defs>
                        <polygon points="60,8 110,35 110,85 60,112 10,85 10,35" fill="none" stroke="url(#questGrad)" stroke-width="2"/>
                        <polygon points="60,20 100,42 100,78 60,100 20,78 20,42" fill="rgba(255,217,61,0.05)" stroke="url(#questGrad)" stroke-width="0.5" opacity="0.4"/>
                        <text x="60" y="55" text-anchor="middle" fill="url(#questGrad)" font-size="14" font-weight="800" font-family="Inter">CORP</text>
                        <text x="60" y="72" text-anchor="middle" fill="rgba(255,217,61,0.6)" font-size="8" font-weight="600" letter-spacing="3" font-family="Inter">QUEST</text>
                    </svg>
                </div>
                <h1 class="quest-title">Corporate Quest</h1>
                <p class="quest-subtitle">${GAME_DATA.world.tagline}</p>
                <div class="quest-backstory">${GAME_DATA.world.backstory}</div>
                <div class="quest-character">
                    <span class="char-icon">🧑‍💼</span>
                    <span class="char-role">${GAME_DATA.world.character}</span>
                </div>
                <button class="btn-quest pulse" onclick="Game.startAdventure()">
                    <span>Entrer chez Nexus Corp</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
            </div>
        `;
    },

    // ============ HUB ============
    renderHub() {
        const grid = document.getElementById('hub-dungeons');
        if (!grid) return;
        grid.innerHTML = '';

        GAME_DATA.dungeons.forEach((dungeon, idx) => {
            const isCompleted = Engine.state.completedDungeons.includes(dungeon.id);
            const isUnlocked = Engine.state.unlockedDungeons.includes(dungeon.id);

            const card = document.createElement('div');
            card.className = `dungeon-card ${isCompleted ? 'completed' : ''} ${!isUnlocked ? 'locked' : ''}`;
            card.style.setProperty('--dungeon-color', dungeon.color);
            card.style.animationDelay = `${idx * 0.1}s`;

            card.innerHTML = `
                <div class="dungeon-door">
                    <div class="door-frame">
                        <div class="door-inner">
                            <div class="door-icon">${dungeon.icon}</div>
                            ${isCompleted ? '<div class="door-complete">✓</div>' : ''}
                            ${!isUnlocked ? '<div class="door-lock">🔒</div>' : ''}
                        </div>
                    </div>
                    <div class="door-glow"></div>
                </div>
                <h3 class="dungeon-name">${dungeon.name}</h3>
                <p class="dungeon-desc">${dungeon.description}</p>
                <div class="dungeon-meta">
                    <span class="dungeon-difficulty">${dungeon.difficulty}</span>
                    <span class="dungeon-rooms">${dungeon.roomsCount} salles</span>
                </div>
            `;

            if (isUnlocked && !isCompleted) {
                card.addEventListener('click', () => Game.enterDungeon(dungeon.id));
                card.classList.add('enterable');
            }

            grid.appendChild(card);
        });

        // Render sidebar stats
        this._renderHubStats();
    },

    _renderHubStats() {
        const sidebar = document.getElementById('hub-sidebar');
        if (!sidebar) return;

        const inventory = Engine.state.inventory.map(id => GAME_DATA.items.find(i => i.id === id)).filter(Boolean);
        const completion = Engine.getCompletionPercent();

        sidebar.innerHTML = `
            <div class="hub-stats">
                <div class="stat-header">
                    <span class="stat-title">📋 Journal du Manager</span>
                </div>
                <div class="stat-progress">
                    <div class="stat-label">Progression</div>
                    <div class="stat-bar-track">
                        <div class="stat-bar-fill" style="width:${completion}%"></div>
                    </div>
                    <div class="stat-value">${Engine.state.completedDungeons.length}/${GAME_DATA.dungeons.length} donjons</div>
                </div>
                <div class="stat-scores">
                    ${GAME_DATA.dimensions.map(d => `
                        <div class="stat-dim">
                            <span class="stat-dim-icon">${d.icon}</span>
                            <span class="stat-dim-name">${d.name}</span>
                            <span class="stat-dim-score">${Engine.state.scores[d.id]}</span>
                        </div>
                    `).join('')}
                </div>
                ${inventory.length > 0 ? `
                    <div class="stat-inventory">
                        <div class="stat-label">🎒 Inventaire</div>
                        <div class="inventory-items">
                            ${inventory.map(item => `
                                <div class="inv-item" title="${item.name}: ${item.desc}">
                                    <span class="inv-icon">${item.icon}</span>
                                    <span class="inv-name">${item.name}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    },

    // ============ DUNGEON ROOMS ============
    renderRoom(room) {
        const container = document.getElementById('room-content');
        if (!container) return;

        const dungeon = Engine.getCurrentDungeon();
        const roomIdx = Engine.state.currentRoomIndex;
        const totalRooms = GAME_DATA.rooms[dungeon?.id]?.length || 1;

        document.getElementById('room-header').innerHTML = `
            <div class="room-location">${room.location}</div>
            <div class="room-progress">${room.isBoss ? '⚔️ BOSS' : `Salle ${roomIdx + 1}/${totalRooms}`}</div>
        `;

        // Narrative phase
        const sceneSvg = this._getSceneSVG(room.scene, dungeon?.color || '#FFD93D');

        container.innerHTML = `
            <div class="room-narrative">
                <div class="room-scene">${sceneSvg}</div>
                <div class="room-text">${room.narrative}</div>
                <button class="btn-room-enter" onclick="Game.advanceDialogue()">
                    <span>${room.isBoss ? 'Affronter' : 'Entrer'}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
            </div>
        `;

        container.classList.remove('animate-in');
        void container.offsetWidth;
        container.classList.add('animate-in');
    },

    renderDialogue(room, line) {
        const container = document.getElementById('room-content');
        if (!container) return;

        const lineIdx = Engine.state.dialogueLineIndex;
        const totalLines = room.npc.lines.length;
        const isLast = lineIdx >= totalLines - 1;

        container.innerHTML = `
            <div class="room-dialogue">
                <div class="npc-bubble-container">
                    <div class="npc-avatar" style="--npc-color: ${room.npc.color}">
                        <span class="npc-emoji">${room.npc.avatar}</span>
                    </div>
                    <div class="npc-info">
                        <div class="npc-name">${room.npc.name}</div>
                        <div class="npc-role">${room.npc.role}</div>
                    </div>
                </div>
                <div class="npc-speech-bubble">
                    <div class="speech-text">${line.text}</div>
                    <div class="speech-dots">
                        ${Array.from({length: totalLines}, (_, i) => `
                            <span class="speech-dot ${i <= lineIdx ? 'active' : ''}"></span>
                        `).join('')}
                    </div>
                </div>
                <button class="btn-dialogue" onclick="Game.advanceDialogue()">
                    ${isLast ? 'Que faire ?' : 'Continuer'}
                    ${!isLast ? '→' : ''}
                </button>
            </div>
        `;
    },

    renderChoices(room, choices) {
        const container = document.getElementById('room-content');
        if (!container) return;

        container.innerHTML = `
            <div class="room-choices">
                <div class="npc-bubble-container compact">
                    <div class="npc-avatar small" style="--npc-color: ${room.npc.color}">
                        <span class="npc-emoji">${room.npc.avatar}</span>
                    </div>
                    <div class="npc-question">Que décidez-vous ?</div>
                </div>
                <div class="choices-list">
                    ${choices.map((choice, idx) => `
                        <button class="choice-btn" onclick="Game.submitChoice(${idx})" style="--choice-delay: ${idx * 0.1}s">
                            <span class="choice-letter">${String.fromCharCode(65 + idx)}</span>
                            <span class="choice-text">${choice.text}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    },

    renderConsequence(result) {
        const container = document.getElementById('room-content');
        if (!container) return;

        const room = Engine.getCurrentRoom();
        const consequenceData = GAME_DATA.consequenceMap[result.consequence] || {};
        const dim = GAME_DATA.dimensions.find(d => {
            const entries = Object.entries(result.scoresGained);
            const best = entries.reduce((a, b) => b[1] > a[1] ? b : a, entries[0]);
            return d.id === best[0];
        });

        const reactionColors = {
            positive: '#4ECB71', good: '#00D9FF', neutral: '#FFD93D', weak: '#FF9F43', poor: '#FF6B6B'
        };

        const scoreGains = Object.entries(result.scoresGained)
            .filter(([, v]) => v > 0)
            .map(([k, v]) => {
                const d = GAME_DATA.dimensions.find(dd => dd.id === k);
                return `<span class="score-chip" style="color:${d.color}">${d.icon} +${v}</span>`;
            }).join(' ');

        container.innerHTML = `
            <div class="room-consequence">
                <div class="reaction-banner" style="--reaction-color: ${reactionColors[result.reaction] || '#FFD93D'}">
                    <div class="reaction-icon">${result.reaction === 'positive' ? '✨' : result.reaction === 'good' ? '👍' : result.reaction === 'neutral' ? '🤔' : '⚠️'}</div>
                    <div class="reaction-text">${consequenceData.label || 'Choix enregistré'}</div>
                </div>
                <div class="consequence-scores">${scoreGains}</div>
                <div class="npc-reply-bubble" style="--npc-color: ${room?.npc?.color || '#FFD93D'}">
                    <div class="npc-reply-avatar">${room?.npc?.avatar || '👤'}</div>
                    <div class="npc-reply-text">${result.npcReply}</div>
                </div>
                <button class="btn-next-room" onclick="Game.nextRoom()">
                    ${result.isLast ? 'Voir le diagnostic' : 'Salle suivante'}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
            </div>
        `;
    },

    // ============ DUNGEON COMPLETE ============
    renderDungeonComplete(result) {
        const container = document.getElementById('complete-content');
        if (!container) return;

        const dimBars = GAME_DATA.dimensions.map(d => {
            const score = result.scores[d.id] || 0;
            const maxScore = Math.max(1, ...Object.values(GAME_DATA.rooms[result.dungeonId] || [{}]).flatMap(r => r.choices || []).map(c => c.scores?.[d.id] || 0));
            const pct = Math.min(100, Math.round((score / (maxScore * (GAME_DATA.rooms[result.dungeonId]?.length || 1))) * 100));
            return `
                <div class="complete-dim">
                    <span class="cdim-icon">${d.icon}</span>
                    <span class="cdim-name">${d.name}</span>
                    <div class="cdim-bar-track"><div class="cdim-bar-fill" style="width:${pct}%; background:${d.color}"></div></div>
                    <span class="cdim-score">${score}</span>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="complete-inner">
                <div class="complete-badge">${result.dungeonIcon || '🏆'}</div>
                <h2 class="complete-title">Donjon terminé !</h2>
                <h3 class="complete-dungeon">${result.dungeonName}</h3>
                ${result.itemReward ? `
                    <div class="complete-reward">
                        <div class="reward-label">🎁 Outil débloqué</div>
                        <div class="reward-item">
                            <span class="reward-icon">${result.itemReward.icon}</span>
                            <div>
                                <div class="reward-name">${result.itemReward.name}</div>
                                <div class="reward-desc">${result.itemReward.desc}</div>
                            </div>
                        </div>
                    </div>
                ` : ''}
                <div class="complete-scores">${dimBars}</div>
                <div class="complete-actions">
                    <button class="btn-quest" onclick="Game.backToHub()">
                        <span>Retour au QG</span>
                    </button>
                    <button class="btn-secondary" onclick="Game.showResults()">
                        <span>📊 Diagnostic détaillé</span>
                    </button>
                </div>
            </div>
        `;
    },

    // ============ RESULTS ============
    renderResults(diagnosis) {
        const container = document.getElementById('results-content');
        if (!container) return;

        const dimDetails = GAME_DATA.dimensions.map(d => {
            const ds = diagnosis.dimScores[d.id];
            const level = ds.percentage >= 70 ? 'high' : ds.percentage >= 40 ? 'med' : 'low';
            return `
                <div class="result-dim level-${level}">
                    <div class="rdim-header">
                        <span class="rdim-icon">${d.icon}</span>
                        <span class="rdim-name">${d.name}</span>
                        <span class="rdim-pct">${ds.percentage}%</span>
                    </div>
                    <div class="rdim-bar-track">
                        <div class="rdim-bar-fill" style="--target-width:${ds.percentage}%; --fill-color:${d.color}"></div>
                    </div>
                </div>
            `;
        }).join('');

        const choicesLog = diagnosis.choicesMade.map(cm => {
            const consequence = GAME_DATA.consequenceMap[cm.consequence];
            return `
                <div class="choice-log">
                    <div class="cl-room">${cm.roomName}</div>
                    <div class="cl-choice">${cm.choiceText}</div>
                    <div class="cl-consequence">${consequence ? consequence.label : ''}</div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="results-inner">
                <div class="results-header-card">
                    <div class="rh-badge">${diagnosis.overallTitle}</div>
                    <div class="rh-score-ring">
                        <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="6"/>
                            <circle cx="50" cy="50" r="42" fill="none" stroke="url(#resGrad)" stroke-width="6"
                                stroke-dasharray="${2 * Math.PI * 42 * diagnosis.overallScore / 100} ${2 * Math.PI * 42}"
                                stroke-linecap="round" transform="rotate(-90 50 50)"/>
                            <text x="50" y="46" text-anchor="middle" fill="white" font-size="22" font-weight="800">${diagnosis.overallScore}</text>
                            <text x="50" y="62" text-anchor="middle" fill="rgba(255,255,255,0.4)" font-size="7" font-weight="600">/ 100</text>
                            <defs><linearGradient id="resGrad"><stop offset="0%" style="stop-color:#FFD93D"/><stop offset="100%" style="stop-color:#FF9F43"/></linearGradient></defs>
                        </svg>
                    </div>
                    <p class="rh-desc">${diagnosis.overallDescription}</p>
                </div>
                <div class="results-dims">${dimDetails}</div>
                <div class="results-strengths">
                    <div class="rs-card">
                        <span class="rs-label">💪 Point fort</span>
                        <span class="rs-value">${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dim)?.icon} ${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dim)?.name} (${diagnosis.strongest.pct}%)</span>
                    </div>
                    <div class="rs-card">
                        <span class="rs-label">🎯 À travailler</span>
                        <span class="rs-value">${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dim)?.icon} ${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dim)?.name} (${diagnosis.weakest.pct}%)</span>
                    </div>
                </div>
                <h3 class="section-title">Journal de vos décisions</h3>
                <div class="results-log">${choicesLog}</div>
                <div class="results-footer">
                    <button class="btn-quest" onclick="Game.backToHub()">Retour au QG</button>
                    <button class="btn-secondary" onclick="Game.restart()">Nouvelle partie</button>
                </div>
            </div>
        `;

        requestAnimationFrame(() => {
            document.querySelectorAll('.rdim-bar-fill').forEach(bar => {
                bar.style.width = bar.style.getPropertyValue('--target-width');
            });
        });
    },

    // ============ SCENE SVGs ============
    _getSceneSVG(scene, color) {
        const c = color;
        const scenes = {
            corridor: `<svg viewBox="0 0 480 200" class="room-scene-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.4)" rx="12"/>
                <rect x="0" y="140" width="480" height="60" fill="rgba(255,255,255,0.02)"/>
                <rect x="20" y="20" width="3" height="180" fill="${c}" opacity="0.1"/>
                <rect x="457" y="20" width="3" height="180" fill="${c}" opacity="0.1"/>
                <rect x="50" y="40" width="60" height="80" rx="4" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="55" y="45" width="50" height="60" rx="2" fill="${c}" opacity="0.05"/>
                <rect x="140" y="40" width="60" height="80" rx="4" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="145" y="45" width="50" height="60" rx="2" fill="${c}" opacity="0.05"/>
                <rect x="280" y="40" width="60" height="80" rx="4" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="285" y="45" width="50" height="60" rx="2" fill="${c}" opacity="0.08"/>
                <rect x="370" y="40" width="60" height="80" rx="4" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="375" y="45" width="50" height="60" rx="2" fill="${c}" opacity="0.04"/>
                <circle cx="310" cy="90" r="12" fill="${c}" opacity="0.12"><animate attributeName="opacity" values="0.08;0.18;0.08" dur="3s" repeatCount="indefinite"/></circle>
                <rect x="200" y="150" width="80" height="3" rx="1" fill="${c}" opacity="0.08"/>
                <rect x="100" y="160" width="280" height="1" fill="${c}" opacity="0.04"/>
            </svg>`,
            war_room: `<svg viewBox="0 0 480 200" class="room-scene-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.4)" rx="12"/>
                <rect x="80" y="50" width="320" height="100" rx="8" fill="rgba(255,255,255,0.02)" stroke="${c}" stroke-width="0.5"/>
                <rect x="100" y="60" width="80" height="50" rx="3" fill="${c}" opacity="0.06"/>
                <rect x="110" y="68" width="30" height="4" rx="1" fill="${c}" opacity="0.2"/>
                <rect x="110" y="76" width="50" height="3" rx="1" fill="${c}" opacity="0.1"/>
                <rect x="200" y="60" width="80" height="50" rx="3" fill="${c}" opacity="0.06"/>
                <rect x="210" y="68" width="40" height="4" rx="1" fill="${c}" opacity="0.15"/>
                <rect x="210" y="76" width="60" height="3" rx="1" fill="${c}" opacity="0.08"/>
                <rect x="300" y="60" width="80" height="50" rx="3" fill="rgba(255,100,100,0.05)" stroke="#FF6B6B" stroke-width="0.5"/>
                <text x="340" y="90" text-anchor="middle" fill="#FF6B6B" font-size="10" opacity="0.5">!</text>
                <circle cx="240" cy="160" r="4" fill="${c}" opacity="0.2"/><circle cx="260" cy="162" r="3" fill="${c}" opacity="0.15"/><circle cx="220" cy="158" r="3" fill="${c}" opacity="0.1"/>
                <path d="M 160 130 L 320 130" stroke="${c}" stroke-width="0.3" opacity="0.15" stroke-dasharray="4,4"/>
            </svg>`,
            hr_office: `<svg viewBox="0 0 480 200" class="room-scene-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.4)" rx="12"/>
                <rect x="180" y="30" width="120" height="140" rx="6" fill="rgba(255,255,255,0.03)" stroke="${c}" stroke-width="0.5"/>
                <rect x="195" y="45" width="90" height="60" rx="3" fill="${c}" opacity="0.06"/>
                <circle cx="240" cy="70" r="15" fill="${c}" opacity="0.08"/>
                <text x="240" y="75" text-anchor="middle" fill="${c}" font-size="12" opacity="0.3">RH</text>
                <rect x="200" y="115" width="80" height="4" rx="1" fill="${c}" opacity="0.1"/>
                <rect x="210" y="125" width="60" height="4" rx="1" fill="${c}" opacity="0.07"/>
                <rect x="50" y="60" width="60" height="80" rx="3" fill="rgba(255,255,255,0.02)" stroke="${c}" stroke-width="0.3"/>
                <rect x="55" y="65" width="20" height="25" rx="2" fill="${c}" opacity="0.08"/>
                <rect x="80" y="65" width="20" height="25" rx="2" fill="${c}" opacity="0.06"/>
                <rect x="370" y="60" width="60" height="80" rx="3" fill="rgba(255,255,255,0.02)" stroke="${c}" stroke-width="0.3"/>
                <rect x="375" y="70" width="50" height="3" rx="1" fill="${c}" opacity="0.06"/>
                <rect x="375" y="80" width="40" height="3" rx="1" fill="${c}" opacity="0.04"/>
            </svg>`,
            boardroom: `<svg viewBox="0 0 480 200" class="room-scene-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.5)" rx="12"/>
                <rect x="60" y="60" width="360" height="80" rx="8" fill="rgba(255,255,255,0.02)" stroke="${c}" stroke-width="0.8"/>
                <rect x="60" y="60" width="360" height="3" fill="${c}" opacity="0.3"/>
                <circle cx="140" cy="100" r="8" fill="${c}" opacity="0.1"/><circle cx="200" cy="100" r="8" fill="${c}" opacity="0.12"/>
                <circle cx="240" cy="95" r="10" fill="${c}" opacity="0.2"><animate attributeName="opacity" values="0.15;0.3;0.15" dur="2s" repeatCount="indefinite"/></circle>
                <circle cx="280" cy="100" r="8" fill="${c}" opacity="0.1"/><circle cx="340" cy="100" r="8" fill="${c}" opacity="0.08"/>
                <rect x="100" y="155" width="280" height="4" rx="2" fill="${c}" opacity="0.06"/>
                <rect x="200" y="30" width="80" height="20" rx="3" fill="${c}" opacity="0.08"/>
                <text x="240" y="44" text-anchor="middle" fill="${c}" font-size="8" opacity="0.4">COMEX</text>
            </svg>`,
            default: `<svg viewBox="0 0 480 200" class="room-scene-svg">
                <rect width="480" height="200" fill="rgba(0,0,0,0.4)" rx="12"/>
                <rect x="100" y="40" width="280" height="120" rx="8" fill="rgba(255,255,255,0.02)" stroke="${c}" stroke-width="0.5"/>
                <circle cx="240" cy="100" r="20" fill="${c}" opacity="0.1"/>
            </svg>`
        };
        return scenes[scene] || scenes.default;
    },

    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};
