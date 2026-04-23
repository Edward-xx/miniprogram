const request = require('../../utils/request.js')
const app = getApp()

const moodMap = {
  happy: '😊',
  calm: '😌',
  sad: '😢',
  excited: '🤩',
  worried: '😟',
  angry: '😠',
  tired: '😴',
  normal: '😐'
}

const weatherMap = {
  sunny: '☀️',
  cloudy: '☁️',
  rainy: '🌧️',
  stormy: '⛈️',
  snowy: '❄️',
  windy: '💨',
  foggy: '🌫️'
}

Page({
  data: {
    diaryList: [],
    currentTab: 'all',
    filteredList: []
  },

  onLoad(options) {
    if (options.action === 'new') {
      this.addDiary()
    }
  },

  onShow() {
    this.loadDiaries()
  },

  loadDiaries() {
    request.get('/api/diary/').then(list => {
      const sortedList = list.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      
      const formattedList = sortedList.map(item => {
        const date = new Date(item.date)
        return {
          ...item,
          day: date.getDate().toString(),
          month: (date.getMonth() + 1).toString(),
          time: `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`,
          moodIcon: moodMap[item.mood] || '😐',
          weatherIcon: weatherMap[item.weather] || ''
        }
      })
      
      app.saveDiary(formattedList)
      this.setData({ diaryList: formattedList })
      this.filterList()
    }).catch(err => {
      console.log('从后端获取失败，使用本地存储', err)
      const localList = wx.getStorageSync('diaryList') || []
      this.setData({ diaryList: localList })
      this.filterList()
    })
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })
    this.filterList()
  },

  filterList() {
    const { diaryList, currentTab } = this.data
    let filtered = diaryList
    
    const now = new Date()
    const today = now.toDateString()
    
    if (currentTab === 'today') {
      filtered = diaryList.filter(d => new Date(d.date).toDateString() === today)
    } else if (currentTab === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      filtered = diaryList.filter(d => new Date(d.date) >= weekAgo)
    }
    
    this.setData({ filteredList: filtered })
  },

  addDiary() {
    wx.navigateTo({ url: '/pages/diary/detail?id=new' })
  },

  viewDiary(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/diary/detail?id=${id}` })
  }
})
