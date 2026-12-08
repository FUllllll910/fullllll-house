export const ALBUM_TITLE="猫咪救助日志"
export interface AlbumPhoto {id:string;title:string;src:string;big?:string;caption?:string}
/** User-supplied photographs, in archive order. */
export const gardenPhotos:AlbumPhoto[]=[
  {
    "id": "cat-01",
    "title": "猫咪救助日志 · 01",
    "src": "./photos/cat-rescue/01.webp",
    "big": "./photos/cat-rescue/01-big.webp"
  },
  {
    "id": "cat-02",
    "title": "猫咪救助日志 · 02",
    "src": "./photos/cat-rescue/02.webp",
    "big": "./photos/cat-rescue/02-big.webp"
  },
  {
    "id": "cat-03",
    "title": "猫咪救助日志 · 03",
    "src": "./photos/cat-rescue/03.webp",
    "big": "./photos/cat-rescue/03-big.webp"
  },
  {
    "id": "cat-04",
    "title": "猫咪救助日志 · 04",
    "src": "./photos/cat-rescue/04.webp",
    "big": "./photos/cat-rescue/04-big.webp"
  },
  {
    "id": "cat-05",
    "title": "猫咪救助日志 · 05",
    "src": "./photos/cat-rescue/05.webp",
    "big": "./photos/cat-rescue/05-big.webp"
  },
  {
    "id": "cat-06",
    "title": "猫咪救助日志 · 06",
    "src": "./photos/cat-rescue/06.webp",
    "big": "./photos/cat-rescue/06-big.webp"
  },
  {
    "id": "cat-07",
    "title": "猫咪救助日志 · 07",
    "src": "./photos/cat-rescue/07.webp",
    "big": "./photos/cat-rescue/07-big.webp"
  },
  {
    "id": "cat-08",
    "title": "猫咪救助日志 · 08",
    "src": "./photos/cat-rescue/08.webp",
    "big": "./photos/cat-rescue/08-big.webp"
  },
  {
    "id": "cat-09",
    "title": "猫咪救助日志 · 09",
    "src": "./photos/cat-rescue/09.webp",
    "big": "./photos/cat-rescue/09-big.webp"
  },
  {
    "id": "cat-10",
    "title": "猫咪救助日志 · 10",
    "src": "./photos/cat-rescue/10.webp",
    "big": "./photos/cat-rescue/10-big.webp"
  },
  {
    "id": "cat-11",
    "title": "猫咪救助日志 · 11",
    "src": "./photos/cat-rescue/11.webp",
    "big": "./photos/cat-rescue/11-big.webp"
  },
  {
    "id": "cat-12",
    "title": "猫咪救助日志 · 12",
    "src": "./photos/cat-rescue/12.webp",
    "big": "./photos/cat-rescue/12-big.webp"
  },
  {
    "id": "cat-13",
    "title": "猫咪救助日志 · 13",
    "src": "./photos/cat-rescue/13.webp",
    "big": "./photos/cat-rescue/13-big.webp"
  },
  {
    "id": "cat-14",
    "title": "猫咪救助日志 · 14",
    "src": "./photos/cat-rescue/14.webp",
    "big": "./photos/cat-rescue/14-big.webp"
  },
  {
    "id": "cat-15",
    "title": "猫咪救助日志 · 15",
    "src": "./photos/cat-rescue/15.webp",
    "big": "./photos/cat-rescue/15-big.webp"
  },
  {
    "id": "cat-16",
    "title": "猫咪救助日志 · 16",
    "src": "./photos/cat-rescue/16.webp",
    "big": "./photos/cat-rescue/16-big.webp"
  }
]
export interface PersonalCertificate {id:string;title:string;category:string;image?:string}
/** Titles supplied by the owner; no dates, certificate numbers or seals invented. */
export const personalCertificates:PersonalCertificate[]=[
 {id:'excellent-student',title:'武汉大学优秀学生',category:'学业荣誉'},
 {id:'youth-league',title:'武汉大学优秀共青团员',category:'校园荣誉'},
 {id:'social-activities',title:'武汉大学社会活动积极分子',category:'社会活动'},
 {id:'sports-referee',title:'武汉大学运动会裁判',category:'体育与校园经历'},
]
export const PLUSH_TOYS=[{id:'kuromi',node:'Kuromi',label:'库洛米',dx:0},{id:'melody',node:'My_Melody',label:'美乐蒂',dx:0},{id:'usagi',node:'Usagi',label:'乌萨奇',dx:0},{id:'kirby',node:'Kirby',label:'星之卡比',dx:.035}] as const
export type PlushId=typeof PLUSH_TOYS[number]['id']
