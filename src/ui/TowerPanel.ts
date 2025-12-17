import Phaser from 'phaser';
import { GameScene } from '../scenes/GameScene';
import { COLORS, TOWER_STATS } from '../utils/Constants';

interface TowerButton {
  container: Phaser.GameObjects.Container;
  background: Phaser.GameObjects.Graphics;
  type: string;
  cost: number;
}

export class TowerPanel {
  private scene: GameScene;
  private container: Phaser.GameObjects.Container;
  private buttons: TowerButton[] = [];
  private selectedButton: TowerButton | null = null;

  private readonly towers = [
    { type: 'machinegun', name: 'Ametralladora', texture: 'tower_machinegun_1', stats: TOWER_STATS.MACHINE_GUN },
    { type: 'cannon', name: 'Cañón', texture: 'tower_cannon_1', stats: TOWER_STATS.CANNON },
    { type: 'flame', name: 'Lanzallamas', texture: 'tower_flame_1', stats: TOWER_STATS.FLAMETHROWER },
    { type: 'tesla', name: 'Tesla', texture: 'tower_tesla_1', stats: TOWER_STATS.TESLA },
    { type: 'sniper', name: 'Francotirador', texture: 'tower_sniper_1', stats: TOWER_STATS.SNIPER },
  ];

  constructor(scene: GameScene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0);
    this.container.setDepth(1500);
    this.container.setScrollFactor(0);

    this.createPanel();
  }

  private createPanel(): void {
    const panelWidth = 500;
    const panelHeight = 90;
    const panelX = (this.scene.cameras.main.width - panelWidth) / 2;
    const panelY = this.scene.cameras.main.height - panelHeight - 10;

    // Main panel background
    const panel = this.scene.add.graphics();
    panel.fillStyle(COLORS.UI_PANEL, 0.9);
    panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
    panel.lineStyle(2, COLORS.UI_GOLD, 0.5);
    panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
    this.container.add(panel);

    // Title
    const title = this.scene.add.text(panelX + panelWidth / 2, panelY + 8, 'TORRETAS', {
      fontFamily: 'Arial Black',
      fontSize: '12px',
      color: '#ffffff'
    });
    title.setOrigin(0.5, 0);
    this.container.add(title);

    // Create tower buttons
    const buttonSize = 65;
    const buttonSpacing = 10;
    const startX = panelX + 30;
    const buttonY = panelY + 28;

    this.towers.forEach((tower, index) => {
      const buttonX = startX + index * (buttonSize + buttonSpacing);
      this.createTowerButton(buttonX, buttonY, tower.type, tower.name, tower.texture, tower.stats.levels[0].cost);
    });
  }

  private createTowerButton(
    x: number,
    y: number,
    type: string,
    name: string,
    texture: string,
    cost: number
  ): void {
    const buttonContainer = this.scene.add.container(x, y);
    this.container.add(buttonContainer);

    // Button background
    const bg = this.scene.add.graphics();
    bg.fillStyle(COLORS.UI_PANEL_LIGHT, 1);
    bg.fillRoundedRect(0, 0, 65, 55, 8);
    bg.lineStyle(2, 0x555555, 1);
    bg.strokeRoundedRect(0, 0, 65, 55, 8);
    buttonContainer.add(bg);

    // Tower icon
    const icon = this.scene.add.image(32.5, 22, texture);
    icon.setScale(0.7);
    buttonContainer.add(icon);

    // Cost text
    const costText = this.scene.add.text(32.5, 48, cost.toString(), {
      fontFamily: 'Arial',
      fontSize: '11px',
      color: '#ffd700'
    });
    costText.setOrigin(0.5);
    buttonContainer.add(costText);

    // Small coin icon
    const coinIcon = this.scene.add.image(costText.x - costText.width / 2 - 8, 48, 'ui_coin');
    coinIcon.setScale(0.4);
    buttonContainer.add(coinIcon);

    // Make interactive
    const hitArea = this.scene.add.rectangle(32.5, 27.5, 65, 55);
    hitArea.setInteractive({ useHandCursor: true });
    buttonContainer.add(hitArea);

    const button: TowerButton = {
      container: buttonContainer,
      background: bg,
      type: type,
      cost: cost
    };

    this.buttons.push(button);

    // Hover effects
    hitArea.on('pointerover', () => {
      if (this.selectedButton !== button) {
        bg.clear();
        bg.fillStyle(0x4a4a6a, 1);
        bg.fillRoundedRect(0, 0, 65, 55, 8);
        bg.lineStyle(2, COLORS.UI_GOLD, 0.8);
        bg.strokeRoundedRect(0, 0, 65, 55, 8);
      }
      this.showTooltip(x, y, name, type);
    });

    hitArea.on('pointerout', () => {
      if (this.selectedButton !== button) {
        bg.clear();
        bg.fillStyle(COLORS.UI_PANEL_LIGHT, 1);
        bg.fillRoundedRect(0, 0, 65, 55, 8);
        bg.lineStyle(2, 0x555555, 1);
        bg.strokeRoundedRect(0, 0, 65, 55, 8);
      }
      this.hideTooltip();
    });

    hitArea.on('pointerdown', () => {
      this.selectTower(button);
    });
  }

  private selectTower(button: TowerButton): void {
    // Check if can afford
    if (!this.scene.economyManager.canAfford(button.cost)) {
      this.scene.economyManager.showNotEnoughGold();
      return;
    }

    // Deselect previous
    if (this.selectedButton) {
      this.selectedButton.background.clear();
      this.selectedButton.background.fillStyle(COLORS.UI_PANEL_LIGHT, 1);
      this.selectedButton.background.fillRoundedRect(0, 0, 65, 55, 8);
      this.selectedButton.background.lineStyle(2, 0x555555, 1);
      this.selectedButton.background.strokeRoundedRect(0, 0, 65, 55, 8);
    }

    // Select new
    if (this.selectedButton === button) {
      // Deselect if clicking same button
      this.selectedButton = null;
      this.scene.selectTowerType('');
    } else {
      this.selectedButton = button;
      button.background.clear();
      button.background.fillStyle(0x446644, 1);
      button.background.fillRoundedRect(0, 0, 65, 55, 8);
      button.background.lineStyle(2, COLORS.UI_GREEN, 1);
      button.background.strokeRoundedRect(0, 0, 65, 55, 8);

      this.scene.selectTowerType(button.type);
    }
  }

  public deselectAll(): void {
    if (this.selectedButton) {
      this.selectedButton.background.clear();
      this.selectedButton.background.fillStyle(COLORS.UI_PANEL_LIGHT, 1);
      this.selectedButton.background.fillRoundedRect(0, 0, 65, 55, 8);
      this.selectedButton.background.lineStyle(2, 0x555555, 1);
      this.selectedButton.background.strokeRoundedRect(0, 0, 65, 55, 8);
      this.selectedButton = null;
    }
  }

  private tooltipContainer: Phaser.GameObjects.Container | null = null;

  private showTooltip(x: number, y: number, name: string, type: string): void {
    this.hideTooltip();

    const stats = this.getTowerStats(type);
    if (!stats) return;

    this.tooltipContainer = this.scene.add.container(x, y - 80);
    this.tooltipContainer.setDepth(2000);

    const bg = this.scene.add.graphics();
    bg.fillStyle(0x1a1a1a, 0.95);
    bg.fillRoundedRect(0, 0, 140, 70, 8);
    bg.lineStyle(1, COLORS.UI_GOLD, 0.5);
    bg.strokeRoundedRect(0, 0, 140, 70, 8);
    this.tooltipContainer.add(bg);

    const nameText = this.scene.add.text(70, 8, name, {
      fontFamily: 'Arial Black',
      fontSize: '12px',
      color: '#ffffff'
    });
    nameText.setOrigin(0.5, 0);
    this.tooltipContainer.add(nameText);

    const statsText = this.scene.add.text(10, 28,
      `Daño: ${stats.damage}\n` +
      `Alcance: ${stats.range}\n` +
      `Cadencia: ${stats.fireRate}ms`,
      {
        fontFamily: 'Arial',
        fontSize: '10px',
        color: '#cccccc',
        lineSpacing: 1
      }
    );
    this.tooltipContainer.add(statsText);

    this.container.add(this.tooltipContainer);
  }

  private hideTooltip(): void {
    if (this.tooltipContainer) {
      this.tooltipContainer.destroy();
      this.tooltipContainer = null;
    }
  }

  private getTowerStats(type: string): { damage: number; range: number; fireRate: number } | null {
    switch (type) {
      case 'machinegun': return TOWER_STATS.MACHINE_GUN.levels[0];
      case 'cannon': return TOWER_STATS.CANNON.levels[0];
      case 'flame': return TOWER_STATS.FLAMETHROWER.levels[0];
      case 'tesla': return TOWER_STATS.TESLA.levels[0];
      case 'sniper': return TOWER_STATS.SNIPER.levels[0];
      default: return null;
    }
  }
}
