import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../utils/Constants';

export class GameOverScene extends Phaser.Scene {
  private finalWave: number = 0;
  private finalScore: number = 0;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: { wave: number; score: number }): void {
    this.finalWave = data.wave || 0;
    this.finalScore = data.score || 0;
  }

  create(): void {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;

    // Dark overlay
    this.add.rectangle(centerX, centerY, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7);

    // Game Over title
    const title = this.add.text(centerX, centerY - 150, 'GAME OVER', {
      fontFamily: 'Arial Black',
      fontSize: '64px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Animate title
    this.tweens.add({
      targets: title,
      scale: { from: 0, to: 1 },
      duration: 500,
      ease: 'Back.easeOut'
    });

    // Stats panel
    const panelWidth = 400;
    const panelHeight = 200;
    const panel = this.add.graphics();
    panel.fillStyle(COLORS.UI_PANEL, 0.9);
    panel.fillRoundedRect(centerX - panelWidth / 2, centerY - 50, panelWidth, panelHeight, 15);
    panel.lineStyle(3, COLORS.UI_GOLD, 1);
    panel.strokeRoundedRect(centerX - panelWidth / 2, centerY - 50, panelWidth, panelHeight, 15);

    // Wave reached
    this.add.text(centerX, centerY, `Oleada alcanzada: ${this.finalWave}`, {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Score
    this.add.text(centerX, centerY + 50, `Oro total ganado: ${this.finalScore}`, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffd700'
    }).setOrigin(0.5);

    // Restart button
    const buttonWidth = 200;
    const buttonHeight = 50;
    const buttonY = centerY + 130;

    const button = this.add.graphics();
    button.fillStyle(COLORS.UI_GREEN, 1);
    button.fillRoundedRect(centerX - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 10);

    this.add.text(centerX, buttonY, 'REINICIAR', {
      fontFamily: 'Arial Black',
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Make button interactive
    const buttonZone = this.add.zone(centerX, buttonY, buttonWidth, buttonHeight)
      .setInteractive({ useHandCursor: true });

    buttonZone.on('pointerover', () => {
      button.clear();
      button.fillStyle(0x66ff66, 1);
      button.fillRoundedRect(centerX - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 10);
    });

    buttonZone.on('pointerout', () => {
      button.clear();
      button.fillStyle(COLORS.UI_GREEN, 1);
      button.fillRoundedRect(centerX - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 10);
    });

    buttonZone.on('pointerdown', () => {
      this.scene.start('GameScene');
    });

    // Also restart on space/enter
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.scene.start('GameScene');
    });

    this.input.keyboard?.on('keydown-ENTER', () => {
      this.scene.start('GameScene');
    });
  }
}
