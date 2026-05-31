import React, { useRef, useCallback } from 'react';
import './UploadButton.css';

/**
 * ============================================================
 * 上传按钮组件
 * 粉色光晕按钮，支持点击上传和拖拽上传
 * 上传后自动调用滤镜处理
 * ============================================================
 */

export default function UploadButton({ onPhotoAdd, isProcessing }) {
  const fileInputRef = useRef(null);

  /**
   * 处理文件选择
   * 支持多张照片同时上传
   */
  const handleFiles = useCallback((files) => {
    if (!files || files.length === 0) return;

    // 过滤出图片文件
    const imageFiles = Array.from(files).filter((file) =>
      file.type.startsWith('image/')
    );

    if (imageFiles.length === 0) {
      alert('请选择图片文件哦～ 📸');
      return;
    }

    // 逐张处理上传
    imageFiles.forEach((file) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        // 创建Image对象获取原始尺寸
        const img = new Image();
        img.onload = () => {
          // 传递给父组件进行处理（应用滤镜）
          onPhotoAdd({
            id: Date.now() + Math.random().toString(36).slice(2, 8),
            originalDataUrl: e.target.result,
            image: img,
            fileName: file.name,
            timestamp: new Date().toLocaleString('zh-CN'),
          });
        };
        img.src = e.target.result;
      };

      reader.readAsDataURL(file);
    });
  }, [onPhotoAdd]);

  /**
   * 点击按钮触发文件选择
   */
  const handleClick = () => {
    if (isProcessing) return; // 处理中不响应点击
    fileInputRef.current?.click();
  };

  /**
   * 文件输入变化
   */
  const handleFileChange = (e) => {
    handleFiles(e.target.files);
    // 重置input以允许重复选择同一文件
    e.target.value = '';
  };

  /**
   * 拖拽上传处理
   */
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add('drag-over');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove('drag-over');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      className="upload-area"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* 隐藏的文件选择器 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="file-input-hidden"
        tabIndex={-1}
      />

      {/* 上传按钮 - 带动画效果 */}
      <button
        className={`upload-button ${isProcessing ? 'processing' : ''}`}
        onClick={handleClick}
        disabled={isProcessing}
        title="点击上传你们的甜蜜合照 💕"
      >
        {/* 粉色光晕背景 */}
        <span className="btn-glow" />

        {/* 按钮图标 */}
        <span className="btn-icon">
          {isProcessing ? (
            // 处理中：旋转的爱心加载动画
            <span className="loading-heart">💖</span>
          ) : (
            // 正常状态：相机emoji
            <span className="upload-icon">📸</span>
          )}
        </span>

        {/* 按钮文字 */}
        <span className="btn-text">
          {isProcessing ? '正在添加梦幻滤镜...' : '上传甜蜜照片'}
        </span>

        {/* 提示小字 */}
        {!isProcessing && (
          <span className="btn-hint">点击或拖拽照片到此处 ✨</span>
        )}
      </button>

      {/* 装饰性浮动爱心 */}
      <div className="floating-hearts">
        <span className="float-heart h1">💕</span>
        <span className="float-heart h2">💖</span>
        <span className="float-heart h3">✨</span>
        <span className="float-heart h4">🌸</span>
        <span className="float-heart h5">💗</span>
      </div>
    </div>
  );
}
