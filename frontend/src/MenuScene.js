export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;

        // TŁO
        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x050505).setOrigin(0);

        // TYTUŁ
        this.add
            .text(centerX, centerY - 160, 'ECHO', {
                font: '80px Courier',
                fill: '#00ffcc',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);
        this.add
            .text(centerX, centerY - 90, 'VOID SCAVENGER', {
                font: '24px Courier',
                fill: '#ffffff',
                letterSpacing: 4,
            })
            .setOrigin(0.5);

        // KREDYTY
        let credits = parseInt(localStorage.getItem('echo_credits') || 0);
        this.creditsText = this.add
            .text(centerX, centerY - 30, `CREDITS: ${credits} 💎`, {
                font: '22px Courier',
                fill: '#ff00ff',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        // --- BUTTON: KUP WALUTĘ ---
        let buyBtnBg = this.add
            .rectangle(centerX, centerY + 20, 280, 40, 0xff00ff)
            .setInteractive({ useHandCursor: true });
        let buyBtnTxt = this.add
            .text(centerX, centerY + 20, '+ BUY 1000 ($4.99)', {
                font: '18px Courier',
                fill: '#000',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        buyBtnBg.on('pointerdown', () => {
            credits += 1000;
            localStorage.setItem('echo_credits', credits);
            this.creditsText.setText(`CREDITS: ${credits} 💎`);
            this.tweens.add({ targets: this.creditsText, scale: 1.5, duration: 100, yoyo: true });
        });

        // --- BUTTON: SKLEP ---
        let shopBtnBg = this.add
            .rectangle(centerX, centerY + 80, 280, 50, 0x00ffcc)
            .setInteractive({ useHandCursor: true });
        let shopBtnTxt = this.add
            .text(centerX, centerY + 80, '[ DRONE SHOP ]', {
                font: '24px Courier',
                fill: '#000000',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        shopBtnBg.on('pointerdown', () => this.scene.start('ShopScene'));
        this.tweens.add({
            targets: [shopBtnBg, shopBtnTxt],
            scale: 1.05,
            duration: 600,
            yoyo: true,
            repeat: -1,
        });

        // EKWIPUNEK
        let totalLoot = localStorage.getItem('echo_total_score') || 0;
        this.add
            .text(centerX, centerY + 140, `DATA STORAGE: ${totalLoot} MB`, {
                font: '18px Courier',
                fill: '#ffd700',
                backgroundColor: '#222222',
                padding: { x: 10, y: 5 },
            })
            .setOrigin(0.5);

        // --- BUTTON: START (Otwiera Popup) ---
        let startBtnBg = this.add
            .rectangle(centerX, centerY + 220, 300, 60, 0x111111)
            .setStrokeStyle(2, 0x00ffcc)
            .setInteractive({ useHandCursor: true });
        let startBtnTxt = this.add
            .text(centerX, centerY + 220, '[ INITIALIZE ]', {
                font: '28px Courier',
                fill: '#00ffcc',
            })
            .setOrigin(0.5);

        startBtnBg.on(
            'pointerover',
            () => startBtnBg.setFillStyle(0x00ffcc) && startBtnTxt.setColor('#000')
        );
        startBtnBg.on(
            'pointerout',
            () => startBtnBg.setFillStyle(0x111111) && startBtnTxt.setColor('#00ffcc')
        );

        // ZMIANA: Kliknięcie otwiera popup zamiast startować grę
        startBtnBg.on('pointerdown', () => {
            this.riskGroup.setVisible(true);
        });

        // --- GENEROWANIE POPUPU KONFIGURACJI ---
        this.createRiskPopup(centerX, centerY);
    }

    createRiskPopup(centerX, centerY) {
        this.riskGroup = this.add.group();
        this.riskLevel = 6; // Domyślna wartość

        // 1. Blokada tła (żeby nie klikać w menu pod spodem)
        let blocker = this.add
            .rectangle(centerX, centerY, this.scale.width, this.scale.height, 0x000000, 0.9)
            .setInteractive();

        // 2. Okno
        let windowBg = this.add
            .rectangle(centerX, centerY, 380, 350, 0x111111)
            .setStrokeStyle(4, 0x00ffcc);

        // 3. Tytuł
        let title = this.add
            .text(centerX, centerY - 130, 'MISSION CONFIG', {
                font: '28px Courier',
                fill: '#00ffcc',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        let desc = this.add
            .text(centerX, centerY - 90, 'SELECT THREAT LEVEL', {
                font: '16px Courier',
                fill: '#aaaaaa',
            })
            .setOrigin(0.5);

        // --- SELEKTOR RYZYKA ---

        // Tekst wyświetlający poziom
        this.riskText = this.add
            .text(centerX, centerY - 20, `VIRUSES: 6\n(x1.4 REWARD)`, {
                font: '24px Courier',
                fill: '#ffffff',
                align: 'center',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        // Przycisk [-]
        let btnMinusBg = this.add
            .rectangle(centerX - 100, centerY - 20, 60, 60, 0x333333)
            .setInteractive({ useHandCursor: true });
        let btnMinusTxt = this.add
            .text(centerX - 100, centerY - 20, '-', { font: '40px Courier', fill: '#fff' })
            .setOrigin(0.5);

        btnMinusBg.on('pointerdown', () => {
            this.changeRisk(-1);
            // Efekt wciśnięcia
            this.tweens.add({
                targets: [btnMinusBg, btnMinusTxt],
                scale: 0.9,
                yoyo: true,
                duration: 50,
            });
        });

        // Przycisk [+]
        let btnPlusBg = this.add
            .rectangle(centerX + 100, centerY - 20, 60, 60, 0x333333)
            .setInteractive({ useHandCursor: true });
        let btnPlusTxt = this.add
            .text(centerX + 100, centerY - 20, '+', { font: '40px Courier', fill: '#fff' })
            .setOrigin(0.5);

        btnPlusBg.on('pointerdown', () => {
            this.changeRisk(1);
            this.tweens.add({
                targets: [btnPlusBg, btnPlusTxt],
                scale: 0.9,
                yoyo: true,
                duration: 50,
            });
        });

        // --- PRZYCISK START (LAUNCH) ---
        let launchBtnBg = this.add
            .rectangle(centerX, centerY + 80, 250, 60, 0x00ff00)
            .setInteractive({ useHandCursor: true });
        let launchBtnTxt = this.add
            .text(centerX, centerY + 80, '[ LAUNCH ]', {
                font: '28px Courier',
                fill: '#000',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        launchBtnBg.on('pointerover', () => launchBtnBg.setFillStyle(0x00cc00));
        launchBtnBg.on('pointerout', () => launchBtnBg.setFillStyle(0x00ff00));

        launchBtnBg.on('pointerdown', () => {
            // Startujemy grę z wybranym poziomem ryzyka
            this.scene.start('GameScene', { anomalyCount: this.riskLevel });
        });

        // --- PRZYCISK ANULUJ (X) ---
        let closeBtn = this.add
            .text(centerX, centerY + 140, 'CANCEL', {
                font: '16px Courier',
                fill: '#ff0000',
                backgroundColor: '#000',
                padding: 5,
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        closeBtn.on('pointerdown', () => {
            this.riskGroup.setVisible(false);
        });

        // Dodajemy wszystko do grupy
        this.riskGroup.addMultiple([
            blocker,
            windowBg,
            title,
            desc,
            this.riskText,
            btnMinusBg,
            btnMinusTxt,
            btnPlusBg,
            btnPlusTxt,
            launchBtnBg,
            launchBtnTxt,
            closeBtn,
        ]);

        // Na start ukryte
        this.riskGroup.setVisible(false);
    }

    changeRisk(change) {
        let newRisk = this.riskLevel + change;

        // Ograniczenia: Min 4, Max 12
        if (newRisk < 4) newRisk = 4;
        if (newRisk > 12) newRisk = 12;

        this.riskLevel = newRisk;

        // Oblicz podgląd mnożnika
        let multiplier = 1 + (this.riskLevel - 4) * 0.2;
        multiplier = Math.round(multiplier * 10) / 10;

        this.riskText.setText(`VIRUSES: ${this.riskLevel}\n(x${multiplier} REWARD)`);

        // Koloruj tekst na czerwono przy wysokim ryzyku
        if (multiplier >= 2.0) this.riskText.setColor('#ff0000');
        else this.riskText.setColor('#ffffff');
    }
}
