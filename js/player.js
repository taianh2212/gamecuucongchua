// Player Class - Hình tròn với ảnh
class Player {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.velocityY = 0;
        this.gravity = 0.8;
        this.jumpForce = -17;
        this.isJumping = false;
        this.image = null;
        this.groundY = 0;
    }

    setImage(img) {
        this.image = img;
    }

    jump() {
        if (!this.isJumping) {
            this.velocityY = this.jumpForce;
            this.isJumping = true;
        }
    }

    update(groundY) {
        this.groundY = groundY;
        
        // Apply gravity
        this.velocityY += this.gravity;
        this.y += this.velocityY;

        // Check ground collision
        if (this.y + this.radius >= groundY) {
            this.y = groundY - this.radius;
            this.velocityY = 0;
            this.isJumping = false;
        }
    }

    draw(ctx) {
        ctx.save();
        
        // Draw circle with image and glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(102, 126, 234, 0.5)';
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        if (this.image) {
            ctx.drawImage(
                this.image,
                this.x - this.radius,
                this.y - this.radius,
                this.radius * 2,
                this.radius * 2
            );
        } else {
            // Default appearance with gradient
            const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
            gradient.addColorStop(0, '#FF8C8C');
            gradient.addColorStop(1, '#FF6B6B');
            ctx.fillStyle = gradient;
            ctx.fill();
        }

        ctx.restore();

        // Draw border with shadow
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            radius: this.radius
        };
    }
}
