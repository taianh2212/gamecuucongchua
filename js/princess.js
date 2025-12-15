// Princess Class - Công chúa với vương miện
class Princess {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.image = null;
        this.speed = 3;
    }

    setImage(img) {
        this.image = img;
    }

    update() {
        this.x -= this.speed;
    }

    draw(ctx) {
        ctx.save();
        
        // Draw crown above with glow
        this.drawCrown(ctx);

        // Draw circle with image and glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
        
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
            gradient.addColorStop(0, '#FFD6E8');
            gradient.addColorStop(1, '#FFB6C1');
            ctx.fillStyle = gradient;
            ctx.fill();
        }

        ctx.restore();

        // Draw border with golden glow
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
    }

    drawCrown(ctx) {
        const crownY = this.y - this.radius - 25;
        const crownX = this.x;

        // Crown shadow
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(255, 215, 0, 0.6)';

        // Crown base
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(crownX - 15, crownY + 15);
        ctx.lineTo(crownX - 10, crownY);
        ctx.lineTo(crownX - 5, crownY + 10);
        ctx.lineTo(crownX, crownY - 5);
        ctx.lineTo(crownX + 5, crownY + 10);
        ctx.lineTo(crownX + 10, crownY);
        ctx.lineTo(crownX + 15, crownY + 15);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // Crown jewels with sparkle
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#FF0000';
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(crownX, crownY + 5, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Side jewels
        ctx.fillStyle = '#00FFFF';
        ctx.beginPath();
        ctx.arc(crownX - 8, crownY + 8, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(crownX + 8, crownY + 8, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            radius: this.radius
        };
    }
}
