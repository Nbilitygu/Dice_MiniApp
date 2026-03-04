# 色盅拖动抖动修复计划 v1.1.5

## 1. 问题分析
- **现象**: 在“非自动开”模式下向上拖动色盅时，色盅出现抖动（Jitter/Flicker）。
- **原因**: 
    1.  **事件频率**: `touchmove` 事件触发频率极高，每次触发都调用 `setData`，可能导致渲染帧率跟不上数据更新频率。
    2.  **触摸点跳变**: `clientY` 的获取可能存在微小波动。
    3.  **计算逻辑**: 当前逻辑直接使用 `deltaY` 更新 `cupY`，如果手指在移动过程中发生微小的往复，或者 `setData` 的异步更新导致视图位置与手指位置不同步，就会产生视觉抖动。
    4.  **关键原因 (推测)**: 最常见的原因是 `touchmove` 中直接 `setData` 引起频繁重绘。

## 2. 解决方案

### 2.1 方案一：节流 (Throttle) 或 动画帧优化 (RequestAnimationFrame)
- 减少 `setData` 的频率。但在小程序中，拖拽跟手性要求高，过度节流会导致延迟感。

### 2.2 方案二：使用 WXS (WeiXin Script) (推荐)
- **原理**: WXS 运行在视图层（View Layer），可以直接响应触摸事件并修改样式，无需频繁与逻辑层（App Service）进行通信。这是解决小程序拖拽卡顿/抖动的最佳实践。
- **实施**: 
    - 创建 `pages/index/index.wxs`。
    - 将 `touchStart`, `touchMove`, `touchEnd` 逻辑迁移到 WXS 中。
    - WXS 直接操作组件的 `transform` 属性。
    - 逻辑层只负责接收最终状态（如是否打开）。

### 2.3 方案三：优化现有 JS 逻辑 (轻量级修复)
- 如果不想重构为 WXS，可以尝试：
    - 检查 `setData` 是否只更新了必要的 `cupY`。
    - 确保 `cupY` 的值经过平滑处理或限制更新频率（如每 16ms 一次）。
    - **当前代码检查**: 发现 `touchMove` 中每次都计算 `deltaY` 并 `setData({ cupY: newY })`。
    - **改进**: 
        - 确保 `cupY` 是基于 `touchStartY` 和当前 `clientY` 的差值，这是正确的。
        - 可能需要添加一个简单的阈值，只有变化超过一定像素才更新？不，这会导致不跟手。
        - **真正的问题**: 可能是 CSS `transition: transform 0.1s linear;` 与 JS 频繁更新冲突。CSS 试图在 0.1s 内平滑过渡到新位置，但 JS 每十几毫秒就给出一个新位置，导致动画冲突和抖动。

### 2.4 选定方案
**优先尝试方案三的变体：移除 CSS Transition**。
- **原因**: 拖拽过程中，位置是实时跟随手指的，**不应该**有 CSS 过渡动画（Transition）。过渡动画只应该在“松手回弹”或“自动打开”时存在。
- **操作**: 
    - 在 `index.wxss` 中，修改 `.cup-container` 的 `transition` 属性。
    - 默认状态下（拖拽时）移除或设置为 `none`。
    - 只有在非拖拽状态（如回弹、自动开）时才应用 `transition`。这通常通过动态类名控制。

## 3. 修改计划

### 3.1 修改 `pages/index/index.wxss`
- 移除 `.cup-container` 默认的 `transition: transform 0.1s linear;`。
- 新增一个类名 `.cup-animating`，在该类名下添加 `transition: transform 0.3s ease-out;` (用于回弹和自动开)。

### 3.2 修改 `pages/index/index.js`
- 在 `touchStart` 时，确保移除 `.cup-animating` 类（如果有）。
- 在 `touchEnd` 时（无论是回弹还是打开），添加 `.cup-animating` 类，以便平滑过渡到最终位置。
- 需要在 `data` 中增加一个 `isAnimating` 字段来控制这个类名。

### 3.3 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
- 拖拽时应紧贴手指，无延迟，无抖动。
- 松手时应平滑回弹或打开。
