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

    // 1. Draw Environment / Crowd / Backdrop (Night Stadium & Floodlights)
    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, this.width, this.height);

    // Floodlight cones from top corners
    const gradL = ctx.createRadialGradient(0, 0, 10, 0, 0, 800);
    gradL.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    gradL.addColorStop(0.4, 'rgba(255, 255, 255, 0.05)');
    gradL.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradL;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(FIELD.width / 2, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.fill();

    const gradR = ctx.createRadialGradient(FIELD.width, 0, 10, FIELD.width, 0, 800);
    gradR.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    gradR.addColorStop(0.4, 'rgba(255, 255, 255, 0.05)');
    gradR.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradR;
    ctx.beginPath();
    ctx.moveTo(FIELD.width, 0);
    ctx.lineTo(0, FIELD.height);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.fill();

    // Crowd stands around pitch (Top, Left, Right)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(40, 15, FIELD.width - 80, 45); // Top stand
    ctx.fillRect(15, 60, 60, FIELD.pitchHeight); // Left stand
    ctx.fillRect(FIELD.width - 75, 60, 60, FIELD.pitchHeight); // Right stand

    // Crowd spectators (deretan kepala/bahu bulat kecil bervariasi dengan seed, sebagian melompat saat gol)
    const shirtColors = ['#ff6b00', '#00bcd4', '#facc15', '#ef4444', '#3b82f6', '#a855f7', '#ffffff', '#22c55e'];
    
    // Top stand spectators
    for (let x = 50; x < FIELD.width - 50; x += 12) {
      for (let row = 0; row < 2; row++) {
        const rowSeed = Math.sin((x + row * 99) * 43.123 + state.seed) * 10000;
        const rowFrac = Math.abs(rowSeed) - Math.floor(Math.abs(rowSeed));
        const shirt = shirtColors[Math.floor(rowFrac * shirtColors.length)];
        
        let pyTop = (row === 0) ? 24 : 39;
        if (state.phase === PHASES.GOAL && (Math.floor(rowFrac * 10) % 2 === 0)) {
          pyTop -= 8;
        }
        ctx.fillStyle = shirt;
        ctx.fillRect(x - 4, pyTop + 2, 8, 6);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(x, pyTop, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Left & Right stand spectators (vertical strips)
    for (let y = 75; y < FIELD.height - 75; y += 14) {
      for (let col = 0; col < 2; col++) {
        const colSeed = Math.sin((y + col * 77) * 31.321 + state.seed) * 10000;
        const colFrac = Math.abs(colSeed) - Math.floor(Math.abs(colSeed));
        const shirt = shirtColors[Math.floor(colFrac * shirtColors.length)];

        let pxLeft = (col === 0) ? 28 : 52;
        let pxRight = (col === 0) ? FIELD.width - 62 : FIELD.width - 38;
        let jumpY = 0;
        if (state.phase === PHASES.GOAL && (Math.floor(colFrac * 10) % 2 === 0)) {
          jumpY = -6;
        }

        // Left spectator
        ctx.fillStyle = shirt;
        ctx.fillRect(pxLeft - 3, y + 2 + jumpY, 6, 8);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(pxLeft, y + jumpY, 3, 0, Math.PI * 2);
        ctx.fill();

        // Right spectator
        ctx.fillStyle = shirt;
        ctx.fillRect(pxRight - 3, y + 2 + jumpY, 6, 8);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(pxRight, y + jumpY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Draw Pitch (Grass)
    const px = FIELD.pitchX;
    const py = FIELD.pitchY;
    const pw = FIELD.pitchWidth;
    const ph = FIELD.pitchHeight;

    // Grass background (darker green for night match)
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(px, py, pw, ph);

    // Mowing stripes (higher contrast)
    const stripeWidth = 80;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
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

    // 3. Draw Players First (so ball is drawn above players)
    state.players.forEach(p => {
      const dir = p.team.dir;
      const isDivingGk = p.role === 'gk' && p.team === TEAM_TELUK && (p.diving || state.phase === PHASES.GOAL);
      
      if (isDivingGk) {
        // Short motion line for diving GK
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(p.x - 10, p.y + 5);
        ctx.lineTo(p.x - 32 * dir, p.y + 15);
        ctx.stroke();
        ctx.setLineDash([]);

        // Slanted / elliptical GK figure
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-0.35 * dir);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(3, 5, 19, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Shorts / legs
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-10, -4, 12, 10);

        // Jersey body
        ctx.fillStyle = p.team.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Head
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(14, -2, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Hair
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(15, -4, 4.5, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Number on diving GK
        ctx.fillStyle = p.team.numberColor;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.number, p.x, p.y);
      } else {
        // Shadow (elips di bawah)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(p.x + 2 * dir, p.y + 4, 14, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs / shorts (dua kaki/celana pendek warna gelap)
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(p.x - 6, p.y + 3, 4, 11);
        ctx.fillRect(p.x + 2, p.y + 3, 4, 11);

        // Jersey body (badan/baju warna tim)
        ctx.fillStyle = p.team.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Head (kepala bundar warna kulit dengan rambut gelap menghadap arah serang)
        const headX = p.x + dir * 4;
        const headY = p.y - 14;
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(headX, headY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(headX, headY - 2, 4.5, Math.PI, Math.PI * 2);
        ctx.fill();

        // Number on chest (nomor kecil terbaca di dada)
        ctx.fillStyle = p.team.numberColor;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.number, p.x, p.y);
      }

      // Controlled indicator ring
      if (p.controlled) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stamina bar for controlled player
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

      // Name + Number label for controlled player OR passReceiver
      if (p.controlled || p.passReceiver) {
        const labelText = `${p.name.toUpperCase()} ${p.number}`;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(labelText, p.x, p.y - 23);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(labelText, p.x, p.y - 23);
      }
    });

    // Buildup passing line & receiver highlight ring
    const receiver = state.players.find(p => p.passReceiver);
    if (receiver && state.shotName === 'buildup') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(state.ball.x, state.ball.y);
      ctx.lineTo(receiver.x, receiver.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#00bcd4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(receiver.x, receiver.y, 26, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Draw Ball & Trail (di atas pemain pada urutan gambar)
    const ball = state.ball;
    ball.trail.forEach((pos, idx) => {
      const alpha = (idx + 1) / ball.trail.length;
      const radius = 2 + (idx * (7 / Math.max(1, ball.trail.length)));
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha)})`;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ball shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(ball.x + 3, ball.y + 6, BALL_CONFIG.radius + 1, 0, Math.PI * 2);
    ctx.fill();

    // Ball body (white with dark pentagons & thicker outline)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_CONFIG.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Small dark pentagon patches on football
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 4, 0, Math.PI * 2);
    ctx.fill();
    const patchOffsets = [
      { dx: -5, dy: -4 },
      { dx: 5, dy: -4 },
      { dx: 0, dy: 6 },
      { dx: -6, dy: 2 },
      { dx: 6, dy: 2 }
    ];
    patchOffsets.forEach(off => {
      ctx.beginPath();
      ctx.arc(ball.x + off.dx, ball.y + off.dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. HUD (Top Scoreboard Bar & Sponsor Strip)
    // Top Scoreboard Bar (Height 56px, dark solid background with thin bright bottom border)
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, FIELD.width, 56);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(FIELD.width, 56);
    ctx.stroke();

    // Left team badge + name (SENJA, oranye)
    ctx.fillStyle = TEAM_SENJA.color;
    ctx.beginPath();
    ctx.arc(60, 28, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = TEAM_SENJA.color;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SENJA', 82, 28);

    // Center score (large)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${state.scoreSenja} - ${state.scoreTeluk}`, FIELD.width / 2, 22);

    // Center clock (below score) & half label ("BABAK 2")
    const mins = Math.floor(state.timeRemaining / 60);
    const secs = Math.floor(state.timeRemaining % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(timeStr, FIELD.width / 2 - 45, 43);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BABAK 2', FIELD.width / 2 + 45, 43);

    // Right team name (TELUK, teal) + lencana warna tim
    ctx.fillStyle = TEAM_TELUK.color;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('TELUK', FIELD.width - 82, 28);

    ctx.fillStyle = TEAM_TELUK.color;
    ctx.beginPath();
    ctx.arc(FIELD.width - 60, 28, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Sponsor Strip (Below scoreboard bar, y: 56 to 74)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 56, FIELD.width, 18);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 74);
    ctx.lineTo(FIELD.width, 74);
    ctx.stroke();

    const sponsors = [
      { name: 'WARUNG BU DEWI', bg: '#1e3a8a', fg: '#ffffff' },
      { name: 'KOPI KAMPUNG', bg: '#78350f', fg: '#fde68a' },
      { name: 'SOTO UDIN', bg: '#065f46', fg: '#6ee7b7' },
      { name: 'ES TEH 3R', bg: '#1e40af', fg: '#93c5fd' },
      { name: 'MARTABAK BANGKA', bg: '#831843', fg: '#f472b6' },
      { name: 'BAKSO KABUT', bg: '#365314', fg: '#bef264' },
      { name: 'PECEL LELE 99', bg: '#581c87', fg: '#d8b4fe' },
      { name: 'SAYUR FRESH', bg: '#134e4a', fg: '#5eead4' }
    ];

    const boxWidth = 140;
    const boxHeight = 14;
    const startX = (FIELD.width - (sponsors.length * 152)) / 2;
    sponsors.forEach((spo, i) => {
      const bx = startX + i * 152;
      const by = 58;
      ctx.fillStyle = spo.bg;
      ctx.roundRect(bx, by, boxWidth, boxHeight, 3);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      ctx.fillStyle = spo.fg;
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spo.name, bx + boxWidth / 2, by + boxHeight / 2);
    });

    // Bottom HUD Bar (y: FIELD.height - 56, height: 56, width: FIELD.width)
    const barY = FIELD.height - 56;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, barY, FIELD.width, 56);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, barY);
    ctx.lineTo(FIELD.width, barY);
    ctx.stroke();

    // (a) Controlled Player Card (Left section: x from 20 to 380)
    const controlledPlayer = state.players.find(p => p.controlled) || state.players[1];
    if (controlledPlayer) {
      ctx.fillStyle = TEAM_SENJA.color;
      ctx.beginPath();
      ctx.arc(45, barY + 28, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(controlledPlayer.number, 45, barY + 28);

      ctx.textAlign = 'left';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(controlledPlayer.name.toUpperCase(), 70, barY + 20);

      // Stamina Bar
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px sans-serif';
      ctx.fillText('STA:', 70, barY + 39);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(102, barY + 31, 90, 10, 3);
      ctx.fill();
      ctx.stroke();
      const staFill = (86 * Math.max(0, Math.min(100, controlledPlayer.stamina))) / 100;
      ctx.fillStyle = controlledPlayer.stamina > 30 ? '#22c55e' : '#ef4444';
      ctx.fillRect(104, barY + 33, staFill, 6);

      // Shot Power Bar
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px sans-serif';
      ctx.fillText('PWR:', 205, barY + 39);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(238, barY + 31, 90, 10, 3);
      ctx.fill();
      ctx.stroke();
      const pwrFill = (86 * (controlledPlayer.shotPower || 100)) / 100;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(240, barY + 33, pwrFill, 6);
    }

    // (b) Center Ticker (Center section: x from 380 to 890)
    let tickerText = 'LIVE — Pertandingan berjalan sengit, duel lini tengah memperebutkan penguasaan bola';
    if (state.shotName === 'kickoff' || state.phase === PHASES.KICKOFF) {
      tickerText = 'LIVE — Kick-off babak kedua! Senja FC memulai serangan cepat dari lini tengah';
    } else if (state.shotName === 'buildup') {
      tickerText = 'LIVE — Umpan terobosan indah dari Senja FC membangun tekanan di pertahanan Teluk FC';
    } else if (state.shotName === 'goal' || state.phase === PHASES.GOAL) {
      tickerText = `LIVE — GOL! Tembakan akurat menjebol gawang, ${state.lastScorer ? state.lastScorer.name : 'Senja'} merayakan gol gemilang`;
    } else if (state.shotName === 'end' || state.phase === PHASES.END) {
      tickerText = 'LIVE — Peluit akhir dibunyikan! Kemenangan dramatis menutup laga seru Lapangan Senja';
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(380, barY + 12, 510, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tickerText, 635, barY + 28);

    // (c) Right Stats (Right section: x from 900 to 1260)
    const senjaPoss = Math.round((state.possessionSenjaSeconds / (state.possessionSenjaSeconds + state.possessionTelukSeconds || 1)) * 100);
    const telukPoss = 100 - senjaPoss;

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('TEMBAKAN', 910, barY + 16);
    ctx.fillText('PENGUASAAN', 1010, barY + 16);
    ctx.fillText('OPERAN', 1160, barY + 16);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${state.shotsSenja} - ${state.shotsTeluk}`, 910, barY + 38);
    ctx.fillText(`${senjaPoss}% - ${telukPoss}%`, 1010, barY + 38);
    ctx.fillText(`${state.passesSenja} - ${state.passesTeluk}`, 1160, barY + 38);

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

      // GOL Banner Raksasa
      const bw = 580;
      const bh = 150;
      const bx = FIELD.width / 2 - bw / 2;
      const by = 90;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 16);
      ctx.fill();
      ctx.stroke();

      // Line 1: "GOL!" (jauh lebih besar, sekitar 1.5x)
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 84px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GOL!', bx + bw / 2, by + 50);

      // Line 2: NAMA PENCETAK + SKOR BARU ("BAMBANG • SENJA 2 - 0 TELUK")
      const scorerName = state.lastScorer && state.lastScorer.name ? state.lastScorer.name.toUpperCase() : 'BAMBANG';
      const scoreText = `${scorerName} • SENJA ${state.scoreSenja} - ${state.scoreTeluk} TELUK`;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(scoreText, bx + bw / 2, by + 115);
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
