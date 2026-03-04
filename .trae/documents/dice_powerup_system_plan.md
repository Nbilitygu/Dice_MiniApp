# 特权系统（每日刷新机制）开发计划 v1.2.0

## 1. 需求分析
- **目标**: 实现一个基于本地缓存的“特权系统”状态管理。
- **核心功能**:
    1.  **持久化存储**: 使用 `wx.setStorageSync` / `wx.getStorageSync` 保存状态。
    2.  **每日刷新规则**: 
        - 每天首次打开小程序时检查。
        - **若今日剩余次数 (`todayRemainingCount`) 为 0**：重置为 1 次。
        - **若今日剩余次数 > 0**：保持不变（不充值，不覆盖）。
    3.  **字段管理**:
        - `todayRemainingCount`: 今日剩余特权次数。
        - `isPowerupActive`: 特权开关状态（必定豹子）。
        - `lastDate`: 记录最后一次更新的日期，用于判断是否跨天。

## 2. 技术方案

### 2.1 数据结构设计
在本地缓存中存储的对象结构如下：
```javascript
{
  "lastDate": "2023-10-27",       // 记录日期用于判断跨天
  "todayRemainingCount": 1,       // 剩余次数
  "isPowerupActive": false        // 开关状态
}
```

### 2.2 逻辑实现 (`app.js`)
将在 `app.js` 中增加以下全局方法：

1.  **`_getTodayStr()`**: 辅助函数，获取 `YYYY-MM-DD` 格式的当前日期字符串。

2.  **`initPowerUpSystem()`**:
    - 在 `onLaunch` 中调用。
    - 读取本地缓存 `dice_powerup_data`。
    - **跨天检查**:
        - 如果缓存中的 `lastDate` 与今日不同：
            - 判断 `todayRemainingCount`:
                - 若 `<= 0` (或不存在): 重置为 `1`。
                - 若 `> 0`: 保持不变（继承昨日剩余）。
            - 更新 `lastDate` 为今日。
            - 保存回缓存。
    - 将最新状态写入 `app.globalData.powerUp` 以便内存中快速访问。

3.  **`getPowerUpData()`**:
    - 为了防止用户长期不杀后台导致 `onLaunch` 不触发，每次获取数据前也应执行一次“跨天检查/初始化逻辑”（或者直接调用 `initPowerUpSystem` 的核心逻辑）。
    - 返回当前的特权状态数据。

4.  **`updatePowerUpData(newData)`**:
    - 接收部分更新数据（如 `{ todayRemainingCount: 0 }`）。
    - 合并到当前数据。
    - 更新 `globalData` 和本地缓存。

## 3. 修改计划

### 3.1 修改 `app.js`
- 添加常量定义 `POWERUP_KEY = 'dice_powerup_data'`。
- 实现上述 4 个方法。
- 在 `onLaunch` 中调用初始化。

### 3.2 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证案例
1.  **无缓存首次启动**: 检查 `todayRemainingCount` 是否为 1，`lastDate` 是否为今天。
2.  **同日重启**: 修改次数为 0，重启小程序，检查次数仍为 0（假设未跨天且未触发逻辑？不，同日不应重置）。
    - *修正*: 规则是“若为0...默认每天重置”。同日内如果用光了，重启不应重置。只有跨天才重置。
3.  **跨天重置**: 
    - 手动修改缓存 `lastDate` 为昨天，`todayRemainingCount` 为 0。启动 -> 变为 1。
    - 手动修改缓存 `lastDate` 为昨天，`todayRemainingCount` 为 5。启动 -> 保持 5。
