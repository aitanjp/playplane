import Phaser from 'phaser';
import { COLORS } from '../constants/colors';
import { gameStore } from '../store/GameStore';

/**
 * 游戏结束场景
 */
export default class GameOverScene extends Phaser.Scene {
  private finalScore: number = 0;
  private finalGold: number = 0;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: { score?: number; gold?: number }) {
    this.finalScore = data.score ?? 0;
    this.finalGold = data.gold ?? gameStore.getGold();
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    // 背景（半透明黑色）
    this.add.rectangle(0, 0, width, height, 0x000000, 0.8).setOrigin(0, 0);

    // Game Over 标题
    this.add.text(
      width / 2,
      height / 2 - 120,
      'GAME OVER',
      {
        fontFamily: 'Rajdhani',
        fontSize: '64px',
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);

    // 最终得分
    this.add.text(
      width / 2,
      height / 2 - 20,
      `FINAL SCORE: ${this.finalScore.toLocaleString()}`,
      {
        fontFamily: 'Rajdhani',
        fontSize: '36px',
        color: `#${COLORS.textPrimary.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);

    // 总金币
    this.add.text(
      width / 2,
      height / 2 + 40,
      `TOTAL GOLD: ${this.finalGold}`,
      {
        fontFamily: 'Exo 2',
        fontSize: '32px',
        color: `#${COLORS.brand.toString(16).toUpperCase()}`,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 0.5);

    // 重新开始按钮
    const restartBtn = this.add.text(
      width / 2,
      height / 2 + 140,
      'RESTART MISSION',
      {
        fontFamily: 'Exo 2',
        fontSize: '24px',
        color: `#${COLORS.textPrimary.toString(16).toUpperCase()}`,
        backgroundColor: `#${COLORS.brand.toString(16).toUpperCase()}`,
        padding: { x: 40, y: 20 },
      }
    )
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => {
        restartBtn.setStyle({ backgroundColor: `#${COLORS.brandDeep.toString(16).toUpperCase()}` });
      })
      .on('pointerout', () => {
        restartBtn.setStyle({ backgroundColor: `#${COLORS.brand.toString(16).toUpperCase()}` });
      })
      .on('pointerdown', () => {
        this.restartGame();
      });
  }

  /**
   * 重新开始游戏
   */
  private restartGame(): void {
    // 重置游戏状态
    gameStore.reset();

    // 重新开始游戏场景
    this.scene.start('GameScene');
  }
}
