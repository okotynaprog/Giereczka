export const CELL_TYPE = {
    LOOT_SMALL: 1,
    LOOT_BIG: 2,
    ANOMALY: 3,
    GOLDEN_WORM: 4,
};

export class GameLogic {
    // Konstruktor teraz przyjmuje liczbę anomalii (domyślnie 6)
    constructor(rows = 6, cols = 6, anomalyCount = 6) {
        this.rows = rows;
        this.cols = cols;
        this.grid = [];
        this.score = 0;
        this.isGameOver = false;

        // Ustawienia ryzyka
        this.anomalyCount = anomalyCount;

        // MNOŻNIK: Startuje od 1.0x przy 4 wirusach. Każdy dodatkowy wirus to +0.2x do wyniku.
        // Np. 4 wirusy = 1.0x, 10 wirusów = 2.2x
        this.multiplier = 1 + (this.anomalyCount - 4) * 0.2;
        // Zaokrąglamy do 1 miejsca po przecinku (np. 1.4)
        this.multiplier = Math.round(this.multiplier * 10) / 10;

        const totalCells = rows * cols; // 36

        this.config = {
            anomalies: this.anomalyCount,
            lootBig: 5,
            // Reszta to małe
            lootSmall: totalCells - this.anomalyCount - 5,
        };
    }

    initGame() {
        this.score = 0;
        this.isGameOver = false;
        this.grid = [];
        this._generateLevel();
        console.log(`LOGIC: Ryzyko: ${this.anomalyCount}, Mnożnik: x${this.multiplier}`);
    }

    _generateLevel() {
        // 1. Wirusy (Ilość wybrana przez gracza)
        for (let i = 0; i < this.config.anomalies; i++) this.grid.push(CELL_TYPE.ANOMALY);

        // 2. Duży Loot
        for (let i = 0; i < this.config.lootBig; i++) this.grid.push(CELL_TYPE.LOOT_BIG);

        // 3. Mały Loot (wstępnie wypełniamy resztę)
        for (let i = 0; i < this.config.lootSmall; i++) this.grid.push(CELL_TYPE.LOOT_SMALL);

        // 4. ZŁOTY ROBAK (LOSOWOŚĆ)
        // Szansa 15% (0.15) na pojawienie się w danej grze
        if (Math.random() < 0.15) {
            // Podmieniamy jeden mały loot na złotego robaka
            // Znajdź indeks pierwszego małego lootu
            const index = this.grid.indexOf(CELL_TYPE.LOOT_SMALL);
            if (index !== -1) {
                this.grid[index] = CELL_TYPE.GOLDEN_WORM;
                console.log('LOGIC: Złoty Robak został zespawnowany!');
            }
        }

        // Tasowanie (Fisher-Yates)
        for (let j = this.grid.length - 1; j > 0; j--) {
            const r = Math.floor(Math.random() * (j + 1));
            [this.grid[j], this.grid[r]] = [this.grid[r], this.grid[j]];
        }
    }

    scanCell(x, y) {
        if (this.isGameOver) return { status: 'GAME_OVER' };

        const index = y * this.cols + x;
        const type = this.grid[index];

        let result = { x, y, type, scoreAdded: 0, status: 'SAFE', totalScore: this.score };

        if (type === CELL_TYPE.ANOMALY) {
            this.isGameOver = true;
            result.status = 'DEAD';
        } else if (type === CELL_TYPE.GOLDEN_WORM) {
            result.status = 'MINIGAME';
        } else if (type === CELL_TYPE.LOOT_SMALL) {
            // Aplikujemy mnożnik
            let points = Math.floor(50 * this.multiplier);
            this.score += points;
            result.scoreAdded = points;
        } else if (type === CELL_TYPE.LOOT_BIG) {
            // Aplikujemy mnożnik
            let points = Math.floor(250 * this.multiplier);
            this.score += points;
            result.scoreAdded = points;
        }

        result.totalScore = this.score;
        return result;
    }

    revivePlayer(x, y) {
        const index = y * this.cols + x;
        if (this.grid[index] === CELL_TYPE.ANOMALY) {
            this.grid[index] = CELL_TYPE.LOOT_SMALL;
        }
        this.isGameOver = false;
    }
}
    