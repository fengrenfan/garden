var dataUtil = require('../../utils/data')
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
    allFlowers: [],
    flowers: [],
    searchKey: '',
    showBackTop: false,
    showGradeModal: false,
    gradeList: [],
    gradeTabs: [
      { key: '', label: '全' },
      { key: '仙品', label: '仙' },
      { key: '华品', label: '华' },
      { key: '珍品', label: '珍' },
      { key: '普品', label: '普' },
      { key: '凡品', label: '凡' }
    ],
    activeGrade: '',
    gradeCounts: {}
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 1 })
    }
    this.loadFlowers()
  },

  loadFlowers: function () {
    var flowers = dataUtil.getFlowers().map(function (f) {
      var score = f.score
      var grade = ''
      if (score >= 28) grade = '仙品'
      else if (score === 25) grade = '华品'
      else if (score === 21 || score === 23) grade = '珍品'
      else if (score === 14) grade = '普品'
      else if (score === 9) grade = '凡品'
      var colorClass = score >= 28 ? 'c-red' : score === 25 ? 'c-orange' : (score === 21 || score === 23) ? 'c-purple' : score === 14 ? 'c-blue' : score === 9 ? 'c-green' : ''
      return {
        id: f.id,
        name: f.name,
        image: f.image,
        score: score,
        grade: grade,
        colorClass: colorClass,
        isNew: f.isNew
      }
    })
    flowers = sortFlowers(flowers)
    var counts = { '仙品': 0, '华品': 0, '珍品': 0, '普品': 0, '凡品': 0 }
    for (var i = 0; i < flowers.length; i++) {
      if (counts[flowers[i].grade] !== undefined) counts[flowers[i].grade]++
    }
    var gradeList = [
      { name: '仙品', count: counts['仙品'], color: 'c-red', label: '30/28分' },
      { name: '华品', count: counts['华品'], color: 'c-orange', label: '25分' },
      { name: '珍品', count: counts['珍品'], color: 'c-purple', label: '23/21分' },
      { name: '普品', count: counts['普品'], color: 'c-blue', label: '14分' },
      { name: '凡品', count: counts['凡品'], color: 'c-green', label: '9分' }
    ]
    this.setData({ allFlowers: flowers, flowers: flowers, gradeList: gradeList, gradeCounts: counts })
  },

  filterFlowers: function () {
    var grade = this.data.activeGrade
    var key = this.data.searchKey
    var flowers = this.data.allFlowers
    if (grade) {
      flowers = flowers.filter(function (f) { return f.grade === grade })
    }
    if (key) {
      flowers = flowers.filter(function (f) {
        return f.name.toLowerCase().includes(key) || String(f.score) === key
      })
    }
    this.setData({ flowers: flowers })
  },

  switchGrade: function (e) {
    var key = e.currentTarget.dataset.key
    if (key === this.data.activeGrade) return
    this.setData({ activeGrade: key, searchKey: '' })
    this.filterFlowers()
  },

  onSearch: function (e) {
    var key = e.detail.value.toLowerCase().trim()
    this.setData({ searchKey: key })
    this.filterFlowers()
  },

  clearSearch: function () {
    this.setData({ searchKey: '' })
    this.filterFlowers()
  },

  showGradeModal: function () {
    this.setData({ showGradeModal: true })
  },

  hideGradeModal: function () {
    this.setData({ showGradeModal: false })
  },

  onPageScroll: function (e) {
    var show = e.scrollTop > 600
    if (show !== this.data.showBackTop) {
      this.setData({ showBackTop: show })
    }
  },

  scrollToTop: function () {
    wx.pageScrollTo({ scrollTop: 0, duration: 300 })
  },

  goToDetail: function (e) {
    var id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
  }
})
