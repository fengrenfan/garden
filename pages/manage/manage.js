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
        ownerCount: owners.length,
        ownerNames: owners.map(function (m) { return m.name })
      }
    }).sort(function (a, b) {
      return b.score - a.score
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
