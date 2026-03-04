# 色子视觉优化与功能增强计划 v1.0.3

## 1. 问题分析

### 1.1 红色穿模与顶角缝隙 (Visual Glitch)
- **现象**: 即使在 v1.0.2 修复后，顶角处仍有穿模（看到红色），且存在缝隙。
- **原因**: 
    - 内部填充块 (`.inner`) 尺寸 (96%) 仍不够大，与面片 (`translateZ: 35.5rpx`) 之间存在微小空隙。
    - 外部面片设置了半透明渐变或圆角缝隙，导致视线穿透看到了背面（或侧面）的红色点数。
- **解决方案**:
    - **最大化填充**: 将 `.inner` 尺寸提升至 **100%** (即 72rpx)，完全填满立方体内部。
    - **调整面片位置**: 将外部面片 (`.face`) 的 `translateZ` 设置为 **36rpx** (72rpx 的一半)，使其紧贴内部填充块表面。
    - **隐藏背面**: 给 `.face` 添加 `backface-visibility: hidden`，防止对面点数透过缝隙显示。

### 1.2 侧面凹陷感 (Concave Look)
- **现象**: 色子正对屏幕时，侧面看起来像凹进去了。
- **原因**: `.face` 样式中使用了 `box-shadow: inset 0 0 5rpx ...`。内阴影会在视觉上造成“凹陷”或“边框凸起”的错觉。
- **解决方案**: 移除或大幅减弱 `box-shadow: inset`，使面片看起来更平整。

### 1.3 摇一摇提示 (Shake Hint)
- **需求**: 增加“摇晃手机”的提示。
- **实现**: 在游戏区域添加一个半透明的提示文本或图标，告知用户可以摇一摇。

### 1.4 色盅复位按钮 (Reset Button)
- **需求**: 非自动开模式下，开盖后需要能盖回去。
- **实现**: 
    - 在底部控制栏或色盅旁添加“盖上”按钮。
    - 仅在 `!autoOpen` 且 `isCupOpen` 为 `true` 时显示。
    - 点击触发 `resetCupPosition()`。

## 2. 修改内容

### 2.1 CSS (`pages/index/index.wxss`)
- **.inner**: `width/height` 改为 `100%`，`top/left` 改为 `0`，`border-radius` 调整为 `30rpx` (与面片一致)。
- **.face**: 
    - `width/height` 改为 `72rpx` (精准匹配)。
    - `translateZ` 改为 `36rpx`。
    - 移除 `box-shadow: inset`。
    - 添加 `backface-visibility: hidden`。
- **新增提示样式**: `.shake-hint`。
- **新增按钮样式**: `.btn-close`。

### 2.2 WXML (`pages/index/index.wxml`)
- 添加“摇晃手机”提示元素。
- 添加“盖上”按钮（带 `wx:if` 判断）。

### 2.3 JS (`pages/index/index.js`)
- 添加 `closeCup` 方法。
- 调整 `resetCupPosition` 逻辑以支持按钮调用。

## 3. 变更记录
- 创建 `changelogs/v1.0.3_visual_polish_and_features.md`。
