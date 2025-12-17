import Phaser from 'phaser';
import { COLORS } from '../utils/Constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Create loading bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(COLORS.UI_PANEL, 0.8);
    progressBox.fillRoundedRect(width / 2 - 160, height / 2 - 25, 320, 50, 10);

    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Cargando...', {
      fontFamily: 'Arial Black',
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(COLORS.UI_GOLD, 1);
      progressBar.fillRoundedRect(width / 2 - 150, height / 2 - 15, 300 * value, 30, 5);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    // Generate all game graphics
    this.generateGraphics();
  }

  create(): void {
    // Go directly to game for now (skip menu during development)
    this.scene.start('GameScene');
  }

  private generateGraphics(): void {
    // Generate tile graphics
    this.generateTileGraphics();
    // Generate base graphic
    this.generateBaseGraphic();
    // Generate tower slot graphic
    this.generateTowerSlotGraphic();
    // Generate tower graphics
    this.generateTowerGraphics();
    // Generate zombie graphics
    this.generateZombieGraphics();
    // Generate projectile graphics
    this.generateProjectileGraphics();
    // Generate UI graphics
    this.generateUIGraphics();
  }

  private generateTileGraphics(): void {
    // Grass tile (light)
    const grassLight = this.make.graphics({ x: 0, y: 0 });
    this.drawIsometricTile(grassLight, COLORS.GRASS_LIGHT, COLORS.GRASS_DARK);
    grassLight.generateTexture('tile_grass_light', 66, 50);
    grassLight.destroy();

    // Grass tile (dark) for variation
    const grassDark = this.make.graphics({ x: 0, y: 0 });
    this.drawIsometricTile(grassDark, COLORS.GRASS_DARK, COLORS.GRASS_ACCENT);
    grassDark.generateTexture('tile_grass_dark', 66, 50);
    grassDark.destroy();

    // Path tile
    const pathTile = this.make.graphics({ x: 0, y: 0 });
    this.drawIsometricTile(pathTile, COLORS.PATH_LIGHT, COLORS.PATH_DARK);
    pathTile.generateTexture('tile_path', 66, 50);
    pathTile.destroy();
  }

  private drawIsometricTile(graphics: Phaser.GameObjects.Graphics, topColor: number, sideColor: number): void {
    const w = 64;
    const h = 32;
    const depth = 8;

    // Draw side (darker)
    graphics.fillStyle(sideColor, 1);
    graphics.beginPath();
    graphics.moveTo(w / 2 + 1, h + 1);
    graphics.lineTo(w + 1, h / 2 + 1);
    graphics.lineTo(w + 1, h / 2 + depth + 1);
    graphics.lineTo(w / 2 + 1, h + depth + 1);
    graphics.closePath();
    graphics.fillPath();

    graphics.beginPath();
    graphics.moveTo(1, h / 2 + 1);
    graphics.lineTo(w / 2 + 1, h + 1);
    graphics.lineTo(w / 2 + 1, h + depth + 1);
    graphics.lineTo(1, h / 2 + depth + 1);
    graphics.closePath();
    graphics.fillPath();

    // Draw top (lighter)
    graphics.fillStyle(topColor, 1);
    graphics.beginPath();
    graphics.moveTo(w / 2 + 1, 1);
    graphics.lineTo(w + 1, h / 2 + 1);
    graphics.lineTo(w / 2 + 1, h + 1);
    graphics.lineTo(1, h / 2 + 1);
    graphics.closePath();
    graphics.fillPath();

    // Add outline
    graphics.lineStyle(1, 0x000000, 0.3);
    graphics.beginPath();
    graphics.moveTo(w / 2 + 1, 1);
    graphics.lineTo(w + 1, h / 2 + 1);
    graphics.lineTo(w / 2 + 1, h + 1);
    graphics.lineTo(1, h / 2 + 1);
    graphics.closePath();
    graphics.strokePath();
  }

  private generateBaseGraphic(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 80;
    const centerX = size / 2 + 10;
    const centerY = size / 2;

    // Draw castle/base
    // Main tower body
    graphics.fillStyle(COLORS.BASE_STONE, 1);
    graphics.fillRoundedRect(centerX - 30, centerY - 20, 60, 50, 5);

    // Tower top (battlements)
    graphics.fillStyle(0x6b6b6b, 1);
    for (let i = 0; i < 5; i++) {
      graphics.fillRect(centerX - 28 + i * 14, centerY - 30, 10, 15);
    }

    // Door
    graphics.fillStyle(COLORS.BASE_WOOD, 1);
    graphics.fillRoundedRect(centerX - 12, centerY + 5, 24, 25, { tl: 12, tr: 12, bl: 0, br: 0 });

    // Windows
    graphics.fillStyle(0xffee88, 1);
    graphics.fillCircle(centerX - 18, centerY - 5, 6);
    graphics.fillCircle(centerX + 18, centerY - 5, 6);

    // Gold roof accent
    graphics.fillStyle(COLORS.BASE_GOLD, 1);
    graphics.fillTriangle(centerX, centerY - 50, centerX - 15, centerY - 30, centerX + 15, centerY - 30);

    // Flag
    graphics.fillStyle(0xff4444, 1);
    graphics.fillTriangle(centerX + 5, centerY - 50, centerX + 5, centerY - 35, centerX + 25, centerY - 42);
    graphics.fillStyle(COLORS.BASE_WOOD, 1);
    graphics.fillRect(centerX + 3, centerY - 55, 4, 30);

    // Shadow
    graphics.fillStyle(0x000000, 0.2);
    graphics.fillEllipse(centerX, centerY + 35, 70, 20);

    graphics.generateTexture('base', size + 20, size + 20);
    graphics.destroy();
  }

  private generateTowerSlotGraphic(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 50;

    // Draw isometric platform
    graphics.fillStyle(0x8b7355, 1);
    // Top face
    graphics.beginPath();
    graphics.moveTo(size / 2, 5);
    graphics.lineTo(size - 5, size / 2);
    graphics.lineTo(size / 2, size - 10);
    graphics.lineTo(5, size / 2);
    graphics.closePath();
    graphics.fillPath();

    // Darker edges
    graphics.fillStyle(0x6b5344, 1);
    graphics.beginPath();
    graphics.moveTo(5, size / 2);
    graphics.lineTo(size / 2, size - 10);
    graphics.lineTo(size / 2, size);
    graphics.lineTo(5, size / 2 + 5);
    graphics.closePath();
    graphics.fillPath();

    graphics.beginPath();
    graphics.moveTo(size / 2, size - 10);
    graphics.lineTo(size - 5, size / 2);
    graphics.lineTo(size - 5, size / 2 + 5);
    graphics.lineTo(size / 2, size);
    graphics.closePath();
    graphics.fillPath();

    // Border
    graphics.lineStyle(2, 0x5a4332, 1);
    graphics.beginPath();
    graphics.moveTo(size / 2, 5);
    graphics.lineTo(size - 5, size / 2);
    graphics.lineTo(size / 2, size - 10);
    graphics.lineTo(5, size / 2);
    graphics.closePath();
    graphics.strokePath();

    // Plus sign to indicate buildable
    graphics.lineStyle(3, 0xffffff, 0.5);
    graphics.beginPath();
    graphics.moveTo(size / 2, size / 2 - 10);
    graphics.lineTo(size / 2, size / 2 + 5);
    graphics.moveTo(size / 2 - 10, size / 2 - 3);
    graphics.lineTo(size / 2 + 10, size / 2 - 3);
    graphics.strokePath();

    graphics.generateTexture('tower_slot', size, size + 5);
    graphics.destroy();

    // Hover state
    const hoverGraphics = this.make.graphics({ x: 0, y: 0 });
    hoverGraphics.fillStyle(0xaaffaa, 0.8);
    hoverGraphics.beginPath();
    hoverGraphics.moveTo(size / 2, 5);
    hoverGraphics.lineTo(size - 5, size / 2);
    hoverGraphics.lineTo(size / 2, size - 10);
    hoverGraphics.lineTo(5, size / 2);
    hoverGraphics.closePath();
    hoverGraphics.fillPath();
    hoverGraphics.lineStyle(2, 0x44ff44, 1);
    hoverGraphics.strokePath();

    hoverGraphics.generateTexture('tower_slot_hover', size, size + 5);
    hoverGraphics.destroy();
  }

  private generateTowerGraphics(): void {
    // Machine Gun Tower - Level 1
    this.generateMachineGunTower(1);
    this.generateMachineGunTower(2);
    this.generateMachineGunTower(3);

    // Cannon Tower
    this.generateCannonTower(1);
    this.generateCannonTower(2);
    this.generateCannonTower(3);

    // Flamethrower Tower
    this.generateFlameTower(1);
    this.generateFlameTower(2);
    this.generateFlameTower(3);

    // Tesla Tower
    this.generateTeslaTower(1);
    this.generateTeslaTower(2);
    this.generateTeslaTower(3);

    // Sniper Tower
    this.generateSniperTower(1);
    this.generateSniperTower(2);
    this.generateSniperTower(3);
  }

  private generateMachineGunTower(level: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 60;
    const centerX = size / 2;
    const centerY = size / 2 + 5;

    // Base platform
    graphics.fillStyle(0x4a5568, 1);
    graphics.fillEllipse(centerX, centerY + 15, 40, 15);

    // Tower body
    const bodyColor = level === 1 ? 0x708090 : level === 2 ? 0x607080 : 0x506070;
    graphics.fillStyle(bodyColor, 1);
    graphics.fillRoundedRect(centerX - 12, centerY - 15, 24, 35, 3);

    // Gun barrel(s)
    graphics.fillStyle(0x3d3d3d, 1);
    if (level === 1) {
      graphics.fillRect(centerX - 3, centerY - 30, 6, 20);
    } else if (level === 2) {
      graphics.fillRect(centerX - 8, centerY - 35, 5, 25);
      graphics.fillRect(centerX + 3, centerY - 35, 5, 25);
    } else {
      graphics.fillRect(centerX - 10, centerY - 35, 4, 25);
      graphics.fillRect(centerX - 2, centerY - 40, 4, 30);
      graphics.fillRect(centerX + 6, centerY - 35, 4, 25);
    }

    // Details
    graphics.fillStyle(0xff6b35, 1);
    graphics.fillCircle(centerX, centerY, 5);

    // Level indicator (small gold circles)
    graphics.fillStyle(COLORS.UI_GOLD, 1);
    for (let i = 0; i < level; i++) {
      graphics.fillCircle(centerX - 10 + i * 10, centerY + 20, 4);
    }

    // Shadow
    graphics.fillStyle(0x000000, 0.2);
    graphics.fillEllipse(centerX, centerY + 25, 35, 10);

    graphics.generateTexture(`tower_machinegun_${level}`, size, size + 10);
    graphics.destroy();
  }

  private generateCannonTower(level: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 65;
    const centerX = size / 2;
    const centerY = size / 2 + 5;

    // Base
    graphics.fillStyle(0x5d4037, 1);
    graphics.fillEllipse(centerX, centerY + 18, 50, 18);

    // Tower body (brick pattern suggestion)
    graphics.fillStyle(0x8d6e63, 1);
    graphics.fillRoundedRect(centerX - 18, centerY - 10, 36, 30, 5);

    // Cannon barrel
    const barrelWidth = 8 + level * 2;
    graphics.fillStyle(0x3e3e3e, 1);
    graphics.fillRoundedRect(centerX - barrelWidth / 2, centerY - 25 - level * 5, barrelWidth, 25 + level * 3, 3);

    // Cannon mount
    graphics.fillStyle(0x5d4037, 1);
    graphics.fillCircle(centerX, centerY - 5, 12);

    // Gold accents for higher levels
    if (level >= 2) {
      graphics.fillStyle(COLORS.UI_GOLD, 1);
      graphics.fillRect(centerX - barrelWidth / 2 - 1, centerY - 20, barrelWidth + 2, 3);
    }
    if (level === 3) {
      graphics.fillStyle(COLORS.UI_GOLD, 1);
      graphics.fillRect(centerX - barrelWidth / 2 - 1, centerY - 28, barrelWidth + 2, 3);
    }

    // Level indicator (small gold circles)
    graphics.fillStyle(COLORS.UI_GOLD, 1);
    for (let i = 0; i < level; i++) {
      graphics.fillCircle(centerX - 10 + i * 10, centerY + 25, 4);
    }

    graphics.generateTexture(`tower_cannon_${level}`, size, size + 15);
    graphics.destroy();
  }

  private generateFlameTower(level: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 60;
    const centerX = size / 2;
    const centerY = size / 2 + 5;

    // Base
    graphics.fillStyle(0x4a3728, 1);
    graphics.fillEllipse(centerX, centerY + 15, 45, 15);

    // Tank body
    graphics.fillStyle(0x8b4513, 1);
    graphics.fillRoundedRect(centerX - 15, centerY - 5, 30, 25, 8);

    // Nozzle
    graphics.fillStyle(0x3d3d3d, 1);
    const nozzleSize = 6 + level * 2;
    graphics.fillRect(centerX - nozzleSize / 2, centerY - 20 - level * 3, nozzleSize, 20);

    // Flame pilot light
    graphics.fillStyle(COLORS.FIRE_ORANGE, 1);
    graphics.fillCircle(centerX, centerY - 25 - level * 3, 4 + level);
    graphics.fillStyle(COLORS.FIRE_YELLOW, 1);
    graphics.fillCircle(centerX, centerY - 25 - level * 3, 2 + level * 0.5);

    // Warning stripes
    graphics.fillStyle(0xffcc00, 1);
    graphics.fillRect(centerX - 12, centerY + 5, 24, 3);
    graphics.fillStyle(0x1a1a1a, 1);
    graphics.fillRect(centerX - 8, centerY + 5, 4, 3);
    graphics.fillRect(centerX + 4, centerY + 5, 4, 3);

    // Level indicator (small gold circles)
    graphics.fillStyle(COLORS.UI_GOLD, 1);
    for (let i = 0; i < level; i++) {
      graphics.fillCircle(centerX - 10 + i * 10, centerY + 22, 4);
    }

    graphics.generateTexture(`tower_flame_${level}`, size, size + 10);
    graphics.destroy();
  }

  private generateTeslaTower(level: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 60;
    const centerX = size / 2;
    const centerY = size / 2 + 5;

    // Base
    graphics.fillStyle(0x37474f, 1);
    graphics.fillEllipse(centerX, centerY + 15, 40, 15);

    // Tower pole
    graphics.fillStyle(0x607d8b, 1);
    graphics.fillRect(centerX - 5, centerY - 20 - level * 5, 10, 40 + level * 5);

    // Tesla coil rings
    graphics.lineStyle(3, COLORS.ELECTRIC_BLUE, 1);
    for (let i = 0; i < level + 1; i++) {
      graphics.strokeEllipse(centerX, centerY - 15 - i * 8, 15 + i * 2, 8);
    }

    // Top orb
    const orbSize = 8 + level * 3;
    graphics.fillStyle(COLORS.ELECTRIC_BLUE, 0.8);
    graphics.fillCircle(centerX, centerY - 25 - level * 5, orbSize);
    graphics.fillStyle(0xffffff, 0.6);
    graphics.fillCircle(centerX - orbSize / 3, centerY - 25 - level * 5 - orbSize / 3, orbSize / 3);

    // Electric sparks (decorative)
    graphics.lineStyle(1, COLORS.ELECTRIC_BLUE, 0.8);
    for (let i = 0; i < level + 2; i++) {
      const angle = (i / (level + 2)) * Math.PI * 2;
      const sparkX = centerX + Math.cos(angle) * (orbSize + 5);
      const sparkY = centerY - 25 - level * 5 + Math.sin(angle) * (orbSize + 5);
      graphics.lineBetween(centerX, centerY - 25 - level * 5, sparkX, sparkY);
    }

    // Level indicator (small gold circles)
    graphics.fillStyle(COLORS.UI_GOLD, 1);
    for (let i = 0; i < level; i++) {
      graphics.fillCircle(centerX - 10 + i * 10, centerY + 22, 4);
    }

    graphics.generateTexture(`tower_tesla_${level}`, size, size + 15);
    graphics.destroy();
  }

  private generateSniperTower(level: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const size = 65;
    const centerX = size / 2;
    const centerY = size / 2 + 10;

    // Base platform
    graphics.fillStyle(0x5d4037, 1);
    graphics.fillEllipse(centerX, centerY + 15, 35, 12);

    // Tower structure (tall wooden tower)
    graphics.fillStyle(0x8b7355, 1);
    graphics.fillRect(centerX - 8, centerY - 30 - level * 8, 16, 50 + level * 8);

    // Platform at top
    graphics.fillStyle(0x6d5344, 1);
    graphics.fillRect(centerX - 15, centerY - 35 - level * 8, 30, 8);

    // Sniper (simplified)
    graphics.fillStyle(0x4a4a4a, 1);
    graphics.fillCircle(centerX, centerY - 40 - level * 8, 8);

    // Rifle barrel
    graphics.fillStyle(0x2d2d2d, 1);
    graphics.fillRect(centerX + 5, centerY - 42 - level * 8, 20 + level * 5, 3);

    // Scope (for level 2+)
    if (level >= 2) {
      graphics.fillStyle(0x1a1a1a, 1);
      graphics.fillRect(centerX + 15, centerY - 47 - level * 8, 8, 4);
      graphics.fillStyle(0x00ff00, 0.5);
      graphics.fillCircle(centerX + 19, centerY - 45 - level * 8, 2);
    }

    // Laser sight (level 3)
    if (level === 3) {
      graphics.lineStyle(1, 0xff0000, 0.6);
      graphics.lineBetween(centerX + 25 + level * 5, centerY - 41 - level * 8, centerX + 60, centerY - 38 - level * 8);
    }

    // Level indicator (small gold circles)
    graphics.fillStyle(COLORS.UI_GOLD, 1);
    for (let i = 0; i < level; i++) {
      graphics.fillCircle(centerX - 10 + i * 10, centerY + 22, 4);
    }

    graphics.generateTexture(`tower_sniper_${level}`, size + 20, size + 20);
    graphics.destroy();
  }

  private generateZombieGraphics(): void {
    // Normal zombie
    this.generateZombie('normal', COLORS.ZOMBIE_SKIN, 1);
    // Runner zombie
    this.generateZombie('runner', 0x9ccc65, 0.8);
    // Tank zombie
    this.generateZombie('tank', 0x5d7c3f, 1.5);
    // Exploder zombie
    this.generateZombie('exploder', 0xaed581, 1.1, true);
    // Spitter zombie
    this.generateZombie('spitter', 0x8bc34a, 1, false, true);
    // Boss zombie
    this.generateZombie('boss', 0x4a6328, 2.5);
  }

  private generateZombie(
    type: string,
    skinColor: number,
    scale: number = 1,
    isExploder: boolean = false,
    isSpitter: boolean = false
  ): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const baseSize = 40;
    const size = Math.floor(baseSize * scale);
    const centerX = size / 2;
    const centerY = size / 2;

    // Shadow
    graphics.fillStyle(0x000000, 0.3);
    graphics.fillEllipse(centerX, centerY + size * 0.35, size * 0.5, size * 0.15);

    // Body
    graphics.fillStyle(COLORS.ZOMBIE_CLOTHES, 1);
    graphics.fillRoundedRect(centerX - size * 0.2, centerY - size * 0.1, size * 0.4, size * 0.4, 3);

    // Head (bigger for cartoon style)
    graphics.fillStyle(skinColor, 1);
    const headSize = size * 0.35;
    graphics.fillCircle(centerX, centerY - size * 0.15, headSize);

    // Darker patches on skin
    graphics.fillStyle(Phaser.Display.Color.IntegerToColor(skinColor).darken(20).color, 1);
    graphics.fillCircle(centerX - headSize * 0.3, centerY - size * 0.2, headSize * 0.2);
    graphics.fillCircle(centerX + headSize * 0.4, centerY - size * 0.05, headSize * 0.15);

    // Eyes
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(centerX - headSize * 0.3, centerY - size * 0.2, headSize * 0.25);
    graphics.fillCircle(centerX + headSize * 0.3, centerY - size * 0.2, headSize * 0.25);

    // Pupils (looking in different directions for zombie effect)
    graphics.fillStyle(0xff0000, 1);
    graphics.fillCircle(centerX - headSize * 0.25, centerY - size * 0.18, headSize * 0.12);
    graphics.fillCircle(centerX + headSize * 0.35, centerY - size * 0.22, headSize * 0.12);

    // Mouth
    graphics.fillStyle(0x2d1f1f, 1);
    graphics.fillRoundedRect(centerX - headSize * 0.3, centerY + size * 0.02, headSize * 0.6, headSize * 0.25, 2);

    // Arms
    graphics.fillStyle(skinColor, 1);
    graphics.fillRoundedRect(centerX - size * 0.35, centerY - size * 0.05, size * 0.12, size * 0.3, 2);
    graphics.fillRoundedRect(centerX + size * 0.23, centerY - size * 0.05, size * 0.12, size * 0.3, 2);

    // Exploder specific: glowing belly
    if (isExploder) {
      graphics.fillStyle(0xffff00, 0.6);
      graphics.fillCircle(centerX, centerY + size * 0.05, size * 0.18);
      graphics.lineStyle(2, 0xff6600, 1);
      graphics.strokeCircle(centerX, centerY + size * 0.05, size * 0.2);
    }

    // Spitter specific: big mouth with drool
    if (isSpitter) {
      graphics.fillStyle(0x7cb342, 1);
      graphics.fillRoundedRect(centerX - headSize * 0.4, centerY + size * 0.0, headSize * 0.8, headSize * 0.4, 3);
      graphics.fillStyle(0xaed581, 0.8);
      graphics.fillCircle(centerX, centerY + size * 0.15, headSize * 0.15);
    }

    // Outline
    graphics.lineStyle(2, 0x1a1a1a, 0.5);
    graphics.strokeCircle(centerX, centerY - size * 0.15, headSize);

    graphics.generateTexture(`zombie_${type}`, size + 10, size + 10);
    graphics.destroy();
  }

  private generateProjectileGraphics(): void {
    // Bullet
    const bullet = this.make.graphics({ x: 0, y: 0 });
    bullet.fillStyle(0xffcc00, 1);
    bullet.fillCircle(4, 4, 3);
    bullet.fillStyle(0xffffff, 0.5);
    bullet.fillCircle(3, 3, 1);
    bullet.generateTexture('projectile_bullet', 8, 8);
    bullet.destroy();

    // Cannonball
    const cannonball = this.make.graphics({ x: 0, y: 0 });
    cannonball.fillStyle(0x2d2d2d, 1);
    cannonball.fillCircle(8, 8, 7);
    cannonball.fillStyle(0x4d4d4d, 1);
    cannonball.fillCircle(6, 6, 3);
    cannonball.generateTexture('projectile_cannonball', 16, 16);
    cannonball.destroy();

    // Flame particle
    const flame = this.make.graphics({ x: 0, y: 0 });
    flame.fillStyle(COLORS.FIRE_ORANGE, 1);
    flame.fillCircle(8, 8, 6);
    flame.fillStyle(COLORS.FIRE_YELLOW, 1);
    flame.fillCircle(8, 7, 3);
    flame.generateTexture('projectile_flame', 16, 16);
    flame.destroy();

    // Electric bolt
    const bolt = this.make.graphics({ x: 0, y: 0 });
    bolt.fillStyle(COLORS.ELECTRIC_BLUE, 1);
    bolt.fillCircle(6, 6, 5);
    bolt.fillStyle(0xffffff, 0.8);
    bolt.fillCircle(6, 6, 2);
    bolt.generateTexture('projectile_electric', 12, 12);
    bolt.destroy();

    // Sniper bullet (with trail)
    const sniperBullet = this.make.graphics({ x: 0, y: 0 });
    sniperBullet.fillStyle(0xff4444, 1);
    sniperBullet.fillRect(0, 3, 20, 4);
    sniperBullet.fillStyle(0xffaaaa, 0.5);
    sniperBullet.fillRect(0, 4, 15, 2);
    sniperBullet.generateTexture('projectile_sniper', 20, 10);
    sniperBullet.destroy();

    // Explosion
    const explosion = this.make.graphics({ x: 0, y: 0 });
    explosion.fillStyle(COLORS.FIRE_ORANGE, 0.8);
    explosion.fillCircle(32, 32, 30);
    explosion.fillStyle(COLORS.FIRE_YELLOW, 0.9);
    explosion.fillCircle(32, 32, 20);
    explosion.fillStyle(0xffffff, 0.7);
    explosion.fillCircle(32, 32, 10);
    explosion.generateTexture('explosion', 64, 64);
    explosion.destroy();
  }

  private generateUIGraphics(): void {
    // Gold coin
    const coin = this.make.graphics({ x: 0, y: 0 });
    coin.fillStyle(COLORS.UI_GOLD, 1);
    coin.fillCircle(12, 12, 10);
    coin.fillStyle(0xffee88, 1);
    coin.fillCircle(10, 10, 4);
    coin.lineStyle(2, 0xcc9900, 1);
    coin.strokeCircle(12, 12, 10);
    coin.generateTexture('ui_coin', 24, 24);
    coin.destroy();

    // Heart
    const heart = this.make.graphics({ x: 0, y: 0 });
    heart.fillStyle(COLORS.UI_RED, 1);
    heart.fillCircle(8, 10, 7);
    heart.fillCircle(18, 10, 7);
    heart.fillTriangle(1, 12, 25, 12, 13, 26);
    heart.generateTexture('ui_heart', 26, 28);
    heart.destroy();

    // Wave icon
    const wave = this.make.graphics({ x: 0, y: 0 });
    wave.fillStyle(0x9c27b0, 1);
    wave.fillRoundedRect(2, 2, 28, 28, 5);
    wave.fillStyle(0xffffff, 1);
    wave.fillTriangle(10, 8, 10, 24, 24, 16);
    wave.generateTexture('ui_wave', 32, 32);
    wave.destroy();
  }
}
