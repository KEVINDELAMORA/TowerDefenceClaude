import { BaseEnemy } from './BaseEnemy';
import { GameScene } from '../../scenes/GameScene';
import { ENEMY_STATS } from '../../utils/Constants';

export class TankZombie extends BaseEnemy {
  constructor(scene: GameScene, x: number, y: number, pathIndex: number, waveMultiplier: number = 1) {
    super(scene, x, y, 'zombie_tank', pathIndex);

    const stats = ENEMY_STATS.TANK;
    this.maxHealth = Math.floor(stats.health * waveMultiplier);
    this.health = this.maxHealth;
    this.speed = stats.speed;
    this.damage = stats.damage;
    this.reward = stats.reward;

    // Tanks are bigger
    this.sprite.setScale(1.2);

    this.updateHealthBar();
  }

  protected moveAlongPath(delta: number): void {
    super.moveAlongPath(delta);

    // Heavy footstep effect - slower bob
    this.sprite.y = Math.sin(this.scene.time.now / 300) * 1.5;
  }

  // Tanks take reduced damage from rapid fire weapons
  public takeDamage(amount: number): void {
    // 20% damage reduction as armor
    const reducedDamage = Math.floor(amount * 0.8);
    super.takeDamage(Math.max(1, reducedDamage));
  }
}
