import { GameSaveData, PlayerInventory } from '../types';

const STORAGE_KEY = 'shoot-em-up-save';

/**
 * 全局游戏状态管理（单例）
 * 负责金币、道具、分数的管理和 localStorage 持久化
 */
export class GameStore {
  private static instance: GameStore;
  
  private gold: number = 0;
  private inventory: PlayerInventory = {
    shotgun: false,
    laser: false,
    missile: false,
  };
  private highScore: number = 0;

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): GameStore {
    if (!GameStore.instance) {
      GameStore.instance = new GameStore();
    }
    return GameStore.instance;
  }

  // ========== 金币管理 ==========

  getGold(): number {
    return this.gold;
  }

  addGold(amount: number): void {
    if (amount < 0) {
      throw new Error('Cannot add negative gold amount');
    }
    this.gold += amount;
    this.saveToStorage();
  }

  spendGold(amount: number): boolean {
    if (amount < 0) {
      throw new Error('Cannot spend negative gold amount');
    }
    if (this.gold < amount) {
      return false;
    }
    this.gold -= amount;
    this.saveToStorage();
    return true;
  }

  canAfford(amount: number): boolean {
    return this.gold >= amount;
  }

  // ========== 道具管理 ==========

  getInventory(): PlayerInventory {
    return { ...this.inventory };
  }

  hasItem(item: keyof PlayerInventory): boolean {
    return this.inventory[item];
  }

  purchaseItem(item: keyof PlayerInventory): boolean {
    if (this.inventory[item]) {
      return false; // 已拥有
    }
    this.inventory[item] = true;
    this.saveToStorage();
    return true;
  }

  // ========== 最高分管理 ==========

  getHighScore(): number {
    return this.highScore;
  }

  updateHighScore(newScore: number): boolean {
    if (newScore > this.highScore) {
      this.highScore = newScore;
      this.saveToStorage();
      return true;
    }
    return false;
  }

  // ========== 重置（用于测试） ==========

  reset(): void {
    this.gold = 0;
    this.inventory = {
      shotgun: false,
      laser: false,
      missile: false,
    };
    this.highScore = 0;
    this.saveToStorage();
  }

  // ========== localStorage 持久化 ==========

  private loadFromStorage(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data: GameSaveData = JSON.parse(saved);
        this.gold = data.gold ?? 0;
        this.inventory = data.inventory ?? {
          shotgun: false,
          laser: false,
          missile: false,
        };
        this.highScore = data.highScore ?? 0;
      }
    } catch (error) {
      console.warn('Failed to load game data from localStorage:', error);
    }
  }

  private saveToStorage(): void {
    try {
      const data: GameSaveData = {
        gold: this.gold,
        inventory: { ...this.inventory },
        highScore: this.highScore,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save game data to localStorage:', error);
    }
  }
}

// 导出单例
export const gameStore = GameStore.getInstance();
