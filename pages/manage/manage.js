var dataUtil = require('../../utils/data')

Page({
  data: {
    flowers: [],
    expandedId: ''
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 1 })
    }
    this.loadFlowers()
  },

  loadFlowers: function () {
    var map = dataUtil.buildOwnersMap()
    var flowers = dataUtil.getFlowers().map(function (f) {
      var owners = map[f.id] || []
      return {
        id: f.id,
        name: f.name,
        image: f.image,
        score: f.score,
        isNew: f.isNew,
        ownerCount: owners.length,
        ownerNames: owners.map(function (m) { return m.name })
      }
    }).sort(function (a, b) {
      function go(s) { if (s === 9) return 1; if (s === 14) return 2; if (s === 21 || s === 23) return 3; if (s === 25) return 4; return 5 }
      var ga = go(a.score), gb = go(b.score)
      if (gb !== ga) return gb - ga
      var anew = a.isNew ? 1 : 0, bnew = b.isNew ? 1 : 0
      if (bnew !== anew) return bnew - anew
      if (b.score !== a.score) return b.score - a.score
      return 0
    })
    this.setData({ flowers: flowers })
  },

  toggleExpand: function (e) {
    var id = e.currentTarget.dataset.id
    this.setData({
      expandedId: this.data.expandedId === id ? '' : id
    })
  }
})
