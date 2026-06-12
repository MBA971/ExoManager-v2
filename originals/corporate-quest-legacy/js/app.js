const Game = {
    init() {
        Engine.init();
        UI.renderWelcome();
    },

    startAdventure() {
        Engine.reset();
        UI.showScreen('hub');
        UI.renderHub();
    },

    enterDungeon(dungeonId) {
        const room = Engine.startDungeon(dungeonId);
        if (!room) return;
        UI.showScreen('dungeon');
        UI.renderRoom(room);
    },

    advanceDialogue() {
        const room = Engine.getCurrentRoom();
        if (!room) return;

        const result = Engine.advanceDialogue();
        if (!result) return;

        if (result.phase === 'dialogue') {
            UI.renderDialogue(room, result.line);
        } else if (result.phase === 'choice') {
            UI.renderChoices(room, result.choices);
        }
    },

    submitChoice(choiceIndex) {
        const result = Engine.submitChoice(choiceIndex);
        if (!result) return;

        UI.renderConsequence(result);
    },

    async nextRoom() {
        const result = Engine.advanceAfterConsequence();
        if (!result) return;

        if (result.dungeonComplete) {
            UI.showScreen('complete');
            UI.renderDungeonComplete(result);
        } else if (result.nextRoom) {
            // Transition animation
            const transition = document.getElementById('dungeon-transition');
            if (transition) {
                transition.classList.add('active');
                await UI._delay(800);
                transition.classList.remove('active');
            }
            UI.renderRoom(result.nextRoom);
        }
    },

    backToHub() {
        Engine.state.currentDungeon = null;
        UI.showScreen('hub');
        UI.renderHub();
    },

    showResults() {
        const diagnosis = Engine.generateDiagnosis();
        UI.showScreen('results');
        UI.renderResults(diagnosis);
    },

    restart() {
        Engine.clearSave();
        Engine.reset();
        UI.showScreen('welcome');
        UI.renderWelcome();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Game.init();
});
