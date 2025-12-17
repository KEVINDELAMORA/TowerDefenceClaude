import Phaser from 'phaser';
import { GameScene } from '../../scenes/GameScene';
import { BaseEnemy } from '../enemies/BaseEnemy';
import { getAngle } from '../../utils/IsometricUtils';

export abstract class BaseTower extends Phaser.GameObjects.Container {
  declare scene: GameScene;
  protected gridX: number;
  protected gridY: number;
  protected level: number = 1;
  protected maxLevel: number = 3;

  // Stats (to be overridden by subclasses)
  protected damage: number = 10;
  protected fireRate: number = 1000; // ms between shots
  protected range: number = 150;
  protected lastFireTime: number = 0;

  // Visual
  protected sprite!: Phaser.GameObjects.Image;
  protected turretSprite: Phaser.GameObjects.Image | null = null;
  protected targetAngle: number = 0;

  // Target
  protected currentTarget: BaseEnemy | null = null;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    gridX: number,
    gridY: number,
    textureKey: string
  ) {
    super(scene, x, y);

    this.gridX = gridX;
    this.gridY = gridY;

    // Create main sprite
    this.sprite = scene.add.image(0, 0, textureKey);
    this.add(this.sprite);

    // Set depth based on grid position for proper layering
    this.setDepth(gridY + 5);

    // Add to scene
    scene.add.existing(this);
  }

  abstract getType(): string;
  abstract fire(target: BaseEnemy): void;

  protected updateStats(): void {
    // To be overridden by subclasses
  }

  public upgrade(): boolean {
    if (this.level >= this.maxLevel) {
      return false;
    }

    this.level++;
    this.updateStats();
    this.updateVisual();
    return true;
  }

  protected updateVisual(): void {
    const textureKey = `tower_${this.getType()}_${this.level}`;
    this.sprite.setTexture(textureKey);
  }

  public getLevel(): number {
    return this.level;
  }

  public getMaxLevel(): number {
    return this.maxLevel;
  }

  public getRange(): number {
    return this.range;
  }

  public getDamage(): number {
    return this.damage;
  }

  public setTint(color: number): void {
    this.sprite.setTint(color);
  }

  public clearTint(): void {
    this.sprite.clearTint();
  }

  public getUpgradeCost(): number {
    // To be overridden by subclasses
    return 100 * this.level;
  }

  public getSellValue(): number {
    // Return 60% of total invested
    let totalCost = this.getBaseCost();
    for (let i = 1; i < this.level; i++) {
      totalCost += this.getUpgradeCostForLevel(i);
    }
    return Math.floor(totalCost * 0.6);
  }

  protected getBaseCost(): number {
    return 100;
  }

  protected getUpgradeCostForLevel(_level: number): number {
    return 100;
  }

  protected findTarget(): BaseEnemy | null {
    // Default targeting: most advanced enemy in range
    return this.scene.getMostAdvancedEnemy(this.x, this.y, this.range);
  }

  protected rotateTowardsTarget(target: BaseEnemy, _delta: number): void {
    const angle = getAngle(this.x, this.y, target.x, target.y);
    this.targetAngle = angle;

    // Smooth rotation (if turret sprite exists)
    if (this.turretSprite) {
      this.turretSprite.setRotation(angle + Math.PI / 2);
    }
  }

  protected canFire(time: number): boolean {
    return time - this.lastFireTime >= this.fireRate;
  }

  protected createProjectile(
    textureKey: string,
    target: BaseEnemy,
    speed: number = 500,
    onHit?: (projectile: Phaser.GameObjects.Image, target: BaseEnemy) => void
  ): Phaser.GameObjects.Image {
    const projectile = this.scene.add.image(this.x, this.y - 20, textureKey);
    projectile.setDepth(1000);

    const angle = getAngle(this.x, this.y - 20, target.x, target.y);
    projectile.setRotation(angle);

    // Store target reference
    const targetRef = target;
    const damage = this.damage;

    // Tween to target
    this.scene.tweens.add({
      targets: projectile,
      x: target.x,
      y: target.y,
      duration: (Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y) / speed) * 1000,
      onComplete: () => {
        if (targetRef.active) {
          if (onHit) {
            onHit(projectile, targetRef);
          } else {
            targetRef.takeDamage(damage);
          }
        }
        projectile.destroy();
      }
    });

    return projectile;
  }

  public update(time: number, delta: number): void {
    // Find or validate target
    if (!this.currentTarget || !this.currentTarget.active) {
      this.currentTarget = this.findTarget();
    } else {
      // Check if current target is still in range
      const dist = Phaser.Math.Distance.Between(this.x, this.y, this.currentTarget.x, this.currentTarget.y);
      if (dist > this.range) {
        this.currentTarget = this.findTarget();
      }
    }

    // If we have a target
    if (this.currentTarget) {
      this.rotateTowardsTarget(this.currentTarget, delta);

      // Fire if ready
      if (this.canFire(time)) {
        this.fire(this.currentTarget);
        this.lastFireTime = time;
      }
    }
  }
}
