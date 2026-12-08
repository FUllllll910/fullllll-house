/**
 * 个人资料与站点配置中心
 * ─────────────────────────────────────────────
 * 已填入付晨露的真实信息（来源：付晨露-27届-产品.pdf）。
 */

export const profile = {
  name: '付晨露',
  houseName: "FUllllll's House",
  role: '喜欢探索，也喜欢创造',
  tagline: '一座装着日常、爱好与小小创造的海岛。欢迎随处走走，慢慢认识我。',
  location: '武汉大学 · 硕士在读',
  email: '2434895003@qq.com',
  phone: '+86 18186673059',

  /** 个人简介（About 面板） */
  bio: [
    '你好，我是付晨露。武汉大学地图学与地理信息系统专业硕士在读（GPA 3.65/4.0，专业前 10%），本科就读于武大遥感科学与技术（GPA 3.70/4.0，专业前 20%）。',
    '2026 年 7—10 月，我在月之暗面（Moonshot AI）做模型产品实习：一边用 Unreal Engine 验证 AI Coding Agent 构建游戏 Demo 的能力，一边开发大模型前端生成能力的自动化评测与 Judge Skill，关注模型在真实产品场景中的能力边界。',
    '课余我独立完成了 MemoryGarden——一个把票根、车票、照片等纪念物沉淀为结构化记忆卡片的微信小程序。这座黄昏小岛是我的数字居所，欢迎上岛坐坐。',
  ],

  /** 社交与外部链接（仅保留直达联系方式） */
  socials: [
    { id: 'email', label: '邮箱', url: 'mailto:2434895003@qq.com', handle: '2434895003@qq.com' },
    { id: 'phone', label: '电话', url: 'tel:+8618186673059', handle: '+86 18186673059' },
  ],

  /** 荣誉奖项（About 面板） */
  achievements: ['美国大学生数学建模竞赛 M 奖', '武汉大学 优秀学生奖学金 / 优秀学生', '优秀共青团员 · 社会活动积极分子'],

  /** 校园经历（About 面板，来源：简历教育背景段） */
  campus: ['遥感信息工程学院 院团委宣传部干事', '武汉大学 TNR 小分队成员', '校运动会裁判员'],

  /** 技能分组（Skills 面板 + 场景图腾） */
  skills: [
    { group: 'AI 工具 / AI TOOLS', items: ['Gemini', 'Claude Code', 'Codex', 'Cursor', 'Kimi Code', 'DeepSeek'] },
    { group: '产品与评测 / PRODUCT & EVAL', items: ['需求整理', '案例设计', 'Demo 开发', '自动化评测'] },
    { group: '数据与原型 / DATA & DESIGN', items: ['Python', 'Excel', 'Figma', 'Figma Make', 'Photoshop'] },
    { group: '语言与证书 / LANGUAGE', items: ['CET-4 / CET-6', '普通话一级乙等', 'JLPT N3'] },
  ],
} as const

/**
 * EmailJS 配置（联系表单）
 * 在 .env 中配置以下三个变量即可启用真实邮件发送：
 *   VITE_EMAILJS_SERVICE_ID / VITE_EMAILJS_TEMPLATE_ID / VITE_EMAILJS_PUBLIC_KEY
 * 未配置时自动降级为 mailto: 唤起本地邮件客户端。
 */
export const emailjsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined,
}

export const isEmailjsReady = Boolean(
  emailjsConfig.serviceId && emailjsConfig.templateId && emailjsConfig.publicKey,
)
