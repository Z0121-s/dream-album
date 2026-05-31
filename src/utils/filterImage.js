/**
 * ============================================================
 * 梦幻滤镜处理器
 * 使用 Canvas API 对照片进行梦幻风格处理：
 *   1. 柔光效果（提亮 + 柔焦）
 *   2. 粉紫色调（色彩偏移）
 *   3. 星星点缀（随机星芒）
 *   4. 暗角效果（聚焦中心）
 * ============================================================
 */

/**
 * 主滤镜函数 - 对图片应用所有梦幻效果
 * @param {HTMLImageElement} img - 原始图片元素
 * @returns {Promise<string>} - 处理后图片的 Data URL
 */
export async function applyDreamFilter(img) {
  // 创建离屏Canvas进行图像处理
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // 限制最大尺寸，避免处理过大图片
  const maxWidth = 1200;
  const maxHeight = 1200;
  let { width, height } = img;

  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  canvas.width = width;
  canvas.height = height;

  // 第1步：绘制原始图片
  ctx.drawImage(img, 0, 0, width, height);

  // 第2步：柔光效果 - 复制图层、模糊、叠加
  applySoftGlow(ctx, width, height);

  // 第3步：粉紫色调
  applyPinkTone(ctx, width, height);

  // 第4步：添加星星点缀
  drawSparkleStars(ctx, width, height);

  // 第5步：暗角效果
  addVignette(ctx, width, height);

  // 返回处理后的 Data URL
  return canvas.toDataURL('image/jpeg', 0.92);
}

/**
 * 柔光效果 - 通过叠加半透明模糊层实现
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} width - 画布宽度
 * @param {number} height - 画布高度
 */
function applySoftGlow(ctx, width, height) {
  // 获取当前画布内容
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // 为每个像素增加亮度和柔化
  for (let i = 0; i < data.length; i += 4) {
    // 适度提高亮度（柔光核心）
    data[i] = Math.min(255, data[i] * 1.08);       // R - 微增红色通道
    data[i + 1] = Math.min(255, data[i + 1] * 1.03); // G
    data[i + 2] = Math.min(255, data[i + 2] * 1.03); // B

    // 高光部分更柔和：对亮部降低对比度
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (brightness > 180) {
      // 亮部微微降低，避免过曝
      data[i] = Math.max(180, data[i] - 5);
      data[i + 1] = Math.max(180, data[i + 1] - 5);
      data[i + 2] = Math.max(180, data[i + 2] - 5);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * 粉紫色调 - 将图片整体色调偏向粉色和紫色
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} width - 画布宽度
 * @param {number} height - 画布高度
 */
function applyPinkTone(ctx, width, height) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    // 粉紫色调矩阵变换：
    // R' = R + 12  （增加红色 → 偏粉）
    // G' = G - 3  （略微降低绿色 → 突出粉紫）
    // B' = B + 8  （增加蓝色 → 偏紫）
    data[i] = Math.min(255, data[i] + 12);
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] - 3));
    data[i + 2] = Math.min(255, data[i + 2] + 8);

    // 暗部加一点紫色氛围
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (brightness < 80) {
      data[i] = Math.min(255, data[i] + 10);   // 暗部增加红
      data[i + 2] = Math.min(255, data[i + 2] + 15); // 暗部增加蓝 → 紫色阴影
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * 绘制星星点缀 - 在画面中随机分布闪烁的星星
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} width - 画布宽度
 * @param {number} height - 画布高度
 */
function drawSparkleStars(ctx, width, height) {
  // 根据图片大小决定星星数量
  const starCount = Math.floor((width * height) / 15000);
  const colors = [
    'rgba(255, 255, 255, 0.9)',  // 白色大星星
    'rgba(255, 220, 240, 0.8)',  // 粉色星星
    'rgba(255, 240, 200, 0.7)',  // 金色星星
    'rgba(220, 200, 255, 0.7)',  // 紫色星星
    'rgba(255, 200, 220, 0.75)', // 粉红星星
  ];

  for (let i = 0; i < starCount; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = 2 + Math.random() * 8; // 2-10px 星芒大小
    const color = colors[Math.floor(Math.random() * colors.length)];

    // 随机选择星星类型
    const type = Math.random();
    if (type < 0.6) {
      // 60% 概率：四角星芒（十字闪光）
      drawCrossStar(ctx, x, y, size, color);
    } else if (type < 0.85) {
      // 25% 概率：五角星
      drawFivePointStar(ctx, x, y, size, color);
    } else {
      // 15% 概率：圆形光点
      drawGlowDot(ctx, x, y, size, color);
    }
  }
}

/**
 * 绘制十字星芒（四角闪光）
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - 中心x坐标
 * @param {number} y - 中心y坐标
 * @param {number} size - 星芒大小
 * @param {string} color - 颜色
 */
function drawCrossStar(ctx, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);

  // 绘制十字形的四条光芒
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 2) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    // 细长的菱形光芒
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.15, size * 0.6);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.15, size * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 中心亮点
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 绘制五角星
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - 中心x坐标
 * @param {number} y - 中心y坐标
 * @param {number} radius - 外半径
 * @param {string} color - 颜色
 */
function drawFivePointStar(ctx, x, y, radius, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.beginPath();

  const innerRadius = radius * 0.4;
  for (let i = 0; i < 5; i++) {
    // 外顶点
    const outerAngle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const ox = radius * Math.cos(outerAngle);
    const oy = radius * Math.sin(outerAngle);

    // 内顶点
    const innerAngle = outerAngle + (2 * Math.PI) / 10;
    const ix = innerRadius * Math.cos(innerAngle);
    const iy = innerRadius * Math.sin(innerAngle);

    if (i === 0) {
      ctx.moveTo(ox, oy);
    } else {
      ctx.lineTo(ox, oy);
    }
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 绘制发光圆点
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} size
 * @param {string} color
 */
function drawGlowDot(ctx, x, y, size, color) {
  ctx.save();

  // 外发光
  const outerGlow = ctx.createRadialGradient(x, y, 0, x, y, size);
  outerGlow.addColorStop(0, color);
  outerGlow.addColorStop(0.5, color.replace('0.9', '0.3').replace('0.8', '0.2').replace('0.7', '0.15').replace('0.75', '0.2'));
  outerGlow.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.fillStyle = outerGlow;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 暗角效果 - 在图片周围添加柔和的暗角
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 */
function addVignette(ctx, width, height) {
  // 径向渐变：中心透明 → 边缘粉紫色暗角
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);

  const gradient = ctx.createRadialGradient(
    centerX, centerY, maxRadius * 0.35,  // 内圈：35%处完全透明
    centerX, centerY, maxRadius * 0.95   // 外圈：边缘暗角
  );

  gradient.addColorStop(0, 'rgba(255, 200, 220, 0)');
  gradient.addColorStop(0.5, 'rgba(200, 130, 160, 0.03)');
  gradient.addColorStop(0.8, 'rgba(150, 80, 120, 0.1)');
  gradient.addColorStop(1, 'rgba(80, 30, 60, 0.25)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export default applyDreamFilter;
