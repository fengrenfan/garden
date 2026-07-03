/**
 * 数据工具层 — 带内存缓存，大数据量下不卡顿
 */

const FLOWERS_KEY = 'garden_flowers'
const MEMBERS_KEY = 'garden_members'

// 内存缓存
let _flowersCache = null
let _membersCache = null
let _ownersMapCache = null

// ---- 花朵数据（no 从 1 开始，每朵花独立定义）----
const flowerData = [
  // ---- 原始数据（28/30 分）----
  { no: 1, name: '九色灵鹿', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 2, name: '仙魅灵狐', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 3, name: '夜梦花庭', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 4, name: '天上宫阙', score: 30, createdTime: '2026-02-23 20:35' },
  { no: 5, name: '巧月·星眸应水', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 6, name: '星夜奇遇', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 7, name: '星河映蕊', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 8, name: '有龙则灵', score: 30, createdTime: '2026-02-23 20:35' },
  { no: 9, name: '杏月·花影雅憩', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 10, name: '柳月·溪亭燕语', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 11, name: '桂月·秋千稚语', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 12, name: '桃月·云汐灼华', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 13, name: '梅月·疏影听弦', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 14, name: '梦幻之心', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 15, name: '榴月·绛花照影', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 16, name: '槐月·蝶梦轻语', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 17, name: '欢云妙舞', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 18, name: '欢雪颂冬', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 19, name: '焰火迎春', score: 30, createdTime: '2026-02-23 20:35' },
  { no: 20, name: '碧羽青鸾', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 21, name: '福运招财', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 22, name: '紫霄云庭', score: 30, createdTime: '2026-02-23 20:35' },
  { no: 23, name: '繁花满筑', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 24, name: '缘定鹊桥', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 25, name: '花宴流芳', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 26, name: '花屿闲趣', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 27, name: '花漾春山', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 28, name: '芳华寻蝶', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 29, name: '荷月·池光夏梦', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 30, name: '菊月·花间飞鸢', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 31, name: '葭月·栖舟泛漪', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 32, name: '金鳞飞渡', score: 30, createdTime: '2026-02-23 20:35' },
  { no: 33, name: '阳月·芙香盈袖', score: 28, createdTime: '2026-02-23 20:35' },
  { no: 34, name: '飞花似梦', score: 28, createdTime: '2026-02-23 20:35' },
  // ---- 华品（25 分）----
  { no: 36, name: '仙女散花', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 37, name: '元气破蛋', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 38, name: '冰蓝蝶舞玫瑰', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 39, name: '夜蓝香息', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 40, name: '姑苏雨蒙', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 41, name: '宝珠玉兰', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 42, name: '寻蜜之心', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 43, name: '幽蓝逐影', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 44, name: '恬梦圣铃', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 45, name: '悠游云间', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 46, name: '捣蛋幽幽', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 47, name: '星槎仙舟', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 48, name: '星泽幽昙', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 49, name: '映粉云光月季', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 50, name: '曜绯帝王花', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 51, name: '杏色春衫', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 52, name: '柿柿如意', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 53, name: '桃影浮澜', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 54, name: '梦蝶花章', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 55, name: '橙光拂晓月季', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 56, name: '欢闹南瓜', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 57, name: '沐光映黄月季', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 58, name: '漱玉雪莲', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 59, name: '火耀金丹', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 60, name: '灵松照夜', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 61, name: '灵瑞仙桃', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 62, name: '玉兔揽辉', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 63, name: '玉兰栖香', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 64, name: '玉玲珑腊梅', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 65, name: '玫瑰小熊', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 66, name: '珠匣橘芙蓉', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 67, name: '珠匣粉芙蓉', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 68, name: '珠匣紫芙蓉', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 69, name: '珠宝之心', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 70, name: '琉蓝帝王花', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 71, name: '琼台玉露', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 72, name: '琼台碧色', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 73, name: '瑶光牡丹', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 74, name: '瑶枝桂影', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 75, name: '甜绒羊羊', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 76, name: '白灵逐浪', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 77, name: '竹映金辉', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 78, name: '粉樱蝶舞玫瑰', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 79, name: '紫曜牡丹', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 80, name: '紫灵福禄', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 81, name: '红香妃腊梅', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 82, name: '纸鸢探春', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 83, name: '花信未迟', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 84, name: '花引赠春', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 85, name: '花扇鹊嬉', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 86, name: '花椅轻摇', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 87, name: '花溪泊梦', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 88, name: '花笼星语', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 89, name: '花笼流芳', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 90, name: '花笼琼光', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 91, name: '花约归时', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 92, name: '花露甜粥', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 93, name: '芳蕊琼浆', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 94, name: '落英浮香', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 95, name: '落霞橙牡丹菊', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 96, name: '葡萄紫牡丹菊', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 97, name: '虹霞仙芝', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 98, name: '蝶影梅书', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 99, name: '赤霞火焰花', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 100, name: '金缠腰', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 101, name: '霁澜牡丹', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 102, name: '霓光映树', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 103, name: '霞晖帝王花', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 104, name: '青璃火焰花', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 105, name: '青花瓷牡丹菊', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 106, name: '馥香花饼', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 107, name: '马上有福', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 108, name: '马上有财', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 109, name: '马上柿橙', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 110, name: '鱼灯映岁', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 111, name: '鸢花芳集', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 112, name: '鹊影芳扇', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 113, name: '鹤寄星河', score: 25, createdTime: '2026-02-23 20:35' },
  { no: 114, name: '龙舟竞渡', score: 25, createdTime: '2026-02-23 20:35' },
  // ---- 珍品（21/23 分）----
  { no: 115, name: '丹红耧斗菜', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 116, name: '丹红龙面花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 117, name: '云白垂丝茉莉', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 118, name: '云紫茨菇', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 119, name: '云锦芍药', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 120, name: '伯利恒之星', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 121, name: '冰蓝矮牵牛', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 122, name: '冰蓝黑种草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 123, name: '凝夜紫薇', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 124, name: '半见长寿花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 125, name: '双辉忍冬', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 126, name: '夕岚蔷薇花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 127, name: '天荷繁星', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 128, name: '奶桃大丽花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 129, name: '奶黄花毛茛', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 130, name: '嫩翠大花萱草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 131, name: '宫灯百合', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 132, name: '岚岫紫云英', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 133, name: '幻紫铁线莲', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 134, name: '幽蓝绿绒蒿', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 135, name: '彤云六初花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 136, name: '明黄凌霄花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 137, name: '明黄松虫草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 138, name: '明黄跳舞兰', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 139, name: '星耀灵蕊', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 140, name: '星郎垂丝茉莉', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 141, name: '春晓木香花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 142, name: '春绿蕙兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 143, name: '晴山蔷薇花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 144, name: '晴蓝耧斗菜', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 145, name: '晴黄金鱼草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 146, name: '暖阳金丝桃', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 147, name: '暮山耧斗菜', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 148, name: '暮粉紫藤花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 149, name: '曼珠沙华', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 150, name: '曼陀罗华', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 151, name: '月影摇光', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 152, name: '朝晖姜荷花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 153, name: '朱柿长寿花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 154, name: '朱砂丹桂', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 155, name: '朱红凌霄花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 156, name: '杏绯德鸢', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 157, name: '杏黄立金花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 158, name: '松绿立金花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 159, name: '柔白茨菇', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 160, name: '柔粉松虫草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 161, name: '柔绯金鱼草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 162, name: '柔蓝飞燕草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 163, name: '桃云木香花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 164, name: '桃夭美人蕉', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 165, name: '桃夭飞燕草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 166, name: '桃绯姜荷花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 167, name: '梦紫郁金香', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 168, name: '棉花小熊', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 169, name: '樱红跳舞兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 170, name: '橘光朱顶红', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 171, name: '橘焰冠华', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 172, name: '橘霞华珊', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 173, name: '橙心剑兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 174, name: '橙星花福禄考', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 175, name: '橙霞洋金凤', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 176, name: '橙霞花毛茛', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 177, name: '橙黄虞美人', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 178, name: '毛蕊紫银莲', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 179, name: '波叶金桂', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 180, name: '泼墨', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 181, name: '浅绀紫藤花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 182, name: '浅绯茨菇', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 183, name: '浅韵美女樱', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 184, name: '浅黄绿绒蒿', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 185, name: '淡粉雪柳', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 186, name: '澄蓝龙面花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 187, name: '火蕊朱顶红', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 188, name: '烟粉格桑花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 189, name: '烟紫瑞香花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 190, name: '焰红嘉兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 191, name: '焰绯海葵', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 192, name: '熏紫松虫草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 193, name: '玉紫雪割草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 194, name: '玛瑙石榴花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 195, name: '玫瑰粉银莲', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 196, name: '珊粉立金花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 197, name: '瑶晖缅栀子', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 198, name: '甜橙美女樱', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 199, name: '白玉姜荷花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 200, name: '白粉蕙兰', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 201, name: '白紫凌霄花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 202, name: '白茜剑兰', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 203, name: '盈粉大花萱草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 204, name: '盈粉芍药', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 205, name: '碧玉六初花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 206, name: '碧落夹竹桃', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 207, name: '碧落月见草', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 208, name: '秋枫跳舞兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 209, name: '粉云溲疏花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 210, name: '粉樱月见草', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 211, name: '粉米茶梅花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 212, name: '粉米露薇花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 213, name: '粉紫华珊', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 214, name: '粉红木槿花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 215, name: '粉羽朱顶红', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 216, name: '粉胭海棠花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 217, name: '粉花绮梦', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 218, name: '粉菲铁筷花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 219, name: '粉韵石竹花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 220, name: '粉鹤芋', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 221, name: '粉黛德鸢', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 222, name: '素雪瑞香花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 223, name: '紫晕石竹花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 224, name: '紫晶灯笼花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 225, name: '紫苑凤眼莲', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 226, name: '紫苑番红花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 227, name: '紫霁大岩桐', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 228, name: '纯白木香花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 229, name: '纱粉嘉兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 230, name: '绀紫肖鸢尾', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 231, name: '绀紫飞燕草', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 232, name: '绛橙嘉兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 233, name: '绛粉大岩桐', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 234, name: '绯色腊梅', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 235, name: '缃桃六初花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 236, name: '缃黄瑞香花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 237, name: '胭脂芍药', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 238, name: '芋紫剑兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 239, name: '莹白露薇花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 240, name: '落霞灯笼花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 241, name: '蓝叶苏铁', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 242, name: '薄红虞美人', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 243, name: '藕粉长寿花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 244, name: '藤紫大花萱草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 245, name: '藤黄露薇花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 246, name: '蜜合月见草', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 247, name: '蜜桃花毛茛', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 248, name: '蜜粉白玉草', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 249, name: '蜜粉龙面花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 250, name: '蜜黄大岩桐', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 251, name: '褐红铁筷花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 252, name: '赤晖石竹花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 253, name: '赤焰火焰兰', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 254, name: '轮生冬青', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 255, name: '轻紫大花葱', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 256, name: '轻紫格桑花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 257, name: '重瓣紫灯花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 258, name: '金橙海葵', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 259, name: '金玉良缘', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 260, name: '金白德鸢', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 261, name: '银白耀星花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 262, name: '银白雪柳', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 263, name: '雅梨黄棣棠', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 264, name: '雅致西风莲', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 265, name: '雾粉麦冬花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 266, name: '霁蓝紫藤花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 267, name: '霓粉垂丝茉莉', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 268, name: '霜白海葵', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 269, name: '霜色麦冬花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 270, name: '青丝杨柳', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 271, name: '青山银桂', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 272, name: '青碧华珊', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 273, name: '飞黄玉兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 274, name: '香槟玫瑰', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 275, name: '鸳鸯茉莉', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 276, name: '鹅黄铁筷花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 277, name: '黄焰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 278, name: '黄莺蔷薇花', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 279, name: '黑曜大丽花', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 280, name: '黑蕊白银莲', score: 21, createdTime: '2026-02-23 20:35' },
  { no: 281, name: '黛紫洋紫荆', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 282, name: '黛紫玉兰', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 283, name: '黛紫绿绒蒿', score: 23, createdTime: '2026-02-23 20:35' },
  { no: 284, name: '黛紫虞美人', score: 23, createdTime: '2026-02-23 20:35' },
  // ---- 普品（14 分）----
  { no: 285, name: '丹紫夹竹桃', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 286, name: '丹红蜀葵花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 287, name: '冰蓝谷鸢尾', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 288, name: '凤梨花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 289, name: '圣诞一品红', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 290, name: '奶油向日葵', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 291, name: '嫣粉石斛兰', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 292, name: '嫣红杜鹃', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 293, name: '嫩粉沙漠玫', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 294, name: '嫩绿花烟草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 295, name: '嫩黄君子兰', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 296, name: '嫩黄马齿苋', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 297, name: '安眠薰衣草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 298, name: '富贵竹', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 299, name: '忽地笑', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 300, name: '明黄垂筒花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 301, name: '明黄矮牵牛', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 302, name: '星蓝婆婆纳', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 303, name: '月白兔狸藻', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 304, name: '月白格桑花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 305, name: '朱橙魔杖花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 306, name: '杏白忘忧草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 307, name: '杏粉针垫花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 308, name: '杏黄杜鹃', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 309, name: '杏黄蕨叶芍药', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 310, name: '染杏贝壳花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 311, name: '柔紫石斛兰', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 312, name: '柔蓝小手球', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 313, name: '桃夭杰奎琳', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 314, name: '桃粉报春花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 315, name: '桃粉蕨叶芍药', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 316, name: '桃粉谷鸢尾', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 317, name: '梦蓝香豌豆', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 318, name: '橘粉忘忧草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 319, name: '橘红垂筒花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 320, name: '橘红海棠花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 321, name: '橙黄君子兰', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 322, name: '橙黄酢浆草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 323, name: '正红大丽花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 324, name: '殷红灯笼花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 325, name: '水红落新妇', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 326, name: '汀蓝兔狸藻', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 327, name: '浅橘乒乓菊', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 328, name: '浅白乒乓菊', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 329, name: '浅粉乒乓菊', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 330, name: '浅粉仙客来', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 331, name: '浅粉凤仙花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 332, name: '浅粉夹竹桃', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 333, name: '浅粉婆婆纳', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 334, name: '浅紫落新妇', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 335, name: '浅蓝仙客来', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 336, name: '浅蓝落新妇', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 337, name: '浅黄沙漠玫', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 338, name: '淡粉矮牵牛', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 339, name: '淡粉非洲堇', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 340, name: '淡粉马齿苋', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 341, name: '淡紫仙客来', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 342, name: '淡绯花烟草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 343, name: '淡茜蜀葵花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 344, name: '火焰针垫花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 345, name: '烟紫花烟草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 346, name: '玉白梨花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 347, name: '玉白贝母', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 348, name: '玫红非洲堇', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 349, name: '琉白车轴草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 350, name: '白云乱子草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 351, name: '白紫贝母', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 352, name: '白色满天星', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 353, name: '白花马齿苋', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 354, name: '白鹤芋', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 355, name: '盈粉翠珠', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 356, name: '碧白石斛兰', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 357, name: '碧落杰奎琳', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 358, name: '粉月季', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 359, name: '粉白君子兰', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 360, name: '粉白酢浆草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 361, name: '粉矢车菊', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 362, name: '粉石菖蒲', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 363, name: '粉色满天星', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 364, name: '粉荷包牡丹', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 365, name: '素雪玉簪花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 366, name: '紫晶玉簪花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 367, name: '紫矢车菊', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 368, name: '紫红杜鹃', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 369, name: '紫荷包牡丹', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 370, name: '紫麦冬花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 371, name: '红鹤芋', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 372, name: '绛红报春花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 373, name: '绯雪杰奎琳', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 374, name: '绿叶苏铁', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 375, name: '胭红蕨叶芍药', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 376, name: '蓝矢车菊', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 377, name: '蓝色满天星', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 378, name: '薄粉蕙兰', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 379, name: '薄藤铁线莲', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 380, name: '薰紫香豌豆', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 381, name: '蜜黄针垫花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 382, name: '轻紫忘忧草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 383, name: '轻紫翠珠', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 384, name: '轻紫非洲堇', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 385, name: '轻蓝贝母', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 386, name: '迎春花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 387, name: '金盏蜀葵花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 388, name: '金钟连翘', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 389, name: '银白翠珠', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 390, name: '雾白香豌豆', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 391, name: '雾粉千鸟花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 392, name: '霜白垂筒花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 393, name: '霜白婆婆纳', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 394, name: '霜白谷鸢尾', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 395, name: '霜蓝玉簪花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 396, name: '霞粉铁线莲', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 397, name: '香水百合', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 398, name: '香紫兔狸藻', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 399, name: '鹅黄报春花', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 400, name: '黄白酢浆草', score: 14, createdTime: '2026-02-23 20:35' },
  { no: 401, name: '黄色海棠花', score: 14, createdTime: '2026-02-23 20:35' },
  // ---- 凡品（9 分）----
  { no: 402, name: '勿忘我', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 403, name: '合欢花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 404, name: '向日葵', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 405, name: '圣心百合', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 406, name: '嫣红荼蘼花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 407, name: '嫩绿洋桔梗', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 408, name: '嫩黄晚香玉', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 409, name: '嫩黄风信子', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 410, name: '小苍兰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 411, name: '山茶花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 412, name: '巧克力秋英', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 413, name: '康乃馨', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 414, name: '明黄如意菊', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 415, name: '栀子花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 416, name: '水仙花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 417, name: '浅橘如意菊', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 418, name: '浅粉洋桔梗', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 419, name: '浅紫晚香玉', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 420, name: '淡粉如意菊', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 421, name: '淡紫菊苣', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 422, name: '淡黄三角梅', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 423, name: '白百合', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 424, name: '盈粉荼蘼花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 425, name: '粉桃花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 426, name: '粉玫瑰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 427, name: '粉白三角梅', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 428, name: '粉百合', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 429, name: '粉绣球', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 430, name: '粉色风信子', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 431, name: '粉郁金香', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 432, name: '素白九里香', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 433, name: '紫桔梗', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 434, name: '紫百子莲', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 435, name: '紫红三角梅', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 436, name: '紫绣球', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 437, name: '紫罗兰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 438, name: '紫色丁香花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 439, name: '紫色风信子', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 440, name: '紫马蹄莲', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 441, name: '红玫瑰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 442, name: '红马蹄莲', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 443, name: '纯白晚香玉', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 444, name: '茉莉花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 445, name: '蒲公英', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 446, name: '蓝星花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 447, name: '蓝绣球', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 448, name: '蝴蝶兰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 449, name: '金盏菊', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 450, name: '铃兰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 451, name: '雏菊', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 452, name: '雪白荼蘼花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 453, name: '非洲菊', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 454, name: '风铃花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 455, name: '香槟洋桔梗', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 456, name: '鹤望兰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 457, name: '黄玫瑰', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 458, name: '黄百合', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 459, name: '黄色丁香花', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 460, name: '黄郁金香', score: 9, createdTime: '2026-02-23 20:35' },
  { no: 461, name: '黄马蹄莲', score: 9, createdTime: '2026-02-23 20:35' },
  // ---- 花品补充 ----
  { no: 462, name: '天下一墨', score: 28, createdTime: '2026-07-01 14:22' },
  { no: 35, name: '云松墨笺', score: 25, createdTime: '2026-07-01 14:22' },
  { no: 465, name: '晴粉大花芙蓉', score: 23, createdTime: '2026-07-01 14:22' },
  { no: 466, name: '嫣紫金鱼草', score: 23, createdTime: '2026-07-01 14:22' },
  { no: 463, name: '白玉贝壳花', score: 14, createdTime: '2026-07-01 14:22' },
  { no: 464, name: '月蓝乱子草', score: 14, createdTime: '2026-07-01 14:22' }
]
  

// ---- 成员数据（flowers 存花朵编号 no，role 为职位）----
const memberData = [
  { name: 's324.归期~布衣', role: '会长', flowers: [1, 2, 7, 8] },
  { name: 's457.归期~之之', role: '副会长', flowers: [3, 5, 12, 35, 444, 167, 149,36] },
  { name: 's655.归期~老六', role: '副会长', flowers: [4, 9, 10, 115, 116, 117] },
  { name: 's36.归期~富贵', role: '副会长', flowers: [6, 11, 13, 14, 37, 38] },
  { name: 's2578.汐瓜庭院', role: '理事', flowers: [444, 167, 149, 404, 456, 453, 436, 445, 334, 454, 440, 394, 409, 431, 291, 442, 433, 82, 241, 448, 277, 415, 411, 121, 325, 403, 417, 237, 69, 416, 195, 378, 437, 425, 382, 367, 413, 220, 323, 428, 439, 379, 293, 311, 451, 350, 214, 168, 459, 213, 430, 397, 299, 254, 331, 205, 386, 86, 94, 272, 7, 26, 104, 27, 114, 22, 189, 157, 135, 38, 55, 261, 374, 253, 12, 396, 371, 361, 441, 120, 369, 180, 429, 460, 288, 150, 137, 336, 457, 255, 116, 303, 343, 257, 346, 449, 329, 328, 287, 313, 455, 238, 450, 275, 410, 316, 446, 326, 458, 418, 119, 274, 447, 461, 376, 426, 354, 356, 388, 423, 327] },
  { name: 's19.瑜妞儿', role: '理事', flowers: [19, 20, 21, 22, 42, 43] },
  { name: 's244.归期~梦蕊', role: '理事', flowers: [23, 24, 25, 26, 44, 45, 46] },
  { name: 's1067.归期-谢蕾', role: '理事', flowers: [27, 28, 29, 30, 47, 48] },
  { name: 's2972.尹良妙', role: '菁英', flowers: [31, 32, 33, 34, 49, 50, 51] },
  { name: 's910.归期笑笑减肥', role: '菁英', flowers: [52, 53, 54, 55, 118, 119] },
  { name: 's3409.薛如雪', role: '菁英', flowers: [56, 57, 58, 59, 120, 121, 122] },
  { name: 's2586.杨咩咩咩咩', role: '菁英', flowers: [60, 61, 62, 63, 123, 124] },
  { name: 's3029.向含云', role: '菁英', flowers: [64, 65, 66, 67, 125, 126, 127] },
  { name: 's910.归期~薛婧妍', role: '菁英', flowers: [68, 69, 70, 71, 128, 129] },
  { name: 's570.归期~小元宝', flowers: [72, 73, 74, 75, 130, 131, 132] },
  { name: 's3160.汥小汥', flowers: [76, 77, 78, 79, 133, 134] },
  { name: 's3129.大番茄', flowers: [80, 81, 82, 83, 135, 136, 137] },
  { name: 's3129.小番茄', flowers: [84, 85, 86, 87, 138, 139] },
  { name: 's3517.妞101', flowers: [88, 89, 90, 91, 140, 141, 142] },
  { name: 's1856.晓采', flowers: [92, 93, 94, 95, 143, 144] },
  { name: 's2968.寒冰剑魔', active: false, flowers: [96, 97, 98, 99, 145, 146, 147] },
  { name: 's2844.清瑶', flowers: [100, 101, 102, 103, 148, 149] },
  { name: 's3059.亮', flowers: [104, 105, 106, 107, 150, 151, 152] },
  { name: 's1840.孔韵竹', flowers: [108, 109, 110, 111, 153, 154] },
  { name: 's3516.七夏', flowers: [112, 113, 114, 1, 155, 156, 157] },
  { name: 's885.归期~壞脾氣', flowers: [2, 3, 4, 5, 158, 159] },
  { name: 's1999.宇文秋双', flowers: [6, 7, 8, 9, 160, 161, 162] },
  { name: 's1988.西瓜红蜜枣', flowers: [10, 11, 12, 13, 163, 164] },
  { name: 's910.许雨青', flowers: [14, 15, 16, 17, 165, 166, 167] },
  { name: 's1206.花间酌月', flowers: [18, 19, 20, 21, 168, 169] },
  { name: 's3066.七七', flowers: [22, 23, 24, 25, 170, 171, 172] },
  { name: 's2756.海棠花', flowers: [26, 27, 28, 29, 173, 174] },
  { name: 's3421.悠悠', flowers: [30, 31, 32, 33, 175, 176, 177] },
  { name: 'S1408.梦蕊', flowers: [34, 35, 36, 37, 178, 179] },
  { name: 's910.笑笑', flowers: [38, 39, 40, 41, 180, 181, 182] },
  { name: 's1601.雨墨', flowers: [42, 43, 44, 45, 183, 184] },
  { name: 's2578.汐瓜别院', flowers: [439, 449, 450, 453, 426, 420, 428, 386, 277, 179, 433, 454, 460, 423, 446, 371, 440, 254, 94, 177, 86, 200, 458, 245, 202, 367, 415, 104, 121, 417, 457, 425, 431, 379, 456, 416, 411, 167, 414, 329, 180, 447, 437, 436, 429, 409, 430, 404, 271, 444, 442, 461, 214, 168, 410, 403, 448, 445, 325, 441, 413, 451] },
  { name: 's1501.8之之63', flowers: [50, 51, 52, 53, 188, 189] },
  { name: 's2089.照月白', flowers: [54, 55, 56, 57, 190, 191, 192] },
  { name: 's34.牡丹', flowers: [58, 59, 60, 61, 193, 194] },
  { name: 's1168.孟香寒', flowers: [62, 63, 64, 65, 195, 196, 197] },
  { name: 's2876.槿桐', flowers: [66, 67, 68, 69, 198, 199] },
  { name: 's406.小如雪', flowers: [70, 71, 72, 73, 200, 201, 202] },
  { name: 's2480.青青子矜', flowers: [74, 75, 76, 77, 203, 204] }
]

// ---- 生成花朵列表 ----
function generateFlowers() {
  var now = Date.now()
  var sevenDays = 7 * 24 * 60 * 60 * 1000
  return flowerData.map(function (f) {
    var ext = (f.no >= 463 && f.no <= 466) ? '.png' : '.webp'
    var createdTime = f.createdTime || '2026-02-23 20:35'
    var isNew = (now - new Date(createdTime).getTime()) < sevenDays
    return {
      no: f.no,
      id: 'f' + f.no,
      name: f.name,
      image: '/images/flowers/f' + f.no + ext,
      score: f.score,
      createdTime: createdTime,
      isNew: isNew
    }
  })
}

// ---- 生成成员列表（flowers 从 no[] 转为 id[]）----
function generateMembers() {
  return memberData.map(function (m, i) {
    return {
      id: 'm' + (i + 1),
      name: m.name,
      role: m.role || '成员',
      active: m.active !== false,
      flowers: m.flowers.map(function (no) { return 'f' + no })
    }
  })
}

const defaultFlowers = generateFlowers()
const defaultMembers = generateMembers()

// ---- ID 生成 ----
function genId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// ---- 初始化 ----
function initData() {
  if (!wx.getStorageSync(FLOWERS_KEY)) {
    wx.setStorageSync(FLOWERS_KEY, defaultFlowers)
  }
  if (!wx.getStorageSync(MEMBERS_KEY)) {
    wx.setStorageSync(MEMBERS_KEY, defaultMembers)
  }
  _flowersCache = null
  _membersCache = null
  _ownersMapCache = null
}

function resetData() {
  wx.setStorageSync(FLOWERS_KEY, defaultFlowers)
  wx.setStorageSync(MEMBERS_KEY, defaultMembers)
  _flowersCache = null
  _membersCache = null
  _ownersMapCache = null
}

// ---- 花朵 CRUD（带缓存）----

function getFlowers() {
  if (!_flowersCache) {
    _flowersCache = wx.getStorageSync(FLOWERS_KEY) || []
  }
  return _flowersCache
}

function getFlowerById(id) {
  return getFlowers().find(f => f.id === id)
}

function addFlower(name, image, score) {
  const flowers = getFlowers()
  const no = flowers.length > 0 ? Math.max.apply(null, flowers.map(function (f) { return f.no })) + 1 : 1
  const flower = { no: no, id: 'f' + no, name, image: image || '', score: score || 0 }
  flowers.push(flower)
  _flowersCache = flowers
  _ownersMapCache = null
  wx.setStorageSync(FLOWERS_KEY, flowers)
  return flower
}

function updateFlower(id, name, image) {
  const flowers = getFlowers()
  const idx = flowers.findIndex(f => f.id === id)
  if (idx !== -1) {
    flowers[idx] = { ...flowers[idx], name, image }
    _flowersCache = flowers
    wx.setStorageSync(FLOWERS_KEY, flowers)
  }
}

function deleteFlower(id) {
  let flowers = getFlowers()
  flowers = flowers.filter(f => f.id !== id)
  _flowersCache = flowers
  _ownersMapCache = null
  wx.setStorageSync(FLOWERS_KEY, flowers)
  const members = getMembers()
  members.forEach(m => {
    m.flowers = m.flowers.filter(fid => fid !== id)
  })
  _membersCache = members
  wx.setStorageSync(MEMBERS_KEY, members)
}

// ---- 成员 CRUD（带缓存）----

function getMembers() {
  if (!_membersCache) {
    _membersCache = wx.getStorageSync(MEMBERS_KEY) || []
  }
  return _membersCache
}

function getMemberById(id) {
  return getMembers().find(m => m.id === id)
}

function addMember(name) {
  const members = getMembers()
  const member = { id: genId('m'), name, role: '成员', active: true, flowers: [] }
  members.push(member)
  _membersCache = members
  wx.setStorageSync(MEMBERS_KEY, members)
  return member
}

function updateMember(id, name) {
  const members = getMembers()
  const idx = members.findIndex(m => m.id === id)
  if (idx !== -1) {
    members[idx] = { ...members[idx], name }
    _membersCache = members
    wx.setStorageSync(MEMBERS_KEY, members)
  }
}

function deleteMember(id) {
  let members = getMembers()
  members = members.filter(m => m.id !== id)
  _membersCache = members
  _ownersMapCache = null
  wx.setStorageSync(MEMBERS_KEY, members)
}

// ---- 关联操作 ----

function addMemberToFlower(flowerId, memberId) {
  const members = getMembers()
  const member = members.find(m => m.id === memberId)
  if (member && !member.flowers.includes(flowerId)) {
    member.flowers.push(flowerId)
    _membersCache = members
    _ownersMapCache = null
    wx.setStorageSync(MEMBERS_KEY, members)
  }
}

function removeMemberFromFlower(flowerId, memberId) {
  const members = getMembers()
  const member = members.find(m => m.id === memberId)
  if (member) {
    member.flowers = member.flowers.filter(fid => fid !== flowerId)
    _membersCache = members
    _ownersMapCache = null
    wx.setStorageSync(MEMBERS_KEY, members)
  }
}

function addFlowerToMember(memberId, flowerId) {
  addMemberToFlower(flowerId, memberId)
}

function removeFlowerFromMember(memberId, flowerId) {
  removeMemberFromFlower(flowerId, memberId)
}

// ---- 高性能查询：花→拥有者映射 ----

function buildOwnersMap() {
  if (_ownersMapCache) return _ownersMapCache
  const map = {}
  const members = getMembers()
  for (let i = 0; i < members.length; i++) {
    const m = members[i]
    for (let j = 0; j < m.flowers.length; j++) {
      const fid = m.flowers[j]
      if (!map[fid]) map[fid] = []
      map[fid].push(m)
    }
  }
  _ownersMapCache = map
  return map
}

// 获取拥有某朵花的所有成员（O(1) 查询）
function getFlowerOwners(flowerId) {
  const map = buildOwnersMap()
  return map[flowerId] || []
}

// 批量获取所有花的拥有者（首页专用，一次遍历）
function getAllFlowersWithOwners() {
  const map = buildOwnersMap()
  return getFlowers().map(f => {
    const owners = map[f.id] || []
    return {
      ...f,
      ownerCount: owners.length,
      ownerNames: owners.map(m => m.name).slice(0, 10)
    }
  })
}

// 花类关键词（按长度降序，优先匹配更长的后缀）
const FLOWER_TYPE_KEYWORDS = [
  '蝶舞玫瑰', '牡丹菊', '帝王花', '火焰花',
  '月季', '芙蓉', '玫瑰', '牡丹', '腊梅', '风信子', '铃兰'
]

function getFlowerType(name) {
  for (var i = 0; i < FLOWER_TYPE_KEYWORDS.length; i++) {
    if (name.indexOf(FLOWER_TYPE_KEYWORDS[i]) !== -1) return FLOWER_TYPE_KEYWORDS[i]
  }
  return name
}

module.exports = {
  initData,
  resetData,
  getFlowers,
  getFlowerById,
  addFlower,
  updateFlower,
  deleteFlower,
  getMembers,
  getMemberById,
  addMember,
  updateMember,
  deleteMember,
  addMemberToFlower,
  removeMemberFromFlower,
  addFlowerToMember,
  removeFlowerFromMember,
  getFlowerOwners,
  getAllFlowersWithOwners,
  buildOwnersMap,
  genId,
  getFlowerType
}
