const LEVELS = [
    {
        label: 'Level 1',
        desc: 'Kumpulkan semua bintang!',
        platforms: [
            { x: 400, y: 568, scaleX: 2, scaleY: 1 },
            { x: 600, y: 400 },
            { x: 50,  y: 250 },
            { x: 750, y: 220 },
        ],
        starCount: 11,
        starStartX: 12,
        starStepX: 70,
        playerSpeed: 160,
        jumpVelocity: -330,
        hasBombs: false,
        bombCount: 0,
        gravityY: 300,
        starBounceMin: 0.4,
        starBounceMax: 0.8,
    },
    {
        label: 'Level 2',
        desc: 'Platform lebih banyak!',
        platforms: [
            { x: 400, y: 568, scaleX: 2, scaleY: 1 },
            { x: 100, y: 420 },
            { x: 300, y: 320 },
            { x: 550, y: 380 },
            { x: 700, y: 260 },
            { x: 150, y: 180 },
            { x: 650, y: 150 },
        ],
        starCount: 14,
        starStartX: 12,
        starStepX: 56,
        playerSpeed: 175,
        jumpVelocity: -340,
        hasBombs: false,
        bombCount: 0,
        gravityY: 300,
        starBounceMin: 0.3,
        starBounceMax: 0.7,
    },
    {
        label: 'Level 3',
        desc: 'Hindari bom! 💣',
        platforms: [
            { x: 400, y: 568, scaleX: 2, scaleY: 1 }, 
            { x: 180, y: 450 },                      
            { x: 680, y: 380 },                      
            { x: 120,  y: 280 },
            { x: 750, y: 220 },
            { x: 430, y: 160 },
        ],
        starCount: 11,
        starStartX: 12,
        starStepX: 70,
        playerSpeed: 185,
        jumpVelocity: -345,
        hasBombs: true,
        bombCount: 1,
        gravityY: 320,
        starBounceMin: 0.3,
        starBounceMax: 0.65,
    },
    {
        label: 'Level 4',
        desc: 'Makin cepat makin susah!',
        platforms: [
            { x: 400, y: 568, scaleX: 2, scaleY: 1 }, 
            { x: 130, y: 460 },                      
            { x: 670, y: 420 },                      
            { x: 250, y: 320 },                      
            { x: 580, y: 240 },                      
            { x: 100, y: 190 },                      
            { x: 760, y: 170 },                      
            { x: 430, y: 90, scaleX: 1.5 },
        ],
        starCount: 15,
        starStartX: 12,
        starStepX: 52,
        playerSpeed: 200,
        jumpVelocity: -355,
        hasBombs: true,
        bombCount: 2,
        gravityY: 340,
        starBounceMin: 0.2,
        starBounceMax: 0.55,
    },
    {
        label: 'Level 5',
        desc: 'MODE GILA! 🔥',
        platforms: [
            { x: 400, y: 568, scaleX: 2, scaleY: 1 },
            { x: 100, y: 480, scaleX: 0.4 },
            { x: 680, y: 450, scaleX: 0.4 },
            { x: 250, y: 370, scaleX: 0.4 },
            { x: 580, y: 320, scaleX: 0.4 },
            { x: 120, y: 250, scaleX: 0.3 },
            { x: 700, y: 240, scaleX: 0.3 },
            { x: 400, y: 170, scaleX: 0.3 },
            { x: 150, y: 100, scaleX: 0.3 },
            { x: 650, y: 100, scaleX: 0.3 },
        ],
        starCount: 17,
        starStartX: 12,
        starStepX: 46,
        playerSpeed: 220,
        jumpVelocity: -370,
        hasBombs: true,
        bombCount: 3,
        gravityY: 360,
        starBounceMin: 0.15,
        starBounceMax: 0.45,
    },
];

let currentLevel = 0;
let score = 0;
let lives = 3;

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 300 }, debug: false }
    },
    scene: { preload, create, update }
};

const game = new Phaser.Game(config);

let player, stars, platforms, bombs, cursors;
let scoreText, levelText, livesText;
let playerSpeed = 160, jumpVelocity = -330;
let isGameOver = false;
let levelTransitioning = false;

function preload() {
    this.load.image('sky',    'assets/sky.png');
    this.load.image('ground', 'assets/platform.png');
    this.load.image('star',   'assets/star.png');
    this.load.image('bomb',   'assets/bomb.png');
    this.load.spritesheet('dude', 'assets/dude.png',
        { frameWidth: 32, frameHeight: 48 }
    );
}

function create() {
    isGameOver = false;
    levelTransitioning = false;

    const lvl = LEVELS[currentLevel] || LEVELS[LEVELS.length - 1];

    this.physics.world.gravity.y = lvl.gravityY;

    this.add.image(400, 300, 'sky');

    platforms = this.physics.add.staticGroup();
    lvl.platforms.forEach(p => {
        const tile = platforms.create(p.x, p.y, 'ground');
        if (p.scaleX || p.scaleY) {
            tile.setScale(p.scaleX || 1, p.scaleY || 1).refreshBody();
        }
    });

    playerSpeed  = lvl.playerSpeed;
    jumpVelocity = lvl.jumpVelocity;
    player = this.physics.add.sprite(100, 450, 'dude');
    player.setBounce(0.2);
    player.setCollideWorldBounds(true);

    if (!this.anims.exists('left')) {
        this.anims.create({ key: 'left',  frames: this.anims.generateFrameNumbers('dude', { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: 'turn',  frames: [{ key: 'dude', frame: 4 }], frameRate: 20 });
        this.anims.create({ key: 'right', frames: this.anims.generateFrameNumbers('dude', { start: 5, end: 8 }), frameRate: 10, repeat: -1 });
    }

    stars = this.physics.add.group({
        key: 'star',
        repeat: lvl.starCount - 1,
        setXY: { x: lvl.starStartX, y: 0, stepX: lvl.starStepX }
    });
    stars.children.iterate(child => {
        child.setBounceY(Phaser.Math.FloatBetween(lvl.starBounceMin, lvl.starBounceMax));
    });

    bombs = this.physics.add.group();
    if (lvl.hasBombs) {
        for (let i = 0; i < lvl.bombCount; i++) {
            const bx = player.x < 400
                ? Phaser.Math.Between(400, 750)
                : Phaser.Math.Between(50, 400);
            
            const bomb = bombs.create(bx, 30, 'bomb');
            bomb.setBounce(1);
            bomb.setCollideWorldBounds(true);
            bomb.setVelocity(Phaser.Math.Between(-180, 180), 150);
            bomb.body.setAllowGravity(true);
        }
    }

    scoreText = this.add.text(16, 16, 'Score: ' + score, {
        fontSize: '24px', fill: '#fff',
        stroke: '#000', strokeThickness: 4
    });
    levelText = this.add.text(400, 16, lvl.label, {
        fontSize: '24px', fill: '#ffff00',
        stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5, 0);
    livesText = this.add.text(784, 16, '❤️'.repeat(lives), {
        fontSize: '20px'
    }).setOrigin(1, 0);

    this.physics.add.collider(player, platforms);
    this.physics.add.collider(stars,  platforms);
    this.physics.add.collider(bombs,  platforms);
    this.physics.add.overlap(player, stars, collectStar, null, this);
    this.physics.add.overlap(player, bombs, hitBomb,    null, this);

    cursors = this.input.keyboard.createCursorKeys();

    showLevelBanner(lvl.label, lvl.desc);
}

function update() {
    if (isGameOver || levelTransitioning) return;

    if (cursors.left.isDown) {
        player.setVelocityX(-playerSpeed);
        player.anims.play('left', true);
    } else if (cursors.right.isDown) {
        player.setVelocityX(playerSpeed);
        player.anims.play('right', true);
    } else {
        player.setVelocityX(0);
        player.anims.play('turn');
    }

    if (cursors.up.isDown && player.body.touching.down) {
        player.setVelocityY(jumpVelocity);
    }
}

function collectStar(player, star) {
    star.disableBody(true, true);
    score += 10;
    scoreText.setText('Score: ' + score);

    if (stars.countActive(true) === 0) {
        levelTransitioning = true;

        if (currentLevel < LEVELS.length - 1) {
            currentLevel++;
            this.time.delayedCall(800, () => {
                this.scene.restart();
            });
        } else {
            showVictory.call(this);
        }
    }
}

function hitBomb(player, bomb) {
    if (isGameOver) return;
    lives--;
    livesText.setText('❤️'.repeat(Math.max(0, lives)));

    if (lives <= 0) {
        isGameOver = true;
        this.physics.pause();
        player.setTint(0xff4444);
        player.anims.play('turn');
        showGameOver.call(this);
    } else {
        player.setTint(0xff6666);
        player.setPosition(100, 450);
        player.setVelocity(0, 0);
        bomb.disableBody(true, true);

        this.time.delayedCall(600, () => {
            player.clearTint();
            if (LEVELS[currentLevel].hasBombs) {
                const bx = player.x < 400
                    ? Phaser.Math.Between(400, 750)
                    : Phaser.Math.Between(50, 400);
                const b = bombs.create(bx, 30, 'bomb');
                b.setBounce(1);
                b.setCollideWorldBounds(true);
                b.setVelocity(Phaser.Math.Between(-180, 180), 150);
                b.body.setAllowGravity(true);
            }
        });
    }
}

function showLevelBanner(label, desc) {
    const banner = document.getElementById('level-banner');
    if (banner) {
        document.getElementById('banner-level-num').textContent = label;
        document.getElementById('banner-level-desc').textContent = desc;
        banner.style.display = 'block';
        setTimeout(() => { banner.style.display = 'none'; }, 2000);
    }
}

function showGameOver() {
    const scene = this;
    scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.65);

    scene.add.text(400, 200, 'GAME OVER', {
        fontSize: '64px', fill: '#ff4444',
        stroke: '#000', strokeThickness: 6, fontStyle: 'bold'
    }).setOrigin(0.5);

    scene.add.text(400, 290, 'Score: ' + score, {
        fontSize: '36px', fill: '#fff',
        stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);

    scene.add.text(400, 355, 'Level Dicapai: ' + LEVELS[currentLevel].label, {
        fontSize: '26px', fill: '#ffff00',
        stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5);

    const btn = scene.add.text(400, 440, '[ MAIN LAGI ]', {
        fontSize: '32px', fill: '#00ff88',
        stroke: '#000', strokeThickness: 4, fontStyle: 'bold'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setStyle({ fill: '#ffffff' }));
    btn.on('pointerout',  () => btn.setStyle({ fill: '#00ff88' }));
    btn.on('pointerdown', () => {
        currentLevel = 0;
        score = 0;
        lives = 3;
        scene.scene.restart();
    });
}

// ─── VICTORY ─────────────────────────────────────────────────────────────────
function showVictory() {
    const scene = this;
    isGameOver = true;
    this.physics.pause();

    scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.70);

    scene.add.text(400, 160, '🏆 MENANG! 🏆', {
        fontSize: '58px', fill: '#ffd700',
        stroke: '#000', strokeThickness: 6, fontStyle: 'bold'
    }).setOrigin(0.5);

    scene.add.text(400, 250, 'Semua Level Selesai!', {
        fontSize: '32px', fill: '#00ff88',
        stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);

    scene.add.text(400, 320, 'Total Score: ' + score, {
        fontSize: '40px', fill: '#fff',
        stroke: '#000', strokeThickness: 5, fontStyle: 'bold'
    }).setOrigin(0.5);

    const btn = scene.add.text(400, 430, '[ MAIN LAGI ]', {
        fontSize: '32px', fill: '#00ff88',
        stroke: '#000', strokeThickness: 4, fontStyle: 'bold'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setStyle({ fill: '#ffffff' }));
    btn.on('pointerout',  () => btn.setStyle({ fill: '#00ff88' }));
    btn.on('pointerdown', () => {
        currentLevel = 0;
        score = 0;
        lives = 3;
        scene.scene.restart();
    });
}