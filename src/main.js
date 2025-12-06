import { MenuScene } from './MenuScene.js';
import { GameScene } from './GameScene.js';
import { ShopScene } from './ShopScene.js';
import { MinigameScene } from './MinigameScene.js';

const config = {
    type: Phaser.AUTO,
    width: 600,
    height: 800,
    backgroundColor: '#050505',
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Lista wszystkich scen
    scene: [MenuScene, ShopScene, GameScene, MinigameScene],
};

const game = new Phaser.Game(config);
