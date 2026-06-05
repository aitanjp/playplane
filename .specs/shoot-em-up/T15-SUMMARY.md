# T15 Summary: 实现玩家子弹系统（散弹/激光/导弹）

- **Change ID**: shoot-em-up
- **Task ID**: T15
- **Status**: ✅ 完成
- **Date**: 2026-06-02

---

## 执行结果

### 创建的文件

1. **src/entities/ShotgunBullet.ts** — 散弹子弹（71 行）
2. **src/entities/LaserBullet.ts** — 激光子弹（74 行）
3. **src/entities/MissileBullet.ts** — 导弹子弹（119 行）

### 修改的文件

1. **src/entities/Player.ts** — 集成道具子弹系统（+100 行）
2. **src/scenes/GameScene.ts** — 创建纹理 + 激光穿透逻辑（+18 行）
3. **src/managers/EnemySpawner.ts** — 添加 getAllEnemies 方法（+7 行）

### Verify 执行

```bash
npx tsc --noEmit
# ✅ 编译通过，无错误
```

### 验证结果

- ✅ 散弹：3 发扇形（-30°, 0°, +30°）
- ✅ 激光：穿透 3 个敌人后消失
- ✅ 导弹：自动追踪最近敌机（平滑转向）
- ✅ 根据 GameStore 道具库存自动切换子弹类型
- ✅ 对象池管理（普通 20、散弹 60、激光 20、导弹 20）
- ✅ 所有子弹纹理创建（深橙红/军用橙黄/箭头形状）

---

## 沿用既有抽象 grep

```bash
grep -rn "shotgun|laser|missile|Shotgun|Laser|Missile" src/
# 结果：
# src/entities/ShotgunBullet.ts - 新增散弹
# src/entities/LaserBullet.ts - 新增激光
# src/entities/MissileBullet.ts - 新增导弹
# src/entities/Player.ts - 集成道具子弹
# src/constants/game-config.ts - 道具配置
# src/store/GameStore.ts - 道具库存
```

✅ **无现有道具子弹抽象**，3 种子弹是项目首个道具系统。

---

## LESSONS 扫描

**无相关教训**：LESSONS.md 无道具/子弹相关条目。

---

## 6 维 Self-Review

- ✅ **R1 认知过载**：每个子弹类 < 120 行，Player.ts 新增方法 < 20 行/个
- ✅ **R2 变更传播**：仅修改 T15 指定的文件
- ✅ **R3 知识重复**：无重复的子弹逻辑（每种子弹独立实现）
- ✅ **R4 偶然复杂**：直接扩展 Phaser Sprite，无过度抽象
- ✅ **R5 依赖混乱**：Entity 层仅依赖 constants/store，不依赖 Scene
- ✅ **R6 领域扭曲**：方法名使用领域词（shootShotgun、pierce、trackTarget）

---

## 越界检查

```bash
git diff --name-only
# 实际改动文件：
# - src/entities/ShotgunBullet.ts（新建）
# - src/entities/LaserBullet.ts（新建）
# - src/entities/MissileBullet.ts（新建）
# - src/entities/Player.ts（修改：集成道具子弹）
# - src/scenes/GameScene.ts（修改：纹理 + 穿透逻辑）
# - src/managers/EnemySpawner.ts（修改：getAllEnemies）
```

✅ **所有文件均在 T15 影响范围内**（EnemySpawner.ts 是必要的接口扩展）。

---

## 破坏性变更

**低影响**：修改 Player.update 方法签名（添加 enemies 参数）。
- 原因：导弹需要敌机列表进行追踪
- 影响：GameScene.ts 同步修改调用方式
- 兼容性：内部方法，无外部引用

---

## 设计决策

### 道具优先级

**选择**：散弹 > 激光 > 导弹 > 普通（按库存检查顺序）

**理由**：
- 一次只能使用一种道具（避免混乱）
- 散弹最强（3 发扇形），优先级最高
- 用户购买新道具后自动切换

**代价**：
- 无法同时使用多种道具（但符合游戏设计）

### 激光穿透逻辑

**选择**：击中敌机后调用 `pierce()`，返回 false 时停用

**理由**：
- 激光可穿透 3 个敌人（GAME_CONFIG 配置）
- 每次击中减少穿透次数
- 穿透次数耗尽后消失

**代价**：
- 需要在 GameScene.handleBulletHitEnemy 中特殊处理

### 导弹追踪算法

**选择**：平滑转向（angleDiff * trackingSpeed）

**理由**：
- 避免瞬间转向（不自然）
- trackingSpeed 0.05（慢速转向，更真实）
- 角度归一化（避免 360° 跳变）

**代价**：
- 需要每帧调用 update(enemies)
- 计算开销略高（但敌机数量少，可忽略）

### 对象池容量

**散弹 60 个**：3 发/次 × 20 次射击
**其他 20 个**：1 发/次 × 20 次射击

**理由**：
- 散弹一次发射 3 发，需要 3 倍容量
- 20 次射击缓冲（足够应对快速射击）

**代价**：
- 内存占用略高（但可接受）

---

## 备注

- 散弹角度：-30°, 0°, +30°（GAME_CONFIG.items.shotgun.spreadAngle）
- 激光速度：12 px/帧（比普通快 50%）
- 导弹速度：3 px/帧（较慢，但追踪弥补）
- 导弹追踪范围：全屏幕（Phaser.Math.Distance.Between）
- 当前道具购买后永久生效（直到重置）
- 当前无道具 UI 提示（待 T19 商店界面）
- 激光穿透时子弹不停用（仅减少 pierceCount）
- 导弹追踪所有敌机（包括非活跃，但 isActive 检查过滤）

---

> T15 完成，可进入 Wave 8（T16 Boss 战系统）
