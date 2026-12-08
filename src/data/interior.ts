/**
 * 屋内导览内容（付晨露 · AI Builder 版本）
 * ─────────────────────────────────────────────
 * 沿用原版 KameHousePortfolio 的屋内巡游隐喻，但内容换成真实信息：
 * 厨房马克杯 = 日常 AI 工具，盥洗区小摆设，装裱证书 = 美赛 M 奖，
 * 墙面照片 = 武大本科毕业 / 硕士入学，床头专辑墙 = 喜欢的音乐，
 * 床边书架 = 本科/硕士主修课程，电视雪花屏 = 联系方式与材料链接。
 */

import { profile } from './profile'

/** 杯柜中的技能马克杯：日常工具与创作 */
export const mugs = [
  { id: 'claude', label: 'CLAUDE CODE', color: '#b0533a', badge: 'CC', badgeColor: '#f3e6cb' },
  { id: 'gemini', label: 'GEMINI', color: '#2e5f66', badge: 'G', badgeColor: '#f3e6cb' },
  { id: 'cursor', label: 'CURSOR', color: '#20232a', badge: 'Cu', badgeColor: '#7ee8a2' },
  { id: 'python', label: 'PYTHON', color: '#6f8fa8', badge: 'Py', badgeColor: '#fff0c8' },
  { id: 'excel', label: 'EXCEL', color: '#779c87', badge: 'X', badgeColor: '#f2eadb' },
  { id: 'figma', label: 'FIGMA', color: '#a482a3', badge: 'F', badgeColor: '#fff0de' },
  { id: 'photoshop', label: 'PHOTOSHOP', color: '#65869b', badge: 'Ps', badgeColor: '#d8edfa' },
]

/** 盥洗区架子上的小摆设：每件都贴着简历里的技能标签 */
export const vanityDecor = [
  { id: 'plant', label: 'PYTHON', sub: '数据分析' },
  { id: 'candle', label: 'EXCEL', sub: '数据处理' },
  { id: 'towel', label: 'FIGMA', sub: '产品设计' },
  { id: 'cup', label: 'PHOTOSHOP', sub: '视觉设计' },
]

/** 墙上的装裱证书：美国大学生数学建模竞赛 M 奖 */
export const certificate = {
  title: 'MCM / ICM',
  lines: ['美国大学生数学建模竞赛', 'MERITORIOUS WINNER'],
}

/** 一楼墙面的真实照片相框：教育经历 */
export const eduPhotos = [
  {
    id: 'bachelor',
    src: './photos/grad-bachelor.jpg',
    title: '武汉大学 · 本科毕业',
    detail: '遥感科学与技术 · 2020–2024',
  },
  {
    id: 'master',
    src: './photos/grad-master.jpg',
    title: '武汉大学 · 硕士入学',
    detail: '地图学与地理信息系统 · 2024–至今',
  },
]

/** 二楼床头墙上的专辑封面（从左到右） */
export const albums = [
  { id: 'xjl', src: './photos/album-xjl.jpg', title: '徐佳莹 · 寻人启事' },
  { id: 'syz', src: './photos/album-syz.jpg', title: '孙燕姿 · 风筝' },
  { id: 'wyt', src: './photos/album-wyt.jpg', title: '五月天 · 人生海海' },
  { id: 'dt', src: './photos/album-dt.jpg', title: '陶喆 · 黑色柳丁' },
]

/** 二楼书架上的主修课程（书脊只标课程名，来源：个人简历） */
export const courseBooks = {
  master: { label: '硕士 · 地图学与地理信息系统（GPA 3.65 · 前 10%）', titles: ['计算机视觉', '图像处理与分析', '数据库原理与应用'] },
  bachelor: { label: '本科 · 遥感科学与技术（GPA 3.70 · 前 20%）', titles: ['时空数据库', 'Matlab编程', '数据结构', '摄影测量学'] },
}

/** 二楼绘画作品墙（11 幅个人插画，点击可查看大图） */
export const artworks = [
  { id: 'art-01', src: './photos/art/01.jpg', big: './photos/art/01-big.jpg', title: '窗边的天使' },
  { id: 'art-02', src: './photos/art/02.jpg', big: './photos/art/02-big.jpg', title: '回眸' },
  { id: 'art-03', src: './photos/art/03.jpg', big: './photos/art/03-big.jpg', title: '镜中' },
  { id: 'art-04', src: './photos/art/04.jpg', big: './photos/art/04-big.jpg', title: '夜色' },
  { id: 'art-05', src: './photos/art/05.jpg', big: './photos/art/05-big.jpg', title: '蓝发少女' },
  { id: 'art-06', src: './photos/art/06.jpg', big: './photos/art/06-big.jpg', title: '对视' },
  { id: 'art-07', src: './photos/art/07.jpg', big: './photos/art/07-big.jpg', title: '奥菲莉亚' },
  { id: 'art-08', src: './photos/art/08.jpg', big: './photos/art/08-big.jpg', title: '蓝' },
  { id: 'art-09', src: './photos/art/09.jpg', big: './photos/art/09-big.jpg', title: '手中的照片' },
  { id: 'art-10', src: './photos/art/10.jpg', big: './photos/art/10-big.jpg', title: '沙发上的午后' },
  { id: 'art-11', src: './photos/art/11.jpg', big: './photos/art/11-big.jpg', title: '花园' },
]

/** 二楼网球照片墙：Iga Świątek */
export const tennisPhotos = [
  { id: 'iga-01', src: './photos/tennis/01.jpg', big: './photos/tennis/01-big.jpg', title: 'IGA ŚWIĄTEK · 出场' },
  { id: 'iga-02', src: './photos/tennis/02.jpg', big: './photos/tennis/02-big.jpg', title: 'IGA ŚWIĄTEK · 赛场瞬间' },
  { id: 'iga-03', src: './photos/tennis/03.jpg', big: './photos/tennis/03-big.jpg', title: 'IGA ŚWIĄTEK · 捧杯时刻' },
  { id: 'iga-04', src: './photos/tennis/04.jpg', big: './photos/tennis/04-big.jpg', title: 'IGA ŚWIĄTEK · 亲吻苏珊·朗格伦杯' },
]

/** 电视雪花屏上出现的链接按钮（只保留直达联系方式与材料） */
export const tvLinks = [
  { id: 'email', label: '邮箱', url: `mailto:${profile.email}` },
  { id: 'phone', label: '电话', url: 'tel:+8618186673059' },
  { id: 'cv', label: '个人简历', url: './fuchenlu-resume.pdf' },
  { id: 'portfolio', label: '个人作品集', url: './fuchenlu-portfolio.pdf' },
]
