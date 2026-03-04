// app.js
const POWERUP_KEY = 'dice_powerup_data';

App({
  onLaunch() {
    // Check local storage for history asynchronously
    const key = 'dice_history';
    wx.getStorage({
      key: key,
      success: (res) => {
        // Refresh logic if needed, or just ensure key exists
        // Currently just ensuring it doesn't error out is enough
      },
      fail: () => {
        wx.setStorage({
          key: key,
          data: []
        });
      }
    });

    // Initialize PowerUp System
    this.initPowerUpSystem();
    
    // Initialize Guide State
    this.globalData.hasShownGuide = false;
  },

  // --- PowerUp System (Privilege System) ---

  // Helper: Get today's date string (YYYY-MM-DD)
  _getTodayStr() {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // Initialize: Check daily refresh logic
  initPowerUpSystem() {
    const today = this._getTodayStr();
    let data = wx.getStorageSync(POWERUP_KEY) || {
      lastDate: '',
      todayRemainingCount: 1, // Default initial count if no data
      isPowerupActive: false
    };

    // Daily Refresh Logic
    if (data.lastDate !== today) {
      // It's a new day
      // Rule: If count is 0 (or negative), reset to 1. If > 0, keep it.
      if (!data.todayRemainingCount || data.todayRemainingCount <= 0) {
        data.todayRemainingCount = 1;
      }
      // Update lastDate
      data.lastDate = today;
      
      // Save updated state
      wx.setStorageSync(POWERUP_KEY, data);
    }

    // Sync to globalData for fast access
    this.globalData.powerUp = data;
  },

  // Public API: Get current data (ensuring freshness)
  getPowerUpData() {
    // Re-run init logic to ensure cross-day validity (e.g. user kept app open overnight)
    this.initPowerUpSystem();
    return this.globalData.powerUp;
  },

  // Public API: Update data
  updatePowerUpData(newData) {
    const current = this.globalData.powerUp;
    const updated = { ...current, ...newData };
    
    // Update memory
    this.globalData.powerUp = updated;
    
    // Update storage
    wx.setStorageSync(POWERUP_KEY, updated);
  },

  globalData: {
    userInfo: null,
    config: {
      storageKeys: {
        history: 'dice_history'
      },
      audio: {
        shake: '/assets/shake.mp3',
        result: '/assets/result.mp3'
      },
      limits: {
        historyCount: 20
      }
    }
  }
})
