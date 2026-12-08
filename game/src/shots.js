import { PHASES } from './state.js';
import { TEAM_SENJA, TEAM_TELUK, MATCH_DURATION } from './config.js';

export function stageShot(name, state, world) {
  state.shotName = name;
  if (name === 'kickoff') {
    state.scoreSenja = 0;
    state.scoreTeluk = 0;
    state.shotsSenja = 0;
    state.shotsTeluk = 0;
    state.passesSenja = 0;
    state.passesTeluk = 0;
    state.possessionSenjaSeconds = 60;
    state.possessionTelukSeconds = 60;
    state.momentum = 50;
    state.timeRemaining = MATCH_DURATION;
    state.resetKickoff();
    state.phase = PHASES.PLAYING;
  } else if (name === 'buildup') {
    state.scoreSenja = 0;
    state.scoreTeluk = 0;
    state.shotsSenja = 7;
    state.shotsTeluk = 4;
    state.passesSenja = 29;
    state.passesTeluk = 18;
    state.possessionSenjaSeconds = 68;
    state.possessionTelukSeconds = 52;
    state.momentum = 65;
    state.timeRemaining = MATCH_DURATION;
    state.ball.x = 750;
    state.ball.y = 360;
    state.ball.vx = 150;
    state.ball.vy = -30;

    const senjaField = state.players.filter(p => p.team === TEAM_SENJA && p.role === 'field');
    if (senjaField.length >= 2) {
      senjaField[0].x = 735;
      senjaField[0].y = 360;
      senjaField[0].controlled = true;
      senjaField[1].x = 980;
      senjaField[1].y = 260;
      senjaField[1].passReceiver = true;
    }
    state.phase = PHASES.PLAYING;
  } else if (name === 'goal') {
    state.scoreSenja = 2;
    state.scoreTeluk = 0;
    state.shotsSenja = 8;
    state.shotsTeluk = 4;
    state.passesSenja = 31;
    state.passesTeluk = 19;
    state.possessionSenjaSeconds = 70;
    state.possessionTelukSeconds = 50;
    state.momentum = 72;
    state.timeRemaining = MATCH_DURATION;
    state.resetKickoff(TEAM_SENJA);

    // PENTING: atur posisi bola SETELAH pemanggilan fungsi reset formasi apa pun, supaya bola tidak dikembalikan ke tengah oleh reset itu.
    state.ball.x = 1215;
    state.ball.y = 350;
    state.ball.vx = 0;
    state.ball.vy = 0;

    const trailPoints = [];
    const p0 = { x: 1100, y: 360 };
    const p1 = { x: 1155, y: 305 };
    const p2 = { x: 1215, y: 350 };
    const steps = 14;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = Math.pow(1 - t, 2) * p0.x + 2 * (1 - t) * t * p1.x + Math.pow(t, 2) * p2.x;
      const y = Math.pow(1 - t, 2) * p0.y + 2 * (1 - t) * t * p1.y + Math.pow(t, 2) * p2.y;
      trailPoints.push({ x, y });
    }
    state.ball.trail = trailPoints;

    const senjaField = state.players.filter(p => p.team === TEAM_SENJA && p.role === 'field');
    if (senjaField.length > 0) {
      senjaField[0].x = 1100;
      senjaField[0].y = 360;
      senjaField[0].controlled = true;
    }

    const telukGk = state.players.find(p => p.team === TEAM_TELUK && p.role === 'gk');
    if (telukGk) {
      telukGk.x = 1195;
      telukGk.y = 375;
      telukGk.diving = true;
    }
  } else if (name === 'end') {
    state.scoreSenja = 3;
    state.scoreTeluk = 2;
    state.shotsSenja = 11;
    state.shotsTeluk = 9;
    state.passesSenja = 45;
    state.passesTeluk = 38;
    state.possessionSenjaSeconds = 65;
    state.possessionTelukSeconds = 55;
    state.momentum = 58;
    state.timeRemaining = 0;
    state.phase = PHASES.END;
    state.spawnConfetti();
  } else {
    // Default kickoff
    state.scoreSenja = 0;
    state.scoreTeluk = 0;
    state.shotsSenja = 0;
    state.shotsTeluk = 0;
    state.passesSenja = 0;
    state.passesTeluk = 0;
    state.possessionSenjaSeconds = 60;
    state.possessionTelukSeconds = 60;
    state.momentum = 50;
    state.timeRemaining = MATCH_DURATION;
    state.resetKickoff();
    state.phase = PHASES.PLAYING;
  }
}
