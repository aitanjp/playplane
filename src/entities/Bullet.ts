import Phaser from 'phaser';
import { COLORS } from '../constants/colors';

/**
 * 子弹实体
 * 负责向上移动、边界检测、对象池回收
 */
export default class Bullet extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 80;
  private isBulletActive: boolean = true;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'bullet');
    
    // 添加到场景并启用物理
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    // 设置碰撞体
    this.setSize(this.width * 0.4, this.height * 0.8);
    
    // 初始向上移动
    this.setVelocityY(-this.speed);
  }

  /**
   * 更新子弹状态（每帧调用）
   */
  update(): void {
    if (!this.isBulletActive) return;
    
    // 检查是否超出屏幕上边界
    if (this.y < -this.displayHeight) {
      this.deactivate();
    }
  }

  /**
   * 停用子弹（返回对象池）
   */
  deactivate(): void {
    this.isBulletActive = false;
    this.setActive(false);
    this.setVisible(false);
    this.body?.stop();
    if (this.body) {
      this.body.enable = false;
    }
  }

  /**
   * 重新激活子弹（从对象池取出）
   */
  reactivate(x: number, y: number): void {
    this.isBulletActive = true;
    this.setActive(true);
    this.setVisible(true);
    if (this.body) {
      this.body.enable = true;
    }
    this.setPosition(x, y);
    this.setVelocityY(-this.speed);
  }

  /**
   * 检查是否活跃
   */
  isActive(): boolean {
    return this.isBulletActive;
  }

  /**
   * 创建子弹纹理（白色圆点）
   */
  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('bullet')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });

    // 蓝色圆点 + 柔和发光
    graphics.fillStyle(0x00bfff, 1);
    graphics.fillCircle(5, 5, 4);
    graphics.fillStyle(0x00bfff, 0.4);
    graphics.fillCircle(5, 5, 6);

    graphics.generateTexture('bullet', 10, 10);
    graphics.destroy();
  }
}
