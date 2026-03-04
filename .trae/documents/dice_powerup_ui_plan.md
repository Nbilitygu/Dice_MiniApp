# 历史页面“变强”功能接入计划 v1.3.0

## 1. 需求分析
- **目标**: 在历史记录页面 (`pages/history/history`) 增加特权（变强）功能的入口。
- **UI交互**:
    - **入口按钮**: 在历史页面右上角或底部添加一个带图标的“变强”按钮。
    - **弹窗**: 点击按钮后弹出自定义弹窗。
    - **弹窗内容**:
        - 标题: "分享好友可以获得变强次数"
        - 描述: "当前可用次数: {todayRemainingCount}"
        - 按钮: "立即分享" (Open-type Share), "马上使用" (Action)
- **业务逻辑**:
    - **马上使用**:
        - 检查 `todayRemainingCount > 0`。
        - 成功: 
            - 开启特权 (`isPowerupActive = true`)。
            - 提示 "你变强了！"。
            - **关键逻辑调整**: 此时**不扣除次数**。扣除动作由 `pages/index/index.js` 中的 `rollDice` 触发（复用 v1.2.1 的逻辑，即“使用特权时才扣除”）。
    - **立即分享**:
        - 按钮需支持 `open-type="share"`。
        - 分享成功后（通过 `onShareAppMessage` 被调用的事实，虽然无法精准判断是否发送成功，但作为简单奖励机制可行）。
        - 奖励逻辑：`todayRemainingCount + 1`。
        - 提示“分享成功，次数+1”。

## 2. 实施方案

### 2.1 修改 `pages/history/history.wxml`
- 添加“变强”悬浮按钮（Floating Action Button）。
- 添加自定义弹窗组件（使用 `<view>` 覆盖层）。
    - 包含：标题、剩余次数文本、两个按钮。

### 2.2 修改 `pages/history/history.wxss`
- 编写按钮和弹窗的样式。

### 2.3 修改 `pages/history/history.js`
- `onShow`: 调用 `app.getPowerUpData()` 获取最新数据，更新 `todayRemainingCount` 到 `data`。
- `showPowerUpDialog`: 显示弹窗。
- `hidePowerUpDialog`: 关闭弹窗。
- `usePowerUp`: 
    - 检查 `todayRemainingCount > 0`。
    - 调用 `app.updatePowerUpData({ isPowerupActive: true })`。
    - 提示 `wx.showToast({ title: '你变强了！' })`。
    - 关闭弹窗。
- `onShareAppMessage`: 
    - 配置分享内容。
    - **增加次数逻辑**:
        - 获取当前数据。
        - 更新 `todayRemainingCount: current + 1`。
        - 调用 `app.updatePowerUpData`。
        - 提示 `wx.showToast({ title: '分享成功，次数+1' })`。

### 2.4 关联检查
- `pages/index/index.js`: v1.2.1 已实现的 `rollDice` 逻辑（检查开关 -> 生成豹子 -> 关开关 -> 扣次数）完全符合当前需求，无需修改。

## 3. 验证
1.  进入历史页，点击变强按钮。
2.  看到弹窗，显示次数。
3.  点击分享 -> 次数+1。
4.  点击使用 -> 提示变强（此时次数不变，开关打开）。
5.  回到首页 -> 摇一摇 -> 必出豹子 -> 开关自动关闭 -> 次数-1。
