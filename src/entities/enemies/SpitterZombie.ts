import Phaser from 'phaser';
import { BaseEnemy } from './BaseEnemy';
import { GameScene } from '../../scenes/GameScene';
import { ENEMY_STATS, COLORS } from '../../utils/Constants';
import { BaseTower } from '../towers/BaseTower';

export class SpitterZombie extends BaseEnemy {
  private attackRange: number;
  private lastAttackTime: number = 0;
  private attackCooldown: number = 2000;

  constructor(scene: GameScene, x: number, y: number, pathIndex: number, waveMultiplier: number = 1) {
    super(scene, x, y, 'zombie_spitter', pathIndex);

    const stats = ENEMY_STATS.SPITTER;
    this.maxHealth = Math.floor(stats.health * waveMultiplier);
    this.health = this.maxHealth;
    this.speed = stats.speed;
    this.damage = stats.damage;
    this.reward = stats.reward;
    this.attackRange = stats.attackRange;

    this.updateHealthBar();
  }

  public update(time: number, delta: number): void {
    super.update(time, delta);

    // Try to attack nearby towers
    if (time - this.lastAttackTime >= this.attackCooldown) {
      this.tryAttackTower(time);
    }
  }

  private tryAttackTower(time: number): void {
    // Find nearest tower in range
    let nearestTower: BaseTower | null = null;
    let nearestDist = this.attackRange;

    for (const tower of this.scene.towers) {
      const dist = Phaser.Math.Distance.Between(this.x, this.y, tower.x, tower.y);
      if (dist <= nearestDist) {
        nearestDist = dist;
        nearestTower = tower;
      }
    }

    if (nearestTower) {
      this.spitAttack(nearestTower);
      this.lastAttackTime = time;
    }
  }

  private spitAttack(tower: BaseTower): void {
    // Create spit projectile
    const spit = this.scene.add.circle(this.x, this.y - 10, 8, COLORS.ZOMBIE_SKIN, 1);
    spit.setDepth(1000);

    // Add inner glow
    const spitGlow = this.scene.add.circle(this.x, this.y - 10, 4, 0xaed581, 1);
    spitGlow.setDepth(1001);

    const targetX = tower.x;
    const targetY = tower.y;

    // Arc trajectory
    this.scene.tweens.add({
      targets: [spit, spitGlow],
      x: targetX,
      y: targetY,
      duration: 500,
      ease: 'Linear',
      onUpdate: (tween) => {
        const progress = tween.progress;
        const arcHeight = Math.sin(progress * Math.PI) * 30;
        spit.y = Phaser.Math.Linear(this.y - 10, targetY, progress) - arcHeight;
        spitGlow.y = spit.y;
        spitGlow.x = spit.x;
      },
      onComplete: () => {
        spit.destroy();
        spitGlow.destroy();

        // Splash effect on tower
        this.createSpitSplash(targetX, targetY);

        // Visual feedback on tower (towers don't actually take damage)
        tower.setAlpha(0.7);
        tower.setTint(COLORS.ZOMBIE_SKIN);
        this.scene.time.delayedCall(300, () => {
          if (tower.active) {
            tower.setAlpha(1);
            tower.clearTint();
          }
        });
      }
    });

    // Spitting animation
    this.sprite.setScale(1.1, 0.9);
    this.scene.time.delayedCall(100, () => {
      if (this.active) {
        this.sprite.setScale(1, 1);
      }
    });
  }

  private createSpitSplash(x: number, y: number): void {
    // Main splash
    const splash = this.scene.add.circle(x, y, 5, COLORS.ZOMBIE_SKIN, 0.8);
    splash.setDepth(999);

    this.scene.tweens.add({
      targets: splash,
      scale: 3,
      alpha: 0,
      duration: 300,
      onComplete: () => splash.destroy()
    });

    // Smaller droplets
    for (let i = 0; i < 5; i++) {
      const droplet = this.scene.add.circle(
        x + Phaser.Math.Between(-10, 10),
        y + Phaser.Math.Between(-10, 10),
        Phaser.Math.Between(2, 4),
        COLORS.ZOMBIE_SKIN,
        0.9
      );
      droplet.setDepth(998);

      this.scene.tweens.add({
        targets: droplet,
        y: droplet.y + Phaser.Math.Between(10, 20),
        alpha: 0,
        scale: 0,
        duration: 400,
        delay: i * 30,
        onComplete: () => droplet.destroy()
      });
    }
  }
}
