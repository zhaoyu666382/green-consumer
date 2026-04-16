<template>
  <div id="app-root">
    <RouterView />
    <!-- 底部导航栏：仅登录后显示 -->
    <nav v-if="isAuth" class="bottom-nav">
      <router-link to="/home"        class="nav-item" active-class="active"><span class="icon">🏠</span><span class="label">首页</span></router-link>
      <router-link to="/products"    class="nav-item" active-class="active"><span class="icon">🛒</span><span class="label">商品</span></router-link>
      <router-link to="/recommend"   class="nav-item" active-class="active"><span class="icon">⭐</span><span class="label">推荐</span></router-link>
      <router-link to="/orders"      class="nav-item" active-class="active"><span class="icon">📦</span><span class="label">订单</span></router-link>
      <router-link to="/trace"       class="nav-item" active-class="active"><span class="icon">🔗</span><span class="label">溯源</span></router-link>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'

const route = useRoute()
const noNavRoutes = ['/login', '/register']
const isAuth = computed(() => !noNavRoutes.includes(route.path))
</script>

<style>
/* ── 全局 CSS 变量（三端统一绿色主题）── */
:root {
  --primary:    #4caf50;
  --primary-2:  #388e3c;
  --primary-light: #e8f5e9;
  --primary-mid:   #a5d6a7;
  --danger:     #e53935;
  --warning:    #f57c00;
  --muted:      #64748b;
  --border:     #e2e8f0;
  --bg:         #f5f7f2;
  --card:       #ffffff;
  --text:       #1a1a1a;
  --shadow:     0 4px 24px rgba(0,0,0,0.08);
  --radius:     14px;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
  line-height: 1.5;
}

#app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ── 底部导航栏 ── */
.bottom-nav {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  height: 60px;
  background: #fff;
  border-top: 1px solid var(--border);
  display: flex;
  z-index: 100;
  box-shadow: 0 -2px 12px rgba(0,0,0,0.06);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  text-decoration: none;
  color: #aaa;
  transition: color .15s;
  padding-bottom: env(safe-area-inset-bottom, 0);
}
.nav-item .icon  { font-size: 20px; line-height: 1; }
.nav-item .label { font-size: 10px; }
.nav-item.active { color: var(--primary); }
.nav-item.active .icon { transform: scale(1.15); }

/* 底部留出底栏高度 */
#app-root > :first-child { padding-bottom: 68px; }
</style>