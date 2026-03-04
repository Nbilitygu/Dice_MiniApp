# 功能微调与交互优化计划 v1.5.0

## 1. 需求分析

### 1.1 默认色子数量调整
- **需求**: 将默认色子数量从 2 个改为 5 个。
- **原因**: 5个色子是该游戏最常用的配置。

### 1.2 手动关闭色盅交互优化
- **现象**: 目前在“非自动开”模式下，打开色盅后，无法通过向下拖动来关闭，只能点按钮。
- **原因**: `touchStart`, `touchMove`, `touchEnd` 逻辑中，如果 `isCupOpen` 为 true，直接 `return` 了，阻止了任何后续拖动。
- **目标**: 允许在开盖状态下，通过向下拖动（Delta > 0）来关闭色盅。

### 1.3 摇一摇灵敏度调整
- **现象**: 过于灵敏，拿起手机即触发。
- **原因**: `initAccelerometer` 中判断阈值可能过低（目前 `Math.abs(res.x) > 1 || Math.abs(res.y) > 1`）。
- **目标**: 提高触发阈值，确保是明显的“摇晃”动作。建议阈值提高到 `1.5` 或 `1.8`。

## 2. 实施方案

### 2.1 修改 `pages/index/index.js`

1.  **默认数量**:
    - 将 `data.diceCount` 的初始值改为 `5`。
    - `onLoad` 中的 `updateDice(2)` 改为 `updateDice(5)`。

2.  **摇一摇阈值**:
    - 修改 `initAccelerometer`。
    - 将 `Math.abs(res.x) > 1` 改为 `> 1.5` (需根据经验值微调，1.5 G 通常是较好的摇晃阈值)。

3.  **手动关闭逻辑**:
    - **`touchStart`**:
        - 移除 `this.data.isCupOpen` 的阻断条件。
        - *注意*: 如果是自动开模式 (`autoOpen: true`)，开盖后通常自动结算，不需要手动关。但如果用户想手动关？通常逻辑是“摇”就自动关了。这里需求明确是“非自动开模式”。
        - 修改判断: `if (this.data.shaking || (this.data.autoOpen && this.data.isCupOpen)) return;` —— 也就是说，只有在手动模式下，允许开盖后操作。
        - 记录 `touchStartY`。

    - **`touchMove`**:
        - 移除 `this.data.isCupOpen` 的阻断。
        - 逻辑分流:
            - **未开盖 (`!isCupOpen`)**: 允许向上拖 (`deltaY < 0`)。
            - **已开盖 (`isCupOpen`)**: 允许向下拖 (`deltaY > 0`)。
        - 计算 `newY`:
            - 如果是关盖过程（向上拖），基准是 `0`，`newY = deltaY` (负值)。
            - 如果是关盖过程（向下拖），基准是 `CONFIG.CUP_OPEN_Y` (-500)，`newY = CONFIG.CUP_OPEN_Y + deltaY`。
            - *简化逻辑*: 实际上 `cupY` 是相对于关闭位置的偏移。
            - 当已开盖时，`cupY` 是 `-500`。
            - 此时 `touchStartY` 是点击位置。
            - `deltaY` 是 `current - start`。
            - `newY` 应该是 `CONFIG.CUP_OPEN_Y + deltaY`。
            - 限制范围: `newY` 不能大于 `0` (完全关闭)。

    - **`touchEnd`**:
        - 移除 `this.data.isCupOpen` 的阻断。
        - 判断意图:
            - 如果是从关 -> 开: 阈值判断同原逻辑。
            - 如果是从开 -> 关:
                - 如果 `cupY > CONFIG.CLOSE_THRESHOLD` (比如 -200，即拉下来超过了一半)，则触发关闭 `resetCupPosition()`。
                - 否则回弹到开启状态 `openCup()`。

## 3. 修改计划

### 3.1 修改 `pages/index/index.js`
- 调整 `diceCount` 初始值。
- 调整 `initAccelerometer` 阈值。
- 重构 `touchStart`, `touchMove`, `touchEnd` 以支持双向拖动。

### 3.2 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
1.  **默认值**: 清缓存或重新编译，确认默认是 5 个色子。
2.  **摇一摇**: 拿起手机不应触发，用力摇晃才触发。
3.  **手动开关**:
    - 关闭“自动开”。
    - 摇一摇 -> 手动向上拖 -> 开盖。
    - 再次手动向下拖 -> 色盅跟随手指下移 -> 松手 -> 自动盖上。
