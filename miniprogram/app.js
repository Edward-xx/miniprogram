const request = require('./utils/request.js')

App({
  globalData: {
    userInfo: null,
    apiBase: 'http://120.26.174.165:8000'
  },
  onLaunch() {
    this.login();
  },
  login() {
    return new Promise((resolve, reject) => {
      const token = wx.getStorageSync('token');
      if (token) {
        this.loadData();
        resolve();
        return;
      }
      
      wx.login({
        success: res => {
          request.auth.login(res.code, {}).then(data => {
            wx.setStorageSync('token', data.token);
            wx.setStorageSync('userInfo', data.user);
            this.globalData.userInfo = data.user;
            this.loadData();
            resolve();
          }).catch(err => {
            console.log('登录失败，使用本地数据', err);
            this.loadData();
            resolve();
          });
        },
        fail: () => {
          this.loadData();
          resolve();
        }
      });
    });
  },
  loadData() {
    const diaryList = wx.getStorageSync('diaryList') || [];
    const todoList = wx.getStorageSync('todoList') || [];
    const checkinData = wx.getStorageSync('checkinData') || null;
    const pomodoroStats = wx.getStorageSync('pomodoroStats') || { totalMinutes: 0, totalSessions: 0 };
    const userInfo = wx.getStorageSync('userInfo') || null;
    
    this.globalData.userInfo = userInfo;
    this.globalData.diaryList = diaryList;
    this.globalData.todoList = todoList;
    this.globalData.checkinData = checkinData;
    this.globalData.pomodoroStats = pomodoroStats;
  },
  saveDiary(data) {
    wx.setStorageSync('diaryList', data);
    this.globalData.diaryList = data;
  },
  saveTodo(data) {
    wx.setStorageSync('todoList', data);
    this.globalData.todoList = data;
  },
  saveCheckin(data) {
    wx.setStorageSync('checkinData', data);
    this.globalData.checkinData = data;
  },
  savePomodoroStats(data) {
    wx.setStorageSync('pomodoroStats', data);
    this.globalData.pomodoroStats = data;
  },
});
