/**
 * 游戏配置常量
 * 源自 .specs/CONTEXT.md 默认行为表
 * 
 * 所有游戏数值集中管理，便于平衡性调优
 */

export const GAME_CONFIG = {
  // ========== 玩家配置 ==========
  player: {
    /** 玩家移动速度（像素/帧） */
    moveSpeed: 50,
    /** 初始生命值 */
    initialLives: 3,
    /** 受伤后无敌时间（毫秒） */
    invincibleDuration: 2000,
    /** 初始位置（屏幕百分比） */
    spawnPosition: { x: 0.5, y: 0.9 },
  },

  // ========== 敌机配置 ==========
  enemy: {
    /** 基础生成间隔（毫秒） */
    spawnInterval: 2000,
    /** 每关减少间隔（毫秒） */
    intervalDecreasePerLevel: 100,
    /** 最小生成间隔（毫秒） */
    minSpawnInterval: 500,
    /** 普通敌机金币奖励 */
    goldReward: 10,
    /** 普通敌机分数 */
    scoreReward: 100,
  },

  // ========== Boss 配置 ==========
  boss: {
    /** 第 1 关触发分数阈值 */
    firstLevelScoreThreshold: 1000,
    /** 每关增加分数阈值 */
    scoreThresholdIncreasePerLevel: 500,
    /** Boss 金币奖励（普通敌机的倍数） */
    goldRewardMultiplier: 8,
    /** Boss 基础生命值 */
    baseHealth: 100,
    /** Boss 每关增加生命值 */
    healthIncreasePerLevel: 50,
  },

  // ========== 道具配置 ==========
  items: {
    /** 散弹价格（金币） */
    shotgun: {
      price: 100,
      /** 扇形子弹数量 */
      bulletCount: 3,
      /** 扇形角度（度） */
      spreadAngle: 30,
    },
    /** 激光价格（金币） */
    laser: {
      price: 150,
      /** 穿透次数 */
      pierceCount: 3,
    },
    /** 导弹价格（金币） */
    missile: {
      price: 200,
      /** 追踪速度（像素/帧） */
      trackingSpeed: 3,
    },
  },

  // ========== 关卡配置 ==========
  level: {
    /** 每关持续时间（毫秒，如果使用时间模式） */
    // duration: 120000, // 当前使用分数模式，此项暂不使用
  },

  // ========== 音效配置 ==========
  sound: {
    /** 默认音量（0-1） */
    defaultVolume: 0.8,
  },
} as const;

export type GameConfig = typeof GAME_CONFIG;
