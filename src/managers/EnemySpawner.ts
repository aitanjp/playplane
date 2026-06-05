import Phaser from 'phaser';
import Enemy from '../entities/Enemy';
import EnemyBullet from '../entities/EnemyBullet';
import { GAME_CONFIG } from '../constants/game-config';

/**
 * 敌机生成管理器
 * 负责定时生成敌机、管理对象池、难度递增
 */
export default class EnemySpawner {
  private scene: Phaser.Scene;
  private enemies: Enemy[] = [];
  private poolSize: number = 60;
  private spawnTimer: Phaser.Time.TimerEvent | null = null;
  private spawnInterval: number = GAME_CONFIG.enemy.spawnInterval;
  private currentLevel: number = 1;

  // 敌机子弹系统
  private enemyBullets: EnemyBullet[] = [];
  private enemyBulletGroup!: Phaser.Physics.Arcade.Group;

  constructor(scene: Phaser.Scene, enemyGroup: Phaser.Physics.Arcade.Group, enemyBulletGroup: Phaser.Physics.Arcade.Group) {
    this.scene = scene;
    this.enemyBulletGroup = enemyBulletGroup;

    // 创建敌机对象池
    this.createEnemyPool(enemyGroup);

    // 创建敌机子弹对象池
    this.createEnemyBulletPool();

    // 启动生成定时器
    this.startSpawnTimer();
  }

  /**
   * 创建敌机子弹对象池
   */
  private createEnemyBulletPool(): void {
    for (let i = 0; i < 50; i++) {
      const bullet = new EnemyBullet(this.scene, -100, -100);
      bullet.deactivate();
      this.enemyBullets.push(bullet);
      this.enemyBulletGroup.add(bullet);
    }
  }

  /**
   * 创建敌机对象池
   */
  private createEnemyPool(enemyGroup: Phaser.Physics.Arcade.Group): void {
    for (let i = 0; i < this.poolSize; i++) {
      const enemy = new Enemy(this.scene, -100, -100);
      this.enemies.push(enemy);
      enemyGroup.add(enemy);
    }
  }

  /**
   * 启动生成定时器
   */
  private startSpawnTimer(): void {
    this.spawnTimer = this.scene.time.addEvent({
      delay: this.spawnInterval,
      callback: this.spawnEnemy,
      callbackScope: this,
      loop: true,
    });
  }

  /**
   * 生成敌机
   */
  private spawnEnemy(): void {
    // 从对象池获取敌机
    const enemy = this.enemies.find(e => !e.isActive());
    if (!enemy) return; // 对象池耗尽

    // 随机 X 坐标（留出边距）
    const margin = 50;
    const x = Phaser.Math.Between(margin, this.scene.scale.width - margin);
    const y = -50; // 屏幕上方

    // 随机敌机类型
    const type: 'orange' | 'blue' = Math.random() < 0.5 ? 'orange' : 'blue';

    // 给敌机设置子弹对象池
    enemy.setBulletPool(this.enemyBullets, this.enemyBulletGroup);

    // 激活敌机
    enemy.activate(x, y, {
      speed: this.calculateSpeed(),
      type,
    });
  }

  /**
   * 计算敌机速度（随关卡递增）
   */
  private calculateSpeed(): number {
    const baseSpeed = 60;
    const speedIncrease = 6;
    return baseSpeed + (this.currentLevel - 1) * speedIncrease;
  }

  /**
   * 更新所有敌机
   */
  update(): void {
    for (const enemy of this.enemies) {
      if (enemy.isActive()) {
        enemy.update();
      }
    }
  }

  /**
   * 设置关卡等级
   */
  setLevel(level: number): void {
    this.currentLevel = level;
    
    // 调整生成间隔
    const config = GAME_CONFIG.enemy;
    const newInterval = Math.max(
      config.minSpawnInterval,
      config.spawnInterval - (level - 1) * config.intervalDecreasePerLevel
    );
    
    // 重新创建定时器（delay 是只读属性）
    if (this.spawnTimer) {
      this.spawnTimer.remove();
    }
    
    this.spawnInterval = newInterval;
    this.startSpawnTimer();
  }

  /**
   * 停止生成
   */
  stopSpawning(): void {
    if (this.spawnTimer) {
      this.spawnTimer.remove();
      this.spawnTimer = null;
    }
  }

  /**
   * 恢复生成
   */
  resumeSpawning(): void {
    if (!this.spawnTimer) {
      this.startSpawnTimer();
    }
  }

  /**
   * 销毁所有敌机
   */
  destroyAll(): void {
    for (const enemy of this.enemies) {
      enemy.deactivate();
    }
  }

  /**
   * 获取所有活跃敌机
   */
  getActiveEnemies(): Enemy[] {
    return this.enemies.filter(e => e.isActive());
  }

  /**
   * 获取所有敌机（包括非活跃，供导弹追踪使用）
   */
  getAllEnemies(): Enemy[] {
    return this.enemies;
  }
}
