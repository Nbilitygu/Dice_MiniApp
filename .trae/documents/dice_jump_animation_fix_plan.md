# 页面跳转动画优化计划 v1.7.4

## 1. 需求分析
- **问题**: 当前 `usePowerUp` 使用 `wx.reLaunch` 跳转回首页，导致页面是“闪现”刷新，没有返回动画，且会销毁所有页面栈。
- **目标**: 实现类似“返回上一页”的平滑滑动交互效果。
- **方案**: 
    - 优先使用 `wx.navigateBack({ delta: 1 })`，这会触发原生的右滑退出动画。
    - **兜底逻辑**: 如果页面栈只有 1 层（例如用户是通过分享卡片直接进入的历史页，或者代码逻辑导致栈被清空），`navigateBack` 会失效。此时才降级使用 `wx.reLaunch` 或 `wx.redirectTo`。

## 2. 实施方案

### 2.1 修改 `pages/history/history.js`

- **定位**: `usePowerUp` 方法。
- **修改逻辑**:
    1.  获取当前页面栈: `const pages = getCurrentPages();`
    2.  判断栈深度: `if (pages.length > 1)`
    3.  **若 > 1**: 调用 `wx.navigateBack({ delta: 1 })`。
    4.  **若 <= 1**: 降级调用 `wx.reLaunch({ url: '/pages/index/index' })`。
- **注意**: 上次 v1.7.3 我为了强制跳转改成了 `reLaunch`，现在为了动画效果，必须改回 `navigateBack` 优先。

## 3. 修改计划

### 3.1 修改 `pages/history/history.js`
- 恢复并优化页面栈判断逻辑，优先 `navigateBack`。

### 3.2 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
1.  **正常流程**: 首页 -> 点击历史 -> 点击变强 -> 点击使用 -> 页面应右滑返回首页（平滑动画）。
2.  **异常流程**: (模拟) 直接打开历史页 -> 点击使用 -> 页面应重载到首页。
