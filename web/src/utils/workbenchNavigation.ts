const tabs = [
  { label: '工作台', path: '/dramas', width: '66px' },
  { label: '商品录入', path: '/dramas/create', width: '80px' },
  { label: '合规分析', path: '/compliance', width: '80px' },
  { label: '脚本/分镜', path: '/workspace/script', width: '92px' },
  { label: '内容创作', path: '/workspace/content', width: '80px' },
  { label: '视频剪辑', path: '/workspace/timeline', width: '80px' },
  { label: '发布中心', path: '/publish', width: '80px' },
  { label: '数据分析', path: '/analytics', width: '80px' }
] as const

type WorkbenchPath = (typeof tabs)[number]['path']

export const vScrollActiveTab = {
  mounted(nav: HTMLElement) {
    const active = nav.querySelector('[aria-current="page"]')
    if (active && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft += active.getBoundingClientRect().right - nav.getBoundingClientRect().right
    }
  }
}

export function getWorkbenchNav(active: WorkbenchPath, paths: Partial<Record<WorkbenchPath, string>> = {}) {
  return tabs.map(tab => ({
    ...tab,
    path: paths[tab.path] ?? tab.path,
    active: tab.path === active
  }))
}
