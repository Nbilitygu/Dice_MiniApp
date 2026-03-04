# 分享体验与跳转优化计划 v1.7.2

## 1. 需求分析

### 1.1 iOS "已发送" Toast 遮挡问题
- **现象**: iOS 用户分享后返回小程序，微信系统可能会自动弹出一个 "已发送" (Sent) 的 Toast。此时如果我们的代码也立即调用 `wx.showToast` 显示“分享成功，次数+1”，两个 Toast 可能会冲突、重叠，或者系统的 Toast 遮挡了我们的提示。
- **目标**: 优化提示时机，避免冲突。
- **方案**: 在判定分享成功后，延迟一点时间再显示我们的 Toast，或者使用 `wx.showModal` 替代（不太友好），或者确保我们的 Toast 能够覆盖（通常做不到覆盖系统级）。最佳实践是**延迟显示**。建议延迟 500ms - 1000ms。

### 1.2 "马上使用" 自动跳转
- **需求**: 点击“马上使用”并成功开启特权后，自动跳转回首页（摇色子页面）。
- **目标**: 减少用户操作路径。
- **方案**: 在 `usePowerUp` 成功逻辑中，添加 `wx.navigateBack`（如果首页在页面栈中）或 `wx.switchTab` / `wx.reLaunch`。
    - *检查*: `pages/index/index` 是首页。`pages/history/history` 是非 TabBar 页面（通常通过 navigateTo 进入）。
    - *操作*: 使用 `wx.navigateBack()` 返回上一页（即首页）。

## 2. 实施方案

### 2.1 修改 `pages/history/history.js`

1.  **延迟显示分享成功 Toast**:
    - 在 `grantShareReward` 方法中。
    - 将 `wx.showToast` 包裹在 `setTimeout` 中，延迟 1000ms。

2.  **自动跳转首页**:
    - 在 `usePowerUp` 方法中。
    - 成功开启特权后，调用 `wx.navigateBack({ delta: 1 })`。
    - *注意*: 如果用户是直接通过分享卡片进入的历史页（虽然目前没有这种路径，但为了健壮性），`navigateBack` 可能失效。此时应判断 `getCurrentPages().length`，如果只有 1 页，则使用 `wx.reLaunch` 或 `wx.redirectTo` 到首页。

## 3. 修改计划

### 3.1 修改 `pages/history/history.js`
- 优化 `grantShareReward` 的 Toast 显示逻辑。
- 优化 `usePowerUp` 的跳转逻辑。

### 3.2 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
1.  **iOS 分享**: 分享给好友 -> 返回 -> 等待系统“已发送”消失（或共存） -> 1秒后出现“分享成功，次数+1”。
2.  **跳转**: 点击“马上使用” -> 提示“你变强了” -> 自动返回首页 -> 摇一摇（必出强牌）。
