<template>
  <div class="detail-page" v-if="p">
    <div class="top-bar">
      <button class="back-btn" @click="$router.back()">← 返回</button>
    </div>

    <!-- 商品大图 -->
    <div class="hero-img-wrap">
      <img v-if="p.image_url"
     :src="p.image_url"
     :alt="p.name"
     class="hero-img"
     @click="previewImage(p.image_url)"
     @error="e => e.target.style.display='none'" />
      <div v-else class="hero-placeholder">{{ categoryEmoji(p.category) }}</div>
      <span v-if="p.organic_certified" class="badge-organic">🌿 有机认证</span>
    </div>

    <!-- 基本信息 -->
    <div class="info-card">
      <div class="name-row">
        <h1 class="name">{{ p.name }}</h1>
        <div class="price">¥{{ p.price }}<span class="unit">/{{ p.unit }}</span></div>
      </div>
      <div class="meta-row">
        <span v-if="p.category" class="tag-cat">{{ p.category }}</span>
        <span v-if="p.origin" class="tag-origin">📍 {{ p.origin }}</span>
        <span class="tag-stock">库存 {{ p.stock }} {{ p.unit }}</span>
      </div>

      <!-- 简介 -->
      <div v-if="p.description" class="desc-section">
        <div class="desc-title">商品简介</div>
        <div class="desc-text">{{ p.description }}</div>
      </div>

      <!-- 区块链溯源入口（动态带批次号） -->
      <div class="trace-hint" @click="goTrace">
        <span>⛓</span>
        <div class="trace-text">
          <div>区块链溯源查询</div>
          <div class="trace-sub" v-if="batchNumber">批次：{{ batchNumber }}</div>
          <div class="trace-sub" v-else>点击查询产品完整生产链路</div>
        </div>
        <span class="trace-arrow">›</span>
      </div>
    </div>

    <!-- 下单区 -->
    <div class="order-card">
      <div class="qty-row">
        <span class="qty-label">购买数量</span>
        <div class="qty-ctrl">
          <button @click="qty = Math.max(1, qty - 1)">－</button>
          <span>{{ qty }}</span>
          <button @click="qty = Math.min(p.stock, qty + 1)">＋</button>
        </div>
        <span class="qty-total">小计：¥{{ (p.price * qty).toFixed(2) }}</span>
      </div>

      <button class="btn-order" @click="createOrder" :disabled="loading || p.stock === 0">
        <span v-if="loading" class="spinner-sm"></span>
        {{ p.stock === 0 ? '暂无库存' : loading ? '提交中...' : '立即下单' }}
      </button>

      <div v-if="msg" class="msg" :class="msgOk ? 'msg-ok' : 'msg-err'">{{ msg }}</div>
    </div>
  </div>

  <div v-else-if="loading404" class="not-found">商品不存在或已下架</div>

  <div v-else class="loading-wrap">
    <div class="spinner"></div>
    <p>加载中...</p>
  </div>
<!-- 全屏图片预览 -->
<div v-if="showPreview" class="img-preview" @click="closePreview">
  <img :src="previewUrl" class="img-preview-content" @click.stop />
  <span class="img-close">×</span>
</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'

const route      = useRoute()
const router     = useRouter()
const id         = Number(route.params.id)
const p          = ref(null)
const qty        = ref(1)
const loading    = ref(false)
const loading404 = ref(false)
const msg        = ref('')
const msgOk      = ref(true)
const batchNumber= ref('')   // 该商品对应的批次号

const EMOJI_MAP = {
  '粮油': '🌾', '水果': '🍎', '蔬菜': '🥬', '禽蛋': '🥚',
  '肉类': '🥩', '蜂产品': '🍯', '茶叶': '🍵', '豆制品': '🫘',
  '菌菇': '🍄', '干货': '🫙',
}
const categoryEmoji = (cat) => EMOJI_MAP[cat] || '🌿'
const showPreview = ref(false)
const previewUrl = ref('')

// 打开预览
function previewImage(url) {
  previewUrl.value = url
  showPreview.value = true
}

// 关闭预览
function closePreview() {
  showPreview.value = false
}

// 跳转溯源页面，如果有批次号则自动带上
function goTrace() {
  if (batchNumber.value) {
    router.push(`/trace?batch=${batchNumber.value}`)
  } else {
    router.push('/trace')
  }
}

async function load() {
  try {
    p.value = await request.get(`/api/products/${id}`)
    // 记录浏览行为
    request.post(`/api/products/${id}/view`).catch(() => {})
    // 获取该商品的批次号
    try {
      const res = await request.get('/api/batches', { params: { page_size: 50 } })
      const batch = (res.items || []).find(b => {
        // 通过商品名称匹配（因为 batches 接口返回 product_name）
        return b.product_name === p.value.name
      })
      if (batch) batchNumber.value = batch.batch_number
    } catch {}
  } catch (e) {
    loading404.value = true
  }
}

async function createOrder() {
  loading.value = true; msg.value = ''
  try {
    const res = await request.post('/api/orders', {
      items:            [{ product_id: id, quantity: qty.value }],
      receiver_name:    '默认收货人',
      receiver_phone:   '13800000000',
      receiver_address: '默认地址（可在个人资料完善）',
    })
    msg.value = '下单成功！正在跳转...'
    msgOk.value = true
    setTimeout(() => router.push(`/orders/${res.id || ''}`), 1200)
  } catch (e) {
    msg.value = '下单失败：' + (e.message || '请检查后端状态')
    msgOk.value = false
  } finally {
    loading.value = false
  }
}

onMounted(load)
onMounted(() => {
  load()

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      showPreview.value = false
    }
  })
})
</script>

<style scoped>
.detail-page { min-height: 100vh; background: var(--bg, #f5f7f2); padding-bottom: 32px; }
.top-bar { padding: 14px 16px; background: #fff; }
.back-btn { background: none; border: none; font-size: 15px; color: #4caf50; cursor: pointer; font-weight: 600; }

.hero-img-wrap { position: relative; width: 100%; height: 280px; background: #f1f8e9; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.hero-img { width: 100%; height: 100%; object-fit: cover; }
.hero-placeholder { font-size: 100px; }
.badge-organic { position: absolute; top: 14px; left: 14px; background: #4caf50; color: #fff; font-size: 13px; padding: 5px 12px; border-radius: 20px; font-weight: 700; }

.info-card { background: #fff; margin: 12px 16px 0; border-radius: 16px; padding: 18px; box-shadow: 0 1px 6px rgba(0,0,0,.06); }
.name-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
.name  { font-size: 20px; font-weight: 800; color: #1a1a1a; margin: 0; flex: 1; }
.price { font-size: 24px; font-weight: 800; color: #e53935; white-space: nowrap; }
.unit  { font-size: 13px; font-weight: 400; color: #aaa; }
.meta-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.tag-cat    { font-size: 12px; background: #e8f5e9; color: #2e7d32; padding: 4px 10px; border-radius: 12px; font-weight: 600; }
.tag-origin { font-size: 12px; color: #666; }
.tag-stock  { font-size: 12px; color: #aaa; }
.desc-section { background: #f9fafb; border-radius: 10px; padding: 14px; margin-bottom: 14px; }
.desc-title   { font-size: 13px; font-weight: 700; color: #333; margin-bottom: 8px; }
.desc-text    { font-size: 13px; color: #555; line-height: 1.8; }

.trace-hint { display: flex; align-items: center; gap: 10px; background: #e8f5e9; border-radius: 12px; padding: 12px 14px; cursor: pointer; }
.trace-hint:hover { background: #c8e6c9; }
.trace-hint > span:first-child { font-size: 20px; }
.trace-text { flex: 1; }
.trace-text > div:first-child { font-size: 14px; font-weight: 700; color: #2e7d32; }
.trace-sub { font-size: 12px; color: #66bb6a; margin-top: 2px; }
.trace-arrow { font-size: 22px; color: #4caf50; }

.order-card { background: #fff; margin: 12px 16px 0; border-radius: 16px; padding: 18px; box-shadow: 0 1px 6px rgba(0,0,0,.06); }
.qty-row { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
.qty-label { font-size: 14px; font-weight: 600; color: #333; }
.qty-ctrl { display: flex; align-items: center; gap: 12px; background: #f5f5f5; border-radius: 24px; padding: 4px 8px; }
.qty-ctrl button { width: 30px; height: 30px; border: none; background: #fff; border-radius: 50%; font-size: 18px; cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
.qty-ctrl span { font-size: 16px; font-weight: 800; min-width: 28px; text-align: center; }
.qty-total { font-size: 15px; font-weight: 700; color: #e53935; margin-left: auto; }

.btn-order { width: 100%; padding: 14px; background: linear-gradient(135deg, #4caf50, #388e3c); color: #fff; border: none; border-radius: 12px; font-size: 16px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-order:disabled { opacity: .6; cursor: not-allowed; }
.spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,.4); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.msg { margin-top: 12px; padding: 10px 14px; border-radius: 10px; font-size: 13px; text-align: center; }
.msg-ok  { background: #e8f5e9; color: #2e7d32; }
.msg-err { background: #ffebee; color: #c62828; }

.loading-wrap { display: flex; flex-direction: column; align-items: center; padding: 80px; color: #aaa; }
.spinner { width: 36px; height: 36px; border: 3px solid #e0e0e0; border-top-color: #4caf50; border-radius: 50%; animation: spin .7s linear infinite; margin-bottom: 12px; }
.not-found { text-align: center; padding: 80px; color: #aaa; font-size: 16px; }
/* 全屏预览 */
.img-preview {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  cursor: zoom-out;
}

/* 图片 */
.img-preview-content {
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  border-radius: 8px;
}

/* 关闭按钮 */
.img-close {
  position: absolute;
  top: 20px;
  right: 30px;
  font-size: 36px;
  color: #fff;
  cursor: pointer;
}
</style>