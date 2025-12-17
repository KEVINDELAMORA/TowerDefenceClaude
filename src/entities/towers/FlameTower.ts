import Phaser from 'phaser';
import { BaseTower } from './BaseTower';
import { GameScene } from '../../scenes/GameScene';
import { BaseEnemy } from '../enemies/BaseEnemy';
import { TOWER_STATS, COLORS } from '../../utils/Constants';
import { getAngle } from '../../utils/IsometricUtils';

export class FlameTower extends BaseTower {
  private coneAngle: number = 45;
  private isFiring: boolean = false;

  constructor(scene: GameScene, x: number, y: number, gridX: number, gridY: number) {
    super(scene, x, y, gridX, gridY, 'tower_flame_1');
    this.updateStats();
  }

  getType(): string {
    return 'flame';
  }

  protected updateStats(): void {
    const stats = TOWER_STATS.FLAMETHROWER.levels[this.level - 1];
    this.damage = stats.damage;
    this.fireRate = stats.fireRate;
    this.range = stats.range;
    this.coneAngle = stats.coneAngle;
  }

  protected getBaseCost(): number {
    return TOWER_STATS.FLAMETHROWER.levels[0].cost;
  }

  protected getUpgradeCostForLevel(level: number): number {
    if (level < TOWER_STATS.FLAMETHROWER.levels.length) {
      return TOWER_STATS.FLAMETHROWER.levels[level].cost;
    }
    return 0;
  }

  public getUpgradeCost(): number {
    if (this.level >= this.maxLevel) return 0;
    return TOWER_STATS.FLAMETHROWER.levels[this.level].cost;
  }

  fire(target: BaseEnemy): void {
    const angle = getAngle(this.x, this.y, target.x, target.y);
    const coneRadians = Phaser.Math.DegToRad(this.coneAngle);

    // Create flame particles
    this.createFlameParticles(angle);

    // Find all enemies in cone
    const enemiesInRange = this.scene.getEnemiesInRange(this.x, this.y, this.range);

    enemiesInRange.forEach(enemy => {
      const enemyAngle = getAngle(this.x, this.y, enemy.x, enemy.y);
      const angleDiff = Math.abs(Phaser.Math.Angle.Wrap(enemyAngle - angle));

      if (angleDiff <= coneRadians / 2) {
        enemy.takeDamage(this.damage);
        enemy.applyBurn(this.damage * 0.5, 2000); // Burn effect
      }
    });

    this.isFiring = true;
    this.scene.time.delayedCall(100, () => {
      this.isFiring = false;
    });
  }

  private createFlameParticles(angle: number): void {
    const particleCount = 5 + this.level * 2;

    for (let i = 0; i < particleCount; i++) {
      const spreadAngle = angle + Phaser.Math.FloatBetween(-0.3, 0.3);
      const distance = Phaser.Math.Between(30, this.range);
      const speed = Phaser.Math.Between(200, 400);

      const targetX = this.x + Math.cos(spreadAngle) * distance;
      const targetY = this.y - 20 + Math.sin(spreadAngle) * distance;

      // Alternate between orange and yellow flames
      const color = Math.random() > 0.5 ? COLORS.FIRE_ORANGE : COLORS.FIRE_YELLOW;
      const size = Phaser.Math.Between(8, 16);

      const particle = this.scene.add.circle(this.x, this.y - 20, size, color, 0.8);
      particle.setDepth(1000);

      this.scene.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        scale: { from: 1, to: 0.2 },
        alpha: { from: 0.9, to: 0 },
        duration: (distance / speed) * 1000,
        ease: 'Power1',
        onComplete: () => {
          particle.destroy();
        }
      });
    }

    // Smoke trail
    for (let i = 0; i < 3; i++) {
      const smoke = this.scene.add.circle(
        this.x + Phaser.Math.Between(-5, 5),
        this.y - 25,
        Phaser.Math.Between(3, 6),
        0x333333,
        0.4
      );
      smoke.setDepth(999);

      this.scene.tweens.add({
        targets: smoke,
        y: this.y - 50,
        alpha: 0,
        scale: 2,
        duration: 300,
        delay: i * 30,
        onComplete: () => smoke.destroy()
      });
    }
  }

  public update(time: number, delta: number): void {
    super.update(time, delta);

    // Continuous flame visual when firing
    if (this.isFiring && this.currentTarget) {
      // Add extra visual effects while firing
    }
  }
}
