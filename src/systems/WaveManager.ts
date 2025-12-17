import { GameScene } from '../scenes/GameScene';
import { GAME_SETTINGS } from '../utils/Constants';
import { NormalZombie } from '../entities/enemies/NormalZombie';
import { RunnerZombie } from '../entities/enemies/RunnerZombie';
import { TankZombie } from '../entities/enemies/TankZombie';
import { ExploderZombie } from '../entities/enemies/ExploderZombie';
import { SpitterZombie } from '../entities/enemies/SpitterZombie';
import { BossZombie } from '../entities/enemies/BossZombie';
import { gridToScreen } from '../utils/IsometricUtils';

interface WaveConfig {
  enemies: { type: string; count: number }[];
  spawnInterval: number;
}

export class WaveManager {
  private scene: GameScene;
  private currentWave: number = 0;
  private waveActive: boolean = false;
  private enemiesRemaining: number = 0;
  private spawnQueue: { type: string; pathIndex: number }[] = [];
  private lastSpawnTime: number = 0;
  private currentSpawnInterval: number = GAME_SETTINGS.SPAWN_INTERVAL;

  // Spawn points (start of each path in grid coordinates)
  private spawnPoints = [
    { x: 0, y: 0 },       // Path 1: Top-left
    { x: 19, y: 0 },      // Path 2: Top-right
    { x: 0, y: 19 },      // Path 3: Bottom-left
    { x: 19, y: 19 },     // Path 4: Bottom-right
    { x: 10, y: 0 },      // Path 5: Top center
  ];

  constructor(scene: GameScene) {
    this.scene = scene;
  }

  public getCurrentWave(): number {
    return this.currentWave;
  }

  public isWaveActive(): boolean {
    return this.waveActive;
  }

  public getEnemiesRemaining(): number {
    return this.enemiesRemaining + this.scene.enemies.length;
  }

  public startNextWave(): void {
    this.currentWave++;
    this.waveActive = true;

    // Generate wave configuration
    const waveConfig = this.generateWaveConfig();

    // Create spawn queue
    this.spawnQueue = [];
    const pathCount = this.scene.getPathCount();

    waveConfig.enemies.forEach(enemyConfig => {
      for (let i = 0; i < enemyConfig.count; i++) {
        // Distribute enemies across paths
        const pathIndex = i % pathCount;
        this.spawnQueue.push({
          type: enemyConfig.type,
          pathIndex: pathIndex
        });
      }
    });

    // Shuffle spawn queue for variety
    this.shuffleArray(this.spawnQueue);

    this.enemiesRemaining = this.spawnQueue.length;
    this.currentSpawnInterval = waveConfig.spawnInterval;

    // Show wave announcement
    this.showWaveAnnouncement();
  }

  private generateWaveConfig(): WaveConfig {
    const wave = this.currentWave;

    const config: WaveConfig = {
      enemies: [],
      spawnInterval: Math.max(300, GAME_SETTINGS.SPAWN_INTERVAL - wave * 30)
    };

    // Base enemy count scales with wave
    const baseCount = 5 + Math.floor(wave * 1.5);

    // Always have normal zombies
    config.enemies.push({
      type: 'normal',
      count: Math.floor(baseCount * 0.6)
    });

    // Add runners starting wave 2
    if (wave >= 2) {
      config.enemies.push({
        type: 'runner',
        count: Math.floor(baseCount * 0.2)
      });
    }

    // Add tanks starting wave 3
    if (wave >= 3) {
      config.enemies.push({
        type: 'tank',
        count: Math.max(1, Math.floor(wave / 3))
      });
    }

    // Add exploders starting wave 4
    if (wave >= 4) {
      config.enemies.push({
        type: 'exploder',
        count: Math.max(1, Math.floor(wave / 4))
      });
    }

    // Add spitters starting wave 5
    if (wave >= 5) {
      config.enemies.push({
        type: 'spitter',
        count: Math.max(1, Math.floor(wave / 5))
      });
    }

    // Add boss every 5 waves
    if (wave % 5 === 0 && wave > 0) {
      config.enemies.push({
        type: 'boss',
        count: Math.floor(wave / 5)
      });
    }

    return config;
  }

  private shuffleArray<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  private showWaveAnnouncement(): void {
    const isBossWave = this.currentWave % 5 === 0;
    const text = isBossWave ? `OLEADA ${this.currentWave} - JEFE!` : `OLEADA ${this.currentWave}`;
    const color = isBossWave ? '#ff4444' : '#ffffff';

    const announcement = this.scene.add.text(
      this.scene.cameras.main.centerX,
      this.scene.cameras.main.centerY - 100,
      text,
      {
        fontFamily: 'Arial Black',
        fontSize: isBossWave ? '48px' : '36px',
        color: color,
        stroke: '#000000',
        strokeThickness: 6
      }
    );
    announcement.setOrigin(0.5);
    announcement.setDepth(2000);
    announcement.setScrollFactor(0);

    // Animate in
    announcement.setScale(0);
    this.scene.tweens.add({
      targets: announcement,
      scale: 1,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Hold then fade out
        this.scene.time.delayedCall(1000, () => {
          this.scene.tweens.add({
            targets: announcement,
            alpha: 0,
            y: announcement.y - 50,
            duration: 500,
            onComplete: () => announcement.destroy()
          });
        });
      }
    });

    // Boss wave gets extra effects
    if (isBossWave) {
      this.scene.cameras.main.shake(200, 0.01);

      // Red flash
      const flash = this.scene.add.rectangle(
        this.scene.cameras.main.centerX,
        this.scene.cameras.main.centerY,
        this.scene.cameras.main.width,
        this.scene.cameras.main.height,
        0xff0000,
        0.3
      );
      flash.setDepth(1999);
      flash.setScrollFactor(0);

      this.scene.tweens.add({
        targets: flash,
        alpha: 0,
        duration: 500,
        onComplete: () => flash.destroy()
      });
    }
  }

  private spawnEnemy(type: string, pathIndex: number): void {
    const spawnPoint = this.spawnPoints[pathIndex];
    const screenPos = gridToScreen(spawnPoint.x, spawnPoint.y);

    // Calculate difficulty multiplier for enemy stats
    const waveMultiplier = Math.pow(GAME_SETTINGS.DIFFICULTY_SCALING, this.currentWave - 1);

    switch (type) {
      case 'normal':
        new NormalZombie(this.scene, screenPos.x, screenPos.y, pathIndex, waveMultiplier);
        break;
      case 'runner':
        new RunnerZombie(this.scene, screenPos.x, screenPos.y, pathIndex, waveMultiplier);
        break;
      case 'tank':
        new TankZombie(this.scene, screenPos.x, screenPos.y, pathIndex, waveMultiplier);
        break;
      case 'exploder':
        new ExploderZombie(this.scene, screenPos.x, screenPos.y, pathIndex, waveMultiplier);
        break;
      case 'spitter':
        new SpitterZombie(this.scene, screenPos.x, screenPos.y, pathIndex, waveMultiplier);
        break;
      case 'boss':
        new BossZombie(this.scene, screenPos.x, screenPos.y, pathIndex, waveMultiplier);
        break;
    }
  }

  public update(time: number, _delta: number): void {
    if (!this.waveActive) return;

    // Spawn enemies from queue
    if (this.spawnQueue.length > 0 && time - this.lastSpawnTime >= this.currentSpawnInterval) {
      const toSpawn = this.spawnQueue.shift()!;
      this.spawnEnemy(toSpawn.type, toSpawn.pathIndex);
      this.enemiesRemaining = this.spawnQueue.length;
      this.lastSpawnTime = time;
    }

    // Check if wave is complete
    if (this.spawnQueue.length === 0 && this.scene.enemies.length === 0) {
      this.waveComplete();
    }
  }

  private waveComplete(): void {
    this.waveActive = false;

    // Wave complete bonus
    const bonus = 20 + this.currentWave * 5;
    this.scene.economyManager.earn(bonus);

    // Show wave complete message
    const completeText = this.scene.add.text(
      this.scene.cameras.main.centerX,
      this.scene.cameras.main.centerY,
      `Oleada ${this.currentWave} completada!\n+${bonus} oro`,
      {
        fontFamily: 'Arial Black',
        fontSize: '24px',
        color: '#44ff44',
        stroke: '#000000',
        strokeThickness: 4,
        align: 'center'
      }
    );
    completeText.setOrigin(0.5);
    completeText.setDepth(2000);
    completeText.setScrollFactor(0);

    this.scene.tweens.add({
      targets: completeText,
      alpha: 0,
      y: completeText.y - 50,
      duration: 2000,
      delay: 1000,
      onComplete: () => completeText.destroy()
    });

    // Auto-start next wave after delay
    const scene = this.scene;
    const waveManager = this;
    this.scene.time.delayedCall(GAME_SETTINGS.WAVE_DELAY, () => {
      // Verify scene is still active and game is not over
      if (scene && scene.scene && scene.scene.isActive() && !scene.isGameOver) {
        waveManager.startNextWave();
      }
    });
  }
}
