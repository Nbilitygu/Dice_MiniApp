const app = getApp()

const CONFIG = {
  DICE_SIZE: 72,
  AREA_SIZE: 340,
  RADIUS: 160,
  MIN_DISTANCE_FACTOR: 1.2,
  MAX_ATTEMPTS: 50,
  COLLISION_OFFSET: 40,
  ANIMATION_DURATION: 800,
  CUP_OPEN_Y: -500,
  MAX_DRAG_Y: -600,
  OPEN_THRESHOLD: -200
};

Page({
  data: {
    diceCount: 5, // Default dice count
    diceList: [], // Array of objects { value, x, y, angle, dots: [] }
    shaking: false,
    cupY: 0, // Y offset for cup (manual or auto)
    isCupOpen: false,
    autoOpen: false, // Default to false (manual open)
    showGuide: false, // Newbie guide state
    audioCtxShake: null,
    audioCtxResult: null,
    touchStartY: 0,
    isAnimating: false // State to control CSS transition class
  },

  onLoad() {
    this.lastShakeTime = 0; // Initialize last shake timestamp
    this.initAudio();
    this.initAccelerometer();
    this.updateDice(5); // Initialize with 5 dice
    // Set initial closed state visual
    this.resetCupPosition();
  },

  onUnload() {
    if (this.data.audioCtxShake) this.data.audioCtxShake.destroy();
    if (this.data.audioCtxResult) this.data.audioCtxResult.destroy();
    wx.stopAccelerometer();
  },

  initAudio() {
    // Initialize audio contexts
    // Note: User needs to provide shake.mp3 and result.mp3 in assets folder
    const shakeAudio = wx.createInnerAudioContext();
    shakeAudio.src = app.globalData.config.audio.shake;
    shakeAudio.onError((res) => {
      console.error('Shake audio error:', res.errMsg);
    });
    
    const resultAudio = wx.createInnerAudioContext();
    resultAudio.src = app.globalData.config.audio.result;
    resultAudio.onError((res) => {
      console.error('Result audio error:', res.errMsg);
    });

    this.setData({
      audioCtxShake: shakeAudio,
      audioCtxResult: resultAudio
    });
  },

  initAccelerometer() {
    wx.onAccelerometerChange((res) => {
      // Simple shake detection logic
      if (!this.data.shaking && (Math.abs(res.x) > 1.5 || Math.abs(res.y) > 1.5)) {
        this.shake();
      }
    });
    wx.startAccelerometer({ interval: 'game' });
  },

  updateDice(count) {
    // Generate initial values
    const newDiceList = [];
    for(let i=0; i<count; i++) {
        newDiceList.push(this.createDiceObject(1));
    }
    // Reposition them neatly for initial state
    this.randomizePositions(newDiceList, true);
    this.setData({ diceList: newDiceList });
  },
  
  createDiceObject(value) {
      // Standard Dice Neighbor Map (Top -> [Front, Right, Back, Left, Bottom])
      // Opposites sum to 7.
      // We pick a random rotation for the side values to ensure variety, 
      // but keep valid opposite pairs.
      // Top: value, Bottom: 7-value.
      // Sides: The remaining 4 numbers.
      
      const allNums = [1, 2, 3, 4, 5, 6];
      const top = value;
      const bottom = 7 - value;
      let sides = allNums.filter(n => n !== top && n !== bottom);
      
      // Randomly shuffle sides for Front/Right/Back/Left
      // Note: In real dice, chirality is fixed (Left vs Right handed), but random is fine for visual.
      sides.sort(() => Math.random() - 0.5);

      return {
          value: value,
          x: 0,
          y: 0,
          angle: 0,
          faceValues: {
              top: top,
              bottom: bottom,
              front: sides[0],
              right: sides[1],
              back: sides[2],
              left: sides[3]
          },
          // Pre-calculate dot arrays for each face to simplify WXML
          dots: {
              top: new Array(top).fill(0),
              bottom: new Array(bottom).fill(0),
              front: new Array(sides[0]).fill(0),
              right: new Array(sides[1]).fill(0),
              back: new Array(sides[2]).fill(0),
              left: new Array(sides[3]).fill(0)
          }
      };
  },

  generateStrongDice(diceCount) {
      // 1. Target Number (2-6)
      const targetNum = Math.floor(Math.random() * 5) + 2;
  
      // 2. Strong Count
      const strongCount = (diceCount === 2) ? 2 : diceCount - 1;
  
      // 3. Wildcard Count (1-2, max strongCount)
      let wildCount = Math.floor(Math.random() * 2) + 1;
      if (wildCount > strongCount) wildCount = strongCount;
  
      const result = [];
  
      // 4. Assemble Strong Hand
      // 4.1 Add Wildcards '1'
      for (let i = 0; i < wildCount; i++) {
          result.push(1);
      }
      // 4.2 Add Target Number
      for (let i = 0; i < (strongCount - wildCount); i++) {
          result.push(targetNum);
      }
  
      // 5. Fill Trash (if needed)
      if (result.length < diceCount) {
          let trashNum;
          do {
              trashNum = Math.floor(Math.random() * 6) + 1;
          } while (trashNum === 1 || trashNum === targetNum);
          result.push(trashNum);
      }
  
      // 6. Shuffle (Fisher-Yates)
      for (let i = result.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [result[i], result[j]] = [result[j], result[i]];
      }
  
      return result;
  },

  // Generate random positions with Collision Detection
  randomizePositions(diceList, isInitial = false) {
      const areaSize = CONFIG.AREA_SIZE; 
      const r = CONFIG.RADIUS; 
      const diceSize = CONFIG.DICE_SIZE; 
      const minDistance = diceSize * CONFIG.MIN_DISTANCE_FACTOR; 

      const placedPositions = [];

      diceList.forEach((dice, index) => {
          let x, y, angle;
          let collision = true;
          let attempts = 0;
          const maxAttempts = CONFIG.MAX_ATTEMPTS;

          while (collision && attempts < maxAttempts) {
              attempts++;
              
              // Random position
              // Use random angle and distance for circular distribution
              const theta = Math.random() * 2 * Math.PI;
              const radius = Math.sqrt(Math.random()) * r; // Sqrt for uniform distribution
              
              x = radius * Math.cos(theta);
              y = radius * Math.sin(theta);
              
              // Check collision with already placed dice
              collision = false;
              for (const pos of placedPositions) {
                  const dx = x - pos.x;
                  const dy = y - pos.y;
                  const distance = Math.sqrt(dx*dx + dy*dy);
                  if (distance < minDistance) {
                      collision = true;
                      break;
                  }
              }
          }

          // If could not find spot after max attempts, try to place it anyway (fallback)
          // or slightly offset from last one.
          if (collision && placedPositions.length > 0) {
               x = placedPositions[placedPositions.length-1].x + CONFIG.COLLISION_OFFSET; 
               y = placedPositions[placedPositions.length-1].y + CONFIG.COLLISION_OFFSET;
          } else if (collision) {
               // First dice failed? Unlikely but fallback to center
               x = 0; y = 0;
          }

          angle = Math.floor(Math.random() * 360);
          
          dice.x = x;
          dice.y = y;
          dice.angle = angle;
          
          placedPositions.push({x, y});
      });
  },

  decreaseDice() {
      if (this.data.diceCount > 1) {
          const newCount = this.data.diceCount - 1;
          this.setData({ diceCount: newCount });
          this.updateDice(newCount);
      }
  },

  increaseDice() {
      if (this.data.diceCount < 5) {
          const newCount = this.data.diceCount + 1;
          this.setData({ diceCount: newCount });
          this.updateDice(newCount);
      }
  },

  toggleAutoOpen() {
      this.setData({ autoOpen: !this.data.autoOpen });
  },

  resetCupPosition() {
      // Base position: rotateX(40deg) translateY(-20rpx) translateZ(60rpx)
      // We control extra translateY via cupY
      this.setData({ 
          cupY: 0,
          isCupOpen: false
      });
  },

  shake() {
    const now = Date.now();
    if (this.data.shaking || (now - this.lastShakeTime < 500)) return;
    this.lastShakeTime = now;

    this.resetCupPosition();
    this.setData({ shaking: true });
    
    // Play Sound
    if(this.data.audioCtxShake) {
        this.data.audioCtxShake.stop();
        this.data.audioCtxShake.play();
    }

    // Vibrate
    wx.vibrateLong();

    // Animation duration 
    setTimeout(() => {
      this.rollDice();
    }, CONFIG.ANIMATION_DURATION);
  },

  rollDice() {
    const app = getApp();
    const powerUpData = app.getPowerUpData();
    let newDiceList = [];

    // Check PowerUp (Strong Mode)
    if (powerUpData && powerUpData.isPowerupActive) {
        // 1. Generate Strong Hand (Wildcards + Target)
        const strongValues = this.generateStrongDice(this.data.diceCount);
        
        for (const val of strongValues) {
            newDiceList.push(this.createDiceObject(val));
        }

        // 2. Consume PowerUp (Reset switch, decrease count)
        app.updatePowerUpData({
            isPowerupActive: false,
            todayRemainingCount: Math.max(0, powerUpData.todayRemainingCount - 1)
        });
    } else {
        // Standard Random Logic
        for (let i = 0; i < this.data.diceCount; i++) {
            const val = Math.floor(Math.random() * 6) + 1;
            newDiceList.push(this.createDiceObject(val));
        }
    }
    
    this.randomizePositions(newDiceList);

    this.setData({
      diceList: newDiceList,
      shaking: false,
    }, () => {
        // Result feedback
        wx.vibrateShort();
        
        // Play Result Sound immediately when result is ready
        if(this.data.audioCtxResult) {
            this.data.audioCtxResult.stop();
            this.data.audioCtxResult.play();
        }

        if (this.data.autoOpen) {
            this.openCup();
        } else {
            // Show guide if manual mode and not shown yet
            if (!app.globalData.hasShownGuide) {
                this.setData({ showGuide: true });
                app.globalData.hasShownGuide = true;
            }
        }
    });
  },

  openCup() {
      // Hide guide if open
      if (this.data.showGuide) {
          this.setData({ showGuide: false });
      }

      // Animate cup opening
      this.setData({ 
          cupY: CONFIG.CUP_OPEN_Y,
          isCupOpen: true,
          isAnimating: true // Ensure animation is on for auto open
      });
      
      // Save history after open
      const values = this.data.diceList.map(d => d.value);
      this.saveHistory(values);
  },

  // Manual Reveal Logic
  touchStart(e) {
      // Hide guide on interaction
      if (this.data.showGuide) {
          this.setData({ showGuide: false });
      }

      // Allow manual interaction only when NOT shaking AND (Manual Mode OR Cup is Closed)
      // Actually, if cup is open in Manual Mode, we want to allow closing it.
      if (this.data.shaking || (this.data.autoOpen && this.data.isCupOpen)) return;
      
      // Disable animation during drag for instant response
      this.setData({ 
          touchStartY: e.touches[0].clientY,
          isAnimating: false 
      });
  },

  touchMove(e) {
      if (this.data.shaking || (this.data.autoOpen && this.data.isCupOpen)) return;
      
      const currentY = e.touches[0].clientY;
      const deltaY = currentY - this.data.touchStartY;
      
      if (!this.data.isCupOpen) {
          // OPENING: Only allow moving up (negative delta)
          if (deltaY < 0) {
              const newY = Math.max(deltaY, CONFIG.MAX_DRAG_Y);
              this.setData({ cupY: newY });
          }
      } else {
          // CLOSING: Only allow moving down (positive delta)
          if (deltaY > 0) {
              // Current base is CUP_OPEN_Y (-500), adding positive delta moves it towards 0
              let newY = CONFIG.CUP_OPEN_Y + deltaY;
              // Don't go past 0 (fully closed)
              newY = Math.min(newY, 0);
              this.setData({ cupY: newY });
          }
      }
  },

  touchEnd(e) {
      if (this.data.shaking || (this.data.autoOpen && this.data.isCupOpen)) return;
      
      // Re-enable animation for smooth snap back or open
      this.setData({ isAnimating: true }, () => {
          if (!this.data.isCupOpen) {
              // Was attempting to OPEN
              if (this.data.cupY < CONFIG.OPEN_THRESHOLD) {
                  this.openCup();
              } else {
                  this.setData({ cupY: 0 }); // Snap back closed
              }
          } else {
              // Was attempting to CLOSE
              // If moved down enough (cupY > OPEN_THRESHOLD which is -200, meaning closer to 0 than -500)
              // Wait, OPEN_THRESHOLD is -200. Open position is -500. 0 is closed.
              // So if cupY > -200 (e.g. -100), it's close to closing.
              // Let's use a symmetric threshold relative to open position?
              // Or just reuse OPEN_THRESHOLD (-200). If cupY > -200, close it.
              if (this.data.cupY > CONFIG.OPEN_THRESHOLD) {
                  this.resetCupPosition(); // Close it
              } else {
                  this.openCup(); // Snap back open
              }
          }
      });
  },

  saveHistory(values) {
    const key = app.globalData.config.storageKeys.history;
    wx.getStorage({
      key: key,
      success: (res) => {
        let history = res.data || [];
        const total = values.reduce((a, b) => a + b, 0);
        const record = {
          time: new Date().toLocaleTimeString(),
          result: values,
          total: total
        };
        history.unshift(record);
        if (history.length > app.globalData.config.limits.historyCount) history.pop();
        wx.setStorage({
          key: key,
          data: history
        });
      },
      fail: () => {
        // Handle case where no history exists yet
        const total = values.reduce((a, b) => a + b, 0);
        const record = {
          time: new Date().toLocaleTimeString(),
          result: values,
          total: total
        };
        wx.setStorage({
          key: key,
          data: [record]
        });
      }
    });
  },

  goToHistory() {
    wx.navigateTo({
      url: '/pages/history/history',
    });
  },

  closeCup() {
      this.resetCupPosition();
  },

  onShareAppMessage() {
    return {
      title: '来玩摇骰子吧！',
      path: '/pages/index/index',
      imageUrl: '/assets/share.png'
    }
  }
})
