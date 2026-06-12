const Engine = {
    STORAGE_KEY: 'corporate_quest_save',

    state: {
        currentScreen: 'welcome',
        scores: { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 },
        inventory: [],
        consequences: [],
        completedDungeons: [],
        currentDungeon: null,
        currentRoomIndex: 0,
        roomPhase: 'narrative', // 'narrative' | 'dialogue' | 'choice' | 'consequence' | 'transition'
        dialogueLineIndex: 0,
        choicesMade: [],
        totalRoomsCleared: 0,
        unlockedDungeons: ['leadership']
    },

    init() {
        this.loadSave();
    },

    reset() {
        const saved = this.loadSave();
        this.state = {
            currentScreen: 'hub',
            scores: saved?.scores || { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 },
            inventory: saved?.inventory || [],
            consequences: saved?.consequences || [],
            completedDungeons: saved?.completedDungeons || [],
            currentDungeon: null,
            currentRoomIndex: 0,
            roomPhase: 'narrative',
            dialogueLineIndex: 0,
            choicesMade: [],
            totalRoomsCleared: saved?.totalRoomsCleared || 0,
            unlockedDungeons: saved?.unlockedDungeons || ['leadership']
        };
    },

    // ============ SAVE / LOAD ============
    loadSave() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch { return null; }
    },

    save() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
                scores: this.state.scores,
                inventory: this.state.inventory,
                consequences: this.state.consequences,
                completedDungeons: this.state.completedDungeons,
                totalRoomsCleared: this.state.totalRoomsCleared,
                unlockedDungeons: this.state.unlockedDungeons
            }));
        } catch (e) { console.warn('Save failed:', e); }
    },

    clearSave() {
        try { localStorage.removeItem(this.STORAGE_KEY); } catch {}
    },

    // ============ DUNGEON FLOW ============
    startDungeon(dungeonId) {
        const dungeon = GAME_DATA.dungeons.find(d => d.id === dungeonId);
        if (!dungeon || dungeon.locked) return null;
        if (this.state.completedDungeons.includes(dungeonId)) return null;

        this.state.currentDungeon = dungeonId;
        this.state.currentRoomIndex = 0;
        this.state.roomPhase = 'narrative';
        this.state.dialogueLineIndex = 0;
        this.state.choicesMade = [];

        return this.getCurrentRoom();
    },

    getCurrentRoom() {
        if (!this.state.currentDungeon) return null;
        const rooms = GAME_DATA.rooms[this.state.currentDungeon];
        if (!rooms) return null;
        if (this.state.currentRoomIndex >= rooms.length) return null;
        return rooms[this.state.currentRoomIndex];
    },

    getCurrentDungeon() {
        return GAME_DATA.dungeons.find(d => d.id === this.state.currentDungeon) || null;
    },

    advanceDialogue() {
        const room = this.getCurrentRoom();
        if (!room) return null;

        if (this.state.roomPhase === 'narrative') {
            this.state.roomPhase = 'dialogue';
            this.state.dialogueLineIndex = 0;
            return { phase: 'dialogue', line: room.npc.lines[0] };
        }

        if (this.state.roomPhase === 'dialogue') {
            this.state.dialogueLineIndex++;
            if (this.state.dialogueLineIndex >= room.npc.lines.length) {
                this.state.roomPhase = 'choice';
                return { phase: 'choice', choices: this._getFilteredChoices(room) };
            }
            return { phase: 'dialogue', line: room.npc.lines[this.state.dialogueLineIndex] };
        }

        return null;
    },

    _getFilteredChoices(room) {
        // Consequence-aware: modify available choices based on prior decisions
        let choices = [...room.choices];

        // Add bonus info if player built trust earlier
        if (this.state.consequences.includes('private_first') && room.id === 'r2_war_room') {
            choices[0].text = "« On applique la même approche : transparence avec l'équipe d'abord, puis plan concret pour Axiom. »";
        }
        if (this.state.consequences.includes('protect_karim') && room.id === 'r4_boss_comex') {
            choices[1].text += " J'ai aussi protégé un collaborateur en difficulté — Karim, en burn-out. On a trouvé une alternative au licenciement.";
        }

        return choices;
    },

    submitChoice(choiceIndex) {
        const room = this.getCurrentRoom();
        if (!room || this.state.roomPhase !== 'choice') return null;

        const choices = this._getFilteredChoices(room);
        const choice = choices[choiceIndex];
        if (!choice) return null;

        // Apply scores
        Object.keys(choice.scores).forEach(dim => {
            if (this.state.scores[dim] !== undefined) {
                this.state.scores[dim] += choice.scores[dim];
            }
        });

        // Record consequence
        if (choice.consequence) {
            this.state.consequences.push(choice.consequence);
        }

        // Record choice
        this.state.choicesMade.push({
            roomId: room.id,
            roomName: room.name,
            choiceIndex,
            choiceText: choice.text,
            scores: { ...choice.scores },
            consequence: choice.consequence
        });

        this.state.roomPhase = 'consequence';

        return {
            choice,
            scoresGained: choice.scores,
            reaction: choice.reaction,
            consequence: choice.consequence,
            npcReply: choice.npcReply,
            isBoss: room.isBoss || false,
            isLast: this.state.currentRoomIndex >= (GAME_DATA.rooms[this.state.currentDungeon]?.length - 1)
        };
    },

    advanceAfterConsequence() {
        this.state.currentRoomIndex++;
        this.state.roomPhase = 'narrative';
        this.state.dialogueLineIndex = 0;
        this.state.totalRoomsCleared++;

        const dungeon = GAME_DATA.rooms[this.state.currentDungeon];
        if (!dungeon || this.state.currentRoomIndex >= dungeon.length) {
            // Dungeon complete
            return this._completeDungeon();
        }

        return { nextRoom: this.getCurrentRoom(), dungeonComplete: false };
    },

    _completeDungeon() {
        const dungeonId = this.state.currentDungeon;

        if (!this.state.completedDungeons.includes(dungeonId)) {
            this.state.completedDungeons.push(dungeonId);
        }

        // Unlock next dungeon
        const allIds = GAME_DATA.dungeons.map(d => d.id);
        const currentIdx = allIds.indexOf(dungeonId);
        if (currentIdx < allIds.length - 1) {
            const nextId = allIds[currentIdx + 1];
            if (!this.state.unlockedDungeons.includes(nextId)) {
                this.state.unlockedDungeons.push(nextId);
            }
        }

        // Grant item reward
        const dungeon = this.getCurrentDungeon();
        const itemReward = GAME_DATA.items.find(item =>
            !this.state.inventory.includes(item.id) &&
            this._getItemDimension(item.id) === dungeon?.dimension
        );
        if (itemReward && !this.state.inventory.includes(itemReward.id)) {
            this.state.inventory.push(itemReward.id);
        }

        this.save();

        return {
            dungeonComplete: true,
            dungeonId,
            dungeonName: dungeon?.name,
            itemReward: itemReward || null,
            scores: { ...this.state.scores }
        };
    },

    _getItemDimension(itemId) {
        const map = {
            ecoute_active: 'empathie',
            matrice_eisenhower: 'leadership',
            feedback_360: 'communication',
            vision_framework: 'strategie',
            agile_kit: 'adaptabilite'
        };
        return map[itemId] || null;
    },

    // ============ RESULTS ============
    generateDiagnosis() {
        const dimScores = {};
        const maxPerDim = {};

        GAME_DATA.dimensions.forEach(d => {
            maxPerDim[d.id] = 0;
        });

        // Calculate max possible scores from all rooms in the completed dungeon
        if (this.state.currentDungeon) {
            const rooms = GAME_DATA.rooms[this.state.currentDungeon] || [];
            rooms.forEach(room => {
                room.choices.forEach(choice => {
                    Object.keys(choice.scores).forEach(dim => {
                        if (choice.scores[dim] > (maxPerDim[dim] || 0)) {
                            maxPerDim[dim] = choice.scores[dim];
                        }
                    });
                });
            });
        }

        // Sum best per room
        const properMax = {};
        GAME_DATA.dimensions.forEach(d => { properMax[d.id] = 0; });
        if (this.state.currentDungeon) {
            const rooms = GAME_DATA.rooms[this.state.currentDungeon] || [];
            rooms.forEach(room => {
                Object.keys(properMax).forEach(dim => {
                    const best = Math.max(...room.choices.map(c => c.scores[dim] || 0));
                    properMax[dim] += best;
                });
            });
        }

        Object.keys(this.state.scores).forEach(dim => {
            const max = properMax[dim] || 1;
            dimScores[dim] = {
                raw: this.state.scores[dim],
                max,
                percentage: Math.min(100, Math.round((this.state.scores[dim] / max) * 100))
            };
        });

        const avgPct = Math.round(
            Object.values(dimScores).reduce((a, b) => a + b.percentage, 0) / Object.keys(dimScores).length
        );

        const sorted = Object.entries(dimScores).sort((a, b) => b[1].percentage - a[1].percentage);

        let overallType;
        if (avgPct >= 75) overallType = 'exceptionnel';
        else if (avgPct >= 55) overallType = 'prometteur';
        else if (avgPct >= 35) overallType = 'en_developpement';
        else overallType = 'en_urgence';

        const titles = {
            exceptionnel: 'Manager Exceptionnel',
            prometteur: 'Manager Prometteur',
            en_developpement: 'Manager en Développement',
            en_urgence: 'Manager en Urgence'
        };

        const descriptions = {
            exceptionnel: "Vos instincts managériaux sont remarquables. Vous combinez écoute, décision et vision avec une aisance naturelle. Votre équipe a trouvé son leader.",
            prometteur: "Vous avez de solides réflexes managériaux. Quelques zones d'ombre restent à travailler, mais le potentiel est clairement là.",
            en_developpement: "Certaines dimensions nécessitent un travail ciblé. La bonne nouvelle : vous avez identifié vos angles morts. C'est le premier pas.",
            en_urgence: "Plusieurs signaux d'alerte ont été détectés. Un accompagnement structuré et des actions concrètes sont indispensables pour progresser."
        };

        const dungeon = this.getCurrentDungeon();

        return {
            dungeonName: dungeon?.name || '',
            dungeonIcon: dungeon?.icon || '',
            overallType,
            overallTitle: titles[overallType],
            overallDescription: descriptions[overallType],
            overallScore: avgPct,
            dimScores,
            strongest: { dim: sorted[0][0], pct: sorted[0][1].percentage },
            weakest: { dim: sorted[sorted.length - 1][0], pct: sorted[sorted.length - 1][1].percentage },
            choicesMade: this.state.choicesMade,
            consequences: this.state.consequences,
            inventory: this.state.inventory.map(id => GAME_DATA.items.find(i => i.id === id)).filter(Boolean),
            completedDungeons: this.state.completedDungeons.length,
            totalDungeons: GAME_DATA.dungeons.length
        };
    },

    // ============ UTILITY ============
    getCompletionPercent() {
        return Math.round((this.state.completedDungeons.length / GAME_DATA.dungeons.length) * 100);
    },

    isAllComplete() {
        return this.state.completedDungeons.length >= GAME_DATA.dungeons.length;
    }
};
