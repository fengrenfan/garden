var dataUtil = require('../../utils/data')

var roleClassMap = { '会长': 'president', '副会长': 'vp', '理事': 'director', '菁英': 'elite', '成员': 'member' }
var flowerTypeCache = {}

function getFlowerType(name) {
  if (flowerTypeCache[name]) return flowerTypeCache[name]
  var type = dataUtil.getFlowerType(name)
  flowerTypeCache[name] = type
  return type
}

function getGradeOrder(score) {
  if (score === 9) return 1
  if (score === 14) return 2
  if (score === 21 || score === 23) return 3
  if (score === 25) return 4
  return 5
}

function sortFlowers(flowers) {
  return flowers.slice().sort(function (a, b) {
    var ga = getGradeOrder(a.score), gb = getGradeOrder(b.score)
    if (gb !== ga) return gb - ga
    var anew = a.isNew ? 1 : 0, bnew = b.isNew ? 1 : 0
    if (bnew !== anew) return bnew - anew
    if (b.score !== a.score) return b.score - a.score
    var ta = getFlowerType(a.name), tb = getFlowerType(b.name)
    if (ta !== tb) return ta < tb ? -1 : 1
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0
  })
}

Page({
  data: {
    member: null,
    allFlowers: [],
    flowers: [],
    searchKey: ''
  },

  onLoad: function (options) {
    this.memberId = options.id
    this.loadData()
  },

  loadData: function () {
    var member = dataUtil.getMemberById(this.memberId)
    if (!member) return

    var flowerMap = {}
    dataUtil.getFlowers().forEach(function (f) { flowerMap[f.id] = f })

    var flowers = member.flowers.map(function (fid) {
      var f = flowerMap[fid]
      if (!f) return null
      var score = f.score
      var grade = score >= 28 ? '仙品' : score === 25 ? '华品' : (score === 21 || score === 23) ? '珍品' : score === 14 ? '普品' : score === 9 ? '凡品' : ''
      var colorClass = score >= 28 ? 'c-red' : score === 25 ? 'c-orange' : (score === 21 || score === 23) ? 'c-purple' : score === 14 ? 'c-blue' : score === 9 ? 'c-green' : ''
      return { id: f.id, name: f.name, image: f.image, score: score, grade: grade, colorClass: colorClass, isNew: f.isNew }
    }).filter(Boolean)

    flowers = sortFlowers(flowers)

    var role = member.role || '成员'
    this.setData({
      member: {
        id: member.id,
        name: member.name,
        role: role,
        roleClass: roleClassMap[role] || 'member',
        active: member.active !== false,
        flowerCount: flowers.length
      },
      allFlowers: flowers,
      flowers: flowers
    })

    wx.setNavigationBarTitle({ title: member.name })
  },

  onSearch: function (e) {
    var key = e.detail.value.toLowerCase().trim()
    this.setData({ searchKey: key })
    if (!key) {
      this.setData({ flowers: this.data.allFlowers })
      return
    }
    var flowers = this.data.allFlowers.filter(function (f) {
      return f.name.toLowerCase().includes(key) || String(f.score) === key
    })
    this.setData({ flowers: flowers })
  },

  clearSearch: function () {
    this.setData({ searchKey: '', flowers: this.data.allFlowers })
  },

  goToDetail: function (e) {
    var id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
  }
})
