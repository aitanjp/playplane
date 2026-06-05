import Phaser from 'phaser';
import Player from '../entities/Player';
import { GAME_CONFIG } from '../constants/game-config';
import Bullet from '../entities/Bullet';
import Enemy from '../entities/Enemy';
import EnemyBullet from '../entities/EnemyBullet';
import EnemySpawner from '../managers/EnemySpawner';
import { gameStore } from '../store/GameStore';
import ExplosionEffect from '../effects/ExplosionEffect';
import HUD from '../ui/HUD';
import ShotgunBullet from '../entities/ShotgunBullet';
import LaserBullet from '../entities/LaserBullet';
import MissileBullet from '../entities/MissileBullet';
import Boss from '../entities/Boss';
import BossHealthBar from '../ui/BossHealthBar';

export default class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemySpawner!: EnemySpawner;
  private bulletGroup!: Phaser.Physics.Arcade.Group;
  private enemyGroup!: Phaser.Physics.Arcade.Group;
  private enemyBulletGroup!: Phaser.Physics.Arcade.Group;
  private explosionEffect!: ExplosionEffect;
  private hud!: HUD;
  private boss!: Boss;
  private bossHealthBar!: BossHealthBar;

  // 背景跑道
  private runwayGraphics!: Phaser.GameObjects.Graphics;
  private runwayOffset: number = 0;

  private currentScore: number = 0;
  private bossSpawned: boolean = false;
  private nextBossThreshold: number = 1000;
  private playerLives: number = 3;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload() {
    // 创建玩家飞机纹理
    Player.createTexture(this);

    // 创建子弹纹理（白色圆点）
    Bullet.createTexture(this);
    ShotgunBullet.createTexture(this);
    LaserBullet.createTexture(this);
    MissileBullet.createTexture(this);

    // 创建敌机纹理
    Enemy.createOrangeTexture(this);
    Enemy.createBlueTexture(this);

    // 创建敌机子弹纹理
    EnemyBullet.createTexture(this);

    // 创建 Boss 纹理
    Boss.createTexture(this);

    // 创建粒子纹理
    ExplosionEffect.createTexture(this);
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;
    const config = GAME_CONFIG.player;

    // 深灰色背景
    this.cameras.main.setBackgroundColor('#3a3a3a');

    // 创建跑道虚线
    this.createRunway(width, height);

    // 创建物理组
    this.bulletGroup = this.physics.add.group();
    this.enemyGroup = this.physics.add.group();
    this.enemyBulletGroup = this.physics.add.group();

    // 创建玩家飞机
    this.player = new Player(
      this,
      width * config.spawnPosition.x,
      height * config.spawnPosition.y,
      this.bulletGroup
    );

    // 创建敌机生成器
    this.enemySpawner = new EnemySpawner(this, this.enemyGroup, this.enemyBulletGroup);

    // 创建爆炸特效
    this.explosionEffect = new ExplosionEffect(this);

    // 创建 HUD
    this.hud = new HUD(this);
    this.hud.syncFromStore();

    // 初始化生命值
    this.playerLives = GAME_CONFIG.player.initialLives;

    // 创建 Boss（初始不激活）
    this.boss = new Boss(this);
    this.bossHealthBar = new BossHealthBar(this);

    // 设置碰撞检测
    this.setupCollisions();

    // 设置 Boss 碰撞
    this.setupBossCollisions();
  }

  /**
   * 创建跑道虚线背景
   */
  private createRunway(width: number, height: number): void {
    this.runwayGraphics = this.add.graphics();
    this.drawRunway(width, height);
  }

  private drawRunway(width: number, height: number): void {
    this.runwayGraphics.clear();
    this.runwayGraphics.fillStyle(0xffffff, 0.3);

    const centerX = width / 2;
    const dashHeight = 30;
    const gapHeight = 20;
    const dashWidth = 4;

    for (let y = this.runwayOffset - dashHeight; y < height; y += dashHeight + gapHeight) {
      if (y + dashHeight > 0) {
        this.runwayGraphics.fillRect(centerX - dashWidth / 2, y, dashWidth, dashHeight);
      }
    }
  }

  /**
   * 设置碰撞检测
   */
  private setupCollisions(): void {
    // 子弹 vs 敌机（processCallback 跳过非活跃对象，减少物理引擎负担）
    this.physics.add.overlap(
      this.bulletGroup,
      this.enemyGroup,
      this.handleBulletHitEnemy,
      (bullet: any, enemy: any) => bullet.active && bullet.visible && enemy.active && enemy.visible,
      this
    );

    // 玩家 vs 敌机
    this.physics.add.overlap(
      this.player,
      this.enemyGroup,
      this.handlePlayerHitEnemy,
      (_player: any, enemy: any) => enemy.active && enemy.visible,
      this
    );

    // 敌机子弹 vs 玩家
    this.physics.add.overlap(
      this.player,
      this.enemyBulletGroup,
      this.handleEnemyBulletHitPlayer,
      (_player: any, bullet: any) => bullet.active && bullet.visible,
      this
    );
  }

  /**
   * 设置 Boss 碰撞检测
   */
  private setupBossCollisions(): void {
    // 子弹 vs Boss
    this.physics.add.overlap(
      this.bulletGroup,
      this.boss,
      this.handleBulletHitBoss,
      (bullet: any) => bullet.active && bullet.visible,
      this
    );

    // 玩家 vs Boss
    this.physics.add.overlap(
      this.player,
      this.boss,
      this.handlePlayerHitBoss,
      undefined,
      this
    );
  }

  /**
   * 处理子弹击中敌机
   */
  private handleBulletHitEnemy(bulletObj: any, enemyObj: any): void {
    const bullet = bulletObj as Phaser.Physics.Arcade.Sprite;
    const enemy = enemyObj as Enemy;

    // 忽略非活跃对象的碰撞（对象池初始位置的误碰撞）
    if (!bullet.active || !bullet.visible || !enemy.active || !enemy.visible) {
      return;
    }

    // 检查是否为激光子弹（穿透）
    if (bullet instanceof LaserBullet) {
      const canContinue = bullet.pierce();
      if (!canContinue) {
        bullet.deactivate();
      }
    } else {
      // 普通子弹/散弹/导弹：击中后彻底停用
      (bullet as any).deactivate?.();
    }

    // 敌机受伤
    const destroyed = enemy.takeDamage(1);
    if (destroyed) {
      // 播放爆炸特效
      this.explosionEffect.play(enemy.x, enemy.y);
      
      // 添加金币和分数
      const goldReward = enemy.getGoldReward();
      const scoreReward = enemy.getScoreReward();
      
      gameStore.addGold(goldReward);
      this.currentScore += scoreReward;
      
      // 更新 HUD
      this.hud.addGold(goldReward);
      this.hud.addScore(scoreReward);
      
    }
  }

  /**
   * 处理玩家碰撞敌机
   */
  private handlePlayerHitEnemy(_playerObj: any, enemyObj: any): void {
    const enemy = enemyObj as Enemy;

    // 忽略非活跃敌机的碰撞
    if (!enemy.active || !enemy.visible) {
      return;
    }

    // 检查玩家是否无敌
    if (this.player.getIsInvincible()) return;

    // 停用敌机
    enemy.deactivate();

    // 玩家受伤
    this.player.setInvincible(GAME_CONFIG.player.invincibleDuration);
    
    // 减少生命值
    this.playerLives--;
    
    // 更新 HUD
    this.hud.updateLives(this.playerLives);
    
    // 检查游戏结束
    if (this.playerLives <= 0) {
      this.triggerGameOver();
    }
  }

  /**
   * 处理敌机子弹击中玩家
   */
  private handleEnemyBulletHitPlayer(_playerObj: any, bulletObj: any): void {
    const bullet = bulletObj as Phaser.Physics.Arcade.Sprite;

    if (!bullet.active || !bullet.visible) return;

    // 停用子弹
    (bullet as any).deactivate?.();

    // 检查玩家是否无敌
    if (this.player.getIsInvincible()) return;

    // 玩家受伤
    this.player.setInvincible(GAME_CONFIG.player.invincibleDuration);
    this.playerLives--;
    this.hud.updateLives(this.playerLives);

    if (this.playerLives <= 0) {
      this.triggerGameOver();
    }
  }

  update(time: number, _delta: number) {
    // 更新玩家状态（传入敌机列表供导弹追踪）
    this.player.update(time, this.enemySpawner.getAllEnemies());

    // 更新敌机
    this.enemySpawner.update();

    // 更新敌机子弹
    this.enemyBulletGroup.getChildren().forEach((b: any) => {
      if (b.isActive?.()) {
        b.update?.();
      }
    });

    // 滚动跑道虚线
    this.runwayOffset += 2;
    if (this.runwayOffset >= 50) {
      this.runwayOffset = 0;
    }
    this.drawRunway(this.scale.width, this.scale.height);

    // 更新 Boss 血条
    if (this.boss.isActive()) {
      this.bossHealthBar.update();
    }

    // 检查是否触发 Boss
    this.checkBossSpawn();
  }

  /**
   * 检查是否触发 Boss
   */
  private checkBossSpawn(): void {
    if (this.bossSpawned) return;
    
    if (this.currentScore >= this.nextBossThreshold) {
      this.spawnBoss();
    }
  }

  /**
   * 生成 Boss
   */
  private spawnBoss(): void {
    this.bossSpawned = true;
    
    // 激活 Boss
    this.boss.activate(1);
    
    // 显示血条
    this.bossHealthBar.show(this.boss);
  }

  /**
   * 处理子弹击中 Boss
   */
  private handleBulletHitBoss(bulletObj: any, _bossObj: any): void {
    const bullet = bulletObj as Phaser.Physics.Arcade.Sprite;

    // 检查是否为激光子弹（穿透）
    if (bullet instanceof LaserBullet) {
      const canContinue = bullet.pierce();
      if (!canContinue) {
        bullet.deactivate();
      }
    } else {
      // 普通子弹/散弹/导弹：击中后彻底停用
      (bullet as any).deactivate?.();
    }

    // Boss 受伤
    const destroyed = this.boss.takeDamage(1);
    if (destroyed) {
      this.onBossDestroyed();
    }
  }

  /**
   * 处理玩家碰撞 Boss
   */
  private handlePlayerHitBoss(_playerObj: any, _bossObj: any): void {
    if (this.player.getIsInvincible()) return;
    
    // 玩家受伤
    this.player.setInvincible(GAME_CONFIG.player.invincibleDuration);
    this.hud.loseLife();
  }

  /**
   * Boss 被击毁
   */
  private onBossDestroyed(): void {
    // 播放爆炸特效（更大）
    this.explosionEffect.play(this.boss.x, this.boss.y, { scale: 2.0 });

    // 添加金币和分数
    const goldReward = this.boss.getGoldReward();
    const scoreReward = this.boss.getScoreReward();

    gameStore.addGold(goldReward);
    this.currentScore += scoreReward;

    // 更新 HUD
    this.hud.addGold(goldReward);
    this.hud.addScore(scoreReward);

    // 隐藏血条
    this.bossHealthBar.hide();

    // 进入结算界面（延迟 1 秒让玩家看到爆炸）
    this.time.delayedCall(1000, () => {
      this.scene.start('ShopScene', {
        levelScore: this.currentScore,
        levelGold: goldReward,
      });
    });
    
    // 重置 Boss 触发阈值（下一关）
    this.nextBossThreshold += 500;
    this.bossSpawned = false;
  }

  /**
   * 触发游戏结束
   */
  private triggerGameOver(): void {
    // 延迟 1 秒让玩家看到最后一击
    this.time.delayedCall(1000, () => {
      this.scene.start('GameOverScene', {
        score: this.currentScore,
        gold: gameStore.getGold(),
      });
    });
  }
}
