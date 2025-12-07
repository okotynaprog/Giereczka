export const CELL_TYPE = {
    SAFE: 1, 
    ANOMALY: 3, 
    GOLDEN_WORM: 4, 
    REVEALED: 99
};

export class GameLogic {
    constructor(rows = 6, cols = 6, settings) {
        this.rows = rows;
        this.cols = cols;
        this.grid = []; 
        this.isGameOver = false;

        const defaults = { anomalyCount: 6, bet: 100 };
        this.settings = { ...defaults, ...settings };

        // EKONOMIA
        this.currentMultiplier = 1.00;
        this.currentPayout = this.settings.bet;
        
        const totalCells = rows * cols; 
        this.totalCells = totalCells;
        this.remainingCells = totalCells; 
        this.remainingMines = this.settings.anomalyCount;

        this.config = {
            anomalies: this.settings.anomalyCount,
            goldenWorm: 1,
            safeCount: totalCells - this.settings.anomalyCount - 1
        };
    }

    initGame() {
        this.grid = [];
        this._generateLevel();
    }

    _generateLevel() {
        for(let i=0; i < this.config.anomalies; i++) this.grid.push(CELL_TYPE.ANOMALY);
        for(let i=0; i < this.config.goldenWorm; i++) this.grid.push(CELL_TYPE.GOLDEN_WORM);
        // Reszta to BEZPIECZNE (Diamenty)
        while(this.grid.length < this.rows * this.cols) {
            this.grid.push(CELL_TYPE.SAFE);
        }
        // Tasowanie
        for (let j = this.grid.length - 1; j > 0; j--) {
            const r = Math.floor(Math.random() * (j + 1));
            [this.grid[j], this.grid[r]] = [this.grid[r], this.grid[j]];
        }
    }

    getNextDeathChance() {
        if (this.remainingCells === 0) return 0;
        let chance = (this.remainingMines / this.remainingCells) * 100;
        return chance.toFixed(2);
    }

    calculateNextMultiplier() {
        // Wzór na Mnożnik (Stake Mines logic)
        let safeCells = this.remainingCells - this.remainingMines;
        if(safeCells <= 0) return this.currentMultiplier;

        let probability = safeCells / this.remainingCells;
        let newMult = this.currentMultiplier * (1 / probability) * 0.99; // 1% house edge
        
        return parseFloat(newMult.toFixed(2));
    }

    scanCell(x, y) {
        if (this.isGameOver) return { status: 'GAME_OVER' };
        const index = y * this.cols + x;
        const type = this.grid[index];
        if (type === CELL_TYPE.REVEALED) return { status: 'ALREADY_REVEALED' };

        let result = { x, y, type, status: 'SAFE', multiplier: this.currentMultiplier, payout: this.currentPayout };

        if (type === CELL_TYPE.ANOMALY) {
            this.isGameOver = true;
            result.status = 'DEAD';
            this.currentPayout = 0;
        } 
        else if (type === CELL_TYPE.GOLDEN_WORM) {
            result.status = 'MINIGAME';
            this.currentMultiplier = this.calculateNextMultiplier();
            this.currentPayout = Math.floor(this.settings.bet * this.currentMultiplier);
            this.remainingCells--;
            this.grid[index] = CELL_TYPE.REVEALED;
        }
        else {
            // BEZPIECZNE (Diament)
            this.currentMultiplier = this.calculateNextMultiplier();
            this.currentPayout = Math.floor(this.settings.bet * this.currentMultiplier);
            
            this.remainingCells--;
            this.grid[index] = CELL_TYPE.REVEALED;
            
            result.status = 'SAFE';
            result.multiplier = this.currentMultiplier;
            result.payout = this.currentPayout;
        }
        return result;
    }
}