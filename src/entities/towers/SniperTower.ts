import { BaseTower } from './BaseTower';
import { GameScene } from '../../scenes/GameScene';
import { BaseEnemy } from '../enemies/BaseEnemy';
import { TOWER_STATS } from '../../utils/Constants';
import { getAngle } from '../../utils/IsometricUtils';

export class SniperTower extends BaseTower {
  private critChance: number = 0.2;
  private critMultiplier: number = 2;

  constructor(scene: GameScene, x: number, y: number, gridX: number, gridY: number) {
    super(scene, x, y, gridX, gridY, 'tower_sniper_1');
    this.updateStats();
  }

  getType(): string {
    return 'sniper';
  }

  protected updateStats(): void {
    const stats = TOWER_STATS.SNIPER.levels[this.level - 1];
    this.damage = stats.damage;
    this.fireRate = stats.fireRate;
    this.range = stats.range;
    this.critChance = stats.critChance;
    this.critMultiplier = stats.critMultiplier;
  }

  protected getBaseCost(): number {
    return TOWER_STATS.SNIPER.levels[0].cost;
  }

  protected getUpgradeCostForLevel(level: number): number {
    if (level < TOWER_STATS.SNIPER.levels.length) {
      return TOWER_STATS.SNIPER.levels[level].cost;
    }
    return 0;
  }

  public getUpgradeCost(): number {
    if (this.level >= this.maxLevel) return 0;
    return TOWER_STATS.SNIPER.levels[this.level].cost;
  }

  // Sniper targets the enemy with highest health in range
  protected findTarget(): BaseEnemy | null {
    const enemies = this.scene.getEnemiesInRange(this.x, this.y, this.range);
    if (enemies.length === 0) return null;

    // Sort by health (descending) and return the one with most health
    enemies.sort((a, b) => b.getHealth() - a.getHealth());
    return enemies[0];
  }

  fire(target: BaseEnemy): void {
    const angle = getAngle(this.x, this.y, target.x, target.y);

    // Check for critical hit
    const isCrit = Math.random() < this.critChance;
    const finalDamage = isCrit ? Math.floor(this.damage * this.critMultiplier) : this.damage;

    // Draw laser sight briefly before shot
    this.drawLaserSight(target, angle);

    // Delayed shot for dramatic effect
    this.scene.time.delayedCall(100, () => {
      if (!target.active) return;

      // Create instant hit line (sniper bullet is so fast it's basically instant)
      this.drawBulletTrail(target);

      // Deal damage
      target.takeDamage(finalDamage);

      // Show damage number
      this.showDamageNumber(target.x, target.y, finalDamage, isCrit);

      // Critical hit effect
      if (isCrit) {
        this.createCritEffect(target);
      }

      // Recoil
      this.scene.tweens.add({
        targets: this.sprite,
        y: 8,
        duration: 50,
        yoyo: true,
        ease: 'Power2'
      });
    });
  }

  private drawLaserSight(target: BaseEnemy, _angle: number): void {
    if (this.level < 3) return; // Only level 3 has laser sight

    const graphics = this.scene.add.graphics();
    graphics.setDepth(999);

    graphics.lineStyle(1, 0xff0000, 0.5);
    graphics.beginPath();
    graphics.moveTo(this.x, this.y - 40);
    graphics.lineTo(target.x, target.y);
    graphics.strokePath();

    // Red dot on target
    const dot = this.scene.add.circle(target.x, target.y, 3, 0xff0000, 0.8);
    dot.setDepth(1000);

    this.scene.tweens.add({
      targets: [graphics, dot],
      alpha: 0,
      duration: 100,
      onComplete: () => {
        graphics.destroy();
        dot.destroy();
      }
    });
  }

  private drawBulletTrail(target: BaseEnemy): void {
    const graphics = this.scene.add.graphics();
    graphics.setDepth(1001);

    // Main bullet trail
    graphics.lineStyle(3, 0xffcc00, 1);
    graphics.beginPath();
    graphics.moveTo(this.x, this.y - 40);
    graphics.lineTo(target.x, target.y);
    graphics.strokePath();

    // Inner bright line
    graphics.lineStyle(1, 0xffffff, 1);
    graphics.beginPath();
    graphics.moveTo(this.x, this.y - 40);
    graphics.lineTo(target.x, target.y);
    graphics.strokePath();

    // Muzzle flash
    const flash = this.scene.add.circle(this.x + 15, this.y - 42, 10, 0xffff00, 1);
    flash.setDepth(1002);

    this.scene.tweens.add({
      targets: flash,
      scale: 0,
      alpha: 0,
      duration: 50,
      onComplete: () => flash.destroy()
    });

    // Trail fade
    this.scene.tweens.add({
      targets: graphics,
      alpha: 0,
      duration: 100,
      onComplete: () => graphics.destroy()
    });
  }

  private showDamageNumber(x: number, y: number, damage: number, isCrit: boolean): void {
    const color = isCrit ? '#ff4444' : '#ffcc00';
    const fontSize = isCrit ? '24px' : '18px';
    const prefix = isCrit ? 'CRIT! ' : '';

    const text = this.scene.add.text(x, y - 20, `${prefix}${damage}`, {
      fontFamily: 'Arial Black',
      fontSize: fontSize,
      color: color,
      stroke: '#000000',
      strokeThickness: 3
    });
    text.setOrigin(0.5);
    text.setDepth(1003);

    this.scene.tweens.add({
      targets: text,
      y: y - 60,
      alpha: 0,
      scale: isCrit ? 1.5 : 1.2,
      duration: 800,
      ease: 'Power2',
      onComplete: () => text.destroy()
    });
  }

  private createCritEffect(target: BaseEnemy): void {
    // Red flash on target
    target.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => {
      if (target.active) {
        target.clearTint();
      }
    });

    // Skull/impact indicator
    const impact = this.scene.add.circle(target.x, target.y, 20, 0xff0000, 0.5);
    impact.setDepth(1000);

    this.scene.tweens.add({
      targets: impact,
      scale: 2,
      alpha: 0,
      duration: 300,
      onComplete: () => impact.destroy()
    });

    // Camera micro-shake for crits
    this.scene.cameras.main.shake(50, 0.003);
  }
}
