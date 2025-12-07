// src/main.js (ZAKTUALIZOWANY)

import { LoginScene } from './LoginScene.js';
import { MenuScene } from './MenuScene.js';
import { GameScene } from './GameScene.js';
import { ShopScene } from './ShopScene.js';
import { MinigameScene } from './MinigameScene.js';
import { LeaderboardScene } from './LeaderboardScene.js';

const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050505',
    parent: 'game-container',

    // Dla pól input (DOM)
    dom: {
        createContainer: true,
    },

    resolution: window.devicePixelRatio,
    antialias: true,
    roundPixels: true,

    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },

    // WAŻNE: LoginScene jako pierwsze!
    scene: [
        LoginScene, // 1. Ekran logowania
        MenuScene, // 2. Menu główne
        LeaderboardScene, // 3. Tabela wyników
        ShopScene, // 4. Sklep
        GameScene, // 5. Główna rozgrywka
        MinigameScene, // 6. Minigra
    ],
};

const game = new Phaser.Game(config);

window.addEventListener('resize', () => {
    game.scale.resize(window.innerWidth, window.innerHeight);
});

// Debug: sprawdź połączenie z backendem
import { apiService } from './ApiService.js';

apiService.testConnection().then(connected => {
    if (connected) {
        console.log('✅ Backend działa!');
    } else {
        console.warn('⚠️ Backend niedostępny - tryb offline');
    }
});
