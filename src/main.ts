import Phaser from 'phaser';
import GameScene from './scenes/GameScene';
import ShopScene from './scenes/ShopScene';
import GameOverScene from './scenes/GameOverScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  parent: 'game-container',
  backgroundColor: '#1A1F2E',
  scene: [GameScene, ShopScene, GameOverScene],
  input: {
    keyboard: true,
    touch: true,
    mouse: true,
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
};

const game = new Phaser.Game(config);

// 窗口大小变化时自适应
window.addEventListener('resize', () => {
  game.scale.resize(window.innerWidth, window.innerHeight);
});

// 字体加载确认（开发环境）
if (import.meta.env.DEV) {
  document.fonts.ready.then(() => {
    console.log('✅ 字体加载完成：Rajdhani, Exo 2');
    console.log('已加载字体:', document.fonts);
  });
}

export default game;
