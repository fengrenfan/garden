const dataUtil = require('../../utils/data')

var roleClassMap = { '会长': 'president', '副会长': 'vp', '理事': 'director', '菁英': 'elite', '成员': 'member' }

Page({
  data: {
    flower: null,
    owners: [],
    expandedId: ''
  },

  onLoad(options) {
    this.flowerId = options.id
    this.loadData()
  },

  onShow() {
    if (!this.data.flower) {
      this.loadData()
    }
  },

  loadData() {
    var flower = dataUtil.getFlowerById(this.flowerId)
    if (!flower) return
    var owners = dataUtil.getFlowerOwners(this.flowerId)
    var flowerMap = {}
    dataUtil.getFlowers().forEach(function (f) { flowerMap[f.id] = f })
    owners = owners.map(function (m) {
      var flowers = m.flowers.map(function (fid) { return flowerMap[fid] }).filter(Boolean)
      flowers.sort(function (a, b) { return b.score - a.score })
      return { id: m.id, name: m.name, role: m.role || '成员', roleClass: roleClassMap[m.role] || 'member', active: m.active !== false, flowers: flowers }
    })
    owners.sort(function (a, b) { if (a.active !== b.active) return a.active ? -1 : 1; return 0 })
    this.setData({ flower: flower, owners: owners })
  },

  toggleExpand(e) {
    var id = e.currentTarget.dataset.id
    this.setData({ expandedId: this.data.expandedId === id ? '' : id })
  }
})
