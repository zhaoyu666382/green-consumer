<template>
  <div class="trace-page">
    <div class="top-bar">
      <button class="back-btn" @click="$router.back()">← 返回</button>
      <h2>区块链溯源</h2>
    </div>

    <div class="desc">输入批次编号，查询农产品从种植到销售的完整溯源记录，每条记录均经区块链存证，不可篡改。</div>

    <!-- 搜索框 -->
    <div class="search-box">
      <input v-model="batchNo" placeholder="输入批次编号（如：BN20240601001）" @keyup.enter="query" />
      <button @click="query" :disabled="querying">{{ querying ? '查询中...' : '查询' }}</button>
    </div>

    <div v-if="err" class="err-tip">{{ err }}</div>

    <template v-if="data">
      <!-- 商品信息 -->
      <div class="product-card">
        <div class="product-name">{{ data.product?.name }}</div>
        <div class="product-meta">
          产地：{{ data.product?.origin || '未知' }} ·
          批次：{{ data.batch?.batch_number }}
        </div>
        <div class="chain-badge" :class="data.chain_valid ? 'badge-ok' : 'badge-err'">
          {{ data.chain_valid ? '✅ 区块链验证通过，数据真实可信' : '❌ 链完整性异常，请谨慎' }}
        </div>
      </div>

      <!-- 溯源时间线 -->
      <div class="timeline-card">
        <div class="tl-title">溯源时间线（共 {{ data.events.length }} 个环节）</div>
        <div class="timeline">
          <div v-for="(e, i) in data.events" :key="e.id" class="tl-item">
            <div class="tl-left">
              <div class="tl-dot" :class="i===data.events.length-1?'dot-end':''"></div>
              <div class="tl-line" v-if="i<data.events.length-1"></div>
            </div>
            <div class="tl-content">
              <div class="tl-type">{{ e.event_type }}</div>
              <div class="tl-time">{{ e.event_time?.slice(0,16).replace('T',' ') }}</div>
              <div v-if="e.location" class="tl-loc">📍 {{ e.location }}</div>
              <div v-if="e.description" class="tl-desc">{{ e.description }}</div>
              <div v-if="e.blockchain_hash" class="tl-hash">
                ⛓ 链上存证：{{ e.blockchain_hash.slice(0,20) }}...
              </div>
            </div>
          </div>
          <div v-if="!data.events.length" class="empty">该批次暂无溯源记录</div>
        </div>
      </div>

      <!-- 链信息 -->
      <div class="chain-info">
        链上区块：{{ data.chain_blocks }} 个 · 平台总区块：{{ data.total_blocks }} 个
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import request from '@/utils/request'

const route   = useRoute()
const batchNo = ref(route.query.batch || '')
const querying= ref(false)
const data    = ref(null)
const err     = ref('')

async function query() {
  if (!batchNo.value.trim()) { err.value = '请输入批次编号'; return }
  querying.value = true; err.value = ''; data.value = null
  try { data.value = await request.get(`/api/trace/timeline/${batchNo.value.trim()}`) }
  catch(e) { err.value = `批次 "${batchNo.value}" 不存在，请检查编号是否正确` }
  finally { querying.value = false }
}

onMounted(() => { if (batchNo.value) query() })
</script>

<style scoped>
.trace-page { min-height: 100vh; background: var(--bg, #f5f7f2); padding-bottom: 40px; }
.top-bar { display: flex; align-items: center; gap: 12px; padding: 16px 20px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.07); position: sticky; top: 0; z-index: 10; }
.top-bar h2 { margin: 0; font-size: 18px; font-weight: 800; }
.back-btn { background: none; border: none; font-size: 15px; color: #4caf50; cursor: pointer; }
.desc { padding: 14px 20px; font-size: 13px; color: #888; line-height: 1.6; }
.search-box { display: flex; gap: 10px; padding: 0 16px 16px; }
.search-box input { flex: 1; padding: 12px 14px; border: 1px solid #ddd; border-radius: 12px; font-size: 14px; outline: none; }
.search-box input:focus { border-color: #4caf50; }
.search-box button { padding: 12px 20px; background: #4caf50; color: #fff; border: none; border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap; }
.search-box button:disabled { opacity: .6; cursor: not-allowed; }
.err-tip { margin: 0 16px 12px; color: #e53935; font-size: 13px; }

.product-card { margin: 0 16px 12px; background: #fff; border-radius: 14px; padding: 16px; box-shadow: 0 1px 6px rgba(0,0,0,.06); }
.product-name { font-size: 18px; font-weight: 800; margin-bottom: 6px; }
.product-meta { font-size: 13px; color: #888; margin-bottom: 10px; }
.chain-badge  { font-size: 13px; font-weight: 600; padding: 8px 14px; border-radius: 10px; display: inline-block; }
.badge-ok  { background: #e8f5e9; color: #2e7d32; }
.badge-err { background: #ffebee; color: #c62828; }

.timeline-card { margin: 0 16px 12px; background: #fff; border-radius: 14px; padding: 18px; box-shadow: 0 1px 6px rgba(0,0,0,.06); }
.tl-title { font-size: 14px; font-weight: 700; margin-bottom: 16px; }
.timeline  { display: flex; flex-direction: column; }
.tl-item   { display: flex; gap: 14px; }
.tl-left   { display: flex; flex-direction: column; align-items: center; width: 18px; flex-shrink: 0; }
.tl-dot    { width: 14px; height: 14px; border-radius: 50%; background: #4caf50; border: 2px solid #fff; box-shadow: 0 0 0 2px #4caf50; flex-shrink: 0; }
.dot-end   { background: #1565c0; box-shadow: 0 0 0 2px #1565c0; }
.tl-line   { flex: 1; width: 2px; background: #e0e0e0; margin-top: 4px; min-height: 20px; }
.tl-content { flex: 1; padding-bottom: 18px; }
.tl-type   { font-size: 15px; font-weight: 800; margin-bottom: 4px; }
.tl-time   { font-size: 12px; color: #aaa; margin-bottom: 4px; }
.tl-loc    { font-size: 13px; color: #555; margin-bottom: 4px; }
.tl-desc   { font-size: 13px; color: #666; line-height: 1.6; margin-bottom: 4px; }
.tl-hash   { font-size: 11px; color: #aaa; font-family: monospace; }
.empty     { text-align: center; padding: 30px; color: #bbb; }
.chain-info { text-align: center; font-size: 12px; color: #bbb; padding: 8px; }
</style>