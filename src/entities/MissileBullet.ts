import Phaser from 'phaser';
import { COLORS } from '../constants/colors';
import Enemy from './Enemy';

/**
 * 导弹子弹（自动追踪最近敌机）
 */
export default class MissileBullet extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 30;
  private isBulletActive: boolean = true;
  private trackingSpeed: number = 0.05; // 追踪转向速度
  private targetAngle: number = -Math.PI / 2; // 初始向上

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'missile-bullet');
    
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    this.setSize(this.width * 0.5, this.height * 0.5);
    this.setRotation(this.targetAngle + Math.PI / 2);
  }

  update(enemies: Enemy[]): void {
    if (!this.isBulletActive) return;
    
    // 寻找最近敌机
    const target = this.findNearestEnemy(enemies);
    if (target) {
      this.trackTarget(target);
    }
    
    // 按当前角度移动
    this.setVelocity(
      Math.cos(this.targetAngle) * this.speed,
      Math.sin(this.targetAngle) * this.speed
    );
    
    // 检查边界
    if (this.y < -this.displayHeight || this.y > this.scene.scale.height + this.displayHeight ||
        this.x < -this.displayWidth || this.x > this.scene.scale.width + this.displayWidth) {
      this.deactivate();
    }
  }

  /**
   * 寻找最近敌机
   */
  private findNearestEnemy(enemies: Enemy[]): Enemy | null {
    let nearest: Enemy | null = null;
    let minDistance = Infinity;
    
    for (const enemy of enemies) {
      if (!enemy.isActive()) continue;
      
      const distance = Phaser.Math.Distance.Between(this.x, this.y, enemy.x, enemy.y);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = enemy;
      }
    }
    
    return nearest;
  }

  /**
   * 追踪目标
   */
  private trackTarget(target: Enemy): void {
    const angleToTarget = Math.atan2(target.y - this.y, target.x - this.x);
    
    // 平滑转向
    let angleDiff = angleToTarget - this.targetAngle;
    
    // 归一化角度差
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    
    this.targetAngle += angleDiff * this.trackingSpeed;
    this.setRotation(this.targetAngle + Math.PI / 2);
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
    this.targetAngle = -Math.PI / 2;
    this.setRotation(0);
  }

  isActive(): boolean {
    return this.isBulletActive;
  }

  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('missile-bullet')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });

    // 蓝色圆点（稍大）
    graphics.fillStyle(0x00bfff, 1);
    graphics.fillCircle(5, 5, 4.5);
    graphics.fillStyle(0x00bfff, 0.4);
    graphics.fillCircle(5, 5, 6.5);

    graphics.generateTexture('missile-bullet', 10, 10);
    graphics.destroy();
  }
}
