# 摇一摇逻辑修复计划 v1.1.2

## 1. 问题分析
- **现象**: 当色盅处于打开状态（`isCupOpen: true`）时，用户摇晃手机无法触发“摇一摇”动作。
- **原因**: 在 `initAccelerometer` 的监听回调中，存在一个判断条件 `!this.data.isCupOpen`，显式阻止了开盖状态下的摇动触发。
- **需求**: 无论色盅是开是关，摇晃手机都应能触发重新摇色子。

## 2. 解决方案

### 2.1 修改 `pages/index/index.js`
- **定位**: `initAccelerometer` 方法。
- **修改**: 移除 `if` 判断中的 `!this.data.isCupOpen` 条件。
- **逻辑确认**: `shake()` 方法内部第一行已经调用了 `this.resetCupPosition()`，所以即使在开盖状态下触发，代码也会自动先重置（盖上）色盅，然后开始摇动动画。这符合预期的交互逻辑。

## 3. 修改计划
1.  读取 `pages/index/index.js`。
2.  修改 `initAccelerometer` 中的判断逻辑。
3.  更新 `CHANGELOG.md` 记录 v1.1.2 变更。

## 4. 验证
- 在真机或模拟器中，先摇一次让色盅打开。
- 在色盅打开的状态下，再次摇晃设备。
- 预期结果：色盅瞬间盖上并开始摇动动画。
