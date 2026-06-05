import Phaser from 'phaser';
import { COLORS } from '../constants/colors';

/**
 * 散弹子弹（3 发扇形）
 */
export default class ShotgunBullet extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 80;
  private isBulletActive: boolean = true;

  constructor(scene: Phaser.Scene, x: number, y: number, angle: number) {
    super(scene, x, y, 'shotgun-bullet');
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    this.setSize(this.width * 0.4, this.height * 0.8);
    
    // 按角度设置速度
    const rad = angle * (Math.PI / 180);
    this.setVelocity(
      Math.sin(rad) * this.speed,
      -Math.cos(rad) * this.speed
    );
  }

  update(): void {
    if (!this.isBulletActive) return;
    
    if (this.y < -this.displayHeight || this.x < -this.displayWidth || this.x > this.scene.scale.width + this.displayWidth) {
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

  reactivate(x: number, y: number, angle: number): void {
    this.isBulletActive = true;
    this.setActive(true);
    this.setVisible(true);
    if (this.body) {
      this.body.enable = true;
    }
    this.setPosition(x, y);
    
    const rad = angle * (Math.PI / 180);
    this.setVelocity(
      Math.sin(rad) * this.speed,
      -Math.cos(rad) * this.speed
    );
  }

  isActive(): boolean {
    return this.isBulletActive;
  }

  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('shotgun-bullet')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });

    // 蓝色圆点（稍小）
    graphics.fillStyle(0x00bfff, 1);
    graphics.fillCircle(4, 4, 3);
    graphics.fillStyle(0x00bfff, 0.4);
    graphics.fillCircle(4, 4, 5);

    graphics.generateTexture('shotgun-bullet', 8, 8);
    graphics.destroy();
  }
}
