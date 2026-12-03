<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { Clock, RefreshRight } from '@element-plus/icons-vue'
import { distributionAPI } from '@/api/distribution'
import type { DistributionJob } from '@/types/distribution'
import { getJobStatusText, getPlatformLabel, getResultStatusText } from '@/utils/distributionLabels'

const props = defineProps<{ revision: number }>()
const jobs = ref<DistributionJob[]>([])
const page = ref(1)
const total = ref(0)
const loading = ref(true)
const error = ref('')
const retrying = ref<number>()
const pageSize = 8
let loadId = 0
let timer: number | undefined

async function load(pageNumber = page.value) {
  const id = ++loadId
  window.clearTimeout(timer)
  loading.value = true
  error.value = ''
  try {
    const result = await distributionAPI.listJobs({ page: pageNumber, page_size: pageSize })
    if (id !== loadId) return
    jobs.value = result.jobs
    total.value = result.total
    page.value = pageNumber
    if (jobs.value.some(job => job.status === 'pending' || job.status === 'processing')) {
      timer = window.setTimeout(() => void load(), 6000)
    }
  } catch {
    if (id === loadId) error.value = '发布记录加载失败，请刷新重试。'
  } finally {
    if (id === loadId) loading.value = false
  }
}

async function retry(job: DistributionJob) {
  if (retrying.value) return
  retrying.value = job.id
  try {
    await distributionAPI.retryJob(job.id)
    await load()
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '重试失败，请稍后再试。'
  } finally {
    retrying.value = undefined
  }
}

watch(() => props.revision, () => void load(1), { immediate: true })
onBeforeUnmount(() => { ++loadId; window.clearTimeout(timer) })
</script>

<template>
  <section class="workbench-card publish-card" aria-labelledby="publish-records-title">
    <div class="publish-card__head">
      <h2 id="publish-records-title">发布记录</h2>
      <button type="button" class="text-action" :disabled="loading" @click="load()">
        <RefreshRight aria-hidden="true" />刷新
      </button>
    </div>
    <p v-if="error" class="notice" role="alert">{{ error }}</p>
    <div v-if="jobs.length" class="records">
      <details v-for="job in jobs" :key="job.id" class="record">
        <summary>
          <span class="record-copy"><strong>{{ job.title || '未命名发布' }}</strong>
            <small>{{ (job.selected_platforms || []).map(getPlatformLabel).join('、') }} · {{ new Date(job.created_at).toLocaleString('zh-CN') }}</small>
          </span>
          <span class="status" :data-status="job.status">{{ getJobStatusText(job.status) }}</span>
        </summary>
        <p v-if="job.error_msg" class="notice">{{ job.error_msg }}</p>
        <p v-for="result in job.results" :key="result.id" class="result">
          <strong>{{ getPlatformLabel(result.platform) }}</strong>
          <span>{{ getResultStatusText(result.status) }}</span>
          <span v-if="result.error_msg">{{ result.error_msg }}</span>
          <a v-if="result.published_url && /^https?:\/\//i.test(result.published_url)" :href="result.published_url" target="_blank" rel="noopener noreferrer">查看原帖</a>
        </p>
        <button v-if="job.status === 'failed' || job.status === 'partially_failed'" type="button" class="text-action" :disabled="!!retrying" @click="retry(job)">
          {{ retrying === job.id ? '正在重试…' : '重试失败渠道' }}
        </button>
      </details>
      <el-pagination v-if="total > pageSize" :current-page="page" :total="total" :page-size="pageSize" :disabled="loading" layout="prev, pager, next" @current-change="load" />
    </div>
    <div v-else-if="!error" class="empty-records" role="status">
      <Clock aria-hidden="true" />
      <div><strong>{{ loading ? '正在读取发布记录…' : '暂无发布记录' }}</strong>
        <p v-if="!loading">提交发布后，可在这里查看各渠道的进度和结果。</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.empty-records, .record {
  background: var(--wb-surface);
  border-radius: 12px;
  padding: 16px;
}
.empty-records {
  display: flex;
  align-items: center;
  gap: 14px;
}
.empty-records svg {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  color: var(--wb-text-soft);
}
.empty-records strong, .record-copy strong {
  font-size: 15px;
  font-weight: 600;
  color: var(--wb-navy);
}
.empty-records p, .record-copy small {
  color: var(--wb-text-soft);
  font-size: 14px;
  margin: 4px 0 0;
}
.records, .record-copy {
  display: grid;
  gap: 6px;
}
.records { gap: 10px; }
.record summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
}
.record summary::after {
  content: '⌄';
  color: var(--wb-text-soft);
}
.record[open] summary::after { transform: rotate(180deg); }
.record-copy {
  min-width: 0;
  flex: 1;
  overflow-wrap: anywhere;
}
.status {
  color: var(--wb-text);
  font-size: 14px;
}
.status[data-status="completed"] { color: #047857; }
.status[data-status="failed"], .status[data-status="partially_failed"], .notice { color: #b45309; }
.result {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 12px;
  margin: 12px 0;
  font-size: 14px;
  overflow-wrap: anywhere;
}
.result a { color: #0e7490; }
</style>
