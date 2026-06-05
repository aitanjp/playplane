/**
 * 游戏颜色常量
 * 源自 UI-DESIGN.md frontmatter 的 OKLCH 定义，已转换为 Phaser 兼容的 HEX
 * 
 * 禁止在此文件外硬编码颜色值
 */

export const COLORS = {
  /** 军用橙黄 - 金币、按钮高亮、警告 oklch(75% 0.18 75) */
  brand: 0xFFB830,
  
  /** 深橙红 - 爆炸核心、危险提示 oklch(60% 0.20 70) */
  brandDeep: 0xCC5500,
  
  /** 深军灰蓝 - 游戏背景 oklch(18% 0.02 260) */
  bg: 0x1A1F2E,
  
  /** 面板灰 - 结算界面、商店面板背景 oklch(25% 0.03 260) */
  surface: 0x2A3040,
  
  /** 冷灰白 - 主文字、分数显示 oklch(85% 0.02 260) */
  textPrimary: 0xD9DDE6,
  
  /** 中灰色 - 次要文字、标签 oklch(65% 0.03 260) */
  textSecondary: 0x8A90A0,
  
  /** 深灰色 - 禁用状态、辅助信息 oklch(50% 0.02 260) */
  textTertiary: 0x606575,
  
  /** 金属边框色 oklch(35% 0.04 260) */
  border: 0x4A5060,
} as const;

export type ColorKey = keyof typeof COLORS;
