import { FIELD, TEAM_SENJA, TEAM_TELUK, PLAYER_CONFIG, BALL_CONFIG } from './config.js';
import { PHASES } from './state.js';

export class World {
  constructor(state) {
    this.state = state;
  }

  update(dt, input) {
    const state = this.state;

    if (state.phase === PHASES.TITLE) {
      if (input.actionTriggered || input.passTriggered || input.shootTriggered || input.keys.Enter) {
        state.scoreSenja = 0;
        state.scoreTeluk = 0;
        state.timeRemaining = 120;
        state.shotName = null;
        state.phase = PHASES.PLAYING;
        state.resetKickoff();
      }
      return;
    }

    if (state.phase === PHASES.END) {
      state.confetti.forEach(c => {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 300 * dt; // gravity
        c.rotation += c.vrot * dt;
      });
      if (input.keys.KeyR || input.actionTriggered || input.keys.Enter) {
        state.scoreSenja = 0;
        state.scoreTeluk = 0;
        state.timeRemaining = 120;
        state.shotName = null;
        state.phase = PHASES.PLAYING;
        state.resetKickoff();
      }
      return;
    }

    if (state.phase === PHASES.GOAL) {
      state.goalTimer -= dt;
      // Update confetti
      state.confetti.forEach(c => {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 300 * dt; // gravity
        c.rotation += c.vrot * dt;
      });
      if (state.goalTimer <= 0) {
        state.phase = PHASES.PLAYING;
      }
      return;
    }

    if (state.phase === PHASES.PLAYING) {
      state.timeRemaining -= dt;
      state.matchTimeElapsed += dt;
      if (state.timeRemaining <= 0) {
        state.timeRemaining = 0;
        state.phase = PHASES.END;
        return;
      }

      // Accumulate possession & momentum
      if (state.ball.x > FIELD.width / 2) {
        state.possessionSenjaSeconds += dt;
      } else {
        state.possessionTelukSeconds += dt;
      }
      const totalPoss = state.possessionSenjaSeconds + state.possessionTelukSeconds;
      const senjaRatio = state.possessionSenjaSeconds / (totalPoss || 1);
      state.momentum = Math.round(Math.min(100, Math.max(0, senjaRatio * 60 + (state.shotsSenja - state.shotsTeluk) * 4 + 20)));

      // 1. Update Ball Physics
      const ball = state.ball;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.vx *= Math.pow(BALL_CONFIG.friction, dt * 60);
      ball.vy *= Math.pow(BALL_CONFIG.friction, dt * 60);

      if (Math.hypot(ball.vx, ball.vy) < 5) {
        ball.vx = 0;
        ball.vy = 0;
      }

      // Ball trail
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 16) ball.trail.shift();

      // Pitch boundaries collision
      const pLeft = FIELD.pitchX;
      const pRight = FIELD.pitchX + FIELD.pitchWidth;
      const pTop = FIELD.pitchY;
      const pBottom = FIELD.pitchY + FIELD.pitchHeight;

      // Goal dimensions
      const goalTop = FIELD.height / 2 - 60;
      const goalBottom = FIELD.height / 2 + 60;

      // Check goals
      if (ball.y >= goalTop && ball.y <= goalBottom) {
        if (ball.x <= pLeft) {
          // Teluk FC goal (Senja scores!)
          state.scoreSenja++;
          const senjaPlayers = state.players.filter(p => p.team === TEAM_SENJA);
          let scorer = senjaPlayers[0];
          let minDist = 9999;
          senjaPlayers.forEach(p => {
            const d = Math.hypot(p.x - ball.x, p.y - ball.y);
            if (d < minDist) {
              minDist = d;
              scorer = p;
            }
          });
          state.lastScorer = scorer;
          state.resetKickoff(TEAM_SENJA);
          return;
        }
        if (ball.x >= pRight) {
          // Senja FC goal (Teluk scores!)
          state.scoreTeluk++;
          const telukPlayers = state.players.filter(p => p.team === TEAM_TELUK);
          let scorer = telukPlayers[0];
          let minDist = 9999;
          telukPlayers.forEach(p => {
            const d = Math.hypot(p.x - ball.x, p.y - ball.y);
            if (d < minDist) {
              minDist = d;
              scorer = p;
            }
          });
          state.lastScorer = scorer;
          state.resetKickoff(TEAM_TELUK);
          return;
        }
      }

      // Pitch wall bounces (except goal opening)
      if (ball.x - BALL_CONFIG.radius < pLeft) {
        if (ball.y < goalTop || ball.y > goalBottom) {
          ball.x = pLeft + BALL_CONFIG.radius;
          ball.vx = -ball.vx * 0.7;
        }
      }
      if (ball.x + BALL_CONFIG.radius > pRight) {
        if (ball.y < goalTop || ball.y > goalBottom) {
          ball.x = pRight - BALL_CONFIG.radius;
          ball.vx = -ball.vx * 0.7;
        }
      }
      if (ball.y - BALL_CONFIG.radius < pTop) {
        ball.y = pTop + BALL_CONFIG.radius;
        ball.vy = -ball.vy * 0.7;
      }
      if (ball.y + BALL_CONFIG.radius > pBottom) {
        ball.y = pBottom - BALL_CONFIG.radius;
        ball.vy = -ball.vy * 0.7;
      }

      // 2. Update Players & AI
      const senjaOutfield = state.players.filter(p => p.team === TEAM_SENJA && p.role === 'field');
      
      // Auto-switch controlled player to closest Senja outfield player to ball
      let closestDist = Infinity;
      let closestIdx = 1; // default index in senjaOutfield
      senjaOutfield.forEach((p, idx) => {
        const d = Math.hypot(p.x - ball.x, p.y - ball.y);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = idx;
        }
      });
      senjaOutfield.forEach((p, idx) => {
        p.controlled = (idx === closestIdx);
      });

      state.players.forEach(player => {
        if (player.team === TEAM_SENJA && player.role === 'field' && player.controlled) {
          // Human Controlled Player
          let dx = 0;
          let dy = 0;
          if (input.keys.ArrowLeft || input.keys.KeyA) dx -= 1;
          if (input.keys.ArrowRight || input.keys.KeyD) dx += 1;
          if (input.keys.ArrowUp || input.keys.KeyW) dy -= 1;
          if (input.keys.ArrowDown || input.keys.KeyS) dy += 1;

          if (dx !== 0 && dy !== 0) {
            dx *= Math.SQRT1_2;
            dy *= Math.SQRT1_2;
          }

          const isSprinting = input.keys.ShiftLeft || input.keys.ShiftRight;
          let speed = PLAYER_CONFIG.speed;

          if (isSprinting && player.stamina > 10 && (dx !== 0 || dy !== 0)) {
            speed *= PLAYER_CONFIG.sprintMultiplier;
            player.stamina = Math.max(0, player.stamina - PLAYER_CONFIG.staminaDrain * dt);
          } else {
            player.stamina = Math.min(PLAYER_CONFIG.staminaMax, player.stamina + PLAYER_CONFIG.staminaRecover * dt);
          }

          if (player.stamina < 20) speed *= 0.75; // tired penalty

          player.vx = dx * speed;
          player.vy = dy * speed;

          player.x += player.vx * dt;
          player.y += player.vy * dt;

          // Pass (X)
          if (input.passTriggered) {
            const distToBall = Math.hypot(player.x - ball.x, player.y - ball.y);
            if (distToBall < PLAYER_CONFIG.reach + 15) {
              state.passesSenja++;
              // Pass to nearest teammate towards opponent goal
              let bestTeammate = null;
              let minTeammateDist = Infinity;
              state.players.forEach(t => {
                if (t !== player && t.team === TEAM_SENJA) {
                  const d = Math.hypot(t.x - player.x, t.y - player.y);
                  if (d < minTeammateDist && t.x > player.x) {
                    minTeammateDist = d;
                    bestTeammate = t;
                  }
                }
              });
              if (bestTeammate) {
                const angle = Math.atan2(bestTeammate.y - ball.y, bestTeammate.x - ball.x);
                ball.vx = Math.cos(angle) * 550;
                ball.vy = Math.sin(angle) * 550;
              } else {
                ball.vx = 500;
                ball.vy = (state.random() - 0.5) * 200;
              }
            }
          }

          // Shoot (Z or Space)
          if (input.shootTriggered) {
            const distToBall = Math.hypot(player.x - ball.x, player.y - ball.y);
            if (distToBall < PLAYER_CONFIG.reach + 20) {
              state.shotsSenja++;
              const goalTargetX = TEAM_SENJA.goalX;
              const goalTargetY = FIELD.height / 2 + (state.random() - 0.5) * 80;
              const angle = Math.atan2(goalTargetY - ball.y, goalTargetX - ball.x);
              ball.vx = Math.cos(angle) * 850;
              ball.vy = Math.sin(angle) * 850;
            }
          }

        } else {
          // AI Players & Goalkeepers
          if (player.role === 'gk') {
            // GK tracks ball Y within goal mouth
            const targetY = Math.max(goalTop + 10, Math.min(goalBottom - 10, ball.y));
            player.y += (targetY - player.y) * 4 * dt;
            // GK also catches/punches ball if close
            const d = Math.hypot(player.x - ball.x, player.y - ball.y);
            if (d < PLAYER_CONFIG.reach + 10) {
              ball.vx = player.team.dir * 400;
              ball.vy = (state.random() - 0.5) * 200;
            }
          } else {
            // Outfield AI
            let targetX = player.baseX;
            let targetY = player.baseY;

            // Attack or Defend behavior based on ball proximity and team possession
            const ballOwnerTeam = ball.x > FIELD.width / 2 ? TEAM_SENJA : TEAM_TELUK;
            
            if (player.team === ballOwnerTeam) {
              // Support attack
              targetX = ball.x + player.team.dir * 120;
              targetY = ball.y + (player.number % 2 === 0 ? -70 : 70);
            } else {
              // Defend / Press
              targetX = ball.x - player.team.dir * 80;
              targetY = ball.y + ((player.number % 3) - 1) * 60;
            }

            // Clamp inside pitch
            targetX = Math.max(pLeft + 40, Math.min(pRight - 40, targetX));
            targetY = Math.max(pTop + 20, Math.min(pBottom - 20, targetY));

            const angle = Math.atan2(targetY - player.y, targetX - player.x);
            const dist = Math.hypot(targetX - player.x, targetY - player.y);
            const aiSpeed = PLAYER_CONFIG.speed * 0.75;
            if (dist > 5) {
              player.vx = Math.cos(angle) * aiSpeed;
              player.vy = Math.sin(angle) * aiSpeed;
              player.x += player.vx * dt;
              player.y += player.vy * dt;
            }
          }
        }

        // Clamp players to pitch boundaries
        player.x = Math.max(pLeft + PLAYER_CONFIG.radius, Math.min(pRight - PLAYER_CONFIG.radius, player.x));
        player.y = Math.max(pTop + PLAYER_CONFIG.radius, Math.min(pBottom - PLAYER_CONFIG.radius, player.y));

        // Ball & Player collision / Dribble
        const distBall = Math.hypot(player.x - ball.x, player.y - ball.y);
        if (distBall < PLAYER_CONFIG.radius + BALL_CONFIG.radius) {
          const pushAngle = Math.atan2(ball.y - player.y, ball.x - player.x);
          const kickPower = Math.hypot(player.vx, player.vy) + 150;
          ball.vx = Math.cos(pushAngle) * kickPower + player.vx * 0.5;
          ball.vy = Math.sin(pushAngle) * kickPower + player.vy * 0.5;

          // AI shooting/passing if opponent AI near goal
          if (player.team === TEAM_TELUK && player.role === 'field' && player.x < FIELD.width / 2 + 200) {
            state.shotsTeluk++;
            const goalTargetX = TEAM_TELUK.goalX;
            const goalTargetY = FIELD.height / 2;
            const shotAngle = Math.atan2(goalTargetY - ball.y, goalTargetX - ball.x);
            ball.vx = Math.cos(shotAngle) * 750;
            ball.vy = Math.sin(shotAngle) * 750;
          }
        }
      });
    }
  }
}
