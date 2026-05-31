import React, { useState, useCallback, useEffect } from 'react';
import ParticleBackground from './components/ParticleBackground';
import UploadButton from './components/UploadButton';
import Album3D from './components/Album3D';
import MusicPlayer from './components/MusicPlayer';
import { getRandomPoem } from './data/poems';
import { applyDreamFilter } from './utils/filterImage';
import './App.css';

/**
 * ============================================================
 * 梦幻AI相册 - 主应用组件
 *
 * 状态管理：
 *   - photos: 所有已处理照片的数组
 *   - isProcessing: 是否正在处理照片（显示加载状态）
 *   - view: 当前视图（'home' 首页 | 'album' 相册）
 *
 * 数据流：
 *   1. 用户上传照片 → handlePhotoAdd
 *   2. 应用梦幻滤镜 → applyDreamFilter
 *   3. 随机分配诗句 → getRandomPoem
 *   4. 存入photos数组 → 自动切换到相册视图
 * ============================================================
 */

// localStorage 存储键名
const STORAGE_KEY = 'dream-album-photos';

/**
 * 从 localStorage 加载已保存的照片
 */
function loadPhotos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const photos = JSON.parse(saved);
      // 重建 Image 对象（JSON不保存Image实例）
      return photos.map((photo) => ({
        ...photo,
        image: null, // 已处理过的照片不需要原始Image
      }));
    }
  } catch (err) {
    console.warn('加载相册数据失败:', err);
  }
  return [];
}

/**
 * 保存照片到 localStorage
 */
function savePhotos(photos) {
  try {
    // 只保存必要数据，不保存Image对象
    const toSave = photos.map(({ image, ...rest }) => rest);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (err) {
    console.warn('保存相册数据失败（可能存储空间不足）:', err);
  }
}

export default function App() {
  // ---- 状态 ----
  const [photos, setPhotos] = useState(loadPhotos);
  const [isProcessing, setIsProcessing] = useState(false);
  const [view, setView] = useState(() => {
    // 如果有已保存的照片，直接显示相册
    return loadPhotos().length > 0 ? 'album' : 'home';
  });

  /**
   * 处理新上传的照片
   * 1. 应用梦幻滤镜
   * 2. 分配随机诗句
   * 3. 添加到照片列表
   */
  const handlePhotoAdd = useCallback(async (photoData) => {
    setIsProcessing(true);

    try {
      // 应用梦幻滤镜处理
      const filteredDataUrl = await applyDreamFilter(photoData.image);

      // 创建照片记录
      const newPhoto = {
        id: photoData.id,
        originalDataUrl: photoData.originalDataUrl,
        filteredDataUrl: filteredDataUrl,
        poem: getRandomPoem(),
        fileName: photoData.fileName,
        timestamp: photoData.timestamp,
      };

      // 更新照片列表
      setPhotos((prev) => {
        const updated = [...prev, newPhoto];
        savePhotos(updated);
        return updated;
      });

      // 切换到相册视图
      setView('album');
    } catch (err) {
      console.error('照片处理失败:', err);
      alert('照片处理失败，请重试～ 🥺\n' + err.message);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  /**
   * 删除照片
   */
  const handleDeletePhoto = useCallback((photoId) => {
    if (!window.confirm('确定要删除这张照片吗？🥺')) return;

    setPhotos((prev) => {
      const updated = prev.filter((p) => p.id !== photoId);
      savePhotos(updated);

      // 如果删完了，回到首页
      if (updated.length === 0) {
        setView('home');
      }
      return updated;
    });
  }, []);

  /**
   * 从相册返回首页（上传更多照片）
   */
  const handleAddMore = useCallback(() => {
    setView('home');
  }, []);

  /**
   * 保存数据到localStorage（photos变化时）
   */
  useEffect(() => {
    if (photos.length > 0) {
      savePhotos(photos);
    }
  }, [photos]);

  return (
    <div className="app">
      {/* 粉色星空粒子背景 - 始终显示 */}
      <ParticleBackground />

      {/* 背景音乐播放器 */}
      <MusicPlayer />

      {/* 根据当前视图渲染不同内容 */}
      {view === 'home' ? (
        /* ===== 首页：上传照片 ===== */
        <main className="home-view">
          {/* 标题区域 */}
          <div className="hero-section">
            <h1 className="hero-title">
              <span className="title-icon">💕</span>
              梦幻 AI 相册
              <span className="title-icon">💕</span>
            </h1>
            <p className="hero-subtitle">
              Dream AI Album
            </p>
            <p className="hero-desc">
              上传照片，AI自动生成梦幻风格 ✨<br />
              粉色滤镜 · 星星点缀 · 浪漫诗句
            </p>
          </div>

          {/* 上传按钮 */}
          <UploadButton
            onPhotoAdd={handlePhotoAdd}
            isProcessing={isProcessing}
          />

          {/* 已有照片时显示"查看相册"入口 */}
          {photos.length > 0 && (
            <button
              className="view-album-btn"
              onClick={() => setView('album')}
            >
              📖 查看相册（{photos.length} 张照片）
            </button>
          )}

          {/* 底部版权 */}
          <footer className="home-footer">
            <p>Made with 💖 for the one I love</p>
          </footer>
        </main>
      ) : (
        /* ===== 相册视图：3D翻页效果 ===== */
        <main className="album-view">
          <Album3D
            photos={photos}
            onAddMore={handleAddMore}
            onDeletePhoto={handleDeletePhoto}
          />

          {/* 返回首页按钮 */}
          <button
            className="back-home-btn"
            onClick={() => setView('home')}
          >
            🏠 回到首页
          </button>
        </main>
      )}
    </div>
  );
}
