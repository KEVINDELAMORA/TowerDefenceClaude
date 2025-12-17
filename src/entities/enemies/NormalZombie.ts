import { BaseEnemy } from './BaseEnemy';
import { GameScene } from '../../scenes/GameScene';
import { ENEMY_STATS } from '../../utils/Constants';

export class NormalZombie extends BaseEnemy {
  constructor(scene: GameScene, x: number, y: number, pathIndex: number, waveMultiplier: number = 1) {
    super(scene, x, y, 'zombie_normal', pathIndex);

    const stats = ENEMY_STATS.NORMAL;
    this.maxHealth = Math.floor(stats.health * waveMultiplier);
    this.health = this.maxHealth;
    this.speed = stats.speed;
    this.damage = stats.damage;
    this.reward = stats.reward;

    this.updateHealthBar();
  }
}
