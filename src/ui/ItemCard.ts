import Phaser from 'phaser';
import { COLORS } from '../constants/colors';

/**
 * 道具卡片组件
 */
export default class ItemCard {
  private scene: Phaser.Scene;
  private container!: Phaser.GameObjects.Container;
  private name: string;
  private price: number;
  private icon: string;
  private owned: boolean;
  private buyButton!: Phaser.GameObjects.Text;
  private onBuyCallback: (() => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    data: { name: string; price: number; icon: string; owned: boolean }
  ) {
    this.scene = scene;
    this.name = data.name;
    this.price = data.price;
    this.icon = data.icon;
    this.owned = data.owned;
  }

  /**
   * 显示卡片
   */
  show(x: number, y: number): void {
    this.container = this.scene.add.container(x, y);

    // 卡片背景
    const cardWidth = 160;
    const cardHeight = 180;
    const background = this.scene.add.graphics();
    background.fillStyle(0x242830, 1);
    background.fillRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 6);
    background.lineStyle(2, this.owned ? COLORS.brand : COLORS.border, 1);
    background.strokeRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 6);
    this.container.add(background);

    // 道具图标
    this.scene.add.text(
      0,
      -40,
      this.icon,
      {
        fontSize: '48px',
      }
    ).setOrigin(0.5, 0.5);

    // 道具名称
    this.scene.add.text(
      0,
      10,
      this.name,
      {
        fontFamily: 'Rajdhani',
        fontSize: '20px',
        color: `#${COLORS.textPrimary.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);

    // 价格
    this.scene.add.text(
      0,
      40,
      `💰 ${this.price}`,
      {
        fontFamily: 'Exo 2',
        fontSize: '18px',
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
      }
    ).setOrigin(0.5, 0.5);

    // 购买按钮
    this.createBuyButton();

    this.container.setSize(cardWidth, cardHeight);
  }

  /**
   * 创建购买按钮
   */
  private createBuyButton(): void {
    const buttonText = this.owned ? 'OWNED' : 'BUY';
    const buttonColor = this.owned ? COLORS.textTertiary : COLORS.brand;

    this.buyButton = this.scene.add.text(
      0,
      70,
      buttonText,
      {
        fontFamily: 'Exo 2',
        fontSize: '16px',
        color: `#${buttonColor.toString(16).toUpperCase()}`,
        backgroundColor: `#${COLORS.surface.toString(16).toUpperCase()}`,
        padding: { x: 20, y: 8 },
      }
    )
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: !this.owned });

    if (!this.owned) {
      this.buyButton
        .on('pointerover', () => {
          this.buyButton.setStyle({ backgroundColor: `#${COLORS.border.toString(16).toUpperCase()}` });
        })
        .on('pointerout', () => {
          this.buyButton.setStyle({ backgroundColor: `#${COLORS.surface.toString(16).toUpperCase()}` });
        })
        .on('pointerdown', () => {
          if (this.onBuyCallback) {
            this.onBuyCallback();
          }
        });
    }

    this.container.add(this.buyButton);
  }

  /**
   * 设置购买回调
   */
  onBuy(callback: () => void): void {
    this.onBuyCallback = callback;
  }

  /**
   * 更新金币数量
   */
  updateGold(_gold: number): void {
    // 暂不需要更新（购买后刷新整个卡片）
  }

  /**
   * 获取容器
   */
  getContainer(): Phaser.GameObjects.Container {
    return this.container;
  }

  /**
   * 销毁
   */
  destroy(): void {
    if (this.container) {
      this.container.destroy();
    }
  }
}
