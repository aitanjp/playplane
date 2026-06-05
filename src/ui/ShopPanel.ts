import Phaser from 'phaser';
import { COLORS } from '../constants/colors';
import { gameStore } from '../store/GameStore';
import ItemCard from './ItemCard';

/**
 * 商店面板组件
 * 显示结算信息和道具购买
 */
export default class ShopPanel {
  private scene: Phaser.Scene;
  private container!: Phaser.GameObjects.Container;
  private levelScore: number;
  private levelGold: number;
  private totalGold: number;
  private itemCards: ItemCard[] = [];
  private readonly panelHeight = 400;

  constructor(
    scene: Phaser.Scene,
    data: { levelScore: number; levelGold: number; totalGold: number }
  ) {
    this.scene = scene;
    this.levelScore = data.levelScore;
    this.levelGold = data.levelGold;
    this.totalGold = data.totalGold;
  }

  /**
   * 显示商店面板
   */
  show(): void {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;

    // 创建容器（居中）
    this.container = this.scene.add.container(width / 2, height / 2 - 40);

    // 背景面板
    const panelWidth = 600;
    const background = this.scene.add.graphics();
    background.fillStyle(0x1A1D23, 0.95);
    background.fillRoundedRect(-panelWidth / 2, -this.panelHeight / 2, panelWidth, this.panelHeight, 8);
    background.lineStyle(2, COLORS.border, 1);
    background.strokeRoundedRect(-panelWidth / 2, -this.panelHeight / 2, panelWidth, this.panelHeight, 8);
    this.container.add(background);

    // 结算信息
    this.createSettlementInfo(panelWidth);

    // 道具卡片
    this.createItemCards(panelWidth);
  }

  /**
   * 创建结算信息
   */
  private createSettlementInfo(_panelWidth: number): void {
    const y = -this.panelHeight / 2 + 60;

    // 本关得分
    this.scene.add.text(
      0,
      y,
      `SCORE: ${this.levelScore.toLocaleString()}`,
      {
        fontFamily: 'Rajdhani',
        fontSize: '32px',
        color: `#${COLORS.textPrimary.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);

    // 获得金币
    this.scene.add.text(
      0,
      y + 50,
      `GOLD EARNED: +${this.levelGold}`,
      {
        fontFamily: 'Exo 2',
        fontSize: '28px',
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);

    // 总金币
    this.scene.add.text(
      0,
      y + 100,
      `TOTAL GOLD: ${this.totalGold}`,
      {
        fontFamily: 'Exo 2',
        fontSize: '28px',
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);
  }

  /**
   * 创建道具卡片
   */
  private createItemCards(_panelWidth: number): void {
    const y = 40;
    const cardWidth = 160;
    const spacing = 20;
    const startX = -(cardWidth * 3 + spacing * 2) / 2 + cardWidth / 2;

    const items = [
      { key: 'shotgun' as const, name: 'SHOTGUN', price: 100, icon: '🔥' },
      { key: 'laser' as const, name: 'LASER', price: 150, icon: '⚡' },
      { key: 'missile' as const, name: 'MISSILE', price: 200, icon: '🚀' },
    ];

    items.forEach((item, index) => {
      const x = startX + index * (cardWidth + spacing);
      
      const card = new ItemCard(this.scene, {
        name: item.name,
        price: item.price,
        icon: item.icon,
        owned: gameStore.hasItem(item.key),
      });

      card.show(x, y);
      
      // 购买按钮点击事件
      card.onBuy(() => {
        this.handlePurchase(item.key, item.price);
      });

      this.itemCards.push(card);
      this.container.add(card.getContainer());
    });
  }

  /**
   * 处理购买
   */
  private handlePurchase(itemKey: 'shotgun' | 'laser' | 'missile', price: number): void {
    // 检查金币是否足够
    if (this.totalGold < price) {
      console.log('Not enough gold!');
      return;
    }

    // 购买道具
    const success = gameStore.purchaseItem(itemKey);
    if (success) {
      // 扣除金币
      this.totalGold = gameStore.getGold();
      
      // 更新 UI
      this.updateItemCards();
      
      console.log(`Purchased ${itemKey}!`);
    }
  }

  /**
   * 更新道具卡片状态
   */
  private updateItemCards(): void {
    this.itemCards.forEach(card => {
      card.updateGold(this.totalGold);
    });
  }

  /**
   * 销毁
   */
  destroy(): void {
    if (this.container) {
      this.container.destroy();
    }
    this.itemCards.forEach(card => card.destroy());
  }
}
