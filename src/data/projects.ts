/**
 * 项目与实习经历数据（付晨露 · 真实经历，来源：个人简历）
 * - projects：花园公告板「项目」面板（个人独立项目）
 * - internship：码头小船「实习」面板（月之暗面实习经历）
 */

export interface Project {
  id: string
  title: string
  subtitle: string
  description: string
  stack: string[]
  year: string
  /** 主题色：用于卡片左侧色线与悬停光晕 */
  accent: string
  /** 外部链接（GitHub 仓库 / 在线体验地址） */
  link?: { label: string; url: string }
}

/** 个人独立项目（花园公告板 · 项目面板） */
export const projects: Project[] = [
  {
    id: 'memory-garden',
    title: 'MemoryGarden',
    subtitle: '微信小程序（审核中）· 个人记忆管理产品',
    description:
      '针对票根、照片等纪念物信息分散、整理困难的问题，独立完成需求分析、产品原型与核心功能开发，设计「采集—信息补全—标签归档—时间轴回顾」流程；使用 Gemini、Figma Make、Codex 完成原型与小程序开发，采用本地优先的数据处理思路，并规划 AI 图片识别、智能标签推荐等后续能力。记忆以花园地图可视化归档、时间藤蔓串联复访，支持 JSON 备份导出，已完成 H5、微信小程序 WebView、Android APK 多端验证。',
    stack: ['微信小程序', '本地优先', 'AI 能力规划', '花园地图可视化', 'Gemini / Figma Make / Codex'],
    year: '2026',
    accent: '#7ee8a2',
    link: { label: 'GitHub 仓库', url: 'https://github.com/FUllllll910/memory' },
  },
  {
    id: 'city-weekend',
    title: '周末城市探索指南',
    subtitle: 'Web 应用 · 大学生周末出行决策',
    description:
      '面向大学生「周末去哪玩、约不到人」的出行痛点，独立完成产品设计与开发：围绕智能活动推荐、组队找搭子、打卡足迹与攻略海报分享，规划「发现 → 组队 → 打卡 → 分享」的功能闭环，让周末出行从纠结变成立刻出发。',
    stack: ['Web 应用', '产品设计', '活动推荐', '组队社交'],
    year: '2026',
    accent: '#ffd166',
    link: { label: '在线体验', url: 'https://6scsvnhcrv24c.ok.kimi.link/' },
  },
  {
    id: 'my-pets',
    title: 'MyPets',
    subtitle: 'AI 桌面宠物 Agent · 独立项目',
    description:
      '面向桌面陪伴与个性化交互需求，独立设计并开发 AI 桌面宠物 Agent，围绕角色互动、情感对话与日程管理规划产品功能，使用 Claude Code 辅助原型与应用开发；已完成 DeepSeek 问答、Tavily 联网检索、专注计时、喝水/护眼轻提醒、行为统计与 JSON 导出，支持上传 webp 动作包自定义宠物。围绕多轮对话、角色一致性与上下文冲突设计测试 Case，记录异常问题并优化交互体验与 Agent 行为。',
    stack: ['Agent 产品设计', 'Claude Code', 'DeepSeek / Tavily', '自定义宠物动作包', '交互测试与迭代'],
    year: '2026',
    accent: '#ff9ed2',
    link: { label: 'GitHub 仓库', url: 'https://github.com/FUllllll910/MyPets' },
  },
]

/** 实习经历（码头小船 · 实习面板） */
export const internship = {
  company: '北京月之暗面科技有限公司（Moonshot AI）',
  role: '模型产品实习生',
  period: '2026.07 – 2026.10',
  projects: [
    {
      id: 'agent-game-demo',
      title: 'AI Coding Agent × Unreal Engine',
      subtitle: '游戏 Demo 构建与验证',
      description:
        '围绕 Agent 游戏开发能力验证，拆解角色、场景、任务、交互等功能模块，结合 AI Coding 工具与 Unreal Engine 构建、迭代可交互 Demo；在统一任务和调试约束下对比 Claude、Codex、Kimi Code，从功能完成度、交互体验与运行稳定性等维度测试，输出评测报告并跟踪问题迭代。',
      stack: ['Unreal Engine', 'Claude / Codex / Kimi Code', '需求拆解', '体验验收', '评测报告'],
      year: '2026',
      accent: '#2cc9ff',
    },
    {
      id: 'llm-frontend-eval',
      title: '大模型前端生成能力自动化评测',
      subtitle: 'Judge Skill 开发 · 与人工 GSB 判定一致率约 80%',
      description:
        '面向网页 App、游戏、SVG、3D 动效等场景设计评测任务与 Rubric，制定 GSB（Good / Same / Bad）对比标准及人工标注质检流程；构建基于 LLM + Rubric 的 Judge Skill，通过浏览器交互、截图取证与自动评分生成评测报告，并完成 Bad Case 分析及评测数据交付。',
      stack: ['LLM + Rubric', 'Judge Skill', 'GSB 对比标准', '浏览器交互与截图取证', 'Bad Case 分析'],
      year: '2026',
      accent: '#ffb347',
    },
  ] satisfies Project[],
}
