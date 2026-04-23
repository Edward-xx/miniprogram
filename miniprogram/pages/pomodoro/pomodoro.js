Page({
  data: {
    isRunning: false,
    mode: 'work',
    timeLeft: 25 * 60,
    defaultTime: 25 * 60,
    workMinutes: 25,
    breakMinutes: 5,
    longBreakMinutes: 15,
    currentSession: 1,
    totalSessions: 4,
    dailyTarget: 8,
    displayTime: '25:00',
    progress: 0,
    modeText: '工作时间',
    stats: {
      completedSessions: 0,
      totalMinutes: 0,
      todayMinutes: 0
    },
    timer: null,
    showTip: false,
    tipText: '',
    tips: [
      '💡 保持专注，让效率翻倍！',
      '🍅 一个番茄钟 = 25分钟专注',
      '☕ 休息是为了更好地工作',
      '💪 坚持下去，你会看到改变',
      '🎯 目标就在眼前！'
    ]
  },

  onLoad() {
    this.loadStats()
    this.updateDisplayTime()
    this.showRandomTip()
  },

  onShow() {
    this.loadStats()
  },

  onUnload() {
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  loadStats() {
    const stats = wx.getStorageSync('pomodoroStats') || {
      completedSessions: 0,
      totalMinutes: 0,
      todayMinutes: 0,
      lastDate: ''
    }
    
    const today = new Date().toDateString()
    
    if (stats.lastDate !== today) {
      stats.todayMinutes = 0
      stats.lastDate = today
    }
    
    this.setData({ stats })
  },

  saveStats() {
    wx.setStorageSync('pomodoroStats', this.data.stats)
  },

  showRandomTip() {
    const tips = this.data.tips
    const randomTip = tips[Math.floor(Math.random() * tips.length)]
    this.setData({
      showTip: true,
      tipText: randomTip
    })
    
    setTimeout(() => {
      this.setData({ showTip: false })
    }, 5000)
  },

  updateDisplayTime() {
    const minutes = Math.floor(this.data.timeLeft / 60)
    const seconds = this.data.timeLeft % 60
    const displayTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    this.setData({ displayTime })
    
    const totalTime = this.data.mode === 'work' 
      ? this.data.workMinutes * 60 
      : (this.data.mode === 'shortBreak' 
        ? this.data.breakMinutes * 60 
        : this.data.longBreakMinutes * 60)
    
    const progress = (1 - this.data.timeLeft / totalTime) * 283
    this.setData({ progress })
  },

  toggleTimer() {
    if (this.data.isRunning) {
      this.pauseTimer()
    } else {
      this.startTimer()
    }
  },

  startTimer() {
    this.setData({ isRunning: true })
    
    const timer = setInterval(() => {
      let { timeLeft, mode, currentSession, totalSessions, stats } = this.data
      
      if (timeLeft > 0) {
        timeLeft--
        this.setData({ timeLeft })
        this.updateDisplayTime()
        
        if (mode === 'work') {
          stats.todayMinutes++
          this.setData({ stats })
        }
      } else {
        this.completeSession()
      }
    }, 1000)
    
    this.setData({ timer })
  },

  pauseTimer() {
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
    this.setData({ isRunning: false })
  },

  resetTimer() {
    this.pauseTimer()
    const defaultTime = this.data.mode === 'work' 
      ? this.data.workMinutes * 60 
      : (this.data.mode === 'shortBreak' 
        ? this.data.breakMinutes * 60 
        : this.data.longBreakMinutes * 60)
    
    this.setData({
      timeLeft: defaultTime,
      defaultTime
    })
    this.updateDisplayTime()
  },

  skipTimer() {
    this.completeSession()
  },

  completeSession() {
    this.pauseTimer()
    const { mode, currentSession, totalSessions, stats } = this.data
    
    if (mode === 'work') {
      stats.completedSessions++
      stats.totalMinutes += this.data.workMinutes
      
      if (currentSession >= totalSessions) {
        this.setMode('longBreak')
        this.setData({ currentSession: 1 })
      } else {
        this.setMode('shortBreak')
        this.setData({ currentSession: currentSession + 1 })
      }
    } else {
      this.setMode('work')
    }
    
    this.saveStats()
    wx.vibrateShort()
    wx.showToast({
      title: mode === 'work' ? '🎉 完成一个番茄！' : '☕ 休息结束',
      icon: 'none'
    })
  },

  setMode(mode) {
    let timeLeft, modeText
    
    if (mode === 'work') {
      timeLeft = this.data.workMinutes * 60
      modeText = '工作时间'
    } else if (mode === 'shortBreak') {
      timeLeft = this.data.breakMinutes * 60
      modeText = '短休息'
    } else {
      timeLeft = this.data.longBreakMinutes * 60
      modeText = '长休息'
    }
    
    this.setData({
      mode,
      timeLeft,
      defaultTime: timeLeft,
      modeText
    })
    this.updateDisplayTime()
  },

  adjustWorkTime(e) {
    const type = e.currentTarget.dataset.type
    let workMinutes = this.data.workMinutes
    
    if (type === 'plus' && workMinutes < 60) {
      workMinutes += 5
    } else if (type === 'minus' && workMinutes > 5) {
      workMinutes -= 5
    }
    
    this.setData({ workMinutes })
    if (this.data.mode === 'work' && !this.data.isRunning) {
      this.setData({
        timeLeft: workMinutes * 60,
        defaultTime: workMinutes * 60
      })
      this.updateDisplayTime()
    }
  },

  adjustBreakTime(e) {
    const type = e.currentTarget.dataset.type
    let breakMinutes = this.data.breakMinutes
    
    if (type === 'plus' && breakMinutes < 30) {
      breakMinutes += 5
    } else if (type === 'minus' && breakMinutes > 1) {
      breakMinutes -= 5
    }
    
    this.setData({ breakMinutes })
  },

  adjustDailyTarget(e) {
    const type = e.currentTarget.dataset.type
    let dailyTarget = this.data.dailyTarget
    
    if (type === 'plus' && dailyTarget < 20) {
      dailyTarget++
    } else if (type === 'minus' && dailyTarget > 1) {
      dailyTarget--
    }
    
    this.setData({ dailyTarget })
  }
})
