import Phaser from 'phaser';
import { COLORS } from '../constants/colors';
import { GAME_CONFIG } from '../constants/game-config';

/**
 * Boss 实体
 * 更大尺寸、更高 HP、特殊攻击模式
 */
export default class Boss extends Phaser.Physics.Arcade.Sprite {
  private health: number = GAME_CONFIG.boss.baseHealth;
  private maxHealth: number = GAME_CONFIG.boss.baseHealth;
  private isBossActive: boolean = false;
  private goldReward: number = 10 * GAME_CONFIG.boss.goldRewardMultiplier; // 普通敌机 10 金币 × 8
  private scoreReward: number = 500;
  private attackTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, -200, 'boss');
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    this.setSize(this.width * 0.8, this.height * 0.8);
    this.setImmovable(true); // Boss 不可被推动
  }

  /**
   * 激活 Boss
   */
  activate(level: number = 1): void {
    this.isBossActive = true;
    
    // 计算生命值（基础 + 关卡加成）
    this.maxHealth = GAME_CONFIG.boss.baseHealth + (level - 1) * GAME_CONFIG.boss.healthIncreasePerLevel;
    this.health = this.maxHealth;
    
    // 从屏幕上方中央进入
    this.setPosition(this.scene.scale.width / 2, -200);
    this.setActive(true);
    this.setVisible(true);
    
    // 移动到目标位置（屏幕上方 1/4 处）
    this.scene.tweens.add({
      targets: this,
      y: this.scene.scale.height * 0.25,
      duration: 1000,
      ease: 'Power2',
    });
    
    // 开始攻击循环
    this.startAttackCycle();
  }

  /**
   * 开始攻击循环
   */
  private startAttackCycle(): void {
    if (this.attackTimer) {
      this.attackTimer.remove();
    }
    
    // 每 2 秒攻击一次
    this.attackTimer = this.scene.time.addEvent({
      delay: 2000,
      callback: () => {
        if (this.isBossActive) {
          this.attack();
        }
      },
      loop: true,
    });
  }

  /**
   * Boss 攻击（简单上下移动）
   */
  private attack(): void {
    if (!this.isBossActive) return;
    
    // 左右移动（制造威胁感）
    const targetX = Phaser.Math.Between(100, this.scene.scale.width - 100);
    
    this.scene.tweens.add({
      targets: this,
      x: targetX,
      duration: 1000,
      ease: 'Sine.easeInOut',
    });
  }

  /**
   * 受伤
   */
  takeDamage(damage: number = 1): boolean {
    if (!this.isBossActive) return false;
    
    this.health -= damage;
    
    // 受伤闪烁效果
    this.scene.tweens.add({
      targets: this,
      alpha: 0.5,
      duration: 100,
      yoyo: true,
    });
    
    if (this.health <= 0) {
      this.destroy();
      return true;
    }
    
    return false;
  }

  /**
   * 销毁 Boss
   */
  destroy(): void {
    this.isBossActive = false;
    this.setActive(false);
    this.setVisible(false);
    this.body?.stop();
    
    if (this.attackTimer) {
      this.attackTimer.remove();
      this.attackTimer = null;
    }
  }

  isActive(): boolean {
    return this.isBossActive;
  }

  getHealth(): number {
    return this.health;
  }

  getMaxHealth(): number {
    return this.maxHealth;
  }

  getGoldReward(): number {
    return this.goldReward;
  }

  getScoreReward(): number {
    return this.scoreReward;
  }

  getHealthPercentage(): number {
    return this.health / this.maxHealth;
  }

  /**
   * 创建 Boss 纹理（更大的飞机）
   */
  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('boss')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });
    
    // Boss 主体（深灰色 + 红色装饰）
    graphics.fillStyle(0x3A3F47, 1);
    graphics.fillTriangle(40, 0, 0, 80, 80, 80);
    
    // 机翼
    graphics.fillStyle(0x4A4F57, 1);
    graphics.fillRect(0, 60, 80, 10);
    
    // 红色装饰线
    graphics.fillStyle(COLORS.brandDeep, 1);
    graphics.fillRect(35, 20, 10, 40);
    
    // 引擎发光
    graphics.fillStyle(COLORS.brand, 0.8);
    graphics.fillRect(20, 75, 15, 8);
    graphics.fillRect(45, 75, 15, 8);
    
    graphics.generateTexture('boss', 80, 90);
    graphics.destroy();
  }
}
