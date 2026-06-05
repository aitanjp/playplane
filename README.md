# Shoot Em Up - 打飞机游戏

一款基于 Phaser 3 开发的竖版射击游戏（Shoot 'Em Up），使用 TypeScript 编写，Vite 构建。所有游戏素材（飞机、子弹、背景）均通过代码动态绘制，无需外部图片资源。

## 技术栈

- [Phaser 3](https://phaser.io/) - 2D 游戏框架
- [TypeScript](https://www.typescriptlang.org/) - 类型安全的 JavaScript 超集
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- [Vitest](https://vitest.dev/) - 单元测试框架

## 游戏特性

- **经典竖版射击** - 操控战机击败迎面而来的敌机
- **两种敌机类型** - 橙色宽体轰炸机、蓝色 sleek 战斗机，随机生成
- **敌机反击** - 敌机会发射白色子弹进行攻击
- **Boss 战** - 每关达到分数阈值后触发 Boss 战斗
- **商店系统** - 使用金币购买强力武器升级
  - 散弹（Shotgun）- 扇形多发子弹
  - 激光（Laser）- 可穿透多个敌人
  - 导弹（Missile）- 自动追踪敌人
- **无限子弹** - 采用对象池 + 动态扩容机制，子弹无数量限制
- **响应式设计** - 自适应屏幕尺寸，支持桌面与移动设备
- **虚拟摇杆** - 移动端触摸操控支持
- **音效管理** - 集中管理的游戏音效系统
- **代码绘制素材** - 所有飞机、子弹、特效纹理均通过 Phaser Graphics API 动态生成

## 项目结构

```
src/
├── components/         # 可复用组件
│   └── VirtualJoystick.ts
├── constants/          # 游戏常量与配置
│   ├── colors.ts
│   └── game-config.ts
├── effects/            # 视觉特效
│   └── ExplosionEffect.ts
├── entities/           # 游戏实体
│   ├── Boss.ts
│   ├── Bullet.ts           # 玩家普通子弹（蓝色）
│   ├── Enemy.ts            # 敌机（橙色/蓝色两种）
│   ├── EnemyBullet.ts      # 敌机子弹（白色）
│   ├── LaserBullet.ts      # 激光子弹（蓝色）
│   ├── MissileBullet.ts    # 追踪导弹（蓝色）
│   ├── Player.ts           # 玩家战机（粉色）
│   └── ShotgunBullet.ts    # 散弹子弹（蓝色）
├── managers/           # 游戏管理器
│   ├── EnemySpawner.ts
│   └── SoundManager.ts
├── scenes/             # Phaser 场景
│   ├── GameOverScene.ts
│   ├── GameScene.ts
│   └── ShopScene.ts
├── store/              # 游戏状态存储
│   ├── GameStore.ts
│   └── GameStore.test.ts
├── ui/                 # UI 组件
│   ├── BossHealthBar.ts
│   ├── HUD.ts
│   ├── ItemCard.ts
│   └── ShopPanel.ts
├── main.ts             # 游戏入口
├── types.ts            # 全局类型定义
└── vite-env.d.ts       # Vite 环境类型
```

## 开发脚本

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 游戏操作

| 操作 | 说明 |
|------|------|
| `↑ ↓ ← →` / `W A S D` | 移动战机 |
| `空格键` | 发射子弹（单发模式） |
| 鼠标/触摸拖拽 | 移动战机（支持虚拟摇杆） |

## 配置说明

游戏数值集中在 `src/constants/game-config.ts` 中管理，包括：

- 玩家移动速度、初始生命值、无敌时间
- 敌机生成间隔、金币与分数奖励
- Boss 触发分数阈值、生命值成长
- 道具价格与属性参数

## 视觉设计

- **玩家战机**：粉色战斗机，V 型机翼，带驾驶舱与双引擎火焰
- **敌机**：橙色宽体轰炸机、蓝色 sleek 战斗机
- **玩家子弹**：蓝色圆点带光晕
- **敌机子弹**：白色圆点
- **背景**：深灰色（`#3a3a3a`），中央带白色跑道虚线
- **Boss**：紫色大型机体

## 许可证

MIT
