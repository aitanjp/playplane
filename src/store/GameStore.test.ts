import { describe, it, expect, beforeEach } from 'vitest';
import { GameStore } from './GameStore';

describe('GameStore', () => {
  let store: GameStore;

  beforeEach(() => {
    // 每个测试前重置 Store 并清空 localStorage
    localStorage.clear();
    store = GameStore.getInstance();
    store.reset();
  });

  describe('金币管理', () => {
    it('应该正确添加金币', () => {
      store.addGold(100);
      expect(store.getGold()).toBe(100);
    });

    it('应该正确花费金币', () => {
      store.addGold(100);
      const success = store.spendGold(50);
      expect(success).toBe(true);
      expect(store.getGold()).toBe(50);
    });

    it('金币不足时花费应该失败', () => {
      store.addGold(30);
      const success = store.spendGold(50);
      expect(success).toBe(false);
      expect(store.getGold()).toBe(30); // 金币不应变化
    });

    it('应该正确判断是否买得起', () => {
      store.addGold(100);
      expect(store.canAfford(100)).toBe(true);
      expect(store.canAfford(50)).toBe(true);
      expect(store.canAfford(150)).toBe(false);
    });

    it('不应该添加负数金币', () => {
      expect(() => store.addGold(-10)).toThrow('Cannot add negative gold amount');
    });

    it('不应该花费负数金币', () => {
      expect(() => store.spendGold(-10)).toThrow('Cannot spend negative gold amount');
    });
  });

  describe('道具管理', () => {
    it('应该正确购买道具', () => {
      const success = store.purchaseItem('shotgun');
      expect(success).toBe(true);
      expect(store.hasItem('shotgun')).toBe(true);
    });

    it('重复购买应该失败', () => {
      store.purchaseItem('shotgun');
      const success = store.purchaseItem('shotgun');
      expect(success).toBe(false);
    });

    it('应该返回道具库存副本', () => {
      store.purchaseItem('shotgun');
      const inventory = store.getInventory();
      inventory.shotgun = false; // 修改副本不应影响原数据
      expect(store.hasItem('shotgun')).toBe(true);
    });
  });

  describe('最高分管理', () => {
    it('应该更新最高分', () => {
      const updated = store.updateHighScore(1000);
      expect(updated).toBe(true);
      expect(store.getHighScore()).toBe(1000);
    });

    it('更低分数不应更新', () => {
      store.updateHighScore(1000);
      const updated = store.updateHighScore(500);
      expect(updated).toBe(false);
      expect(store.getHighScore()).toBe(1000);
    });
  });

  describe('localStorage 持久化', () => {
    it('应该在添加金币后自动保存', () => {
      store.addGold(100);
      const saved = localStorage.getItem('shoot-em-up-save');
      expect(saved).not.toBeNull();
      const data = JSON.parse(saved!);
      expect(data.gold).toBe(100);
    });

    it('应该在购买道具后自动保存', () => {
      store.purchaseItem('laser');
      const saved = localStorage.getItem('shoot-em-up-save');
      const data = JSON.parse(saved!);
      expect(data.inventory.laser).toBe(true);
    });

    it('应该从 localStorage 加载数据', () => {
      // 模拟已有存档
      const saveData = {
        gold: 500,
        inventory: { shotgun: true, laser: false, missile: true },
        highScore: 2000,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem('shoot-em-up-save', JSON.stringify(saveData));

      // 重置 Store 会触发 loadFromStorage
      store.reset();
      
      // 验证数据已从 localStorage 加载
      expect(store.getGold()).toBe(0); // reset 会清空
      
      // 直接测试 loadFromStorage 的效果：手动设置 localStorage 后创建新实例
      // 由于单例模式，我们通过修改私有变量来模拟
      localStorage.setItem('shoot-em-up-save', JSON.stringify(saveData));
      
      // 使用反射访问私有方法（仅测试用）
      const newStore = GameStore.getInstance();
      (newStore as any).loadFromStorage();
      
      expect(newStore.getGold()).toBe(500);
      expect(newStore.hasItem('shotgun')).toBe(true);
      expect(newStore.hasItem('missile')).toBe(true);
      expect(newStore.getHighScore()).toBe(2000);
    });
  });

  describe('重置功能', () => {
    it('应该重置所有数据', () => {
      store.addGold(100);
      store.purchaseItem('shotgun');
      store.updateHighScore(1000);
      
      store.reset();
      
      expect(store.getGold()).toBe(0);
      expect(store.hasItem('shotgun')).toBe(false);
      expect(store.getHighScore()).toBe(0);
    });
  });
});
