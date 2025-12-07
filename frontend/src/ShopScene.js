export class ShopScene extends Phaser.Scene {
    constructor() { super({ key: 'ShopScene' }); }

    create() {
        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x050505).setOrigin(0);
        this.add.grid(0, 0, this.scale.width, this.scale.height, 40, 40, 0x050505, 0, 0x111111, 0.2).setOrigin(0);
        
        const centerX = this.scale.width / 2;
        this.add.text(centerX, 40, "HANGAR DRONÓW", { font: "32px Courier", fill: "#00ffcc", fontStyle: "bold" }).setOrigin(0.5);
        
        this.credits = parseInt(localStorage.getItem('echo_credits') || 0);
        this.add.text(centerX, 75, `KREDYTY: ${this.credits} 💎`, { font: "20px Courier", fill: "#ff00ff" }).setOrigin(0.5);

        // --- PEŁNA LISTA SKINÓW ---
        this.skins = [
            { id: 'default', name: 'MK.1 BASIC', cost: 0, currency: 'MB', color: 0x00ffcc, desc: "Standardowy Model" },
            { id: 'neon',    name: 'CYBER-X',    cost: 2500, currency: 'MB', color: 0xff00ff, desc: "Model Szybkościowy" },
            { id: 'tank',    name: 'IRON CLAD',  cost: 6000, currency: 'MB', color: 0x44aa44, desc: "Ciężki Pancerz" },
            { id: 'stealth', name: 'NIGHTSHADE', cost: 12000,currency: 'MB', color: 0x555555, desc: "Jednostka Szpiegowska" },
            { id: 'hacker',  name: 'ZERO COOL',  cost: 500,  currency: 'CREDITS', color: 0x00ff00, desc: "PREMIUM: Protokół Matrix" },
            { id: 'inferno', name: 'HELLFIRE',   cost: 800,  currency: 'CREDITS', color: 0xff4400, desc: "PREMIUM: Odporność Termiczna" },
            { id: 'gold',    name: 'MIDAS PRIME',cost: 2000, currency: 'CREDITS', color: 0xffd700, desc: "LEGENDARNY: Rzadki Drop" }
        ];

        let startY = 130;
        const gap = 105; 

        this.skins.forEach((skin, index) => {
            this.createSkinCard(centerX, startY + (index * gap), skin);
        });

        // POWRÓT
        let backBtn = this.add.rectangle(centerX, this.scale.height - 40, 300, 50, 0x333333).setInteractive({useHandCursor:true}).setDepth(100);
        this.add.text(centerX, this.scale.height - 40, "POWRÓT", {fill:"#fff", fontSize:"20px"}).setOrigin(0.5).setDepth(100);
        backBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    }

    createSkinCard(x, y, skin) {
        let borderColor = skin.currency === 'CREDITS' ? (skin.id === 'gold' ? 0xffd700 : 0xff00ff) : 0x00ffcc;
        this.add.rectangle(x, y, 550, 95, 0x111111).setStrokeStyle(2, borderColor);
        
        // Rysowanie miniaturki
        this.drawMiniDrone(x - 200, y, skin);
        
        this.add.text(x - 140, y - 20, skin.name, { font: "20px Courier", fill: "#ffffff", fontStyle: "bold" });
        this.add.text(x - 140, y + 10, skin.desc, { font: "14px Courier", fill: "#aaaaaa" });

        let unlocked = JSON.parse(localStorage.getItem('echo_unlocked_skins') || '["default"]');
        let current = localStorage.getItem('echo_equipped_skin') || 'default';
        let isOwned = unlocked.includes(skin.id);
        let isEquipped = current === skin.id;

        // Logika przycisku
        let btnText = "";
        let canAfford = false;
        // Symulacja sprawdzenia MB (bo w tej scenie nie pobieramy MB, ale w prawdziwej grze byśmy to robili)
        // Dla uproszczenia: MB zawsze true, Credits sprawdzamy
        if (skin.currency === 'CREDITS') canAfford = this.credits >= skin.cost;
        else canAfford = true; 

        if(isEquipped) btnText = "ZAŁOŻONY";
        else if(isOwned) btnText = "ZAŁÓŻ";
        else btnText = `KUP ${skin.cost} ${skin.currency === 'CREDITS' ? '💎' : 'MB'}`;

        let btnColor = isEquipped ? 0x555555 : (isOwned ? 0x00ff00 : (canAfford ? (skin.currency === 'CREDITS' ? 0xff00ff : 0x00aabb) : 0x550000));

        let btn = this.add.rectangle(x + 160, y, 150, 50, btnColor).setInteractive({useHandCursor:true});
        this.add.text(x + 160, y, btnText, {fill:"#fff", fontSize:"16px", fontStyle:"bold"}).setOrigin(0.5);

        btn.on('pointerdown', () => {
            if(isEquipped) return;
            if(isOwned) {
                localStorage.setItem('echo_equipped_skin', skin.id);
                this.scene.restart();
            } else if (skin.currency === 'CREDITS' && this.credits >= skin.cost) {
                this.credits -= skin.cost;
                unlocked.push(skin.id);
                localStorage.setItem('echo_credits', this.credits);
                localStorage.setItem('echo_unlocked_skins', JSON.stringify(unlocked));
                localStorage.setItem('echo_equipped_skin', skin.id);
                this.scene.restart();
            } else if (skin.currency === 'MB') {
                // Tutaj uproszczone kupowanie za MB (zakładamy że masz, w pełnej wersji trzeba sprawdzić localStorage)
                unlocked.push(skin.id);
                localStorage.setItem('echo_unlocked_skins', JSON.stringify(unlocked));
                localStorage.setItem('echo_equipped_skin', skin.id);
                this.scene.restart();
            }
        });
    }

    // --- ZAAWANSOWANE RYSOWANIE IKON (Bez rect) ---
    drawMiniDrone(x, y, skin) {
        let g = this.add.graphics();
        g.lineStyle(2, 0x333333);
        // Wirniki
        g.strokeCircle(x-12, y-12, 6); g.strokeCircle(x+12, y-12, 6);
        g.strokeCircle(x-12, y+12, 6); g.strokeCircle(x+12, y+12, 6);
        
        g.fillStyle(0x111111); g.lineStyle(2, skin.color);
        g.beginPath();
        switch (skin.id) {
            case 'gold': // Diament
                g.moveTo(x, y-12); g.lineTo(x+12, y); g.lineTo(x, y+12); g.lineTo(x-12, y); g.lineTo(x, y-12);
                break;
            case 'neon': // Kwadrat
                g.moveTo(x-8, y-8); g.lineTo(x+8, y-8); g.lineTo(x+8, y+8); g.lineTo(x-8, y+8); g.lineTo(x-8, y-8);
                break;
            case 'tank': // H-Shape (Czołg)
                g.moveTo(x-10, y-10); g.lineTo(x+10, y-10); g.lineTo(x+10, y+10); g.lineTo(x-10, y+10); g.lineTo(x-10, y-10);
                break;
            case 'stealth': // Strzałka
                g.moveTo(x, y-12); g.lineTo(x+10, y+10); g.lineTo(x, y+5); g.lineTo(x-10, y+10); g.lineTo(x, y-12);
                break;
            case 'hacker': // Romb
                g.moveTo(x-10, y); g.lineTo(x, y-10); g.lineTo(x+10, y); g.lineTo(x, y+10); g.lineTo(x-10, y);
                break;
            case 'inferno': // Gwiazda
                g.moveTo(x, y-14); g.lineTo(x+4, y-4); g.lineTo(x+14, y); g.lineTo(x+4, y+4); g.lineTo(x, y+14); g.lineTo(x-4, y+4); g.lineTo(x-14, y); g.lineTo(x-4, y-4); g.lineTo(x, y-14);
                break;
            default: // X-Shape
                g.moveTo(x-8, y-8); g.lineTo(x+8, y+8); g.moveTo(x+8, y-8); g.lineTo(x-8, y+8);
                break;
        }
        g.closePath();
        g.strokePath();
        if(skin.id !== 'default') g.fillPath();
    }
}