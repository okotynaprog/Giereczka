// src/LoginScene.js - POPRAWIONA WERSJA
import { apiService } from './ApiService.js';

export class LoginScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LoginScene' });
    }

    create() {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;

        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x050505).setOrigin(0);

        // TYTUŁ
        this.add
            .text(centerX, Math.min(120, centerY - 220), 'ECHO', {
                font: '80px Courier',
                fill: '#00ffcc',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        this.add
            .text(centerX, Math.min(180, centerY - 150), 'VOID SCAVENGER', {
                font: '24px Courier',
                fill: '#ffffff',
                letterSpacing: 4,
            })
            .setOrigin(0.5);

        // STATUS
        this.statusText = this.add
            .text(centerX, Math.min(230, centerY - 100), '', {
                font: '16px Courier',
                fill: '#ff0000',
            })
            .setOrigin(0.5);

        // TRYB: LOGIN / REGISTER
        this.isRegisterMode = false;

        // FORMULARZ
        this.createForm(centerX, centerY);

        // PRZYCISKI
        this.createButtons(centerX, centerY);

        // OFFLINE MODE
        this.createOfflineButton(centerX);

        // Auto-sprawdzenie czy zalogowany
        if (apiService.isLoggedIn()) {
            this.statusText.setText('Zalogowany jako: ' + apiService.getCurrentUser().username);
            this.statusText.setColor('#00ff00');
            this.time.delayedCall(1000, () => this.scene.start('MenuScene'));
        }
    }

    createForm(centerX, centerY) {
        const formY = Math.max(280, centerY - 20);
        const inputWidth = Math.min(300, this.scale.width - 100);

        // USERNAME
        this.usernameLabel = this.add
            .text(centerX, formY - 40, 'NAZWA UŻYTKOWNIKA:', {
                font: '14px Courier',
                fill: '#888',
            })
            .setOrigin(0.5);

        const usernameHTML = `<input type="text" id="usernameInput" placeholder="username" 
            style="font-family:'Courier New';font-size:18px;padding:8px;background:#111;
            color:#00ffcc;border:2px solid #00ffcc;width:${inputWidth}px;text-align:center;outline:none;">`;

        this.usernameField = this.add.dom(centerX, formY - 10).createFromHTML(usernameHTML);

        // PASSWORD
        this.passwordLabel = this.add
            .text(centerX, formY + 30, 'HASŁO:', {
                font: '14px Courier',
                fill: '#888',
            })
            .setOrigin(0.5);

        const passwordHTML = `<input type="password" id="passwordInput" placeholder="••••••••" 
            style="font-family:'Courier New';font-size:18px;padding:8px;background:#111;
            color:#00ffcc;border:2px solid #00ffcc;width:${inputWidth}px;text-align:center;outline:none;">`;

        this.passwordField = this.add.dom(centerX, formY + 60).createFromHTML(passwordHTML);

        // EMAIL (opcjonalnie dla rejestracji) - UKRYTY DOMYŚLNIE
        this.emailLabel = this.add
            .text(centerX, formY + 100, 'EMAIL (opcjonalnie):', {
                font: '14px Courier',
                fill: '#888',
            })
            .setOrigin(0.5);
        this.emailLabel.setVisible(false); // UKRYJ LABEL

        const emailHTML = `<input type="email" id="emailInput" placeholder="email@example.com" 
            style="font-family:'Courier New';font-size:18px;padding:8px;background:#111;
            color:#00ffcc;border:2px solid #00ffcc;width:${inputWidth}px;text-align:center;outline:none;">`;

        this.emailField = this.add.dom(centerX, formY + 130).createFromHTML(emailHTML);
        this.emailField.setVisible(false);
    }

    createButtons(centerX, centerY) {
        const btnY = Math.max(500, centerY + 150);
        const btnWidth = Math.min(320, this.scale.width - 80);

        // PRZYCISK GŁÓWNY (LOGIN/REGISTER)
        this.mainBtn = this.add
            .rectangle(centerX, btnY, btnWidth, 60, 0x00aa00)
            .setInteractive({ useHandCursor: true });

        this.mainBtnText = this.add
            .text(centerX, btnY, 'ZALOGUJ SIĘ', {
                font: '24px Courier',
                fill: '#fff',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        this.mainBtn.on('pointerover', () => this.mainBtn.setFillStyle(0x00ff00));
        this.mainBtn.on('pointerout', () => this.mainBtn.setFillStyle(0x00aa00));
        this.mainBtn.on('pointerdown', () => this.handleSubmit());

        // PRZEŁĄCZNIK (Nie masz konta? / Masz konto?)
        this.toggleBtn = this.add
            .text(centerX, btnY + 70, 'Nie masz konta? ZAREJESTRUJ SIĘ', {
                font: '16px Courier',
                fill: '#00ffcc',
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.toggleBtn.on('pointerover', () => this.toggleBtn.setColor('#00ff00'));
        this.toggleBtn.on('pointerout', () => this.toggleBtn.setColor('#00ffcc'));
        this.toggleBtn.on('pointerdown', () => this.toggleMode());
    }

    createOfflineButton(centerX) {
        const btnY = Math.min(this.scale.height - 50, this.scale.height - 40);

        this.offlineBtn = this.add
            .text(centerX, btnY, '[ GRAJ BEZ LOGOWANIA ]', {
                font: '16px Courier',
                fill: '#888',
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.offlineBtn.on('pointerover', () => this.offlineBtn.setColor('#fff'));
        this.offlineBtn.on('pointerout', () => this.offlineBtn.setColor('#888'));
        this.offlineBtn.on('pointerdown', () => {
            localStorage.setItem('echo_offline_mode', 'true');
            this.scene.start('MenuScene');
        });
    }

    toggleMode() {
        this.isRegisterMode = !this.isRegisterMode;

        if (this.isRegisterMode) {
            this.mainBtnText.setText('ZAREJESTRUJ SIĘ');
            this.toggleBtn.setText('Masz konto? ZALOGUJ SIĘ');
            this.emailField.setVisible(true);
            this.emailLabel.setVisible(true); // POKAŻ LABEL
        } else {
            this.mainBtnText.setText('ZALOGUJ SIĘ');
            this.toggleBtn.setText('Nie masz konta? ZAREJESTRUJ SIĘ');
            this.emailField.setVisible(false);
            this.emailLabel.setVisible(false); // UKRYJ LABEL
        }

        this.statusText.setText('');
    }

    async handleSubmit() {
        const username = document.getElementById('usernameInput').value.trim();
        const password = document.getElementById('passwordInput').value.trim();
        const email = document.getElementById('emailInput').value.trim();

        if (!username || !password) {
            this.showError('Wypełnij wszystkie pola!');
            return;
        }

        this.statusText.setText('Łączenie...');
        this.statusText.setColor('#ffff00');

        try {
            if (this.isRegisterMode) {
                await apiService.register(username, password, email || null);
                this.showSuccess('Rejestracja udana!');
            } else {
                await apiService.login(username, password);
                this.showSuccess('Zalogowano!');
            }

            this.time.delayedCall(1000, () => this.scene.start('MenuScene'));
        } catch (error) {
            this.showError(error.message);
        }
    }

    showError(message) {
        this.statusText.setText(message);
        this.statusText.setColor('#ff0000');
        this.cameras.main.shake(100);
    }

    showSuccess(message) {
        this.statusText.setText(message);
        this.statusText.setColor('#00ff00');
    }

    // RESPONSYWNOŚĆ - Aktualizuj przy zmianie rozmiaru
    resize(gameSize) {
        // Phaser automatycznie wywołuje to przy zmianie
        this.scene.restart();
    }
}
