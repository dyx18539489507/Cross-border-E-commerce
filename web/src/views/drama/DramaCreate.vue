<!--
/**
 * 模块说明：数字丝路商品录入第一步。
 * 业务场景：用户手动创建商品资料，或从 Agent 结果页带入已识别的商品基础信息。
 * 核心职责：采集商品名称、品类、品牌和图片，写入统一商品草稿并进入目标市场步骤。
 */
-->
<template>
  <div class="product-entry-page">
    <header class="product-entry-header">
      <div class="product-entry-header__inner">
        <div class="product-entry-header__left">
          <button type="button" class="brand-link" aria-label="返回首页" @click="router.push('/')">
            <span class="brand-link__mark">
              <img :src="brandLogo" alt="" />
            </span>
            <span class="brand-link__copy">
              <strong>数字丝路</strong>
              <small>Digital Silk Road</small>
            </span>
          </button>

          <nav v-scroll-active-tab class="product-entry-nav" aria-label="主导航">
            <button
              v-for="item in navItems"
              :key="item.label"
              type="button"
              class="product-entry-nav__item"
              :class="{ 'product-entry-nav__item--active': item.active }"
              :style="{ width: item.width }"
              :aria-current="item.active ? 'page' : undefined"
              @pointerenter="preloadRouteByPath(item.path)"
              @focus="preloadRouteByPath(item.path)"
              @click="handleNavClick(item.path)"
            >
              {{ item.label }}
            </button>
          </nav>
        </div>
      </div>
    </header>

    <main class="product-entry-main" aria-label="商品录入">
      <div class="product-entry-shell">
        <div class="product-entry-layout">
          <section class="product-entry-steps" aria-label="步骤进度">
            <div
              v-for="(step, index) in steps"
              :key="step.label"
              class="product-entry-step"
              :class="{ 'product-entry-step--last': index === steps.length - 1 }"
              :aria-current="index === currentStep ? 'step' : undefined"
            >
              <div class="product-entry-step__lead">
                <span
                  class="product-entry-step__icon"
                  :class="{ 'product-entry-step__icon--active': index <= currentStep }"
                >
                  <img :src="step.icon" alt="" />
                </span>
                <span
                  class="product-entry-step__label"
                  :class="{ 'product-entry-step__label--active': index <= currentStep }"
                >
                  {{ step.label }}
                </span>
              </div>

              <span v-if="index !== steps.length - 1" class="product-entry-step__line" aria-hidden="true">
                <span v-if="index < currentStep" class="product-entry-step__line-fill"></span>
              </span>
            </div>
          </section>

          <section class="product-entry-card">
            <div v-if="currentStep === 0" class="product-entry-card__body">
              <div class="field-block">
                <label class="field-block__label" for="product-name">
                  商品名称
                  <span class="field-block__required">*</span>
                </label>
                <input
                  id="product-name"
                  v-model.trim="form.title"
                  type="text"
                  class="field-block__control"
                  :class="{ 'field-block__control--error': Boolean(errors.title) }"
                  placeholder="例如: 智能手表 Pro Max"
                  maxlength="50"
                  @input="handleTextInput('title')"
                />
                <p v-if="errors.title" class="field-block__error">{{ errors.title }}</p>
              </div>

              <div class="product-entry-grid">
                <div class="field-block">
                  <label class="field-block__label" for="product-category">
                    品类
                    <span class="field-block__required">*</span>
                  </label>
                  <div ref="categoryCascaderRef" class="category-cascader">
                    <button
                      id="product-category"
                      type="button"
                      class="category-cascader__trigger"
                      :class="{
                        'category-cascader__trigger--placeholder': !resolvedCategoryLabel,
                        'category-cascader__trigger--error': Boolean(errors.category),
                        'category-cascader__trigger--open': isCategoryCascaderOpen
                      }"
                      aria-haspopup="listbox"
                      :aria-expanded="isCategoryCascaderOpen"
                      @click="toggleCategoryCascader"
                    >
                      <span>{{ resolvedCategoryLabel || '请选择商品品类' }}</span>
                      <img :src="chevronDownIcon" alt="" class="category-cascader__icon" />
                    </button>

                    <div v-if="isCategoryCascaderOpen" class="category-cascader__panel">
                      <div class="category-cascader__search">
                        <input
                          ref="categorySearchInputRef"
                          v-model="categorySearchKeyword"
                          type="search"
                          class="category-cascader__search-input"
                          placeholder="搜索一级或二级品类"
                          aria-label="搜索商品品类"
                          @click.stop
                          @keydown.stop
                        />
                      </div>

                      <div v-if="normalizedCategorySearch" class="category-cascader__results" role="listbox">
                        <button
                          v-for="result in categorySearchResults"
                          :key="`${result.primary}/${result.secondary}`"
                          type="button"
                          class="category-cascader__result"
                          :class="{
                            'category-cascader__result--active':
                              form.categoryPrimary === result.primary && form.categorySecondary === result.secondary
                          }"
                          @click="selectCategoryResult(result)"
                        >
                          <span class="category-cascader__result-primary">{{ result.primary }}</span>
                          <strong class="category-cascader__result-secondary">{{ result.secondary }}</strong>
                        </button>

                        <p v-if="categorySearchResults.length === 0" class="category-cascader__empty">
                          未找到匹配品类
                        </p>
                      </div>

                      <div v-else class="category-cascader__columns">
                        <div class="category-cascader__column category-cascader__column--primary" role="listbox">
                          <button
                            v-for="group in categoryGroups"
                            :key="group.label"
                            type="button"
                            class="category-cascader__option"
                            :class="{ 'category-cascader__option--active': form.categoryPrimary === group.label }"
                            @click="selectCategoryPrimary(group.label)"
                          >
                            {{ group.label }}
                          </button>
                        </div>

                        <div class="category-cascader__column category-cascader__column--secondary" role="listbox">
                          <p v-if="!form.categoryPrimary" class="category-cascader__empty">请先选择一级品类</p>
                          <template v-else>
                            <button
                              v-for="option in subcategoryOptions"
                              :key="option"
                              type="button"
                              class="category-cascader__option"
                              :class="{ 'category-cascader__option--active': form.categorySecondary === option }"
                              @click="selectCategorySecondary(option)"
                            >
                              {{ option }}
                            </button>
                          </template>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p v-if="errors.category" class="field-block__error">{{ errors.category }}</p>
                </div>

                <div class="field-block">
                  <label class="field-block__label" for="product-brand">品牌</label>
                  <input
                    id="product-brand"
                    v-model.trim="form.brand"
                    type="text"
                    class="field-block__control"
                    placeholder="品牌名称"
                    maxlength="50"
                    @input="persistStepDraft"
                  />
                </div>
              </div>

              <div class="field-block">
                <label class="field-block__label">商品图片</label>
                <input
                  ref="fileInputRef"
                  type="file"
                  class="upload-input"
                  accept="image/png,image/jpeg"
                  @change="handleFileChange"
                />

                <button
                  type="button"
                  class="upload-zone"
                  :class="{
                    'upload-zone--dragging': isDragOver,
                    'upload-zone--filled': Boolean(imagePreviewUrl)
                  }"
                  @click="openFileDialog"
                  @keydown.enter.prevent="openFileDialog"
                  @keydown.space.prevent="openFileDialog"
                  @dragenter.prevent="isDragOver = true"
                  @dragover.prevent="isDragOver = true"
                  @dragleave.prevent="isDragOver = false"
                  @drop.prevent="handleDrop"
                >
                  <template v-if="imagePreviewUrl">
                    <div class="upload-zone__preview">
                      <img :src="imagePreviewUrl" alt="商品预览" class="upload-zone__preview-image" />
                      <div class="upload-zone__preview-copy">
                        <strong>{{ imageName || '已选择商品图片' }}</strong>
                        <span>{{ isUploadingImage ? '正在上传商品图片...' : '已完成图片上传，可点击替换或移除当前图片' }}</span>
                        <div class="upload-zone__preview-actions">
                          <span class="upload-zone__preview-link">点击替换</span>
                          <span
                            class="upload-zone__preview-link upload-zone__preview-link--danger"
                            @click.stop="removeImage"
                          >
                            移除图片
                          </span>
                        </div>
                      </div>
                    </div>
                  </template>

                  <template v-else>
                    <div class="upload-zone__empty">
                      <img :src="uploadIcon" alt="" class="upload-zone__icon" />
                      <span class="upload-zone__title">点击上传或拖拽图片到此处</span>
                      <span class="upload-zone__hint">支持 JPG、PNG 格式，最大 5MB</span>
                    </div>
                  </template>
                </button>
              </div>
            </div>

            <div v-else-if="currentStep === 1" class="product-entry-card__body">
              <div class="field-block">
                <label class="field-block__label" for="target-markets">
                  目标市场 <span class="field-block__required">*</span>
                </label>
                <el-select
                  id="target-markets"
                  v-model="form.markets"
                  class="market-select"
                  multiple
                  filterable
                  :filter-method="filterMarkets"
                  :reserve-keyword="false"
                  placeholder="搜索国家或地区，可多选"
                  :aria-invalid="!!errors.markets"
                  @change="handleTextInput('markets')"
                  @visible-change="marketSearch = ''"
                >
                  <el-option v-for="country in filteredMarkets" :key="country.code" :value="country.value" :label="country.label" />
                </el-select>
                <p v-if="errors.markets" class="field-block__error" role="alert">{{ errors.markets }}</p>
              </div>
              <div class="field-block">
                <span id="popular-market-label" class="field-block__label">常用市场</span>
                <div class="market-shortcuts" role="group" aria-labelledby="popular-market-label">
                  <button
                    v-for="country in popularMarkets"
                    :key="country.code"
                    type="button"
                    :aria-pressed="form.markets.includes(country.code)"
                    @click="toggleMarket(country.code)"
                  >{{ country.name }}</button>
                </div>
              </div>
              <div class="field-block">
                <label class="field-block__label" for="product-description">
                  商品描述 <span class="field-block__required">*</span>
                </label>
                <textarea
                  id="product-description"
                  v-model="form.description"
                  class="field-block__control"
                  :class="{ 'field-block__control--error': errors.description }"
                  rows="3"
                  maxlength="500"
                  placeholder="介绍商品的用途、功能或规格"
                  @input="handleTextInput('description')"
                ></textarea>
                <p v-if="errors.description" class="field-block__error" role="alert">{{ errors.description }}</p>
              </div>
              <div class="field-block">
                <label class="field-block__label" for="product-material">材质与成分</label>
                <input id="product-material" v-model="form.material" class="field-block__control" maxlength="200" placeholder="例如：铝合金表壳、硅胶表带" @input="persistStepDraft" />
              </div>
              <div class="field-block">
                <label class="field-block__label" for="product-selling-points">核心卖点</label>
                <textarea id="product-selling-points" v-model="form.sellingPoints" class="field-block__control" rows="2" maxlength="200" placeholder="填写准备在推广内容中使用的卖点" @input="persistStepDraft"></textarea>
              </div>
            </div>

            <div v-else class="product-entry-card__body">
              <h2 class="review-heading">核对商品信息</h2>
              <dl class="entry-review">
                <template v-for="item in reviewItems" :key="item.label">
                  <dt>{{ item.label }}</dt>
                  <dd>{{ item.value }}</dd>
                </template>
              </dl>
            </div>

            <div class="product-entry-card__footer">
              <button type="button" class="footer-button footer-button--ghost" :disabled="currentStep === 0" @click="router.push(stepRoute(currentStep - 1))">
                上一步
              </button>

              <button type="button" class="footer-button footer-button--primary" @click="handleNextStep">
                <span>{{ currentStep === steps.length - 1 ? '进入合规分析' : '下一步' }}</span>
                <img :src="arrowRightIcon" alt="" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { getWorkbenchNav, vScrollActiveTab } from '@/utils/workbenchNavigation'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { ALL_COUNTRIES, formatMarkets } from '@/constants/countries'
import { clearCreateDramaDraft, peekCreateDramaDraft, saveCreateDramaDraft } from '@/utils/createDramaDraft'
import { preloadRouteByPath } from '@/router'
import { uploadAPI } from '@/api/upload'
import {
  readProductEntryBasicInfo,
  readProductEntryDraft,
  saveProductEntryBasicInfo,
  saveProductDraft,
  startManualProductDraft
} from '@/utils/productEntryDraft'
import type { CreateDramaRequest } from '@/types/drama'
import type { ProductEntryBasicInfo } from '@/utils/productEntryDraft'
import arrowRightIcon from '@/assets/figma/product-entry/arrow-right.svg'
import chevronDownIcon from '@/assets/figma/product-entry/chevron-down.svg'
import stepBasicIcon from '@/assets/figma/product-entry/step-basic.svg'
import stepCompleteIcon from '@/assets/figma/product-entry/step-complete.svg'
import stepDetailIcon from '@/assets/figma/product-entry/step-detail.svg'
import uploadIcon from '@/assets/figma/product-entry/upload.svg'

interface CategorySearchResult {
  primary: string
  secondary: string
}

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png'])

const router = useRouter()
const route = useRoute()
const brandLogo = '/logo_circle.png'
const fileInputRef = ref<HTMLInputElement | null>(null)
const categorySearchInputRef = ref<HTMLInputElement | null>(null)
const categoryCascaderRef = ref<HTMLElement | null>(null)
const imagePreviewUrl = ref('')
const imageName = ref('')
const isUploadingImage = ref(false)
const isDragOver = ref(false)
const isCategoryCascaderOpen = ref(false)
const categorySearchKeyword = ref('')
const marketSearch = ref('')

const form = reactive({
  title: '',
  category: '',
  categoryPrimary: '',
  categorySecondary: '',
  brand: '',
  markets: [] as string[],
  description: '',
  material: '',
  sellingPoints: '',
  productImage: ''
})

const errors = reactive({
  title: '',
  category: '',
  markets: '',
  description: ''
})

const navItems = getWorkbenchNav('/dramas/create')

const steps = [
  { key: 'basic', label: '基本信息', icon: stepBasicIcon, required: ['title', 'category'] },
  { key: 'details', label: '商品详情', icon: stepDetailIcon, required: ['markets', 'description'] },
  { key: 'complete', label: '完成', icon: stepCompleteIcon, required: [] }
] as const

const currentStep = computed(() => Math.max(0, steps.findIndex(step => step.key === route.params.step)))
const stepRoute = (index: number) => ({
  name: 'DramaCreate',
  params: { step: index === 0 ? '' : steps[index].key }
})
const problems = computed(() => ({
  title: form.title.trim() ? '' : '请输入商品名称',
  category: form.categoryPrimary && form.categorySecondary ? '' : '请选择完整的一级和二级商品品类',
  markets: form.markets.length ? '' : '请至少选择一个目标市场',
  description: form.description.trim() ? '' : '请输入商品描述'
}))

const popularMarkets = ['US', 'DE', 'JP', 'GB', 'FR', 'AU'].map(code =>
  ALL_COUNTRIES.find(country => country.code === code)!
)
const filteredMarkets = computed(() =>
  ALL_COUNTRIES.filter(country => country.searchText.includes(marketSearch.value.trim().toLowerCase()))
)
const filterMarkets = (query: string) => { marketSearch.value = query }

const toggleMarket = (code: string) => {
  form.markets = form.markets.includes(code) ? form.markets.filter(value => value !== code) : [...form.markets, code]
  handleTextInput('markets')
}

const categoryGroups = [
  {
    label: '消费电子',
    children: ['智能穿戴', '智能手表', '手机配件', '电脑周边', '音频设备', '摄影摄像', '游戏外设', '充电储能']
  },
  {
    label: '家用电器',
    children: ['厨房小家电', '空气炸锅', '咖啡设备', '清洁电器', '个护电器', '环境电器', '食品接触小家电']
  },
  {
    label: '智能家居',
    children: ['智能安防', '智能照明', '智能插座', '智能门锁', '传感器', '智能窗帘']
  },
  {
    label: '家居生活',
    children: ['厨房餐厨', '收纳整理', '家纺布艺', '灯具照明', '卫浴用品', '家装五金']
  },
  {
    label: '美妆个护',
    children: ['护肤', '彩妆', '美发造型', '身体护理', '口腔护理', '美容仪器', '香氛']
  },
  {
    label: '服饰配件',
    children: ['女装', '男装', '鞋靴', '箱包', '饰品配件', '运动服饰', '内衣家居服']
  },
  {
    label: '运动户外',
    children: ['健身器材', '户外露营', '骑行装备', '球类运动', '瑜伽训练', '运动护具']
  },
  {
    label: '母婴玩具',
    children: ['婴童用品', '益智玩具', '毛绒玩具', '童车童床', '喂养用品', '儿童服饰']
  },
  {
    label: '玩具模型',
    children: ['积木拼插', '模型手办', '遥控玩具', '桌游卡牌', '科学玩具']
  },
  {
    label: '宠物用品',
    children: ['宠物喂养', '宠物清洁', '宠物玩具', '宠物出行']
  },
  {
    label: '食品饮料',
    children: ['休闲零食', '冲调饮品', '健康食品', '烘焙原料', '调味品', '即食食品']
  },
  {
    label: '汽摩配件',
    children: ['车载电子', '汽车内饰', '清洁养护', '骑行配件', '维修工具', '安全应急']
  },
  {
    label: '办公文具',
    children: ['办公设备', '书写工具', '纸品本册', '桌面收纳', '会议用品', '打印耗材']
  },
  {
    label: '工业工具',
    children: ['手动工具', '电动工具', '测量仪器', '劳保用品', '包装耗材', '五金配件']
  },
  {
    label: '电子元器件',
    children: ['连接器', '传感元件', '开发板', '电源模块', '线缆线束', '显示模组']
  },
  {
    label: '商业设备',
    children: ['收银设备', '条码扫描', '展示货架', '餐饮设备', '仓储设备', '广告标识']
  },
  {
    label: '包装印刷',
    children: ['纸箱纸盒', '快递包装', '食品包装', '礼品包装', '标签贴纸', '包装袋']
  },
  {
    label: '家装建材',
    children: ['墙地面材料', '门窗五金', '厨卫五金', '电工电料', '装饰材料', '防水密封']
  },
  {
    label: '珠宝饰品',
    children: ['时尚首饰', '手表', '眼镜配件', '发饰']
  },
  {
    label: '箱包旅行',
    children: ['旅行箱', '双肩包', '收纳包', '钱包卡包', '旅行配件', '防盗包']
  },
  {
    label: '园艺工具',
    children: ['园艺工具', '户外照明', '花盆容器', '灌溉设备', '草坪维护']
  },
  {
    label: '医疗健康',
    children: ['家用检测', '康复护理', '按摩理疗', '健康监测', '辅助器具', '消毒防护']
  },
  {
    label: '乐器音响',
    children: ['乐器配件', '录音设备', '扬声器', '调音设备']
  },
  {
    label: '图书教育',
    children: ['教辅材料', '早教用品', '教学教具', '科学实验']
  },
  {
    label: '鞋服箱配',
    children: ['功能鞋靴', '户外鞋服', '帽袜围巾', '服装辅料']
  },
  {
    label: '节庆礼品',
    children: ['节日装饰', '派对用品', '创意礼品', '贺卡包装', '婚庆用品', '定制礼品']
  },
  {
    label: '艺术手工',
    children: ['绘画用品', '针织缝纫', '陶艺材料', '纸艺材料', '手账文创']
  },
  {
    label: '安防监控',
    children: ['监控摄像', '门禁考勤', '报警器', '可视门铃', '消防用品', '安全标识']
  },
  {
    label: '绿色能源',
    children: ['太阳能设备', '储能电源', '节能照明', '充电桩配件', '户外电源', '电池配件']
  },
  {
    label: '农牧用品',
    children: ['农用工具', '灌溉配件', '养殖设备', '种植耗材', '温室配件']
  }
]

const selectedCategoryGroup = computed(() => {
  return categoryGroups.find((group) => group.label === form.categoryPrimary)
})

const subcategoryOptions = computed(() => selectedCategoryGroup.value?.children || [])

const normalizeCategorySearchText = (value: string) => value.trim().toLocaleLowerCase('zh-CN')

const normalizedCategorySearch = computed(() => normalizeCategorySearchText(categorySearchKeyword.value))

const categorySearchResults = computed<CategorySearchResult[]>(() => {
  const keyword = normalizedCategorySearch.value

  if (!keyword) {
    return []
  }

  return categoryGroups.flatMap((group) => {
    const primaryMatches = normalizeCategorySearchText(group.label).includes(keyword)

    return group.children
      .filter((secondary) => {
        const fullLabel = normalizeCategorySearchText(`${group.label} ${secondary}`)
        return primaryMatches || fullLabel.includes(keyword)
      })
      .map((secondary) => ({
        primary: group.label,
        secondary
      }))
  })
})

const getResolvedCategory = () => {
  return [form.categoryPrimary, form.categorySecondary].filter(Boolean).join(' / ')
}

const resolvedCategoryLabel = computed(() => getResolvedCategory())

const reviewItems = computed(() => [
  { label: '商品名称', value: form.title },
  { label: '品类', value: resolvedCategoryLabel.value },
  { label: '品牌', value: form.brand },
  { label: '目标市场', value: formatMarkets(form.markets) },
  { label: '商品描述', value: form.description.trim() },
  { label: '材质与成分', value: form.material.trim() },
  { label: '核心卖点', value: form.sellingPoints.trim() }
].filter(item => item.value))

const getCompatibleDraft = (): CreateDramaRequest => ({
  title: form.title.trim(),
  description: form.description.trim(),
  target_country: [...form.markets],
  material_composition: form.material.trim(),
  marketing_selling_points: form.sellingPoints.trim(),
  genre: getResolvedCategory() || undefined,
  tags: form.brand.trim() || undefined
})

const persistStepDraft = () => {
  if (typeof window === 'undefined') {
    return
  }

  // 第一页只负责基础资料，但会同步旧创建草稿，让后续合规页可以继续复用现有后端接口。
  const draft: ProductEntryBasicInfo = {
    title: form.title,
    category: getResolvedCategory(),
    categoryPrimary: form.categoryPrimary,
    categorySecondary: form.categorySecondary,
    brand: form.brand,
    productImage: form.productImage
  }

  saveProductEntryBasicInfo(draft)
  saveProductDraft({
    description: form.description,
    targetMarket: form.markets.join('、'),
    materialSpec: form.material,
    coreSellingPoints: form.sellingPoints.split(/[、；;\n]/).map(value => value.trim()).filter(Boolean)
  })
  saveCreateDramaDraft(getCompatibleDraft())
}

const restoreStepDraft = () => {
  const productDraft = readProductEntryDraft()
  const basic = readProductEntryBasicInfo()
  const request = peekCreateDramaDraft()
  form.title = basic.title || request?.title || ''
  const category = basic.category || request?.genre || ''
  const [primary = '', secondary = ''] = category.split('/').map(value => value.trim())
  form.categoryPrimary = basic.categoryPrimary || primary
  form.categorySecondary = basic.categorySecondary || secondary
  form.category = getResolvedCategory()
  form.brand = basic.brand || request?.tags || ''
  form.productImage = basic.productImage || ''
  const sameProduct = request?.title === form.title ? request : null
  const savedMarkets = productDraft.targetMarket ? productDraft.targetMarket.split('、') : sameProduct?.target_country || []
  form.markets = savedMarkets.map(value => ALL_COUNTRIES.find(country =>
    country.value === value || country.code === value || country.label === value || country.name === value
  )?.value || value)
  form.description = productDraft.description || sameProduct?.description || ''
  form.material = productDraft.materialSpec || sameProduct?.material_composition || ''
  form.sellingPoints = productDraft.coreSellingPoints.join('、') || sameProduct?.marketing_selling_points || ''
  if (form.productImage) {
    imagePreviewUrl.value = form.productImage
    imageName.value = productDraft.source === 'agent' ? 'Agent 商品图片' : '已保存商品图片'
  }
}

const revokeImagePreview = () => {
  if (!imagePreviewUrl.value) {
    return
  }

  if (imagePreviewUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreviewUrl.value)
  }
  imagePreviewUrl.value = ''
}

const clearFieldError = (field: keyof typeof errors) => {
  errors[field] = ''
}

const handleTextInput = (field: keyof typeof errors) => {
  clearFieldError(field)
  persistStepDraft()
}

const focusCategorySearchInput = () => {
  void nextTick(() => {
    categorySearchInputRef.value?.focus()
  })
}

const toggleCategoryCascader = () => {
  isCategoryCascaderOpen.value = !isCategoryCascaderOpen.value

  if (isCategoryCascaderOpen.value) {
    categorySearchKeyword.value = ''
    focusCategorySearchInput()
  }
}

const selectCategoryPrimary = (label: string) => {
  if (form.categoryPrimary === label) {
    return
  }

  form.categoryPrimary = label
  form.categorySecondary = ''
  form.category = getResolvedCategory()
  clearFieldError('category')
  persistStepDraft()
}

const selectCategorySecondary = (option: string) => {
  form.categorySecondary = option
  form.category = getResolvedCategory()
  clearFieldError('category')
  persistStepDraft()
  categorySearchKeyword.value = ''
  isCategoryCascaderOpen.value = false
}

const selectCategoryResult = (result: CategorySearchResult) => {
  form.categoryPrimary = result.primary
  selectCategorySecondary(result.secondary)
}

const validateVisibleFields = () => {
  const fields = steps[currentStep.value].required
  for (const field of fields) errors[field] = problems.value[field]
  return fields.every(field => !errors[field])
}

const applySelectedFile = async (file: File) => {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
    ElMessage.error('仅支持 JPG、PNG 格式的图片')
    return
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  if (isUploadingImage.value) {
    ElMessage.info('图片正在上传，请稍候')
    return
  }

  try {
    isUploadingImage.value = true
    const localPreview = URL.createObjectURL(file)
    revokeImagePreview()
    imagePreviewUrl.value = localPreview
    imageName.value = file.name
    const uploaded = await uploadAPI.uploadFile(file, { category: 'product-images' })
    // 商品主图保存后端 URL，而不是浏览器 Data URL，后续合规、内容生成和剪辑页都能跨页面复用同一份素材。
    revokeImagePreview()
    imagePreviewUrl.value = uploaded.url
    form.productImage = uploaded.url
    imageName.value = uploaded.filename || file.name
    persistStepDraft()
    ElMessage.success('商品图片已上传')
  } catch {
    revokeImagePreview()
    form.productImage = ''
    imageName.value = ''
    persistStepDraft()
    ElMessage.error('图片上传失败，请重新选择')
  } finally {
    isUploadingImage.value = false
  }
}

const openFileDialog = () => {
  fileInputRef.value?.click()
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const [file] = target.files || []
  if (!file) {
    return
  }

  void applySelectedFile(file)
  target.value = ''
}

const handleDrop = (event: DragEvent) => {
  isDragOver.value = false
  const [file] = Array.from(event.dataTransfer?.files || [])
  if (!file) {
    return
  }

  void applySelectedFile(file)
}

const removeImage = () => {
  imageName.value = ''
  form.productImage = ''
  revokeImagePreview()
  persistStepDraft()
}

const handleNextStep = () => {
  if (!validateVisibleFields()) {
    ElMessage.warning('请先完善必填信息')
    return
  }

  if (isUploadingImage.value) {
    ElMessage.info('请等待商品图片上传完成')
    return
  }
  persistStepDraft()
  if (currentStep.value === steps.length - 1) {
    router.push('/compliance')
  } else {
    router.push(stepRoute(currentStep.value + 1))
  }
}

const handleNavClick = (path: string) => {
  if (!path || path === router.currentRoute.value.path) {
    return
  }

  preloadRouteByPath(path)
  router.push(path)
}

const handleDocumentClick = (event: MouseEvent) => {
  const target = event.target as Node

  if (isCategoryCascaderOpen.value && categoryCascaderRef.value && !categoryCascaderRef.value.contains(target)) {
    isCategoryCascaderOpen.value = false
    categorySearchKeyword.value = ''
  }
}

if (route.query.source === 'manual' && currentStep.value === 0) {
  startManualProductDraft()
  clearCreateDramaDraft()
}
restoreStepDraft()
watch(currentStep, index => {
  const missing = steps.findIndex(step => step.required.some(field => problems.value[field]))
  if (route.name === 'DramaCreate' && missing >= 0 && index > missing) {
    void router.replace(stepRoute(missing))
  }
}, { immediate: true })

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
  revokeImagePreview()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Urbanist:wght@700&display=swap');

.product-entry-page {
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
  color: #0a2463;
  overflow-x: hidden;
}

.product-entry-page,
.product-entry-page :is(button, input, select) {
  font-family: 'IBM Plex Sans', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.product-entry-header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 30;
  height: 65px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
}

.product-entry-header__inner {
  width: min(100%, 1075px);
  height: 64px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.product-entry-header__left {
  min-width: 0;
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  gap: 32px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
}

.brand-link__mark {
  width: 44px;
  height: 44px;
  padding: 4px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(226, 232, 240, 0.92);
  box-shadow: 0 12px 28px -18px rgba(15, 23, 42, 0.34);
}

.brand-link__mark img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 999px;
  display: block;
}

.brand-link__copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand-link__copy strong {
  color: #0a2463;
  font-size: 16px;
  font-weight: 700;
  line-height: 22px;
  white-space: nowrap;
}

.brand-link__copy small {
  color: #62748e;
  font-size: 11px;
  line-height: 14px;
  white-space: nowrap;
}

.product-entry-nav {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  scrollbar-width: none;
}

.product-entry-nav::-webkit-scrollbar {
  display: none;
}

.product-entry-nav__item {
  flex: 0 0 auto;
  height: 32px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: #45556c;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  cursor: pointer;
  transition:
    background-color 180ms ease,
    color 180ms ease,
    transform 180ms ease;
  white-space: nowrap;
}

.product-entry-nav__item:hover {
  color: #0a2463;
  background: rgba(241, 245, 249, 0.92);
}

.product-entry-nav__item--active {
  color: #0a2463;
  background: linear-gradient(90deg, rgba(6, 182, 212, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%);
}


.product-entry-main {
  width: 100%;
}

.product-entry-shell {
  width: min(100%, 1075px);
  margin: 0 auto;
}

.product-entry-layout {
  padding: 96px 25.5px 28px;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
}

.product-entry-steps {
  width: 960px;
  height: 76px;
  margin: 0 auto;
  display: flex;
  align-items: flex-start;
}

.product-entry-step {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
  flex: 1 1 0;
}

.product-entry-step--last {
  flex: 0 0 auto;
}

.product-entry-step__lead {
  width: 56px;
  height: 76px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
}

.product-entry-step__icon {
  width: 48px;
  height: 48px;
  border-radius: 999px;
  background: #e2e8f0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.product-entry-step__icon--active {
  background: linear-gradient(135deg, #06b6d4 0%, #7c3aed 100%);
  box-shadow:
    0 10px 15px 0 rgba(0, 0, 0, 0.1),
    0 4px 6px 0 rgba(0, 0, 0, 0.1);
}

.product-entry-step__icon img {
  width: 24px;
  height: 24px;
  display: block;
}

.product-entry-step__icon--active img {
  filter: brightness(0) invert(1);
}

.product-entry-step__label {
  color: #90a1b9;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
}

.product-entry-step__label--active {
  color: #0a2463;
}

.product-entry-step__line {
  width: auto;
  min-width: 0;
  height: 2px;
  background: #e2e8f0;
  flex: 1 1 auto;
  margin-right: 16px;
  overflow: hidden;
}

.product-entry-step__line-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #06b6d4 0%, #6382e2 50%, #7c3aed 100%);
}

.product-entry-card {
  width: 960px;
  margin: 36px auto 0;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #ffffff;
  box-shadow:
    0 10px 15px 0 rgba(0, 0, 0, 0.1),
    0 4px 6px 0 rgba(0, 0, 0, 0.1);
}

.product-entry-card__body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 28px 33px 0;
}

.field-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-block__label {
  color: #0a2463;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
}

.field-block__required {
  color: #fb2c36;
}

.field-block__control,
.category-cascader__trigger {
  width: 100%;
  height: 50px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #f8fafc;
}

.field-block__control {
  padding: 12px 16px;
  color: #0f172a;
  font-size: 16px;
  font-weight: 400;
  line-height: normal;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    background-color 180ms ease;
}

.field-block__control::placeholder {
  color: rgba(15, 23, 42, 0.5);
}

.field-block__control:hover,
.category-cascader__trigger:hover {
  border-color: #cad5e2;
}

.field-block__control:focus,
.category-cascader__trigger:focus-visible,
.category-cascader__trigger--open {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 4px rgba(124, 58, 237, 0.08);
  background: #ffffff;
}

.field-block__control--error,
.category-cascader__trigger--error {
  border-color: #fb7185;
}

.field-block__error {
  color: #e11d48;
  font-size: 13px;
  line-height: 18px;
}

textarea.field-block__control {
  height: auto;
  min-height: 78px;
  line-height: 1.5;
  resize: vertical;
  font-family: inherit;
}

.market-select :deep(.el-select__wrapper) {
  min-height: 50px;
  border-radius: 16px;
  background-color: #f8fafc;
  box-shadow: 0 0 0 1px #e2e8f0 inset;
  padding-inline: 16px;
}

.market-select :deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px #7c3aed inset;
}

.market-shortcuts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.market-shortcuts button {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 18px;
  color: #45556c;
  background: #fff;
  font: inherit;
  cursor: pointer;
}

.market-shortcuts button[aria-pressed="true"] {
  border-color: #7c3aed;
  color: #0a2463;
  background: #f4f1ff;
}

.review-heading {
  margin: 0;
  color: #0a2463;
  font-size: 20px;
}

.entry-review {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 14px 24px;
  margin: 0;
  color: #45556c;
}

.entry-review dd {
  margin: 0;
  color: #0a2463;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.product-entry-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.category-cascader {
  position: relative;
  width: 100%;
}

.category-cascader__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 48px 12px 16px;
  color: #0f172a;
  font-size: 16px;
  font-weight: 400;
  line-height: normal;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    background-color 180ms ease;
}

.category-cascader__trigger span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-cascader__trigger--placeholder {
  color: rgba(15, 23, 42, 0.5);
}

.category-cascader__icon {
  position: absolute;
  top: 50%;
  right: 16px;
  width: 16px;
  height: 16px;
  transform: translateY(-50%);
  pointer-events: none;
}

.category-cascader__panel {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  border: 1px solid #dbe4ef;
  border-radius: 16px;
  background: #ffffff;
  box-shadow:
    0 16px 36px rgba(15, 23, 42, 0.12),
    0 4px 12px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.category-cascader__search {
  padding: 10px;
  border-bottom: 1px solid #e2e8f0;
  background: #ffffff;
}

.category-cascader__search-input {
  width: 100%;
  height: 38px;
  border: 1px solid #dbe4ef;
  border-radius: 12px;
  background: #f8fafc;
  padding: 8px 12px;
  color: #0f172a;
  font-size: 14px;
  line-height: 20px;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    background-color 180ms ease;
}

.category-cascader__search-input::placeholder {
  color: #90a1b9;
}

.category-cascader__search-input:focus {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.08);
  background: #ffffff;
}

.category-cascader__columns {
  min-height: 0;
  display: grid;
  grid-template-columns: 168px minmax(0, 1fr);
  flex: 1 1 auto;
  align-items: stretch;
}

.category-cascader__column {
  padding: 8px;
}

.category-cascader__column--primary {
  max-height: 286px;
  overflow-y: auto;
}

.category-cascader__column--primary {
  border-right: 1px solid #e2e8f0;
  background: #f8fafc;
}

.category-cascader__column--secondary {
  overflow: visible;
}

.category-cascader__option {
  width: 100%;
  min-height: 36px;
  border: none;
  border-radius: 10px;
  background: transparent;
  padding: 8px 10px;
  color: #314158;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease;
}

.category-cascader__option:hover,
.category-cascader__option--active {
  background: rgba(124, 58, 237, 0.08);
  color: #0a2463;
  font-weight: 600;
}

.category-cascader__results {
  max-height: 286px;
  padding: 8px;
  overflow-y: auto;
}

.category-cascader__result {
  width: 100%;
  min-height: 46px;
  border: none;
  border-radius: 12px;
  background: transparent;
  padding: 7px 10px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 2px;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease;
}

.category-cascader__result:hover,
.category-cascader__result--active {
  background: rgba(124, 58, 237, 0.08);
}

.category-cascader__result-primary {
  color: #64748b;
  font-size: 12px;
  line-height: 16px;
}

.category-cascader__result-secondary {
  color: #0f172a;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}

.category-cascader__empty {
  margin: 0;
  padding: 12px 10px;
  color: #90a1b9;
  font-size: 14px;
  line-height: 20px;
}

.upload-input {
  display: none;
}

.upload-zone {
  min-height: 164px;
  width: 100%;
  border: 2px dashed #cad5e2;
  border-radius: 16px;
  background: transparent;
  padding: 20px 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  cursor: pointer;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    transform 180ms ease,
    box-shadow 180ms ease;
}

.upload-zone:hover {
  border-color: #b6c6da;
  background: rgba(248, 250, 252, 0.62);
}

.upload-zone:focus-visible {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 4px rgba(124, 58, 237, 0.08);
}

.upload-zone--dragging {
  border-color: #7c3aed;
  background: rgba(124, 58, 237, 0.04);
}

.upload-zone--filled {
  border-style: solid;
  background: #f8fafc;
}

.upload-zone__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.upload-zone__icon {
  width: 48px;
  height: 48px;
  display: block;
}

.upload-zone__title {
  margin-top: 16px;
  color: #45556c;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
}

.upload-zone__hint {
  margin-top: 4px;
  color: #90a1b9;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}

.upload-zone__preview {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 20px;
}

.upload-zone__preview-image {
  width: 148px;
  height: 104px;
  border-radius: 14px;
  object-fit: cover;
  border: 1px solid #d7e0eb;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.upload-zone__preview-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.upload-zone__preview-copy strong {
  color: #0a2463;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.upload-zone__preview-copy span {
  color: #64748b;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}

.upload-zone__preview-actions {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 18px;
}

.upload-zone__preview-link {
  color: #0a2463;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
}

.upload-zone__preview-link--danger {
  color: #dc2626;
}

.product-entry-card__footer {
  margin: 24px 33px 28px;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.footer-button {
  height: 48px;
  border: none;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  cursor: pointer;
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    opacity 180ms ease;
}

.footer-button img {
  width: 20px;
  height: 20px;
  display: block;
}

.footer-button--ghost {
  width: 96px;
  background: #f1f5f9;
  color: #0a2463;
}

.footer-button--ghost:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.footer-button--primary {
  width: 124px;
  color: #ffffff;
  background: linear-gradient(90deg, #06b6d4 0%, #7c3aed 100%);
}

.footer-button--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 24px rgba(99, 102, 241, 0.24);
}

.footer-button--primary:active {
  transform: translateY(0);
}

@media (max-width: 1120px) {
  .product-entry-header__inner,
  .product-entry-shell {
    width: 100%;
  }

  .product-entry-layout {
    padding-inline: 20px;
  }

  .product-entry-steps,
  .product-entry-card {
    width: 100%;
  }
}

@media (max-width: 900px) {
  .product-entry-header__inner {
    padding-inline: 16px;
  }

  .product-entry-step {
    gap: 8px;
  }

  .product-entry-step__line {
    margin-right: 8px;
  }

  .product-entry-grid {
    grid-template-columns: 1fr;
  }

  .upload-zone__preview {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 640px) {
  .product-entry-layout {
    padding: 92px 16px 24px;
  }

  .product-entry-card__body {
    padding: 24px 20px 0;
  }

  .product-entry-card__footer {
    margin: 28px 20px 24px;
    padding-top: 24px;
    flex-direction: column-reverse;
    gap: 12px;
  }

  .footer-button {
    width: 100%;
  }

  .category-cascader__panel {
    position: fixed;
    top: auto;
    right: 16px;
    bottom: calc(16px + env(safe-area-inset-bottom));
    left: 16px;
    max-height: min(78vh, 560px);
    border-radius: 20px;
    overflow: hidden;
  }

  .category-cascader__search {
    position: sticky;
    top: 0;
    z-index: 1;
    padding: 12px;
  }

  .category-cascader__search-input {
    height: 44px;
    font-size: 16px;
  }

  .category-cascader__columns {
    grid-template-columns: minmax(118px, 0.42fr) minmax(0, 1fr);
    max-height: calc(min(78vh, 560px) - 69px);
    overflow: hidden;
  }

  .category-cascader__column {
    max-height: none;
    padding: 10px;
  }

  .category-cascader__column--primary {
    display: block;
    max-height: calc(min(78vh, 560px) - 69px);
    overflow-y: auto;
    border-right: 1px solid #e2e8f0;
    border-bottom: none;
    background: #f8fafc;
    scrollbar-width: none;
  }

  .category-cascader__column--primary::-webkit-scrollbar {
    display: none;
  }

  .category-cascader__column--secondary {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-content: start;
    gap: 8px;
    max-height: calc(min(78vh, 560px) - 69px);
    overflow-y: auto;
  }

  .category-cascader__option {
    min-height: 42px;
    border-radius: 12px;
    padding: 10px 12px;
  }

  .category-cascader__results {
    max-height: calc(min(78vh, 560px) - 69px);
  }

  .category-cascader__column--primary .category-cascader__option + .category-cascader__option {
    margin-top: 8px;
  }

  .upload-zone {
    padding: 24px 20px;
  }
}
</style>
