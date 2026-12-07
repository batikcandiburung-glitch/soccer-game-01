import { PHASES } from './state.js';
import { TEAM_SENJA, TEAM_TELUK, MATCH_DURATION } from './config.js';

export function stageShot(name, state, world) {
  state.shotName = name;
  if (name === 'kickoff') {
    state.scoreSenja = 0;
    state.scoreTeluk = 0;
    state.timeRemaining = MATCH_DURATION;
    state.resetKickoff();
    state.phase = PHASES.PLAYING;
  } else if (name === 'buildup') {
    state.scoreSenja = 0;
    state.scoreTeluk = 0;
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
    state.timeRemaining = MATCH_DURATION;
    state.resetKickoff(TEAM_SENJA);

    // PENTING: atur posisi bola SETELAH pemanggilan fungsi reset formasi apa pun, supaya bola tidak dikembalikan ke tengah oleh reset itu.
    state.ball.x = 1215;
    state.ball.y = 360;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.trail = [
      { x: 1080, y: 360 },
      { x: 1100, y: 360 },
      { x: 1120, y: 360 },
      { x: 1140, y: 360 },
      { x: 1160, y: 360 },
      { x: 1180, y: 360 },
      { x: 1200, y: 360 }
    ];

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
    state.timeRemaining = 0;
    state.phase = PHASES.END;
    state.spawnConfetti();
  } else {
    // Default kickoff
    state.scoreSenja = 0;
    state.scoreTeluk = 0;
    state.timeRemaining = MATCH_DURATION;
    state.resetKickoff();
    state.phase = PHASES.PLAYING;
  }
}
