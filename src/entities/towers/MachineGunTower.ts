import { BaseTower } from './BaseTower';
import { GameScene } from '../../scenes/GameScene';
import { BaseEnemy } from '../enemies/BaseEnemy';
import { TOWER_STATS } from '../../utils/Constants';

export class MachineGunTower extends BaseTower {
  constructor(scene: GameScene, x: number, y: number, gridX: number, gridY: number) {
    super(scene, x, y, gridX, gridY, 'tower_machinegun_1');
    this.updateStats();
  }

  getType(): string {
    return 'machinegun';
  }

  protected updateStats(): void {
    const stats = TOWER_STATS.MACHINE_GUN.levels[this.level - 1];
    this.damage = stats.damage;
    this.fireRate = stats.fireRate;
    this.range = stats.range;
  }

  protected getBaseCost(): number {
    return TOWER_STATS.MACHINE_GUN.levels[0].cost;
  }

  protected getUpgradeCostForLevel(level: number): number {
    if (level < TOWER_STATS.MACHINE_GUN.levels.length) {
      return TOWER_STATS.MACHINE_GUN.levels[level].cost;
    }
    return 0;
  }

  public getUpgradeCost(): number {
    if (this.level >= this.maxLevel) return 0;
    return TOWER_STATS.MACHINE_GUN.levels[this.level].cost;
  }

  fire(target: BaseEnemy): void {
    // Create bullet projectile
    this.createProjectile('projectile_bullet', target, 600);

    // Muzzle flash effect
    const flash = this.scene.add.circle(this.x, this.y - 25, 8, 0xffff00, 1);
    flash.setDepth(1001);
    this.scene.tweens.add({
      targets: flash,
      alpha: 0,
      scale: 1.5,
      duration: 50,
      onComplete: () => flash.destroy()
    });

    // Small recoil animation
    this.scene.tweens.add({
      targets: this.sprite,
      y: 3,
      duration: 30,
      yoyo: true
    });
  }
}
