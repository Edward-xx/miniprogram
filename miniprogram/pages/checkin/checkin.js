const request = require('../../utils/request.js')
const app = getApp()

Page({
  data: {
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    calendarDays: [],
    checkinData: null,
    todayChecked: false,
    totalDays: 0,
    currentMonthDays: 0,
    streakDays: 0,
    checkRate: 0,
    habits: [
      { id: '1', name: '喝水', icon: '💧', checked: false },
      { id: '2', name: '运动', icon: '🏃', checked: false },
      { id: '3', name: '阅读', icon: '📖', checked: false },
      { id: '4', name: '早睡', icon: '🌙', checked: false },
      { id: '5', name: '冥想', icon: '🧘', checked: false }
    ]
  },

  onLoad() {
    this.loadCheckinData()
    this.loadHabits()
    this.generateCalendar()
  },

  onShow() {
    this.checkTodayStatus()
  },

  loadCheckinData() {
    request.get('/api/checkin/').then(list => {
      const history = list.map(item => item.date)
      const data = { history }
      app.saveCheckin(data)
      this.setData({ checkinData: data })
      this.calculateStats()
      this.generateCalendar()
    }).catch(err => {
      console.log('获取签到失败，使用本地存储', err)
      const data = wx.getStorageSync('checkinData')
      this.setData({ checkinData: data })
      this.calculateStats()
    })
  },

  loadHabits() {
    const habits = wx.getStorageSync('habits') || [
      { id: '1', name: '喝水', icon: '💧', checked: false },
      { id: '2', name: '运动', icon: '🏃', checked: false },
      { id: '3', name: '阅读', icon: '📖', checked: false },
      { id: '4', name: '早睡', icon: '🌙', checked: false },
      { id: '5', name: '冥想', icon: '🧘', checked: false }
    ]
    
    const today = new Date().toDateString()
    const todayHabits = wx.getStorageSync('habits_' + today.replace(/ /g, '_')) || {}
    
    const updatedHabits = habits.map(h => ({
      ...h,
      checked: todayHabits[h.id] || false
    }))
    
    this.setData({ habits: updatedHabits })
  },

  checkTodayStatus() {
    request.get('/api/checkin/today/').then(data => {
      this.setData({ todayChecked: data.checkedIn })
    }).catch(err => {
      console.log('检查今日状态失败', err)
      const today = new Date().toDateString()
      const { checkinData } = this.data
      if (checkinData && checkinData.history) {
        const todayChecked = checkinData.history.includes(today)
        this.setData({ todayChecked })
      }
    })
  },

  generateCalendar() {
    const { currentYear, currentMonth, checkinData } = this.data
    const firstDay = new Date(currentYear, currentMonth - 1, 1).getDay()
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate()
    const today = new Date().toDateString()
    
    const history = checkinData && checkinData.history ? checkinData.history : []
    
    const days = []
    
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: '', status: 'empty' })
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth - 1, day).toDateString()
      const isToday = date === today
      const isChecked = history.includes(date)
      const isFuture = new Date(date) > new Date(today)
      
      let status = ''
      if (isChecked) status = 'checked'
      else if (isToday) status = 'today'
      else if (isFuture) status = 'future'
      
      days.push({ day, date, status })
    }
    
    this.setData({ calendarDays: days })
  },

  calculateStats() {
    const { checkinData, currentYear, currentMonth } = this.data
    
    if (!checkinData || !checkinData.history) {
      this.setData({ totalDays: 0, currentMonthDays: 0, streakDays: 0, checkRate: 0 })
      return
    }
    
    const history = checkinData.history
    const totalDays = history.length
    
    const currentMonthDays = history.filter(date => {
      const d = new Date(date)
      return d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth
    }).length
    
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate()
    const today = new Date().getDate()
    const checkRate = Math.round((currentMonthDays / today) * 100)
    
    const sortedHistory = [...history].sort()
    let streakDays = 0
    let currentStreak = 0
    
    for (let i = sortedHistory.length - 1; i >= 0; i--) {
      const date = new Date(sortedHistory[i])
      const prevDate = i > 0 ? new Date(sortedHistory[i - 1]) : null
      
      if (!prevDate) {
        currentStreak++
      } else {
        const diff = (date.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
        if (diff === 1) {
          currentStreak++
        } else {
          if (currentStreak > streakDays) streakDays = currentStreak
          currentStreak = 1
        }
      }
    }
    if (currentStreak > streakDays) streakDays = currentStreak
    
    this.setData({ totalDays, currentMonthDays, streakDays, checkRate })
  },

  prevMonth() {
    let { currentYear, currentMonth } = this.data
    if (currentMonth === 1) {
      currentMonth = 12
      currentYear--
    } else {
      currentMonth--
    }
    this.setData({ currentYear, currentMonth })
    this.generateCalendar()
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data
    if (currentMonth === 12) {
      currentMonth = 1
      currentYear++
    } else {
      currentMonth++
    }
    this.setData({ currentYear, currentMonth })
    this.generateCalendar()
  },

  doCheckin() {
    const { todayChecked, checkinData } = this.data
    
    if (todayChecked) {
      wx.showToast({ title: '今天已打卡', icon: 'none' })
      return
    }
    
    request.post('/api/checkin/').then(result => {
      let history = []
      if (checkinData && checkinData.history) {
        history = [...checkinData.history]
      }
      history.push(new Date().toDateString())
      
      const newData = { history }
      app.saveCheckin(newData)
      
      this.setData({
        checkinData: newData,
        todayChecked: true
      })
      
      this.calculateStats()
      this.generateCalendar()
      
      wx.vibrateShort()
      wx.showToast({ title: '打卡成功！🎉', icon: 'success' })
    }).catch(err => {
      console.log('签到失败，使用本地', err)
      const today = new Date().toDateString()
      const now = new Date()
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      
      let history = []
      if (checkinData && checkinData.history) {
        history = [...checkinData.history]
      }
      history.push(today)
      
      const newData = { history, todayTime: time }
      wx.setStorageSync('checkinData', newData)
      
      this.setData({
        checkinData: newData,
        todayChecked: true
      })
      
      this.calculateStats()
      this.generateCalendar()
      
      wx.vibrateShort()
      wx.showToast({ title: '打卡成功！🎉', icon: 'success' })
    })
  },

  toggleHabit(e) {
    const id = e.currentTarget.dataset.id
    const habits = this.data.habits.map(h => {
      if (h.id === id) {
        return { ...h, checked: !h.checked }
      }
      return h
    })
    
    const today = new Date().toDateString().replace(/ /g, '_')
    const todayHabits = {}
    habits.forEach(h => {
      todayHabits[h.id] = h.checked
    })
    
    wx.setStorageSync('habits', habits.filter(h => h.id !== 'temp'))
    wx.setStorageSync('habits_' + today, todayHabits)
    
    this.setData({ habits })
    
    const checkedCount = habits.filter(h => h.checked).length
    wx.showToast({
      title: checkedCount === habits.length ? '全部完成！🌟' : `${checkedCount}/${habits.length}`,
      icon: 'none'
    })
  },

  showAddHabit() {
    wx.showModal({
      title: '添加习惯',
      placeholderText: '输入习惯名称',
      editable: true,
      success: (res) => {
        if (res.confirm && res.content) {
          const newHabit = {
            id: Date.now().toString(),
            name: res.content,
            icon: '✨',
            checked: false
          }
          const habits = [...this.data.habits, newHabit]
          wx.setStorageSync('habits', habits)
          this.setData({ habits })
        }
      }
    })
  }
})
