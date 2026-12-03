<script lang="ts">
export interface PublishVideo {
  title: string
  url: string
  preview: string
}
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { dramaAPI } from '@/api/drama'
import type { Drama } from '@/types/drama'

const props = defineProps<{ initialMode: 'project' | 'link' }>()
const emit = defineEmits<{ choose: [video: PublishVideo]; close: [] }>()
const mode = ref(props.initialMode)
const link = ref('')
const linkError = ref('')
const projects = ref<Drama[]>([])
const page = ref(1)
const pageCount = ref(1)
const loading = ref(false)
const libraryError = ref('')
let projectsRequest = 0
const videos = computed(() => projects.value.flatMap(project =>
  (project.episodes || []).filter(episode => episode.video_url).map(episode => ({
    id: episode.id,
    title: project.title,
    label: episode.title || `第 ${episode.episode_number} 集`,
    url: episode.video_url!
  }))
))

async function loadProjects() {
  const id = ++projectsRequest
  loading.value = true
  libraryError.value = ''
  try {
    const result = await dramaAPI.list({ page: page.value, page_size: 12 })
    if (id !== projectsRequest) return
    projects.value = result.items
    pageCount.value = Math.max(1, result.pagination.total_pages)
  } catch {
    if (id === projectsRequest) libraryError.value = '成片列表加载失败'
  } finally {
    if (id === projectsRequest) loading.value = false
  }
}

function chooseVideo(raw: string, title: string) {
  try {
    const value = raw.trim()
    const url = value.startsWith('/static/') ? new URL(value, location.origin) : new URL(value)
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error()
    const local = [location.hostname, 'localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    const preview = local && url.pathname.startsWith('/static/') ? url.pathname + url.search : url.href
    emit('choose', { url: value, preview, title })
  } catch {
    linkError.value = '请输入完整的 HTTP 或 HTTPS 视频链接'
  }
}

watch([mode, page], () => {
  linkError.value = ''
  if (mode.value === 'project') void loadProjects()
}, { immediate: true })
</script>

<template>
  <el-dialog :model-value="true" title="选择成片" width="min(540px, calc(100% - 32px))" align-center @close="emit('close')">
    <el-radio-group v-model="mode" aria-label="成片来源" class="source-tabs">
      <el-radio-button label="project">项目成片</el-radio-button>
      <el-radio-button label="link">视频链接</el-radio-button>
    </el-radio-group>
    <template v-if="mode === 'project'">
      <p v-if="loading" role="status">正在读取项目成片…</p>
      <p v-else-if="libraryError" role="alert">{{ libraryError }} <el-button link type="primary" @click="loadProjects">重试</el-button></p>
      <div v-else-if="videos.length" class="video-options">
        <button v-for="video in videos" :key="video.id" type="button" @click="chooseVideo(video.url, video.title)">
          <strong>{{ video.title }}</strong><span>{{ video.label }}</span>
        </button>
      </div>
      <p v-else>{{ pageCount > 1 ? '本页项目暂无成片' : '项目中暂无已导出的成片' }}，也可以使用视频链接。</p>
      <el-pagination v-if="pageCount > 1" v-model:current-page="page" :page-count="pageCount" :disabled="loading" layout="prev, pager, next" small />
    </template>
    <form v-else @submit.prevent="chooseVideo(link, '')">
      <label for="publish-video-url">视频文件链接</label>
      <el-input id="publish-video-url" v-model="link" type="url" placeholder="https://example.com/video.mp4" @input="linkError = ''" />
      <el-button type="primary" native-type="submit" :disabled="!link.trim()">使用此视频</el-button>
    </form>
    <p v-if="linkError" role="alert">{{ linkError }}</p>
  </el-dialog>
</template>

<style scoped>
.source-tabs { margin-bottom: 16px; }
p {
  margin: 8px 0 16px;
  color: #45556c;
}
.video-options {
  display: grid;
  gap: 8px;
  margin-bottom: 16px;
}
.video-options button {
  display: grid;
  gap: 4px;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
  color: #0a2463;
  text-align: left;
  cursor: pointer;
}
.video-options span { color: #62748e; }
form {
  display: grid;
  justify-items: start;
  gap: 12px;
}
form label {
  color: #314158;
  font-weight: 600;
}
</style>
