# 色子侧面消失修复与按钮优化计划 v1.0.4

## 1. 问题分析

### 1.1 色子侧面消失 (Invisible Sides)
- **现象**: 用户反馈 v1.0.3 更新后，色子的侧面完全消失了。
- **原因**: 
    - 我在 v1.0.3 中给 `.face` 添加了 `backface-visibility: hidden`。
    - 微信小程序的 3D 渲染环境（尤其是真机）可能对 `backface-visibility` 的处理与标准 Web 略有不同，或者因为我将面片紧贴 (`translateZ(36rpx)`)，在某些角度下，侧面被判定为“背面”而被隐藏。
    - 特别是当色子旋转时，如果法线方向计算稍微偏差，`backface-visibility: hidden` 就会导致本该显示的面片消失。
- **解决方案**:
    - **移除 `backface-visibility: hidden`**：既然它导致了副作用，必须移除。
    - **替代方案 (防止透视红色)**：
        - 保持 `translateZ(36rpx)` 的紧密贴合。
        - 依赖内部填充块 (`.inner`) 的不透明度来遮挡背面的红色。
        - v1.0.3 中我已经将 `.inner` 尺寸增大到 99%，理论上它已经能很好地遮挡背面了，所以 `backface-visibility` 其实是不必要的。

### 1.2 复位按钮优化 (Reset Button Polish)
- **需求**: 
    - 移动按钮位置到“托盘下面”。
    - 替换“锁”图标，改用“盖回色盅”文字或复位图标。
- **设计**:
    - **位置**: 放置在 `bottom-controls` 区域的顶部（即摇一摇按钮的上方），或者悬浮在托盘右下角。考虑到操作便利性，建议放在**摇一摇按钮上方**，作为次级操作。
    - **样式**: 使用文字按钮“盖回色盅”，配一个小的撤销/复位图标（如 `↩` 或 `↻`），比纯图标更直观。
    - **布局**: 使用 Flex 布局，确保不遮挡摇一摇按钮。

## 2. 修改内容

### 2.1 CSS (`pages/index/index.wxss`)
- **.face**: 移除 `backface-visibility: hidden`。
- **.btn-close**: 
    - 修改样式为文字按钮（长条形或胶囊形）。
    - 调整位置，使其位于 `btn-shake` 上方约 20rpx 处。
    - 设置背景色为半透明深色，文字为金色，与整体风格统一。

### 2.2 WXML (`pages/index/index.wxml`)
- 修改复位按钮的内容：`<text class="reset-icon">↻</text> 盖回色盅`。

## 3. 变更记录
- 更新 `CHANGELOG.md`，添加 v1.0.4 记录。
