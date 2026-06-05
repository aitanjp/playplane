import Phaser from 'phaser';
import { COLORS } from '../constants/colors';

/**
 * 虚拟摇杆组件（移动端触屏控制）
 * 左半屏显示摇杆，右半屏点击射击
 */
export default class VirtualJoystick {
  private scene: Phaser.Scene;
  private base: Phaser.GameObjects.Graphics;
  private stick: Phaser.GameObjects.Graphics;
  private active: boolean = false;
  private touchId: number | null = null;
  
  // 摇杆位置
  private baseX: number = 0;
  private baseY: number = 0;
  
  // 摇杆参数
  private baseRadius: number = 60;
  private stickRadius: number = 25;
  private maxDistance: number = 40;
  private deadZone: number = 10; // 死区，避免微小抖动
  
  // 输出方向
  private direction: { x: number; y: number } = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    
    // 计算摇杆位置（左下角）
    this.baseX = scene.scale.width * 0.2;
    this.baseY = scene.scale.height * 0.85;
    
    // 创建图形对象
    this.base = scene.add.graphics();
    this.stick = scene.add.graphics();
    
    // 绘制初始状态
    this.drawBase();
    this.drawStick(0, 0);
    
    // 监听触摸事件
    this.setupInput();
    
    // 默认隐藏（仅移动端显示）
    this.setVisible(false);
  }

  /**
   * 绘制摇杆底座
   */
  private drawBase(): void {
    this.base.clear();
    
    // 半透明圆形底座
    this.base.fillStyle(COLORS.surface, 0.3);
    this.base.fillCircle(this.baseX, this.baseY, this.baseRadius);
    
    // 边框
    this.base.lineStyle(2, COLORS.border, 0.6);
    this.base.strokeCircle(this.baseX, this.baseY, this.baseRadius);
  }

  /**
   * 绘制摇杆头部
   */
  private drawStick(offsetX: number, offsetY: number): void {
    this.stick.clear();
    
    const x = this.baseX + offsetX;
    const y = this.baseY + offsetY;
    
    // 实心圆
    this.stick.fillStyle(COLORS.brand, 0.8);
    this.stick.fillCircle(x, y, this.stickRadius);
    
    // 边框
    this.stick.lineStyle(2, COLORS.textPrimary, 0.9);
    this.stick.strokeCircle(x, y, this.stickRadius);
  }

  /**
   * 设置输入监听
   */
  private setupInput(): void {
    // 触摸开始
    this.scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      // 仅左半屏触发摇杆
      if (pointer.x < this.scene.scale.width / 2 && !this.active) {
        this.active = true;
        this.touchId = pointer.id;
        this.setVisible(true);
      }
    });

    // 触摸移动
    this.scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.active && pointer.id === this.touchId) {
        this.handleMove(pointer.x, pointer.y);
      }
    });

    // 触摸结束
    this.scene.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.active && pointer.id === this.touchId) {
        this.handleEnd();
      }
    });
  }

  /**
   * 处理触摸移动
   */
  private handleMove(pointerX: number, pointerY: number): void {
    // 计算偏移量
    let offsetX = pointerX - this.baseX;
    let offsetY = pointerY - this.baseY;
    
    // 计算距离
    const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
    
    // 限制最大距离
    if (distance > this.maxDistance) {
      const ratio = this.maxDistance / distance;
      offsetX *= ratio;
      offsetY *= ratio;
    }
    
    // 死区过滤
    if (Math.abs(offsetX) < this.deadZone && Math.abs(offsetY) < this.deadZone) {
      this.direction = { x: 0, y: 0 };
      this.drawStick(0, 0);
      return;
    }
    
    // 更新方向（归一化 -1 到 1）
    this.direction = {
      x: offsetX / this.maxDistance,
      y: offsetY / this.maxDistance,
    };
    
    // 重绘摇杆
    this.drawStick(offsetX, offsetY);
  }

  /**
   * 处理触摸结束
   */
  private handleEnd(): void {
    this.active = false;
    this.touchId = null;
    this.direction = { x: 0, y: 0 };
    this.drawStick(0, 0);
    this.setVisible(false);
  }

  /**
   * 获取移动方向
   * @returns { x: -1~1, y: -1~1 }
   */
  getDirection(): { x: number; y: number } {
    return { ...this.direction };
  }

  /**
   * 设置可见性
   */
  setVisible(visible: boolean): void {
    this.base.setVisible(visible);
    this.stick.setVisible(visible);
  }

  /**
   * 检查是否为移动端（触摸设备）
   */
  static isMobile(): boolean {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  /**
   * 销毁
   */
  destroy(): void {
    this.base.destroy();
    this.stick.destroy();
  }
}
