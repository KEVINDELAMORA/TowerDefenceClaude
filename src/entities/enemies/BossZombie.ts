import { BaseEnemy } from './BaseEnemy';
import { GameScene } from '../../scenes/GameScene';
import { ENEMY_STATS, COLORS } from '../../utils/Constants';
import { NormalZombie } from './NormalZombie';

export class BossZombie extends BaseEnemy {
  private lastSummonTime: number = 0;
  private summonCooldown: number = 5000;
  private auraGraphics: Phaser.GameObjects.Graphics;

  constructor(scene: GameScene, x: number, y: number, pathIndex: number, waveMultiplier: number = 1) {
    super(scene, x, y, 'zombie_boss', pathIndex);

    const stats = ENEMY_STATS.BOSS;
    this.maxHealth = Math.floor(stats.health * waveMultiplier);
    this.health = this.maxHealth;
    this.speed = stats.speed;
    this.damage = stats.damage;
    this.reward = stats.reward;

    // Boss is much bigger
    this.sprite.setScale(1.5);

    // Create menacing aura
    this.auraGraphics = scene.add.graphics();
    this.add(this.auraGraphics);
    this.sendToBack(this.auraGraphics);

    // Bigger health bar for boss
    this.healthBarBg.clear();
    this.healthBarBg.fillStyle(0x000000, 0.7);
    this.healthBarBg.fillRect(-40, -50, 80, 10);

    this.updateHealthBar();
  }

  protected updateHealthBar(): void {
    this.healthBar.clear();
    const healthPercent = this.health / this.maxHealth;
    const barWidth = 76 * healthPercent;

    // Boss health bar is always red with gradient feel
    this.healthBar.fillStyle(0xff0000, 1);
    this.healthBar.fillRect(-38, -48, barWidth, 6);

    // Inner highlight
    this.healthBar.fillStyle(0xff6666, 0.5);
    this.healthBar.fillRect(-38, -48, barWidth, 2);
  }

  public update(time: number, delta: number): void {
    super.update(time, delta);

    // Update aura effect
    this.updateAura(time);

    // Summon minions periodically
    if (time - this.lastSummonTime >= this.summonCooldown) {
      this.summonMinions();
      this.lastSummonTime = time;
    }
  }

  private updateAura(time: number): void {
    this.auraGraphics.clear();

    // Pulsing dark aura
    const pulse = 0.3 + Math.sin(time / 300) * 0.1;
    const radius = 40 + Math.sin(time / 200) * 5;

    this.auraGraphics.fillStyle(0x4a0000, pulse);
    this.auraGraphics.fillCircle(0, 10, radius);

    // Inner glow
    this.auraGraphics.fillStyle(0xff0000, pulse * 0.5);
    this.auraGraphics.fillCircle(0, 10, radius * 0.6);
  }

  private summonMinions(): void {
    // Summon 2-3 small zombies around the boss
    const minionCount = Phaser.Math.Between(2, 3);

    // Warning effect
    const warning = this.scene.add.circle(this.x, this.y, 30, 0xff0000, 0.5);
    warning.setDepth(999);

    this.scene.tweens.add({
      targets: warning,
      scale: 2,
      alpha: 0,
      duration: 500,
      onComplete: () => {
        warning.destroy();

        // Spawn minions
        for (let i = 0; i < minionCount; i++) {
          const angle = (i / minionCount) * Math.PI * 2;
          const spawnX = this.x + Math.cos(angle) * 30;
          const spawnY = this.y + Math.sin(angle) * 30;

          // Create a mini zombie that follows the same path
          const minion = new NormalZombie(this.scene, spawnX, spawnY, this.pathIndex, 0.5);

          // Set minion to current position in path
          minion['currentPathPoint'] = this.currentPathPoint;

          // Spawn effect
          minion.setAlpha(0);
          minion.setScale(0);
          this.scene.tweens.add({
            targets: minion,
            alpha: 1,
            scale: 1,
            duration: 300
          });
        }
      }
    });

    // Boss roar animation
    this.sprite.setScale(1.7);
    this.scene.tweens.add({
      targets: this.sprite,
      scale: 1.5,
      duration: 200,
      ease: 'Bounce'
    });

    // Screen effect
    this.scene.cameras.main.shake(100, 0.005);
  }

  protected die(): void {
    if (this.isDead) return;
    this.isDead = true;

    // Give reward
    this.scene.economyManager.earn(this.reward);

    // Epic death animation
    this.epicDeathAnimation();
  }

  private epicDeathAnimation(): void {
    // Stop movement
    this.speed = 0;

    // Flash and grow
    this.scene.tweens.add({
      targets: this.sprite,
      scale: 2,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        // Final explosion
        this.createBossExplosion();
      }
    });

    // Shake while dying
    this.scene.tweens.add({
      targets: this,
      x: this.x + 5,
      duration: 50,
      yoyo: true,
      repeat: 10
    });
  }

  private createBossExplosion(): void {
    const x = this.x;
    const y = this.y;

    // Multiple explosion rings
    for (let i = 0; i < 3; i++) {
      this.scene.time.delayedCall(i * 100, () => {
        const ring = this.scene.add.circle(x, y, 20, COLORS.FIRE_ORANGE, 0.8);
        ring.setDepth(1001);

        this.scene.tweens.add({
          targets: ring,
          radius: 100 + i * 30,
          alpha: 0,
          duration: 400,
          onComplete: () => ring.destroy()
        });
      });
    }

    // Lots of particles
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2;
      const distance = Phaser.Math.Between(50, 150);
      const targetX = x + Math.cos(angle) * distance;
      const targetY = y + Math.sin(angle) * distance;

      const particle = this.scene.add.circle(
        x, y,
        Phaser.Math.Between(5, 12),
        [COLORS.FIRE_ORANGE, COLORS.FIRE_YELLOW, 0xff0000][i % 3],
        1
      );
      particle.setDepth(1002);

      this.scene.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: 0,
        duration: 600,
        delay: (i % 10) * 30,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });
    }

    // Big screen shake
    this.scene.cameras.main.shake(300, 0.02);

    // Victory text
    const text = this.scene.add.text(x, y - 50, 'BOSS DERROTADO!', {
      fontFamily: 'Arial Black',
      fontSize: '28px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 4
    });
    text.setOrigin(0.5);
    text.setDepth(1003);

    this.scene.tweens.add({
      targets: text,
      y: y - 100,
      scale: 1.5,
      alpha: 0,
      duration: 1500,
      onComplete: () => text.destroy()
    });

    // Cleanup
    this.cleanup();
  }

  protected moveAlongPath(delta: number): void {
    super.moveAlongPath(delta);

    // Slow, heavy movement
    this.sprite.y = Math.sin(this.scene.time.now / 400) * 2;
  }
}
