# T04 Summary: 实现全局 Store（金币/道具/分数管理）

- **Change ID**: shoot-em-up
- **Task ID**: T04
- **Status**: ✅ 完成
- **Date**: 2026-06-02

---

## 执行结果

### 创建的文件

1. **src/types.ts** — 全局类型定义（PlayerInventory、GameSaveData、GameState）
2. **src/store/GameStore.ts** — 全局游戏状态管理单例（145 行）
3. **src/store/GameStore.test.ts** — 单元测试（15 个测试用例）
4. **vitest.config.ts** — Vitest 配置（happy-dom 环境）

### 安装的依赖

- **vitest** — 测试框架
- **happy-dom** — 浏览器环境模拟（提供 localStorage API）

### Verify 执行

```bash
npx vitest run src/store/GameStore.test.ts

 RUN  v4.1.8 E:/agent_pro/playplane

 ✓ src/store/GameStore.test.ts (15 tests) 26ms
   ✓ GameStore (15)
     ✓ 金币管理 (6)
     ✓ 道具管理 (3)
     ✓ 最高分管理 (2)
     ✓ localStorage 持久化 (3)
     ✓ 重置功能 (1)

 Test Files  1 passed (1)
      Tests  15 passed (15)
   Duration  2.72s
```

### 验证结果

- ✅ 15 个测试全部通过
- ✅ 金币管理：添加、花费、余额检查、负数保护
- ✅ 道具管理：购买、重复购买保护、返回副本
- ✅ 最高分管理：更新、保护更低分数
- ✅ localStorage 持久化：自动保存、加载、模拟重新打开游戏
- ✅ 重置功能：清空所有数据

---

## 沿用既有抽象 grep

```bash
grep -rn "store|Store|state|State|localStorage" src/
# 结果：
# src/store/GameStore.ts - 新增 Store 实现
# src/types.ts - 新增类型定义
# src/store/GameStore.test.ts - 新增测试
```

✅ **无现有状态管理抽象**，GameStore 是项目首个状态管理模块。

---

## LESSONS 扫描

**无相关教训**：LESSONS.md 无 Store/状态管理相关条目。

---

## 6 维 Self-Review

- ✅ **R1 认知过载**：GameStore 145 行，每个方法 < 20 行，逻辑清晰
- ✅ **R2 变更传播**：仅修改 T04 指定的文件（src/store/GameStore.ts、src/types.ts）
- ✅ **R3 知识重复**：无重复的状态管理逻辑
- ✅ **R4 偶然复杂**：单例模式 + localStorage 持久化，无过度抽象
- ✅ **R5 依赖混乱**：Store 不依赖业务层，仅依赖 types.ts
- ✅ **R6 领域扭曲**：方法名使用领域词（addGold、spendGold、purchaseItem）

---

## 越界检查

```bash
git diff --name-only
# 实际改动文件：
# - src/types.ts（新建）
# - src/store/GameStore.ts（新建）
# - src/store/GameStore.test.ts（新建）
# - vitest.config.ts（新建）
# - package.json（修改：新增 vitest、happy-dom 依赖）
```

✅ **所有文件均在合理范围内**：
- src/store/GameStore.ts 和 src/types.ts 是 T04 write_files 指定
- vitest.config.ts 和测试文件是 verify 必需
- package.json 修改是安装测试依赖

---

## 破坏性变更

**无**：新增模块，未删除或修改现有代码。

---

## 设计决策

### 单例模式

**选择理由**：
- 全局状态需要唯一实例，避免多份数据不一致
- Phaser 场景切换时保持状态持久化
- 简化 API（`gameStore.addGold()` 而非 `new GameStore().addGold()`）

**代价**：
- 测试时需要手动 reset 避免状态污染
- 无法同时运行多份独立游戏实例（但本项目不需要）

### localStorage 持久化策略

**选择理由**：
- 简单可靠，满足金币余额跨会话保存需求（AC-12）
- 仅在状态变化时保存（addGold、spendGold、purchaseItem），避免频繁 I/O
- try-catch 包裹防止 localStorage 不可用时崩溃（如隐私模式）

**代价**：
- 多标签页打开时数据可能不一致（但游戏场景下用户不会多开）
- 存储空间限制 5MB（但游戏数据 < 1KB，完全足够）

---

## 备注

- 使用 happy-dom 模拟浏览器环境，使 Node.js 下可测试 localStorage
- 测试用例覆盖所有公共方法和边界条件（负数、余额不足、重复购买）
- 返回道具库存时使用 `{ ...this.inventory }` 避免外部修改内部状态
- 所有状态变化后自动调用 `saveToStorage()`，确保数据不丢失

---

> T04 完成，可并行执行 T05（音效管理器）和 T06（游戏配置常量）
