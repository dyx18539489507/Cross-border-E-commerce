<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { getWorkbenchNav, vScrollActiveTab } from '@/utils/workbenchNavigation'

const props = defineProps<{ active: '/dramas' | '/publish'; label: string }>()
const router = useRouter()
const navItems = computed(() => getWorkbenchNav(props.active))
</script>

<template>
  <div class="workbench-page">
    <div class="workbench-page__mesh" aria-hidden="true"></div>

    <header class="workbench-header">
      <div class="workbench-header__inner">
        <div class="workbench-header__left">
          <button type="button" class="brand-button" aria-label="返回首页" @click="router.push('/')">
            <span class="brand-button__mark">
              <img src="/logo_circle.png" alt="" />
            </span>
            <span class="brand-button__copy">
              <strong>数字丝路</strong>
              <small>Digital Silk Road</small>
            </span>
          </button>

          <nav v-scroll-active-tab class="workbench-nav" aria-label="工作台导航">
            <button
              v-for="item in navItems"
              :key="item.label"
              type="button"
              class="workbench-nav__item"
              :class="{ 'workbench-nav__item--active': item.active }"
              :style="{ width: item.width }"
              :aria-current="item.active ? 'page' : undefined"
              @click="router.push(item.path)"
            >
              {{ item.label }}
            </button>
          </nav>
        </div>
      </div>
    </header>

    <main class="workbench-main" :aria-label="label">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.workbench-page {
  --wb-navy: #0a2463;
  --wb-text: #45556c;
  --wb-text-strong: #314158;
  --wb-text-soft: #62748e;
  --wb-line: #e2e8f0;
  --wb-card: #ffffff;
  --wb-surface: #f8fafc;
  --wb-cyan: #06b6d4;
  --wb-orange: #f97316;
  --wb-green: #10b981;
  position: relative;
  min-height: 100vh;
  background:
    radial-gradient(circle at left top, rgba(6, 182, 212, 0.07), transparent 34%),
    radial-gradient(circle at right top, rgba(124, 58, 237, 0.06), transparent 28%),
    linear-gradient(180deg, #f8fbff 0%, #ffffff 34%);
  color: var(--wb-text-strong);
  font-family: "IBM Plex Sans", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.workbench-page__mesh {
  pointer-events: none;
  position: absolute;
  inset: 64px 0 0;
  background-image:
    linear-gradient(rgba(186, 230, 253, 0.32) 1px, transparent 1px),
    linear-gradient(90deg, rgba(186, 230, 253, 0.32) 1px, transparent 1px);
  background-position: center top;
  background-size: 76px 76px;
  mask-image: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(255, 255, 255, 0.28));
  opacity: 0.36;
}

.workbench-header {
  position: relative;
  z-index: 2;
  background: #ffffff;
  border-bottom: 1px solid var(--wb-line);
}

.workbench-header__inner {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  width: min(1075px, 100%);
  margin: 0 auto;
  padding: 0 24px;
}

.workbench-header__left {
  display: flex;
  align-items: center;
  gap: 32px;
  min-width: 0;
}

.brand-button {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
}

.brand-button__copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand-button__copy strong {
  color: var(--wb-navy);
  font-size: 16px;
  font-weight: 700;
  line-height: 22px;
  white-space: nowrap;
}

.brand-button__copy small {
  color: var(--wb-text-soft);
  font-size: 11px;
  line-height: 14px;
  white-space: nowrap;
}

.workbench-nav {
  overflow-x: auto;
  scrollbar-width: none;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.workbench-nav__item {
  box-sizing: border-box;
  flex: 0 0 auto;
  min-width: 0;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--wb-text);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.brand-button__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 4px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(226, 232, 240, 0.92);
  box-shadow: 0 12px 28px -18px rgba(15, 23, 42, 0.34);
}

.brand-button__mark img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 999px;
}

.workbench-nav__item:hover {
  background: rgba(6, 182, 212, 0.08);
  color: var(--wb-navy);
}

.workbench-nav__item--active {
  background: linear-gradient(90deg, rgba(6, 182, 212, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%);
  color: var(--wb-navy);
}

.workbench-main {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  width: min(1075px, 100%);
  margin: 0 auto;
  padding: 39px 32px 48px;
}

.workbench-main :deep(.workbench-card) {
  background: var(--wb-card);
  border: 1px solid var(--wb-line);
  border-radius: 16px;
  box-shadow: 0 1px 1px rgba(15, 23, 42, 0.02);
}

@media (max-width: 1160px) {
  .workbench-header__inner,
  .workbench-header__left {
    gap: 20px;
  }
}

@media (max-width: 860px) {
  .workbench-header__inner {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    height: auto;
    padding: 12px 16px;
  }

  .workbench-header__left { display: contents; }
  .brand-button { justify-self: start; }
  .workbench-nav {
    grid-column: 1 / -1;
    grid-row: 2;
  }
  .workbench-main { padding: 32px 16px 40px; }
}

</style>
