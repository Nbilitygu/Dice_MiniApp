Page({
  data: {
    history: [],
    showPowerUp: false,
    todayRemainingCount: 0,
    showCustomToast: false,
    customToastText: ''
  },

  onLoad() {
    // Initialize Anti-Cheat Variables
    this.isSharing = false;
    this.shareStartTime = 0;
    this.fakeShareCount = 0;
  },

  onShow() {
    this.loadHistory();
    this.updatePowerUpInfo();
    this.checkShareStatus(); // Check if returning from share
  },

  // Anti-Cheat: Check Share Status
  checkShareStatus() {
    if (!this.isSharing) return;

    const duration = Date.now() - this.shareStartTime;
    // Logic: Duration >= 3s OR 3rd attempt (fakeShareCount >= 2)
    if (duration >= 3000 || this.fakeShareCount >= 2) {
      // Success
      this.grantShareReward();
      this.fakeShareCount = 0;
    } else {
      // Failed (Fake Share)
      this.fakeShareCount++;
      // Use Custom Top Toast for failure as well
      this.showTopToast('分享失败，请分享给好友或聚会群哦');
    }

    // Reset state
    this.isSharing = false;
    this.shareStartTime = 0;
  },

  // Reward Granting
  grantShareReward() {
    const app = getApp();
    const data = app.getPowerUpData();
    if (data) {
      app.updatePowerUpData({
        todayRemainingCount: data.todayRemainingCount + 1
      });
      this.updatePowerUpInfo();
      
      // Use Custom Top Toast to avoid conflict
      this.showTopToast('分享成功，变强次数 +1');
    }
  },
  
  // Custom Toast Helper
  showTopToast(text) {
      this.setData({
          showCustomToast: true,
          customToastText: text
      });
      
      // Hide after animation (2.5s)
      setTimeout(() => {
          this.setData({ showCustomToast: false });
      }, 2500);
  },

  updatePowerUpInfo() {
    const app = getApp();
    const data = app.getPowerUpData();
    this.setData({
      todayRemainingCount: data ? data.todayRemainingCount : 0
    });
  },

  // PowerUp Dialog Logic
  showPowerUpDialog() {
    this.setData({ showPowerUp: true });
  },

  hidePowerUpDialog() {
    this.setData({ showPowerUp: false });
  },

  usePowerUp() {
    const app = getApp();
    const data = app.getPowerUpData();
    
    if (data && data.todayRemainingCount > 0) {
      app.updatePowerUpData({ isPowerupActive: true });
      wx.showToast({ title: '你变强了！', icon: 'success' });
      this.hidePowerUpDialog();
      // Note: Count is deducted in index.js when rollDice is called
      
      // Auto navigate back to game page
      setTimeout(() => {
          const pages = getCurrentPages();
          if (pages.length > 1) {
              wx.navigateBack({ delta: 1 });
          } else {
              wx.reLaunch({ url: '/pages/index/index' });
          }
      }, 500);
    } else {
      wx.showToast({ title: '次数不足', icon: 'none' });
    }
  },

  onShareAppMessage() {
    // Mark sharing start
    this.isSharing = true;
    this.shareStartTime = Date.now();

    return {
      title: '来玩摇骰子吧！分享获得变强特权！',
      path: '/pages/index/index',
      imageUrl: '/assets/share.png'
    };
  },

  loadHistory() {
    const history = wx.getStorageSync('dice_history') || [];
    this.setData({ history });
  },

  clearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定要清除所有记录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('dice_history');
          this.loadHistory(); // Reload to update UI
        }
      }
    });
  }
})
