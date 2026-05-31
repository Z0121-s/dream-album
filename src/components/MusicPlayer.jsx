import React, { useState, useRef, useCallback, useEffect } from 'react';
import './MusicPlayer.css';

/**
 * ============================================================
 * 背景音乐播放器组件
 * 悬浮在右下角的音乐控制按钮
 * 支持播放/暂停、上传自定义音乐
 * 默认提供浪漫背景音乐
 * ============================================================
 */

// 默认浪漫背景音乐（轻音乐 - 来自免费音乐源）
// 用户也可以上传自己的音乐文件
const DEFAULT_MUSIC_URL = '';

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasMusic, setHasMusic] = useState(false);
  const [musicName, setMusicName] = useState('');
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);

  /**
   * 切换播放/暂停
   */
  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !hasMusic) return;

    if (isPlaying) {
      audio.pause();
    } else {
      // 用户交互后才能播放音频（浏览器策略）
      audio.play().catch((err) => {
        console.log('播放失败，请先点击页面任意位置:', err);
      });
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, hasMusic]);

  /**
   * 处理自定义音乐上传
   */
  const handleMusicUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 检查文件类型
    if (!file.type.startsWith('audio/')) {
      alert('请选择音频文件哦～ 🎵');
      return;
    }

    const url = URL.createObjectURL(file);
    if (audioRef.current) {
      audioRef.current.src = url;
      setMusicName(file.name);
      setHasMusic(true);
      // 自动开始播放
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        // 浏览器可能阻止自动播放
        setIsPlaying(false);
      });
    }

    e.target.value = '';
  }, []);

  /**
   * 音乐结束时的处理
   */
  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    // 循环播放
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, []);

  /**
   * 提示用户上传音乐
   */
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // 首次渲染后尝试加载默认音乐（如果有的话）
  useEffect(() => {
    // 由于默认音乐URL可能不可用，初始状态为"需要上传音乐"
    // 用户可以点击音乐按钮上传自己的音乐文件
  }, []);

  return (
    <div className={`music-player ${isPlaying ? 'playing' : ''} ${hasMusic ? 'has-music' : ''}`}>
      {/* 隐藏的音频元素 */}
      <audio
        ref={audioRef}
        onEnded={handleEnded}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        preload="auto"
        loop
      />

      {/* 隐藏的文件上传 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleMusicUpload}
        className="music-file-input"
      />

      {/* 音乐控制按钮 */}
      <button
        className="music-toggle-btn"
        onClick={hasMusic ? togglePlay : handleUploadClick}
        title={hasMusic
          ? (isPlaying ? '暂停音乐 🎵' : '播放音乐 🎵')
          : '点击上传背景音乐 🎵'
        }
      >
        {/* 旋转的音符图标 */}
        <span className={`music-icon ${isPlaying ? 'spin' : ''}`}>
          {hasMusic ? '🎵' : '🎼'}
        </span>

        {/* 播放状态指示器 */}
        {hasMusic && (
          <span className="play-indicator">
            {isPlaying ? '♪' : '◼'}
          </span>
        )}
      </button>

      {/* 音乐名称提示 */}
      {musicName && (
        <span className="music-name" title={musicName}>
          {musicName.length > 10 ? musicName.slice(0, 10) + '...' : musicName}
        </span>
      )}

      {/* 无音乐时的提示 */}
      {!hasMusic && (
        <span className="music-hint">点击上传音乐</span>
      )}
    </div>
  );
}
