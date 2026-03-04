# 项目代码优化与重构计划

## 1. 优化目标
对现有代码进行审查，针对性能、交互体验和代码健壮性进行优化。

## 2. 优化内容

### 2.1 存储操作异步化 (Performance)
- **问题**: 目前 `saveHistory` 和 `onLaunch` 中使用同步存储接口 `wx.setStorageSync` / `wx.getStorageSync`。同步操作会阻塞主线程，尤其是在 `openCup` 动画触发时写入存储，可能会导致轻微掉帧。
- **方案**: 改用异步接口 `wx.setStorage` / `wx.getStorage`。

### 2.2 摇一摇防抖优化 (Robustness)
- **问题**: 加速度计回调频率很高，虽然有 `shaking` 标志位，但增加一个时间戳检测可以更稳健地防止误触或重复触发。
- **方案**: 在 `shake` 方法中增加时间间隔判断 (如 500ms)。

### 2.3 移除冗余代码 (Cleanliness)
- **问题**: `index.js` 中 `CONFIG` 常量部分定义可能与 `app.js` 中的全局配置重复或可整合。
- **方案**: 检查并精简代码。

## 3. 修改计划

### 3.1 修改 `pages/index/index.js`
- 重构 `saveHistory` 为异步。
- 优化 `initAccelerometer` 和 `shake` 逻辑。

### 3.2 修改 `app.js`
- 重构 `onLaunch` 中的存储读取为异步（虽然 `onLaunch` 阻塞影响较小，但保持一致性更好）。

## 4. 验证
- 确保摇一摇功能正常。
- 确保历史记录能正常保存和读取。
