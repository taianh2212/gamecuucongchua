// Game States
const GameState = {
    START: 'START',
    PLAYING: 'PLAYING',
    WIN: 'WIN',
    GAME_OVER: 'GAME_OVER'
};

// Main Game Class (Controller)
class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GameState.START;

        // Game objects
        this.player = new Player(100, 0, 30);
        this.buildings = [];
        this.princess = null;
        this.groundY = this.canvas.height - 50;

        // Game settings
        this.buildingSpeed = 5;
        this.buildingGap = 300;
        this.lastBuildingX = this.canvas.width;
        this.score = 0;
        this.totalBuildings = 5;

        // Images
        this.playerImage = null;
        this.princessImage = null;

        // Fireworks
        this.fireworks = new FireworksManager();

        this.init();
    }

    init() {
        this.setupUpload();
        this.setupCanvas();
        this.setupReplayButton();
    }

    setupReplayButton() {
        const replayBtn = document.getElementById('replay-btn');
        replayBtn.addEventListener('click', () => {
            this.restartGame();
            replayBtn.style.display = 'none';
        });
    }

    setupUpload() {
        const playerInput = document.getElementById('player-input');
        const princessInput = document.getElementById('princess-input');
        const startBtn = document.getElementById('start-btn');
        const playerPreview = document.getElementById('player-preview');
        const princessPreview = document.getElementById('princess-preview');

        playerInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = new Image();
                    img.onload = () => {
                        this.playerImage = img;
                        this.player.setImage(img);
                        playerPreview.innerHTML = `<img src="${event.target.result}" alt="Player">`;
                        this.checkStartButton();
                    };
                    img.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        princessInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = new Image();
                    img.onload = () => {
                        this.princessImage = img;
                        princessPreview.innerHTML = `<img src="${event.target.result}" alt="Princess">`;
                        this.checkStartButton();
                    };
                    img.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        startBtn.addEventListener('click', () => {
            this.startGame();
        });
    }

    checkStartButton() {
        const startBtn = document.getElementById('start-btn');
        if (this.playerImage && this.princessImage) {
            startBtn.disabled = false;
        }
    }

    setupCanvas() {
        this.canvas.addEventListener('click', () => {
            if (this.state === GameState.PLAYING) {
                this.player.jump();
            } else if (this.state === GameState.GAME_OVER) {
                this.restartGame();
            }
        });
    }

    startGame() {
        this.state = GameState.PLAYING;
        this.score = 0;
        this.buildings = [];
        this.princess = null;
        this.lastBuildingX = this.canvas.width;
        
        document.getElementById('upload-section').style.display = 'none';
        document.getElementById('game-canvas').style.display = 'block';
        document.getElementById('game-info').style.display = 'block';
        document.getElementById('game-status').textContent = '';
        
        this.player.y = this.groundY - this.player.radius;
        this.player.velocityY = 0;
        this.player.isJumping = false;

        this.gameLoop();
    }

    restartGame() {
        this.startGame();
    }

    spawnBuilding() {
        const minHeight = 40;
        const maxHeight = 90;
        const height = Math.random() * (maxHeight - minHeight) + minHeight;
        const width = 30 + Math.random() * 20;
        const y = this.groundY - height;

        const building = new Building(
            this.lastBuildingX,
            y,
            width,
            height,
            this.buildingSpeed
        );

        this.buildings.push(building);
        this.lastBuildingX += this.buildingGap + Math.random() * 80;
    }

    spawnPrincess() {
        this.princess = new Princess(
            this.canvas.width + 100,
            this.groundY - 30,
            30
        );
        this.princess.setImage(this.princessImage);
    }

    update() {
        if (this.state !== GameState.PLAYING) return;

        // Update player
        this.player.update(this.groundY);

        // Spawn buildings
        if (this.score < this.totalBuildings) {
            if (this.buildings.length === 0 || 
                this.buildings[this.buildings.length - 1].x < this.canvas.width - this.buildingGap) {
                this.spawnBuilding();
            }
        }

        // Update buildings
        this.buildings.forEach((building, index) => {
            building.update();

            // Check if passed
            if (!building.passed && building.x + building.width < this.player.x - this.player.radius) {
                building.passed = true;
                this.score++;
                this.updateScore();

                // Spawn princess after required buildings
                if (this.score === this.totalBuildings && !this.princess) {
                    this.spawnPrincess();
                }
            }

            // Check collision
            const playerBounds = this.player.getBounds();
            const buildingBounds = building.getBounds();
            
            if (CollisionDetector.circleRectCollision(playerBounds, buildingBounds)) {
                this.gameOver();
            }

            // Remove off-screen buildings
            if (building.isOffScreen()) {
                this.buildings.splice(index, 1);
            }
        });

        // Update princess
        if (this.princess) {
            this.princess.update();

            // Check collision with princess
            const playerBounds = this.player.getBounds();
            const princessBounds = this.princess.getBounds();
            
            if (CollisionDetector.circleCircleCollision(playerBounds, princessBounds)) {
                this.win();
            }
        }
    }

    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw realistic sky with gradient
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        skyGradient.addColorStop(0, '#4A90E2');
        skyGradient.addColorStop(0.3, '#87CEEB');
        skyGradient.addColorStop(0.6, '#B0E0E6');
        skyGradient.addColorStop(1, '#E0F6FF');
        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw distant mountains
        this.drawMountains();

        // Draw floating clouds
        this.drawClouds();

        // Draw sun with realistic glow
        this.drawSun();

        // Draw improved ground
        this.drawGround();

        // Draw buildings
        this.buildings.forEach(building => building.draw(this.ctx));

        // Draw princess
        if (this.princess) {
            this.princess.draw(this.ctx);
        }

        // Draw player
        this.player.draw(this.ctx);

        // Draw game state messages
        if (this.state === GameState.START) {
            this.drawCenteredText('Click BẮT ĐẦU để chơi!', 30, '#333');
        }
    }

    drawMountains() {
        // Distant mountains with atmospheric perspective
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(100, 120, 180, 0.3)';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.groundY - 80);
        this.ctx.lineTo(100, this.groundY - 150);
        this.ctx.lineTo(200, this.groundY - 120);
        this.ctx.lineTo(300, this.groundY - 180);
        this.ctx.lineTo(400, this.groundY - 140);
        this.ctx.lineTo(500, this.groundY - 170);
        this.ctx.lineTo(600, this.groundY - 130);
        this.ctx.lineTo(700, this.groundY - 160);
        this.ctx.lineTo(800, this.groundY - 140);
        this.ctx.lineTo(800, this.groundY);
        this.ctx.lineTo(0, this.groundY);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
    }

    drawClouds() {
        // Fluffy white clouds
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        
        // Cloud 1
        this.drawCloud(150, 80, 1);
        // Cloud 2
        this.drawCloud(450, 120, 0.8);
        // Cloud 3
        this.drawCloud(650, 60, 0.9);
        
        this.ctx.restore();
    }

    drawCloud(x, y, scale) {
        this.ctx.save();
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
        
        this.ctx.beginPath();
        this.ctx.arc(x, y, 20 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 25 * scale, y - 10 * scale, 25 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 50 * scale, y, 20 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 35 * scale, y + 10 * scale, 20 * scale, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.restore();
    }

    drawSun() {
        this.ctx.save();
        
        // Sun rays
        this.ctx.shadowBlur = 40;
        this.ctx.shadowColor = 'rgba(255, 220, 100, 0.8)';
        
        // Outer glow
        const sunGradient = this.ctx.createRadialGradient(700, 60, 0, 700, 60, 50);
        sunGradient.addColorStop(0, '#FFD700');
        sunGradient.addColorStop(0.5, '#FFA500');
        sunGradient.addColorStop(1, 'rgba(255, 165, 0, 0)');
        this.ctx.fillStyle = sunGradient;
        this.ctx.beginPath();
        this.ctx.arc(700, 60, 50, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Sun core
        this.ctx.shadowBlur = 20;
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(700, 60, 35, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.restore();
    }

    drawGround() {
        // Ground layers with texture
        const groundGradient = this.ctx.createLinearGradient(0, this.groundY, 0, this.canvas.height);
        groundGradient.addColorStop(0, '#8B6F47');
        groundGradient.addColorStop(0.4, '#6B5A3E');
        groundGradient.addColorStop(1, '#4A3F2E');
        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);

        // Add soil texture
        this.ctx.save();
        for (let i = 0; i < 50; i++) {
            this.ctx.fillStyle = `rgba(139, 111, 71, ${Math.random() * 0.3})`;
            const x = Math.random() * this.canvas.width;
            const y = this.groundY + Math.random() * (this.canvas.height - this.groundY);
            this.ctx.fillRect(x, y, 3, 2);
        }
        this.ctx.restore();

        // Grass layer with multiple shades
        this.ctx.save();
        
        // Dark grass base
        const grassGradient = this.ctx.createLinearGradient(0, this.groundY, 0, this.groundY + 15);
        grassGradient.addColorStop(0, '#2E7D32');
        grassGradient.addColorStop(0.5, '#388E3C');
        grassGradient.addColorStop(1, '#4CAF50');
        this.ctx.fillStyle = grassGradient;
        this.ctx.fillRect(0, this.groundY, this.canvas.width, 15);
        
        // Grass blades
        this.ctx.strokeStyle = '#2E7D32';
        this.ctx.lineWidth = 2;
        this.ctx.lineCap = 'round';
        
        for (let x = 0; x < this.canvas.width; x += 8) {
            const height = 8 + Math.random() * 5;
            const offset = Math.random() * 3 - 1.5;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.groundY + 10);
            this.ctx.quadraticCurveTo(
                x + offset,
                this.groundY + 5,
                x + offset * 1.5,
                this.groundY - height
            );
            this.ctx.stroke();
        }
        
        // Light grass highlights
        this.ctx.strokeStyle = '#66BB6A';
        this.ctx.lineWidth = 1.5;
        for (let x = 4; x < this.canvas.width; x += 10) {
            const height = 6 + Math.random() * 4;
            const offset = Math.random() * 2 - 1;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.groundY + 8);
            this.ctx.quadraticCurveTo(
                x + offset,
                this.groundY + 4,
                x + offset * 1.2,
                this.groundY - height
            );
            this.ctx.stroke();
        }
        
        this.ctx.restore();

        // Add small flowers
        this.drawFlowers();
    }

    drawFlowers() {
        const flowerPositions = [80, 200, 350, 520, 680];
        const flowerColors = ['#FF6B9D', '#FFD93D', '#C780FA', '#FF6B6B', '#6BCF7F'];
        
        flowerPositions.forEach((x, index) => {
            this.ctx.save();
            
            // Flower petals
            const color = flowerColors[index % flowerColors.length];
            this.ctx.fillStyle = color;
            for (let i = 0; i < 5; i++) {
                const angle = (i * Math.PI * 2) / 5;
                const petalX = x + Math.cos(angle) * 4;
                const petalY = this.groundY + Math.sin(angle) * 4;
                this.ctx.beginPath();
                this.ctx.arc(petalX, petalY, 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            // Flower center
            this.ctx.fillStyle = '#FFD700';
            this.ctx.beginPath();
            this.ctx.arc(x, this.groundY, 2.5, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Stem
            this.ctx.strokeStyle = '#2E7D32';
            this.ctx.lineWidth = 1.5;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.groundY);
            this.ctx.lineTo(x, this.groundY + 8);
            this.ctx.stroke();
            
            this.ctx.restore();
        });
    }

    drawCenteredText(text, size, color) {
        this.ctx.font = `${size}px Arial`;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(text, this.canvas.width / 2, this.canvas.height / 2);
    }

    updateScore() {
        document.getElementById('score').textContent = `🏢 Tòa nhà: ${this.score}/${this.totalBuildings}`;
    }

    gameOver() {
        this.state = GameState.GAME_OVER;
        const statusEl = document.getElementById('game-status');
        statusEl.textContent = '💀 GAME OVER! Click để chơi lại';
        statusEl.className = 'lose';
    }

    win() {
        this.state = GameState.WIN;
        const statusEl = document.getElementById('game-status');
        statusEl.textContent = '🎉 CHIẾN THẮNG! Bạn đã cứu công chúa! 👸';
        statusEl.className = 'win';
        
        // Show replay button
        document.getElementById('replay-btn').style.display = 'inline-block';
        
        // Start fireworks!
        this.fireworks.start();
        
        // Stop fireworks after 4 seconds
        setTimeout(() => {
            this.fireworks.stop();
        }, 4000);
    }

    gameLoop() {
        this.update();
        this.draw();

        if (this.state === GameState.PLAYING) {
            requestAnimationFrame(() => this.gameLoop());
        }
    }
}

// Start game when page loads
window.addEventListener('load', () => {
    new Game();
});
