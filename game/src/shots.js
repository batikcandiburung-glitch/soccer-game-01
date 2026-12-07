import { PHASES } from './state.js';
import { TEAM_SENJA } from './config.js';

export function stageShot(name, state, world) {
  state.phase = PHASES.PLAYING;
  state.scoreSenja = 1;
  state.scoreTeluk = 0;

  if (name === 'kickoff') {
    state.resetKickoff();
    state.phase = PHASES.PLAYING;
  } else if (name === 'buildup') {
    state.ball.x = 800;
    state.ball.y = 360;
    state.ball.vx = 250;
    state.ball.vy = -50;
    // Step a bit
    for (let i = 0; i < 30; i++) world.update(1 / 60, { keys: {} });
    state.phase = PHASES.PLAYING;
  } else if (name === 'goal') {
    state.ball.x = 1180;
    state.ball.y = 360;
    state.scoreSenja = 2;
    state.resetKickoff(TEAM_SENJA);
    state.phase = PHASES.GOAL;
    state.goalTimer = 2.5;
  } else if (name === 'end') {
    state.scoreSenja = 3;
    state.scoreTeluk = 2;
    state.timeRemaining = 0;
    state.phase = PHASES.END;
  } else {
    // Default kickoff
    state.resetKickoff();
  }
}
