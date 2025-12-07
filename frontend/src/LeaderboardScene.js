// src/LeaderboardScene.js
import { apiService } from './ApiService.js';

export class LeaderboardScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LeaderboardScene' });
    }

    create() {
        const centerX = this.scale.width / 2;

        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x050505).setOrigin(0);
        this.add
            .grid(0, 0, this.scale.width, this.scale.height, 40, 40, 0x050505, 0, 0x111111, 0.2)
            .setOrigin(0);

        // TYTUŁ
        this.add
            .text(centerX, 40, '🏆 TABELA WYNIKÓW', {
                font: '32px Courier',
                fill: '#ffd700',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        // STATUS ŁADOWANIA
        this.statusText = this.add
            .text(centerX, 100, 'Ładowanie...', {
                font: '18px Courier',
                fill: '#00ffcc',
            })
            .setOrigin(0.5);

        // KONTENER NA LISTĘ
        this.leaderboardContainer = this.add.container(0, 0);

        // POBIERZ DANE
        this.loadLeaderboard();

        // PRZYCISK POWROTU
        let backBtn = this.add
            .rectangle(centerX, this.scale.height - 40, 300, 50, 0x333333)
            .setInteractive({ useHandCursor: true });

        this.add
            .text(centerX, this.scale.height - 40, 'POWRÓT', {
                fill: '#fff',
                fontSize: '20px',
            })
            .setOrigin(0.5);

        backBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    }

    async loadLeaderboard() {
        try {
            const leaderboard = await apiService.getLeaderboard();

            this.statusText.setVisible(false);
            this.displayLeaderboard(leaderboard);
        } catch (error) {
            this.statusText.setText('❌ Błąd połączenia z serwerem');
            this.statusText.setColor('#ff0000');
            console.error('Leaderboard error:', error);
        }
    }

    displayLeaderboard(data) {
        const centerX = this.scale.width / 2;
        let startY = 140;
        const gap = 55;

        if (data.length === 0) {
            this.add
                .text(centerX, startY, 'Brak wyników', {
                    font: '20px Courier',
                    fill: '#888',
                })
                .setOrigin(0.5);
            return;
        }

        // NAGŁÓWEK TABELI
        this.add
            .text(centerX - 180, startY - 20, 'MIEJSCE', {
                font: '14px Courier',
                fill: '#888',
            })
            .setOrigin(0, 0.5);

        this.add
            .text(centerX - 60, startY - 20, 'GRACZ', {
                font: '14px Courier',
                fill: '#888',
            })
            .setOrigin(0, 0.5);

        this.add
            .text(centerX + 120, startY - 20, 'WYNIK', {
                font: '14px Courier',
                fill: '#888',
            })
            .setOrigin(1, 0.5);

        // WYŚWIETL TOP 10
        data.forEach((entry, index) => {
            const y = startY + index * gap;
            const rank = index + 1;

            // MEDAL dla TOP 3
            let medalIcon = '';
            let medalColor = '#ffffff';

            if (rank === 1) {
                medalIcon = '🥇';
                medalColor = '#ffd700';
            } else if (rank === 2) {
                medalIcon = '🥈';
                medalColor = '#c0c0c0';
            } else if (rank === 3) {
                medalIcon = '🥉';
                medalColor = '#cd7f32';
            }

            // TŁO
            const bg = this.add
                .rectangle(centerX, y, 500, 45, 0x111111)
                .setStrokeStyle(1, parseInt(medalColor.replace('#', '0x')));
            this.leaderboardContainer.add(bg);

            // MIEJSCE
            const rankText = this.add
                .text(centerX - 180, y, medalIcon ? medalIcon : `#${rank}`, {
                    font: '24px Courier',
                    fill: medalColor,
                    fontStyle: 'bold',
                })
                .setOrigin(0, 0.5);
            this.leaderboardContainer.add(rankText);

            // NAZWA GRACZA
            const nameText = this.add
                .text(centerX - 60, y, entry.username, {
                    font: '20px Courier',
                    fill: '#00ffcc',
                })
                .setOrigin(0, 0.5);
            this.leaderboardContainer.add(nameText);

            // WYNIK
            const scoreText = this.add
                .text(centerX + 120, y, `${entry.high_score_session} MB`, {
                    font: '20px Courier',
                    fill: '#ff00ff',
                    fontStyle: 'bold',
                })
                .setOrigin(1, 0.5);
            this.leaderboardContainer.add(scoreText);

            // Animacja pojawienia się
            bg.setAlpha(0);
            rankText.setAlpha(0);
            nameText.setAlpha(0);
            scoreText.setAlpha(0);

            this.tweens.add({
                targets: [bg, rankText, nameText, scoreText],
                alpha: 1,
                duration: 300,
                delay: index * 100,
                ease: 'Power2',
            });
        });

        // TWOJA POZYCJA (jeśli zalogowany)
        if (apiService.isLoggedIn()) {
            const currentUser = apiService.getCurrentUser();
            const userEntry = data.find(e => e.username === currentUser.username);

            if (userEntry) {
                const userRank = data.indexOf(userEntry) + 1;

                this.add
                    .text(centerX, this.scale.height - 100, `TWOJA POZYCJA: #${userRank}`, {
                        font: '20px Courier',
                        fill: '#00ff00',
                        fontStyle: 'bold',
                    })
                    .setOrigin(0.5);
            }
        }
    }
}
