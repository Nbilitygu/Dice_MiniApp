# 分享图片配置计划 v1.1.3

## 1. 需求分析
- **目标**: 将小程序分享给好友时展示的卡片图片设置为项目中已有的 `assets/share.png`。
- **当前状态**: `onShareAppMessage` 仅配置了标题和路径，未指定图片，默认使用截图。

## 2. 修改方案

### 2.1 修改 `pages/index/index.js`
- **定位**: `onShareAppMessage` 函数。
- **修改**: 在返回的配置对象中添加 `imageUrl` 属性。
- **代码**:
  ```javascript
  onShareAppMessage() {
    return {
      title: '来玩摇骰子吧！',
      path: '/pages/index/index',
      imageUrl: '/assets/share.png' // 新增图片路径
    }
  }
  ```

## 3. 验证计划
- 开发者工具中模拟分享，查看图片是否加载成功。
- 真机调试分享给好友，确认卡片图片显示为定制的 `share.png`。

## 4. 文档更新
- 更新 `CHANGELOG.md` 记录 v1.1.3 版本变更。
