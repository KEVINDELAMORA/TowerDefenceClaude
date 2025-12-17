import Phaser from 'phaser';
import { GameScene } from '../../scenes/GameScene';
import { COLORS } from '../../utils/Constants';

export class BaseEnemy extends Phaser.GameObjects.Container {
  declare scene: GameScene;
  protected sprite!: Phaser.GameObjects.Image;
  protected healthBar!: Phaser.GameObjects.Graphics;
  protected healthBarBg!: Phaser.GameObjects.Graphics;

  // Stats
  protected maxHealth: number = 100;
  protected health: number = 100;
  protected speed: number = 50;
  protected damage: number = 10;
  protected reward: number = 10;

  // Path following
  protected pathIndex: number = 0;
  protected path: { x: number; y: number }[] = [];
  protected currentPathPoint: number = 0;
  protected pathProgress: number = 0;

  // Status effects
  protected slowAmount: number = 0;
  protected slowDuration: number = 0;
  protected burnDamage: number = 0;
  protected burnDuration: number = 0;
  protected lastBurnTick: number = 0;

  // State
  protected isDead: boolean = false;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    textureKey: string,
    pathIndex: number
  ) {
    super(scene, x, y);

    this.pathIndex = pathIndex;
    this.path = scene.getPathScreenPositions(pathIndex);

    // Create sprite
    this.sprite = scene.add.image(0, 0, textureKey);
    this.add(this.sprite);

    // Create health bar background
    this.healthBarBg = scene.add.graphics();
    this.healthBarBg.fillStyle(0x000000, 0.5);
    this.healthBarBg.fillRect(-20, -30, 40, 6);
    this.add(this.healthBarBg);

    // Create health bar
    this.healthBar = scene.add.graphics();
    this.updateHealthBar();
    this.add(this.healthBar);

    // Set initial depth
    this.setDepth(100);

    // Add to scene
    scene.add.existing(this);
    scene.addEnemy(this);
  }

  protected updateHealthBar(): void {
    this.healthBar.clear();
    const healthPercent = this.health / this.maxHealth;
    const barWidth = 36 * healthPercent;

    // Color based on health
    let color = COLORS.UI_GREEN;
    if (healthPercent < 0.3) {
      color = COLORS.UI_RED;
    } else if (healthPercent < 0.6) {
      color = 0xffaa00;
    }

    this.healthBar.fillStyle(color, 1);
    this.healthBar.fillRect(-18, -28, barWidth, 4);
  }

  public takeDamage(amount: number): void {
    if (this.isDead) return;

    this.health -= amount;
    this.updateHealthBar();

    // Flash white briefly
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(50, () => {
      if (this.active && !this.isDead) {
        this.sprite.clearTint();
      }
    });

    // Show damage number
    this.showDamageNumber(amount);

    if (this.health <= 0) {
      this.die();
    }
  }

  protected showDamageNumber(amount: number): void {
    const text = this.scene.add.text(this.x, this.y - 30, `-${amount}`, {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 2
    });
    text.setOrigin(0.5);
    text.setDepth(1005);

    this.scene.tweens.add({
      targets: text,
      y: this.y - 50,
      alpha: 0,
      duration: 500,
      onComplete: () => text.destroy()
    });
  }

  public applySlow(percent: number, duration: number): void {
    // Take the stronger slow if already slowed
    if (percent > this.slowAmount || duration > this.slowDuration) {
      this.slowAmount = Math.max(this.slowAmount, percent);
      this.slowDuration = Math.max(this.slowDuration, duration);

      // Visual effect
      this.sprite.setTint(COLORS.ELECTRIC_BLUE);
    }
  }

  public applyBurn(damagePerTick: number, duration: number): void {
    this.burnDamage = damagePerTick;
    this.burnDuration = duration;

    // Visual effect
    this.sprite.setTint(COLORS.FIRE_ORANGE);
  }

  protected die(): void {
    if (this.isDead) return;
    this.isDead = true;

    // Give reward
    this.scene.economyManager.earn(this.reward);

    // Death animation
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      scale: 0.5,
      rotation: Phaser.Math.FloatBetween(-0.5, 0.5),
      duration: 300,
      onComplete: () => {
        this.cleanup();
      }
    });

    // Death particles
    this.createDeathParticles();
  }

  protected createDeathParticles(): void {
    for (let i = 0; i < 8; i++) {
      const particle = this.scene.add.circle(
        this.x + Phaser.Math.Between(-10, 10),
        this.y + Phaser.Math.Between(-10, 10),
        Phaser.Math.Between(3, 6),
        COLORS.ZOMBIE_SKIN,
        1
      );
      particle.setDepth(1000);

      this.scene.tweens.add({
        targets: particle,
        x: particle.x + Phaser.Math.Between(-30, 30),
        y: particle.y + Phaser.Math.Between(-30, 30),
        alpha: 0,
        scale: 0,
        duration: 400,
        delay: i * 20,
        onComplete: () => particle.destroy()
      });
    }
  }

  protected cleanup(): void {
    this.scene.removeEnemy(this);
    this.destroy();
  }

  public reachBase(): void {
    if (this.isDead) return;
    this.isDead = true;

    // Damage the base
    this.scene.damageBase(this.damage);

    // Disappear animation
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 0.3,
      duration: 200,
      onComplete: () => {
        this.cleanup();
      }
    });
  }

  public getHealth(): number {
    return this.health;
  }

  public getMaxHealth(): number {
    return this.maxHealth;
  }

  public getPathProgress(): number {
    return this.pathProgress;
  }

  public getSpeed(): number {
    const slowMultiplier = 1 - this.slowAmount;
    return this.speed * slowMultiplier;
  }

  public setTint(color: number): void {
    this.sprite.setTint(color);
  }

  public clearTint(): void {
    this.sprite.clearTint();
  }

  public update(time: number, delta: number): void {
    if (this.isDead || this.path.length === 0) return;

    // Handle status effects
    this.updateStatusEffects(time, delta);

    // Move along path
    this.moveAlongPath(delta);

    // Update depth for proper layering
    this.setDepth(Math.floor(this.y));
  }

  protected updateStatusEffects(time: number, delta: number): void {
    // Update slow
    if (this.slowDuration > 0) {
      this.slowDuration -= delta;
      if (this.slowDuration <= 0) {
        this.slowAmount = 0;
        if (!this.burnDuration) {
          this.sprite.clearTint();
        }
      }
    }

    // Update burn
    if (this.burnDuration > 0) {
      this.burnDuration -= delta;

      // Tick burn damage every 500ms
      if (time - this.lastBurnTick >= 500) {
        this.takeDamage(this.burnDamage);
        this.lastBurnTick = time;

        // Fire particle
        const fire = this.scene.add.circle(
          this.x + Phaser.Math.Between(-5, 5),
          this.y - 10,
          4,
          COLORS.FIRE_ORANGE,
          0.8
        );
        fire.setDepth(1000);
        this.scene.tweens.add({
          targets: fire,
          y: this.y - 30,
          alpha: 0,
          duration: 300,
          onComplete: () => fire.destroy()
        });
      }

      if (this.burnDuration <= 0) {
        this.burnDamage = 0;
        if (!this.slowDuration) {
          this.sprite.clearTint();
        }
      }
    }
  }

  protected moveAlongPath(delta: number): void {
    if (this.currentPathPoint >= this.path.length) {
      this.reachBase();
      return;
    }

    const target = this.path[this.currentPathPoint];
    const speed = this.getSpeed();
    const moveDistance = (speed * delta) / 1000;

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= moveDistance) {
      // Reached current point, move to next
      this.x = target.x;
      this.y = target.y;
      this.currentPathPoint++;
      this.pathProgress = this.currentPathPoint / this.path.length;
    } else {
      // Move towards target
      const ratio = moveDistance / distance;
      this.x += dx * ratio;
      this.y += dy * ratio;

      // Update path progress
      const progressInSegment = 1 - (distance / (distance + moveDistance));
      this.pathProgress = (this.currentPathPoint + progressInSegment) / this.path.length;
    }

    // Flip sprite based on movement direction
    if (dx < 0) {
      this.sprite.setFlipX(true);
    } else if (dx > 0) {
      this.sprite.setFlipX(false);
    }

    // Bobbing animation
    this.sprite.y = Math.sin(this.scene.time.now / 150) * 2;
  }
}
