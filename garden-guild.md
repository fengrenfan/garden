# 花园世界工会 — 微信小程序开发记录

## 项目概述

为"我的花园世界"游戏玩家工会开发的纯前端微信小程序，用于统计工会成员及成员拥有的花朵，数据存储在本地缓存，无需后端服务。

## 技术栈

- 微信小程序原生开发（WXML + WXSS + JS）
- 数据存储：`wx.setStorageSync` 本地缓存
- 自定义 TabBar 组件
- 内存缓存优化大数据量性能

## 项目结构

```
garden-guild/
├── app.js / app.json / app.wxss          — 全局配置和样式
├── project.config.json                     — 开发者工具配置
├── sitemap.json
├── custom-tab-bar/                         — 自定义底部导航栏
│   └── index.js / index.wxml / index.wxss / index.json
├── images/flowers/                         — 花朵图片（真实图片）
│   └── f1.webp ~ f462.webp（全部 webp 格式）
├── utils/data.js                           — 数据工具层（内存缓存 + 本地缓存）
└── pages/
    ├── index/          — 首页：花朵图鉴列表（分页、搜索、排序）
    ├── detail/         — 花朵详情：拥有该花的成员列表，可展开查看成员花朵
    ├── overview/       — 花朵图鉴：Tab 第二项，宫格展示所有花朵
    ├── manage/         — 花朵总览（已从 Tab 移除，保留页面）
    └── members/        — 工会成员：Tab 第三项，成员排行、可展开查看花朵
```

---

## 需求迭代记录

### 第一阶段：基础搭建

**需求**：创建微信小程序，统计工会成员及成员拥有的花朵和对应分数，纯前端展示。

**实现**：
- 创建项目结构，4 个页面（首页、详情、管理、花朵管理）
- 数据模型：成员为中心，每个成员拥有若干花朵，每朵花有固定分数
- 示例数据：6 个成员、10 种花朵
- 自定义 TabBar（首页 / 花朵图鉴 / 工会成员）
- 花园主题 UI：绿色渐变、圆角卡片

### 第二阶段：分页改造

**需求**：去掉顶部统计卡片（成员/花朵/总分），改为分页展示，每页 15 条。

**改动文件**：`pages/index/index.js`、`index.wxml`、`index.wxss`

**实现**：
- 移除统计卡片
- 新增 `PAGE_SIZE = 15` 分页逻辑
- 底部"上一页 / 下一页"按钮 + 页码显示
- 排名跨页连续计算

### 第三阶段：数据模型翻转

**需求**：从"以成员为中心"改为"以花朵为中心"。每张卡片是一朵花，显示拥有它的成员；花朵用图片展示（占位图，用户后续替换）；去掉分数。

**改动文件**：几乎所有文件

**实现**：
- 花朵数据结构：`{ id, name, image }`（去掉 emoji，后又加回 score）
- 成员数据结构不变：`{ id, name, flowers: [flowerId...] }`
- 新增 `getFlowerOwners(flowerId)` 函数：反向查询拥有某花的成员
- 首页：花朵卡片（图片 + 名称 + 成员名字，最多两行）
- 详情页：花朵大图 + 拥有该花的成员列表
- 管理页：花朵列表 + 成员选择器（勾选/取消成员）
- 花朵管理页：添加/编辑花朵（从相册选图片）
- 生成 10 张占位 PNG 图片（1x1 像素彩色图）
- UI 改为粉色系花朵主题

### 第四阶段：首页卡片交互优化

**需求**：
1. 首页花朵点不进详情 → 修复点击事件
2. 花朵名称下展示成员名字，最多展示 10 个
3. 点击"X 人拥有"跳转详情
4. 管理页点击不了 TabBar → 修复
5. 管理页也能点进详情查看成员

**改动文件**：`custom-tab-bar/*`、`pages/index/*`、`pages/manage/*`

**实现**：
- TabBar 的 `view` 改为 `cover-view`，避免被原生组件遮挡
- `pagePath` 去掉前导 `/`，`switchTab` 时拼接
- TabBar 文字为"花朵图鉴"和"工会成员"
- z-index 提高到 9999
- 首页卡片：左侧图片 + 中间名称和成员标签 + 右侧"X 人拥有"徽章
- 成员名字用 `.slice(0, 10)` 限制最多 10 个
- 右侧徽章用 `catchtap` 独立处理点击（防冒泡）
- 管理页新增 `goToDetail` 方法

### 第五阶段：样式美化

**需求**：成员名字标签底色不好看，页面需要更好看。

**改动文件**：`pages/index/index.wxss`

**实现**：
- 标签样式改为：粉色渐变底色 + 左侧粉色竖条 + 非对称圆角（左方右圆）
- 文字颜色改为玫瑰棕色 `#b04a5a`

### 第六阶段：大数据量 + 性能优化

**需求**：成员增加到 44 人，花朵增加到 462 种，点击详情卡顿需要优化。

**改动文件**：`utils/data.js`、`pages/index/*`、`pages/detail/*`、`pages/manage/*`

**实现**：
- 花名库（100 种真实花名）循环生成 462 朵花
- 成员名库（44 个中文昵称）
- 每个成员随机分配 5-20 朵花
- **性能优化核心**：新增内存缓存层
  - `_flowersCache`、`_membersCache`、`_ownersMapCache`
  - `buildOwnersMap()`：一次遍历建立 `花ID → 成员[]` 映射表，缓存到内存
  - `getAllFlowersWithOwners()`：首页/管理页调用一次拿全部数据
  - 关联操作时自动清除缓存保证一致性
- 详情页 `onShow` 加判断避免重复加载

> **注意**：后续第十二阶段将花朵数量从 462 改为 34，第十五阶段增至 284 朵。

### 第七阶段：花朵分数颜色系统

**需求**：
- 花朵按分数显示不同颜色名字
- 分数只有 30、28、25、23、21、14、9 七种
- 按分数从高到低排序
- 分页移到顶部

**颜色规则**：

| 分数 | 颜色 | 色值 |
|------|------|------|
| 30 | 红色 | `#f0202e` |
| 28 | 红色 | `#f0202e` |
| 25 | 橙色 | `#f58d17` |
| 23 | 紫色 | `#7825d1` |
| 21 | 紫色 | `#7825d1` |
| 14 | 蓝色 | `#428eff` |
| 9 | 绿色 | `#52c518` |

**改动文件**：`utils/data.js`、`pages/index/*`、`pages/manage/*`

**实现**：
- `scorePool` 限定为 `[30, 28, 25, 23, 21, 14, 9]`
- WXML 中用三元表达式根据分数添加颜色 class
- CSS 中定义 `.name-red`、`.name-orange`、`.name-purple`、`.name-blue`、`.name-green`
- **CSS 顺序问题修复**：`.flower-score { color: #aaa }` 必须写在 `.name-*` 之前，否则同优先级后者覆盖前者
- 首页 `loadData` 和 `onSearch` 结果按 `b.score - a.score` 排序
- 分页器从底部移到搜索框下方

### 第八阶段：工会成员页 + 总人数

**需求**：
1. 首页顶部增加"工会成员 · 共 X 人"，可点击跳转成员列表
2. 花朵 28 分要有红色（条件从 `> 28` 改为 `>= 28`）
3. 分数颜色跟花朵名字颜色保持一致

**新增页面**：`pages/members/`

**实现**：
- 新建成员列表页：紫色主题，按花朵数降序排列，前三名金银铜牌
- 首页 `totalMembers` 从 `dataUtil.getMembers().length` 获取
- `<text>` 改为 `<view>` 解决点击事件不触发问题
- `>= 28` 替换 `> 28`
- CSS 调整：颜色 class 放在 `.flower-score` 之后

### 第九阶段：移除花朵种类管理

**需求**：去掉花朵种类管理页面及相关功能。

**实现**：
- 删除 `pages/flower-manage/` 整个目录
- `app.json` 移除该页面路径
- 管理页去掉"花朵种类"按钮，改为纯"花朵总览"
- 移除成员选择器弹窗及相关代码
- 管理页简化为：花朵列表 + 右侧"X 人拥有"徽章 + 点击跳详情
- TabBar 文字从"管理"改为"花朵图鉴"（后经多次调整）

### 第十阶段：成员卡片可展开

**需求**：工会成员页点击卡片可展开查看该成员拥有的花朵，花朵名字带颜色。

**改动文件**：`pages/members/*`

**实现**：
- `members.js` 新增 `expandedId` 状态和 `toggleExpand` 方法
- `loadData` 中构建 `flowerMap`，为每个成员计算花朵详情（带分数和颜色）
- WXML 展开区域：花朵标签列表，每个标签带对应颜色
- CSS 展开动画：`max-height` 从 0 到 2000rpx，0.3s ease 过渡
- 花朵标签样式：带浅色背景 + 对应颜色边框 + 颜色文字
- 箭头旋转动画指示展开/收起状态

### 第十一阶段：花朵总览卡片可展开

**需求**：花朵总览页点击卡片可展开查看拥有该花朵的成员列表。

**改动文件**：`pages/manage/*`、`utils/data.js`

**实现**：
- `manage.js` 使用 `buildOwnersMap()` 获取完整成员名列表（不限制 10 个）
- `expandedId` 状态 + `toggleExpand` 方法控制展开/收起
- `loadFlowers` 按分数降序排序，携带完整 `ownerNames` 数组
- WXML 展开区域：灰色成员名标签（`.owner-name-tag`），无数据时显示"暂无成员拥有"
- CSS 展开动画与成员页一致：`max-height` 0→2000rpx，0.3s ease
- 箭头默认 `rotate(90deg)`，展开后 `rotate(270deg)`
- `buildOwnersMap()` 从 `data.js` 导出，供 manage 页直接调用

### 第十二阶段：真实花朵数据替换

**需求**：将花朵数据全部替换为真实数据，去掉模拟生成逻辑。

**改动文件**：`utils/data.js`、`images/flowers/f1.png ~ f34.png`、`app.js`、`garden-guild.md`

**实现**：
- 去掉 `flowerNames` 花名库和 `scorePool` 分数池
- 新增 `flowerData` 数组，每朵花独立定义 `{ name, score }`，后续逐朵增加
- `generateFlowers()` 直接遍历 `flowerData` 生成，不再循环拼接
- 花朵数量从 462 改为 34（后续第十四阶段增至 114，第十五阶段增至 284），成员每人随机 3-10 朵花
- 图片从 `C:\Users\huimin.wang\Pictures\Saved Pictures` 复制到 `images/flowers/`，命名为 `f1.png ~ f34.png`
- `app.js` 引入数据版本号机制，版本不匹配时自动 `resetData()` 覆盖旧缓存

**真实花朵列表（34 朵）**：

| 序号 | 名称 | 分数 | 图片 |
|------|------|------|------|
| 1 | 九色灵鹿 | 28 | f1.png |
| 2 | 仙魅灵狐 | 28 | f2.png |
| 3 | 夜梦花庭 | 28 | f3.png |
| 4 | 天上宫阙 | 30 | f4.png |
| 5 | 巧月·星眸应水 | 28 | f5.png |
| 6 | 星夜奇遇 | 28 | f6.png |
| 7 | 星河映蕊 | 28 | f7.png |
| 8 | 有龙则灵 | 30 | f8.png |
| 9 | 杏月·花影雅憩 | 28 | f9.png |
| 10 | 柳月·溪亭燕语 | 28 | f10.png |
| 11 | 桂月·秋千稚语 | 28 | f11.png |
| 12 | 桃月·云汐灼华 | 28 | f12.png |
| 13 | 梅月·疏影听弦 | 28 | f13.png |
| 14 | 梦幻之心 | 28 | f14.png |
| 15 | 榴月·绛花照影 | 28 | f15.png |
| 16 | 槐月·蝶梦轻语 | 28 | f16.png |
| 17 | 欢云妙舞 | 28 | f17.png |
| 18 | 欢雪颂冬 | 28 | f18.png |
| 19 | 焰火迎春 | 30 | f19.webp |
| 20 | 碧羽青鸾 | 28 | f20.png |
| 21 | 福运招财 | 28 | f21.png |
| 22 | 紫霄云庭 | 30 | f22.png |
| 23 | 繁花满筑 | 28 | f23.png |
| 24 | 缘定鹊桥 | 28 | f24.png |
| 25 | 花宴流芳 | 28 | f25.png |
| 26 | 花屿闲趣 | 28 | f26.png |
| 27 | 花漾春山 | 28 | f27.png |
| 28 | 芳华寻蝶 | 28 | f28.webp |
| 29 | 荷月·池光夏梦 | 28 | f29.png |
| 30 | 菊月·花间飞鸢 | 28 | f30.png |
| 31 | 葭月·栖舟泛漪 | 28 | f31.png |
| 32 | 金鳞飞渡 | 30 | f32.png |
| 33 | 阳月·芙香盈袖 | 28 | f33.png |
| 34 | 飞花似梦 | 28 | f34.png |

**补充仙品**：

| 序号 | 名称 | 分数 | 图片 |
|------|------|------|------|
| 462 | 天下一墨 | 28 | f462.webp |

### 第十三阶段：详情页成员卡片可展开

**需求**：花朵详情页的成员卡片点击"拥有 X 种花"可展开查看该成员的花朵列表，花朵名称带分数颜色。

**改动文件**：`pages/detail/*`

**实现**：
- `detail.js` 新增 `expandedId` 状态和 `toggleExpand` 方法
- `loadData` 中构建 `flowerMap`，为每个成员计算花朵详情（带分数和颜色），按分数降序排列
- WXML 成员卡片添加点击事件和展开箭头
- 展开区域：花朵标签列表，带对应颜色（`.tag-red`、`.tag-orange`、`.tag-purple`、`.tag-blue`、`.tag-green`）
- CSS 展开动画：`max-height` 0→2000rpx，0.3s ease
- 花朵名称同时添加分数颜色（`.name-red` 等）用于顶部标题

### 第十四阶段：华品花朵追加（25 分）

**需求**：从 `C:\Users\huimin.wang\Pictures\Saved Pictures\华品` 文件夹读取 80 朵华品花朵图片，追加到模拟数据中。

**改动文件**：`utils/data.js`、`images/flowers/f35.png ~ f114.png`、`app.js`、`garden-guild.md`

**实现**：
- 从华品文件夹复制 80 张图片到 `images/flowers/`，命名为 `f35.png ~ f114.png`
- `flowerData` 数组追加 80 条记录，全部 25 分
- `DATA_VERSION` 升至 4，自动清旧缓存
- 花朵总数从 34 增至 114

**华品花朵列表（80 朵，全部 25 分）**：

| 序号 | 名称 | 图片 |
|------|------|------|
| 35 | 云松墨笺 | f35.png |
| 36 | 仙女散花 | f36.png |
| 37 | 元气破蛋 | f37.png |
| 38 | 冰蓝蝶舞玫瑰 | f38.png |
| 39 | 夜蓝香息 | f39.png |
| 40 | 姑苏雨蒙 | f40.png |
| 41 | 宝珠玉兰 | f41.png |
| 42 | 寻蜜之心 | f42.png |
| 43 | 幽蓝逐影 | f43.png |
| 44 | 恬梦圣铃 | f44.png |
| 45 | 悠游云间 | f45.png |
| 46 | 捣蛋幽幽 | f46.png |
| 47 | 星槎仙舟 | f47.png |
| 48 | 星泽幽昙 | f48.png |
| 49 | 映粉云光月季 | f49.png |
| 50 | 曜绯帝王花 | f50.png |
| 51 | 杏色春衫 | f51.png |
| 52 | 柿柿如意 | f52.png |
| 53 | 桃影浮澜 | f53.png |
| 54 | 梦蝶花章 | f54.png |
| 55 | 橙光拂晓月季 | f55.png |
| 56 | 欢闹南瓜 | f56.png |
| 57 | 沐光映黄月季 | f57.png |
| 58 | 漱玉雪莲 | f58.png |
| 59 | 火耀金丹 | f59.png |
| 60 | 灵松照夜 | f60.png |
| 61 | 灵瑞仙桃 | f61.png |
| 62 | 玉兔揽辉 | f62.png |
| 63 | 玉兰栖香 | f63.png |
| 64 | 玉玲珑腊梅 | f64.png |
| 65 | 玫瑰小熊 | f65.png |
| 66 | 珠匣橘芙蓉 | f66.png |
| 67 | 珠匣粉芙蓉 | f67.png |
| 68 | 珠匣紫芙蓉 | f68.png |
| 69 | 珠宝之心 | f69.png |
| 70 | 琉蓝帝王花 | f70.png |
| 71 | 琼台玉露 | f71.png |
| 72 | 琼台碧色 | f72.png |
| 73 | 瑶光牡丹 | f73.png |
| 74 | 瑶枝桂影 | f74.png |
| 75 | 甜绒羊羊 | f75.png |
| 76 | 白灵逐浪 | f76.png |
| 77 | 竹映金辉 | f77.png |
| 78 | 粉樱蝶舞玫瑰 | f78.png |
| 79 | 紫曜牡丹 | f79.png |
| 80 | 紫灵福禄 | f80.png |
| 81 | 红香妃腊梅 | f81.png |
| 82 | 纸鸢探春 | f82.png |
| 83 | 花信未迟 | f83.png |
| 84 | 花引赠春 | f84.png |
| 85 | 花扇鹊嬉 | f85.png |
| 86 | 花椅轻摇 | f86.png |
| 87 | 花溪泊梦 | f87.png |
| 88 | 花笼星语 | f88.png |
| 89 | 花笼流芳 | f89.png |
| 90 | 花笼琼光 | f90.png |
| 91 | 花约归时 | f91.png |
| 92 | 花露甜粥 | f92.png |
| 93 | 芳蕊琼浆 | f93.png |
| 94 | 落英浮香 | f94.png |
| 95 | 落霞橙牡丹菊 | f95.png |
| 96 | 葡萄紫牡丹菊 | f96.png |
| 97 | 虹霞仙芝 | f97.png |
| 98 | 蝶影梅书 | f98.png |
| 99 | 赤霞火焰花 | f99.png |
| 100 | 金缠腰 | f100.png |
| 101 | 霁澜牡丹 | f101.png |
| 102 | 霓光映树 | f102.png |
| 103 | 霞晖帝王花 | f103.png |
| 104 | 青璃火焰花 | f104.png |
| 105 | 青花瓷牡丹菊 | f105.png |
| 106 | 馥香花饼 | f106.png |
| 107 | 马上有福 | f107.png |
| 108 | 马上有财 | f108.png |
| 109 | 马上柿橙 | f109.png |
| 110 | 鱼灯映岁 | f110.png |
| 111 | 鸢花芳集 | f111.png |
| 112 | 鹊影芳扇 | f112.png |
| 113 | 鹤寄星河 | f113.png |
| 114 | 龙舟竞渡 | f114.png |

### 第十五阶段：数据格式重构 + 珍品花朵追加

**需求**：
1. 花朵数据增加 `no` 编号字段（从 1 开始）
2. 成员数据格式改为 `{ name, flowers: [no...] }`，用花朵编号引用
3. 追加珍品花朵（21/23 分）

**改动文件**：`utils/data.js`、`images/flowers/f115.png ~ f284.png`、`app.js`

**实现**：
- `flowerData` 每条增加 `no` 字段，从 1 递增
- `generateFlowers()` 输出包含 `no`、`id`、`name`、`image`、`score`
- 成员数据从 `memberNames` 字符串数组改为 `memberData` 对象数组：`{ name, flowers: [no...] }`
- `generateMembers()` 将 `no[]` 转为 `id[]`（`'f' + no`）存入成员记录
- 从珍品文件夹复制 170 张图片（f115.png ~ f284.png）
- 花朵总数从 114 增至 284
- `DATA_VERSION` 升至 5

**珍品花朵（170 朵）**：21 分 38 朵、23 分 131 朵、异常 1 朵（紫苑番红花文件名缺数字，按 23 分处理）

**成员格式变更**：
```js
// 旧格式
{ name: '花间一壶酒', flowers: ['f1', 'f3', 'f5', 'f7'] }
// 新格式（源数据用 no，生成后转为 id）
{ name: '花间一壶酒', flowers: [1, 2, 7, 8] }
```

### 第十六阶段：Tab 栏改为工会成员

**需求**：
1. 首页"工会成员·共 X 人"点击去掉延时，改用 `switchTab`
2. 第二个 Tab 从"花朵总览"（manage 页）改为"工会成员"（members 页）

**改动文件**：`custom-tab-bar/index.js`、`app.json`、`pages/index/index.js`、`pages/members/members.js`

**实现**：
- 首页 `goToMembers` 从 `wx.navigateTo` 改为 `wx.switchTab`（无页面栈推送，响应更快）
- TabBar 第二项：`pages/members/members`、文字"工会成员"、图标 👥
- `app.json` tabBar.list 第二项同步更新
- `members.js` 新增 `onShow` 设置 `selected: 1`（Tab 高亮）
- manage 页面保留但不再出现在 Tab 栏

### 第十七阶段：花朵总览宫格页

**需求**：在首页和工会成员之间新增"花朵总览"Tab，宫格式展示所有花朵。

**新增页面**：`pages/overview/`

**改动文件**：`app.json`、`custom-tab-bar/index.js`、`pages/members/members.js`

**实现**：
- 新建 `pages/overview/` 宫格页面，三列布局
- 每张卡片：花朵图片 + 图片右下角分数 + 下方左花名右品级
- 品级规则：30/28 分→仙品、25 分→华品、23/21 分→珍品、14 分→普品、9 分→凡品
- 所有文字使用分数对应颜色（红/橙/紫/蓝/绿）
- TabBar 从两项扩展为三项：首页、花朵总览、工会成员
- `members.js` Tab 高亮从 `selected: 1` 改为 `selected: 2`
- 点击花朵卡片跳转花朵详情

### 第十八阶段：花朵图鉴改名 + 首页跳转

**需求**：
1. "花朵总览"统一改名为"花朵图鉴"
2. 首页"花朵图鉴 · 共 X 种"可点击跳转，样式与"工会成员"一致

**改动文件**：`pages/overview/*`、`pages/index/*`、`custom-tab-bar/index.js`、`app.json`

**实现**：
- Tab 栏、导航栏、页面标题全部从"花朵总览"改为"花朵图鉴"
- 首页"花朵图鉴"从 `<text>` 改为 `<view class="header-sub header-link" bindtap="goToOverview">`
- `goToOverview` 使用 `wx.switchTab` 跳转，无延时

### 第十九阶段：普品花朵追加 + 图片容器背景色

**需求**：
1. 追加普品花朵（14 分，webp 格式）
2. 图片容器背景色按分数区分（透明背景图需要底色衬托）

**改动文件**：`utils/data.js`、`images/flowers/f285.webp ~ f401.webp`、`pages/index/*`、`pages/overview/*`、`pages/manage/*`、`app.js`

**实现**：
- 从普品文件夹复制 117 张 webp 图片到 `images/flowers/`（f285.webp ~ f401.webp）
- `flowerData` 追加 117 条，全部 14 分
- `generateFlowers()` 根据 no 判断扩展名：no >= 35 用 `.webp`，其余用 `.png`（第二十一阶段调整）
- 花朵总数从 284 增至 401
- `DATA_VERSION` 升至 6

**图片容器背景色规则**（仅作用于图片容器，非整张卡片）：

| 分数 | 背景色 | 说明 |
|------|--------|------|
| 30/28 | `#fef1f0` | 浅红 |
| 25 | `#fef7e6` | 浅橙 |
| 23/21 | `#f9f0ff` | 浅紫 |
| 14 | `#e7f7ff` | 浅蓝 |
| 9 | `#f6ffed` | 浅绿 |

### 第二十阶段：凡品花朵追加

**需求**：追加凡品花朵（9 分，webp 格式）。

**改动文件**：`utils/data.js`、`images/flowers/f402.webp ~ f461.webp`、`app.js`

**实现**：
- 从凡品文件夹复制 60 张 webp 图片到 `images/flowers/`（f402.webp ~ f461.webp）
- `flowerData` 追加 60 条，全部 9 分
- 花朵总数从 401 增至 461
- `DATA_VERSION` 升至 7
- 图片容器背景色沿用第十九阶段规则（9 分 → `#f6ffed` 浅绿）

### 第二十一阶段：华品图片替换（png → webp）

**需求**：华品文件夹图片格式从 png 改为 webp，需要替换已有的 25 分花朵图片。

**改动文件**：`images/flowers/f35.webp ~ f114.webp`、`utils/data.js`、`app.js`

**实现**：
- 删除旧的 f35.png ~ f114.png，复制新的 f35.webp ~ f114.webp
- `generateFlowers()` 扩展名判断改为 no >= 35 用 `.webp`（之前是 no >= 285）
- `DATA_VERSION` 升至 8

### 第二十二阶段：分页器支持输入跳转

**需求**：首页分页器支持输入页码直接跳转，而不是只能上一页/下一页。

**改动文件**：`pages/index/index.wxml`、`pages/index/index.js`、`pages/index/index.wxss`

**实现**：
- 分页器布局：‹ 上一页 | 输入框 / 31 | 下一页 ›
- 页码位置改为 `<input type="number">`，可输入数字后确认跳转
- 输入范围校验：小于 1 或大于总页数时回退到当前页
- 样式：输入框粉色背景 + 圆角边框，与整体风格一致

### 第二十三阶段：同花类排序聚合

**需求**：在按分数从高到低排序的基础上，同一种花类排在一起（如月季、牡丹菊、帝王花等）。

**改动文件**：`utils/data.js`、`pages/index/index.js`、`pages/overview/overview.js`

**实现**：
- `data.js` 新增 `getFlowerType(name)` 函数：从花名中提取花类关键词（月季、牡丹菊、帝王花、火焰花、芙蓉、玫瑰、牡丹、腊梅、风信子、铃兰等），无匹配则返回花名本身
- 排序规则：分数降序 → 花类名升序 → 花名升序
- 首页和花朵图鉴页均使用相同的 `sortFlowers()` 排序函数

### 第二十四阶段：分页跳转后返回保留页码

**需求**：首页跳转到指定页码后进入花朵详情，返回时保留之前的页码，不重置为第 1 页。

**改动文件**：`pages/index/index.js`

**实现**：
- `loadData()` 中判断 `allFlowers` 是否已有数据：有则保留 `currentPage`，无则重置为 1

### 第二十五阶段：花朵图鉴回到顶部按钮

**需求**：花朵图鉴页面右下角（TabBar 之上）增加回到顶部悬浮按钮，滚动超过一定距离后显示。

**改动文件**：`pages/overview/overview.wxml`、`pages/overview/overview.wxss`、`pages/overview/overview.js`

**实现**：
- 圆形粉色渐变按钮，固定定位右下角 `bottom: 200rpx`，在 TabBar 上方
- `onPageScroll` 监听滚动距离，超过 600px 显示按钮
- 点击调用 `wx.pageScrollTo({ scrollTop: 0, duration: 300 })` 平滑回到顶部

### 第二十六阶段：花朵图鉴品级统计弹窗

**需求**：点击花朵图鉴页面顶部"花朵图鉴 · 共 X 种"，弹出弹窗显示各品级花朵数量，方便核对数据是否齐全。

**改动文件**：`pages/overview/overview.wxml`、`pages/overview/overview.wxss`、`pages/overview/overview.js`

**实现**：
- 点击标题弹出模态弹窗，显示五个品级的花朵数量：仙品（30/28分）、华品（25分）、珍品（23/21分）、普品（14分）、凡品（9分）
- 每行显示品级名（带对应颜色）、分数区间、数量
- 底部显示合计总数
- 点击遮罩层或"关闭"按钮关闭弹窗

### 第二十七阶段：花朵图鉴品级筛选 Tab

**需求**：花朵图鉴页面标题下方增加品级筛选 Tab 栏，可按品级筛选花朵，方便查看各品级的花朵列表。

**改动文件**：`pages/overview/overview.wxml`、`pages/overview/overview.wxss`、`pages/overview/overview.js`

**实现**：
- Tab 栏六个选项：全（全部）、仙（仙品）、华（华品）、珍（珍品）、普（普品）、凡（凡品）
- 每个 Tab 显示品级简称和对应数量
- 选中 Tab 粉色渐变高亮，未选中灰色背景
- 切换品级时清空搜索词，搜索仅在当前品级内过滤
- `filterFlowers()` 统一处理品级 + 搜索双条件过滤

### 第二十八阶段：仙品 + 珍品花朵数据同步

**需求**：将仙品和珍品文件夹中的真实数据同步到小程序，替换旧图片和分数。以文件夹数据为主。

**改动文件**：`utils/data.js`、`images/flowers/f1.webp ~ f34.webp`、`images/flowers/f115.webp ~ f284.webp`、`images/flowers/f462.webp`、`app.js`

**实现**：
- 仙品：替换 f1-f34 图片（png→webp），新增"天下一墨"（no 462, 28 分）
- 珍品：替换 f115-f284 图片（png→webp），更新 4 朵花分数（云锦芍药 23→21、夕岚蔷薇花 23→21、天荷繁星 21→23）
- `generateFlowers()` 扩展名统一改为 `.webp`（原 f1-f34 用 .png，现全部 .webp）
- `DATA_VERSION` 升至 10
- 花朵总数从 461 增至 462

### 第二十九阶段：真实成员数据替换 + 职位属性

**需求**：将成员数据替换为真实游戏名称，新增职位属性（会长、副会长、理事、菁英、成员），所有成员卡片显示职位标签。

**改动文件**：`utils/data.js`、`pages/members/*`、`pages/detail/*`、`app.js`

**实现**：
- `memberData` 数组替换为 44 个真实成员，保留完整游戏名格式（含服务器前缀如 `s324.归期~布衣`）
- 新增 `role` 字段：会长 1 人、副会长 3 人、理事 4 人、菁英 6 人、成员 30 人
- `generateMembers()` 输出包含 `role` 字段
- `addMember()` 新成员默认 `role: '成员'`
- `DATA_VERSION` 升至 12
- 成员页（members）：成员名旁显示职位标签，不同职位不同颜色背景
- 详情页（detail）：成员卡片名旁显示职位标签
- 职位颜色：会长 `#f9583d`、副会长 `#dd7018`、理事 `#9f4bcb`、菁英 `#4b72cb`、成员 `#33bf68`
- 排序规则：按职位优先级（会长→副会长→理事→菁英→成员），同职位内按花朵数降序
- 成员数据同步：替换为 44 个真实游戏名（保留服务器前缀），其中 `s2578.汐瓜庭院` 和 `s2578.汐瓜别院` 已填充真实花朵数据

### 第三十阶段：成员在职状态 + 个人详情页

**需求**：
1. 成员新增"在职状态"属性，离开工会的成员置灰并排在最后
2. 点击成员列表右侧"N朵花"徽章进入个人详情页，展示该成员的花朵宫格

**改动文件**：`utils/data.js`、`pages/members/*`、`pages/member-detail/*`（新建）、`pages/detail/*`、`app.json`

**实现**：
- `memberData` 新增 `active` 字段，`false` 表示已离职（默认 `true`）
- `generateMembers()` 传递 `active` 字段
- 成员页/详情页：离职成员卡片半透明置灰 + 名字灰色 + 显示"已离开工会"小字
- 排序：在职成员按职位排序，离职成员统一排在最后
- 新建 `pages/member-detail/` 个人详情页：
  - 顶部紫色渐变头部：成员名、职位标签、花朵总数
  - 搜索框：支持按花名或分数搜索
  - 三列宫格：与花朵图鉴（overview）完全一致的卡片样式（图片+分数+花名+品级）
  - 点击花朵卡片跳转花朵详情
- 成员列表页徽章加 `catchtap` 事件，点击跳转个人详情页
- `app.json` 注册新页面
- `寒冰剑魔`（s2968）标记为已离职

### 第三十一阶段：新增花朵（普品 + 珍品）

**需求**：追加 4 朵新花，暂无图片。

**改动文件**：`utils/data.js`、`app.js`

**实现**：
- `flowerData` 追加 4 条记录：
  - no 463：白玉贝壳花（普品，14 分）
  - no 464：月蓝乱子草（普品，14 分）
  - no 465：晴粉大花芙蓉（珍品，23 分）
  - no 466：嫣紫金鱼草（珍品，23 分）
- 花朵总数从 462 增至 466
- `DATA_VERSION` 升至 18

### 第三十二阶段：花朵图鉴顶部固定

**需求**：花朵图鉴页面上下滚动时，顶部标题、品级筛选 Tab、搜索框保持固定不动，只滚动下方花朵宫格区域。

**改动文件**：`pages/overview/overview.wxss`、`garden-guild.md`

**实现**：
- 顶部三个区域均使用 `position: sticky` 固定：
  - `.top-bar`：`top: 0`，z-index 50
  - `.grade-tabs`：`top: 84rpx`，z-index 50
  - `.search-wrap`：`top: 160rpx`，z-index 50
- 三个区域均添加 `background: #f5f5f5` 防止下方内容穿透
- 回到顶部按钮保持 `position: fixed`，不受影响

### 第三十三阶段：花朵新增时间 + 新增标识

**需求**：
1. 花朵数据增加 `createdTime` 属性，代表新增时间
2. 默认时间为 `2026-02-23 20:35`，花品补充的 6 朵花时间为 `2026-07-01 14:22`
3. 7 天内新增的花朵在图片右上角显示红底白字"新"标识
4. 新增花朵排在该品级的最前面
5. 所有用到花朵图片的地方都要加这个标识

**改动文件**：`utils/data.js`、`app.js`、`pages/overview/*`、`pages/member-detail/*`、`pages/manage/*`、`pages/detail/*`、`garden-guild.md`

**实现**：
- `flowerData` 所有条目新增 `createdTime` 字段：
  - 主数据（no 1-461）：`2026-02-23 20:35`
  - 花品补充 6 朵（no 35、462-466）：`2026-07-01 14:22`
- `generateFlowers()` 计算 `isNew`：`(now - new Date(createdTime).getTime()) < 7天`
- 排序逻辑更新：品级 → 新增优先 → 分数降序 → 花类 → 花名。新增花朵排在自己品级的第一位（如 28 分新仙品排在 30 分旧仙品之前）
- 四个页面均添加红底"新"标识：
  - 花朵图鉴（overview）：宫格卡片图片左上角
  - 成员详情（member-detail）：宫格卡片图片左上角
  - 花朵总览（manage）：列表卡片图片左上角
  - 花朵详情（detail）：顶部大图左上角
- CSS：`.grid-new` 红底白字，`position: absolute` 定位在图片左上角（top: 6rpx, left: 6rpx）
- `DATA_VERSION` 升至 21

---

## 关键设计决策

### 数据存储方案
- 选择本地缓存 `wx.setStorageSync` 而非云开发，因为只是展示用途
- 内存缓存 + 本地缓存双层架构，解决花朵 × 成员的性能问题
- 数据版本号机制：`app.js` 中 `DATA_VERSION` 递增时自动 `resetData()`，解决旧缓存不更新问题

### 性能优化策略
- `buildOwnersMap()` 一次遍历建立映射表，避免 N×M 次循环
- 映射表缓存到内存变量 `_ownersMapCache`，写操作时清除
- `buildOwnersMap()` 已导出，花朵总览页直接调用获取完整成员名列表
- `getAllFlowersWithOwners()` 批量查询替代逐个查询

### 自定义 TabBar
- 使用 `cover-view` 而非 `view`，避免被原生组件（如 map、camera）遮挡
- `pagePath` 不带前导 `/`，`switchTab` 时拼接
- TabBar 三项：首页、花朵图鉴（宫格页）、工会成员（第十八阶段改名）

### CSS 优先级
- 同优先级（单 class）后写覆盖先写
- 颜色 class（`.name-red` 等）必须放在默认颜色 class（`.flower-score`）之后

---

## 数据格式参考

### 花朵
```js
// data.js 中的定义格式（逐朵添加，no 从 1 递增）
{ no: 1, name: '九色灵鹿', score: 28 }
{ no: 35, name: '云松墨笺', score: 25 }
{ no: 115, name: '丹红耧斗菜', score: 23 }
// 生成后的存储格式
{ no: 1, id: 'f1', name: '九色灵鹿', image: '/images/flowers/f1.webp', score: 28 }
```

### 成员
```js
// data.js 中的定义格式（flowers 用花朵编号 no）
{ name: '花间一壶酒', flowers: [1, 2, 7, 8] }
// 生成后的存储格式（flowers 转为 id）
{ id: 'm1', name: '花间一壶酒', flowers: ['f1', 'f2', 'f7', 'f8'] }
```

### 分值颜色对照
```
30分 → #f0202e (红)    28分 → #f0202e (红)
25分 → #f58d17 (橙)    23分 → #7825d1 (紫)
21分 → #7825d1 (紫)    14分 → #428eff (蓝)
 9分 → #52c518 (绿)
```

> 当前 466 朵花包含 30 分、28 分、25 分、23 分、21 分、14 分、9 分七种。

---

## 使用方式

1. 打开微信开发者工具
2. 导入 `garden-guild` 目录
3. AppID 可选"测试号"或填入自己的 AppID
4. 首次启动自动初始化 466 朵花 + 44 个成员的示例数据
5. 花朵图片在 `images/flowers/`，全部 webp 格式
6. 后续增加花朵只需在 `data.js` 的 `flowerData` 数组中追加一条 `{ no, name, score }`，并放入对应图片
6. 数据存储在本地缓存，清除小程序缓存会重置为默认数据
