import React, { useRef, useState, useEffect, useCallback } from 'react';
// react-pageflip: 提供逼真的3D翻页效果
import HTMLFlipBook from 'react-pageflip';
import './Album3D.css';

/**
 * ============================================================
 * 3D翻页相册组件
 * 使用 react-pageflip 实现类似真实相册的翻页效果
 * 结构：
 *   - 封面页（粉色装饰 + 标题）
 *   - 每张照片一页（照片 + 诗句）
 *   - 封底页
 * ============================================================
 */

export default function Album3D({ photos, onAddMore, onDeletePhoto }) {
  const flipBookRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [bookSize, setBookSize] = useState({ width: 400, height: 550 });

  /**
   * 响应式尺寸计算
   * 根据窗口大小动态调整相册尺寸
   */
  const updateBookSize = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // 手机端使用较小的尺寸
    if (vw < 640) {
      // 移动端：宽度占屏幕90%，高度适当
      const w = Math.min(vw * 0.85, 380);
      const h = Math.min(w * 1.35, vh * 0.7);
      setBookSize({ width: w, height: h });
    } else if (vw < 1024) {
      // 平板：中等尺寸
      const w = Math.min(vw * 0.55, 500);
      const h = Math.min(w * 1.35, vh * 0.75);
      setBookSize({ width: w, height: h });
    } else {
      // 桌面端：较大尺寸
      const w = Math.min(vw * 0.4, 550);
      const h = Math.min(w * 1.35, vh * 0.8);
      setBookSize({ width: w, height: h });
    }
  }, []);

  useEffect(() => {
    updateBookSize();
    window.addEventListener('resize', updateBookSize);
    return () => window.removeEventListener('resize', updateBookSize);
  }, [updateBookSize]);

  /**
   * 翻页回调
   */
  const handlePageChange = (e) => {
    setCurrentPage(e.data);
  };

  /**
   * 翻到上一页
   */
  const goToPrevPage = () => {
    if (flipBookRef.current) {
      flipBookRef.current.pageFlip().flipPrev();
    }
  };

  /**
   * 翻到下一页
   */
  const goToNextPage = () => {
    if (flipBookRef.current) {
      flipBookRef.current.pageFlip().flipNext();
    }
  };

  // 总页数 = 封面 + 照片数 + 封底
  const totalPages = photos.length + 2;
  // 封面占第0页，所以照片从第1页开始
  const photoStartPage = 1;

  return (
    <div className="album-container">
      {/* 相册标题 */}
      <h2 className="album-title">💕 我们的梦幻相册 💕</h2>

      {/* 3D翻页相册 */}
      <div className="flipbook-wrapper">
        <HTMLFlipBook
          ref={flipBookRef}
          width={bookSize.width}
          height={bookSize.height}
          size="stretch"
          minWidth={280}
          maxWidth={600}
          minHeight={380}
          maxHeight={800}
          maxShadowOpacity={0.4}
          showCover={true}
          mobileScrollSupport={true}
          onFlip={handlePageChange}
          className="dream-flipbook"
          // 翻页动画配置
          flippingTime={800}
          usePortrait={true}
          startZIndex={50}
          autoSize={false}
          drawShadow={true}
          swipeDistance={30}
          clickEventForward={true}
          showPageCorners={true}
          disableFlipByClick={false}
        >
          {/* ===== 封面页 ===== */}
          <div className="book-page cover-page">
            <div className="cover-content">
              {/* 封面装饰 */}
              <div className="cover-decor top-decor">✨ ✨ ✨</div>

              {/* 封面标题 */}
              <div className="cover-heart">💝</div>
              <h1 className="cover-title">梦幻相册</h1>
              <p className="cover-subtitle">Dream Album</p>
              <p className="cover-desc">
                每一张照片，<br />都是我们最美的回忆
              </p>

              {/* 封面底部装饰 */}
              <div className="cover-flower">🌸</div>
              <div className="cover-decor bottom-decor">✨ ✨ ✨</div>

              {/* 照片计数 */}
              <div className="cover-count">
                共 {photos.length} 张甜蜜照片
              </div>
            </div>
          </div>

          {/* ===== 照片页面 ===== */}
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className={`book-page photo-page photo-page-${index % 4}`}
            >
              <div className="photo-page-content">
                {/* 照片容器 */}
                <div className="photo-frame">
                  <img
                    src={photo.filteredDataUrl || photo.originalDataUrl}
                    alt={`甜蜜回忆 ${index + 1}`}
                    className="album-photo"
                    loading="lazy"
                  />
                  {/* 照片装饰框 */}
                  <div className="photo-border" />
                </div>

                {/* 诗句展示 */}
                <div className="poem-box">
                  <div className="poem-decor">❝</div>
                  <p className="poem-text">{photo.poem}</p>
                  <div className="poem-decor poem-end">❞</div>
                </div>

                {/* 时间戳 */}
                <div className="photo-timestamp">{photo.timestamp}</div>

                {/* 删除按钮 */}
                <button
                  className="delete-photo-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePhoto(photo.id);
                  }}
                  title="删除这张照片"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}

          {/* ===== 封底页 ===== */}
          <div className="book-page back-cover-page">
            <div className="back-cover-content">
              <div className="back-heart">💕</div>
              <p className="back-text">
                愿时光停留在此刻<br />
                愿我们的故事<br />
                永远继续写下去
              </p>
              <div className="back-decor">🌸 💕 🌸</div>

              {/* 添加更多照片按钮 */}
              <button
                className="add-more-btn"
                onClick={onAddMore}
              >
                📸 添加更多照片
              </button>
            </div>
          </div>
        </HTMLFlipBook>
      </div>

      {/* 翻页控制按钮 */}
      <div className="page-controls">
        <button
          className="page-nav-btn prev-btn"
          onClick={goToPrevPage}
          disabled={currentPage === 0}
          title="上一页"
        >
          ◂ 上一页
        </button>

        <span className="page-indicator">
          第 {Math.min(currentPage + 1, totalPages)} / {totalPages} 页
        </span>

        <button
          className="page-nav-btn next-btn"
          onClick={goToNextPage}
          disabled={currentPage >= totalPages - 1}
          title="下一页"
        >
          下一页 ▸
        </button>
      </div>

      {/* 空状态提示 */}
      {photos.length === 0 && (
        <div className="empty-album-hint">
          <p>相册还是空的呢～</p>
          <p>快上传你们的甜蜜照片吧！💕</p>
        </div>
      )}
    </div>
  );
}
