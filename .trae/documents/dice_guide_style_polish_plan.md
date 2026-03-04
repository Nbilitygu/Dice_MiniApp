# 引导提示样式优化计划 v1.7.1

## 1. 需求分析
- **目标**: 优化“向上滑开”引导的视觉样式。
- **风格参考**: Apple iOS 锁屏界面的“向上滑动”提示（Swipe to Open）。
- **具体改进**:
    - **移除**: 粗糙的边框和背景色。
    - **添加**: 
        - 优雅的箭头图标（Chevron Up）。
        - 文字与箭头的呼吸动画（Fade In/Out 或 Slide Up）。
        - 半透明模糊背景（Glassmorphism，可选，或纯文字阴影）。
        - 更细腻的字体和间距。

## 2. 实施方案

### 2.1 修改 `pages/index/index.wxml`
- 将 `↑` 字符替换为 SVG 图标（或使用 CSS 绘制的 Chevron）。
- 调整结构，使其更紧凑。

### 2.2 修改 `pages/index/index.wxss`
- **样式重构**:
    - `.guide-container`: 调整位置，使其更贴近色盅底部或顶部，模仿“滑动解锁”的位置感。
    - `.guide-arrow`: 使用 CSS `border` 绘制细线条箭头，更具现代感。
    - `.guide-text`: 细体字，白色，带轻微阴影，移除背景框。
- **动画优化**:
    - 使用 `shimmer` (扫光) 或 `slide-fade` 动画，模仿 iOS 的提示效果。
    - 动画曲线：`ease-in-out`。

## 3. 修改计划

### 3.1 修改 `pages/index/index.wxml`
- 替换箭头文本为 CSS 箭头结构。

### 3.2 修改 `pages/index/index.wxss`
- 重写 `.guide-container`, `.guide-arrow`, `.guide-text` 样式。
- 添加新的 `@keyframes` 动画。

### 3.3 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
- 查看引导提示是否更简洁、优雅，动画是否流畅。
