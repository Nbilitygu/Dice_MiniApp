# 分享提示与跳转逻辑二次优化计划 v1.7.3

## 1. 需求分析

### 1.1 "已发送" Toast 遮挡问题 (优化)
- **问题**: 系统 "已发送" Toast 位于屏幕中心，且层级最高。`wx.showToast` 也默认显示在中心，导致重叠。
- **目标**: 让两个提示共存且不遮挡。
- **方案**: 
    - 不使用 `wx.showToast`，改用自定义的 Toast 组件或简单的 `<view>` 提示。
    - 将自定义提示显示在**屏幕顶部**或**底部**，避开中心的系统 Toast。
    - **实施**: 在 `pages/history/history.wxml` 中添加一个自定义 Toast 元素，通过 JS 控制显示。

### 1.2 "马上使用" 跳转失效问题
- **问题**: `usePowerUp` 中的跳转逻辑可能未执行或执行失败。
- **可能原因**:
    - `setTimeout` 中的 `this` 上下文问题（箭头函数通常没问题）。
    - 页面栈判断逻辑问题。
    - `wx.navigateBack` 在某些场景下（如直接打开单页）可能无效。
    - 代码执行顺序或报错中断。
- **检查**:
    - 上次修改的代码中使用了 `setTimeout`。
    - 检查 `getCurrentPages()`。
    - *强制方案*: 直接使用 `wx.reLaunch({ url: '/pages/index/index' })`，这是最稳妥的“回到首页”方式，无论当前页面栈如何。
    - 或者先尝试 `navigateBack`，失败（fail回调）再 `reLaunch`。但最简单且符合“变强后开始新游戏”语意的是 `reLaunch` 或 `switchTab`（如果是 TabBar）。由于 `index` 不是 TabBar 页面，`reLaunch` 是最彻底的。

## 2. 实施方案

### 2.1 修改 `pages/history/history.wxml` & `wxss`
- **自定义 Toast**:
    - 添加 `<view class="custom-toast" wx:if="{{showCustomToast}}">{{customToastText}}</view>`。
    - 样式: 固定定位 (`fixed`)，顶部 (`top: 100rpx` 或 `20%`)，半透明黑底白字，`z-index: 9999`。

### 2.2 修改 `pages/history/history.js`
- **Data**: 新增 `showCustomToast`, `customToastText`。
- **Helper**: 新增 `showTopToast(text)` 方法，设置文字并显示，2秒后自动隐藏。
- **`grantShareReward`**:
    - 替换 `wx.showToast` 为 `this.showTopToast('分享成功，变强次数 +1')`。
    - 移除之前的 `setTimeout` 延迟（既然位置错开了，就不需要延迟了，立即反馈更好）。
- **`usePowerUp`**:
    - 修改跳转逻辑。
    - 移除 `setTimeout`（或者缩短到 500ms 以展示反馈）。
    - 直接使用 `wx.reLaunch({ url: '/pages/index/index' })` 确保跳转。

## 3. 修改计划

### 3.1 修改 `pages/history/history.wxml`
- 添加自定义 Toast 结构。

### 3.2 修改 `pages/history/history.wxss`
- 添加自定义 Toast 样式（顶部显示）。

### 3.3 修改 `pages/history/history.js`
- 实现 `showTopToast`。
- 更新 `grantShareReward` 使用自定义 Toast。
- 更新 `usePowerUp` 使用 `wx.reLaunch`。

### 3.4 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
1.  **分享提示**: 分享返回 -> 系统提示“已发送”（中间）+ 自定义提示“分享成功”（顶部）。两者应同时可见。
2.  **跳转**: 点击“马上使用” -> 提示 -> 立即重载至首页。
