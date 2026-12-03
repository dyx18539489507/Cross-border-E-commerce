import type { RouteRecordRaw } from 'vue-router'
import { createRouter, createWebHistory } from 'vue-router'

type RouteLoader = () => Promise<unknown>
const views = {
  home: () => import('@/views/home/HomeLanding.vue'),
  product: () => import('@/views/home/ProductLanding.vue'),
  about: () => import('@/views/home/AboutLanding.vue'),
  dashboard: () => import('@/views/drama/WorkbenchDashboard.vue'),
  agent: () => import('@/views/agent/AgentTransitionPage.vue'),
  agentResult: () => import('@/views/agent/AgentResultPage.vue'),
  agentHistory: () => import('@/views/silk-agent/AgentHistory.vue'),
  projects: () => import('@/views/projects/ProjectList.vue'),
  projectCreate: () => import('@/views/projects/ProjectCreate.vue'),
  project: () => import('@/views/projects/ProjectWorkbench.vue'),
  projectCompliance: () => import('@/views/projects/ProjectCompliance.vue'),
  projectScript: () => import('@/views/projects/ProjectScript.vue'),
  projectAssets: () => import('@/views/projects/ProjectAssets.vue'),
  projectTasks: () => import('@/views/projects/ProjectTasks.vue'),
  projectEditor: () => import('@/views/editor/MarketingVideoEditor.vue'),
  compliance: () => import('@/views/compliance/ComplianceAnalysis.vue'),
  image: () => import('@/views/media-generation/ImageGeneration.vue'),
  video: () => import('@/views/media-generation/VideoGeneration.vue'),
  music: () => import('@/views/media-generation/MusicLibrary.vue'),
  digitalHuman: () => import('@/views/digital-human/DigitalHumanDashboard.vue'),
  digitalHumanCreate: () => import('@/views/digital-human/DigitalHumanCreate.vue'),
  analytics: () => import('@/views/analytics/AnalyticsDashboard.vue'),
  settings: () => import('@/views/settings/SystemSettings.vue'),
  aiSettings: () => import('@/views/settings/AIConfig.vue')
} satisfies Record<string, RouteLoader>

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/home/HomeLanding.vue')
  },
  {
    path: '/products',
    name: 'Product',
    component: () => import('../views/home/ProductLanding.vue')
  },
  {
    path: '/pricing',
    redirect: '/'
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/home/AboutLanding.vue')
  },
  {
    path: '/agent/transition',
    name: 'AgentTransition',
    component: () => import('../views/agent/AgentTransitionPage.vue')
  },
  {
    path: '/agent/result',
    name: 'AgentResult',
    component: () => import('../views/agent/AgentResultPage.vue')
  },
  {
    path: '/agent',
    name: 'AgentEntry',
    redirect: '/agent/transition'
  },
  {
    path: '/dramas',
    name: 'DramaList',
    component: () => import('../views/drama/WorkbenchDashboard.vue')
  },
  {
    path: '/dramas/create/market',
    redirect: '/dramas/create/details'
  },
  {
    path: '/dramas/create/:step(details|complete)?',
    name: 'DramaCreate',
    component: () => import('../views/drama/DramaCreate.vue')
  },
  {
    path: '/compliance',
    name: 'ComplianceAnalysis',
    component: () => import('../views/drama/ComplianceAnalysis.vue')
  },
  {
    path: '/publish',
    name: 'PublishCenter',
    component: () => import('../views/drama/PublishCenter.vue')
  },
  {
    path: '/analytics',
    name: 'DataAnalysis',
    component: () => import('../views/drama/DataAnalysis.vue')
  },
  {
    path: '/workspace/script',
    name: 'WorkspaceScript',
    component: () => import('../views/script/ScriptEdit.vue')
  },
  {
    path: '/workspace/content',
    name: 'WorkspaceContent',
    component: () => import('../views/generation/ImageGeneration.vue')
  },
  {
    path: '/workspace/timeline',
    name: 'WorkspaceTimeline',
    component: () => import('../views/editor/TimelineEditor.vue')
  },
  {
    path: '/dramas/:id/script',
    name: 'DramaScriptStage',
    component: () => import('../views/script/ScriptEdit.vue')
  },
  {
    path: '/dramas/:id',
    name: 'DramaManagement',
    component: () => import('../views/drama/DramaManagement.vue')
  },
  {
    path: '/dramas/:id/episode/:episodeNumber',
    name: 'EpisodeWorkflowNew',
    component: () => import('../views/drama/EpisodeWorkflow.vue')
  },
  {
    path: '/dramas/:id/characters',
    name: 'CharacterExtraction',
    component: () => import('../views/workflow/CharacterExtraction.vue')
  },
  {
    path: '/dramas/:id/images/characters',
    name: 'CharacterImages',
    component: () => import('../views/workflow/CharacterImages.vue')
  },
  {
    path: '/dramas/:id/settings',
    name: 'DramaSettings',
    component: () => import('../views/workflow/DramaSettings.vue')
  },
  {
    path: '/episodes/:id/edit',
    name: 'ScriptEdit',
    component: () => import('../views/script/ScriptEdit.vue')
  },
  {
    path: '/episodes/:id/storyboard',
    name: 'StoryboardEdit',
    component: () => import('../views/storyboard/StoryboardEdit.vue')
  },
  {
    path: '/episodes/:id/generate',
    name: 'Generation',
    component: () => import('../views/generation/ImageGeneration.vue')
  },
  {
    path: '/timeline/:id',
    name: 'TimelineEditor',
    component: () => import('../views/editor/TimelineEditor.vue')
  },
  {
    path: '/dramas/:dramaId/episode/:episodeNumber/professional',
    name: 'ProfessionalEditor',
    component: () => import('../views/drama/ProfessionalEditor.vue')
  },
  { path: '/dashboard', name: 'Dashboard', redirect: '/dramas' },
  { path: '/agent/history', name: 'AgentHistory', component: views.agentHistory },
  { path: '/projects', name: 'ProjectList', component: views.projects },
  { path: '/projects/create', name: 'ProjectCreate', component: views.projectCreate },
  { path: '/projects/:id', name: 'ProjectWorkbench', component: views.project },
  { path: '/projects/:id/compliance', name: 'ProjectCompliance', component: views.projectCompliance },
  { path: '/projects/:id/script', name: 'ProjectScript', component: views.projectScript },
  { path: '/projects/:id/assets', name: 'ProjectAssets', component: views.projectAssets },
  { path: '/projects/:id/editor', name: 'MarketingVideoEditor', component: views.projectEditor },
  { path: '/projects/:id/tasks', name: 'ProjectTasks', component: views.projectTasks },
  { path: '/media/image', name: 'ImageGeneration', component: views.image },
  { path: '/media/video', name: 'VideoGeneration', component: views.video },
  { path: '/media/music', name: 'MusicLibrary', component: views.music },
  { path: '/digital-human', name: 'DigitalHumanCenter', component: views.digitalHuman },
  { path: '/digital-human/create', name: 'DigitalHumanCreate', component: views.digitalHumanCreate },
  { path: '/settings', name: 'SystemSettings', component: views.settings },
  { path: '/settings/ai', name: 'AIConfig', component: views.aiSettings },
  { path: '/product-entry/market', component: () => import('@/views/drama/ProductEntryMarket.vue') },
  { path: '/product-entry/details', component: () => import('@/views/drama/ProductEntryDetails.vue') },
  { path: '/product-entry/complete', component: () => import('@/views/drama/ProductEntryComplete.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/dramas' }
]

export const preloadRouteByPath = (path?: string) => {
  if (!path) return
  const entry = Object.entries(views).find(([key]) => path.toLowerCase().includes(key.toLowerCase()))
  if (entry) void entry[1]().catch(() => undefined)
}
export const preloadWorkspaceRoutes = () => {
  ;[views.dashboard, views.agent, views.projects, views.compliance].forEach(loader => void loader().catch(() => undefined))
}

const router = createRouter({ history: createWebHistory(import.meta.env.BASE_URL), routes, scrollBehavior: () => ({ top: 0 }) })
export default router
