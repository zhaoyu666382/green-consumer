<template>
  <div class="products-page">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <div class="search-input-wrap">
        <span>🔍</span>
        <input v-model="q" placeholder="搜索商品名称或分类" @keyup.enter="load(1)" />
        <button v-if="q" @click="q='';load(1)" class="clear-btn">✕</button>
      </div>
      <select v-model="category" @change="load(1)">
        <option value="">全部</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <!-- 统计 -->
    <div class="result-bar">
      <span class="result-count">共 {{ total }} 件绿色食品</span>
      <div class="filter-tags">
        <span v-if="category" class="active-tag" @click="category='';load(1)">{{ category }} ✕</span>
      </div>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="loading-wrap">
      <div class="spinner"></div>
      <p>正在加载...</p>
    </div>

    <!-- 商品网格 -->
    <div v-else-if="items.length" class="grid">
      <div class="card" v-for="p in items" :key="p.id" @click="goDetail(p.id)">
        <div class="card-img-wrap">
          <img v-if="p.image_url" :src="p.image_url" :alt="p.name" class="card-img"
               @error="onImgError($event, p)" />
          <div v-else class="card-img-placeholder">{{ emoji(p.category) }}</div>
          <span v-if="p.organic_certified" class="badge-organic">🌿 有机</span>
        </div>
        <div class="card-body">
          <div class="card-name">{{ p.name }}</div>
          <div class="card-meta">
            <span v-if="p.category" class="tag-cat">{{ p.category }}</span>
            <span v-if="p.origin" class="tag-origin">📍{{ p.origin }}</span>
          </div>
          <p v-if="p.description" class="card-desc">{{ p.description }}</p>
          <div class="card-footer">
            <div class="card-price">¥{{ p.price }}<span class="unit">/{{ p.unit }}</span></div>
            <div class="card-stock">库存{{ p.stock }}</div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty">
      <div class="empty-icon">🌿</div>
      <p>暂无符合条件的商品</p>
      <button class="reset-btn" @click="q='';category='';load(1)">查看全部商品</button>
    </div>

    <!-- 分页 -->
    <div class="pager" v-if="pages > 1">
      <button @click="load(page-1)" :disabled="page<=1">‹ 上一页</button>
      <span>{{ page }} / {{ pages }}</span>
      <button @click="load(page+1)" :disabled="page>=pages">下一页 ›</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'

const router = useRouter()
const loading = ref(false)
const q = ref('')
const category = ref('')
const categories = ref([])
const items = ref([])
const page = ref(1)
const pageSize = 12
const total = ref(0)
const pages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

const EMOJI = {'粮油':'🌾','水果':'🍎','蔬菜':'🥬','禽蛋':'🥚','肉类':'🥩',
  '蜂产品':'🍯','茶叶':'🍵','豆制品':'🫘','菌菇':'🍄','干货':'🫙'}
const emoji = cat => EMOJI[cat] || '🌿'

function onImgError(e, p) {
  e.target.style.display = 'none'
  e.target.nextElementSibling && (e.target.nextElementSibling.style.display = 'flex')
}

async function loadCategories() {
  try {
    const res = await request.get('/api/products/categories')
    categories.value = res.items || []
  } catch {}
}

async function load(p = 1) {
  loading.value = true
  page.value = p
  try {
    const res = await request.get('/api/products', {
      params: { q: q.value || undefined, category: category.value || undefined,
                page: p, page_size: pageSize }
    })
    items.value = res.items || []
    total.value = res.page?.total || 0
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const goDetail = id => router.push(`/products/${id}`)
onMounted(async () => { await loadCategories(); await load(1) })
</script>

<style scoped>
.products-page { padding: 12px 14px 80px; background: var(--bg, #f5f7f2); min-height: 100vh; }

/* 搜索栏 */
.search-bar { display: flex; gap: 8px; margin-bottom: 10px; }
.search-input-wrap { flex: 1; display: flex; align-items: center; background: #fff; border: 1.5px solid #e0e0e0; border-radius: 24px; padding: 0 14px; gap: 8px; transition: border-color .2s; }
.search-input-wrap:focus-within { border-color: #4caf50; }
.search-input-wrap input { flex: 1; border: none; outline: none; font-size: 14px; padding: 10px 0; background: transparent; }
.clear-btn { background: none; border: none; color: #aaa; cursor: pointer; font-size: 14px; padding: 0; }
select { padding: 0 12px; border: 1.5px solid #e0e0e0; border-radius: 24px; font-size: 13px; background: #fff; outline: none; min-width: 70px; }

/* 统计栏 */
.result-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.result-count { font-size: 13px; color: #888; }
.filter-tags { display: flex; gap: 6px; }
.active-tag { font-size: 12px; background: #e8f5e9; color: #2e7d32; padding: 3px 10px; border-radius: 12px; cursor: pointer; }

/* 加载 */
.loading-wrap { display: flex; flex-direction: column; align-items: center; padding: 60px; color: #aaa; }
.spinner { width: 32px; height: 32px; border: 3px solid #e0e0e0; border-top-color: #4caf50; border-radius: 50%; animation: spin .7s linear infinite; margin-bottom: 10px; }
@keyframes spin { to { transform: rotate(360deg); } }

/* 商品网格 */
.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
@media (min-width: 480px) { .grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 768px) { .grid { grid-template-columns: repeat(4, 1fr); } }

.card { background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.07); cursor: pointer; transition: transform .15s, box-shadow .15s; }
.card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,.12); }
.card:active { transform: scale(.98); }

/* 图片区 */
.card-img-wrap { position: relative; padding-top: 100%; background: #f1f8e9; overflow: hidden; }
.card-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .3s; }
.card:hover .card-img { transform: scale(1.05); }
.card-img-placeholder { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 48px; }
.badge-organic { position: absolute; top: 8px; left: 8px; background: rgba(76,175,80,.9); color: #fff; font-size: 11px; padding: 2px 7px; border-radius: 10px; font-weight: 600; backdrop-filter: blur(4px); }

/* 信息区 */
.card-body { padding: 10px 12px 12px; }
.card-name { font-size: 14px; font-weight: 800; color: #1a1a1a; margin-bottom: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-meta { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; }
.tag-cat    { font-size: 11px; background: #e8f5e9; color: #2e7d32; padding: 2px 7px; border-radius: 8px; }
.tag-origin { font-size: 11px; color: #aaa; }
.card-desc  { font-size: 12px; color: #888; line-height: 1.5; margin-bottom: 8px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-footer { display: flex; align-items: center; justify-content: space-between; }
.card-price { font-size: 16px; font-weight: 800; color: #e53935; }
.unit       { font-size: 11px; font-weight: 400; color: #bbb; }
.card-stock { font-size: 11px; color: #ccc; }

/* 空态 */
.empty { text-align: center; padding: 60px 20px; }
.empty-icon { font-size: 56px; margin-bottom: 12px; }
.empty p { color: #aaa; margin-bottom: 14px; }
.reset-btn { padding: 10px 24px; background: #4caf50; color: #fff; border: none; border-radius: 20px; font-size: 14px; cursor: pointer; }

/* 分页 */
.pager { display: flex; align-items: center; justify-content: center; gap: 16px; padding: 20px 0 8px; }
.pager button { padding: 9px 20px; background: #4caf50; color: #fff; border: none; border-radius: 20px; font-size: 13px; font-weight: 600; cursor: pointer; }
.pager button:disabled { opacity: .4; cursor: not-allowed; }
.pager span { font-size: 14px; color: #888; }
</style>