// Building Class - Tòa nhà chướng ngại vật
class Building {
    constructor(x, y, width, height, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.passed = false;
    }

    update() {
        this.x -= this.speed;
    }

    draw(ctx) {
        // Building body with gradient
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y);
        gradient.addColorStop(0, '#6A6A6A');
        gradient.addColorStop(0.5, '#5A5A5A');
        gradient.addColorStop(1, '#4A4A4A');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Building border with shadow
        ctx.save();
        ctx.shadowBlur = 5;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        ctx.restore();

        // Windows with glow
        const rows = Math.floor(this.height / 40);
        const cols = Math.floor(this.width / 25);
        
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                ctx.save();
                ctx.shadowBlur = 8;
                ctx.shadowColor = '#FFE082';
                ctx.fillStyle = Math.random() > 0.3 ? '#FFE082' : '#666';
                ctx.fillRect(
                    this.x + 8 + col * 25,
                    this.y + 10 + row * 40,
                    12,
                    15
                );
                ctx.restore();
            }
        }
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}
