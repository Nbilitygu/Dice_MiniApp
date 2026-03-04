# 豹子特权逻辑接入计划 v1.2.1

## 1. 需求分析
- **目标**: 在生成色子结果的核心逻辑中，接入特权系统（PowerUp System）的判断。
- **流程**:
    1.  在 `rollDice`（或生成结果的函数）中，调用 `getApp().getPowerUpData()` 检查 `isPowerupActive` 状态。
    2.  **特权激活 (`true`)**:
        - 覆盖原有随机逻辑。
        - 根据当前色子数量 (`diceCount`)，生成一个“豹子”结果（所有色子点数相同，点数随机或固定）。
        - 消耗特权：将 `isPowerupActive` 重置为 `false`，并减少 `todayRemainingCount`（如果需求隐含了消耗次数的话，虽然用户描述只提到了还原开关状态，但结合上一轮的“今日剩余次数”，理应扣除次数）。
        - *用户明确要求*: "把这个全局属性给还原成为 false"。
    3.  **特权未激活 (`false`)**:
        - 保持原有随机逻辑不变。

## 2. 逻辑设计

### 2.1 豹子生成算法
- 获取当前色子数量 `count`。
- 随机选择一个点数 `targetValue` (1-6)。
- 生成数组 `new Array(count).fill(targetValue)`。
- 调用 `createDiceObject` 将数字转换为渲染对象。

### 2.2 修改 `pages/index/index.js`
- **定位**: `rollDice` 方法。
- **插入点**: 在 `const newDiceList = []` 之前。
- **伪代码**:
  ```javascript
  rollDice() {
      const app = getApp();
      const powerUpData = app.getPowerUpData();
      let newDiceList = [];
      
      if (powerUpData && powerUpData.isPowerupActive) {
          // 1. 生成豹子
          const targetValue = Math.floor(Math.random() * 6) + 1; // 随机豹子点数
          for (let i = 0; i < this.data.diceCount; i++) {
              newDiceList.push(this.createDiceObject(targetValue));
          }
          
          // 2. 消耗特权 (重置开关，减少次数)
          app.updatePowerUpData({
              isPowerupActive: false,
              todayRemainingCount: Math.max(0, powerUpData.todayRemainingCount - 1)
          });
          
      } else {
          // 原有随机逻辑
          for (let i = 0; i < this.data.diceCount; i++) {
              const val = Math.floor(Math.random() * 6) + 1;
              newDiceList.push(this.createDiceObject(val));
          }
      }
      
      // 后续布局逻辑保持不变
      this.randomizePositions(newDiceList);
      // ... setData ...
  }
  ```

## 3. 修改计划

### 3.1 修改 `pages/index/index.js`
- 引入特权判断逻辑。
- 实现豹子生成分支。
- 实现特权状态重置。

### 3.2 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
- **前置条件**: 手动在调试器修改 Storage 或代码，设置 `isPowerupActive: true`。
- **操作**: 摇一摇。
- **预期**:
    1.  结果必须是豹子（如 5个3）。
    2.  再次查看 Storage/数据，`isPowerupActive` 应变为 `false`。
    3.  再次摇一摇，结果应恢复随机。
