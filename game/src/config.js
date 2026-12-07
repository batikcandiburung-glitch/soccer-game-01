export const FIELD = {
  width: 1280,
  height: 720,
  pitchX: 80,
  pitchY: 60,
  pitchWidth: 1120,
  pitchHeight: 600,
};

export const STEP = 1 / 60;

export const TEAM_SENJA = {
  id: 'senja',
  name: 'SENJA FC',
  color: '#ff6b00', // Orange kit
  secondaryColor: '#ffffff',
  numberColor: '#111111',
  dir: 1, // attacking right
  goalX: 1200,
  defGoalX: 80,
};

export const TEAM_TELUK = {
  id: 'teluk',
  name: 'TELUK FC',
  color: '#00bcd4', // Teal kit
  secondaryColor: '#ffffff',
  numberColor: '#111111',
  dir: -1, // attacking left
  goalX: 80,
  defGoalX: 1200,
};

export const PLAYER_CONFIG = {
  radius: 16,
  speed: 280,
  sprintMultiplier: 1.6,
  staminaMax: 100,
  staminaDrain: 28, // per second sprinting
  staminaRecover: 18, // per second resting/walking
  reach: 24, // ball control reach
};

export const BALL_CONFIG = {
  radius: 15,
  friction: 0.986,
  maxSpeed: 950,
};

export const MATCH_DURATION = 120; // 120 seconds
