import Phaser from 'phaser';
import { COLORS } from '../constants/colors';

/**
 * 激光子弹（穿透敌人）
 */
export default class LaserBullet extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 120;
  private isBulletActive: boolean = true;
  private pierceCount: number = 3; // 可穿透 3 个敌人

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'laser-bullet');
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    this.setSize(this.width * 0.3, this.height * 0.9);
    this.setVelocityY(-this.speed);
  }

  update(): void {
    if (!this.isBulletActive) return;
    
    if (this.y < -this.displayHeight) {
      this.deactivate();
    }
  }

  deactivate(): void {
    this.isBulletActive = false;
    this.setActive(false);
    this.setVisible(false);
    this.body?.stop();
    if (this.body) {
      this.body.enable = false;
    }
  }

  reactivate(x: number, y: number): void {
    this.isBulletActive = true;
    this.setActive(true);
    this.setVisible(true);
    if (this.body) {
      this.body.enable = true;
    }
    this.setPosition(x, y);
    this.setVelocityY(-this.speed);
    this.pierceCount = 3;
  }

  isActive(): boolean {
    return this.isBulletActive;
  }

  /**
   * 穿透敌人（减少穿透次数）
   */
  pierce(): boolean {
    this.pierceCount--;
    return this.pierceCount > 0; // 返回是否还能继续穿透
  }

  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('laser-bullet')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });

    // 蓝色圆点（带光晕）
    graphics.fillStyle(0x00bfff, 1);
    graphics.fillCircle(5, 5, 4);
    graphics.fillStyle(0x00bfff, 0.5);
    graphics.fillCircle(5, 5, 7);

    graphics.generateTexture('laser-bullet', 10, 10);
    graphics.destroy();
  }
}
