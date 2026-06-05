/**
 * 游戏全局类型定义
 */

export interface PlayerInventory {
  /** 散弹武器 */
  shotgun: boolean;
  /** 激光武器 */
  laser: boolean;
  /** 导弹武器 */
  missile: boolean;
}

export interface GameSaveData {
  /** 金币余额 */
  gold: number;
  /** 道具库存 */
  inventory: PlayerInventory;
  /** 最高分 */
  highScore: number;
  /** 最后保存时间 */
  lastSaved: string;
}

export interface GameState {
  /** 当前关卡 */
  level: number;
  /** 当前分数 */
  score: number;
  /** 当前金币（本关获得） */
  currentGold: number;
  /** 玩家生命值 */
  lives: number;
}
