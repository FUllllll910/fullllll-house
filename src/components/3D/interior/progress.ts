/** 屋内导览的滚动进度（0-1），由 InteriorScroll 每帧写入，标签/电视读取 */
export const interiorProgress = { offset: 0 }

/** 屋内滚动覆盖层的 DOM 引用（InteriorScrollOverlay 挂载时写入） */
export const interiorScrollRef: { el: HTMLDivElement | null } = { el: null }

// 控制台调试 / 自动化测试用
if (typeof window !== 'undefined') {
  ;(window as unknown as { __ip: typeof interiorProgress }).__ip = interiorProgress
}

/** 屋内导览布局常量（世界坐标） */
export const L = {
  F1: 2.56, // 一层地板顶面
  C1: 5.7, // 一层天花板（接二层楼板）
  F2: 5.72, // 二层地板顶面
  C2: 7.9, // 二层天花板
  X: 3.3, // 一层内衬半宽
  ZF: 1.0, // 一层前墙内面
  ZB: -4.0, // 一层后墙内面
  X2: 2.9, // 二层内衬半宽
  ZF2: 0.6, // 二层前墙内面
  ZB2: -3.6, // 二层后墙内面
}
