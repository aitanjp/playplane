import Phaser from 'phaser';
import { COLORS } from '../constants/colors';
import Boss from '../entities/Boss';

/**
 * Boss 血条 UI
 */
export default class BossHealthBar {
  private scene: Phaser.Scene;
  private container!: Phaser.GameObjects.Container;
  private background!: Phaser.GameObjects.Graphics;
  private healthBar!: Phaser.GameObjects.Graphics;
  private bossNameText!: Phaser.GameObjects.Text;
  private boss: Boss | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * 显示 Boss 血条
   */
  show(boss: Boss): void {
    this.boss = boss;
    
    const width = this.scene.scale.width;
    const barWidth = 400;
    const barHeight = 20;
    const x = (width - barWidth) / 2;
    const y = 60;

    // 创建容器
    this.container = this.scene.add.container(x, y);

    // 背景
    this.background = this.scene.add.graphics();
    this.background.fillStyle(0x1A1D23, 1);
    this.background.fillRoundedRect(0, 0, barWidth, barHeight, 4);
    this.container.add(this.background);

    // 血条
    this.healthBar = this.scene.add.graphics();
    this.updateHealthBar();
    this.container.add(this.healthBar);

    // Boss 名称
    this.bossNameText = this.scene.add.text(
      barWidth / 2,
      -20,
      'BOSS',
      {
        fontFamily: 'Rajdhani',
        fontSize: '24px',
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0);
    this.container.add(this.bossNameText);

    this.container.setDepth(100); // 确保在最上层
  }

  /**
   * 更新血条
   */
  update(): void {
    if (!this.boss || !this.boss.isActive()) return;
    
    this.updateHealthBar();
  }

  /**
   * 更新血条图形
   */
  private updateHealthBar(): void {
    if (!this.boss) return;

    const barWidth = 400;
    const barHeight = 20;
    const healthPercent = this.boss.getHealthPercentage();

    // 清除并重绘
    this.healthBar.clear();
    
    // 血条颜色（绿色 -> 黄色 -> 红色）
    let barColor: number;
    if (healthPercent > 0.6) {
      barColor = 0x4CAF50; // 绿色
    } else if (healthPercent > 0.3) {
      barColor = 0xFF9800; // 橙色
    } else {
      barColor = 0xF44336; // 红色
    }

    this.healthBar.fillStyle(barColor, 1);
    this.healthBar.fillRoundedRect(0, 0, barWidth * healthPercent, barHeight, 4);
  }

  /**
   * 隐藏血条
   */
  hide(): void {
    if (this.container) {
      this.container.destroy();
    }
    if (this.background) {
      this.background.destroy();
    }
    if (this.healthBar) {
      this.healthBar.destroy();
    }
    if (this.bossNameText) {
      this.bossNameText.destroy();
    }
    
    this.boss = null;
  }

  /**
   * 销毁
   */
  destroy(): void {
    this.hide();
  }
}
