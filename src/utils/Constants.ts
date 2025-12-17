// Game dimensions
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

// Isometric tile settings
export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;

// Map settings
export const MAP_COLS = 20;
export const MAP_ROWS = 20;

// Colors - Clash of Clans inspired palette
export const COLORS = {
  // Greens for grass
  GRASS_LIGHT: 0x7ec850,
  GRASS_DARK: 0x5da23a,
  GRASS_ACCENT: 0x4a8c2e,

  // Browns for paths
  PATH_LIGHT: 0xc9a66b,
  PATH_DARK: 0xa67c52,
  PATH_ACCENT: 0x8b6642,

  // Base colors
  BASE_GOLD: 0xffd700,
  BASE_STONE: 0x8b8b8b,
  BASE_WOOD: 0x8b4513,

  // Tower colors
  TOWER_METAL: 0x708090,
  TOWER_DARK: 0x4a5568,
  TOWER_ACCENT: 0xff6b35,

  // Zombie colors
  ZOMBIE_SKIN: 0x7cb342,
  ZOMBIE_DARK: 0x558b2f,
  ZOMBIE_CLOTHES: 0x5d4037,

  // UI colors
  UI_GOLD: 0xffd700,
  UI_RED: 0xff4444,
  UI_GREEN: 0x44ff44,
  UI_BLUE: 0x4488ff,
  UI_PANEL: 0x2d2d44,
  UI_PANEL_LIGHT: 0x3d3d54,

  // Effects
  FIRE_ORANGE: 0xff6600,
  FIRE_YELLOW: 0xffcc00,
  ELECTRIC_BLUE: 0x00ccff,
  BLOOD_RED: 0xcc0000,
};

// Tower stats
export const TOWER_STATS = {
  MACHINE_GUN: {
    name: 'Ametralladora',
    levels: [
      { damage: 10, fireRate: 200, range: 150, cost: 100 },
      { damage: 15, fireRate: 150, range: 175, cost: 150 },
      { damage: 25, fireRate: 100, range: 200, cost: 250 },
    ]
  },
  CANNON: {
    name: 'Cañón',
    levels: [
      { damage: 50, fireRate: 1000, range: 175, splashRadius: 50, cost: 150 },
      { damage: 80, fireRate: 800, range: 200, splashRadius: 65, cost: 200 },
      { damage: 120, fireRate: 600, range: 225, splashRadius: 80, cost: 300 },
    ]
  },
  FLAMETHROWER: {
    name: 'Lanzallamas',
    levels: [
      { damage: 5, fireRate: 50, range: 100, coneAngle: 45, cost: 175 },
      { damage: 8, fireRate: 50, range: 120, coneAngle: 50, cost: 225 },
      { damage: 12, fireRate: 50, range: 140, coneAngle: 55, cost: 350 },
    ]
  },
  TESLA: {
    name: 'Torre Tesla',
    levels: [
      { damage: 15, fireRate: 500, range: 150, chainCount: 2, slowPercent: 0.3, cost: 200 },
      { damage: 25, fireRate: 400, range: 175, chainCount: 3, slowPercent: 0.4, cost: 275 },
      { damage: 40, fireRate: 300, range: 200, chainCount: 4, slowPercent: 0.5, cost: 400 },
    ]
  },
  SNIPER: {
    name: 'Francotirador',
    levels: [
      { damage: 100, fireRate: 2000, range: 300, critChance: 0.2, critMultiplier: 2, cost: 250 },
      { damage: 150, fireRate: 1750, range: 350, critChance: 0.25, critMultiplier: 2.5, cost: 350 },
      { damage: 200, fireRate: 1500, range: 400, critChance: 0.3, critMultiplier: 3, cost: 500 },
    ]
  }
};

// Enemy stats
export const ENEMY_STATS = {
  NORMAL: {
    name: 'Zombie',
    health: 100,
    speed: 50,
    damage: 10,
    reward: 10,
  },
  RUNNER: {
    name: 'Corredor',
    health: 50,
    speed: 100,
    damage: 5,
    reward: 15,
  },
  TANK: {
    name: 'Tanque',
    health: 500,
    speed: 25,
    damage: 25,
    reward: 50,
  },
  EXPLODER: {
    name: 'Explosivo',
    health: 75,
    speed: 40,
    damage: 15,
    explosionDamage: 50,
    explosionRadius: 75,
    reward: 25,
  },
  SPITTER: {
    name: 'Escupidor',
    health: 80,
    speed: 35,
    damage: 20,
    attackRange: 150,
    reward: 30,
  },
  BOSS: {
    name: 'Mega Zombie',
    health: 2000,
    speed: 20,
    damage: 50,
    reward: 200,
  }
};

// Game settings
export const GAME_SETTINGS = {
  STARTING_GOLD: 300,
  STARTING_LIVES: 20,
  BASE_HEALTH: 100,
  WAVE_DELAY: 5000, // ms between waves
  SPAWN_INTERVAL: 1000, // ms between spawns
  DIFFICULTY_SCALING: 1.1, // multiplier per wave
};
