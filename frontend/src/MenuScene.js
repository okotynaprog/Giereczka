// src/MenuScene.js - AUTO-SYNC BEZ PRZYCISKU
import { apiService } from './ApiService.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;

        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x050505).setOrigin(0);

        // TYTUŁ (responsywny)
        const titleSize = Math.min(80, this.scale.width / 8);
        const subtitleSize = Math.min(24, this.scale.width / 25);

        this.add
            .text(centerX, Math.min(100, centerY - 180), 'ECHO', {
                font: `${titleSize}px Courier`,
                fill: '#00ffcc',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        this.add
            .text(centerX, Math.min(160, centerY - 110), 'VOID SCAVENGER', {
                font: `${subtitleSize}px Courier`,
                fill: '#ffffff',
                letterSpacing: 4,
            })
            .setOrigin(0.5);

        // KREDYTY
        if (!localStorage.getItem('echo_credits')) localStorage.setItem('echo_credits', 1000);
        let credits = parseInt(localStorage.getItem('echo_credits') || 0);
        this.creditsText = this.add
            .text(centerX, Math.min(220, centerY - 50), `PORTFEL: ${credits} 💎`, {
                font: '28px Courier',
                fill: '#ff00ff',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        // PANEL UŻYTKOWNIKA
        this.createUserPanel(centerX, Math.min(270, centerY - 10));

        // FORMULARZ STAWKI
        const formY = Math.max(320, centerY + 40);
        this.add
            .text(centerX, formY, 'TWOJA STAWKA 💎:', {
                font: '16px Courier',
                fill: '#888',
            })
            .setOrigin(0.5);

        const inputWidth = Math.min(150, this.scale.width - 200);
        const inputHTML = `<input type="number" id="betInput" value="100" min="1" max="${credits}" 
            style="font-family:'Courier New';font-size:24px;padding:5px;background:#111;
            color:#00ffcc;border:2px solid #00ffcc;width:${inputWidth}px;text-align:center;outline:none;">`;
        this.add.dom(centerX, formY + 30).createFromHTML(inputHTML);

        // SUWAK RYZYKA
        this.createRiskSlider(centerX, formY + 110);

        // PRZYCISK START
        this.createStartButton(centerX, formY + 210, credits);

        // DOLNE PRZYCISKI
        this.createBottomButtons(centerX);

        // AUTO-SYNC w tle (zawsze)
        if (apiService.isLoggedIn()) {
            this.autoSync();
        }
    }

    createUserPanel(centerX, y) {
        const panelWidth = Math.min(450, this.scale.width - 80);
        const panelHeight = 80;

        // TŁO PANELU
        const panel = this.add
            .rectangle(centerX, y, panelWidth, panelHeight, 0x111111)
            .setStrokeStyle(2, 0x00ffcc);

        if (apiService.isLoggedIn()) {
            const user = apiService.getCurrentUser();

            // AWATAR (ikona)
            this.add
                .text(centerX - panelWidth / 2 + 40, y, '👤', {
                    font: '40px Courier',
                })
                .setOrigin(0.5);

            // NAZWA UŻYTKOWNIKA
            this.usernameText = this.add
                .text(centerX - panelWidth / 2 + 100, y - 15, user.username, {
                    font: '20px Courier',
                    fill: '#00ff00',
                    fontStyle: 'bold',
                })
                .setOrigin(0, 0.5);

            // STATUS
            this.statusText = this.add
                .text(centerX - panelWidth / 2 + 100, y + 10, 'Online', {
                    font: '14px Courier',
                    fill: '#888',
                })
                .setOrigin(0, 0.5);

            // PRZYCISK LOGOUT (SAM, NA PRAWO)
            const logoutBtn = this.add
                .rectangle(centerX + panelWidth / 2 - 30, y, 50, 50, 0xaa0000)
                .setInteractive({ useHandCursor: true });

            const logoutIcon = this.add
                .text(centerX + panelWidth / 2 - 30, y, '🚪', {
                    font: '24px Courier',
                })
                .setOrigin(0.5);

            logoutBtn.on('pointerover', () => {
                logoutBtn.setFillStyle(0xff0000);
                logoutIcon.setScale(1.2);
            });

            logoutBtn.on('pointerout', () => {
                logoutBtn.setFillStyle(0xaa0000);
                logoutIcon.setScale(1);
            });

            logoutBtn.on('pointerdown', () => {
                // Animacja wylogowania
                this.tweens.add({
                    targets: [panel, this.usernameText, this.statusText, logoutBtn, logoutIcon],
                    alpha: 0,
                    scale: 0,
                    duration: 300,
                    ease: 'Back.in',
                    onComplete: () => {
                        apiService.logout();
                        this.scene.restart();
                    },
                });
            });
        } else {
            // TRYB OFFLINE
            this.add
                .text(centerX - panelWidth / 2 + 40, y, '⚠️', {
                    font: '40px Courier',
                })
                .setOrigin(0.5);

            this.add
                .text(centerX - panelWidth / 2 + 100, y - 15, 'TRYB OFFLINE', {
                    font: '20px Courier',
                    fill: '#ff8800',
                    fontStyle: 'bold',
                })
                .setOrigin(0, 0.5);

            this.add
                .text(centerX - panelWidth / 2 + 100, y + 10, 'Wyniki nie są zapisywane', {
                    font: '14px Courier',
                    fill: '#888',
                })
                .setOrigin(0, 0.5);

            // PRZYCISK ZALOGUJ
            const loginBtn = this.add
                .rectangle(centerX + panelWidth / 2 - 80, y, 130, 50, 0x0066aa)
                .setInteractive({ useHandCursor: true });

            const loginText = this.add
                .text(centerX + panelWidth / 2 - 80, y, '🔓 ZALOGUJ', {
                    font: '16px Courier',
                    fill: '#fff',
                    fontStyle: 'bold',
                })
                .setOrigin(0.5);

            loginBtn.on('pointerover', () => loginBtn.setFillStyle(0x0088ff));
            loginBtn.on('pointerout', () => loginBtn.setFillStyle(0x0066aa));
            loginBtn.on('pointerdown', () => this.scene.start('LoginScene'));
        }
    }

    async autoSync() {
        // Automatyczna synchronizacja w tle - bez żadnych komunikatów
        if (!apiService.isLoggedIn()) return;

        try {
            const result = await apiService.syncPlayerData();

            // Cicho zaktualizuj kredyty
            localStorage.setItem('echo_credits', result.data.credits);
            let credits = result.data.credits;
            this.creditsText.setText(`PORTFEL: ${credits} 💎`);

            // Opcjonalnie: małe powiadomienie że wszystko OK
            if (this.statusText) {
                this.statusText.setText('✓ Zsynchronizowano');
                this.statusText.setColor('#00ff00');

                this.time.delayedCall(2000, () => {
                    if (this.statusText) {
                        this.statusText.setText('Online');
                        this.statusText.setColor('#888');
                    }
                });
            }
        } catch (error) {
            console.warn('Auto-sync failed:', error);
            // Cicho - nie denerwujemy użytkownika komunikatem
        }
    }

    createRiskSlider(centerX, sliderY) {
        this.anomaliesCount = 5;
        const minAnomalies = 1;
        const maxAnomalies = 35;

        const sliderWidth = Math.min(300, this.scale.width - 150);

        this.add
            .text(centerX, sliderY - 25, 'LICZBA ANOMALII:', {
                font: '16px Courier',
                fill: '#888',
            })
            .setOrigin(0.5);

        this.add.rectangle(centerX, sliderY, sliderWidth, 10, 0x333333).setOrigin(0.5);

        let handle = this.add
            .rectangle(centerX, sliderY, 30, 30, 0x00ffcc)
            .setOrigin(0.5)
            .setInteractive({ draggable: true });

        this.riskText = this.add
            .text(centerX, sliderY + 30, '', {
                font: '22px Courier',
                fill: '#fff',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        const updateRiskDisplay = () => {
            let safeCells = 36 - this.anomaliesCount;
            let multiplier = safeCells > 0 ? (36 / safeCells) * 0.99 : 0;

            let color = '#00ff00';
            if (this.anomaliesCount > 5) color = '#00ffff';
            if (this.anomaliesCount > 10) color = '#ffff00';
            if (this.anomaliesCount > 15) color = '#ff8800';
            if (this.anomaliesCount > 25) color = '#ff0000';

            this.riskText.setText(`${this.anomaliesCount} (START: x${multiplier.toFixed(2)})`);
            this.riskText.setColor(color);
            handle.setFillStyle(parseInt(color.replace('#', '0x')));
        };

        let startPercent = (this.anomaliesCount - minAnomalies) / (maxAnomalies - minAnomalies);
        handle.x = centerX - sliderWidth / 2 + startPercent * sliderWidth;
        updateRiskDisplay();

        handle.on('drag', (pointer, dragX) => {
            const leftBound = centerX - sliderWidth / 2;
            const rightBound = centerX + sliderWidth / 2;

            if (dragX < leftBound) dragX = leftBound;
            if (dragX > rightBound) dragX = rightBound;
            handle.x = dragX;

            let percent = (dragX - leftBound) / sliderWidth;
            this.anomaliesCount = Math.round(
                minAnomalies + percent * (maxAnomalies - minAnomalies)
            );
            updateRiskDisplay();
        });
    }

    createStartButton(centerX, btnY, credits) {
        const btnWidth = Math.min(320, this.scale.width - 80);

        let startBtnBg = this.add
            .rectangle(centerX, btnY, btnWidth, 60, 0x111111)
            .setStrokeStyle(3, 0x00ffcc)
            .setInteractive({ useHandCursor: true });

        let startBtnTxt = this.add
            .text(centerX, btnY, 'GRAJ', {
                font: '32px Courier',
                fill: '#00ffcc',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        startBtnBg.on('pointerover', () => {
            startBtnBg.setFillStyle(0x00ffcc);
            startBtnTxt.setColor('#000');
        });

        startBtnBg.on('pointerout', () => {
            startBtnBg.setFillStyle(0x111111);
            startBtnTxt.setColor('#00ffcc');
        });

        startBtnBg.on('pointerdown', () => {
            const inputEl = document.getElementById('betInput');
            let betValue = parseInt(inputEl.value);

            if (isNaN(betValue) || betValue <= 0) {
                alert('Wpisz stawkę!');
                return;
            }

            if (credits >= betValue) {
                credits -= betValue;
                localStorage.setItem('echo_credits', credits);
                this.scene.start('GameScene', {
                    anomalyCount: this.anomaliesCount,
                    bet: betValue,
                });
            } else {
                this.cameras.main.shake(100);
                alert('Brak środków!');
            }
        });
    }

    createBottomButtons(centerX) {
        const btnY = Math.min(this.scale.height - 50, this.scale.height - 40);
        const spacing = Math.min(160, this.scale.width / 4);

        // SKLEP
        let shopBtn = this.add
            .text(centerX - spacing, btnY, '[ SKLEP ]', {
                font: '20px Courier',
                fill: '#fff',
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        shopBtn.on('pointerover', () => shopBtn.setColor('#00ffcc'));
        shopBtn.on('pointerout', () => shopBtn.setColor('#fff'));
        shopBtn.on('pointerdown', () => this.scene.start('ShopScene'));

        // LEADERBOARD
        let leaderBtn = this.add
            .text(centerX, btnY, '[ RANKING ]', {
                font: '20px Courier',
                fill: '#00ffcc',
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        leaderBtn.on('pointerover', () => leaderBtn.setColor('#00ff00'));
        leaderBtn.on('pointerout', () => leaderBtn.setColor('#00ffcc'));
        leaderBtn.on('pointerdown', () => this.scene.start('LeaderboardScene'));

        // DODAJ KASĘ (DEV)
        let buyBtn = this.add
            .text(centerX + spacing, btnY, '[ + KASA ]', {
                font: '20px Courier',
                fill: '#ff00ff',
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        buyBtn.on('pointerover', () => buyBtn.setColor('#ff66ff'));
        buyBtn.on('pointerout', () => buyBtn.setColor('#ff00ff'));
        buyBtn.on('pointerdown', () => {
            let credits = parseInt(localStorage.getItem('echo_credits') || 0);
            credits += 1000;
            localStorage.setItem('echo_credits', credits);
            this.creditsText.setText(`PORTFEL: ${credits} 💎`);
        });
    }
}
