import Phaser from 'phaser';
import { COLORS } from '../constants/colors';
import { gameStore } from '../store/GameStore';
import ShopPanel from '../ui/ShopPanel';

/**
 * 结算界面与道具商店场景
 */
export default class ShopScene extends Phaser.Scene {
  private shopPanel!: ShopPanel;
  private levelScore: number = 0;
  private levelGold: number = 0;

  constructor() {
    super({ key: 'ShopScene' });
  }

  init(data: { levelScore?: number; levelGold?: number }) {
    this.levelScore = data.levelScore ?? 0;
    this.levelGold = data.levelGold ?? 0;
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    // 背景
    this.add.rectangle(0, 0, width, height, COLORS.bg).setOrigin(0, 0);

    // 标题
    this.add.text(
      width / 2,
      60,
      'MISSION COMPLETE',
      {
        fontFamily: 'Rajdhani',
        fontSize: '48px',
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);

    // 创建商店面板
    this.shopPanel = new ShopPanel(this, {
      levelScore: this.levelScore,
      levelGold: this.levelGold,
      totalGold: gameStore.getGold(),
    });

    // 显示商店面板
    this.shopPanel.show();

    // 下一关按钮
    const nextLevelBtn = this.add.text(
      width / 2,
      height - 80,
      'NEXT MISSION →',
      {
        fontFamily: 'Exo 2',
        fontSize: '24px',
        color: `#${COLORS.textPrimary.toString(16).toUpperCase()}`,
        backgroundColor: `#${COLORS.surface.toString(16).toUpperCase()}`,
        padding: { x: 30, y: 15 },
      }
    )
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => {
        nextLevelBtn.setStyle({ backgroundColor: `#${COLORS.border.toString(16).toUpperCase()}` });
      })
      .on('pointerout', () => {
        nextLevelBtn.setStyle({ backgroundColor: `#${COLORS.surface.toString(16).toUpperCase()}` });
      })
      .on('pointerdown', () => {
        this.startNextLevel();
      });
  }

  /**
   * 开始下一关
   */
  private startNextLevel(): void {
    // 返回游戏场景
    this.scene.start('GameScene');
  }
}
