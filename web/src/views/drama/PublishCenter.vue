<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ChatDotRound, ChatLineRound, Picture, Setting, Promotion } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import WorkbenchPage from '@/components/common/WorkbenchPage.vue'
import DistributionSettingsPanel from '@/components/distribution/DistributionSettingsPanel.vue'
import PublishVideoPicker, { type PublishVideo } from '@/components/distribution/PublishVideoPicker.vue'
import PublishRecords from '@/components/distribution/PublishRecords.vue'
import videoIcon from '@/assets/workbench/overview-video.svg'
import { distributionAPI } from '@/api/distribution'
import type { DistributionPlatform, DistributionTargetsView } from '@/types/distribution'
import { getPlatformLabel } from '@/utils/distributionLabels'

const channels = [
  { key: 'pinterest', hint: '发布到画板', icon: Picture },
  { key: 'reddit', hint: '发布到社区', icon: ChatLineRound },
  { key: 'discord', hint: '发送到频道', icon: ChatDotRound }
] as const

const pickerMode = ref<'project' | 'link'>()
const video = ref<PublishVideo>()
const videoError = ref(false)
const title = ref('')
const body = ref('')
const targets = ref<DistributionTargetsView>({ targets: [] })
const selected = ref<DistributionPlatform[]>([])
const boardId = ref('')
const subreddit = ref('')
const discordId = ref<number>()
const managing = ref(false)
const loadingTargets = ref(true)
const targetError = ref(false)
const submitting = ref(false)
const submitError = ref('')
const revision = ref(0)
let targetsRequest = 0

const activeTargets = computed(() => (targets.value.targets || []).filter(target => target.status === 'active'))
const boards = computed(() => activeTargets.value.filter(target => target.platform === 'pinterest'))
const discordTargets = computed(() => activeTargets.value.filter(target => target.platform === 'discord'))
const connected = (platform: DistributionPlatform) => platform === 'discord'
  ? discordTargets.value.length > 0
  : !!targets.value.uploadPostProfile?.connected_platforms?.includes(platform)

const canSubmit = computed(() => !!video.value && !!title.value.trim() && selected.value.length > 0
  && (!selected.value.includes('pinterest') || !!boardId.value)
  && (!selected.value.includes('reddit') || !!subreddit.value.trim())
  && (!selected.value.includes('discord') || !!discordId.value)
  && !targetError.value && !loadingTargets.value && !submitting.value)

async function loadTargets() {
  const id = ++targetsRequest
  loadingTargets.value = true
  targetError.value = false
  try {
    const latest = await distributionAPI.listTargets()
    if (id !== targetsRequest) return
    targets.value = latest
    selected.value = selected.value.filter(connected)
    if (!boards.value.some(target => target.identifier === boardId.value)) {
      boardId.value = (boards.value.find(target => target.is_default) || boards.value[0])?.identifier || ''
    }
    if (!discordTargets.value.some(target => target.id === discordId.value)) {
      discordId.value = (discordTargets.value.find(target => target.is_default) || discordTargets.value[0])?.id
    }
    if (!subreddit.value) subreddit.value = activeTargets.value.find(target => target.platform === 'reddit' && target.is_default)?.identifier || ''
  } catch {
    if (id === targetsRequest) targetError.value = true
  } finally {
    if (id === targetsRequest) loadingTargets.value = false
  }
}

function chooseVideo(chosen: PublishVideo) {
  if (!title.value.trim() || title.value === video.value?.title) title.value = chosen.title.slice(0, 120)
  video.value = chosen
  videoError.value = false
  pickerMode.value = undefined
  submitError.value = ''
}

async function publish() {
  if (!canSubmit.value || !video.value) return
  submitting.value = true
  submitError.value = ''
  try {
    await distributionAPI.createDistribution({
      contentType: 'video',
      mediaUrl: video.value.url,
      title: title.value.trim(),
      body: body.value.trim() || undefined,
      selectedPlatforms: [...selected.value],
      platformOptions: {
        pinterest: selected.value.includes('pinterest') ? { boardId: boardId.value } : undefined,
        reddit: selected.value.includes('reddit') ? { subreddit: subreddit.value.trim() } : undefined,
        discord: selected.value.includes('discord') ? { targetId: discordId.value } : undefined
      },
      publishMode: 'immediate'
    })
    selected.value = []
    revision.value++
    ElMessage.success('发布任务已提交')
  } catch (cause) {
    submitError.value = cause instanceof Error ? cause.message : '发布失败，请稍后再试。'
  } finally {
    submitting.value = false
  }
}

onMounted(loadTargets)
</script>

<template>
  <WorkbenchPage active="/publish" label="发布中心">
    <div class="publish-workspace">
      <form class="publish-columns" @submit.prevent="publish">
        <section class="workbench-card publish-card" aria-labelledby="publish-content-title">
          <div class="publish-card__head">
            <h2 id="publish-content-title">发布内容</h2>
            <button v-if="video" type="button" class="text-action" @click="pickerMode = 'project'">更换成片</button>
          </div>
          <div v-if="video" class="preview">
            <video :key="video.preview" :src="video.preview" controls playsinline preload="metadata" aria-label="成片预览" @error="videoError = true"></video>
            <p v-if="videoError" role="status">暂时无法预览，请检查视频链接。</p>
          </div>
          <div v-else class="choose-video">
            <span class="video-icon"><img :src="videoIcon" alt="" /></span>
            <strong>选择要发布的成片</strong>
            <div class="source-actions">
              <button type="button" class="source-button" @click="pickerMode = 'project'">从项目选择</button>
              <button type="button" class="text-action" @click="pickerMode = 'link'">使用视频链接</button>
            </div>
          </div>
          <label class="field" for="publish-title">发布标题</label>
          <input id="publish-title" v-model="title" placeholder="为这条视频起个标题" maxlength="120" required />
          <label class="field" for="publish-caption">发布文案<span>选填</span></label>
          <textarea id="publish-caption" v-model="body" rows="3" placeholder="介绍商品亮点，或加上话题标签" maxlength="2000"></textarea>
        </section>

        <section class="workbench-card publish-card channel-card" aria-labelledby="publish-channels-title">
          <div class="publish-card__head">
            <h2 id="publish-channels-title">发布渠道</h2>
            <button type="button" class="text-action" @click="managing = true"><Setting aria-hidden="true" />管理渠道</button>
          </div>
          <p v-if="targetError" class="error" role="alert">渠道状态加载失败。<button type="button" class="text-action" @click="loadTargets">重试</button></p>
          <div v-for="channel in channels" :key="channel.key" class="channel" :class="{ 'channel--selected': selected.includes(channel.key) }">
            <label class="channel-row">
              <span class="channel-icon" :class="channel.key"><component :is="channel.icon" aria-hidden="true" /></span>
              <span class="channel-copy"><strong>{{ getPlatformLabel(channel.key) }}</strong><small>{{ channel.hint }}</small></span>
              <span v-if="targetError || loadingTargets || !connected(channel.key)" class="connection-status">
                {{ targetError ? '状态未知' : loadingTargets ? '读取中' : '未连接' }}
              </span>
              <template v-else>
                <span class="connection-status connected">已连接</span>
                <input v-model="selected" type="checkbox" :value="channel.key" :aria-label="`发布到 ${getPlatformLabel(channel.key)}`" />
              </template>
            </label>
            <template v-if="selected.includes(channel.key)">
              <label v-if="channel.key === 'pinterest'" class="channel-field">目标画板
                <select v-if="boards.length" v-model="boardId" required><option v-for="board in boards" :key="board.id" :value="board.identifier">{{ board.name || board.identifier }}</option></select>
                <span v-else>请在「管理渠道」中载入画板。</span>
              </label>
              <label v-else-if="channel.key === 'reddit'" class="channel-field">目标社区<input v-model="subreddit" placeholder="例如 r/Coffee" required /></label>
              <label v-else class="channel-field">目标频道
                <select v-model="discordId" required><option v-for="target in discordTargets" :key="target.id" :value="target.id">{{ target.name || 'Discord 频道' }}</option></select>
              </label>
            </template>
          </div>
          <div class="publish-actions">
            <p v-if="!targetError && !loadingTargets">
              {{ channels.some(channel => connected(channel.key)) ? `已选 ${selected.length} 个渠道` : '先在「管理渠道」中连接发布账号' }}
            </p>
            <p v-if="submitError" class="error" role="alert">{{ submitError }}</p>
            <button class="publish-button" type="submit" :disabled="!canSubmit"><Promotion aria-hidden="true" />{{ submitting ? '正在提交…' : '立即发布' }}</button>
          </div>
        </section>
      </form>

      <PublishRecords :revision="revision" />
      <PublishVideoPicker v-if="pickerMode" :initial-mode="pickerMode" @choose="chooseVideo" @close="pickerMode = undefined" />
      <el-dialog v-model="managing" title="管理发布渠道" width="min(900px, calc(100% - 24px))" top="5vh" destroy-on-close @closed="loadTargets">
        <DistributionSettingsPanel />
      </el-dialog>
    </div>
  </WorkbenchPage>
</template>

<style scoped>
.publish-workspace {
  display: grid;
  gap: 24px;
}
.publish-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr);
  gap: 24px;
}
.publish-workspace :deep(.publish-card) {
  min-width: 0;
  padding: 24px;
}
.publish-workspace :deep(.publish-card__head) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}
.publish-workspace :deep(.publish-card__head h2) {
  margin: 0;
  color: var(--wb-navy);
  font: 600 20px/28px "Urbanist", "Noto Sans SC", "PingFang SC", sans-serif;
}
.publish-workspace :deep(.text-action) {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: #0e7490;
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  cursor: pointer;
}
.publish-workspace :deep(.text-action:hover) { text-decoration: underline; }
.publish-workspace :deep(.text-action svg) {
  width: 16px;
  height: 16px;
}
.choose-video {
  display: grid;
  justify-items: center;
  gap: 9px;
  padding: 18px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  background: var(--wb-surface);
  color: var(--wb-navy);
}
.video-icon, .channel-icon {
  display: inline-grid;
  place-items: center;
  flex: none;
  color: white;
}
.video-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #ff6900, #fb2c36);
}
.video-icon img {
  width: 22px;
  height: 22px;
}
.choose-video strong {
  font-size: 16px;
  line-height: 24px;
}
.source-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}
.source-button {
  padding: 6px 14px;
  border: 1px solid var(--wb-line);
  border-radius: 10px;
  background: white;
  color: var(--wb-navy);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}
.source-button:hover { border-color: var(--wb-cyan); }
.preview video {
  display: block;
  width: 100%;
  max-height: 245px;
  border-radius: 12px;
  background: #17243b;
}
.preview p, .error {
  color: #a24518;
  font-size: 14px;
}
.field, .channel-field {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 0 6px;
  color: var(--wb-navy);
  font-size: 14px;
  font-weight: 600;
}
.field span {
  color: var(--wb-text-soft);
  font-size: 13px;
  font-weight: 400;
}
.publish-columns :is(input:not([type="checkbox"]), textarea, select) {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 9px 12px;
  border: 1px solid var(--wb-line);
  border-radius: 12px;
  background: var(--wb-surface);
  color: var(--wb-text-strong);
  font: inherit;
  font-size: 14px;
  line-height: 20px;
}
.publish-columns textarea {
  display: block;
  resize: vertical;
  min-height: 68px;
}
.publish-columns :is(input, textarea)::placeholder { color: var(--wb-text-soft); }
.publish-workspace :deep(:focus-visible) {
  outline: 2px solid #0891b2;
  outline-offset: 2px;
}
.channel-card {
  display: flex;
  flex-direction: column;
}
.channel {
  margin-bottom: 10px;
  border: 1px solid var(--wb-line);
  border-radius: 12px;
}
.channel--selected { border-color: var(--wb-cyan); }
.channel-row {
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 64px;
  padding: 10px 14px;
}
.channel-row:has(input) { cursor: pointer; }
.channel-row input {
  width: 16px;
  height: 16px;
  accent-color: #0891b2;
}
.channel-icon {
  width: 36px;
  height: 36px;
  border-radius: 11px;
}
.channel-icon svg {
  width: 19px;
  height: 19px;
}
.channel-icon.pinterest { background: linear-gradient(135deg, #ad46ff, #f6339a); }
.channel-icon.reddit { background: linear-gradient(135deg, #ff6900, #fb2c36); }
.channel-icon.discord { background: linear-gradient(135deg, #2b7fff, #00b8db); }
.channel-copy {
  display: grid;
  flex: 1;
}
.channel-copy strong {
  color: var(--wb-navy);
  font-size: 16px;
}
.channel-copy small, .connection-status, .publish-actions p {
  color: var(--wb-text-soft);
  font-size: 14px;
}
.connection-status.connected { color: #047857; }
.channel-field {
  align-items: stretch;
  flex-direction: column;
  margin: 0 14px 10px;
}
.publish-actions {
  margin-top: auto;
  padding-top: 8px;
}
.publish-actions p { margin: 0 0 8px; }
.publish-actions .error { color: #a24518; }
.publish-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 14px;
  color: white;
  background: linear-gradient(90deg, #06b6d4, #7c3aed);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.publish-button svg {
  width: 18px;
  height: 18px;
}
.publish-button:disabled {
  background: #e9eef5;
  color: #52657e;
  cursor: not-allowed;
}
@media (max-width: 760px) {
  .publish-columns {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .publish-workspace { gap: 16px; }
  .publish-workspace :deep(.publish-card) { padding: 18px; }
}
</style>
