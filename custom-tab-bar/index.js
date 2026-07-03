Component({
  data: {
    selected: 0,
    list: [
      { pagePath: "pages/index/index", text: "首页", icon: "🏡" },
      { pagePath: "pages/overview/overview", text: "花朵图鉴", icon: "🌸" },
      { pagePath: "pages/members/members", text: "工会成员", icon: "👥" }
    ]
  },

  methods: {
    switchTab(e) {
      const idx = e.currentTarget.dataset.index
      const item = this.data.list[idx]
      if (!item) return
      wx.switchTab({
        url: '/' + item.pagePath
      })
    }
  }
})
