const app = getApp()

Page({
  data: {
    greeting: '',
    currentDate: '',
    stats: {
      diaryCount: 0,
      todoDone: 0,
      todoTotal: 0,
      pomodoroMinutes: 0,
      checkinDays: 0
    },
    tools: [
      { id: 'diary', name: '日记', desc: '记录每一天', icon: '📔', color: '#FFE4E1', path: '/pages/diary/diary' },
      { id: 'todo', name: '待办', desc: '任务清单', icon: '📝', color: '#E8F5E9', path: '/pages/todo/todo' },
      { id: 'pomodoro', name: '番茄钟', desc: '专注计时', icon: '🍅', color: '#FFEBEE', path: '/pages/pomodoro/pomodoro' },
      { id: 'draw', name: '抽奖', desc: '幸运抽奖', icon: '🎁', color: '#E3F2FD', path: '/pages/draw/draw' },
      { id: 'checkin', name: '打卡', desc: '每日签到', icon: '✅', color: '#FFF3E0', path: '/pages/checkin/checkin' },
    ]
  },

  onShow() {
    this.updateDate()
    this.loadStats()
  },

  updateDate() {
    const now = new Date()
    const hours = now.getHours()
    let greeting = '你好'
    
    if (hours >= 5 && hours < 9) greeting = '早上好，清晨的阳光对你微笑'
    else if (hours >= 9 && hours < 12) greeting = '上午好'
    else if (hours >= 12 && hours < 14) greeting = '中午好'
    else if (hours >= 14 && hours < 18) greeting = '下午好'
    else if (hours >= 18 && hours < 22) greeting = '晚上好'
    else greeting = '夜深了，早点休息吧~'

    const month = now.getMonth() + 1
    const day = now.getDate()
    const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()]
    
    this.setData({
      greeting,
      currentDate: `${month}月${day}日 ${weekday}`
    })
  },

  loadStats() {
    const diaryList = wx.getStorageSync('diaryList') || []
    const todoList = wx.getStorageSync('todoList') || []
    const checkinData = wx.getStorageSync('checkinData')
    const pomodoroStats = wx.getStorageSync('pomodoroStats') || { totalMinutes: 0 }

    const today = new Date().toDateString()
    const todayDiaries = diaryList.filter(d => new Date(d.date).toDateString() === today)
    const todoDone = todoList.filter(t => t.done).length
    
    let checkinDays = 0
    if (checkinData && checkinData.history) {
      checkinDays = checkinData.history.length
    }

    this.setData({
      stats: {
        diaryCount: todayDiaries.length,
        todoDone,
        todoTotal: todoList.length,
        pomodoroMinutes: pomodoroStats.totalMinutes || 0,
        checkinDays
      }
    })
  },

  navigateToTool(e) {
    const path = e.currentTarget.dataset.path
    if (path) {
      wx.navigateTo({ url: path })
    }
  },

  quickAction(e) {
    const action = e.currentTarget.dataset.action
    
    switch(action) {
      case 'newDiary':
        wx.navigateTo({ url: '/pages/diary/diary?action=new' })
        break
      case 'newTodo':
        wx.navigateTo({ url: '/pages/todo/todo?action=new' })
        break
      case 'startPomodoro':
        wx.switchTab({ url: '/pages/pomodoro/pomodoro' })
        break
      case 'checkin':
        wx.switchTab({ url: '/pages/checkin/checkin' })
        break
    }
  }
})
