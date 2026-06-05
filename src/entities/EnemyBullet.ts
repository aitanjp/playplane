import Phaser from 'phaser';

/**
 * 敌机子弹实体
 * 向下飞行，击中玩家造成伤害
 */
export default class EnemyBullet extends Phaser.Physics.Arcade.Sprite {
  private isBulletActive: boolean = true;
  private speed: number = 250;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'enemy-bullet');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // 初始停用
    this.setActive(false);
    this.setVisible(false);
    if (this.body) {
      this.body.enable = false;
    }
  }

  /**
   * 创建敌机子弹纹理（白色圆点）
   */
  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('enemy-bullet')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });

    // 白色圆点 + 发光效果
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(6, 6, 5);
    graphics.fillStyle(0xffffff, 0.4);
    graphics.fillCircle(6, 6, 7);

    graphics.generateTexture('enemy-bullet', 12, 12);
    graphics.destroy();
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
    this.setVelocityY(this.speed);
  }

  isActive(): boolean {
    return this.isBulletActive;
  }

  update(): void {
    if (!this.isBulletActive) return;

    // 飞出屏幕底部后回收
    if (this.y > this.scene.scale.height + 50) {
      this.deactivate();
    }
  }
}
