import Phaser from 'phaser';

/**
 * 音效类型定义
 */
export type SoundType =
  | 'shoot'        // 射击
  | 'explosion'    // 敌机爆炸
  | 'bossExplosion' // Boss 爆炸
  | 'coin'         // 金币收集
  | 'hurt'         // 玩家受伤
  | 'bossAppear';  // Boss 登场

/**
 * 音效管理器
 * 封装 Phaser Sound Manager，提供统一的音效播放接口
 */
export class SoundManager {
  private scene: Phaser.Scene;
  private volume: number = 0.8; // 默认音量 80%
  private enabled: boolean = true;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * 播放音效
   * @param sound 音效类型
   * @param config 可选配置（音量、循环等）
   */
  play(sound: SoundType, config?: { volume?: number; loop?: boolean }): void {
    if (!this.enabled) {
      return;
    }

    const soundKey = this.getSoundKey(sound);
    const volume = config?.volume ?? this.volume;

    // 检查音频是否已加载
    if (this.scene.sound && this.scene.cache.audio.exists(soundKey)) {
      this.scene.sound.play(soundKey, {
        volume,
        loop: config?.loop ?? false,
      });
    }
  }

  /**
   * 设置全局音量
   * @param volume 音量值（0-1）
   */
  setVolume(volume: number): void {
    if (volume < 0 || volume > 1) {
      throw new Error('Volume must be between 0 and 1');
    }
    this.volume = volume;
  }

  /**
   * 获取当前音量
   */
  getVolume(): number {
    return this.volume;
  }

  /**
   * 启用/禁用音效
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled && this.scene.sound) {
      this.scene.sound.pauseAll();
    } else if (this.scene.sound) {
      this.scene.sound.resumeAll();
    }
  }

  /**
   * 检查音效是否启用
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * 停止所有音效
   */
  stopAll(): void {
    if (this.scene.sound) {
      this.scene.sound.stopAll();
    }
  }

  /**
   * 获取音效资源键名
   */
  private getSoundKey(sound: SoundType): string {
    const soundMap: Record<SoundType, string> = {
      shoot: 'sfx-shoot',
      explosion: 'sfx-explosion',
      bossExplosion: 'sfx-boss-explosion',
      coin: 'sfx-coin',
      hurt: 'sfx-hurt',
      bossAppear: 'sfx-boss-appear',
    };
    return soundMap[sound];
  }
}
