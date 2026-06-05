# T06 Summary: 创建游戏配置常量

- **Change ID**: shoot-em-up
- **Task ID**: T06
- **Status**: ✅ 完成
- **Date**: 2026-06-02

---

## 执行结果

### 创建的文件

1. **src/constants/game-config.ts** — 游戏配置常量（87 行）

### Verify 执行

```bash
npx tsc --noEmit
# ✅ 编译通过，无错误
```

### 验证结果

- ✅ game-config.ts 包含所有可配置数值（玩家、敌机、Boss、道具、音效）
- ✅ 类型安全（使用 `as const` 和导出类型）
- ✅ 所有值源自 .specs/CONTEXT.md 默认行为表
- ✅ 集中管理，便于后续平衡性调优

---

## 沿用既有抽象 grep

```bash
grep -rn "config|Config|constant|CONSTANT|速度|间隔|奖励" src/
# 结果：
# src/constants/game-config.ts - 新增游戏配置常量
# src/constants/colors.ts - 颜色常量（T02 创建）
```

✅ **无现有游戏配置抽象**，game-config.ts 是项目首个数值配置模块。

---

## LESSONS 扫描

**无相关教训**：LESSONS.md 无配置常量相关条目。

---

## 6 维 Self-Review

- ✅ **R1 认知过载**：game-config.ts 87 行，结构清晰（按模块分组）
- ✅ **R2 变更传播**：仅修改 T06 指定的文件（src/constants/game-config.ts）
- ✅ **R3 知识重复**：无重复的数值定义
- ✅ **R4 偶然复杂**：直接导出常量对象，无过度抽象
- ✅ **R5 依赖混乱**：constants 层不依赖业务层
- ✅ **R6 领域扭曲**：变量名使用领域词（moveSpeed、spawnInterval、goldReward）

---

## 越界检查

```bash
git diff --name-only
# 实际改动文件：
# - src/constants/game-config.ts（新建）
```

✅ **所有文件均在 T06 write_files 范围内**。

---

## 破坏性变更

**无**：新增模块，未删除或修改现有代码。

---

## 配置清单

### 玩家配置（4 项）
- `moveSpeed`: 5 像素/帧
- `initialLives`: 3
- `invincibleDuration`: 2000ms
- `spawnPosition`: { x: 0.5, y: 0.9 }

### 敌机配置（5 项）
- `spawnInterval`: 2000ms
- `intervalDecreasePerLevel`: 100ms
- `minSpawnInterval`: 500ms
- `goldReward`: 10
- `scoreReward`: 100

### Boss 配置（5 项）
- `firstLevelScoreThreshold`: 1000
- `scoreThresholdIncreasePerLevel`: 500
- `goldRewardMultiplier`: 8
- `baseHealth`: 100
- `healthIncreasePerLevel`: 50

### 道具配置（3 种 × 2-3 属性）
- **散弹**: price 100, bulletCount 3, spreadAngle 30°
- **激光**: price 150, pierceCount 3
- **导弹**: price 200, trackingSpeed 3

### 音效配置（1 项）
- `defaultVolume`: 0.8

---

## 备注

- 使用 `as const` 确保类型推断为字面量类型（而非 number）
- 导出 `GameConfig` 类型供其他模块使用
- 所有数值集中在一个文件，后续平衡性调优只需修改此文件
- 注释标明单位（毫秒、像素/帧、金币等），避免混淆
- 关卡 duration 字段注释掉（当前使用分数模式，未使用时间模式）

---

> T06 完成，Wave 2 全部完成！可进入 Wave 3（T07/T08 并行执行）
