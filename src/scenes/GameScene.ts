import Phaser from 'phaser';
import { MAP_COLS, MAP_ROWS, COLORS, GAME_SETTINGS, TOWER_STATS } from '../utils/Constants';
import { gridToScreen, getScreenDistance } from '../utils/IsometricUtils';
import { WaveManager } from '../systems/WaveManager';
import { EconomyManager } from '../systems/EconomyManager';
import { BaseTower } from '../entities/towers/BaseTower';
import { MachineGunTower } from '../entities/towers/MachineGunTower';
import { CannonTower } from '../entities/towers/CannonTower';
import { FlameTower } from '../entities/towers/FlameTower';
import { TeslaTower } from '../entities/towers/TeslaTower';
import { SniperTower } from '../entities/towers/SniperTower';
import { BaseEnemy } from '../entities/enemies/BaseEnemy';
import { HUD } from '../ui/HUD';
import { TowerPanel } from '../ui/TowerPanel';

// Map tile types
const TILE_GRASS = 0;
const TILE_PATH = 1;
const TILE_BASE = 2;
const TILE_SLOT = 3;

// Path definitions - 5 paths from edges to center
interface PathPoint {
  x: number;
  y: number;
}

export class GameScene extends Phaser.Scene {
  // Game systems
  public waveManager!: WaveManager;
  public economyManager!: EconomyManager;

  // Game objects
  public towers: BaseTower[] = [];
  public enemies: BaseEnemy[] = [];
  public projectiles: Phaser.GameObjects.Group | null = null;

  // Map data
  private mapData: number[][] = [];
  private paths: PathPoint[][] = [];
  private towerSlots: { x: number; y: number; occupied: boolean; sprite: Phaser.GameObjects.Image }[] = [];

  // Base
  public baseHealth: number = GAME_SETTINGS.BASE_HEALTH;
  private baseSprite!: Phaser.GameObjects.Image;
  private basePosition = { x: MAP_COLS / 2, y: MAP_ROWS / 2 };

  // UI
  private hud!: HUD;
  private towerPanel!: TowerPanel;
  private selectedTowerType: string | null = null;
  private rangeIndicator: Phaser.GameObjects.Graphics | null = null;

  // Game state
  public isPaused: boolean = false;
  public isGameOver: boolean = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    // Initialize map
    this.initializeMap();

    // Create visual layers
    this.createTileMap();
    this.createPaths();
    this.createBase();
    this.createTowerSlots();

    // Initialize game systems
    this.economyManager = new EconomyManager(this);
    this.waveManager = new WaveManager(this);

    // Create projectiles group
    this.projectiles = this.add.group();

    // Create UI
    this.hud = new HUD(this);
    this.towerPanel = new TowerPanel(this);

    // Setup input
    this.setupInput();

    // Create range indicator graphics
    this.rangeIndicator = this.add.graphics();
    this.rangeIndicator.setDepth(100);

    // Start first wave after delay
    this.time.delayedCall(2000, () => {
      this.waveManager.startNextWave();
    });
  }

  private initializeMap(): void {
    // Create empty map
    for (let y = 0; y < MAP_ROWS; y++) {
      this.mapData[y] = [];
      for (let x = 0; x < MAP_COLS; x++) {
        this.mapData[y][x] = TILE_GRASS;
      }
    }

    // Define the 5 paths from edges to center
    this.definePaths();

    // Mark path tiles on map
    this.paths.forEach(path => {
      path.forEach(point => {
        if (point.x >= 0 && point.x < MAP_COLS && point.y >= 0 && point.y < MAP_ROWS) {
          this.mapData[point.y][point.x] = TILE_PATH;
        }
      });
    });

    // Mark base position
    this.mapData[Math.floor(this.basePosition.y)][Math.floor(this.basePosition.x)] = TILE_BASE;

    // Define tower slot positions (near paths)
    this.defineTowerSlots();
  }

  private definePaths(): void {
    const centerX = Math.floor(MAP_COLS / 2);
    const centerY = Math.floor(MAP_ROWS / 2);

    // Path 1: Top-left to center
    const path1: PathPoint[] = [];
    for (let i = 0; i <= 10; i++) {
      path1.push({ x: i, y: i });
    }
    this.paths.push(path1);

    // Path 2: Top-right to center
    const path2: PathPoint[] = [];
    for (let i = 0; i <= 10; i++) {
      path2.push({ x: MAP_COLS - 1 - i, y: i });
    }
    this.paths.push(path2);

    // Path 3: Bottom-left to center
    const path3: PathPoint[] = [];
    for (let i = 0; i <= 10; i++) {
      path3.push({ x: i, y: MAP_ROWS - 1 - i });
    }
    this.paths.push(path3);

    // Path 4: Bottom-right to center
    const path4: PathPoint[] = [];
    for (let i = 0; i <= 10; i++) {
      path4.push({ x: MAP_COLS - 1 - i, y: MAP_ROWS - 1 - i });
    }
    this.paths.push(path4);

    // Path 5: Top center straight down
    const path5: PathPoint[] = [];
    for (let i = 0; i <= centerY; i++) {
      path5.push({ x: centerX, y: i });
    }
    this.paths.push(path5);
  }

  private defineTowerSlots(): void {
    // Place tower slots near paths but not on them
    const slotPositions = [
      // Near path 1 (top-left diagonal)
      { x: 2, y: 4 }, { x: 4, y: 2 }, { x: 5, y: 6 }, { x: 7, y: 8 },
      // Near path 2 (top-right diagonal)
      { x: 17, y: 4 }, { x: 15, y: 2 }, { x: 14, y: 6 }, { x: 12, y: 8 },
      // Near path 3 (bottom-left diagonal)
      { x: 2, y: 15 }, { x: 4, y: 17 }, { x: 5, y: 13 }, { x: 7, y: 11 },
      // Near path 4 (bottom-right diagonal)
      { x: 17, y: 15 }, { x: 15, y: 17 }, { x: 14, y: 13 }, { x: 12, y: 11 },
      // Near path 5 (center top)
      { x: 8, y: 3 }, { x: 11, y: 3 }, { x: 8, y: 6 }, { x: 11, y: 6 },
      // Near center
      { x: 8, y: 9 }, { x: 11, y: 9 }, { x: 9, y: 12 }, { x: 10, y: 12 },
    ];

    slotPositions.forEach(pos => {
      if (this.mapData[pos.y] && this.mapData[pos.y][pos.x] === TILE_GRASS) {
        this.mapData[pos.y][pos.x] = TILE_SLOT;
      }
    });
  }

  private createTileMap(): void {
    const tileContainer = this.add.container(0, 0);

    // Draw tiles from back to front for proper isometric ordering
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        const screenPos = gridToScreen(x, y);
        const tileType = this.mapData[y][x];

        let textureKey = 'tile_grass_light';
        if (tileType === TILE_PATH) {
          textureKey = 'tile_path';
        } else if ((x + y) % 2 === 0) {
          textureKey = 'tile_grass_dark';
        }

        const tile = this.add.image(screenPos.x, screenPos.y, textureKey);
        tile.setDepth(y);
        tileContainer.add(tile);
      }
    }
  }

  private createPaths(): void {
    // Paths are already visualized through path tiles
    // This method could add additional path decorations if needed
  }

  private createBase(): void {
    const baseScreenPos = gridToScreen(this.basePosition.x, this.basePosition.y);
    this.baseSprite = this.add.image(baseScreenPos.x, baseScreenPos.y - 20, 'base');
    this.baseSprite.setDepth(this.basePosition.y + 1);
    this.baseSprite.setScale(1.2);
  }

  private createTowerSlots(): void {
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        if (this.mapData[y][x] === TILE_SLOT) {
          const screenPos = gridToScreen(x, y);
          const slotSprite = this.add.image(screenPos.x, screenPos.y, 'tower_slot');
          slotSprite.setDepth(y);
          slotSprite.setInteractive({ useHandCursor: true });

          const slot = {
            x,
            y,
            occupied: false,
            sprite: slotSprite
          };

          // Hover effects
          slotSprite.on('pointerover', () => {
            if (!slot.occupied && this.selectedTowerType) {
              slotSprite.setTexture('tower_slot_hover');
              this.showRangeIndicator(screenPos.x, screenPos.y);
            }
          });

          slotSprite.on('pointerout', () => {
            if (!slot.occupied) {
              slotSprite.setTexture('tower_slot');
            }
            this.hideRangeIndicator();
          });

          slotSprite.on('pointerdown', () => {
            this.onSlotClicked(slot);
          });

          this.towerSlots.push(slot);
        }
      }
    }
  }

  private setupInput(): void {
    // ESC to deselect tower type
    this.input.keyboard?.on('keydown-ESC', () => {
      this.selectedTowerType = null;
      this.towerPanel.deselectAll();
      this.hideRangeIndicator();
    });

    // Space to start next wave early
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (!this.waveManager.isWaveActive()) {
        this.waveManager.startNextWave();
      }
    });
  }

  public selectTowerType(type: string): void {
    this.selectedTowerType = type;
  }

  private onSlotClicked(slot: { x: number; y: number; occupied: boolean; sprite: Phaser.GameObjects.Image }): void {
    if (slot.occupied) {
      // TODO: Show upgrade panel for existing tower
      return;
    }

    if (!this.selectedTowerType) {
      return;
    }

    // Check if we can afford the tower
    const cost = this.getTowerCost(this.selectedTowerType);
    if (!this.economyManager.canAfford(cost)) {
      // TODO: Show "not enough gold" feedback
      return;
    }

    // Create the tower
    const tower = this.createTower(this.selectedTowerType, slot.x, slot.y);
    if (tower) {
      this.economyManager.spend(cost);
      slot.occupied = true;
      slot.sprite.setVisible(false);
      this.towers.push(tower);
    }

    this.hideRangeIndicator();
  }

  private getTowerCost(type: string): number {
    switch (type) {
      case 'machinegun': return TOWER_STATS.MACHINE_GUN.levels[0].cost;
      case 'cannon': return TOWER_STATS.CANNON.levels[0].cost;
      case 'flame': return TOWER_STATS.FLAMETHROWER.levels[0].cost;
      case 'tesla': return TOWER_STATS.TESLA.levels[0].cost;
      case 'sniper': return TOWER_STATS.SNIPER.levels[0].cost;
      default: return 999999;
    }
  }

  private createTower(type: string, gridX: number, gridY: number): BaseTower | null {
    const screenPos = gridToScreen(gridX, gridY);

    switch (type) {
      case 'machinegun':
        return new MachineGunTower(this, screenPos.x, screenPos.y - 15, gridX, gridY);
      case 'cannon':
        return new CannonTower(this, screenPos.x, screenPos.y - 15, gridX, gridY);
      case 'flame':
        return new FlameTower(this, screenPos.x, screenPos.y - 15, gridX, gridY);
      case 'tesla':
        return new TeslaTower(this, screenPos.x, screenPos.y - 15, gridX, gridY);
      case 'sniper':
        return new SniperTower(this, screenPos.x, screenPos.y - 15, gridX, gridY);
      default:
        return null;
    }
  }

  private showRangeIndicator(x: number, y: number): void {
    if (!this.rangeIndicator || !this.selectedTowerType) return;

    const range = this.getTowerRange(this.selectedTowerType);

    this.rangeIndicator.clear();
    this.rangeIndicator.lineStyle(2, COLORS.UI_GREEN, 0.8);
    this.rangeIndicator.fillStyle(COLORS.UI_GREEN, 0.15);
    this.rangeIndicator.fillCircle(x, y - 15, range);
    this.rangeIndicator.strokeCircle(x, y - 15, range);
  }

  private hideRangeIndicator(): void {
    if (this.rangeIndicator) {
      this.rangeIndicator.clear();
    }
  }

  private getTowerRange(type: string): number {
    switch (type) {
      case 'machinegun': return TOWER_STATS.MACHINE_GUN.levels[0].range;
      case 'cannon': return TOWER_STATS.CANNON.levels[0].range;
      case 'flame': return TOWER_STATS.FLAMETHROWER.levels[0].range;
      case 'tesla': return TOWER_STATS.TESLA.levels[0].range;
      case 'sniper': return TOWER_STATS.SNIPER.levels[0].range;
      default: return 100;
    }
  }

  public getPathScreenPositions(pathIndex: number): { x: number; y: number }[] {
    if (pathIndex < 0 || pathIndex >= this.paths.length) {
      return [];
    }

    return this.paths[pathIndex].map(point => {
      const pos = gridToScreen(point.x, point.y);
      return { x: pos.x, y: pos.y };
    });
  }

  public getPathCount(): number {
    return this.paths.length;
  }

  public getBasePosition(): { x: number; y: number } {
    const pos = gridToScreen(this.basePosition.x, this.basePosition.y);
    return { x: pos.x, y: pos.y };
  }

  public addEnemy(enemy: BaseEnemy): void {
    this.enemies.push(enemy);
  }

  public removeEnemy(enemy: BaseEnemy): void {
    const index = this.enemies.indexOf(enemy);
    if (index > -1) {
      this.enemies.splice(index, 1);
    }
  }

  public damageBase(amount: number): void {
    this.baseHealth -= amount;
    this.hud.updateHealth(this.baseHealth);

    // Visual feedback
    this.cameras.main.shake(100, 0.01);
    this.baseSprite.setTint(0xff0000);
    this.time.delayedCall(100, () => {
      this.baseSprite.clearTint();
    });

    if (this.baseHealth <= 0) {
      this.gameOver();
    }
  }

  private gameOver(): void {
    this.isGameOver = true;
    this.scene.start('GameOverScene', {
      wave: this.waveManager.getCurrentWave(),
      score: this.economyManager.getTotalEarned()
    });
  }

  public getEnemiesInRange(x: number, y: number, range: number): BaseEnemy[] {
    return this.enemies.filter(enemy => {
      if (!enemy.active) return false;
      const dist = getScreenDistance(x, y, enemy.x, enemy.y);
      return dist <= range;
    });
  }

  public getClosestEnemy(x: number, y: number, range: number): BaseEnemy | null {
    let closest: BaseEnemy | null = null;
    let closestDist = range;

    this.enemies.forEach(enemy => {
      if (!enemy.active) return;
      const dist = getScreenDistance(x, y, enemy.x, enemy.y);
      if (dist < closestDist) {
        closestDist = dist;
        closest = enemy;
      }
    });

    return closest;
  }

  public getMostAdvancedEnemy(x: number, y: number, range: number): BaseEnemy | null {
    let mostAdvanced: BaseEnemy | null = null;
    let highestProgress = -1;

    this.enemies.forEach(enemy => {
      if (!enemy.active) return;
      const dist = getScreenDistance(x, y, enemy.x, enemy.y);
      if (dist <= range && enemy.getPathProgress() > highestProgress) {
        highestProgress = enemy.getPathProgress();
        mostAdvanced = enemy;
      }
    });

    return mostAdvanced;
  }

  update(time: number, delta: number): void {
    if (this.isPaused || this.isGameOver) return;

    // Update wave manager
    this.waveManager.update(time, delta);

    // Update towers
    this.towers.forEach(tower => tower.update(time, delta));

    // Update enemies
    this.enemies.forEach(enemy => enemy.update(time, delta));

    // Update HUD
    this.hud.update();
  }
}
