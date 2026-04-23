const request = require('../../utils/request.js')
const app = getApp()

Page({
  data: {
    todoList: [],
    filteredList: [],
    currentTab: 'all',
    doneCount: 0,
    totalCount: 0,
    progress: 0,
    showModal: false,
    loaded: false,
    newTodo: {
      title: '',
      category: 'work',
      categoryName: '工作',
      categoryColor: '#FFE4E1',
      priority: 2,
      dueDate: ''
    },
    categories: {
      work: { name: '工作', color: '#FFE4E1' },
      life: { name: '生活', color: '#E8F5E9' },
      study: { name: '学习', color: '#E3F2FD' },
      health: { name: '健康', color: '#FFF3E0' },
      other: { name: '其他', color: '#F3E5F5' }
    }
  },

  onShow() {
    if (!this.data.loaded) {
      this.loadTodos()
    }
  },

  loadTodos() {
    request.get('/api/todo/').then(list => {
      const mappedList = list.map(item => ({
        id: item.id.toString(),
        title: item.title,
        done: item.completed,
        completed: item.completed,
        createTime: item.created_at,
        category: 'other',
        categoryName: '其他',
        categoryColor: '#F3E5F5',
        priority: 2,
        dueDate: ''
      }))
      
      app.saveTodo(mappedList)
      this.setData({
        todoList: mappedList,
        totalCount: mappedList.length,
        doneCount: mappedList.filter(t => t.done).length,
        loaded: true
      })
      this.updateProgress()
      this.filterList()
    }).catch(err => {
      console.log('从后端获取失败，使用本地存储', err)
      const localList = wx.getStorageSync('todoList') || []
      this.setData({
        todoList: localList,
        totalCount: localList.length,
        doneCount: localList.filter(t => t.done).length
      })
      this.updateProgress()
      this.filterList()
    })
  },

  updateProgress() {
    const { totalCount, doneCount } = this.data
    const progress = totalCount > 0 ? (doneCount / totalCount) * 100 : 0
    this.setData({ progress })
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })
    this.filterList()
  },

  filterList() {
    const { todoList, currentTab } = this.data
    let filtered = todoList
    
    if (currentTab === 'todo') {
      filtered = todoList.filter(t => !t.done)
    } else if (currentTab === 'done') {
      filtered = todoList.filter(t => t.done)
    }
    
    this.setData({ filteredList: filtered })
  },

  toggleTodo(e) {
    const id = e.currentTarget.dataset.id
    const todo = this.data.todoList.find(t => t.id === id)
    if (!todo) return
    
    const newDone = !todo.done
    const numericId = parseInt(id)
    
    // 传递完整的todo数据
    const todoData = {
      title: todo.title,
      completed: newDone
    }
    
    request.put(`/api/todo/${numericId}/`, todoData).then(() => {
      const list = this.data.todoList.map(t => {
        if (t.id === id) {
          return { ...t, done: newDone, completed: newDone }
        }
        return t
      })
      
      app.saveTodo(list)
      this.setData({ todoList: list })
      this.updateProgress()
      this.filterList()
    }).catch(err => {
      console.log('更新失败，使用本地', err)
      const list = this.data.todoList.map(t => {
        if (t.id === id) {
          return { ...t, done: !t.done, completed: !t.completed }
        }
        return t
      })
      wx.setStorageSync('todoList', list)
      this.setData({ todoList: list })
      this.updateProgress()
      this.filterList()
    })
  },

  showAddModal() {
    this.setData({
      showModal: true,
      newTodo: {
        title: '',
        category: 'work',
        categoryName: '工作',
        categoryColor: '#FFE4E1',
        priority: 2,
        dueDate: ''
      }
    })
  },

  hideModal() {
    this.setData({ showModal: false })
  },

  onTitleInput(e) {
    this.setData({ 'newTodo.title': e.detail.value })
  },

  selectCategory(e) {
    const category = e.currentTarget.dataset.category
    const cat = this.data.categories[category]
    this.setData({
      'newTodo.category': category,
      'newTodo.categoryName': cat.name,
      'newTodo.categoryColor': cat.color
    })
  },

  selectPriority(e) {
    const priority = parseInt(e.currentTarget.dataset.priority)
    this.setData({ 'newTodo.priority': priority })
  },

  onDateChange(e) {
    this.setData({ 'newTodo.dueDate': e.detail.value })
  },

  addTodo() {
    const { newTodo, todoList } = this.data
    
    if (!newTodo.title.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' })
      return
    }

    const todoData = {
      title: newTodo.title,
      completed: false
    }

    request.post('/api/todo/', todoData).then(created => {
      const todo = {
        id: created.id.toString(),
        title: created.title,
        done: false,
        completed: false,
        category: newTodo.category,
        categoryName: newTodo.categoryName,
        categoryColor: newTodo.categoryColor,
        priority: newTodo.priority,
        dueDate: newTodo.dueDate,
        createTime: created.created_at
      }

      const newList = [todo, ...todoList]
      app.saveTodo(newList)
      
      this.setData({
        todoList: newList,
        showModal: false,
        totalCount: newList.length
      })
      
      this.updateProgress()
      this.filterList()
      
      wx.showToast({ title: '添加成功', icon: 'success' })
    }).catch(err => {
      console.log('创建失败，使用本地', err)
      const todo = {
        id: Date.now().toString(),
        title: newTodo.title,
        done: false,
        category: newTodo.category,
        categoryName: newTodo.categoryName,
        categoryColor: newTodo.categoryColor,
        priority: newTodo.priority,
        dueDate: newTodo.dueDate,
        createTime: new Date().toISOString()
      }

      const newList = [todo, ...todoList]
      wx.setStorageSync('todoList', newList)
      
      this.setData({
        todoList: newList,
        showModal: false,
        totalCount: newList.length
      })
      
      this.updateProgress()
      this.filterList()
      
      wx.showToast({ title: '添加成功', icon: 'success' })
    })
  }
})
