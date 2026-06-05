# TASK: 打飞机射击游戏（含金币道具系统）

- **Change ID**: shoot-em-up
- **关联**: `@.specs/shoot-em-up/REQUIREMENT.md`、`@.specs/shoot-em-up/DESIGN.md`、`@.specs/shoot-em-up/UI-DESIGN.md`

---

## 波次划分

```
Wave 1 (parallel): T01[P], T02[P], T03[P]
Wave 2 (parallel): T04[P], T05[P], T06[P]   (depends on T01, T02)
Wave 3 (parallel): T07[P], T08[P]           (depends on T04, T05, T06)
Wave 4:            T09                       (depends on T07, T08)
Wave 5 (parallel): T10[P], T11[P]           (depends on T09)
Wave 6:            T12                       (depends on T10, T11)
Wave 7 (parallel): T13[P], T14[P], T15[P]   (depends on T12)
Wave 8:            T16                       (depends on T13, T14, T15)
Wave 9:            T17                       (depends on T16)
```

> 同 wave = 可并行；跨 wave = 必须顺序执行。

---

## 任务清单

### Wave 1：项目初始化

```xml
<task id="T01" parallel="true" status="done">
  <name>初始化 Phaser 3 + TypeScript + Vite 项目</name>
  <read_files>
    .specs/shoot-em-up/DESIGN.md
  </read_files>
  <write_files>
    package.json
    tsconfig.json
    vite.config.ts
    index.html
    src/main.ts
    src/game.ts
  </write_files>
  <action>
    创建 Vite + TypeScript 项目，安装 Phaser 3 依赖，配置基础游戏启动文件
  </action>
  <verify>
    pnpm install && pnpm dev
  </verify>
  <done>
    浏览器打开 localhost:5173 显示 Phaser 游戏窗口（深色背景）
  </done>
  <depends_on></depends_on>
</task>

<task id="T02" parallel="true" status="done">
  <name>创建颜色常量文件</name>
  <read_files>
    .specs/shoot-em-up/UI-DESIGN.md
  </read_files>
  <write_files>
    src/constants/colors.ts
  </write_files>
  <action>
    将 UI-DESIGN.md 的 OKLCH 颜色转换为 Phaser 兼容的 HEX 常量
  </action>
  <verify>
    npx tsc --noEmit
  </verify>
  <done>
    colors.ts 包含所有 7 个颜色常量（brand、brandDeep、bg、surface、textPrimary、textSecondary、border）
  </done>
  <depends_on></depends_on>
</task>

<task id="T03" parallel="true" status="done">
  <name>加载字体资源</name>
  <read_files>
    .specs/shoot-em-up/UI-DESIGN.md
    index.html
  </read_files>
  <write_files>
    index.html
    src/main.ts
  </write_files>
  <action>
    在 index.html 引入 Google Fonts（Rajdhani + Exo 2），配置 Phaser 字体缓存
  </action>
  <verify>
    pnpm dev && 浏览器检查字体加载
  </verify>
  <done>
    浏览器控制台无字体加载错误，Phaser 可使用 Rajdhani/Exo 2 渲染文字
  </done>
  <depends_on></depends_on>
</task>
```

### Wave 2：全局状态与音效

```xml
<task id="T04" parallel="true" status="done">
  <name>实现全局 Store（金币/道具/分数管理）</name>
  <read_files>
    .specs/shoot-em-up/DESIGN.md §决策 3
    .specs/shoot-em-up/REQUIREMENT.md AC-9/AC-12
    src/constants/colors.ts
  </read_files>
  <write_files>
    src/store/GameStore.ts
    src/types.ts
  </write_files>
  <action>
    创建 TypeScript Class 单例 Store，管理金币余额、道具库存、当前分数、关卡数，集成 localStorage 持久化
  </action>
  <verify>
    npx vitest run src/store/GameStore.test.ts
  </verify>
  <done>
    GameStore 单元测试通过（购买道具扣金币、localStorage 读写正确）
  </done>
  <depends_on>T02</depends_on>
</task>

<task id="T05" parallel="true" status="done">
  <name>实现音效管理器</name>
  <read_files>
    .specs/shoot-em-up/DESIGN.md §决策 4
    .specs/shoot-em-up/REQUIREMENT.md AC-13
  </read_files>
  <write_files>
    src/managers/SoundManager.ts
  </write_files>
  <action>
    封装 Phaser Sound Manager，提供 6 种音效播放接口（射击、敌机爆炸、Boss 爆炸、金币收集、玩家受伤、Boss 登场），支持音量调节
  </action>
  <verify>
    npx tsc --noEmit && 手动测试音效播放
  </verify>
  <done>
    SoundManager 提供 playShoot()、playExplosion() 等方法，调用后音效正常播放
  </done>
  <depends_on>T01</depends_on>
</task>

<task id="T06" parallel="true" status="done">
  <name>创建游戏配置常量</name>
  <read_files>
    .specs/CONTEXT.md 默认行为表
    .specs/shoot-em-up/REQUIREMENT.md
  </read_files>
  <write_files>
    src/constants/game-config.ts
  </write_files>
  <action>
    提取所有游戏数值为配置常量（玩家移动速度、敌机生成间隔、金币奖励、Boss 分数阈值、道具价格等）
  </action>
  <verify>
    npx tsc --noEmit
  </verify>
  <done>
    game-config.ts 包含所有可配置数值，类型安全
  </done>
  <depends_on>T02</depends_on>
</task>
```

### Wave 3：玩家飞机与输入控制

```xml
<task id="T07" parallel="true" status="done">
  <name>实现玩家飞机实体（键盘控制）</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-1
    .specs/shoot-em-up/DESIGN.md §决策 2
    src/constants/colors.ts
    src/constants/game-config.ts
  </read_files>
  <write_files>
    src/entities/Player.ts
    src/scenes/GameScene.ts
  </write_files>
  <action>
    创建玩家飞机 Sprite，实现 WASD/方向键移动（5px/帧），添加屏幕边界限制，集成 Arcade Physics 碰撞体
  </action>
  <verify>
    pnpm dev && 手动测试键盘移动
  </verify>
  <done>
    飞机可键盘移动且不超出屏幕边界（AC-1）
  </done>
  <depends_on>T01, T04, T06</depends_on>
</task>

<task id="T08" parallel="true" status="done">
  <name>实现虚拟摇杆（触屏控制）</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-2
    .specs/shoot-em-up/UI-DESIGN.md §虚拟摇杆
    src/constants/colors.ts
    src/constants/game-config.ts
  </read_files>
  <write_files>
    src/components/VirtualJoystick.ts
    src/entities/Player.ts
  </write_files>
  <action>
    创建自定义虚拟摇杆组件（Canvas 绘制 + touchmove 事件），计算触摸偏移量映射为移动方向，添加死区避免抖动
  </action>
  <verify>
    pnpm dev && 手机浏览器测试摇杆
  </verify>
  <done>
    移动端滑动摇杆飞机跟随移动，右半屏点击射击（AC-2）
  </done>
  <depends_on>T01, T06</depends_on>
</task>
```

### Wave 4：射击与子弹系统

```xml
<task id="T09" parallel="false" status="done">
  <name>实现子弹发射与对象池</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-4
    .specs/shoot-em-up/DESIGN.md §决策 6
    src/constants/colors.ts
    src/constants/game-config.ts
    src/entities/Player.ts
  </read_files>
  <write_files>
    src/entities/Bullet.ts
    src/managers/ObjectPool.ts
    src/entities/Player.ts
  </write_files>
  <action>
    创建子弹对象池，实现空格键/触屏射击，子弹向上飞行，回收出界子弹避免内存泄漏
  </action>
  <verify>
    pnpm dev && 连续射击 100 次检查性能
  </verify>
  <done>
    子弹正常发射，对象池复用正常工作（AC-4 部分）
  </done>
  <depends_on>T07, T08</depends_on>
</task>
```

### Wave 5：敌机生成与碰撞

```xml
<task id="T10" parallel="true" status="done">
  <name>实现敌机实体与对象池</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-3
    .specs/shoot-em-up/DESIGN.md §决策 2/6
    src/constants/colors.ts
    src/constants/game-config.ts
    src/managers/ObjectPool.ts
  </read_files>
  <write_files>
    src/entities/Enemy.ts
    src/managers/ObjectPool.ts
  </write_files>
  <action>
    创建敌机 Sprite，实现向下移动逻辑，集成对象池，出界后回收
  </action>
  <verify>
    npx tsc --noEmit && pnpm dev 观察敌机生成
  </verify>
  <done>
    敌机从屏幕顶部随机位置生成并向下移动
  </done>
  <depends_on>T09</depends_on>
</task>

<task id="T11" parallel="true" status="done">
  <name>实现敌机随机生成器（难度递增）</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-3
    .specs/shoot-em-up/DESIGN.md §决策 6
    src/constants/game-config.ts
    src/entities/Enemy.ts
  </read_files>
  <write_files>
    src/managers/EnemySpawner.ts
    src/scenes/GameScene.ts
  </write_files>
  <action>
    使用 Phaser Time Event 实现敌机定时生成，基础间隔 2 秒，每关减少 0.1 秒（最低 0.5 秒）
  </action>
  <verify>
    pnpm dev && 观察多关卡生成频率变化
  </verify>
  <done>
    敌机按关卡难度递增频率生成（AC-3）
  </done>
  <depends_on>T09</depends_on>
</task>
```

### Wave 6：碰撞检测与爆炸特效

```xml
<task id="T12" parallel="false" status="done">
  <name>实现碰撞检测系统</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-4/AC-5/AC-11
    .specs/shoot-em-up/DESIGN.md §决策 2
    src/entities/Player.ts
    src/entities/Enemy.ts
    src/entities/Bullet.ts
    src/store/GameStore.ts
    src/managers/SoundManager.ts
  </read_files>
  <write_files>
    src/scenes/GameScene.ts
    src/managers/CollisionManager.ts
  </write_files>
  <action>
    使用 Arcade Physics overlap 检测：子弹击中敌机（+10 金币 + 爆炸）、敌机碰撞玩家（-1 生命 + 无敌闪烁 2 秒）
  </action>
  <verify>
    pnpm dev && 手动测试碰撞
  </verify>
  <done>
    子弹击毁敌机获得金币，玩家碰撞敌机扣生命值（AC-4/AC-5/AC-11 部分）
  </done>
  <depends_on>T09, T10, T11</depends_on>
</task>
```

### Wave 7：粒子特效与 UI 组件

```xml
<task id="T13" parallel="true" status="done">
  <name>实现爆炸粒子系统</name>
  <read_files>
    .specs/shoot-em-up/UI-DESIGN.md §爆炸特效
    .specs/shoot-em-up/REQUIREMENT.md AC-4/AC-7
    src/constants/colors.ts
  </read_files>
  <write_files>
    src/effects/ExplosionEffect.ts
    src/scenes/GameScene.ts
  </write_files>
  <action>
    使用 Phaser Particle Emitter 创建橙红渐变粒子爆炸效果，敌机/Boss 爆炸时触发，150ms 扩散 + 300ms 渐隐
  </action>
  <verify>
    pnpm dev && 击毁敌机观察爆炸特效
  </verify>
  <done>
    敌机爆炸时播放橙红色粒子特效（AC-4）
  </done>
  <depends_on>T12</depends_on>
</task>

<task id="T14" parallel="true" status="done">
  <name>实现 HUD 组件（分数/金币/生命值）</name>
  <read_files>
    .specs/shoot-em-up/UI-DESIGN.md §分数面板/金币计数器/生命值指示器
    .specs/shoot-em-up/REQUIREMENT.md AC-5
    src/constants/colors.ts
    src/store/GameStore.ts
  </read_files>
  <write_files>
    src/ui/HUD.ts
    src/scenes/GameScene.ts
  </write_files>
  <action>
    创建 HUD 文本对象：顶部中央分数（Rajdhani）、右上角金币计数器（品牌色）、左上角生命值指示器（飞机剪影）
  </action>
  <verify>
    pnpm dev && 观察 HUD 渲染
  </verify>
  <done>
    HUD 正确显示分数、金币、生命值，金币收集时实时更新（AC-5）
  </done>
  <depends_on>T12</depends_on>
</task>

<task id="T15" parallel="true" status="done">
  <name>实现玩家子弹系统（散弹/激光/导弹）</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-10
    .specs/shoot-em-up/DESIGN.md §决策 3
    src/entities/Bullet.ts
    src/entities/Player.ts
    src/store/GameStore.ts
    src/constants/game-config.ts
  </read_files>
  <write_files>
    src/entities/Bullet.ts
    src/entities/ShotgunBullet.ts
    src/entities/LaserBullet.ts
    src/entities/MissileBullet.ts
    src/entities/Player.ts
  </write_files>
  <action>
    实现 3 种道具子弹：散弹（3 发扇形）、激光（穿透敌人）、导弹（自动追踪最近敌机），根据 Store 道具库存切换
  </action>
  <verify>
    pnpm dev && 购买道具后测试子弹效果
  </verify>
  <done>
    购买散弹后子弹变为扇形，激光穿透敌人，导弹追踪敌机（AC-10）
  </done>
  <depends_on>T12</depends_on>
</task>
```

### Wave 8：Boss 战系统

```xml
<task id="T16" parallel="false" status="done">
  <name>实现 Boss 实体与战斗逻辑</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-6/AC-7
    .specs/shoot-em-up/UI-DESIGN.md §Boss 血条
    src/constants/colors.ts
    src/constants/game-config.ts
    src/store/GameStore.ts
    src/managers/SoundManager.ts
  </read_files>
  <write_files>
    src/entities/Boss.ts
    src/scenes/GameScene.ts
    src/ui/BossHealthBar.ts
  </write_files>
  <action>
    创建 Boss Sprite（更大尺寸 + 更高 HP），实现分数阈值触发（1000 分 + 每关 +500 分），Boss 血条 UI，Boss 爆炸奖励 80 金币
  </action>
  <verify>
    pnpm dev && 累计分数触发 Boss 战
  </verify>
  <done>
    分数达到阈值 Boss 登场，击败后获得 80 金币并进入结算界面（AC-6/AC-7）
  </done>
  <depends_on>T13, T14, T15</depends_on>
</task>
```

### Wave 9：结算界面与道具商店

```xml
<task id="T17" parallel="false" status="done">
  <name>实现结算界面与道具商店</name>
  <read_files>
    .specs/shoot-em-up/REQUIREMENT.md AC-8/AC-9/AC-10
    .specs/shoot-em-up/UI-DESIGN.md §按钮/道具卡片
    src/constants/colors.ts
    src/store/GameStore.ts
    src/constants/game-config.ts
  </read_files>
  <write_files>
    src/scenes/ShopScene.ts
    src/ui/ShopPanel.ts
    src/ui/ItemCard.ts
    src/ui/BuyButton.ts
  </write_files>
  <action>
    创建 ShopScene，显示本关得分、获得金币、总金币、3 种道具卡片（散弹 100/激光 150/导弹 200），实现购买逻辑（扣金币 + 更新 Store + 持久化）
  </action>
  <verify>
    pnpm dev && 手动测试购买流程
  </verify>
  <done>
    结算界面显示完整信息，可购买道具且金币正确扣除，下一关道具生效（AC-8/AC-9/AC-10）
  </done>
  <depends_on>T16</depends_on>
</task>
```

---

## 状态字段说明

- `status="pending"` — 未开始
- `status="in_progress"` — 进行中
- `status="done"` — 已完成（verify 通过）
- `status="blocked"` — 阻塞（必须在「阻塞日志」记录）

---

## 阻塞日志

| 任务 | 阻塞原因 | 待人工决策项 | 时间 |
|---|---|---|---|
|  |  |  |  |

---

## Fix 任务（来自 REVIEW / INTEGRATION）

> 此区域由 review/integration 阶段自动追加，编号 `T-FIX-XX`。

```xml
<!-- 占位 -->
```
