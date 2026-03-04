# 色子视觉微调与UI布局重构计划 v1.1.0

## 1. 需求分析与解决方案

### 1.1 1点尺寸调整
- **需求**: 将 1 点尺寸改为 **40rpx**。
- **方案**: 直接修改 CSS 中 1 点的 `width` 和 `height`。

### 1.2 新增“邀请好友”功能
- **需求**: 增加分享按钮，位置合理，顶部UI保持统一。
- **方案**: 
    - 在顶部栏 (`.top-bar`) 右侧（原“记录”按钮位置）放置“邀请”按钮。
    - 使用 `<button open-type="share">` 实现。
    - 样式参考原有的胶囊风格，保持顶部视觉一致性。

### 1.3 “记录”功能迁移
- **需求**: 将“记录”移至底部“摇一摇”按钮旁边，仅保留图标。
- **方案**:
    - **位置**: 放置在 `bottom-controls` 区域，位于“摇一摇”按钮的右侧（或左侧，视平衡而定）。
    - **样式**: 圆形图标按钮，与“摇一摇”按钮形成主次关系。
    - **内容**: 仅显示 `📜` 图标，移除“记录”文字。

## 2. 修改内容

### 2.1 CSS (`pages/index/index.wxss`)

1.  **1点尺寸**:
    -   `.face[data-value="1"] .dot`: `width/height` -> **40rpx**。
2.  **顶部按钮样式**:
    -   新增 `.btn-share` (复用原 `.btn-history` 样式)。
3.  **底部布局**:
    -   调整 `.bottom-controls` 为横向排列（或部分横向），以容纳新的记录按钮。
    -   新增 `.btn-history-round` 样式：圆形、仅图标、半透明背景。

### 2.2 WXML (`pages/index/index.wxml`)

1.  **顶部栏**:
    -   移除旧的“记录”按钮。
    -   添加“邀请”按钮：`<button class="btn-share" open-type="share">邀请</button>`。
2.  **底部栏**:
    -   在 `btn-shake` 旁添加新的记录按钮：`<view class="btn-history-round" bindtap="goToHistory">📜</view>`。
    -   注意布局结构，确保“盖回色盅”按钮依然在最上方，下面是“摇一摇”和“记录”的水平组合。

### 2.3 JS (`pages/index/index.js`)

1.  **分享配置**:
    -   添加 `onShareAppMessage` 方法，配置默认分享标题和路径。

## 3. 变更记录
- 更新 `CHANGELOG.md`。
