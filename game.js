const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

class Ball {
    constructor(x, y, radius, speedX, speedY, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speedX = speedX;
        this.speedY = speedY;
        this.color = color;
    }

    draw() {
        ctx.save();
        // Efecto de brillo neón para las pelotas
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
        ctx.restore();
    }

    move() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
            this.speedY = -this.speedY;
        }
    }

    reset() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        // Velocidad aleatoria al resetear para mayor reto
        this.speedX = (Math.random() > 0.5 ? 1 : -1) * (Math.abs(this.speedX));
    }
}

class Paddle {
    constructor(x, y, width, height, color, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.isPlayer = isPlayer;
        this.speed = 8;
    }

    draw() {
        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        
        // Dibujamos con bordes redondeados para un look moderno
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.roundRect(this.x, this.y, this.width, this.height, 5);
        ctx.fill();
        ctx.restore();
    }

    move(direction) {
        if (direction === 'up' && this.y > 0) this.y -= this.speed;
        if (direction === 'down' && this.y + this.height < canvas.height) this.y += this.speed;
    }

    autoMove(balls) {
        // La IA persigue a la pelota más cercana a su campo
        const closestBall = balls.reduce((prev, curr) => 
            (curr.x > prev.x) ? curr : prev
        );
        
        if (closestBall.y < this.y + this.height / 2) {
            this.y -= this.speed * 0.8; // Un poco más lenta para que sea ganable
        } else {
            this.y += this.speed * 0.8;
        }
    }
}

class Game {
    constructor() {
        // Requisito: 5 pelotas, diferente tamaño, color y velocidad [cite: 21]
        this.balls = [
            new Ball(400, 300, 8, 5, 5, '#ff00ff'),   // Neón Magenta
            new Ball(400, 300, 14, 3, -3, '#00ffff'), // Cyan
            new Ball(400, 300, 10, -4, 6, '#ffff00'), // Amarillo
            new Ball(400, 300, 6, 7, -2, '#ff4e00'),  // Naranja fuego
            new Ball(400, 300, 18, 2, 4, '#7df9ff')   // Azul eléctrico
        ];

        // Requisito: Paleta jugador doble de alto (200px vs 100px) [cite: 20]
        this.player = new Paddle(15, 200, 12, 200, '#00ff00', true); 
        this.cpu = new Paddle(canvas.width - 27, 250, 12, 100, '#ff0044', false);
        
        this.keys = {};
        this.handleInput();
    }

    handleInput() {
        window.addEventListener('keydown', e => this.keys[e.key] = true);
        window.addEventListener('keyup', e => this.keys[e.key] = false);
    }

    update() {
        if (this.keys['ArrowUp']) this.player.move('up');
        if (this.keys['ArrowDown']) this.player.move('down');

        this.cpu.autoMove(this.balls);

        this.balls.forEach(ball => {
            ball.move();

            // Colisión Jugador (debe detectar todas las pelotas) [cite: 22]
            if (ball.x - ball.radius <= this.player.x + this.player.width &&
                ball.y > this.player.y && ball.y < this.player.y + this.player.height) {
                ball.speedX = Math.abs(ball.speedX) * 1.05; // Aumenta velocidad al rebotar
            }

            // Colisión CPU
            if (ball.x + ball.radius >= this.cpu.x &&
                ball.y > this.cpu.y && ball.y < this.cpu.y + this.cpu.height) {
                ball.speedX = -Math.abs(ball.speedX);
            }

            if (ball.x < 0 || ball.x > canvas.width) ball.reset();
        });
    }

    draw() {
        // Fondo con un ligero rastro de movimiento
        ctx.fillStyle = 'rgba(18, 18, 18, 0.3)'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Línea central decorativa
        ctx.setLineDash([10, 10]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);

        this.balls.forEach(ball => ball.draw());
        this.player.draw();
        this.cpu.draw();
    }

    run() {
        const loop = () => {
            this.update();
            this.draw();
            requestAnimationFrame(loop);
        };
        loop();
    }
}

new Game().run();