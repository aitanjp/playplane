import Phaser from 'phaser';
import { GAME_CONFIG } from '../constants/game-config';
import { COLORS } from '../constants/colors';
import VirtualJoystick from '../components/VirtualJoystick';
import Bullet from './Bullet';
import ShotgunBullet from './ShotgunBullet';
import LaserBullet from './LaserBullet';
import MissileBullet from './MissileBullet';
import Enemy from './Enemy';
import { SoundManager } from '../managers/SoundManager';
import { gameStore } from '../store/GameStore';

/**
 * 玩家飞机实体
 * 负责键盘控制、移动、边界限制
 */
export default class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private spaceKey: Phaser.Input.Keyboard.Key;
  private joystick: VirtualJoystick | null = null;
  private moveSpeed: number;
  private isInvincible: boolean = false;
  
  // 射击系统
  private bullets: Bullet[] = [];
  private shotgunBullets: ShotgunBullet[] = [];
  private laserBullets: LaserBullet[] = [];
  private missileBullets: MissileBullet[] = [];
  private bulletGroup!: Phaser.Physics.Arcade.Group;
  private bulletPoolSize: number = 20;
  private shootCooldown: number = 0; // 毫秒
  private lastShootTime: number = 0;
  private soundManager: SoundManager;

  constructor(scene: Phaser.Scene, x: number, y: number, bulletGroup: Phaser.Physics.Arcade.Group) {
    super(scene, x, y, 'player');
    
    this.moveSpeed = GAME_CONFIG.player.moveSpeed;
    this.bulletGroup = bulletGroup;
    
    // 添加到场景并启用物理
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    // 设置碰撞体大小（比 Sprite 略小，更精确）
    this.setSize(this.width * 0.6, this.height * 0.6);
    
    // 初始化键盘输入
    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      const wasdKeys = scene.input.keyboard.addKeys('W,A,S,D') as any;
      this.wasd = {
        up: wasdKeys.W,
        down: wasdKeys.S,
        left: wasdKeys.A,
        right: wasdKeys.D,
      };
      this.spaceKey = scene.input.keyboard.addKey('SPACE');
    } else {
      // 创建空的键盘输入（无键盘环境）
      this.cursors = {
        up: { isDown: false } as Phaser.Input.Keyboard.Key,
        down: { isDown: false } as Phaser.Input.Keyboard.Key,
        left: { isDown: false } as Phaser.Input.Keyboard.Key,
        right: { isDown: false } as Phaser.Input.Keyboard.Key,
        space: { isDown: false } as Phaser.Input.Keyboard.Key,
        shift: { isDown: false } as Phaser.Input.Keyboard.Key,
      } as Phaser.Types.Input.Keyboard.CursorKeys;
      this.wasd = {
        up: { isDown: false } as Phaser.Input.Keyboard.Key,
        down: { isDown: false } as Phaser.Input.Keyboard.Key,
        left: { isDown: false } as Phaser.Input.Keyboard.Key,
        right: { isDown: false } as Phaser.Input.Keyboard.Key,
      };
      this.spaceKey = { isDown: false } as Phaser.Input.Keyboard.Key;
    }
    
    // 检测移动端并初始化虚拟摇杆
    if (VirtualJoystick.isMobile()) {
      this.joystick = new VirtualJoystick(scene);
    }
    
    // 初始化音效管理器
    this.soundManager = new SoundManager(scene);
    
    // 创建子弹对象池
    this.createBulletPools(scene);
  }

  /**
   * 更新玩家状态（每帧调用）
   */
  update(time: number, enemies: Enemy[]): void {
    if (this.active) {
      this.handleInput();
      this.enforceBounds();
      this.handleShoot(time);
      this.updateMissiles(enemies);
    }
  }

  /**
   * 处理键盘输入
   */
  private handleInput(): void {
    let vx = 0;
    let vy = 0;

    // 虚拟摇杆（移动端）
    if (this.joystick) {
      const direction = this.joystick.getDirection();
      vx = direction.x * this.moveSpeed;
      vy = direction.y * this.moveSpeed;
    }
    
    // 键盘输入（同时支持，不互斥）
    if (this.cursors.left?.isDown) {
      vx = -this.moveSpeed;
    } else if (this.cursors.right?.isDown) {
      vx = this.moveSpeed;
    }

    if (this.cursors.up?.isDown) {
      vy = -this.moveSpeed;
    } else if (this.cursors.down?.isDown) {
      vy = this.moveSpeed;
    }

    // WASD（覆盖方向键）
    if (this.wasd.left?.isDown) {
      vx = -this.moveSpeed;
    } else if (this.wasd.right?.isDown) {
      vx = this.moveSpeed;
    }

    if (this.wasd.up?.isDown) {
      vy = -this.moveSpeed;
    } else if (this.wasd.down?.isDown) {
      vy = this.moveSpeed;
    }
    
    this.setVelocity(vx, vy);
  }

  /**
   * 限制玩家在屏幕范围内
   */
  private enforceBounds(): void {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const halfWidth = this.displayWidth / 2;
    const halfHeight = this.displayHeight / 2;

    // 限制 X 轴
    if (this.x < halfWidth) {
      this.x = halfWidth;
    } else if (this.x > width - halfWidth) {
      this.x = width - halfWidth;
    }

    // 限制 Y 轴
    if (this.y < halfHeight) {
      this.y = halfHeight;
    } else if (this.y > height - halfHeight) {
      this.y = height - halfHeight;
    }
  }

  /**
   * 设置无敌状态
   * @param duration 无敌持续时间（毫秒）
   */
  setInvincible(duration: number): void {
    if (this.isInvincible) return;
    
    this.isInvincible = true;
    
    // 闪烁效果
    this.scene.tweens.add({
      targets: this,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: duration / 200 - 1,
      onComplete: () => {
        this.isInvincible = false;
        this.alpha = 1;
      },
    });
  }

  /**
   * 检查是否无敌
   */
  getIsInvincible(): boolean {
    return this.isInvincible;
  }

  /**
   * 更新导弹子弹（追踪逻辑）
   */
  private updateMissiles(enemies: Enemy[]): void {
    for (const missile of this.missileBullets) {
      if (missile.isActive()) {
        missile.update(enemies);
      }
    }
  }

  /**
   * 创建子弹对象池
   */
  private createBulletPools(scene: Phaser.Scene): void {
    // 普通子弹
    for (let i = 0; i < this.bulletPoolSize; i++) {
      const bullet = new Bullet(scene, -100, -100);
      bullet.deactivate();
      this.bullets.push(bullet);
      this.bulletGroup.add(bullet);
    }
    
    // 散弹
    for (let i = 0; i < this.bulletPoolSize * 3; i++) {
      const bullet = new ShotgunBullet(scene, -100, -100, 0);
      bullet.deactivate();
      this.shotgunBullets.push(bullet);
      this.bulletGroup.add(bullet);
    }
    
    // 激光
    for (let i = 0; i < this.bulletPoolSize; i++) {
      const bullet = new LaserBullet(scene, -100, -100);
      bullet.deactivate();
      this.laserBullets.push(bullet);
      this.bulletGroup.add(bullet);
    }
    
    // 导弹
    for (let i = 0; i < this.bulletPoolSize; i++) {
      const bullet = new MissileBullet(scene, -100, -100);
      bullet.deactivate();
      this.missileBullets.push(bullet);
      this.bulletGroup.add(bullet);
    }
  }

  /**
   * 处理射击逻辑
   */
  private handleShoot(time: number): void {
    // 检查射击冷却
    if (time - this.lastShootTime < this.shootCooldown) {
      return;
    }

    // 检测射击输入（按一下空格发射一发）
    let shouldShoot = false;

    // 检查 spaceKey 是否为真正的 Phaser Key 对象
    if (this.spaceKey instanceof Phaser.Input.Keyboard.Key) {
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        shouldShoot = true;
      }
    }

    // 移动端右半屏点击射击（由 VirtualJoystick 扩展）
    // TODO: 实现移动端射击检测

    if (shouldShoot) {
      this.shoot();
      this.lastShootTime = time;
    }
  }

  /**
   * 发射子弹
   */
  private shoot(): void {
    const inventory = gameStore.getInventory();
    
    // 根据道具库存选择子弹类型
    if (inventory.shotgun) {
      this.shootShotgun();
    } else if (inventory.laser) {
      this.shootLaser();
    } else if (inventory.missile) {
      this.shootMissile();
    } else {
      this.shootNormal();
    }
  }

  /**
   * 发射普通子弹
   */
  private shootNormal(): void {
    let bullet = this.bullets.find(b => !b.isActive());
    if (!bullet) {
      bullet = new Bullet(this.scene, -100, -100);
      bullet.deactivate();
      this.bullets.push(bullet);
      this.bulletGroup.add(bullet);
    }

    bullet.reactivate(this.x, this.y - this.displayHeight / 2);
    this.soundManager.play('shoot');
  }

  /**
   * 发射散弹（3 发扇形）
   */
  private shootShotgun(): void {
    const config = GAME_CONFIG.items.shotgun;
    const spreadAngle = config.spreadAngle;

    // 3 发子弹：左、中、右
    const angles = [-spreadAngle, 0, spreadAngle];

    for (const angle of angles) {
      let bullet = this.shotgunBullets.find(b => !b.isActive());
      if (!bullet) {
        bullet = new ShotgunBullet(this.scene, -100, -100, 0);
        bullet.deactivate();
        this.shotgunBullets.push(bullet);
        this.bulletGroup.add(bullet);
      }

      bullet.reactivate(this.x, this.y - this.displayHeight / 2, angle);
    }

    this.soundManager.play('shoot');
  }

  /**
   * 发射激光（穿透）
   */
  private shootLaser(): void {
    let bullet = this.laserBullets.find(b => !b.isActive());
    if (!bullet) {
      bullet = new LaserBullet(this.scene, -100, -100);
      bullet.deactivate();
      this.laserBullets.push(bullet);
      this.bulletGroup.add(bullet);
    }

    bullet.reactivate(this.x, this.y - this.displayHeight / 2);
    this.soundManager.play('shoot');
  }

  /**
   * 发射导弹（追踪）
   */
  private shootMissile(): void {
    let bullet = this.missileBullets.find(b => !b.isActive());
    if (!bullet) {
      bullet = new MissileBullet(this.scene, -100, -100);
      bullet.deactivate();
      this.missileBullets.push(bullet);
      this.bulletGroup.add(bullet);
    }

    bullet.reactivate(this.x, this.y - this.displayHeight / 2);
    this.soundManager.play('shoot');
  }

  /**
   * 创建玩家飞机纹理（粉色战斗机）
   */
  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('player')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });
    const W = 48;
    const H = 48;

    // === 左翼 ===
    graphics.fillStyle(0xff69b4, 1);
    graphics.fillTriangle(4, 28, 20, 22, 20, 34);
    // 左翼高光
    graphics.fillStyle(0xffb6c1, 1);
    graphics.fillTriangle(6, 28, 18, 24, 18, 30);

    // === 右翼 ===
    graphics.fillStyle(0xff69b4, 1);
    graphics.fillTriangle(W - 4, 28, W - 20, 22, W - 20, 34);
    // 右翼高光
    graphics.fillStyle(0xffb6c1, 1);
    graphics.fillTriangle(W - 6, 28, W - 18, 24, W - 18, 30);

    // === 机身主体 ===
    graphics.fillStyle(0xff1493, 1);
    graphics.fillTriangle(W / 2, 4, W / 2 - 6, 36, W / 2 + 6, 36);

    // === 机身高光 ===
    graphics.fillStyle(0xff69b4, 1);
    graphics.fillTriangle(W / 2, 6, W / 2 - 3, 32, W / 2 + 2, 32);

    // === 驾驶舱 ===
    graphics.fillStyle(0x87ceeb, 1);
    graphics.fillCircle(W / 2, 18, 3);
    graphics.fillStyle(0xffffff, 0.6);
    graphics.fillCircle(W / 2 - 1, 17, 1);

    // === 尾翼 ===
    graphics.fillStyle(0xff1493, 1);
    graphics.fillTriangle(W / 2, 36, W / 2 - 8, 44, W / 2 + 8, 44);

    // === 引擎喷口 ===
    graphics.fillStyle(0xffa500, 1);
    graphics.fillCircle(W / 2 - 4, 42, 2);
    graphics.fillCircle(W / 2 + 4, 42, 2);
    // 火焰
    graphics.fillStyle(0xffff00, 0.8);
    graphics.fillCircle(W / 2 - 4, 44, 1.5);
    graphics.fillCircle(W / 2 + 4, 44, 1.5);

    graphics.generateTexture('player', W, H);
    graphics.destroy();
  }
}
