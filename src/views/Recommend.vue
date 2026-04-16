<template>
  <div class="rec-page">
    <div class="page-header">
      <h2>✨ 智能推荐</h2>
      <button class="refresh-btn" @click="load">刷新</button>
    </div>

    <div v-if="loading" class="loading-wrap">
      <div class="spinner"></div>
      <p>正在为你推荐...</p>
    </div>

    <template v-else>
      <div v-if="source" class="source-tip">
        {{ source === 'gnn-transformer' ? '🤖 AI个性化推荐' : '🔥 热门推荐' }}
      </div>

      <div v-if="items.length" class="rec-grid">
        <div class="rec-card" v-for="p in items" :key="p.id" @click="goDetail(p.id)">
          <div class="card-img-wrap">
            <img v-if="p.image_url" :src="p.image_url" :alt="p.name" class="card-img"
                 @error="e => e.target.style.display='none'" />
            <div v-else class="card-img-placeholder">{{ emoji(p.category) }}</div>
            <span v-if="p.organic_certified" class="badge-organic">🌿</span>
          </div>
          <div class="card-body">
            <div class="card-name">{{ p.name }}</div>
            <div class="card-reason">{{ p.reason }}</div>
            <div class="card-footer">
              <span class="card-price">¥{{ p.price }}/{{ p.unit }}</span>
              <span v-if="p.origin" class="card-origin">📍{{ p.origin }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty">
        <div>🌾</div>
        <p>暂无推荐，多浏览商品后推荐会更精准</p>
        <button @click="$router.push('/products')">去看看商品</button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'

const router  = useRouter()
const loading = ref(false)
const items   = ref([])
const source  = ref('')

const EMOJI = {'粮油':'🌾','水果':'🍎','蔬菜':'🥬','禽蛋':'🥚','肉类':'🥩',
  '蜂产品':'🍯','茶叶':'🍵','豆制品':'🫘','菌菇':'🍄','干货':'🫙'}
const emoji = cat => EMOJI[cat] || '🌿'

async function load() {
  loading.value = true
  items.value = []
  try {
    const res = await request.get('/api/recommendations/')
    items.value  = res.items || []
    source.value = res.source || ''
  } catch (e) {
    console.error('[Recommend]', e.message)
  } finally {
    loading.value = false
  }
}

const goDetail = id => router.push(`/products/${id}`)
onMounted(load)
</script>

<style scoped>
.rec-page { padding: 14px 14px 80px; background: var(--bg, #f5f7f2); min-height: 100vh; }
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.page-header h2 { font-size: 18px; font-weight: 800; margin: 0; }
.refresh-btn { padding: 7px 16px; background: #e8f5e9; color: #2e7d32; border: none; border-radius: 16px; font-size: 13px; cursor: pointer; }

.loading-wrap { display: flex; flex-direction: column; align-items: center; padding: 60px; color: #aaa; }
.spinner { width: 32px; height: 32px; border: 3px solid #e0e0e0; border-top-color: #4caf50; border-radius: 50%; animation: spin .7s linear infinite; margin-bottom: 10px; }
@keyframes spin { to { transform: rotate(360deg); } }

.source-tip { font-size: 13px; color: #888; margin-bottom: 12px; }

.rec-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
@media (min-width: 480px) { .rec-grid { grid-template-columns: repeat(3, 1fr); } }

.rec-card { background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.07); cursor: pointer; transition: transform .15s; }
.rec-card:hover { transform: translateY(-3px); }

.card-img-wrap { position: relative; padding-top: 100%; background: #f1f8e9; overflow: hidden; }
.card-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }
.card-img-placeholder { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 48px; }
.badge-organic { position: absolute; top: 6px; left: 6px; background: rgba(76,175,80,.9); color: #fff; font-size: 12px; padding: 2px 6px; border-radius: 8px; }

.card-body { padding: 10px 12px 12px; }
.card-name   { font-size: 14px; font-weight: 800; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-reason { font-size: 11px; color: #4caf50; margin-bottom: 8px; }
.card-footer { display: flex; align-items: center; justify-content: space-between; }
.card-price  { font-size: 14px; font-weight: 800; color: #e53935; }
.card-origin { font-size: 11px; color: #bbb; }

.empty { text-align: center; padding: 60px 20px; color: #aaa; }
.empty div { font-size: 48px; margin-bottom: 12px; }
.empty button { margin-top: 14px; padding: 10px 24px; background: #4caf50; color: #fff; border: none; border-radius: 20px; font-size: 14px; cursor: pointer; }
</style>