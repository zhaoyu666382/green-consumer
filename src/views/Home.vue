<template>
  <div class="home">
    <!-- 顶部 Banner -->
    <div class="banner">
      <div class="banner-inner">
        <div class="banner-logo">🌿</div>
        <div class="banner-text">
          <div class="banner-title">绿色食品交易平台</div>
          <div class="banner-sub">你好，{{ username }} 👋</div>
        </div>
        <button class="logout-btn" @click="logout">退出</button>
      </div>
      <!-- 统计栏 -->
      <div class="stats-row">
        <div class="stat-item">
          <div class="stat-num">12+</div>
          <div class="stat-label">绿色商品</div>
        </div>
        <div class="stat-item">
          <div class="stat-num">100%</div>
          <div class="stat-label">区块链存证</div>
        </div>
        <div class="stat-item">
          <div class="stat-num">3</div>
          <div class="stat-label">角色端</div>
        </div>
      </div>
    </div>

    <!-- 功能入口卡片 -->
    <div class="section-title">功能入口</div>
    <div class="grid">
      <div class="card" v-for="f in features" :key="f.path" @click="go(f.path)">
        <div class="card-icon">{{ f.icon }}</div>
        <div class="card-info">
          <div class="card-title">{{ f.title }}</div>
          <div class="card-desc">{{ f.desc }}</div>
        </div>
        <div class="card-arrow">›</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref(localStorage.getItem('username') || '用户')

const features = [
  { icon: '🛒', title: '产品浏览',   desc: '分类搜索、查看详情、立即下单',       path: '/products'   },
  { icon: '⭐', title: '智能推荐',   desc: '基于浏览/购买历史的个性化推荐',       path: '/recommend'  },
  { icon: '🔗', title: '区块链溯源', desc: '输入批次号查询溯源链路与链完整性',    path: '/trace'      },
  { icon: '📦', title: '订单管理',   desc: '支付、取消、确认收货、查看物流',      path: '/orders'     },
  { icon: '🐛', title: '病虫害识别', desc: '上传图片识别病虫害并获取防治建议',    path: '/pest'       },
  { icon: '🌾', title: '农旅融合',   desc: '农场认养、直播入口与体验活动',        path: '/agritourism'},
]

const go = (path) => router.push(path)

const logout = () => {
  ['token','isLogin','userRole','username'].forEach(k => localStorage.removeItem(k))
  router.push('/login')
}
</script>

<style scoped>
.home { min-height: 100vh; background: var(--bg); }

/* Banner */
.banner {
  background: linear-gradient(135deg, #2e7d32, #4caf50, #66bb6a);
  padding: 20px 20px 0;
  color: #fff;
  border-radius: 0 0 24px 24px;
}
.banner-inner {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.banner-logo {
  font-size: 36px;
  background: rgba(255,255,255,.2);
  border-radius: 12px;
  width: 52px; height: 52px;
  display: flex; align-items: center; justify-content: center;
}
.banner-text { flex: 1; }
.banner-title { font-size: 17px; font-weight: 800; letter-spacing: .5px; }
.banner-sub   { font-size: 13px; opacity: .85; margin-top: 3px; }
.logout-btn {
  background: rgba(255,255,255,.2);
  border: 1px solid rgba(255,255,255,.4);
  color: #fff;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
}

/* 统计栏 */
.stats-row {
  display: flex;
  background: rgba(255,255,255,.15);
  border-radius: 14px 14px 0 0;
  overflow: hidden;
}
.stat-item {
  flex: 1;
  text-align: center;
  padding: 14px 0;
  border-right: 1px solid rgba(255,255,255,.2);
}
.stat-item:last-child { border-right: none; }
.stat-num   { font-size: 20px; font-weight: 800; }
.stat-label { font-size: 11px; opacity: .8; margin-top: 2px; }

/* 功能入口 */
.section-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
  padding: 18px 16px 10px;
}

.grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 16px;
}

.card {
  background: var(--card);
  border-radius: var(--radius);
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  box-shadow: 0 1px 6px rgba(0,0,0,.05);
  transition: transform .12s, box-shadow .12s;
}
.card:hover { transform: translateY(-1px); box-shadow: var(--shadow); }
.card:active { transform: scale(.99); }

.card-icon {
  font-size: 28px;
  width: 48px; height: 48px;
  background: var(--primary-light);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.card-info { flex: 1; }
.card-title { font-size: 15px; font-weight: 700; color: var(--text); }
.card-desc  { font-size: 12px; color: var(--muted); margin-top: 3px; }
.card-arrow { font-size: 22px; color: #ccc; }

/* 说明 */
.notice {
  margin: 16px 16px 0;
  background: var(--primary-light);
  border: 1px solid var(--primary-mid);
  border-radius: var(--radius);
  padding: 12px 14px;
  font-size: 12px;
  color: #2e7d32;
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.notice-icon { flex-shrink: 0; }
</style>