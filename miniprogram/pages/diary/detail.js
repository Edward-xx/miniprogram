const request = require('../../utils/request.js')
const app = getApp()

Page({
  data: {
    isNew: true,
    diary: {
      id: '',
      title: '',
      content: '',
      mood: 'normal',
      weather: '',
      date: '',
      images: []
    },
    moods: {
      happy: '😊 开心',
      calm: '😌 平静',
      sad: '😢 难过',
      excited: '🤩 兴奋',
      worried: '😟 担心',
      angry: '😠 生气',
      tired: '😴 疲惫',
      normal: '😐 一般'
    },
    weathers: {
      sunny: '☀️ 晴天',
      cloudy: '☁️ 多云',
      rainy: '🌧️ 小雨',
      stormy: '⛈️ 暴雨',
      snowy: '❄️ 雪天',
      windy: '💨 大风',
      foggy: '🌫️ 雾天'
    }
  },

  onLoad(options) {
    const id = options.id
    
    if (id && id !== 'new') {
      request.get(`/api/diary/${id}/`).then(diary => {
        this.setData({
          isNew: false,
          diary: {
            ...diary,
            id: diary.id.toString()
          }
        })
        wx.setNavigationBarTitle({ title: '编辑日记' })
      }).catch(err => {
        console.log('获取日记失败，使用本地', err)
        const list = wx.getStorageSync('diaryList') || []
        const diary = list.find(d => d.id === id)
        
        if (diary) {
          this.setData({
            isNew: false,
            diary
          })
          wx.setNavigationBarTitle({ title: '编辑日记' })
        }
      })
    } else {
      this.setData({
        isNew: true,
        'diary.date': new Date().toISOString()
      })
      wx.setNavigationBarTitle({ title: '写日记' })
    }
  },

  onTitleInput(e) {
    this.setData({ 'diary.title': e.detail.value })
  },

  onContentInput(e) {
    this.setData({ 'diary.content': e.detail.value })
  },

  selectMood(e) {
    const mood = e.currentTarget.dataset.mood
    this.setData({ 'diary.mood': mood })
  },

  selectWeather(e) {
    const weather = e.currentTarget.dataset.weather
    this.setData({ 'diary.weather': weather })
  },

  chooseImage() {
    wx.chooseMedia({
      count: 9 - (this.data.diary.images ? this.data.diary.images.length : 0),
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const images = res.tempFiles.map(f => f.tempFilePath)
        const currentImages = this.data.diary.images || []
        this.setData({
          'diary.images': [...currentImages, ...images].slice(0, 9)
        })
      }
    })
  },

  deleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = [...this.data.diary.images]
    images.splice(index, 1)
    this.setData({ 'diary.images': images })
  },

  saveDiary() {
    const { diary, isNew } = this.data
    
    if (!diary.title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' })
      return
    }
    
    if (!diary.content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' })
      return
    }

    const diaryData = {
      title: diary.title,
      content: diary.content,
      mood: diary.mood,
      weather: diary.weather || null,
      images: diary.images || null
    }

    const saveSuccess = () => {
      wx.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => {
        wx.navigateBack()
      }, 1000)
    }

    const saveToLocal = () => {
      const list = wx.getStorageSync('diaryList') || []
      
      if (isNew) {
        diary.id = Date.now().toString()
        list.unshift(diary)
      } else {
        const index = list.findIndex(d => d.id === diary.id)
        if (index !== -1) {
          list[index] = diary
        }
      }
      
      wx.setStorageSync('diaryList', list)
      app.saveDiary(list)
      saveSuccess()
    }

    if (isNew) {
      request.post('/api/diary/', diaryData).then(created => {
        diary.id = created.id.toString()
        saveToLocal()
      }).catch(err => {
        console.log('保存到后端失败，使用本地', err)
        saveToLocal()
      })
    } else {
      request.put(`/api/diary/${diary.id}/`, diaryData).then(() => {
        saveToLocal()
      }).catch(err => {
        console.log('更新后端失败，使用本地', err)
        saveToLocal()
      })
    }
  },

  goBack() {
    wx.navigateBack()
  }
})
