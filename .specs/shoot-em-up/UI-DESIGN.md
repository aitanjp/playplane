---
name: shoot-em-up
description: 军事硬核射击游戏的视觉语言 — 冷峻金属质感、战场硝烟氛围、军用 HUD 风格

# 所有颜色用 OKLCH。Canvas 渲染时需转换为 RGB/HEX。
colors:
  brand: "oklch(75% 0.18 75)" # 军用橙黄（金币、按钮高亮、警告）
  brand-deep: "oklch(60% 0.20 70)" # 深橙红（爆炸核心、危险提示）
  bg: "oklch(18% 0.02 260)" # 深军灰蓝（游戏背景）
  surface: "oklch(25% 0.03 260)" # 面板背景（半透明）
  text-primary: "oklch(85% 0.02 260)" # 冷灰白（主文字、分数）
  text-secondary: "oklch(65% 0.03 260)" # 中灰色（次要文字、标签）
  text-tertiary: "oklch(50% 0.02 260)" # 深灰色（禁用状态、辅助信息）
  border: "oklch(35% 0.04 260)" # 金属边框色

typography:
  display:
    fontFamily: "Rajdhani, 'Courier New', monospace"
    fontSize: "clamp(2.5rem, 7vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1
    italic: false
  headline:
    fontFamily: "Rajdhani, 'Courier New', monospace"
    fontSize: "clamp(1.8rem, 5vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.1
    italic: false
  title:
    fontFamily: "Rajdhani, 'Courier New', monospace"
    fontSize: "clamp(1.4rem, 4vw, 2rem)"
    fontWeight: 600
    lineHeight: 1.2
    italic: false
  body:
    fontFamily: "Exo 2, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  body-lead:
    fontFamily: "Exo 2, 'Segoe UI', sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.5
  supporting:
    fontFamily: "Exo 2, 'Segoe UI', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Rajdhani, 'Courier New', monospace"
    fontWeight: 600
    textTransform: uppercase
    letterSpacing: "0.08em"
  micro-label:
    fontFamily: "Exo 2, 'Segoe UI', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    textTransform: uppercase
    letterSpacing: "0.05em"
  mono:
    fontFamily: "'Courier New', monospace"
    fontSize: "0.875rem"

spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  xl: "48px"
  "2xl": "80px"
  "3xl": "120px"

rounded:
  none: "0"
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "16px"

motion:
  ease-out: "cubic-bezier(0.16, 1, 0.3, 1)"
  ease-out-quint: "cubic-bezier(0.22, 1, 0.36, 1)"
  duration-fast: "150ms"
  duration-base: "300ms"
  duration-slow: "600ms"

shadow:
  hover-lift: "0 4px 24px -4px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.06)"
  card-lifted: "0 20px 40px rgba(0,0,0,0.08)"
  accent-glow: "0 0 20px oklch(75% 0.18 75 / 0.3)"
---

# UI Design: 打飞机射击游戏（军事硬核）

## 1. 美学北极星

> 冷峻的战场视觉语言：深军灰蓝背景上，金属质感的 HUD 面板显示分数和状态，军用橙黄色高亮关键交互（金币、按钮、警告），爆炸时橙红色粒子火花四溅，整体呈现经典街机射击游戏的沉浸感和打击感。

### v0 确认摸路

- **已确认的假设**：
  - 游戏画面 9:16 竖屏比例，适配桌面和移动端
  - UI 面板使用半透明深色背景（模拟军用仪表板）
  - 字体使用 Rajdhani（标题）+ Exo 2（正文），均非 AI slop 默认字体
  - 爆炸特效使用橙红渐变粒子，非纯灰色
- **用户指出的偏差**：无（v0 已通过）

## 2. 4 个决策问题

- **目的**：为射击游戏提供沉浸式战场视觉体验，核心动作是操控飞机射击、躲避敌机、收集金币、购买道具
- **调性**：军事硬核（Military Hardcore）
- **约束**：Phaser 3 Canvas 渲染（CSS tokens 需映射为 Canvas 绘制参数）、60 FPS 性能预算、移动端触屏适配
- **差异化**：爆炸粒子系统的金属火花飞溅效果 + HUD 界面的军用仪表板风格

## 3. 颜色系统

### Primary

- **军用橙黄** `oklch(75% 0.18 75)`：用于金币图标、购买按钮、分数高亮、警告提示。**绝不用于**背景或大面积填充。

### Secondary

- **深橙红** `oklch(60% 0.20 70)`：用于爆炸核心颜色、Boss 血条、危险提示（生命值低）。**绝不用于**常规 UI 元素。

### Neutral

- **深军灰蓝** `oklch(18% 0.02 260)`：游戏主背景（Canvas 填充色）
- **面板灰** `oklch(25% 0.03 260)`：结算界面、商店面板背景
- **冷灰白** `oklch(85% 0.02 260)`：主文字、分数显示、按钮文字
- **中灰** `oklch(65% 0.03 260)`：次要文字、标签、道具描述
- **深灰** `oklch(50% 0.02 260)`：禁用状态、辅助信息
- **金属边框** `oklch(35% 0.04 260)`：面板边框、按钮边框

### 命名规则

- **The One Voice Rule**：主强调色只有军用橙黄 1 个
- **The Tinted Neutral Rule**：所有中性色含 chroma（带微弱蓝调 260），不用纯灰

### Canvas 颜色映射

```typescript
// 开发时需将 OKLCH 转换为 Phaser 兼容的 HEX/RGB
const COLORS = {
  brand: 0xFFB830,      // oklch(75% 0.18 75) ≈ #FFB830
  brandDeep: 0xCC5500,  // oklch(60% 0.20 70) ≈ #CC5500
  bg: 0x1A1F2E,         // oklch(18% 0.02 260) ≈ #1A1F2E
  surface: 0x2A3040,    // oklch(25% 0.03 260) ≈ #2A3040
  textPrimary: 0xD9DDE6, // oklch(85% 0.02 260) ≈ #D9DDE6
  textSecondary: 0x8A90A0, // oklch(65% 0.03 260) ≈ #8A90A0
  border: 0x4A5060,     // oklch(35% 0.04 260) ≈ #4A5060
};
```

## 4. 字体系统

- **Display/Headline**：`Rajdhani`（军事科技风格，棱角分明，适合分数和标题）。**为什么不用 Inter/Roboto**：Rajdhani 具有明显的军事/科技属性，符合军事硬核调性，且不在 AI slop 禁用列表。
- **Body/UI**：`Exo 2`（未来感无衬线，几何感强，与 Rajdhani 形成层次区分）
- **Mono**：`Courier New`（代码风格，用于调试信息、帧率显示）

### 层次表

| 角色 | 字体 | 字号 | 字重 | 行高 | 备注 |
|---|---|---|---|---|---|
| Display（分数） | Rajdhani | clamp(2.5rem, 7vw, 4.5rem) | 700 | 1 | 屏幕顶部中央 |
| Headline（Boss 登场） | Rajdhani | clamp(1.8rem, 5vw, 3rem) | 600 | 1.1 | 屏幕中央警告 |
| Title（关卡标题） | Rajdhani | clamp(1.4rem, 4vw, 2rem) | 600 | 1.2 | 结算界面标题 |
| Body（道具描述） | Exo 2 | 1rem | 400 | 1.6 | 商店面板 |
| Label（按钮文字） | Rajdhani | 1rem | 600 | 1 | 大写 + 0.08em 字间距 |
| Micro-label（提示） | Exo 2 | 0.75rem | 500 | 1.4 | 大写 + 0.05em 字间距 |

## 5. 间距 & 圆角 & 动效

### 间距 Scale

使用 8px 基准的非线性序列：`8px / 16px / 24px / 32px / 48px / 80px / 120px`

- 面板内边距：`md (24px)`
- 按钮内边距：`sm (16px) horizontal / xs (8px) vertical`
- 元素间距：`sm (16px)`
- 段落间距：`md (24px)`

### 圆角词汇

军事硬核风格使用**锐利边角**：
- `none (0)`：游戏内 UI（分数面板、血条）
- `sm (4px)`：商店按钮、道具卡片
- **禁止使用** `md/lg/xl`（过度圆润，不符合军事风格）

### 动效语言

- **爆炸扩散**：`ease-out` + `duration-fast (150ms)` — 快速爆发
- **粒子渐隐**：`ease-out` + `duration-base (300ms)` — 自然消散
- **UI 面板滑入**：`ease-out-quint` + `duration-base (300ms)` — 流畅但不拖沓
- **金币收集缩放**：`ease-out` + `duration-fast (100ms)` — 即时反馈
- **禁止**：bounce / elastic 缓动（违反 anti-patterns）

## 6. 关键组件规约

### 按钮（购买道具）

- **形状**：锐利边角（`rounded: sm (4px)`）
- **背景**：`surface (oklch(25% 0.03 260))` + 边框 `border (oklch(35% 0.04 260))`
- **文字**：`label` 样式（Rajdhani、大写、0.08em 字间距）
- **内边距**：`16px horizontal / 8px vertical`
- **at rest**：平面无阴影，边框 1px
- **hover**：背景变为 `oklch(30% 0.04 260)`，边框变为品牌色 `oklch(75% 0.18 75)`
- **focus**：外发光 `accent-glow (0 0 20px 品牌色 / 0.3)`
- **disabled**（金币不足）：背景 `oklch(20% 0.02 260)`，文字 `text-tertiary`，边框 `border`
- **Canvas 实现**：使用 `Phaser.GameObjects.Graphics` 绘制矩形 + 边框

### 道具卡片（商店列表）

- **背景**：`surface (oklch(25% 0.03 260))` 半透明（alpha 0.9）
- **边框**：`border (oklch(35% 0.04 260))` 1px
- **内边距**：`md (24px)`
- **布局**：左侧道具图标 + 右侧名称/描述/价格
- **hover**：边框变为品牌色，背景提亮 5%
- **嵌套规则**：禁止卡片套卡片

### 分数面板（HUD）

- **位置**：屏幕顶部中央
- **背景**：无背景（直接渲染在 Canvas 上）
- **字体**：`display (Rajdhani 700)`
- **颜色**：`text-primary (oklch(85% 0.02 260))`
- **描边**：深色描边 2px（增强可读性）
- **更新动画**：数字变化时缩放 1.2 倍 → 1 倍（100ms）

### 生命值指示器

- **位置**：屏幕左上角
- **图标**：小型飞机剪影（3 个，表示 3 条命）
- **失去生命**：图标变灰（`text-tertiary`）+ 闪烁 2 次（200ms）
- **低生命值警告**（<= 1）：图标边缘泛红（`brand-deep` 脉冲）

### 金币计数器

- **位置**：屏幕右上角
- **图标**：金币图标（圆形 + 品牌色）
- **字体**：`headline (Rajdhani 600)`
- **颜色**：品牌色 `oklch(75% 0.18 75)`
- **收集动画**：+10 文字上浮 + 渐隐（300ms）

### Boss 血条

- **位置**：屏幕顶部（分数面板下方）
- **背景**：深灰色 `oklch(20% 0.02 260)`
- **填充**：`brand-deep (oklch(60% 0.20 70))` → 红色渐变
- **边框**：`border` 1px
- **高度**：`8px`（纤细，不抢视线）
- **更新**：实时减少，无动画（直接反映当前 HP）

## 7. Do's and Don'ts（本项目特定）

### Do

- 使用深军灰蓝背景 + 金属质感面板，保持军事硬核调性
- 爆炸粒子使用橙红渐变，模拟金属火花飞溅
- UI 文字使用 Rajdhani/Exo 2，保持军事科技风格
- 按钮使用锐利边角（4px），避免过度圆润
- 金币、按钮高亮使用品牌色（军用橙黄），形成视觉焦点

### Don't

- 禁止使用纯黑 `#000` 或纯白 `#fff`（违反 anti-patterns）
- 禁止使用 Inter/Roboto/Arial 作为主字体
- 禁止使用 bounce/elastic 缓动（爆炸必须快速消散）
- 禁止卡片嵌套卡片（结算界面保持扁平结构）
- 禁止静态卡片带 drop shadow（游戏 UI 使用边框而非阴影）
- 禁止使用 emoji 作为图标（飞机、金币、道具必须用 Canvas 绘制）
- 禁止渐变色文字（background-clip: text）
- 禁止玻璃拟态（glassmorphism）效果

## 8. 占位符策略

| 缺的东西 | 本项目有什么？ | 缺时用什么占位 | 禁什么 |
|---|---|---|---|
| 图标 | Canvas 绘制的几何形（飞机、金币、道具） | 简几何形 + 品牌色方块 | emoji / AI 粗糙 SVG |
| 头像 | 无（游戏不需要头像） | N/A | AI 生人脸 |
| 图片 | 无（纯 Canvas 渲染） | N/A | stock photo |
| 数据 | 游戏数值（分数、金币） | **使用 REQUIREMENT.md 的默认值** | 编造不合理数值 |
| logo | 游戏标题文字（Rajdhani 字体） | 文字标签 + 简几何装饰 | AI 自绘图 |
| 音效 | Web Audio API 合成或 CC0 素材 | 临时占位音效（正弦波） | 版权不明素材 |

## 9. 反 AI-slop 自检结果

- [x] 字体类禁忌：未命中（使用 Rajdhani + Exo 2，非 Inter/Roboto/Arial）
- [x] 颜色类禁忌：未命中（使用 OKLCH，非纯黑/纯白，单强调色）
- [x] 阴影类禁忌：未命中（游戏 UI 使用边框，静态卡片无 drop shadow）
- [x] 边框类禁忌：未命中（无渐变边框、无玻璃拟态）
- [x] 动效类禁忌：未命中（使用 ease-out，无 bounce/elastic）
- [x] 布局类禁忌：未命中（无卡片嵌套、无统一大小网格）
- [x] 文案类禁忌：未命中（游戏文案简洁直接，无空话）
- [x] 组件类禁忌：未命中（按钮锐利边角、表单有 label、模态框支持 Esc）

## 10. 触发任务

下一步进入 flow-task 时，把以下作为第一批 UI 任务：

- **T-UI-01**：创建颜色常量文件（`src/constants/colors.ts`），将 OKLCH 转换为 Phaser 兼容的 HEX
- **T-UI-02**：加载字体资源（Rajdhani + Exo 2），配置 Phaser 字体缓存
- **T-UI-03**：实现 HUD 组件（分数面板、金币计数器、生命值指示器）
- **T-UI-04**：实现商店面板组件（道具卡片、购买按钮）
- **T-UI-05**：实现 Boss 血条组件
- **T-UI-06**：实现爆炸粒子系统（橙红渐变 + 金属火花效果）
- **T-UI-07**：实现虚拟摇杆 UI（半透明圆形 + 指示器）

---

> 本 UI 设计文档是 TASK 拆解中 UI 任务的唯一视觉依据，禁止在实现阶段引入新 design tokens。
