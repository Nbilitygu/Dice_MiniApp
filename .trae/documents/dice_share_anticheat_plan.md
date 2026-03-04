# 分享防作弊逻辑接入计划 v1.6.0

## 1. 需求分析
- **目标**: 在历史页面 (`pages/history/history`) 的【变强】模式分享中，引入基于时间差和容错机制的防作弊逻辑。
- **背景**: 微信小程序不再返回 `success`/`fail` 回调，需通过 `onShow` 的时间差来推断用户是否真的进行了分享操作。
- **状态变量**:
    - `isSharing` (Bool): 标记是否正在分享中。
    - `shareStartTime` (Number): 记录点击分享的时间戳。
    - `fakeShareCount` (Number): 记录连续被判定为“假分享”的次数。
- **逻辑流程**:
    1.  **点击分享 (`onShareAppMessage`)**:
        - 标记 `isSharing = true`。
        - 记录 `shareStartTime = Date.now()`。
    2.  **返回页面 (`onShow`)**:
        - 检查 `isSharing`。若为 `false`，忽略。
        - 计算 `duration = Date.now() - shareStartTime`。
        - **判定条件**: `duration >= 3000` (3秒) 或 `fakeShareCount >= 2` (第3次保底)。
        - **成功**: 
            - 奖励次数 +1。
            - 重置 `fakeShareCount = 0`。
            - 提示成功。
        - **失败**:
            - `fakeShareCount++`。
            - 提示失败。
        - **收尾**: 重置 `isSharing = false`, `shareStartTime = 0`。

## 2. 实施方案

### 2.1 修改 `pages/history/history.js`
- **data**: 新增 `fakeShareCount` (也可作为实例变量 `this.fakeShareCount` 以避免频繁 setData，但为了状态持久化或调试方便，放入 data 也行；考虑到这是临时状态，推荐使用 `this` 实例变量，除非需要在视图显示调试信息)。
    - *决定*: 使用 `this.isSharing`, `this.shareStartTime`, `this.fakeShareCount` 作为页面实例变量，不放入 `data`，减少渲染消耗。
- **onLoad**: 初始化变量。
- **onShareAppMessage**:
    - 修改原有的直接奖励逻辑。
    - 注入时间戳记录逻辑。
- **onShow**:
    - 添加时间差判定逻辑。
    - 处理奖励发放。

### 2.2 代码结构预览
```javascript
Page({
  // ... existing data ...

  onLoad() {
    // 初始化防作弊变量
    this.isSharing = false;
    this.shareStartTime = 0;
    this.fakeShareCount = 0;
    // ... existing logic ...
  },

  onShow() {
    this.loadHistory();
    this.updatePowerUpInfo();
    this.checkShareStatus(); // 新增检查
  },

  // 新增：检查分享状态
  checkShareStatus() {
    if (!this.isSharing) return;

    const duration = Date.now() - this.shareStartTime;
    // 判定逻辑：超过3秒 或 连续失败2次以上(第3次)
    if (duration >= 3000 || this.fakeShareCount >= 2) {
      // 判定成功
      this.grantShareReward();
      this.fakeShareCount = 0;
    } else {
      // 判定失败
      this.fakeShareCount++;
      wx.showToast({
        title: '分享失败，请分享给好友或聚会群哦',
        icon: 'none',
        duration: 2000
      });
    }

    // 重置状态
    this.isSharing = false;
    this.shareStartTime = 0;
  },

  // 新增：发放奖励
  grantShareReward() {
    const app = getApp();
    const data = app.getPowerUpData();
    if (data) {
      app.updatePowerUpData({
        todayRemainingCount: data.todayRemainingCount + 1
      });
      this.updatePowerUpInfo();
      wx.showToast({
        title: '分享成功，变强次数 +1',
        icon: 'success'
      });
    }
  },

  onShareAppMessage() {
    // 标记开始分享
    this.isSharing = true;
    this.shareStartTime = Date.now();

    return {
      title: '来玩摇骰子吧！分享获得变强特权！',
      path: '/pages/index/index',
      imageUrl: '/assets/share.png'
    };
  },
  
  // ... existing methods ...
})
```

## 3. 修改计划

### 3.1 修改 `pages/history/history.js`
- 移除原 `onShareAppMessage` 中的直接奖励代码。
- 实现 `checkShareStatus` 和 `grantShareReward` 方法。
- 更新 `onShow` 和 `onShareAppMessage` 钩子。

### 3.2 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
1.  **快速返回**: 点击分享，立即点“取消”或快速切回小程序（<3秒）。预期：提示“分享失败”，fakeCount=1。
2.  **正常分享**: 点击分享，在聊天窗口停留 >3秒，返回。预期：提示“分享成功”，次数+1，fakeCount=0。
3.  **保底机制**: 连续快速返回 2 次（提示失败），第 3 次快速返回。预期：提示“分享成功”（触发保底）。
