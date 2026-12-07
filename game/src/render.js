import { FIELD, TEAM_SENJA, TEAM_TELUK, BALL_CONFIG } from './config.js';
import { PHASES } from './state.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = FIELD.width;
    this.height = FIELD.height;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.scale(dpr, dpr);
    this.scaleX = w / this.width;
    this.scaleY = h / this.height;
    this.scale = Math.min(this.scaleX, this.scaleY);
  }

  render(state) {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Letterbox / centering
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.translate((w - this.width * this.scale) / 2, (h - this.height * this.scale) / 2);
    ctx.scale(this.scale, this.scale);

    // 1. Draw Environment / Crowd / Backdrop
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, this.width, this.height);

    // Crowd stands around pitch
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(40, 15, FIELD.width - 80, 45);
    ctx.fillRect(40, FIELD.height - 60, FIELD.width - 80, 45);

    // Crowd spectators (deretan kepala/bahu bulat kecil bervariasi dengan seed, sebagian melompat saat gol)
    const shirtColors = ['#ff6b00', '#00bcd4', '#facc15', '#ef4444', '#3b82f6', '#a855f7', '#ffffff', '#22c55e'];
    for (let x = 50; x < FIELD.width - 50; x += 12) {
      // Top stand spectators (2 rows)
      for (let row = 0; row < 2; row++) {
        const rowSeed = Math.sin((x + row * 99) * 43.123 + state.seed) * 10000;
        const rowFrac = Math.abs(rowSeed) - Math.floor(Math.abs(rowSeed));
        const shirt = shirtColors[Math.floor(rowFrac * shirtColors.length)];
        
        let py = (row === 0) ? 24 : 39;
        if (state.phase === PHASES.GOAL && (Math.floor(rowFrac * 10) % 2 === 0)) {
          py -= 8; // jumping on goal
        }

        // Body / shoulders
        ctx.fillStyle = shirt;
        ctx.fillRect(x - 4, py + 2, 8, 6);
        // Head
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(x, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bottom stand spectators (2 rows)
      for (let row = 0; row < 2; row++) {
        const rowSeed = Math.sin((x + row * 88) * 55.456 + state.seed) * 10000;
        const rowFrac = Math.abs(rowSeed) - Math.floor(Math.abs(rowSeed));
        const shirt = shirtColors[Math.floor(rowFrac * shirtColors.length)];
        
        let py = (row === 0) ? FIELD.height - 48 : FIELD.height - 33;
        if (state.phase === PHASES.GOAL && (Math.floor(rowFrac * 10) % 2 === 0)) {
          py -= 8; // jumping on goal
        }

        // Body / shoulders
        ctx.fillStyle = shirt;
        ctx.fillRect(x - 4, py + 2, 8, 6);
        // Head
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(x, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Draw Pitch (Grass)
    const px = FIELD.pitchX;
    const py = FIELD.pitchY;
    const pw = FIELD.pitchWidth;
    const ph = FIELD.pitchHeight;

    // Grass background
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px, py, pw, ph);

    // Mowing stripes
    const stripeWidth = 80;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    for (let x = px; x < px + pw; x += stripeWidth * 2) {
      ctx.fillRect(x, py, stripeWidth, ph);
    }

    // Pitch Lines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(px, py, pw, ph);

    // Center Line
    ctx.beginPath();
    ctx.moveTo(FIELD.width / 2, py);
    ctx.lineTo(FIELD.width / 2, py + ph);
    ctx.stroke();

    // Center Circle
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, FIELD.height / 2, 90, 0, Math.PI * 2);
    ctx.stroke();

    // Center Spot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, FIELD.height / 2, 6, 0, Math.PI * 2);
    ctx.fill();

    // Penalty Boxes
    // Left Box
    ctx.strokeRect(px, FIELD.height / 2 - 140, 180, 280);
    // Right Box
    ctx.strokeRect(px + pw - 180, FIELD.height / 2 - 140, 180, 280);

    // Goals & Nets
    const goalWidth = 120;
    const goalDepth = 40;
    const goalY = FIELD.height / 2 - goalWidth / 2;

    // Left Goal (Teluk)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(px - goalDepth, goalY, goalDepth, goalWidth);
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(px - goalDepth, goalY, goalDepth, goalWidth);

    // Right Goal (Senja)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(px + pw, goalY, goalDepth, goalWidth);
    ctx.strokeRect(px + pw, goalY, goalDepth, goalWidth);

    // 3. Draw Ball & Trail
    const ball = state.ball;
    ball.trail.forEach((pos, idx) => {
      const alpha = (idx + 1) * 0.18;
      const radius = 6 + (idx * 1.2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ball shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(ball.x + 3, ball.y + 6, BALL_CONFIG.radius + 1, 0, Math.PI * 2);
    ctx.fill();

    // Ball body
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_CONFIG.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Buildup passing line & receiver highlight ring
    const receiver = state.players.find(p => p.passReceiver);
    if (receiver && state.shotName === 'buildup') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      ctx.lineTo(receiver.x, receiver.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#00bcd4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(receiver.x, receiver.y, 26, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Draw Players
    state.players.forEach(p => {
      const isDivingGk = p.role === 'gk' && p.team === TEAM_TELUK && (p.diving || state.phase === PHASES.GOAL);
      if (isDivingGk) {
        // Short motion line for diving GK
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(p.x - 10, p.y + 5);
        ctx.lineTo(p.x - 32, p.y + 15);
        ctx.stroke();
        ctx.setLineDash([]);

        // Slanted / elliptical GK shape
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-0.35);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(3, 5, 19, 13, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.team.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();

        // Number
        ctx.fillStyle = p.team.numberColor;
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.number, p.x, p.y);
      } else {
        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(p.x + 2, p.y + 4, 16, 0, Math.PI * 2);
        ctx.fill();

        // Jersey body
        ctx.fillStyle = p.team.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Number
        ctx.fillStyle = p.team.numberColor;
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.number, p.x, p.y);
      }

      // Controlled indicator ring
      if (p.controlled) {
        ctx.strokeStyle = '#facc15'; // yellow ring
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stamina bar for controlled player (thicker, high contrast, below player)
      if (p.controlled) {
        const barW = 44;
        const barH = 8;
        const bx = p.x - barW / 2;
        const by = p.y + 21;

        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, barW, barH, 3);
        ctx.fill();
        ctx.stroke();

        const fillW = ((barW - 4) * p.stamina) / 100;
        ctx.fillStyle = p.stamina > 30 ? '#22c55e' : '#ef4444';
        ctx.fillRect(bx + 2, by + 2, fillW, barH - 4);
      }
    });

    // 5. HUD (Scoreboard & Clock)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(FIELD.width / 2 - 220, 10, 440, 50, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = TEAM_SENJA.color;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('SENJA', FIELD.width / 2 - 70, 35);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.scoreSenja} - ${state.scoreTeluk}`, FIELD.width / 2, 35);

    ctx.fillStyle = TEAM_TELUK.color;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('TELUK', FIELD.width / 2 + 70, 35);

    // Clock
    const mins = Math.floor(state.timeRemaining / 60);
    const secs = Math.floor(state.timeRemaining % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(timeStr, FIELD.width / 2, 52);

    // Kickoff Staging Overlay
    if (state.shotName === 'kickoff') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(FIELD.width / 2 - 280, 75, 560, 95, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff6b00';
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LAPANGAN SENJA', FIELD.width / 2, 115);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('Tekan Enter untuk Kickoff', FIELD.width / 2, 150);
    }

    // 6. Goal Celebration Overlay
    if (state.phase === PHASES.GOAL) {
      // Confetti
      state.confetti.forEach(c => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size);
        ctx.restore();
      });

      // GOL Banner (shifted up so ball near goal line is not covered)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(FIELD.width / 2 - 300, 130, 600, 110, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GOL! ' + (state.lastScorer ? state.lastScorer.name : ''), FIELD.width / 2, 185);
    }

    // 7. Title Screen
    if (state.phase === PHASES.TITLE) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);

      ctx.fillStyle = '#ff6b00';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LAPANGAN SENJA', FIELD.width / 2, FIELD.height / 2 - 60);

      ctx.fillStyle = '#00bcd4';
      ctx.font = '24px sans-serif';
      ctx.fillText('Sepak Bola Kampung 5 vs 5', FIELD.width / 2, FIELD.height / 2 + 10);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Tekan ENTER atau KLIK untuk Kickoff', FIELD.width / 2, FIELD.height / 2 + 80);
    }

    // 8. End Screen
    if (state.phase === PHASES.END) {
      // Confetti
      state.confetti.forEach(c => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size);
        ctx.restore();
      });

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);

      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PELUIT PANJANG', FIELD.width / 2, FIELD.height / 2 - 85);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(`SKOR AKHIR: SENJA ${state.scoreSenja} - ${state.scoreTeluk} TELUK`, FIELD.width / 2, FIELD.height / 2 - 25);

      const winnerText = state.scoreSenja > state.scoreTeluk ? `${TEAM_SENJA.name} MENANG!` : (state.scoreSenja < state.scoreTeluk ? `${TEAM_TELUK.name} MENANG!` : 'SERI!');
      ctx.fillStyle = '#ff6b00';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText(winnerText, FIELD.width / 2, FIELD.height / 2 + 30);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px sans-serif';
      ctx.fillText('Tekan R untuk Main Lagi', FIELD.width / 2, FIELD.height / 2 + 95);
    }

    ctx.restore();
  }
}
