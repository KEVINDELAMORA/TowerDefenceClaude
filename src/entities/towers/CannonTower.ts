import { BaseTower } from './BaseTower';
import { GameScene } from '../../scenes/GameScene';
import { BaseEnemy } from '../enemies/BaseEnemy';
import { TOWER_STATS, COLORS } from '../../utils/Constants';

export class CannonTower extends BaseTower {
  private splashRadius: number = 50;

  constructor(scene: GameScene, x: number, y: number, gridX: number, gridY: number) {
    super(scene, x, y, gridX, gridY, 'tower_cannon_1');
    this.updateStats();
  }

  getType(): string {
    return 'cannon';
  }

  protected updateStats(): void {
    const stats = TOWER_STATS.CANNON.levels[this.level - 1];
    this.damage = stats.damage;
    this.fireRate = stats.fireRate;
    this.range = stats.range;
    this.splashRadius = stats.splashRadius;
  }

  protected getBaseCost(): number {
    return TOWER_STATS.CANNON.levels[0].cost;
  }

  protected getUpgradeCostForLevel(level: number): number {
    if (level < TOWER_STATS.CANNON.levels.length) {
      return TOWER_STATS.CANNON.levels[level].cost;
    }
    return 0;
  }

  public getUpgradeCost(): number {
    if (this.level >= this.maxLevel) return 0;
    return TOWER_STATS.CANNON.levels[this.level].cost;
  }

  fire(target: BaseEnemy): void {
    const damage = this.damage;
    const splashRadius = this.splashRadius;
    const scene = this.scene;

    // Create cannonball projectile with arc
    const projectile = this.scene.add.image(this.x, this.y - 30, 'projectile_cannonball');
    projectile.setDepth(1000);

    const targetX = target.x;
    const targetY = target.y;
    const distance = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);

    // Arc trajectory
    this.scene.tweens.add({
      targets: projectile,
      x: targetX,
      y: targetY,
      duration: (distance / 300) * 1000,
      ease: 'Linear',
      onUpdate: (tween) => {
        // Add arc height
        const progress = tween.progress;
        const arcHeight = Math.sin(progress * Math.PI) * 50;
        projectile.y = Phaser.Math.Linear(this.y - 30, targetY, progress) - arcHeight;
        projectile.setScale(1 + progress * 0.3); // Get bigger as it approaches
      },
      onComplete: () => {
        projectile.destroy();

        // Create explosion
        this.createExplosion(targetX, targetY);

        // Deal splash damage
        const enemies = scene.getEnemiesInRange(targetX, targetY, splashRadius);
        enemies.forEach(enemy => {
          // Damage falls off with distance from center
          const dist = Phaser.Math.Distance.Between(targetX, targetY, enemy.x, enemy.y);
          const falloff = 1 - (dist / splashRadius) * 0.5;
          enemy.takeDamage(Math.floor(damage * falloff));
        });
      }
    });

    // Recoil animation
    this.scene.tweens.add({
      targets: this.sprite,
      y: 5,
      duration: 100,
      yoyo: true,
      ease: 'Power2'
    });

    // Smoke puff
    this.createSmoke();
  }

  private createExplosion(x: number, y: number): void {
    // Main explosion sprite
    const explosion = this.scene.add.image(x, y, 'explosion');
    explosion.setDepth(1001);
    explosion.setScale(0.3);
    explosion.setAlpha(0.9);

    this.scene.tweens.add({
      targets: explosion,
      scale: 1.5,
      alpha: 0,
      duration: 300,
      onComplete: () => explosion.destroy()
    });

    // Ring effect
    const ring = this.scene.add.circle(x, y, 10, COLORS.FIRE_ORANGE, 0.5);
    ring.setDepth(1000);

    this.scene.tweens.add({
      targets: ring,
      radius: this.splashRadius,
      alpha: 0,
      duration: 200,
      onComplete: () => ring.destroy()
    });

    // Screen shake
    this.scene.cameras.main.shake(100, 0.005);
  }

  private createSmoke(): void {
    for (let i = 0; i < 3; i++) {
      const smoke = this.scene.add.circle(
        this.x + Phaser.Math.Between(-10, 10),
        this.y - 30,
        Phaser.Math.Between(5, 10),
        0x888888,
        0.6
      );
      smoke.setDepth(999);

      this.scene.tweens.add({
        targets: smoke,
        y: this.y - 60 - i * 10,
        x: this.x + Phaser.Math.Between(-20, 20),
        alpha: 0,
        scale: 2,
        duration: 400 + i * 100,
        onComplete: () => smoke.destroy()
      });
    }
  }
}
