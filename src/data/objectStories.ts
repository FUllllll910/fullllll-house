import { projects, internship } from './projects'
import { courseBooks, certificate } from './interior'
import { profile } from './profile'
export type ObjectStory = { id: string; label: string; title: string; kicker: string; paragraphs: readonly string[]; tags?: string[]; link?: {label: string; url: string} }
export const objectStories: ObjectStory[] = [
  {id:'internship',label:'小船上的实习手记',title:internship.company,kicker:'小船 · 一段出发的经历',paragraphs:[internship.role+' · '+internship.period,...internship.projects.map(p=>p.title+'：'+p.description)]},
  {id:'skills',label:'篝火旁的工具箱',title:'把想法做出来的工具',kicker:'篝火 · 工具与技能',paragraphs:profile.skills.map(s=>s.group+'：'+s.items.join(' · '))},
  ...projects.map(p => ({id:p.id, label:p.title, title:p.title, kicker:'花园公告板上的作品手记', paragraphs:[p.subtitle,p.description], tags:p.stack, link:p.link})),
  {id:'about',label:'花园手记',title:'在这里，认识付晨露',kicker:'小屋旁的阅读角',paragraphs:profile.bio,link:{label:'查看个人简历',url:'./fuchenlu-resume.pdf'}},
  {id:'tools',label:'杯柜里的技能马克杯',title:'工具与创作收藏',kicker:'杯柜 · 工具与创作',paragraphs:['杯柜里陈列着 Claude Code、Gemini、Cursor，以及 Python、Excel、Figma 和 Photoshop 的技能杯。它们是这座小屋里的工作伙伴。','我的个人项目与产品原型中也使用了 Figma Make、Codex 等工具。可以从花园公告板上的作品手记，继续了解 MemoryGarden、周末城市探索指南和 MyPets。'],tags:['Claude Code','Gemini','Cursor','Python','Excel','Figma','Photoshop'],link:{label:'查看作品集 PDF',url:'./fuchenlu-portfolio.pdf'}},
  {id:'courses',label:'床边的课程书架',title:'我的学习书架',kicker:'二层 · 从学习到实践',paragraphs:[courseBooks.bachelor.label,courseBooks.bachelor.titles.join(' · '),courseBooks.master.label,courseBooks.master.titles.join(' · ')],tags:['遥感科学与技术','地图学与地理信息系统']},
  {id:'certificate',label:'后墙的获奖证书',title:certificate.title,kicker:'一层 · 一段学习的纪念',paragraphs:certificate.lines,link:{label:'查看简历中的完整经历',url:'./fuchenlu-resume.pdf'}},
]
