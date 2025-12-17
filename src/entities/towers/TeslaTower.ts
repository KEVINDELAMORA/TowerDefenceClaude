import { BaseTower } from './BaseTower';
import { GameScene } from '../../scenes/GameScene';
import { BaseEnemy } from '../enemies/BaseEnemy';
import { TOWER_STATS, COLORS } from '../../utils/Constants';

export class TeslaTower extends BaseTower {
  private chainCount: number = 2;
  private slowPercent: number = 0.3;

  constructor(scene: GameScene, x: number, y: number, gridX: number, gridY: number) {
    super(scene, x, y, gridX, gridY, 'tower_tesla_1');
    this.updateStats();
  }

  getType(): string {
    return 'tesla';
  }

  protected updateStats(): void {
    const stats = TOWER_STATS.TESLA.levels[this.level - 1];
    this.damage = stats.damage;
    this.fireRate = stats.fireRate;
    this.range = stats.range;
    this.chainCount = stats.chainCount;
    this.slowPercent = stats.slowPercent;
  }

  protected getBaseCost(): number {
    return TOWER_STATS.TESLA.levels[0].cost;
  }

  protected getUpgradeCostForLevel(level: number): number {
    if (level < TOWER_STATS.TESLA.levels.length) {
      return TOWER_STATS.TESLA.levels[level].cost;
    }
    return 0;
  }

  public getUpgradeCost(): number {
    if (this.level >= this.maxLevel) return 0;
    return TOWER_STATS.TESLA.levels[this.level].cost;
  }

  fire(target: BaseEnemy): void {
    // Chain lightning effect
    const hitEnemies: BaseEnemy[] = [target];
    let currentTarget = target;
    let currentX = this.x;
    let currentY = this.y - 20; // Tower top position

    // Draw initial lightning from tower to first target
    this.drawLightning(currentX, currentY, target.x, target.y);
    target.takeDamage(this.damage);
    target.applySlow(this.slowPercent, 1500);

    // Add electric effect to target
    this.addElectricEffect(target);

    // Chain to nearby enemies
    for (let i = 0; i < this.chainCount; i++) {
      const nearbyEnemies = this.scene.getEnemiesInRange(currentTarget.x, currentTarget.y, 100);
      const nextTarget = nearbyEnemies.find(e => !hitEnemies.includes(e) && e.active);

      if (nextTarget) {
        // Reduced damage for chained hits
        const chainDamage = Math.floor(this.damage * (0.8 - i * 0.1));

        this.drawLightning(currentTarget.x, currentTarget.y, nextTarget.x, nextTarget.y);
        nextTarget.takeDamage(chainDamage);
        nextTarget.applySlow(this.slowPercent, 1500);
        this.addElectricEffect(nextTarget);

        hitEnemies.push(nextTarget);
        currentTarget = nextTarget;
      } else {
        break;
      }
    }

    // Tower glow effect
    this.addTowerGlow();
  }

  private drawLightning(fromX: number, fromY: number, toX: number, toY: number): void {
    const graphics = this.scene.add.graphics();
    graphics.setDepth(1001);

    const segments = 8;
    const points: { x: number; y: number }[] = [{ x: fromX, y: fromY }];

    // Create zigzag path
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const baseX = Phaser.Math.Linear(fromX, toX, t);
      const baseY = Phaser.Math.Linear(fromY, toY, t);

      // Add randomness
      const offsetX = Phaser.Math.Between(-15, 15);
      const offsetY = Phaser.Math.Between(-15, 15);

      points.push({ x: baseX + offsetX, y: baseY + offsetY });
    }
    points.push({ x: toX, y: toY });

    // Draw main bolt
    graphics.lineStyle(3, COLORS.ELECTRIC_BLUE, 1);
    graphics.beginPath();
    graphics.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      graphics.lineTo(points[i].x, points[i].y);
    }
    graphics.strokePath();

    // Draw inner white glow
    graphics.lineStyle(1, 0xffffff, 0.8);
    graphics.beginPath();
    graphics.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      graphics.lineTo(points[i].x, points[i].y);
    }
    graphics.strokePath();

    // Fade out
    this.scene.tweens.add({
      targets: graphics,
      alpha: 0,
      duration: 150,
      onComplete: () => graphics.destroy()
    });
  }

  private addElectricEffect(enemy: BaseEnemy): void {
    // Create sparks around the enemy
    for (let i = 0; i < 5; i++) {
      const spark = this.scene.add.circle(
        enemy.x + Phaser.Math.Between(-15, 15),
        enemy.y + Phaser.Math.Between(-15, 15),
        Phaser.Math.Between(2, 5),
        COLORS.ELECTRIC_BLUE,
        1
      );
      spark.setDepth(1002);

      this.scene.tweens.add({
        targets: spark,
        scale: 0,
        alpha: 0,
        duration: 200,
        delay: i * 30,
        onComplete: () => spark.destroy()
      });
    }

    // Brief tint on enemy
    enemy.setTint(COLORS.ELECTRIC_BLUE);
    this.scene.time.delayedCall(150, () => {
      if (enemy.active) {
        enemy.clearTint();
      }
    });
  }

  private addTowerGlow(): void {
    const glow = this.scene.add.circle(this.x, this.y - 30, 20, COLORS.ELECTRIC_BLUE, 0.5);
    glow.setDepth(999);

    this.scene.tweens.add({
      targets: glow,
      scale: 2,
      alpha: 0,
      duration: 200,
      onComplete: () => glow.destroy()
    });
  }
}
