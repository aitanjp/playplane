import Phaser from 'phaser';
import EnemyBullet from './EnemyBullet';

/**
 * 敌机实体
 * 支持两种类型：orange（轰炸机）、blue（战斗机）
 * 可向下发射子弹
 */
export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  private speed: number = 60;
  private isEnemyActive: boolean = false;
  private health: number = 1;
  private goldReward: number = 10;
  private scoreReward: number = 100;
  private enemyType: 'orange' | 'blue' = 'orange';

  // 射击系统
  private shootTimer: Phaser.Time.TimerEvent | null = null;
  private enemyBullets: EnemyBullet[] = [];
  private enemyBulletGroup!: Phaser.Physics.Arcade.Group;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'enemy-orange');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setSize(this.width * 0.7, this.height * 0.7);

    this.setActive(false);
    this.setVisible(false);
    if (this.body) {
      this.body.enable = false;
    }
  }

  /**
   * 设置敌机子弹对象池（必须在 activate 之前调用）
   */
  setBulletPool(bullets: EnemyBullet[], group: Phaser.Physics.Arcade.Group): void {
    this.enemyBullets = bullets;
    this.enemyBulletGroup = group;
  }

  update(): void {
    if (!this.isEnemyActive) return;

    // 飞出屏幕底部回收
    if (this.y > this.scene.scale.height + this.displayHeight) {
      this.deactivate();
    }
  }

  activate(
    x: number,
    y: number,
    config?: {
      speed?: number;
      health?: number;
      goldReward?: number;
      scoreReward?: number;
      type?: 'orange' | 'blue';
    }
  ): void {
    this.isEnemyActive = true;
    this.setActive(true);
    this.setVisible(true);
    if (this.body) {
      this.body.enable = true;
    }

    // 设置类型
    this.enemyType = config?.type ?? 'orange';
    this.setTexture(this.enemyType === 'orange' ? 'enemy-orange' : 'enemy-blue');

    this.setPosition(x, y);
    this.setVelocityY(config?.speed ?? this.speed);

    if (config?.health) this.health = config.health;
    if (config?.goldReward) this.goldReward = config.goldReward;
    if (config?.scoreReward) this.scoreReward = config.scoreReward;

    // 启动射击定时器（每隔 3~5 秒随机发射）
    if (this.shootTimer) {
      this.shootTimer.remove();
    }
    const delay = Phaser.Math.Between(3000, 5000);
    this.shootTimer = this.scene.time.addEvent({
      delay,
      callback: this.shoot,
      callbackScope: this,
      loop: true,
    });
  }

  private shoot(): void {
    if (!this.isEnemyActive || !this.enemyBulletGroup) return;

    let bullet = this.enemyBullets.find(b => !b.isActive());
    if (!bullet) {
      bullet = new EnemyBullet(this.scene, -100, -100);
      bullet.deactivate();
      this.enemyBullets.push(bullet);
      this.enemyBulletGroup.add(bullet);
    }

    bullet.reactivate(this.x, this.y + this.displayHeight / 2);
  }

  deactivate(): void {
    this.isEnemyActive = false;
    this.setActive(false);
    this.setVisible(false);
    this.body?.stop();
    if (this.body) {
      this.body.enable = false;
    }

    if (this.shootTimer) {
      this.shootTimer.remove();
      this.shootTimer = null;
    }
  }

  isActive(): boolean {
    return this.isEnemyActive;
  }

  takeDamage(damage: number = 1): boolean {
    this.health -= damage;
    if (this.health <= 0) {
      this.destroy();
      return true;
    }
    return false;
  }

  destroy(): void {
    this.deactivate();
  }

  getGoldReward(): number {
    return this.goldReward;
  }

  getScoreReward(): number {
    return this.scoreReward;
  }

  getType(): 'orange' | 'blue' {
    return this.enemyType;
  }

  /**
   * 创建橙色敌机纹理（轰炸机）
   */
  static createOrangeTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('enemy-orange')) return;

    const g = scene.make.graphics({ x: 0, y: 0 });
    const W = 48;
    const H = 48;

    // 机身主体（宽胖型轰炸机）
    g.fillStyle(0xff8c00, 1);
    g.fillRoundedRect(W / 2 - 8, 8, 16, 32, 4);

    // 上机翼
    g.fillStyle(0xffa500, 1);
    g.fillTriangle(4, 14, W - 4, 14, W / 2, 22);
    g.fillStyle(0xffc107, 0.5);
    g.fillTriangle(6, 15, W - 6, 15, W / 2, 20);

    // 下机翼
    g.fillStyle(0xffa500, 1);
    g.fillTriangle(4, 34, W - 4, 34, W / 2, 26);
    g.fillStyle(0xffc107, 0.5);
    g.fillTriangle(6, 33, W - 6, 33, W / 2, 28);

    // 驾驶舱
    g.fillStyle(0x87ceeb, 1);
    g.fillCircle(W / 2, 18, 3);

    // 引擎
    g.fillStyle(0x666666, 1);
    g.fillRect(W / 2 - 10, 36, 6, 6);
    g.fillRect(W / 2 + 4, 36, 6, 6);

    g.generateTexture('enemy-orange', W, H);
    g.destroy();
  }

  /**
   * 创建蓝色敌机纹理（战斗机）
   */
  static createBlueTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('enemy-blue')) return;

    const g = scene.make.graphics({ x: 0, y: 0 });
    const W = 48;
    const H = 48;

    // 机身（倒三角指向下）
    g.fillStyle(0x1e90ff, 1);
    g.fillTriangle(W / 2, H - 4, W / 2 - 7, 10, W / 2 + 7, 10);

    // 机身高光
    g.fillStyle(0x87cefa, 1);
    g.fillTriangle(W / 2, H - 8, W / 2 - 3, 14, W / 2 + 3, 14);

    // 左翼
    g.fillStyle(0x1e90ff, 1);
    g.fillTriangle(2, 22, 18, 18, 18, 30);
    g.fillStyle(0x4169e1, 1);
    g.fillTriangle(4, 22, 16, 20, 16, 26);

    // 右翼
    g.fillStyle(0x1e90ff, 1);
    g.fillTriangle(W - 2, 22, W - 18, 18, W - 18, 30);
    g.fillStyle(0x4169e1, 1);
    g.fillTriangle(W - 4, 22, W - 16, 20, W - 16, 26);

    // 驾驶舱
    g.fillStyle(0x87ceeb, 1);
    g.fillCircle(W / 2, 22, 2.5);

    // 尾翼
    g.fillStyle(0x104e8b, 1);
    g.fillTriangle(W / 2, 8, W / 2 - 6, 14, W / 2 + 6, 14);

    // 引擎发光
    g.fillStyle(0x00ffff, 0.7);
    g.fillCircle(W / 2 - 4, 8, 2);
    g.fillCircle(W / 2 + 4, 8, 2);

    g.generateTexture('enemy-blue', W, H);
    g.destroy();
  }
}
