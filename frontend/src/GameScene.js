import { GameLogic, CELL_TYPE } from './GameLogic.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.tileSize = 65;
        this.gap = 6;
        this.holdTime = 800;
        this.isHolding = false;
        this.activeTile = null;
        this.holdTimer = 0;
        this.deadTile = null;
        this.popupGroup = null;
        this.isProcessing = false;
    }

    init(data) {
        this.gameSettings = data || { anomalyCount: 5, bet: 100 };
    }

    preload() {
        let g = this.make.graphics({ x: 0, y: 0, add: false });
        g.clear();
        g.lineStyle(2, 0x4a0072, 0.3);
        g.strokeRect(0, 0, 60, 60);
        g.generateTexture('cyber_grid', 60, 60);
        g.clear();
        g.fillStyle(0x111111);
        g.lineStyle(2, 0x00ffcc, 1);
        g.fillRect(0, 0, this.tileSize, this.tileSize);
        g.strokeRect(0, 0, this.tileSize, this.tileSize);
        g.generateTexture('tile_hidden', this.tileSize, this.tileSize);
        g.clear();
        g.fillStyle(0x00ffcc);
        g.fillRect(0, 0, 5, 5);
        g.generateTexture('shard_cyan', 5, 5);
        g.clear();
        g.fillStyle(0xff0000);
        g.fillRect(0, 0, 5, 5);
        g.generateTexture('shard_red', 5, 5);

        g.clear();
        g.fillStyle(0x00ffcc);
        g.lineStyle(2, 0xffffff);
        g.beginPath();
        g.moveTo(25, 5);
        g.lineTo(45, 25);
        g.lineTo(25, 45);
        g.lineTo(5, 25);
        g.closePath();
        g.fillPath();
        g.strokePath();
        g.generateTexture('icon_gem_small', 50, 50);
        g.clear();
        g.fillStyle(0xcc0000);
        g.lineStyle(2, 0xff0000);
        g.beginPath();
        g.arc(25, 25, 12, 0, Math.PI * 2);
        g.fillPath();
        g.strokePath();
        g.beginPath();
        g.moveTo(18, 18);
        g.lineTo(5, 5);
        g.lineTo(10, 0);
        g.moveTo(32, 18);
        g.lineTo(45, 5);
        g.lineTo(40, 0);
        g.moveTo(25, 37);
        g.lineTo(30, 45);
        g.lineTo(20, 50);
        g.moveTo(13, 25);
        g.lineTo(0, 25);
        g.moveTo(37, 25);
        g.lineTo(50, 25);
        g.strokePath();
        g.fillStyle(0x000000);
        g.fillCircle(21, 22, 2);
        g.fillCircle(29, 22, 2);
        g.generateTexture('icon_virus', 50, 50);
        g.clear();
        g.fillStyle(0xffd700);
        g.lineStyle(2, 0xffffff);
        g.beginPath();
        g.arc(25, 25, 15, 0, Math.PI * 2);
        g.fillPath();
        g.strokePath();
        g.beginPath();
        g.moveTo(10, 25);
        g.lineTo(0, 10);
        g.lineTo(10, 0);
        g.moveTo(40, 25);
        g.lineTo(50, 10);
        g.lineTo(40, 0);
        g.strokePath();
        g.fillStyle(0x00ffcc);
        g.fillCircle(20, 22, 3);
        g.fillCircle(30, 22, 3);
        g.generateTexture('icon_worm_gold', 50, 50);

        g.clear();
        const currentSkin = localStorage.getItem('echo_equipped_skin') || 'default';
        let mainColor = 0x00ffcc;
        if (currentSkin === 'neon') mainColor = 0xff00ff;
        if (currentSkin === 'tank') mainColor = 0x44aa44;
        if (currentSkin === 'stealth') mainColor = 0x888888;
        if (currentSkin === 'hacker') mainColor = 0x00ff00;
        if (currentSkin === 'inferno') mainColor = 0xff4400;
        if (currentSkin === 'gold') mainColor = 0xffd700;

        if (currentSkin !== 'stealth') {
            g.lineStyle(4, 0x333333);
            g.beginPath();
            g.moveTo(10, 10);
            g.lineTo(90, 90);
            g.moveTo(90, 10);
            g.lineTo(10, 90);
            g.strokePath();
        }
        g.lineStyle(2, mainColor);
        g.strokeCircle(10, 10, 12);
        g.strokeCircle(90, 10, 12);
        g.strokeCircle(10, 90, 12);
        g.strokeCircle(90, 90, 12);
        g.fillStyle(0x111111);
        g.lineStyle(3, mainColor);
        g.beginPath();
        switch (currentSkin) {
            case 'gold':
                g.moveTo(50, 10);
                g.lineTo(90, 80);
                g.lineTo(50, 60);
                g.lineTo(10, 80);
                g.lineTo(50, 10);
                break;
            case 'neon':
                g.moveTo(25, 25);
                g.lineTo(75, 25);
                g.lineTo(75, 75);
                g.lineTo(25, 75);
                g.lineTo(25, 25);
                g.moveTo(25, 25);
                g.lineTo(75, 75);
                g.moveTo(75, 25);
                g.lineTo(25, 75);
                break;
            case 'tank':
                g.moveTo(35, 15);
                g.lineTo(65, 15);
                g.lineTo(85, 35);
                g.lineTo(85, 65);
                g.lineTo(65, 85);
                g.lineTo(35, 85);
                g.lineTo(15, 65);
                g.lineTo(15, 35);
                g.moveTo(10, 40);
                g.lineTo(20, 40);
                g.lineTo(20, 60);
                g.lineTo(10, 60);
                g.lineTo(10, 40);
                g.moveTo(80, 40);
                g.lineTo(90, 40);
                g.lineTo(90, 60);
                g.lineTo(80, 60);
                g.lineTo(80, 40);
                break;
            case 'stealth':
                g.lineStyle(2, 0x000000);
                g.fillStyle(0x333333);
                g.moveTo(50, 5);
                g.lineTo(95, 95);
                g.lineTo(50, 75);
                g.lineTo(5, 95);
                break;
            case 'hacker':
                g.lineStyle(2, 0x00ff00);
                g.moveTo(50, 10);
                g.lineTo(90, 50);
                g.lineTo(50, 90);
                g.lineTo(10, 50);
                g.moveTo(50, 10);
                g.lineTo(50, 90);
                g.moveTo(10, 50);
                g.lineTo(90, 50);
                break;
            case 'inferno':
                g.moveTo(50, 5);
                g.lineTo(65, 35);
                g.lineTo(95, 50);
                g.lineTo(65, 65);
                g.lineTo(50, 95);
                g.lineTo(35, 65);
                g.lineTo(5, 50);
                g.lineTo(35, 35);
                break;
            default:
                g.moveTo(50, 20);
                g.lineTo(80, 50);
                g.lineTo(50, 80);
                g.lineTo(20, 50);
                break;
        }
        g.closePath();
        g.fillPath();
        g.strokePath();
        g.fillStyle(currentSkin === 'stealth' ? 0x00ff00 : 0xff0000);
        g.fillCircle(50, 50, 5);
        g.generateTexture('drone_icon', 100, 100);
    }

    create() {
        this.isProcessing = false;
        this.background = this.add
            .tileSprite(0, 0, this.scale.width, this.scale.height, 'cyber_grid')
            .setOrigin(0);
        let overlay = this.add.graphics();
        overlay.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 1, 1, 0, 0);
        overlay.fillRect(0, 0, this.scale.width, this.scale.height);

        this.logic = new GameLogic(6, 6, this.gameSettings);
        this.logic.initGame();

        this.laserGraphics = this.add.graphics().setDepth(25);
        this.drone = this.add.image(this.scale.width / 2, 80, 'drone_icon').setDepth(30);
        this.tweens.add({
            targets: this.drone,
            y: 90,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        const skin = localStorage.getItem('echo_equipped_skin');
        if (skin === 'gold')
            this.add
                .particles(0, 0, 'shard_cyan', {
                    follow: this.drone,
                    scale: { start: 0.5, end: 0 },
                    lifespan: 400,
                    blendMode: 'ADD',
                    tint: 0xffd700,
                    frequency: 50,
                    followOffset: { y: 30 },
                })
                .setDepth(29);
        if (skin === 'inferno')
            this.add
                .particles(0, 0, 'shard_red', {
                    follow: this.drone,
                    scale: { start: 0.8, end: 0 },
                    lifespan: 300,
                    blendMode: 'ADD',
                    tint: 0xff4400,
                    frequency: 30,
                    speedY: 100,
                    followOffset: { y: 20 },
                })
                .setDepth(29);
        if (skin === 'hacker')
            this.add
                .particles(0, 0, 'shard_cyan', {
                    follow: this.drone,
                    scale: { start: 0.4, end: 0 },
                    lifespan: 200,
                    blendMode: 'ADD',
                    tint: 0x00ff00,
                    frequency: 40,
                })
                .setDepth(29);

        this.explosionEmitter = this.add
            .particles(0, 0, 'shard_cyan', {
                speed: { min: 150, max: 350 },
                quantity: 20,
                emitting: false,
            })
            .setDepth(20);

        this.tilesGroup = this.add.group();
        const gridWidth = this.logic.cols * (this.tileSize + this.gap);
        const gridHeight = this.logic.rows * (this.tileSize + this.gap);
        const startX = (this.scale.width - gridWidth) / 2 + this.tileSize / 2;
        const startY = (this.scale.height - gridHeight) / 2 + 50;

        for (let y = 0; y < this.logic.rows; y++) {
            for (let x = 0; x < this.logic.cols; x++) {
                let tile = this.add
                    .image(
                        startX + x * (this.tileSize + this.gap),
                        startY + y * (this.tileSize + this.gap),
                        'tile_hidden'
                    )
                    .setInteractive();
                tile.gridX = x;
                tile.gridY = y;
                tile.isRevealed = false;
                tile.on('pointerdown', () => this.startScan(tile));
                tile.on('pointerup', () => this.stopScan());
                tile.on('pointerout', () => this.stopScan());
                this.tilesGroup.add(tile);
            }
        }

        this.multText = this.add
            .text(20, this.scale.height - 90, 'MNOŻNIK: x1.00', {
                font: '20px Courier',
                fill: '#00ffcc',
                fontStyle: 'bold',
            })
            .setDepth(40);
        this.payoutText = this.add
            .text(
                this.scale.width - 20,
                this.scale.height - 90,
                `WYGRANA: ${this.logic.currentPayout} 💎`,
                { font: '20px Courier', fill: '#ffd700', fontStyle: 'bold' }
            )
            .setOrigin(1, 0)
            .setDepth(40);
        this.riskText = this.add
            .text(this.scale.width / 2, this.scale.height - 30, 'RYZYKO: 0%', {
                font: '20px Courier',
                fill: '#fff',
                fontStyle: 'bold',
            })
            .setOrigin(0.5)
            .setDepth(40);
        this.statusText = this.add
            .text(20, this.scale.height - 40, 'STATUS: GOTOWY', {
                font: '18px Courier',
                fill: '#aaaaaa',
            })
            .setDepth(40);

        this.cashOutGroup = this.add
            .container(this.scale.width / 2, this.scale.height - 140)
            .setDepth(1000);

        let btnBg = this.add
            .rectangle(0, 0, 280, 60, 0x00aa00)
            .setInteractive({ useHandCursor: true });
        this.cashOutText = this.add
            .text(0, 0, '💸 WYPŁAĆ', { font: '28px Courier', fill: '#fff', fontStyle: 'bold' })
            .setOrigin(0.5);

        this.cashOutGroup.add([btnBg, this.cashOutText]);
        this.cashOutGroup.setVisible(false);

        btnBg.on('pointerdown', () => this.cashOut());
        btnBg.on('pointerover', () => btnBg.setFillStyle(0x00ff00));
        btnBg.on('pointerout', () => btnBg.setFillStyle(0x00aa00));

        this.updateHUD();
    }

    updateHUD() {
        this.multText.setText(`MNOŻNIK: x${this.logic.currentMultiplier.toFixed(2)}`);
        this.payoutText.setText(`WYGRANA: ${this.logic.currentPayout} 💎`);

        let risk = this.logic.getNextDeathChance();
        this.riskText.setText(`SZANSA NA ZGON: ${risk}%`);
        if (risk < 20) this.riskText.setColor('#00ff00');
        else if (risk < 50) this.riskText.setColor('#ffff00');
        else this.riskText.setColor('#ff0000');

        if (this.logic.currentMultiplier > 1.0 && !this.logic.isGameOver && !this.isProcessing) {
            this.cashOutGroup.setVisible(true);
            this.cashOutText.setText(`💸 WYPŁAĆ ${this.logic.currentPayout}`);
        } else {
            this.cashOutGroup.setVisible(false);
        }
    }

    cashOut() {
        if (this.isProcessing) return;
        this.isProcessing = true;

        let currentCredits = parseInt(localStorage.getItem('echo_credits') || 0);
        let winAmount = this.logic.currentPayout;
        localStorage.setItem('echo_credits', currentCredits + winAmount);

        // === ZAPISZ HIGHSCORE ===
        let currentHighscore = parseInt(localStorage.getItem('echo_highscore') || 0);
        if (winAmount > currentHighscore) {
            localStorage.setItem('echo_highscore', winAmount);
        }

        this.cashOutGroup.setVisible(false);
        this.statusText.setText('WYPŁACONO!');

        let winLabel = this.add
            .text(this.scale.width / 2, this.scale.height / 2, `+${winAmount} 💎`, {
                font: '60px Courier',
                fill: '#00ff00',
                stroke: '#000',
                strokeThickness: 6,
            })
            .setOrigin(0.5)
            .setDepth(2000);

        this.tweens.add({
            targets: winLabel,
            y: winLabel.y - 100,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
        });

        this.time.delayedCall(1000, () => {
            this.scene.start('MenuScene');
        });
    }

    update(t, d) {
        if (this.isProcessing) return;
        this.background.tilePositionY -= 0.5;
        this.laserGraphics.clear();
        if (this.isHolding && this.activeTile && !this.activeTile.isRevealed) {
            this.holdTimer += d;
            if (this.holdTimer >= this.holdTime) this.completeScan();
            const angle = Phaser.Math.Angle.Between(
                this.drone.x,
                this.drone.y,
                this.activeTile.x,
                this.activeTile.y
            );
            this.drone.setRotation(angle + Math.PI / 2);
            const lw = Phaser.Math.Between(2, 6);
            this.laserGraphics.lineStyle(lw, 0x00ffcc, 0.8);
            this.laserGraphics.lineBetween(
                this.drone.x,
                this.drone.y,
                this.activeTile.x,
                this.activeTile.y
            );
        } else {
            this.drone.rotation = Phaser.Math.Angle.RotateTo(this.drone.rotation, 0, 0.05);
        }
    }

    startScan(t) {
        if (!this.isProcessing && !t.isRevealed && !this.logic.isGameOver) {
            this.isHolding = true;
            this.activeTile = t;
            this.holdTimer = 0;
            this.statusText.setText('WIERCENIE...');
        }
    }
    stopScan() {
        this.isHolding = false;
        this.activeTile = null;
        this.laserGraphics.clear();
        if (!this.logic.isGameOver && !this.isProcessing) this.statusText.setText('STATUS: GOTOWY');
    }
    completeScan() {
        this.isHolding = false;
        this.laserGraphics.clear();
        const r = this.logic.scanCell(this.activeTile.gridX, this.activeTile.gridY);
        this.handleScanResult(this.activeTile, r);
    }
    showFloatingText(x, y, message, color) {
        let text = this.add
            .text(x, y, message, {
                font: '24px Courier',
                fill: color,
                stroke: '#000',
                strokeThickness: 4,
            })
            .setOrigin(0.5)
            .setDepth(50);
        this.tweens.add({
            targets: text,
            y: y - 80,
            alpha: 0,
            duration: 1500,
            ease: 'Power1',
            onComplete: () => text.destroy(),
        });
    }

    // --- NOWA FUNKCJA: ODKRYJ CAŁĄ MAPĘ ---
    revealMap() {
        this.tilesGroup.getChildren().forEach(tile => {
            if (!tile.isRevealed) {
                // Pobieramy prawdziwy typ z logiki
                const type = this.logic.grid[tile.gridY * this.logic.cols + tile.gridX];

                tile.setVisible(false); // Ukryj zakrywacz

                // Pokaż co tam było (w wersji wyblakłej, żeby odróżnić od tego w co kliknąłeś)
                let iconKey = 'icon_gem_small';
                let alpha = 0.3; // Ciemne

                if (type === CELL_TYPE.ANOMALY) {
                    iconKey = 'icon_virus';
                    alpha = 0.5;
                } else if (type === CELL_TYPE.GOLDEN_WORM) {
                    iconKey = 'icon_worm_gold';
                }

                this.add.image(tile.x, tile.y, iconKey).setScale(0.8).setAlpha(alpha).setDepth(5);
            }
        });
    }

    handleScanResult(tile, result) {
        if (result.status === 'ALREADY_REVEALED') return;
        tile.isRevealed = true;
        tile.setVisible(false);

        let iconKey = 'icon_gem_small';
        if (result.status === 'DEAD') iconKey = 'icon_virus';
        else if (result.status === 'MINIGAME') iconKey = 'icon_worm_gold';

        let icon = this.add.image(tile.x, tile.y, iconKey).setScale(0).setDepth(10);
        this.tweens.add({ targets: icon, scaleX: 0.8, scaleY: 0.8, duration: 300 });

        if (result.status === 'MINIGAME') {
            this.isProcessing = true;
            this.cashOutGroup.setVisible(false);
            this.statusText.setText('ZŁOTA ANOMALIA!');
            this.statusText.setColor('#ffd700');
            this.tweens.add({ targets: icon, angle: 360, duration: 1000, repeat: -1 });
            this.time.delayedCall(1500, () => this.scene.start('MinigameScene'));
            return;
        }

        if (result.status === 'DEAD') {
            this.isProcessing = true;
            this.explosionEmitter.setTexture('shard_red');
            this.explosionEmitter.emitParticleAt(tile.x, tile.y, 30);
            this.cameras.main.shake(600, 0.03);
            this.cashOutGroup.setVisible(false);
            this.statusText.setText('ZAGROŻENIE! ZGON!');
            this.statusText.setColor('#ff0000');

            // ODKRYCIE MAPY
            this.revealMap();

            // === ZAPISZ WYNIK (mimo że przegrałeś, liczy się postęp) ===
            let currentTotalMB = parseInt(localStorage.getItem('echo_total_score') || 0);
            let sessionScore =
                this.logic.currentMultiplier > 1
                    ? Math.floor(this.logic.currentMultiplier * 10)
                    : 0; // Przeliczenie na MB
            localStorage.setItem('echo_total_score', currentTotalMB + sessionScore);

            this.time.delayedCall(2500, () => this.scene.start('MenuScene'));
        } else {
            this.explosionEmitter.setTexture('shard_cyan');
            this.explosionEmitter.emitParticleAt(tile.x, tile.y, 30);
            this.showFloatingText(tile.x, tile.y, `x${result.multiplier.toFixed(2)}`, '#00ffcc');
            this.statusText.setText('CZYSTO');
            this.statusText.setColor('#00ffcc');
        }
        this.updateHUD();
    }
}