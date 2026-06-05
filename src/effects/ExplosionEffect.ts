import Phaser from 'phaser';
import { COLORS } from '../constants/colors';

/**
 * 爆炸粒子特效
 * 使用 Phaser Particle Emitter 实现橙红渐变粒子效果
 */
export default class ExplosionEffect {
  private scene: Phaser.Scene;
  private emitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * 播放爆炸特效
   * @param x X 坐标
   * @param y Y 坐标
   * @param config 可选配置（大小、颜色等）
   */
  play(x: number, y: number, config?: { scale?: number; tint?: number }): void {
    // 如果已有发射器，先销毁
    if (this.emitter) {
      this.emitter.destroy();
    }

    const scale = config?.scale ?? 1;
    const tint = config?.tint ?? COLORS.brand;

    // 创建粒子发射器
    this.emitter = this.scene.add.particles(x, y, 'particle', {
      // 粒子数量
      quantity: 20,
      
      // 扩散范围
      x: { min: -40 * scale, max: 40 * scale },
      y: { min: -40 * scale, max: 40 * scale },
      
      // 速度
      speedX: { min: -100, max: 100 },
      speedY: { min: -100, max: 100 },
      
      // 角度（360 度扩散）
      angle: { min: 0, max: 360 },
      
      // 粒子大小
      scale: { start: 0.6 * scale, end: 0 },
      
      // 生命周期（450ms = 150ms 扩散 + 300ms 渐隐）
      lifespan: 450,
      
      // 重力
      gravityY: 50,
      
      // 颜色渐变（橙红 -> 深红 -> 透明）
      tint: tint,
      
      // 透明度渐变
      alpha: { start: 1, end: 0 },
      
      // 混合模式（发光效果）
      blendMode: 'ADD',
      
      // 自动销毁
      emitting: false,
    });

    // 发射完成后自动销毁
    this.emitter.once('complete', () => {
      if (this.emitter) {
        this.emitter.destroy();
        this.emitter = null;
      }
    });

    // 开始发射
    this.emitter.explode();
  }

  /**
   * 创建粒子纹理（小圆点）
   */
  static createTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists('particle')) return;

    const graphics = scene.make.graphics({ x: 0, y: 0 });
    
    // 绘制圆形粒子
    graphics.fillStyle(0xFFFFFF, 1);
    graphics.fillCircle(4, 4, 4);
    
    // 生成纹理
    graphics.generateTexture('particle', 8, 8);
    graphics.destroy();
  }

  /**
   * 销毁特效
   */
  destroy(): void {
    if (this.emitter) {
      this.emitter.destroy();
      this.emitter = null;
    }
  }
}
