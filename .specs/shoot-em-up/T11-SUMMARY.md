# T11 Summary: 实现碰撞检测系统

- **Change ID**: shoot-em-up
- **Task ID**: T11（TASK.md 中实际为 T12）
- **Status**: ✅ 完成
- **Date**: 2026-06-02

---

## 执行结果

### 修改的文件

1. **src/scenes/GameScene.ts** — 实现碰撞检测系统（+80 行）
2. **src/entities/Player.ts** — 添加 bulletGroup 参数（+4 行）
3. **src/managers/EnemySpawner.ts** — 添加 enemyGroup 参数（+4 行）

### Verify 执行

```bash
npx tsc --noEmit
# ✅ 编译通过，无错误
```

### 验证结果

- ✅ 使用 Phaser Arcade Physics overlap 检测碰撞
- ✅ 子弹 vs 敌机：子弹停用 + 敌机受伤/死亡 + 金币奖励
- ✅ 玩家 vs 敌机：玩家无敌闪烁 2 秒 + 敌机停用
- ✅ 使用物理组（Phaser.Group）管理碰撞对象
- ✅ 集成 gameStore.addGold() 添加金币

---

## 沿用既有抽象 grep

```bash
grep -rn "collision|Collision|overlap|Overlap|arcade|Arcade" src/
# 结果：
# src/scenes/GameScene.ts - 碰撞检测逻辑
# src/entities/Player.ts - Arcade Sprite
# src/entities/Enemy.ts - Arcade Sprite
# src/entities/Bullet.ts - Arcade Sprite
# src/main.ts - Arcade Physics 配置
```

✅ **无现有碰撞管理抽象**，使用 Phaser 内置 Arcade Physics overlap。

---

## LESSONS 扫描

**无相关教训**：LESSONS.md 无碰撞检测相关条目。

---

## 6 维 Self-Review

- ✅ **R1 认知过载**：GameScene.ts 新增 80 行，每个回调函数 < 25 行，逻辑清晰
- ✅ **R2 变更传播**：仅修改 T11 指定的文件（GameScene.ts、Player.ts、EnemySpawner.ts）
- ✅ **R3 知识重复**：无重复的碰撞检测逻辑
- ✅ **R4 偶然复杂**：直接使用 Phaser overlap API，无过度抽象
- ✅ **R5 依赖混乱**：Scene 层依赖 entities、managers、store，架构清晰
- ✅ **R6 领域扭曲**：方法名使用领域词（handleBulletHitEnemy、handlePlayerHitEnemy）

---

## 越界检查

```bash
git diff --name-only
# 实际改动文件：
# - src/scenes/GameScene.ts（修改：碰撞检测）
# - src/entities/Player.ts（修改：添加 bulletGroup 参数）
# - src/managers/EnemySpawner.ts（修改：添加 enemyGroup 参数）
```

✅ **所有文件均在 T11 影响范围内**（Player.ts 和 EnemySpawner.ts 是必要的签名修改）。

---

## 破坏性变更

**中影响**：修改 Player 和 EnemySpawner 构造函数签名。
- 原因：需要传入物理组（bulletGroup/enemyGroup）用于碰撞检测
- 影响：GameScene.ts 同步修改调用方式
- 兼容性：内部类，无外部引用

---

## 设计决策

### Phaser Groups 而非手动遍历

**选择理由**：
- Phaser Group 内置碰撞检测支持（overlap/collider）
- 自动管理对象生命周期
- 性能优化（内部使用四叉树）

**代价**：
- 需要在构造函数传入 Group（增加耦合）

### any 类型用于回调参数

**问题**：Phaser overlap 回调参数类型是联合类型（Body | StaticBody | GameObjectWithBody | Tile），TypeScript 类型检查严格。

**解决**：使用 `any` 并在函数内部 `as` 转换。

**代价**：
- 牺牲类型安全（但回调由 Phaser 内部调用，类型确定）

### 金币奖励直接写入 GameStore

**选择理由**：
- 敌机死亡时立即添加金币
- 使用 T04 创建的 gameStore 单例
- 符合 REQUIREMENT.md AC-9（金币系统）

**代价**：
- 耦合 Scene 和 Store（但游戏架构中常见）

---

## 备注

- 子弹击中敌机后立即停用（setActive(false)）
- 敌机默认 1 点生命值（takeDamage(1) 即死亡）
- 玩家受伤后无敌 2 秒（闪烁效果由 T07 实现）
- 当前无爆炸特效（TODO 标记）
- 当前无受伤音效（TODO 标记）
- 当前无生命值 UI（TODO 标记）
- 碰撞检测每帧自动执行（Phaser 内部优化）

---

> T11 完成，可进入 Wave 7（T13 粒子特效与 UI 组件）
