import { FIELD, TEAM_SENJA, TEAM_TELUK } from './config.js';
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
    ctx.fillRect(40, 20, FIELD.width - 80, 40);
    ctx.fillRect(40, FIELD.height - 60, FIELD.width - 80, 40);

    // Crowd dots
    for (let x = 60; x < FIELD.width - 60; x += 20) {
      ctx.fillStyle = (x % 40 === 0) ? '#ff6b00' : '#00bcd4';
      ctx.fillRect(x, 30, 8, 16);
      ctx.fillRect(x, FIELD.height - 46, 8, 16);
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
      ctx.fillStyle = `rgba(255, 255, 255, ${idx * 0.1})`;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ball shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(ball.x + 3, ball.y + 6, 10, 0, Math.PI * 2);
    ctx.fill();

    // Ball body
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 4. Draw Players
    state.players.forEach(p => {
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

      // Controlled indicator ring
      if (p.controlled) {
        ctx.strokeStyle = '#facc15'; // yellow ring
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stamina bar for controlled player
      if (p.controlled) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(p.x - 20, p.y - 28, 40, 6);
        ctx.fillStyle = p.stamina > 30 ? '#22c55e' : '#ef4444';
        ctx.fillRect(p.x - 19, p.y - 27, (38 * p.stamina) / 100, 4);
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

      // GOL Banner
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, FIELD.height / 2 - 80, FIELD.width, 160);

      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 72px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GOL! ' + (state.lastScorer ? state.lastScorer.name : ''), FIELD.width / 2, FIELD.height / 2);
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
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);

      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PELUIT PANJANG', FIELD.width / 2, FIELD.height / 2 - 70);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(`SKOR AKHIR: SENJA ${state.scoreSenja} - ${state.scoreTeluk} TELUK`, FIELD.width / 2, FIELD.height / 2);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px sans-serif';
      ctx.fillText('Tekan R untuk Main Lagi', FIELD.width / 2, FIELD.height / 2 + 70);
    }

    ctx.restore();
  }
}
