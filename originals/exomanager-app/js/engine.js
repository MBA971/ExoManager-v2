const Engine = {
    SCENARIO_COUNT: 8,
    TIMER_SECONDS: 45,
    STORAGE_KEY: 'exomanager_history',

    state: {
        currentScreen: "welcome",
        selectedCompany: null,
        selectedEpreuve: null,
        currentScenarioIndex: 0,
        scores: { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 },
        maxScores: { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 },
        answers: [],
        totalScenarios: 0,
        generatedScenarios: [],
        timerRemaining: 0,
        timerActive: false,
        timedOutScenarios: 0,
        fastAnswers: 0,
        timerInterval: null,
        gameMode: 'manager' // 'manager' or 'employee'
    },

    init() {
        this.reset();
    },

    reset() {
        this.stopTimer();
        const mode = this.state.gameMode;
        this.state = {
            currentScreen: "welcome",
            selectedCompany: null,
            selectedEpreuve: null,
            currentScenarioIndex: 0,
            scores: { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 },
            maxScores: { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 },
            answers: [],
            totalScenarios: 0,
            generatedScenarios: [],
            timerRemaining: 0,
            timerActive: false,
            timedOutScenarios: 0,
            fastAnswers: 0,
            timerInterval: null,
            gameMode: mode
        };
    },

    setMode(mode) {
        this.state.gameMode = mode;
    },

    selectEpreuve(epreuveId) {
        this.state.selectedEpreuve = epreuveId;
    },

    selectCompany(companyId) {
        this.state.selectedCompany = companyId;
        this.state.generatedScenarios = this._generateScenarios(companyId);
        this.state.totalScenarios = this.state.generatedScenarios.length;
        this._calculateMaxScores();
        return this.state.generatedScenarios;
    },

    _generateScenarios(companyId) {
        const company = GAME_DATA.companies.find(c => c.id === companyId);
        let challenges;

        // If an épreuve was selected, use its challenges filtered by company overlap
        if (this.state.selectedEpreuve) {
            const epreuve = GAME_DATA.epreuves.find(e => e.id === this.state.selectedEpreuve);
            const companyChallenges = company.challenges;
            // Prefer challenges that exist in both épreuve and company
            const overlap = epreuve.challenges.filter(ch => companyChallenges.includes(ch));
            // Fill remaining from épreuve challenges
            const remaining = epreuve.challenges.filter(ch => !overlap.includes(ch));
            challenges = [...overlap, ...remaining];
        } else {
            challenges = [...company.challenges];
        }
        const shuffledChallenges = this._shuffle(challenges);

        const count = Math.min(this.SCENARIO_COUNT, shuffledChallenges.length);
        const selectedChallenges = shuffledChallenges.slice(0, count);

        while (selectedChallenges.length < this.SCENARIO_COUNT) {
            const extraIdx = Math.floor(Math.random() * challenges.length);
            selectedChallenges.push(challenges[extraIdx]);
        }

        const finalChallenges = this._shuffle(selectedChallenges).slice(0, this.SCENARIO_COUNT);

        // Track dimension coverage to ensure balance
        const dimCounts = {};
        GAME_DATA.dimensions.forEach(d => dimCounts[d.id] = 0);

        const scenarios = finalChallenges.map((challengeKey, idx) => {
            const templates = GAME_DATA.scenarioTemplates[challengeKey];
            if (!templates || templates.length === 0) return null;

            const template = templates[Math.floor(Math.random() * templates.length)];

            // Use the template's natural dimension for coherence
            // Only force-balance if we have too many of one dimension
            let chosenDimension = template.dimension;
            if (!chosenDimension) {
                // Pick the least-represented dimension as fallback
                const sorted = Object.entries(dimCounts).sort((a, b) => a[1] - b[1]);
                chosenDimension = sorted[0][0];
            }
            // If we already have too many of this dimension, rebalance
            if (dimCounts[chosenDimension] >= 2) {
                const sorted = Object.entries(dimCounts).sort((a, b) => a[1] - b[1]);
                chosenDimension = sorted[0][0];
            }
            dimCounts[chosenDimension]++;

            const choices = this._generateChoices(chosenDimension, challengeKey);

            return {
                id: `gen_${idx}`,
                title: template.title,
                context: template.desc,
                dimension: chosenDimension,
                challengeKey: challengeKey,
                choices: choices
            };
        }).filter(Boolean);

        return scenarios;
    },

    _generateChoices(dimension, challengeKey) {
        const allStyles = GAME_DATA.choiceStyles;
        const dimNames = Object.keys(allStyles);

        const choices = [];
        const usedPrefixes = new Set();

        // Generate one choice per dimension, each with meaningful multi-dimension scores
        // This creates real dilemmas: choosing one strength means sacrificing another
        const shuffledDims = this._shuffle(dimNames);

        shuffledDims.forEach((dim, idx) => {
            const styleSet = allStyles[dim];
            const availablePrefixes = styleSet.filter(s => !usedPrefixes.has(s.prefix));
            const chosenStyle = availablePrefixes.length > 0
                ? availablePrefixes[Math.floor(Math.random() * availablePrefixes.length)]
                : styleSet[Math.floor(Math.random() * styleSet.length)];
            usedPrefixes.add(chosenStyle.prefix);

            const pattern = chosenStyle.patterns[Math.floor(Math.random() * chosenStyle.patterns.length)];
            const text = `${chosenStyle.prefix} : ${pattern.charAt(0).toLowerCase() + pattern.slice(1)}`;

            // Build multi-dimensional scores: each choice excels in its dimension
            // but has trade-offs in others
            const scores = {};
            GAME_DATA.dimensions.forEach(d => scores[d.id] = 0);

            // Primary dimension gets 2-3 points
            scores[dim] = (dim === dimension) ? 3 : (2 - Math.floor(Math.random() * 2));

            // Add 1-2 secondary dimension bonuses (creates interesting profiles)
            const otherDims = GAME_DATA.dimensions.filter(d => d.id !== dim);
            const shuffledOthers = this._shuffle(otherDims);
            const bonusCount = 1 + Math.floor(Math.random() * 2);
            for (let b = 0; b < bonusCount && b < shuffledOthers.length; b++) {
                scores[shuffledOthers[b].id] = 1;
            }

            // One dimension may suffer a penalty (trade-off)
            if (Math.random() < 0.3) {
                const penaltyDim = shuffledOthers[shuffledOthers.length - 1];
                scores[penaltyDim.id] = Math.max(0, scores[penaltyDim.id] - 1);
            }

            choices.push({ text, scores, primaryDimension: dim });
        });

        return this._shuffle(choices);
    },



    startTimer() {
        this.stopTimer();
        this.state.timerRemaining = this.TIMER_SECONDS;
        this.state.timerActive = true;

        this.state.timerInterval = setInterval(() => {
            this.state.timerRemaining--;
            if (this.state.timerRemaining <= 0) {
                this.state.timerRemaining = 0;
                this.state.timerActive = false;
                this.state.timedOutScenarios++;
                clearInterval(this.state.timerInterval);
                this.state.timerInterval = null;
                Game.onTimerExpired();
            }
        }, 1000);
    },

    stopTimer() {
        if (this.state.timerInterval) {
            clearInterval(this.state.timerInterval);
            this.state.timerInterval = null;
        }
        this.state.timerActive = false;
    },

    getTimerInfo() {
        return {
            remaining: this.state.timerRemaining,
            total: this.TIMER_SECONDS,
            progress: this.state.timerRemaining / this.TIMER_SECONDS,
            isUrgent: this.state.timerRemaining <= 10,
            isCritical: this.state.timerRemaining <= 5
        };
    },

    _calculateMaxScores() {
        // Calculate the actual max achievable score per dimension from all generated choices
        const max = { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 };
        this.state.generatedScenarios.forEach(scenario => {
            // For each scenario, find the best possible score for each dimension
            scenario.choices.forEach(choice => {
                Object.keys(choice.scores).forEach(dim => {
                    if (choice.scores[dim] > 0) {
                        max[dim] += choice.scores[dim];
                    }
                });
            });
            // But only the best choice per scenario counts — find it
            // Reset and recompute: for each scenario, what's the max per dim across choices?
        });
        // Proper calculation: sum of best choice per dimension per scenario
        const properMax = { leadership: 0, communication: 0, empathie: 0, strategie: 0, adaptabilite: 0 };
        this.state.generatedScenarios.forEach(scenario => {
            Object.keys(properMax).forEach(dim => {
                const bestForDim = Math.max(...scenario.choices.map(c => c.scores[dim] || 0));
                properMax[dim] += bestForDim;
            });
        });
        this.state.maxScores = properMax;
    },

    getCurrentScenario() {
        if (this.state.currentScenarioIndex < this.state.generatedScenarios.length) {
            return this.state.generatedScenarios[this.state.currentScenarioIndex];
        }
        return null;
    },

    submitAnswer(choiceIndex, timedOut = false) {
        const scenario = this.getCurrentScenario();
        if (!scenario) return null;

        this.stopTimer();

        const choice = timedOut
            ? (() => {
                // Partial credit on timeout: give score of 1 in each dimension (mediocre but not zero)
                const partialScores = {};
                GAME_DATA.dimensions.forEach(d => partialScores[d.id] = 1);
                return { text: "(Temps écoulé — indécision)", scores: partialScores };
            })()
            : scenario.choices[choiceIndex];

        const timeTaken = this.TIMER_SECONDS - this.state.timerRemaining;
        if (!timedOut && timeTaken <= 10) {
            this.state.fastAnswers++;
        }

        const answer = {
            scenarioId: scenario.id,
            scenarioTitle: scenario.title,
            dimension: scenario.dimension,
            choiceIndex: timedOut ? -1 : choiceIndex,
            choiceText: choice.text,
            scores: { ...choice.scores },
            timedOut,
            timeTaken
        };

        this.state.answers.push(answer);
        Object.keys(choice.scores).forEach(dim => {
            this.state.scores[dim] += choice.scores[dim];
        });
        this.state.currentScenarioIndex++;

        const totalScore = Object.values(choice.scores).reduce((a, b) => a + b, 0);
        let reactionType;
        if (timedOut) reactionType = "neutral";
        else if (totalScore >= 5) reactionType = "positive";
        else if (totalScore >= 3) reactionType = "good";
        else if (totalScore >= 2) reactionType = "neutral";
        else if (totalScore >= 1) reactionType = "weak";
        else reactionType = "poor";

        return {
            dimension: scenario.dimension,
            scoresGained: choice.scores,
            totalScore,
            reactionType,
            timedOut,
            isLast: this.state.currentScenarioIndex >= this.state.totalScenarios
        };
    },

    getProgress() {
        return this.state.currentScenarioIndex / this.state.totalScenarios;
    },

    generateDiagnosis() {
        const percentages = {};
        Object.keys(this.state.scores).forEach(dim => {
            const max = this.state.maxScores[dim];
            percentages[dim] = max > 0 ? Math.round((this.state.scores[dim] / max) * 100) : 0;
        });

        const profileDiagnoses = {};
        Object.keys(percentages).forEach(dim => {
            const pct = percentages[dim];
            let level;
            if (pct >= 70) level = "high";
            else if (pct >= 40) level = "medium";
            else level = "low";

            profileDiagnoses[dim] = {
                percentage: pct,
                level,
                ...GAME_DATA.profiles[dim][level]
            };
        });

        const sortedDimensions = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
        const strongest = sortedDimensions[0];
        const weakest = sortedDimensions[sortedDimensions.length - 1];

        const avgScore = Math.round(Object.values(percentages).reduce((a, b) => a + b, 0) / Object.values(percentages).length);

        let overallType;
        if (avgScore >= 70) overallType = "excellent";
        else if (avgScore >= 50) overallType = "prometteur";
        else if (avgScore >= 30) overallType = "en_developpement";
        else overallType = "en_urgence";

        const overallTitles = {
            excellent: "Manager Exceptionnel",
            prometteur: "Manager Prometteur",
            en_developpement: "Manager en Développement",
            en_urgence: "Manager en Urgence"
        };

        const overallDescriptions = {
            excellent: "Vous possédez une palette de compétences managériales solide. Continuez à affiner et transmettre votre savoir.",
            prometteur: "De solides bases sont en place, mais des zones de progression significatives existent. Le potentiel est clairement là.",
            en_developpement: "Plusieurs dimensions nécessitent une attention urgente. Un plan d'action structuré est indispensable.",
            en_urgence: "Des lacunes critiques ont été identifiées. Un accompagnement immédiat et un plan intensif sont recommandés."
        };

        const priorityActions = [];
        Object.entries(profileDiagnoses)
            .sort((a, b) => a[1].percentage - b[1].percentage)
            .forEach(([dim, diagnosis]) => {
                if (diagnosis.level !== "high") {
                    diagnosis.actions.slice(0, 2).forEach(action => {
                        priorityActions.push({
                            dimension: dim,
                            dimensionName: GAME_DATA.dimensions.find(d => d.id === dim).name,
                            dimensionIcon: GAME_DATA.dimensions.find(d => d.id === dim).icon,
                            priority: diagnosis.level === "low" ? "haute" : "moyenne",
                            action
                        });
                    });
                }
            });

        return {
            overallType,
            overallTitle: overallTitles[overallType],
            overallDescription: overallDescriptions[overallType],
            overallScore: avgScore,
            percentages,
            profileDiagnoses,
            strongest: { dimension: strongest[0], percentage: strongest[1] },
            weakest: { dimension: weakest[0], percentage: weakest[1] },
            priorityActions,
            answers: this.state.answers,
            companyName: GAME_DATA.companies.find(c => c.id === this.state.selectedCompany).name,
            companyIcon: GAME_DATA.companies.find(c => c.id === this.state.selectedCompany).icon,
            epreuveName: this.state.selectedEpreuve ? GAME_DATA.epreuves.find(e => e.id === this.state.selectedEpreuve).name : null,
            epreuveIcon: this.state.selectedEpreuve ? GAME_DATA.epreuves.find(e => e.id === this.state.selectedEpreuve).icon : null,
            scores: this.state.scores,
            timedOutCount: this.state.timedOutScenarios,
            fastAnswerCount: this.state.fastAnswers,
            avgTimeTaken: this.state.answers.length > 0
                ? Math.round(this.state.answers.reduce((sum, a) => sum + a.timeTaken, 0) / this.state.answers.length)
                : 0
        };
    },

    _shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    },

    // ============ LOCAL STORAGE ============
    saveSession(diagnosis) {
        try {
            const history = this.loadHistory();
            const session = {
                id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
                date: new Date().toISOString(),
                mode: this.state.gameMode,
                company: diagnosis.companyName,
                companyIcon: diagnosis.companyIcon,
                epreuve: diagnosis.epreuveName,
                epreuveIcon: diagnosis.epreuveIcon,
                overallScore: diagnosis.overallScore,
                overallType: diagnosis.overallType,
                overallTitle: diagnosis.overallTitle,
                percentages: { ...diagnosis.percentages },
                strongest: diagnosis.strongest,
                weakest: diagnosis.weakest,
                timedOutCount: diagnosis.timedOutCount,
                fastAnswerCount: diagnosis.fastAnswerCount,
                avgTimeTaken: diagnosis.avgTimeTaken
            };
            history.push(session);
            // Keep only last 20 sessions
            if (history.length > 20) history.splice(0, history.length - 20);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
            return session;
        } catch (e) {
            console.warn('LocalStorage unavailable:', e);
            return null;
        }
    },

    loadHistory() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    },

    getHistory() {
        return this.loadHistory();
    },

    clearHistory() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (e) {
            console.warn('LocalStorage unavailable:', e);
        }
    },

    getProgressTrend() {
        const history = this.loadHistory();
        if (history.length < 2) return null;
        const last5 = history.slice(-5);
        const scores = last5.map(s => s.overallScore);
        const first = scores[0];
        const last = scores[scores.length - 1];
        return {
            direction: last > first ? 'up' : last < first ? 'down' : 'stable',
            delta: last - first,
            sessions: last5.length,
            average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        };
    }
};
