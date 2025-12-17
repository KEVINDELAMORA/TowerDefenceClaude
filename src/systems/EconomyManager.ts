import Phaser from 'phaser';
import { GameScene } from '../scenes/GameScene';
import { GAME_SETTINGS } from '../utils/Constants';

export class EconomyManager {
  private scene: GameScene;
  private gold: number;
  private totalEarned: number = 0;

  constructor(scene: GameScene) {
    this.scene = scene;
    this.gold = GAME_SETTINGS.STARTING_GOLD;
    this.totalEarned = 0;
  }

  public getGold(): number {
    return this.gold;
  }

  public getTotalEarned(): number {
    return this.totalEarned;
  }

  public canAfford(amount: number): boolean {
    return this.gold >= amount;
  }

  public spend(amount: number): boolean {
    if (!this.canAfford(amount)) {
      return false;
    }

    this.gold -= amount;
    return true;
  }

  public earn(amount: number): void {
    this.gold += amount;
    this.totalEarned += amount;

    // Show floating gold text at a random position near top
    this.showGoldEarned(amount);
  }

  private showGoldEarned(amount: number): void {
    const x = this.scene.cameras.main.centerX + Phaser.Math.Between(-100, 100);
    const y = 80;

    const text = this.scene.add.text(x, y, `+${amount}`, {
      fontFamily: 'Arial Black',
      fontSize: '20px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 3
    });
    text.setOrigin(0.5);
    text.setDepth(2001);
    text.setScrollFactor(0);

    // Coin icon
    const coin = this.scene.add.image(x - text.width / 2 - 15, y, 'ui_coin');
    coin.setDepth(2001);
    coin.setScrollFactor(0);
    coin.setScale(0.8);

    this.scene.tweens.add({
      targets: [text, coin],
      y: y - 30,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => {
        text.destroy();
        coin.destroy();
      }
    });
  }

  public showNotEnoughGold(): void {
    const text = this.scene.add.text(
      this.scene.cameras.main.centerX,
      this.scene.cameras.main.centerY,
      'Oro insuficiente!',
      {
        fontFamily: 'Arial Black',
        fontSize: '24px',
        color: '#ff4444',
        stroke: '#000000',
        strokeThickness: 4
      }
    );
    text.setOrigin(0.5);
    text.setDepth(2001);
    text.setScrollFactor(0);

    this.scene.tweens.add({
      targets: text,
      alpha: 0,
      y: text.y - 30,
      duration: 1000,
      onComplete: () => text.destroy()
    });
  }
}
