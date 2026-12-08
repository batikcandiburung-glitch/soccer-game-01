import { FIELD, TEAM_SENJA, TEAM_TELUK, MATCH_DURATION, PLAYER_CONFIG } from './config.js';
import { createRandom } from './random.js';

export const PHASES = {
  TITLE: 'title',
  KICKOFF: 'kickoff',
  PLAYING: 'playing',
  GOAL: 'goal',
  END: 'end',
};

export class GameState {
  constructor(seed = Date.now()) {
    this.seed = seed;
    this.random = createRandom(seed);
    this.phase = PHASES.TITLE;
    this.scoreSenja = 0;
    this.scoreTeluk = 0;
    this.timeRemaining = MATCH_DURATION;
    this.matchTimeElapsed = 0;
    this.controlledIndex = 2; // Default controlled Senja outfield player (index 2)
    this.lastScorer = null;
    this.goalTimer = 0;
    this.confetti = [];
    this.possessionSenjaSeconds = 60;
    this.possessionTelukSeconds = 60;
    this.shotsSenja = 0;
    this.shotsTeluk = 0;
    this.passesSenja = 0;
    this.passesTeluk = 0;
    this.momentum = 50;
    
    this.ball = {
      x: FIELD.width / 2,
      y: FIELD.height / 2,
      vx: 0,
      vy: 0,
      z: 0,
      vz: 0,
      trail: [],
    };

    this.players = [];
    this.initPlayers();
  }

  initPlayers() {
    this.players = [];
    const senjaNames = ['Bambang', 'Agus', 'Joko', 'Eko'];
    const telukNames = ['Doni', 'Bayu', 'Fajar', 'Galih'];

    // Senja FC (Team 1, attacking right)
    // GK (1)
    this.players.push({
      team: TEAM_SENJA,
      role: 'gk',
      number: 1,
      name: 'Udin',
      x: FIELD.pitchX + 30,
      y: FIELD.height / 2,
      vx: 0, vy: 0,
      baseX: FIELD.pitchX + 30,
      baseY: FIELD.height / 2,
      stamina: PLAYER_CONFIG.staminaMax,
      shotPower: 100,
      controlled: false,
    });
    // Outfield players (2, 3, 4, 5)
    const senjaPositions = [
      { x: FIELD.pitchX + 250, y: FIELD.height / 2 - 140 },
      { x: FIELD.pitchX + 250, y: FIELD.height / 2 + 140 },
      { x: FIELD.pitchX + 450, y: FIELD.height / 2 - 80 },
      { x: FIELD.pitchX + 450, y: FIELD.height / 2 + 80 },
    ];
    senjaPositions.forEach((pos, idx) => {
      this.players.push({
        team: TEAM_SENJA,
        role: 'field',
        number: idx + 2,
        name: senjaNames[idx],
        x: pos.x,
        y: pos.y,
        vx: 0, vy: 0,
        baseX: pos.x,
        baseY: pos.y,
        stamina: PLAYER_CONFIG.staminaMax,
        shotPower: 100,
        controlled: idx === 1, // default controlled is index 2 in array (Senja player #3)
      });
    });

    // Teluk FC (Team 2, attacking left)
    // GK (1)
    this.players.push({
      team: TEAM_TELUK,
      role: 'gk',
      number: 1,
      name: 'Rian',
      x: FIELD.pitchX + FIELD.pitchWidth - 30,
      y: FIELD.height / 2,
      vx: 0, vy: 0,
      baseX: FIELD.pitchX + FIELD.pitchWidth - 30,
      baseY: FIELD.height / 2,
      stamina: PLAYER_CONFIG.staminaMax,
      shotPower: 100,
      controlled: false,
    });
    // Outfield players (2, 3, 4, 5)
    const telukPositions = [
      { x: FIELD.pitchX + FIELD.pitchWidth - 250, y: FIELD.height / 2 - 140 },
      { x: FIELD.pitchX + FIELD.pitchWidth - 250, y: FIELD.height / 2 + 140 },
      { x: FIELD.pitchX + FIELD.pitchWidth - 450, y: FIELD.height / 2 - 80 },
      { x: FIELD.pitchX + FIELD.pitchWidth - 450, y: FIELD.height / 2 + 80 },
    ];
    telukPositions.forEach((pos, idx) => {
      this.players.push({
        team: TEAM_TELUK,
        role: 'field',
        number: idx + 2,
        name: telukNames[idx],
        x: pos.x,
        y: pos.y,
        vx: 0, vy: 0,
        baseX: pos.x,
        baseY: pos.y,
        stamina: PLAYER_CONFIG.staminaMax,
        shotPower: 100,
        controlled: false,
      });
    });
  }

  resetKickoff(scoringTeam = null) {
    this.ball.x = FIELD.width / 2;
    this.ball.y = FIELD.height / 2;
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.ball.z = 0;
    this.ball.vz = 0;
    this.ball.trail = [];

    // Reset player positions to base formations
    this.players.forEach(p => {
      p.x = p.baseX;
      p.y = p.baseY;
      p.vx = 0;
      p.vy = 0;
    });

    if (scoringTeam) {
      this.phase = PHASES.GOAL;
      this.goalTimer = 2.5; // 2.5 seconds goal celebration banner
      this.lastScorer = scoringTeam;
      this.spawnConfetti();
    } else {
      this.phase = PHASES.PLAYING;
    }
  }

  spawnConfetti() {
    this.confetti = [];
    for (let i = 0; i < 120; i++) {
      this.confetti.push({
        x: FIELD.width / 2 + (this.random() - 0.5) * 600,
        y: FIELD.height / 2 + (this.random() - 0.5) * 300,
        vx: (this.random() - 0.5) * 400,
        vy: (this.random() - 0.5) * 400 - 100,
        color: this.random() > 0.5 ? '#ff6b00' : '#00bcd4',
        size: 6 + this.random() * 6,
        rotation: this.random() * Math.PI * 2,
        vrot: (this.random() - 0.5) * 10,
      });
    }
  }
}
