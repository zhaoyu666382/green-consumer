<template>
  <div class="page">
    <h2>订单管理</h2>
    <p class="desc">支持：支付、取消、确认收货、查看订单详情。</p>

    <button class="primary" @click="load" :disabled="loading">{{ loading ? '加载中...' : '刷新订单' }}</button>
    <div v-if="msg" class="msg">{{ msg }}</div>

    <div v-if="items.length" class="list">
      <div v-for="o in items" :key="o.id" class="card">
        <div class="row">
          <div>
            <div class="t">订单号：{{ o.order_number }}</div>
            <div class="muted">金额：￥{{ o.total_amount }} · 状态：{{ statusCN(o.status) }}</div>
          </div>
          <button class="ghost" @click="go(o.id)">详情</button>
        </div>

        <div class="ops">
          <button v-if="o.status==='pending'" @click="pay(o.id)">支付（模拟）</button>
          <button v-if="o.status==='pending' || o.status==='paid'" class="danger" @click="cancel(o.id)">取消</button>
          <button v-if="o.status==='shipped'" @click="confirm(o.id)">确认收货</button>
        </div>

        <div v-if="o.tracking_number" class="muted">物流：{{ o.shipping_company }} / {{ o.tracking_number }}</div>
      </div>
    </div>

    <div v-else class="empty">暂无订单。你可以去“产品详情”页面下单。</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'

const router = useRouter()
const items = ref([])
const loading = ref(false)
const msg = ref('')

const statusCN = (s) => {
  const m = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    delivered: '已送达',
    completed: '已完成',
    cancelled: '已取消'
  }
  return m[s] || s
}

const go = (id) => router.push(`/orders/${id}`)

const load = async () => {
  loading.value = true
  msg.value = ''
  try {
    const res = await request.get('/api/orders/mine')
    items.value = res || []
  } catch (e) {
    msg.value = '加载失败：请检查后端状态'
    console.error(e)
  } finally {
    loading.value = false
  }
}

const pay = async (id) => {
  await request.post(`/api/orders/${id}/pay`)
  msg.value = '支付成功（模拟）'
  load()
}

const cancel = async (id) => {
  await request.post(`/api/orders/${id}/cancel`)
  msg.value = '已取消'
  load()
}

const confirm = async (id) => {
  await request.post(`/api/orders/${id}/confirm`)
  msg.value = '已确认收货'
  load()
}

onMounted(load)
</script>

<style scoped>
.page{ padding:16px; max-width:980px; margin:0 auto; }
.desc{ color:#64748b; margin: 6px 0 12px; }
.primary{ padding:10px 12px; border:0; border-radius:10px; background:#0ea5e9; color:#fff; cursor:pointer; }
.list{ margin-top:12px; display:flex; flex-direction:column; gap:10px; }
.card{ border:1px solid #e2e8f0; border-radius:14px; padding:12px; background:#fff; }
.row{ display:flex; justify-content:space-between; gap:10px; align-items:flex-start; flex-wrap:wrap; }
.t{ font-weight:900; }
.muted{ margin-top:6px; color:#64748b; font-size:13px; }
.ops{ margin-top:10px; display:flex; gap:10px; flex-wrap:wrap; }
.ops button{ padding:8px 12px; border:0; border-radius:10px; background:#22c55e; color:#fff; cursor:pointer; }
.ghost{ padding:8px 12px; border-radius:10px; border:1px solid #cbd5e1; background:#fff; cursor:pointer; color:#0f172a; }
.danger{ background:#ef4444 !important; }
.msg{ margin-top:10px; color:#0f172a; }
.empty{ margin-top:12px; color:#94a3b8; }
</style>
