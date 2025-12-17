import { BaseEnemy } from './BaseEnemy';
import { GameScene } from '../../scenes/GameScene';
import { ENEMY_STATS } from '../../utils/Constants';

export class RunnerZombie extends BaseEnemy {
  constructor(scene: GameScene, x: number, y: number, pathIndex: number, waveMultiplier: number = 1) {
    super(scene, x, y, 'zombie_runner', pathIndex);

    const stats = ENEMY_STATS.RUNNER;
    this.maxHealth = Math.floor(stats.health * waveMultiplier);
    this.health = this.maxHealth;
    this.speed = stats.speed;
    this.damage = stats.damage;
    this.reward = stats.reward;

    this.updateHealthBar();
  }

  protected moveAlongPath(delta: number): void {
    // Runners have a slightly different movement - more frantic
    super.moveAlongPath(delta);

    // Extra bobbing animation for running effect
    this.sprite.y = Math.sin(this.scene.time.now / 80) * 3;
    this.sprite.x = Math.sin(this.scene.time.now / 120) * 1;
  }
}
