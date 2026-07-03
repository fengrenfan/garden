const dataUtil = require('../../utils/data')
const PAGE_SIZE = 15
const flowerTypeCache = {}

function getFlowerType(name) {
  if (flowerTypeCache[name]) return flowerTypeCache[name]
  const type = dataUtil.getFlowerType(name)
  flowerTypeCache[name] = type
  return type
}

function sortFlowers(flowers) {
  return flowers.slice().sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score
    var ta = getFlowerType(a.name), tb = getFlowerType(b.name)
    if (ta !== tb) return ta < tb ? -1 : 1
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0
  })
}

Page({
  data: {
    allFlowers: [],
    pageFlowers: [],
    searchKey: '',
    currentPage: 1,
    totalPages: 1,
    totalFlowers: 0,
    totalMembers: 0,
    pageInput: '1'
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 0 })
    }
    this.loadData()
  },

  loadData() {
    const flowers = sortFlowers(dataUtil.getAllFlowersWithOwners())
    const totalMembers = dataUtil.getMembers().length
    const restorePage = this.data.allFlowers.length > 0 ? this.data.currentPage : 1
    this.setData({ allFlowers: flowers, totalFlowers: flowers.length, totalMembers: totalMembers })
    this.applyPagination(flowers, restorePage)
  },

  applyPagination(all, page) {
    const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const start = (currentPage - 1) * PAGE_SIZE
    this.setData({
      allFlowers: all,
      pageFlowers: all.slice(start, start + PAGE_SIZE),
      currentPage,
      totalPages,
      totalFlowers: all.length,
      pageInput: String(currentPage)
    })
  },

  onSearch(e) {
    const key = e.detail.value.toLowerCase()
    this.setData({ searchKey: key })
    if (!key) {
      this.loadData()
      return
    }
    const flowers = sortFlowers(dataUtil.getAllFlowersWithOwners().filter(f =>
      f.name.toLowerCase().includes(key)
    ))
    this.applyPagination(flowers, 1)
  },

  clearSearch() {
    this.setData({ searchKey: '' })
    this.loadData()
  },

  goToDetail(e) {
    var id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
  },

  prevPage() {
    if (this.data.currentPage <= 1) return
    this.applyPagination(this.data.allFlowers, this.data.currentPage - 1)
  },

  nextPage() {
    if (this.data.currentPage >= this.data.totalPages) return
    this.applyPagination(this.data.allFlowers, this.data.currentPage + 1)
  },

  onPageInput(e) {
    this.setData({ pageInput: e.detail.value })
  },

  onPageConfirm(e) {
    const val = parseInt(e.detail.value)
    if (!val || val < 1 || val > this.data.totalPages) {
      this.setData({ pageInput: String(this.data.currentPage) })
      return
    }
    this.applyPagination(this.data.allFlowers, val)
  },

  goToMembers() {
    wx.switchTab({ url: '/pages/members/members' })
  },

  goToOverview() {
    wx.switchTab({ url: '/pages/overview/overview' })
  },

  onResetData() {
    wx.showModal({
      title: '重置数据',
      content: '确定要重置为默认示例数据吗？',
      success: (res) => {
        if (res.confirm) {
          dataUtil.resetData()
          this.loadData()
          wx.showToast({ title: '已重置', icon: 'success' })
        }
      }
    })
  }
})
