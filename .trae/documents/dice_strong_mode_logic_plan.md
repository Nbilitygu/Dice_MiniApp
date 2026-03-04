# 变强模式（Strong Mode）色子生成逻辑重构计划 v1.4.0

## 1. 需求分析
- **目标**: 实现一个新的色子结果生成函数，用于“变强模式”（PowerUp Mode）。
- **游戏规则**: 
    - 1点是赖子（Wildcard）。
    - 目标是生成一副“强牌”（Strong Hand）。
- **生成逻辑**:
    1.  **输入**: `diceCount` (2-5)。
    2.  **主目标点数 (`targetNum`)**: 随机 [2, 3, 4, 5, 6]。
    3.  **有效牌数量 (`strongCount`)**:
        - 若 `diceCount === 2`: `strongCount = 2` (全强)。
        - 若 `diceCount > 2`: `strongCount = diceCount - 1` (留一张废牌)。
    4.  **赖子数量 (`wildCount`)**: 随机 1 或 2 个（但不超过 `strongCount`）。
    5.  **组装强牌**:
        - 先放入 `wildCount` 个 `1`。
        - 剩余位置 (`strongCount - wildCount`) 全部填入 `targetNum`。
    6.  **填补废牌**:
        - 若数组长度 < `diceCount`，生成一个废牌 `trashNum`。
        - `trashNum` 不能是 `1`，也不能是 `targetNum`。
    7.  **洗牌**: 随机打乱数组。
    8.  **返回**: 纯数字数组。

## 2. 代码实现方案

### 2.1 新增函数 `generateStrongDice(diceCount)`
该函数将放置在 `pages/index/index.js` 中，供 `rollDice` 调用。

### 2.2 逻辑细节
```javascript
generateStrongDice(diceCount) {
    // 1. 主目标点数 (2-6)
    const targetNum = Math.floor(Math.random() * 5) + 2;

    // 2. 有效牌数量
    const strongCount = (diceCount === 2) ? 2 : diceCount - 1;

    // 3. 赖子数量 (1-2, max strongCount)
    let wildCount = Math.floor(Math.random() * 2) + 1;
    if (wildCount > strongCount) wildCount = strongCount;

    const result = [];

    // 4. 组装强牌
    // 4.1 放入赖子 '1'
    for (let i = 0; i < wildCount; i++) {
        result.push(1);
    }
    // 4.2 放入主目标点数
    for (let i = 0; i < (strongCount - wildCount); i++) {
        result.push(targetNum);
    }

    // 5. 填补废牌 (如果需要)
    if (result.length < diceCount) {
        let trashNum;
        do {
            trashNum = Math.floor(Math.random() * 6) + 1;
        } while (trashNum === 1 || trashNum === targetNum);
        result.push(trashNum);
    }

    // 6. 洗牌 (Fisher-Yates Shuffle)
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}
```

### 2.3 集成到 `rollDice`
修改 `rollDice` 方法，当 `isPowerupActive` 为 `true` 时，调用此函数替代之前的“纯豹子”逻辑。

## 3. 修改计划

### 3.1 修改 `pages/index/index.js`
- 添加 `generateStrongDice` 方法。
- 修改 `rollDice` 方法，接入新逻辑。

### 3.2 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
- **输入**: diceCount = 5。
- **可能结果**:
    - Target=6, Wild=1: `[1, 6, 6, 6, 2]` (3个6+1个1=4个6，废牌2)。
    - Target=4, Wild=2: `[1, 1, 4, 4, 5]` (2个4+2个1=4个4，废牌5)。
- **输入**: diceCount = 2。
- **可能结果**: `[1, 5]` (1个5+1个1=2个5，豹子)。
