export class ShopScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ShopScene' });
    }

    create() {
        // TŁO
        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x050505).setOrigin(0);
        this.add
            .grid(0, 0, this.scale.width, this.scale.height, 40, 40, 0x050505, 0, 0x111111, 0.2)
            .setOrigin(0);

        const centerX = this.scale.width / 2;
        this.add
            .text(centerX, 40, 'DRONE HANGAR', {
                font: '32px Courier',
                fill: '#00ffcc',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        // --- WYŚWIETLANIE OBU WALUT ---
        this.credits = parseInt(localStorage.getItem('echo_credits') || 0);
        this.totalData = parseInt(localStorage.getItem('echo_total_score') || 0);

        // Pasek walut
        this.add.text(20, 75, `MB: ${this.totalData}`, {
            font: '20px Courier',
            fill: '#ffd700',
            fontStyle: 'bold',
        });
        this.add
            .text(this.scale.width - 20, 75, `💎: ${this.credits}`, {
                font: '20px Courier',
                fill: '#ff00ff',
                fontStyle: 'bold',
            })
            .setOrigin(1, 0);

        // --- KONFIGURACJA SKLEPU ---
        // currency: 'MB' lub 'CREDITS'
        this.skins = [
            // PODSTAWOWY (Za darmo)
            {
                id: 'default',
                name: 'MK.1 BASIC',
                cost: 0,
                currency: 'MB',
                color: 0x00ffcc,
                desc: 'Standard Issue',
            },

            // ZWYKŁE (Za MB - wygrane w grze)
            {
                id: 'neon',
                name: 'CYBER-X',
                cost: 2500,
                currency: 'MB',
                color: 0xff00ff,
                desc: 'Standard Model',
            },
            {
                id: 'tank',
                name: 'IRON CLAD',
                cost: 6000,
                currency: 'MB',
                color: 0x44aa44,
                desc: 'Heavy Plating',
            },
            {
                id: 'stealth',
                name: 'NIGHTSHADE',
                cost: 12000,
                currency: 'MB',
                color: 0x555555,
                desc: 'Stealth Unit',
            },

            // PREMIUM / LEGENDARNE (Za Kredyty - prawdziwa kasa)
            {
                id: 'hacker',
                name: 'ZERO COOL',
                cost: 500,
                currency: 'CREDITS',
                color: 0x00ff00,
                desc: 'PREMIUM: Matrix',
            },
            {
                id: 'inferno',
                name: 'HELLFIRE',
                cost: 800,
                currency: 'CREDITS',
                color: 0xff4400,
                desc: 'PREMIUM: Thermal',
            },

            // LEGENDARNY (Drogi w sklepie LUB drop z robaka)
            {
                id: 'gold',
                name: 'MIDAS PRIME',
                cost: 2000,
                currency: 'CREDITS',
                color: 0xffd700,
                desc: 'LEGENDARY: Rare Drop',
            },
        ];

        let startY = 130;
        const gap = 105;

        this.skins.forEach((skin, index) => {
            this.createSkinCard(centerX, startY + index * gap, skin);
        });

        // PRZYCISK POWROTU
        let backBtnBg = this.add
            .rectangle(centerX, this.scale.height - 40, 300, 50, 0x333333)
            .setInteractive({ useHandCursor: true })
            .setDepth(100);
        this.add
            .text(centerX, this.scale.height - 40, '[ BACK TO MENU ]', {
                font: '22px Courier',
                fill: '#ffffff',
            })
            .setOrigin(0.5)
            .setDepth(100);
        backBtnBg.on('pointerdown', () => this.scene.start('MenuScene'));
    }

    createSkinCard(x, y, skin) {
        // Kolor ramki zależy od rzadkości (MB = Cyan, Credits = Fiolet, Gold = Złoty)
        let borderColor =
            skin.currency === 'CREDITS' ? (skin.id === 'gold' ? 0xffd700 : 0xff00ff) : 0x00ffcc;

        this.add.rectangle(x, y, 550, 95, 0x111111).setStrokeStyle(2, borderColor);
        this.drawMiniDrone(x - 200, y, skin);

        this.add.text(x - 140, y - 20, skin.name, {
            font: '20px Courier',
            fill: '#ffffff',
            fontStyle: 'bold',
        });
        this.add.text(x - 140, y + 10, skin.desc, { font: '14px Courier', fill: '#aaaaaa' });

        // LOGIKA ZAKUPU
        let unlockedSkins = JSON.parse(
            localStorage.getItem('echo_unlocked_skins') || '["default"]'
        );
        let currentSkin = localStorage.getItem('echo_equipped_skin') || 'default';
        let isUnlocked = unlockedSkins.includes(skin.id);
        let isEquipped = currentSkin === skin.id;

        // Ustalanie tekstu i koloru przycisku
        let btnText = '';
        let btnColor = 0xffffff;
        let canAfford = false;

        if (skin.currency === 'MB') {
            canAfford = this.totalData >= skin.cost;
            btnText = isUnlocked ? 'EQUIP' : `${skin.cost} MB`;
        } else {
            canAfford = this.credits >= skin.cost;
            btnText = isUnlocked ? 'EQUIP' : `${skin.cost} 💎`;
        }

        if (isEquipped) btnText = 'EQUIPPED';

        let btnBgColor = 0x333333; // Domyślny szary
        if (isEquipped) btnBgColor = 0x555555;
        else if (isUnlocked) btnBgColor = 0x00ff00; // Zielony (można założyć)
        else if (canAfford)
            btnBgColor =
                skin.currency === 'MB'
                    ? 0x00aabb
                    : 0xff00ff; // Niebieski (kup za MB) lub Fiolet (Kup za Credits)
        else btnBgColor = 0x550000; // Czerwony (nie stać cię)

        // BUTTON: ACTION
        let actionBtnBg = this.add
            .rectangle(x + 160, y, 140, 50, btnBgColor)
            .setInteractive({ useHandCursor: true });
        this.add
            .text(x + 160, y, btnText, { font: '18px Courier', fill: '#fff', fontStyle: 'bold' })
            .setOrigin(0.5);

        actionBtnBg.on('pointerdown', () => {
            if (isEquipped) return; // Już założony - nic nie rób

            if (isUnlocked) {
                // --- EKWIPOWANIE ---
                localStorage.setItem('echo_equipped_skin', skin.id);
                this.scene.restart(); // Odśwież widok
            } else {
                // --- KUPOWANIE ---
                let success = false;

                if (skin.currency === 'MB' && this.totalData >= skin.cost) {
                    // Kupno za MB
                    this.totalData -= skin.cost;
                    localStorage.setItem('echo_total_score', this.totalData);
                    success = true;
                } else if (skin.currency === 'CREDITS' && this.credits >= skin.cost) {
                    // Kupno za Kredyty
                    this.credits -= skin.cost;
                    localStorage.setItem('echo_credits', this.credits);
                    success = true;
                }

                if (success) {
                    unlockedSkins.push(skin.id);
                    localStorage.setItem('echo_unlocked_skins', JSON.stringify(unlockedSkins));
                    localStorage.setItem('echo_equipped_skin', skin.id); // Auto-equip

                    this.cameras.main.shake(50, 0.01); // Efekt sukcesu
                    this.scene.restart();
                } else {
                    this.cameras.main.shake(100, 0.02); // Efekt błędu (brak kasy)
                }
            }
        });
    }

    drawMiniDrone(x, y, skin) {
        let g = this.add.graphics();
        g.lineStyle(2, 0x333333);
        g.strokeCircle(x - 12, y - 12, 6);
        g.strokeCircle(x + 12, y - 12, 6);
        g.strokeCircle(x - 12, y + 12, 6);
        g.strokeCircle(x + 12, y + 12, 6);
        g.fillStyle(0x111111);
        g.lineStyle(2, skin.color);
        g.beginPath();
        switch (skin.id) {
            case 'gold':
                g.moveTo(x, y - 12);
                g.lineTo(x + 12, y);
                g.lineTo(x, y + 12);
                g.lineTo(x - 12, y);
                break;
            case 'neon':
                g.moveTo(x - 8, y - 8);
                g.lineTo(x + 8, y - 8);
                g.lineTo(x + 8, y + 8);
                g.lineTo(x - 8, y + 8);
                break;
            case 'tank':
                g.moveTo(x - 10, y - 10);
                g.lineTo(x + 10, y - 10);
                g.lineTo(x + 10, y + 10);
                g.lineTo(x - 10, y + 10);
                break;
            case 'stealth':
                g.moveTo(x, y - 12);
                g.lineTo(x + 10, y + 10);
                g.lineTo(x, y + 5);
                g.lineTo(x - 10, y + 10);
                break;
            case 'hacker':
                g.moveTo(x - 10, y);
                g.lineTo(x, y - 10);
                g.lineTo(x + 10, y);
                g.lineTo(x, y + 10);
                break;
            case 'inferno':
                g.moveTo(x, y - 14);
                g.lineTo(x + 4, y - 4);
                g.lineTo(x + 14, y);
                g.lineTo(x + 4, y + 4);
                g.lineTo(x, y + 14);
                g.lineTo(x - 4, y + 4);
                g.lineTo(x - 14, y);
                g.lineTo(x - 4, y - 4);
                break;
            default:
                g.moveTo(x - 8, y - 8);
                g.lineTo(x + 8, y + 8);
                g.moveTo(x + 8, y - 8);
                g.lineTo(x - 8, y + 8);
                break;
        }
        g.closePath();
        g.strokePath();
        if (skin.id !== 'default') g.fillPath();
    }
}
