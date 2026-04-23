Page({
  data: {
    items: [
      { name: '一等奖', color: '#FFD700' },
      { name: '二等奖', color: '#C0C0C0' },
      { name: '三等奖', color: '#CD7F32' },
      { name: '谢谢参与', color: '#87CEEB' },
      { name: '再来一次', color: '#98FB98' },
      { name: '神秘奖', color: '#DDA0DD' }
    ],
    colors: ['#FFD700', '#C0C0C0', '#CD7F32', '#87CEEB', '#98FB98', '#DDA0DD', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DFE6E9'],
    isDrawing: false,
    currentRotation: 0,
    showResult: false,
    resultItem: null,
    history: []
  },

  onLoad() {
    const history = wx.getStorageSync('drawHistory') || []
    this.setData({ history })
  },

  startDraw() {
    if (this.data.isDrawing) return
    
    this.setData({
      isDrawing: true,
      showResult: false
    })
    
    const { items, currentRotation } = this.data
    const randomIndex = Math.floor(Math.random() * items.length)
    const itemAngle = 360 / items.length
    const targetRotation = currentRotation + 360 * 5 + (360 - randomIndex * itemAngle - itemAngle / 2)
    
    this.setData({
      currentRotation: targetRotation
    })
    
    setTimeout(() => {
      const result = items[randomIndex]
      
      if (result.name === '谢谢参与') {
        wx.vibrateShort()
        wx.showToast({ title: '谢谢参与~', icon: 'none' })
      } else if (result.name === '再来一次') {
        wx.vibrateShort()
        wx.showToast({ title: '再来一次！', icon: 'none' })
      } else {
        wx.vibrateLong()
        wx.showModal({
          title: '🎉 恭喜获奖',
          content: `获得: ${result.name}`,
          showCancel: false
        })
      }
      
      this.setData({
        isDrawing: false,
        showResult: true,
        resultItem: result
      })
      
      this.addToHistory(result)
    }, 3000)
  },

  addToHistory(item) {
    const now = new Date()
    const time = `${now.getMonth() + 1}-${now.getDate()} ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`
    
    const history = [{ name: item.name, time }, ...this.data.history].slice(0, 20)
    
    this.setData({ history })
    wx.setStorageSync('drawHistory', history)
  },

  confirmResult() {
    this.setData({ showResult: false, resultItem: null })
  },

  editItem(e) {
    const index = e.currentTarget.dataset.index
    const name = e.detail.value
    const items = [...this.data.items]
    items[index].name = name
    this.setData({ items })
  },

  selectColor(e) {
    const color = e.currentTarget.dataset.color
    const index = e.currentTarget.dataset.index
    const items = [...this.data.items]
    items[index].color = color
    this.setData({ items })
  },

  addItem() {
    const items = [...this.data.items, { name: '新奖项', color: '#DFE6E9' }]
    this.setData({ items })
  },

  deleteItem(e) {
    const index = e.currentTarget.dataset.index
    const items = [...this.data.items]
    items.splice(index, 1)
    this.setData({ items })
  }
})
