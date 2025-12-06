export class MinigameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MinigameScene' });
    }

    create() {
        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x220000).setOrigin(0);
        this.add
            .grid(0, 0, this.scale.width, this.scale.height, 60, 60, 0x220000, 0, 0x550000, 0.2)
            .setOrigin(0);

        this.score = 0;
        this.timeLeft = 10;

        this.add
            .text(this.scale.width / 2, 50, 'SECURITY BREACH', {
                font: '28px Courier',
                fill: '#ff0000',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);
        this.add
            .text(this.scale.width / 2, 80, 'ELIMINATE GLITCHES!', {
                font: '18px Courier',
                fill: '#ffffff',
            })
            .setOrigin(0.5);

        this.scoreText = this.add.text(20, 20, 'SCORE: 0', {
            font: '24px Courier',
            fill: '#00ffcc',
        });
        this.timerText = this.add
            .text(this.scale.width - 20, 20, 'TIME: 10', { font: '24px Courier', fill: '#ff00ff' })
            .setOrigin(1, 0);

        this.input.setDefaultCursor('crosshair');
        this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true,
        });
        this.time.addEvent({
            delay: 500,
            callback: this.spawnTarget,
            callbackScope: this,
            loop: true,
        });
    }

    spawnTarget() {
        const x = Phaser.Math.Between(60, this.scale.width - 60);
        const y = Phaser.Math.Between(150, this.scale.height - 100);

        let target = this.add.text(x, y, '👾', { fontSize: '85px' }).setOrigin(0.5);
        target.setInteractive();

        target.on('pointerdown', () => {
            target.disableInteractive();
            this.tweens.killTweensOf(target);
            this.score += 100;
            this.scoreText.setText('SCORE: ' + this.score);
            if (navigator.vibrate) navigator.vibrate(30);

            // Wybuch - mały i szybki
            let emitter = this.add.particles(0, 0, 'shard_cyan', {
                x: target.x,
                y: target.y,
                speed: { min: 50, max: 200 },
                lifespan: 350,
                quantity: 12,
                scale: { start: 0.6, end: 0 },
                blendMode: 'ADD',
                emitting: false,
            });
            emitter.explode();
            this.time.delayedCall(1000, () => emitter.destroy());

            // Animacja śmierci
            target.setColor('#ff0000');
            this.tweens.add({
                targets: target,
                angle: 720,
                scale: 0,
                alpha: 0,
                delay: 150,
                duration: 600,
                ease: 'Power2',
                onComplete: () => target.destroy(),
            });
        });

        // Jitter
        this.tweens.add({
            targets: target,
            x: x + Phaser.Math.Between(-40, 40),
            y: y + Phaser.Math.Between(-40, 40),
            angle: Phaser.Math.Between(-15, 15),
            duration: 400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        // Auto destroy
        this.time.delayedCall(1200, () => {
            if (target.active && target.input.enabled) {
                this.tweens.add({
                    targets: target,
                    scale: 0,
                    duration: 200,
                    onComplete: () => target.destroy(),
                });
            }
        });
    }

    updateTimer() {
        this.timeLeft--;
        this.timerText.setText('TIME: ' + this.timeLeft);
        if (this.timeLeft <= 0) this.endMinigame();
    }

    endMinigame() {
        let currentTotal = parseInt(localStorage.getItem('echo_total_score') || 0);
        localStorage.setItem('echo_total_score', currentTotal + this.score);

        // DROP
        let unlockedSkins = JSON.parse(
            localStorage.getItem('echo_unlocked_skins') || '["default"]'
        );
        let dropMessage = 'SEQUENCE COMPLETE';
        let dropColor = '#00ff00';

        if (!unlockedSkins.includes('gold')) {
            let roll = Math.random();
            if (roll < 0.2) {
                // 20% szansy
                unlockedSkins.push('gold');
                localStorage.setItem('echo_unlocked_skins', JSON.stringify(unlockedSkins));
                dropMessage = 'LEGENDARY SKIN UNLOCKED!';
                dropColor = '#ffd700';
                this.add.particles(this.scale.width / 2, this.scale.height / 2, 'shard_cyan', {
                    speed: 300,
                    lifespan: 1000,
                    quantity: 50,
                    scale: { start: 2, end: 0 },
                    tint: 0xffd700,
                });
            }
        }

        let msg = this.add
            .text(this.scale.width / 2, this.scale.height / 2, dropMessage, {
                font: '28px Courier',
                fill: dropColor,
                backgroundColor: '#000',
                padding: 15,
                fontStyle: 'bold',
            })
            .setOrigin(0.5)
            .setDepth(100);
        this.tweens.add({
            targets: msg,
            scale: { from: 0, to: 1 },
            duration: 500,
            ease: 'Back.out',
        });

        this.time.delayedCall(3000, () => {
            this.input.setDefaultCursor('default');
            this.scene.start('MenuScene');
        });
    }
}
