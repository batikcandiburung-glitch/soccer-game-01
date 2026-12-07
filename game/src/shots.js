import { PHASES } from './state.js';
import { TEAM_SENJA, MATCH_DURATION } from './config.js';

export function stageShot(name, state, world) {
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
    state.ball.x = 800;
    state.ball.y = 360;
    state.ball.vx = 250;
    state.ball.vy = -50;
    // Step a bit
    for (let i = 0; i < 30; i++) world.update(1 / 60, { keys: {} });
    state.phase = PHASES.PLAYING;
  } else if (name === 'goal') {
    state.scoreSenja = 2;
    state.scoreTeluk = 0;
    state.timeRemaining = MATCH_DURATION;
    state.ball.x = 1215;
    state.ball.y = 360;
    state.ball.vx = 0;
    state.ball.vy = 0;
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
    state.scoreSenja = 0;
    state.scoreTeluk = 0;
    state.timeRemaining = MATCH_DURATION;
    state.resetKickoff();
    state.phase = PHASES.PLAYING;
  }
}
