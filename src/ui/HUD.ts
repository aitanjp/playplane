import Phaser from 'phaser';
import { COLORS } from '../constants/colors';
import { gameStore } from '../store/GameStore';

/**
 * HUD（Heads-Up Display）组件
 * 显示分数、金币、生命值
 */
export default class HUD {
  private scene: Phaser.Scene;
  private scoreText!: Phaser.GameObjects.Text;
  private goldText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  
  private currentScore: number = 0;
  private currentGold: number = 0;
  private currentLives: number = 3;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.createUI();
  }

  /**
   * 创建 UI 元素
   */
  private createUI(): void {
    const width = this.scene.scale.width;
    const padding = 20;
    const fontSize = 28;

    // 分数（顶部中央）
    this.scoreText = this.scene.add.text(
      width / 2,
      padding,
      `SCORE: 0`,
      {
        fontFamily: 'Rajdhani',
        fontSize: `${fontSize}px`,
        color: `#${COLORS.textPrimary.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0);

    // 金币计数器（右上角）
    this.goldText = this.scene.add.text(
      width - padding,
      padding,
      `💰 0`,
      {
        fontFamily: 'Exo 2',
        fontSize: `${fontSize}px`,
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(1, 0);

    // 生命值指示器（左上角）
    this.livesText = this.scene.add.text(
      padding,
      padding,
      this.getLivesString(),
      {
        fontFamily: 'Rajdhani',
        fontSize: `${fontSize}px`,
        color: `#${COLORS.textPrimary.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0, 0);
  }

  /**
   * 更新分数
   */
  updateScore(score: number): void {
    this.currentScore = score;
    this.scoreText.setText(`SCORE: ${score.toLocaleString()}`);
  }

  /**
   * 更新金币
   */
  updateGold(gold: number): void {
    this.currentGold = gold;
    this.goldText.setText(`💰 ${gold.toLocaleString()}`);
  }

  /**
   * 更新生命值
   */
  updateLives(lives: number): void {
    this.currentLives = lives;
    this.livesText.setText(this.getLivesString());
  }

  /**
   * 增加分数
   */
  addScore(amount: number): void {
    this.updateScore(this.currentScore + amount);
  }

  /**
   * 增加金币
   */
  addGold(amount: number): void {
    this.updateGold(this.currentGold + amount);
  }

  /**
   * 减少生命
   */
  loseLife(): void {
    if (this.currentLives > 0) {
      this.updateLives(this.currentLives - 1);
    }
  }

  /**
   * 获取生命值的字符串表示（飞机剪影）
   */
  private getLivesString(): string {
    return '✈️'.repeat(this.currentLives);
  }

  /**
   * 同步 GameStore 数据
   */
  syncFromStore(): void {
    this.updateGold(gameStore.getGold());
  }

  /**
   * 销毁 UI
   */
  destroy(): void {
    this.scoreText.destroy();
    this.goldText.destroy();
    this.livesText.destroy();
  }
}
