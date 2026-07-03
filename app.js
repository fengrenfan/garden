App({
  onLaunch() {
    var dataUtil = require('./utils/data')
    // 数据版本号，更新数据结构时递增
    var DATA_VERSION = 21
    var savedVersion = wx.getStorageSync('data_version') || 0
    if (savedVersion < DATA_VERSION) {
      dataUtil.resetData()
      wx.setStorageSync('data_version', DATA_VERSION)
    }
    dataUtil.initData()
  }
})
