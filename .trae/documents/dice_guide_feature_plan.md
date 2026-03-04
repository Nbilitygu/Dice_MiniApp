# 新手引导与默认配置调整计划 v1.7.0

## 1. 需求分析
- **默认配置**: 将“自动开”模式默认设为关闭 (`autoOpen: false`)。
- **新手引导**:
    - **场景**: 用户首次进入小程序（或杀后台重启后首次），处于“非自动开”模式，且摇完色子后。
    - **表现**: 在色盅位置显示动态提示（向上箭头 + “滑开”文字）。
    - **规则**: 仅显示一次（Session 级别）。如果用户未关闭小程序，后续摇色子不再显示。

## 2. 实施方案

### 2.1 修改 `pages/index/index.js`
1.  **修改 `data`**:
    - `autoOpen`: 默认值改为 `false`。
    - `showGuide`: 新增状态，默认为 `false`。
2.  **新增 `app.globalData` 状态**:
    - 在 `app.js` 或 `pages/index/index.js` 的实例变量中记录 `hasShownGuide`。
    - 建议使用 `getApp().globalData.hasShownGuide` 来保证页面切换后状态依然保留（虽然本应用主要是单页，但为了稳健性）。或者直接在 `index.js` 的 `onLoad` 中初始化一个实例变量 `this.hasShownGuide = false`。由于需求是“未关闭小程序的情况下”，实例变量 (`this`) 在页面销毁前有效，但如果用户去历史页再回来，`onLoad` 可能会重新触发（取决于页面栈）。最稳妥的是 `app.globalData`。
3.  **触发逻辑 (`rollDice`)**:
    - 在摇完色子且动画结束的回调中（`setData` 回调里）。
    - 判断条件: `!this.data.autoOpen && !app.globalData.hasShownGuide`。
    - 执行: 
        - `setData({ showGuide: true })`。
        - `app.globalData.hasShownGuide = true`。
4.  **消失逻辑**:
    - 当用户开始拖动色盅 (`touchStart`) 或色盅打开 (`openCup`) 时，隐藏引导。
    - `setData({ showGuide: false })`。

### 2.2 修改 `pages/index/index.wxml`
- 新增引导元素容器 `.guide-container`。
- 包含：
    - `.guide-arrow`: CSS 动画实现的向上跳动箭头。
    - `.guide-text`: “向上滑开”。
- 绑定 `wx:if="{{showGuide}}"`。
- 定位：绝对定位在色盅上方或覆盖在色盅上。

### 2.3 修改 `pages/index/index.wxss`
- 编写箭头动画 (`@keyframes bounce`)。
- 样式设计：半透明背景或发光文字，确保显眼。

## 3. 修改计划

### 3.1 修改 `app.js`
- 初始化 `globalData.hasShownGuide = false`。

### 3.2 修改 `pages/index/index.js`
- 默认 `autoOpen: false`。
- 实现引导显示与隐藏逻辑。

### 3.3 修改 `pages/index/index.wxml` & `wxss`
- 添加引导 UI。

### 3.4 文档更新
- 更新 `CHANGELOG.md`。

## 4. 验证
1.  **冷启动**: 默认应为手动模式。
2.  **首次摇**: 摇完后，色盅上应出现跳动箭头和文字。
3.  **交互**: 手指触摸色盅，引导应立即消失。
4.  **再次摇**: 不应再出现引导。
5.  **重启**: 杀后台重进，应再次出现。
