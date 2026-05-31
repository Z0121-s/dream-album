import React, { useRef, useEffect, useCallback } from 'react';
import './ParticleBackground.css';

/**
 * ============================================================
 * 粉色星空粒子背景组件
 * 使用 Canvas 绘制动态的粉色/紫色星空粒子效果
 * 包括：漂浮粒子、流星、闪烁星星
 * ============================================================
 */

// 粒子颜色池：粉色系和紫色系
const PARTICLE_COLORS = [
  'rgba(255, 182, 193, 0.8)', // 浅粉
  'rgba(255, 133, 162, 0.7)', // 粉色
  'rgba(212, 184, 217, 0.7)', // 浅紫
  'rgba(176, 136, 192, 0.6)', // 紫色
  'rgba(255, 200, 220, 0.75)', // 淡粉
  'rgba(255, 255, 255, 0.8)', // 白色
  'rgba(255, 220, 240, 0.7)', // 粉白
  'rgba(200, 160, 220, 0.65)', // 紫粉
];

export default function ParticleBackground() {
  const canvasRef = useRef(null);
  // 使用 ref 存储动画状态，避免重渲染
  const particlesRef = useRef([]);
  const animationIdRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  /**
   * 初始化粒子数组
   * 每个粒子包含：位置、大小、速度、颜色、透明度、闪烁状态
   */
  const initParticles = useCallback((width, height) => {
    // 根据屏幕面积决定粒子数量
    const count = Math.min(Math.floor((width * height) / 6000), 200);
    const particles = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,           // 初始x位置
        y: Math.random() * height,           // 初始y位置
        size: 0.5 + Math.random() * 3,       // 粒子大小 0.5-3.5px
        speedX: (Math.random() - 0.5) * 0.3, // 水平漂移速度
        speedY: -0.2 - Math.random() * 0.5,  // 上升速度（负值=向上）
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
        // 星星闪烁参数
        sparkleSpeed: 0.01 + Math.random() * 0.03, // 闪烁频率
        sparklePhase: Math.random() * Math.PI * 2, // 闪烁相位偏移
      });
    }

    particlesRef.current = particles;
  }, []);

  /**
   * 动画循环 - 每帧更新并绘制所有粒子
   */
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;

    // 清除画布
    ctx.clearRect(0, 0, width, height);

    const particles = particlesRef.current;
    const mouse = mouseRef.current;

    // 遍历绘制每个粒子
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // ---- 更新位置 ----
      p.x += p.speedX;
      p.y += p.speedY;

      // 粒子移出屏幕时从底部重新生成
      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      // ---- 鼠标交互：靠近鼠标的粒子微微偏移 ----
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        // 粒子被鼠标轻轻推开
        p.x -= (dx / dist) * 0.5;
        p.y -= (dy / dist) * 0.5;
      }

      // ---- 计算闪烁透明度 ----
      const sparkle = 0.4 + 0.6 * Math.abs(Math.sin(Date.now() * p.sparkleSpeed + p.sparklePhase));

      // ---- 绘制粒子 ----
      ctx.save();

      // 发光光晕
      const glowGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
      const baseColor = p.color.replace(/[\d.]+\)$/, '');
      glowGradient.addColorStop(0, p.color.replace(/[\d.]+\)$/, `${sparkle})`));
      glowGradient.addColorStop(1, 'rgba(255,255,255,0)');

      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
      ctx.fill();

      // 粒子核心（实心圆点）
      ctx.fillStyle = p.color.replace(/[\d.]+\)$/, `${sparkle})`);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // ---- 绘制粒子之间的连线 ----
      // 仅连接距离较近的粒子，营造星座效果
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx2 = p.x - p2.x;
        const dy2 = p.y - p2.y;
        const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

        if (dist2 < 80) {
          // 连线透明度随距离衰减
          const lineAlpha = (1 - dist2 / 80) * 0.15;
          ctx.strokeStyle = `rgba(255, 182, 210, ${lineAlpha})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    // 继续下一帧动画
    animationIdRef.current = requestAnimationFrame(animate);
  }, []);

  /**
   * 初始化：设置Canvas尺寸、创建粒子、启动动画
   */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    /**
     * 响应窗口大小变化，重置Canvas和粒子
     */
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles(canvas.width, canvas.height);
    };

    /**
     * 跟踪鼠标位置用于交互效果
     */
    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    /**
     * 移动端触摸跟踪
     */
    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        mouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    // 初始化尺寸
    handleResize();

    // 启动动画
    animationIdRef.current = requestAnimationFrame(animate);

    // 事件监听
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    // 清理函数
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [animate, initParticles]);

  return (
    <canvas
      ref={canvasRef}
      className="particle-canvas"
      aria-hidden="true" // 装饰性元素，对屏幕阅读器隐藏
    />
  );
}
