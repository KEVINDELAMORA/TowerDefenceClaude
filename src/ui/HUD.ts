import Phaser from 'phaser';
import { GameScene } from '../scenes/GameScene';
import { COLORS, GAME_SETTINGS } from '../utils/Constants';

export class HUD {
  private scene: GameScene;
  private container: Phaser.GameObjects.Container;

  // UI Elements
  private goldText!: Phaser.GameObjects.Text;
  private healthText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private enemiesText!: Phaser.GameObjects.Text;
  private healthBar!: Phaser.GameObjects.Graphics;

  constructor(scene: GameScene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0);
    this.container.setDepth(1500);
    this.container.setScrollFactor(0);

    this.createTopBar();
  }

  private createTopBar(): void {
    // Background panel
    const panelWidth = 400;
    const panelHeight = 60;
    const panelX = 10;
    const panelY = 10;

    const panel = this.scene.add.graphics();
    panel.fillStyle(COLORS.UI_PANEL, 0.9);
    panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 10);
    panel.lineStyle(2, COLORS.UI_GOLD, 0.5);
    panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 10);
    this.container.add(panel);

    // Gold section
    const coinIcon = this.scene.add.image(panelX + 25, panelY + 20, 'ui_coin');
    coinIcon.setScale(0.9);
    this.container.add(coinIcon);

    this.goldText = this.scene.add.text(panelX + 45, panelY + 12, '300', {
      fontFamily: 'Arial Black',
      fontSize: '18px',
      color: '#ffd700'
    });
    this.container.add(this.goldText);

    // Health section
    const heartIcon = this.scene.add.image(panelX + 130, panelY + 20, 'ui_heart');
    heartIcon.setScale(0.7);
    this.container.add(heartIcon);

    // Health bar background
    const healthBarBg = this.scene.add.graphics();
    healthBarBg.fillStyle(0x333333, 1);
    healthBarBg.fillRoundedRect(panelX + 150, panelY + 12, 100, 16, 3);
    this.container.add(healthBarBg);

    // Health bar
    this.healthBar = this.scene.add.graphics();
    this.updateHealthBar(GAME_SETTINGS.BASE_HEALTH);
    this.container.add(this.healthBar);

    this.healthText = this.scene.add.text(panelX + 260, panelY + 12, '100', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff'
    });
    this.container.add(this.healthText);

    // Wave section
    const waveIcon = this.scene.add.image(panelX + 320, panelY + 20, 'ui_wave');
    waveIcon.setScale(0.7);
    this.container.add(waveIcon);

    this.waveText = this.scene.add.text(panelX + 340, panelY + 12, 'Oleada 1', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff'
    });
    this.container.add(this.waveText);

    // Enemies remaining (bottom of panel)
    this.enemiesText = this.scene.add.text(panelX + 20, panelY + 38, 'Enemigos: 0', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#aaaaaa'
    });
    this.container.add(this.enemiesText);

    // Right side panel for instructions
    this.createInstructionsPanel();
  }

  private createInstructionsPanel(): void {
    const panelX = this.scene.cameras.main.width - 200;
    const panelY = 10;
    const panelWidth = 190;
    const panelHeight = 80;

    const panel = this.scene.add.graphics();
    panel.fillStyle(COLORS.UI_PANEL, 0.7);
    panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 10);
    this.container.add(panel);

    const instructions = this.scene.add.text(panelX + 10, panelY + 10,
      'Controles:\n' +
      'Click en slot = Construir\n' +
      'ESC = Cancelar\n' +
      'ESPACIO = Siguiente oleada',
      {
        fontFamily: 'Arial',
        fontSize: '11px',
        color: '#cccccc',
        lineSpacing: 2
      }
    );
    this.container.add(instructions);
  }

  private updateHealthBar(health: number): void {
    this.healthBar.clear();

    const maxHealth = GAME_SETTINGS.BASE_HEALTH;
    const healthPercent = Math.max(0, health / maxHealth);
    const barWidth = 96 * healthPercent;

    // Color based on health
    let color = COLORS.UI_GREEN;
    if (healthPercent < 0.3) {
      color = COLORS.UI_RED;
    } else if (healthPercent < 0.6) {
      color = 0xffaa00;
    }

    this.healthBar.fillStyle(color, 1);
    this.healthBar.fillRoundedRect(12, 14, barWidth, 12, 2);
  }

  public updateGold(amount: number): void {
    this.goldText.setText(amount.toString());

    // Pulse effect when gold changes
    this.scene.tweens.add({
      targets: this.goldText,
      scale: 1.2,
      duration: 100,
      yoyo: true
    });
  }

  public updateHealth(health: number): void {
    this.healthText.setText(health.toString());
    this.updateHealthBar(health);

    // Shake effect when taking damage
    if (health < GAME_SETTINGS.BASE_HEALTH) {
      this.scene.tweens.add({
        targets: this.healthText,
        x: this.healthText.x + 3,
        duration: 50,
        yoyo: true,
        repeat: 2
      });
    }
  }

  public updateWave(wave: number): void {
    this.waveText.setText(`Oleada ${wave}`);
  }

  public updateEnemiesRemaining(count: number): void {
    this.enemiesText.setText(`Enemigos: ${count}`);
  }

  public update(): void {
    // Update gold display
    this.goldText.setText(this.scene.economyManager.getGold().toString());

    // Update wave display
    this.waveText.setText(`Oleada ${this.scene.waveManager.getCurrentWave()}`);

    // Update enemies remaining
    this.enemiesText.setText(`Enemigos: ${this.scene.waveManager.getEnemiesRemaining()}`);
  }
}
