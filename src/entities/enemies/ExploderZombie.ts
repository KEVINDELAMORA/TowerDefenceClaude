import Phaser from 'phaser';
import { BaseEnemy } from './BaseEnemy';
import { GameScene } from '../../scenes/GameScene';
import { ENEMY_STATS, COLORS } from '../../utils/Constants';

export class ExploderZombie extends BaseEnemy {
  private explosionRadius: number;

  constructor(scene: GameScene, x: number, y: number, pathIndex: number, waveMultiplier: number = 1) {
    super(scene, x, y, 'zombie_exploder', pathIndex);

    const stats = ENEMY_STATS.EXPLODER;
    this.maxHealth = Math.floor(stats.health * waveMultiplier);
    this.health = this.maxHealth;
    this.speed = stats.speed;
    this.damage = stats.damage;
    this.reward = stats.reward;
    this.explosionRadius = stats.explosionRadius;

    this.updateHealthBar();
  }

  protected die(): void {
    if (this.isDead) return;
    this.isDead = true;

    // Give reward
    this.scene.economyManager.earn(this.reward);

    // EXPLODE!
    this.explode();
  }

  private explode(): void {
    const x = this.x;
    const y = this.y;

    // Big explosion visual
    const explosion = this.scene.add.circle(x, y, 10, COLORS.FIRE_YELLOW, 1);
    explosion.setDepth(1001);

    this.scene.tweens.add({
      targets: explosion,
      radius: this.explosionRadius,
      alpha: 0,
      duration: 300,
      onComplete: () => explosion.destroy()
    });

    // Inner explosion
    const innerExplosion = this.scene.add.circle(x, y, 5, COLORS.FIRE_ORANGE, 0.8);
    innerExplosion.setDepth(1002);

    this.scene.tweens.add({
      targets: innerExplosion,
      radius: this.explosionRadius * 0.6,
      alpha: 0,
      duration: 250,
      onComplete: () => innerExplosion.destroy()
    });

    // Damage nearby towers (check if any towers are in range)
    this.scene.towers.forEach(tower => {
      const dist = Phaser.Math.Distance.Between(x, y, tower.x, tower.y);
      if (dist <= this.explosionRadius) {
        // Visual feedback on tower - towers don't take damage but show the hit
        tower.setAlpha(0.5);
        this.scene.time.delayedCall(200, () => {
          if (tower.active) {
            tower.setAlpha(1);
          }
        });
      }
    });

    // Particles
    for (let i = 0; i < 15; i++) {
      const angle = (i / 15) * Math.PI * 2;
      const distance = Phaser.Math.Between(20, this.explosionRadius);
      const targetX = x + Math.cos(angle) * distance;
      const targetY = y + Math.sin(angle) * distance;

      const particle = this.scene.add.circle(
        x, y,
        Phaser.Math.Between(4, 8),
        Math.random() > 0.5 ? COLORS.FIRE_ORANGE : COLORS.FIRE_YELLOW,
        1
      );
      particle.setDepth(1003);

      this.scene.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: 0,
        duration: 400,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });
    }

    // Screen shake
    this.scene.cameras.main.shake(200, 0.01);

    // Cleanup
    this.cleanup();
  }

  protected moveAlongPath(delta: number): void {
    super.moveAlongPath(delta);

    // Pulsing glow effect
    const pulse = 0.8 + Math.sin(this.scene.time.now / 200) * 0.2;
    this.sprite.setAlpha(pulse);
  }
}
