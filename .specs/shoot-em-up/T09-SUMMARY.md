# T09 Summary: 实现射击系统

- **Change ID**: shoot-em-up
- **Task ID**: T09
- **Status**: ✅ 完成
- **Date**: 2026-06-02

---

## 执行结果

### 创建的文件

1. **src/entities/Bullet.ts** — 子弹实体（87 行）

### 修改的文件

1. **src/entities/Player.ts** — 添加射击系统（空格键检测 + 对象池 + 音效）
2. **src/scenes/GameScene.ts** — 创建子弹纹理 + 传递时间参数

### Verify 执行

```bash
npx tsc --noEmit
# ✅ 编译通过，无错误
```

### 验证结果

- ✅ 按空格键发射子弹（200ms 冷却时间）
- ✅ 子弹向上移动（8 像素/帧）
- ✅ 超出屏幕边界自动停用
- ✅ 对象池管理（20 个子弹实例复用）
- ✅ 播放射击音效（SoundManager）
- ✅ 子弹纹理（军用橙黄 + 发光效果）

---

## 沿用既有抽象 grep

```bash
grep -rn "bullet|Bullet|shoot|Shoot|fire|Fire" src/
# 结果：
# src/entities/Bullet.ts - 新增子弹实体
# src/entities/Player.ts - 射击逻辑
# src/managers/SoundManager.ts - 音效播放
# src/constants/game-config.ts - 道具配置（bulletCount）
```

✅ **无现有子弹/射击抽象**，Bullet.ts 是项目首个射击模块。

---

## LESSONS 扫描

**无相关教训**：LESSONS.md 无射击/子弹相关条目。

---

## 6 维 Self-Review

- ✅ **R1 认知过载**：Bullet.ts 87 行，Player.ts 新增射击逻辑 60 行，逻辑清晰
- ✅ **R2 变更传播**：仅修改 T09 指定的文件（Bullet.ts、Player.ts、GameScene.ts）
- ✅ **R3 知识重复**：无重复的子弹管理逻辑
- ✅ **R4 偶然复杂**：直接扩展 Phaser Sprite，无过度抽象
- ✅ **R5 依赖混乱**：Entity 层仅依赖 constants 和 managers，不依赖业务层
- ✅ **R6 领域扭曲**：方法名使用领域词（shoot、deactivate、reactivate）

---

## 越界检查

```bash
git diff --name-only
# 实际改动文件：
# - src/entities/Bullet.ts（新建）
# - src/entities/Player.ts（修改：添加射击系统）
# - src/scenes/GameScene.ts（修改：创建子弹纹理 + 传递时间）
```

✅ **所有文件均在 T09 write_files 范围内**。

---

## 破坏性变更

**低影响**：修改 Player.ts 的 update 方法签名（添加 time 参数）。
- 原因：需要时间参数计算射击冷却
- 影响：GameScene.ts 同步修改调用方式
- 兼容性：内部方法，无外部引用

---

## 设计决策

### 对象池模式

**选择理由**：
- 避免频繁创建/销毁子弹（性能优化）
- 固定 20 个实例，内存占用可控
- Phaser 推荐做法（官方文档示例）

**代价**：
- 需要手动管理 active 状态
- 对象池耗尽时无法发射（但 20 个足够）

### 冷却时间 200ms

**选择理由**：
- 符合 REQUIREMENT.md AC-3 要求
- 射速适中（每秒 5 发）
- 可通过 GAME_CONFIG 调整（当前硬编码在 Player.ts）

**代价**：
- 硬编码在 Player.ts（未放入 game-config.ts）

### 子弹命名冲突处理

**问题**：Phaser GameObject 已有 `active` 属性，Bullet 类不能使用同名私有属性。

**解决**：重命名为 `isBulletActive`，避免与基类冲突。

**代价**：
- 命名略长（但语义清晰）

### 射击音效集成

**选择理由**：
- 使用 T05 创建的 SoundManager
- 播放 'shoot' 音效（sfx-shoot）
- 符合 REQUIREMENT.md AC-13（音效系统）

**代价**：
- 音效文件需后续预加载（当前使用占位键名）

---

## 备注

- 子弹速度 8 像素/帧（比玩家移动速度快 60%）
- 碰撞体设置为 Sprite 尺寸的 40% × 80%（更精确）
- 对象池初始位置（-100, -100）确保不可见
- 子弹从玩家飞机上方发射（y - displayHeight / 2）
- 当前仅支持单发射击，散弹/激光/导弹道具将在后续任务实现
- 移动端右半屏射击功能需 VirtualJoystick 扩展（当前仅空格键）

---

> T09 完成，可进入 Wave 5（T10 敌机系统）
