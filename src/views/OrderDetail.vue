<template>
  <div class="page" v-if="o">
    <div class="top">
      <div>
        <h2>订单详情</h2>
        <div class="muted">订单号：{{ o.order_number }}</div>
      </div>
      <button class="ghost" @click="back">返回</button>
    </div>

    <div class="card">
      <div><b>状态：</b>{{ statusCN(o.status) }}</div>
      <div><b>金额：</b>￥{{ o.total_amount }}</div>
      <div class="muted"><b>收货：</b>{{ o.receiver_name }} / {{ o.receiver_phone }} / {{ o.receiver_address }}</div>
      <div v-if="o.tracking_number" class="muted"><b>物流：</b>{{ o.shipping_company }} / {{ o.tracking_number }}</div>
    </div>

    <div class="ops">
      <button v-if="o.status==='pending'" @click="pay">支付（模拟）</button>
      <button v-if="o.status==='pending' || o.status==='paid'" class="danger" @click="cancel">取消</button>
      <button v-if="o.status==='shipped'" @click="confirm">确认收货</button>
    </div>

    <div v-if="msg" class="msg">{{ msg }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'

const route = useRoute()
const router = useRouter()
const id = Number(route.params.id)

const o = ref(null)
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

const back = () => router.push('/orders')

const load = async () => {
  o.value = await request.get(`/api/orders/${id}`)
}

const pay = async () => {
  await request.post(`/api/orders/${id}/pay`)
  msg.value = '支付成功（模拟）'
  load()
}

const cancel = async () => {
  await request.post(`/api/orders/${id}/cancel`)
  msg.value = '已取消'
  load()
}

const confirm = async () => {
  await request.post(`/api/orders/${id}/confirm`)
  msg.value = '已确认收货'
  load()
}

onMounted(load)
</script>

<style scoped>
.page{ padding:16px; max-width:860px; margin:0 auto; }
.top{ display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; align-items:flex-start; }
.card{ margin-top:12px; border:1px solid #e2e8f0; border-radius:14px; padding:12px; background:#fff; }
.muted{ margin-top:6px; color:#64748b; font-size:13px; }
.ops{ margin-top:12px; display:flex; gap:10px; flex-wrap:wrap; }
.ops button{ padding:8px 12px; border:0; border-radius:10px; background:#22c55e; color:#fff; cursor:pointer; }
.ghost{ padding:8px 12px; border-radius:10px; border:1px solid #cbd5e1; background:#fff; cursor:pointer; color:#0f172a; }
.danger{ background:#ef4444 !important; }
.msg{ margin-top:10px; color:#0f172a; }
</style>
