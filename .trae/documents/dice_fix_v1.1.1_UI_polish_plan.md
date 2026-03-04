# UI 细节优化与样式统一计划 v1.1.1

## 1. 需求分析

### 1.1 底部“摇一摇”按钮居中修复
- **问题**: 目前 `controls-row` 使用 flex 布局将“摇一摇”和“记录”按钮并排居中，导致“摇一摇”按钮视觉上偏左，不在屏幕正中央。
- **目标**: “摇一摇”按钮必须严格居中于屏幕。

### 1.2 底部“记录”按钮边距修复
- **问题**: “记录”按钮紧贴屏幕右侧边缘，缺乏安全边距。
- **目标**: 增加合理的右侧边距，符合设计规范。

### 1.3 顶部按钮样式统一
- **问题**: “色子数量选择”、“自动开开关”、“邀请好友”三个按钮风格不统一（颜色、边框、背景）。
- **目标**: 统一使用“黑底金边”风格，保持视觉一致性。

## 2. 解决方案

### 2.1 底部布局重构 (Bottom Controls)
- **方案**: 
    - 保持 `.bottom-controls` 的 `align-items: center`，确保直接子元素（即“摇一摇”按钮）水平居中。
    - 将“记录”按钮 (`.btn-history-round`) 设置为 **绝对定位** (`position: absolute`)。
    - 定位参数：`right: 40rpx` (与顶部 padding 保持一致)，`bottom` 与“摇一摇”按钮中心对齐。
    - 移除原本包裹它们的 `.controls-row`，减少层级复杂度，直接让它们同级存在于 `.bottom-controls` 下。

### 2.2 顶部样式统一 (Top Bar)
- **方案**:
    - 提取通用样式类（如 `.glass-btn` 或直接复用变量）。
    - 将 `.btn-share` 的样式修改为与 `.selector-controls` 和 `.toggle-container` 一致：
        - **背景**: `var(--bg-dark-overlay)` (需确认变量值，或统一使用 `rgba(0, 0, 0, 0.4)`)。
        - **边框**: `1rpx solid var(--border-gold)` (需确认变量是否存在，或统一使用 `#FFD700` / `rgba(255, 215, 0, 0.3)`).
        - **文字颜色**: `var(--gold)` (金色)。
        - **高度/圆角**: 统一高度 (如 `60rpx`) 和圆角 (`30rpx`)。

## 3. 修改文件

### 3.1 `pages/index/index.wxml`
- 移除 `.controls-row` 容器。
- 调整按钮层级结构。

### 3.2 `pages/index/index.wxss`
- **底部**:
    - 删除 `.controls-row` 样式。
    - 修改 `.btn-history-round`: 添加 `position: absolute`, `right: 40rpx`, `bottom: (根据 shake 按钮高度调整)`.
    - 确保 `.bottom-controls` 具有 `position: relative` (已有，需确认)。
- **顶部**:
    - 定义或复用统一的样式变量。
    - 修改 `.btn-share`, `.selector-controls`, `.toggle-container` 使其共享相同的背景、边框和高度属性。

## 4. 验证计划
- 检查“摇一摇”按钮是否水平绝对居中。
- 检查“记录”按钮是否距离右边距 40rpx。
- 检查顶部三个功能区的视觉风格（背景色、边框颜色、文字颜色）是否完全一致。
