// Fireworks Particle Class
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.velocity = {
            x: (Math.random() - 0.5) * 8,
            y: (Math.random() - 0.5) * 8
        };
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.015;
        this.radius = Math.random() * 3 + 2;
    }

    update() {
        this.velocity.y += 0.1; // gravity
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.alpha <= 0;
    }
}

// Fireworks Manager
class FireworksManager {
    constructor() {
        this.canvas = document.getElementById('fireworks-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.active = false;
        this.colors = ['#FF1461', '#18FF92', '#5A87FF', '#FBF38C', '#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF'];
        
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        window.addEventListener('resize', () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        });
    }

    start() {
        this.active = true;
        this.animate();
        // Create bursts every 300ms for 3 seconds
        let burstCount = 0;
        const burstInterval = setInterval(() => {
            this.createBurst();
            burstCount++;
            if (burstCount >= 10) {
                clearInterval(burstInterval);
            }
        }, 300);
    }

    stop() {
        this.active = false;
        this.particles = [];
    }

    createBurst() {
        const x = Math.random() * this.canvas.width;
        const y = Math.random() * this.canvas.height * 0.5;
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        
        for (let i = 0; i < 50; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    animate() {
        if (!this.active && this.particles.length === 0) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles = this.particles.filter(particle => {
            particle.update();
            particle.draw(this.ctx);
            return !particle.isDead();
        });

        requestAnimationFrame(() => this.animate());
    }
}
