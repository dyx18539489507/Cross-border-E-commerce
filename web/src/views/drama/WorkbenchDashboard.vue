<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { preloadRouteByPath } from '@/router'

import WorkbenchPage from '@/components/common/WorkbenchPage.vue'
import { workbenchAPI } from '@/api/workbench'
import type { WorkbenchSummary } from '@/types/workbench'
import overviewBagIcon from '../../assets/workbench/overview-bag.svg'
import overviewComplianceIcon from '../../assets/workbench/overview-compliance.svg'
import overviewMarketIcon from '../../assets/workbench/overview-market.svg'
import overviewTrendIcon from '../../assets/workbench/overview-trend.svg'
import overviewVideoIcon from '../../assets/workbench/overview-video.svg'
import quickBagIcon from '../../assets/workbench/quick-bag.svg'
import quickChartIcon from '../../assets/workbench/quick-chart.svg'
import quickComplianceIcon from '../../assets/workbench/quick-compliance.svg'
import quickVideoIcon from '../../assets/workbench/quick-video.svg'
import recentArrowIcon from '../../assets/workbench/recent-arrow.svg'
import taskDoneIcon from '../../assets/workbench/task-done.svg'
import taskPendingIcon from '../../assets/workbench/task-pending.svg'
import taskProgressIcon from '../../assets/workbench/task-progress.svg'
import trendNoteIcon from '../../assets/workbench/trend-note.svg'

type GradientCard = {
  label: string
  value: string
  trend: string
  icon: string
  gradient: string
}

type QuickAction = {
  label: string
  icon: string
  path?: string
  gradient: string
}

type TaskStatus = 'done' | 'progress' | 'pending'

type TaskItem = {
  title: string
  market: string
  status: string
  meta: string
  tone: TaskStatus
  path?: string
}

const router = useRouter()
const route = useRoute()

const formatTrend = (value = 0) => `+${Math.max(0, Math.round(value))}`

const buildOverviewCards = (summary?: WorkbenchSummary): GradientCard[] => [
  {
    label: '营销项目',
    value: String(summary?.overview.totalProjects ?? 0),
    trend: formatTrend(summary?.trends.totalProjects),
    icon: overviewBagIcon,
    gradient: 'linear-gradient(135deg, #2b7fff 0%, #00b8db 100%)'
  },
  {
    label: '生成图片',
    value: String(summary?.overview.imagesGenerated ?? 0),
    trend: formatTrend(summary?.trends.imagesGenerated),
    icon: overviewComplianceIcon,
    gradient: 'linear-gradient(135deg, #ad46ff 0%, #f6339a 100%)'
  },
  {
    label: '视频已生成',
    value: String(summary?.overview.videosGenerated ?? 0),
    trend: formatTrend(summary?.trends.videosGenerated),
    icon: overviewVideoIcon,
    gradient: 'linear-gradient(135deg, #ff6900 0%, #fb2c36 100%)'
  },
  {
    label: '处理中任务',
    value: String(summary?.overview.processingTasks ?? 0),
    trend: formatTrend(summary?.trends.processingTasks),
    icon: overviewMarketIcon,
    gradient: 'linear-gradient(135deg, #00c950 0%, #00bc7d 100%)'
  }
]

const overviewCards = ref<GradientCard[]>(buildOverviewCards())
const loading = ref(false)
const loadError = ref('')

const quickActions: QuickAction[] = [
  {
    label: '录入新商品',
    icon: quickBagIcon,
    path: '/dramas/create?source=manual',
    gradient: 'linear-gradient(135deg, #2b7fff 0%, #00b8db 100%)'
  },
  {
    label: '合规检测',
    icon: quickComplianceIcon,
    path: '/compliance',
    gradient: 'linear-gradient(135deg, #ad46ff 0%, #f6339a 100%)'
  },
  {
    label: '内容创作',
    icon: quickVideoIcon,
    path: '/workspace/content',
    gradient: 'linear-gradient(135deg, #ff6900 0%, #fb2c36 100%)'
  },
  {
    label: '发布中心',
    icon: overviewMarketIcon,
    path: '/publish',
    gradient: 'linear-gradient(135deg, #615fff 0%, #7c3aed 100%)'
  },
  {
    label: '数据分析',
    icon: quickChartIcon,
    path: '/analytics',
    gradient: 'linear-gradient(135deg, #00c950 0%, #00bc7d 100%)'
  }
]

const weeklyActivity = ref([
  { label: '周一', value: 0 },
  { label: '周二', value: 0 },
  { label: '周三', value: 0 },
  { label: '周四', value: 0 },
  { label: '周五', value: 0 },
  { label: '周六', value: 0 },
  { label: '周日', value: 0 }
])

const conversionTrend = ref([
  { label: '1月', value: 0 },
  { label: '2月', value: 0 },
  { label: '3月', value: 0 },
  { label: '4月', value: 0 }
])

const recentTasks = ref<TaskItem[]>([])

const hasAnyData = computed(() =>
  overviewCards.value.some((card) => Number(card.value) > 0) ||
  weeklyActivity.value.some((item) => item.value > 0) ||
  conversionTrend.value.some((item) => item.value > 0) ||
  recentTasks.value.length > 0
)

const barChart = computed(() => {
  const coordinates = [
    { x: 70.2857, width: 19, labelX: 91.4286 },
    { x: 123.1429, width: 19, labelX: 144.2857 },
    { x: 176, width: 19, labelX: 197.1429 },
    { x: 228.8571, width: 19, labelX: 250 },
    { x: 281.7143, width: 19, labelX: 302.8571 },
    { x: 334.5714, width: 19, labelX: 355.7143 },
    { x: 387.4286, width: 19, labelX: 408.5714 }
  ]
  const maxValue = Math.max(1, ...weeklyActivity.value.map((item) => item.value), 28)

  return weeklyActivity.value.map((item, index) => {
    const height = Math.max(4, Math.min(208, (item.value / maxValue) * 208))
    return {
      ...item,
      ...coordinates[index],
      y: 214 - height,
      height
    }
  })
})

const lineChartPoints = computed(() => {
  const xCoordinates = [65, 188.3333, 311.6667, 435]
  const maxValue = Math.max(1, ...conversionTrend.value.map((item) => item.value), 8)

  return conversionTrend.value.map((item, index) => {
    const y = 214 - Math.min(208, (item.value / maxValue) * 208)
    return {
      ...item,
      x: xCoordinates[index] || 65,
      y
    }
  })
})

const linePath = computed(() =>
  lineChartPoints.value.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
)

const conversionTrendNote = computed(() => {
  const points = conversionTrend.value
  const first = points[0]?.value || 0
  const last = points[points.length - 1]?.value || 0
  if (first <= 0 && last <= 0) {
    return '暂无足够数据计算转化率趋势'
  }
  if (first <= 0) {
    return `转化率提升 ${last.toFixed(1)} 个百分点`
  }
  const change = ((last - first) / first) * 100
  const verb = change >= 0 ? '提升' : '下降'
  return `转化率${verb} ${Math.abs(change).toFixed(0)}% 相比前期`
})

const taskIcons: Record<TaskStatus, string> = {
  done: taskDoneIcon,
  progress: taskProgressIcon,
  pending: taskPendingIcon
}

function navigateTo(path?: string) {
  if (!path || path === route.path) {
    return
  }

  preloadRouteByPath(path)
  router.push(path)
}

async function loadWorkbenchSummary() {
  loading.value = true
  loadError.value = ''
  try {
    const summary = await workbenchAPI.summary()
    overviewCards.value = buildOverviewCards(summary)
    weeklyActivity.value = summary.weeklyActivity?.length ? summary.weeklyActivity : weeklyActivity.value
    conversionTrend.value = summary.conversionTrend?.length ? summary.conversionTrend : conversionTrend.value
    recentTasks.value = (summary.recentTasks || []).map((task) => ({
      ...task,
      tone: task.tone === 'done' || task.tone === 'progress' ? task.tone : 'pending'
    }))
  } catch (error: any) {
    loadError.value = error?.message || '工作台数据加载失败，请稍后重试。'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadWorkbenchSummary()
})
</script>

<template>
  <WorkbenchPage active="/dramas" label="工作台">
      <section class="summary-actions" aria-label="刷新工作台数据">
        <button type="button" class="refresh-button" :disabled="loading" @click="loadWorkbenchSummary">
          {{ loading ? '刷新中...' : '刷新数据' }}
        </button>
      </section>

      <section v-if="loading || loadError || !hasAnyData" class="dashboard-state-card">
        <p v-if="loading">正在读取项目、生成任务和内容生产数据...</p>
        <template v-else-if="loadError">
          <strong>数据加载失败</strong>
          <p>{{ loadError }}</p>
          <button type="button" @click="loadWorkbenchSummary">重试</button>
        </template>
        <template v-else>
          <strong>还没有营销项目数据</strong>
          <p>录入第一个商品或运行丝路 Agent 后，项目、图片、视频和任务统计会自动更新。</p>
          <button type="button" @click="navigateTo('/dramas/create?source=manual')">录入商品</button>
        </template>
      </section>

      <section class="overview-grid" data-node-id="1:11">
        <article
          v-for="card in overviewCards"
          :key="card.label"
          class="workbench-card overview-card"
        >
          <div class="overview-card__top">
            <span class="overview-card__icon" :style="{ backgroundImage: card.gradient }">
              <img :src="card.icon" alt="" />
            </span>
            <span class="overview-card__trend">
              <img :src="overviewTrendIcon" alt="" />
              {{ card.trend }}
            </span>
          </div>

          <strong class="overview-card__value">{{ card.value }}</strong>
          <p class="overview-card__label">{{ card.label }}</p>
        </article>
      </section>

      <section class="quick-section" data-node-id="1:80">
        <h2>快捷操作</h2>

        <div class="quick-grid">
          <button
            v-for="action in quickActions"
            :key="action.label"
            type="button"
            class="workbench-card quick-card"
            @click="navigateTo(action.path)"
          >
            <span class="quick-card__icon" :style="{ backgroundImage: action.gradient }">
              <img :src="action.icon" alt="" />
            </span>
            <span class="quick-card__label">{{ action.label }}</span>
          </button>
        </div>
      </section>

      <section class="analytics-grid" data-node-id="1:116">
        <article class="workbench-card chart-card">
          <h2>本周活动统计</h2>

          <div class="chart-frame">
            <svg viewBox="0 0 440 250" class="chart-svg" role="img" aria-label="本周活动统计柱状图">
              <defs>
                <linearGradient id="bar-card-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#8b5cf6" />
                  <stop offset="100%" stop-color="#6d28d9" />
                </linearGradient>
              </defs>

              <g stroke="#dbe8ff" stroke-dasharray="3 3">
                <line x1="64" y1="6" x2="434" y2="6" />
                <line x1="64" y1="58" x2="434" y2="58" />
                <line x1="64" y1="110" x2="434" y2="110" />
                <line x1="64" y1="162" x2="434" y2="162" />
                <line x1="64" y1="214" x2="434" y2="214" />

                <line v-for="bar in barChart" :key="`${bar.label}-grid`" :x1="bar.labelX" y1="6" :x2="bar.labelX" y2="214" />
              </g>

              <g stroke="#90a1b9" stroke-width="1.5">
                <line x1="64" y1="6" x2="64" y2="214" />
                <line x1="64" y1="214" x2="434" y2="214" />
              </g>

              <g fill="#64748b" font-size="12" font-family="'IBM Plex Sans', 'Noto Sans SC', sans-serif">
                <text x="56" y="218" text-anchor="end">0</text>
                <text x="56" y="166" text-anchor="end">7</text>
                <text x="56" y="114" text-anchor="end">14</text>
                <text x="56" y="62" text-anchor="end">21</text>
                <text x="56" y="10" text-anchor="end">28</text>
              </g>

              <g>
                <rect
                  v-for="bar in barChart"
                  :key="bar.label"
                  :x="bar.x"
                  :y="bar.y"
                  :width="bar.width"
                  :height="bar.height"
                  rx="10"
                  fill="url(#bar-card-gradient)"
                />
              </g>

              <g fill="#64748b" font-size="12" font-family="'IBM Plex Sans', 'Noto Sans SC', sans-serif">
                <text
                  v-for="bar in barChart"
                  :key="`${bar.label}-label`"
                  :x="bar.labelX"
                  y="230"
                  text-anchor="middle"
                >
                  {{ bar.label }}
                </text>
              </g>
            </svg>
          </div>
        </article>

        <article class="workbench-card chart-card">
          <h2>转化率趋势</h2>

          <div class="chart-frame">
            <svg viewBox="0 0 440 250" class="chart-svg" role="img" aria-label="转化率趋势折线图">
              <g stroke="#dbe8ff" stroke-dasharray="3 3">
                <line x1="64" y1="6" x2="434" y2="6" />
                <line x1="64" y1="58" x2="434" y2="58" />
                <line x1="64" y1="110" x2="434" y2="110" />
                <line x1="64" y1="162" x2="434" y2="162" />
                <line x1="64" y1="214" x2="434" y2="214" />

                <line v-for="point in lineChartPoints" :key="`${point.label}-grid`" :x1="point.x" y1="6" :x2="point.x" y2="214" />
              </g>

              <g stroke="#90a1b9" stroke-width="1.5">
                <line x1="64" y1="6" x2="64" y2="214" />
                <line x1="64" y1="214" x2="434" y2="214" />
              </g>

              <g fill="#64748b" font-size="12" font-family="'IBM Plex Sans', 'Noto Sans SC', sans-serif">
                <text x="56" y="218" text-anchor="end">0</text>
                <text x="56" y="166" text-anchor="end">2</text>
                <text x="56" y="114" text-anchor="end">4</text>
                <text x="56" y="62" text-anchor="end">6</text>
                <text x="56" y="10" text-anchor="end">8</text>
              </g>

              <path :d="linePath" fill="none" stroke="#f97316" stroke-width="3" />

              <circle
                v-for="point in lineChartPoints"
                :key="point.label"
                :cx="point.x"
                :cy="point.y"
                r="7"
                fill="#f97316"
              />

              <g fill="#64748b" font-size="12" font-family="'IBM Plex Sans', 'Noto Sans SC', sans-serif">
                <text
                  v-for="point in lineChartPoints"
                  :key="`${point.label}-label`"
                  :x="point.x"
                  y="230"
                  text-anchor="middle"
                >
                  {{ point.label }}
                </text>
              </g>
            </svg>
          </div>

          <div class="trend-note">
            <img :src="trendNoteIcon" alt="" />
            <span>{{ conversionTrendNote }}</span>
          </div>
        </article>
      </section>

      <section class="workbench-card tasks-card" data-node-id="1:285">
        <div class="tasks-card__header">
          <h2>最近任务</h2>
          <button type="button" class="tasks-card__all">
            查看全部
            <img :src="recentArrowIcon" alt="" />
          </button>
        </div>

        <div class="tasks-list">
          <p v-if="recentTasks.length === 0" class="tasks-list__empty">暂无最近任务</p>
          <article v-for="task in recentTasks" :key="`${task.title}-${task.meta}`" class="task-row" @click="navigateTo(task.path)">
            <div class="task-row__info">
              <img class="task-row__status-icon" :src="taskIcons[task.tone]" alt="" />
              <div class="task-row__copy">
                <h3>{{ task.title }}</h3>
                <p>目标市场: {{ task.market }}</p>
              </div>
            </div>

            <div class="task-row__meta">
              <strong>{{ task.status }}</strong>
              <span>{{ task.meta }}</span>
            </div>
          </article>
        </div>
      </section>
  </WorkbenchPage>
</template>

<style scoped>
.summary-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.refresh-button,
.dashboard-state-card button {
  border: 0;
  border-radius: 12px;
  background: #0a2463;
  color: #ffffff;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  padding: 10px 16px;
  cursor: pointer;
}

.refresh-button:disabled {
  cursor: not-allowed;
  opacity: 0.58;
}

.dashboard-state-card {
  box-sizing: border-box;
  margin: -8px 0 24px;
  padding: 18px 20px;
  border: 1px solid rgba(6, 182, 212, 0.24);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.92);
  color: var(--wb-text);
  box-shadow: 0 12px 28px -24px rgba(15, 23, 42, 0.28);
}

.dashboard-state-card strong {
  display: block;
  margin-bottom: 6px;
  color: var(--wb-navy);
  font-size: 16px;
  line-height: 24px;
}

.dashboard-state-card p {
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 22px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.overview-card {
  height: 174px;
  border-radius: 16px;
  padding: 24px;
}

.overview-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.overview-card__icon,
.quick-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 16px;
}

.overview-card__icon img,
.quick-card__icon img {
  width: 24px;
  height: 24px;
}

.overview-card__trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--wb-green);
  font-size: 14px;
  line-height: 20px;
}

.overview-card__trend img {
  width: 16px;
  height: 16px;
}

.overview-card__value {
  display: block;
  margin-bottom: 4px;
  color: var(--wb-navy);
  font-size: 30px;
  line-height: 36px;
  font-weight: 700;
}

.overview-card__label {
  margin: 0;
  color: var(--wb-text);
  font-size: 14px;
  line-height: 20px;
}

.quick-section {
  margin-bottom: 32px;
}

.quick-section h2,
.chart-card h2,
.tasks-card h2 {
  margin: 0;
  color: var(--wb-navy);
  font-family: "Urbanist", "Noto Sans SC", "PingFang SC", sans-serif;
  font-size: 20px;
  line-height: 28px;
  font-weight: 600;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.quick-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  height: 138px;
  padding: 24px;
  border-radius: 16px;
  text-align: left;
  cursor: pointer;
}

.quick-card__label {
  color: var(--wb-navy);
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
}

.analytics-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px;
  margin-bottom: 32px;
}

.chart-card {
  display: flex;
  flex-direction: column;
  height: 420px;
  border-radius: 16px;
  padding: 25px 25px 25px;
}

.chart-card h2 {
  margin-bottom: 24px;
  font-size: 18px;
}

.chart-frame {
  width: 100%;
  height: 250px;
}

.chart-svg {
  display: block;
  width: 100%;
  height: 100%;
}

.trend-note {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 16px;
  margin-top: 16px;
  border-radius: 16px;
  background: linear-gradient(90deg, #fff7ed 0%, #fef2f2 100%);
  color: var(--wb-orange);
  font-size: 14px;
  line-height: 20px;
  font-weight: 700;
}

.trend-note img {
  width: 16px;
  height: 16px;
}

.tasks-card {
  min-height: 454px;
  border-radius: 16px;
  padding: 25px;
}

.tasks-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.tasks-card__all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  background: transparent;
  padding: 0;
  color: var(--wb-cyan);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  cursor: pointer;
}

.tasks-card__all img {
  width: 16px;
  height: 16px;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tasks-list__empty {
  margin: 0;
  padding: 24px 16px;
  border-radius: 16px;
  background: var(--wb-surface);
  color: var(--wb-text-soft);
  font-size: 14px;
  line-height: 22px;
  text-align: center;
}

.task-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 76px;
  padding: 16px;
  border-radius: 16px;
  background: var(--wb-surface);
  cursor: pointer;
}

.task-row__info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.task-row__status-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.task-row__copy h3 {
  margin: 0;
  color: var(--wb-navy);
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
}

.task-row__copy p,
.task-row__meta span {
  margin: 0;
  color: var(--wb-text-soft);
  font-size: 14px;
  line-height: 20px;
}

.task-row__meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-width: 52px;
}

.task-row__meta strong {
  color: var(--wb-text-strong);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
}

@media (max-width: 1160px) {
  .overview-grid,
  .quick-grid,
  .analytics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .overview-grid,
  .quick-grid,
  .analytics-grid {
    grid-template-columns: 1fr;
  }

  .task-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }

  .task-row__meta {
    align-items: flex-start;
  }
}

@media (max-width: 640px) {
  .chart-card,
  .tasks-card,
  .overview-card,
  .quick-card {
    padding-left: 18px;
    padding-right: 18px;
  }

  .chart-card {
    height: auto;
  }

  .chart-frame {
    overflow-x: auto;
  }

  .chart-svg {
    min-width: 440px;
  }
}
</style>
