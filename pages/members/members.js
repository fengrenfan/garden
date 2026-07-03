var dataUtil = require('../../utils/data')

var roleClassMap = { '会长': 'president', '副会长': 'vp', '理事': 'director', '菁英': 'elite', '成员': 'member' }
var roleOrder = { '会长': 0, '副会长': 1, '理事': 2, '菁英': 3, '成员': 4 }

Page({
  data: {
    members: [],
    searchKey: '',
    expandedId: ''
  },

  onLoad: function () {
    this.loadData()
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 2 })
    }
  },

  loadData: function () {
    var allFlowers = dataUtil.getFlowers()
    var flowerMap = {}
    allFlowers.forEach(function (f) { flowerMap[f.id] = f })

    var members = dataUtil.getMembers().map(function (m) {
      var flowers = m.flowers.map(function (fid) {
        return flowerMap[fid]
      }).filter(Boolean).sort(function (a, b) {
        return b.score - a.score
      })
      return {
        id: m.id,
        name: m.name,
        role: m.role || '成员',
        roleClass: roleClassMap[m.role] || 'member',
        active: m.active !== false,
        flowerCount: flowers.length,
        flowers: flowers
      }
    }).sort(function (a, b) {
      if (a.active !== b.active) return a.active ? -1 : 1
      var ro = (a.role in roleOrder ? roleOrder[a.role] : 4) - (b.role in roleOrder ? roleOrder[b.role] : 4)
      return ro !== 0 ? ro : b.flowerCount - a.flowerCount
    })
    this.setData({ members: members })
  },

  onSearch: function (e) {
    var key = e.detail.value.toLowerCase()
    this.setData({ searchKey: key })
    if (!key) {
      this.loadData()
      return
    }
    var allFlowers = dataUtil.getFlowers()
    var flowerMap = {}
    allFlowers.forEach(function (f) { flowerMap[f.id] = f })

    var members = dataUtil.getMembers()
      .filter(function (m) { return m.name.toLowerCase().includes(key) })
      .map(function (m) {
        var flowers = m.flowers.map(function (fid) {
          return flowerMap[fid]
        }).filter(Boolean).sort(function (a, b) {
          return b.score - a.score
        })
        return { id: m.id, name: m.name, role: m.role || '成员', roleClass: roleClassMap[m.role] || 'member', active: m.active !== false, flowerCount: flowers.length, flowers: flowers }
      })
      .sort(function (a, b) { if (a.active !== b.active) return a.active ? -1 : 1; var ro = (a.role in roleOrder ? roleOrder[a.role] : 4) - (b.role in roleOrder ? roleOrder[b.role] : 4); return ro !== 0 ? ro : b.flowerCount - a.flowerCount })
    this.setData({ members: members })
  },

  toggleExpand: function (e) {
    var id = e.currentTarget.dataset.id
    this.setData({
      expandedId: this.data.expandedId === id ? '' : id
    })
  },

  goToMemberDetail: function (e) {
    var id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: '/pages/member-detail/member-detail?id=' + id })
  }
})
