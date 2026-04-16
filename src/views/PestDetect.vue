<template>
  <div class="pest-page">
    <div class="top-bar">
      <button class="back-btn" @click="$router.back()">← 返回</button>
      <h2>🐛 病虫害识别</h2>
    </div>

    <!-- 上传区域 -->
    <div class="upload-card">
      <div class="upload-area" @click="triggerUpload" :class="{ 'has-img': previewUrl }">
        <img v-if="previewUrl" :src="previewUrl" class="preview-img" />
        <div v-else class="upload-placeholder">
          <div class="upload-icon">📷</div>
          <div class="upload-text">点击上传作物图片</div>
          <div class="upload-hint">支持 JPG / PNG，建议拍摄叶片正面</div>
        </div>
      </div>
      <input ref="fileInput" type="file" accept="image/*" @change="onFileChange" style="display:none" />
      <button class="btn-detect" @click="detect" :disabled="!file || detecting">
        <span v-if="detecting" class="spinner-sm"></span>
        {{ detecting ? '识别中，请稍候...' : '🔍 开始识别' }}
      </button>
    </div>

    <!-- 识别结果 -->
    <div v-if="result" class="result-card">
      <div class="result-title">识别结果</div>

      <!-- 病害名称 + 置信度 -->
      <div class="result-main">
        <div class="disease-name">{{ result.predicted }}</div>
        <div class="confidence-row">
          <span class="conf-label">置信度</span>
          <div class="conf-bar-wrap">
            <div class="conf-bar" :style="{ width: (result.confidence * 100).toFixed(0) + '%',
              background: result.confidence > 0.8 ? '#4caf50' : result.confidence > 0.6 ? '#ff9800' : '#f44336' }">
            </div>
          </div>
          <span class="conf-pct">{{ (result.confidence * 100).toFixed(1) }}%</span>
        </div>
      </div>

      <!-- 严重程度 -->
      <div class="result-level">
        <span class="level-label">严重程度：</span>
        <span class="level-badge" :class="{
          'level-none':   result.level === '无',
          'level-light':  result.level === '轻度',
          'level-medium': result.level === '中度',
          'level-heavy':  result.level === '严重',
          'level-unknown': !['无','轻度','中度','严重'].includes(result.level)
        }">{{ result.level }}</span>
      </div>

      <!-- 病害描述 -->
      <div v-if="result.description" class="result-section">
        <div class="section-title">📋 病害描述</div>
        <div class="section-body">{{ result.description }}</div>
      </div>

      <!-- 防治建议 -->
      <div v-if="result.advice" class="result-section advice-section">
        <div class="section-title">💊 防治建议</div>
        <div class="section-body">{{ result.advice }}</div>
      </div>

      <!-- 识别来源 -->
      <div class="result-source">
        识别引擎：{{ sourceLabel(result.source) }}
      </div>
    </div>

    <!-- 历史记录 -->
    <div class="history-section">
      <div class="history-title">历史识别记录</div>
      <div v-if="history.length" class="history-list">
        <div v-for="h in history" :key="h.id" class="history-item">
          <div class="h-name">{{ h.predicted }}</div>
          <div class="h-meta">
            置信度 {{ (h.confidence * 100).toFixed(1) }}% ·
            {{ h.created_at?.slice(0, 10) }}
          </div>
          <div v-if="h.advice" class="h-advice">{{ h.advice.slice(0, 50) }}...</div>
        </div>
      </div>
      <div v-else class="empty-history">暂无识别记录</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'

const fileInput = ref(null)
const file      = ref(null)
const previewUrl= ref('')
const detecting = ref(false)
const result    = ref(null)
const history   = ref([])

const sourceLabel = (s) => ({
  'efficientnet-b0':          'EfficientNet-B0（本地训练模型）',
  'efficientnet-b0（本地训练）': 'EfficientNet-B0（本地训练模型）',
  'qwen-vl':                  '通义千问 Qwen-VL（视觉大模型）',
  'qwen-vl-raw':              '通义千问 Qwen-VL（原始输出）',
  'rule-engine':              '规则引擎（关键词匹配）',
  'error':                    '识别失败',
}[s] || s || '未知')

function triggerUpload() { fileInput.value?.click() }

function onFileChange(e) {
  const f = e.target.files?.[0]
  if (!f) return
  file.value = f
  previewUrl.value = URL.createObjectURL(f)
  result.value = null
}

async function detect() {
  if (!file.value || detecting.value) return
  detecting.value = true
  result.value    = null
  try {
    const form = new FormData()
    form.append('file', file.value)
    result.value = await request.post('/api/pest/detect', form)
    loadHistory()
  } catch (e) {
    result.value = {
      predicted:   '识别请求失败',
      confidence:  0,
      level:       '未知',
      advice:      '请检查后端是否启动，或网络是否正常。',
      description: e.message || '请求失败',
      source:      'error',
    }
  } finally {
    detecting.value = false
  }
}

async function loadHistory() {
  try {
    const res = await request.get('/api/pest/history')
    history.value = res.items || []
  } catch {}
}

onMounted(loadHistory)
</script>

<style scoped>
.pest-page { min-height: 100vh; background: var(--bg, #f5f7f2); padding-bottom: 40px; }
.top-bar { display: flex; align-items: center; gap: 12px; padding: 16px 20px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.07); position: sticky; top: 0; z-index: 10; }
.top-bar h2 { margin: 0; font-size: 18px; font-weight: 800; }
.back-btn { background: none; border: none; font-size: 15px; color: #4caf50; cursor: pointer; }

/* 上传区 */
.upload-card { margin: 14px 16px 0; background: #fff; border-radius: 16px; padding: 16px; box-shadow: 0 1px 6px rgba(0,0,0,.06); }
.upload-area { border: 2px dashed #c8e6c9; border-radius: 12px; min-height: 200px; display: flex; align-items: center; justify-content: center; cursor: pointer; overflow: hidden; transition: border-color .15s; }
.upload-area.has-img { border-style: solid; }
.upload-area:hover { border-color: #4caf50; }
.preview-img { width: 100%; max-height: 280px; object-fit: contain; }
.upload-placeholder { text-align: center; padding: 30px; }
.upload-icon { font-size: 48px; margin-bottom: 10px; }
.upload-text { font-size: 16px; font-weight: 700; color: #333; margin-bottom: 6px; }
.upload-hint { font-size: 12px; color: #aaa; }
.btn-detect { width: 100%; margin-top: 12px; padding: 13px; background: linear-gradient(135deg, #4caf50, #388e3c); color: #fff; border: none; border-radius: 12px; font-size: 15px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-detect:disabled { opacity: .6; cursor: not-allowed; }
.spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,.4); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* 结果卡 */
.result-card { margin: 12px 16px 0; background: #fff; border-radius: 16px; padding: 18px; box-shadow: 0 1px 6px rgba(0,0,0,.06); }
.result-title { font-size: 14px; font-weight: 700; color: #888; margin-bottom: 14px; }
.result-main { margin-bottom: 14px; }
.disease-name { font-size: 22px; font-weight: 800; color: #1a1a1a; margin-bottom: 10px; }
.confidence-row { display: flex; align-items: center; gap: 10px; }
.conf-label { font-size: 12px; color: #888; flex-shrink: 0; }
.conf-bar-wrap { flex: 1; height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
.conf-bar { height: 100%; border-radius: 4px; transition: width .4s; }
.conf-pct { font-size: 13px; font-weight: 700; flex-shrink: 0; }

.result-level { margin-bottom: 14px; display: flex; align-items: center; gap: 8px; }
.level-label { font-size: 13px; color: #555; }
.level-badge { font-size: 13px; font-weight: 700; padding: 4px 12px; border-radius: 12px; }
.level-none    { background: #e8f5e9; color: #2e7d32; }
.level-light   { background: #fff8e1; color: #f57f17; }
.level-medium  { background: #fff3e0; color: #e65100; }
.level-heavy   { background: #ffebee; color: #c62828; }
.level-unknown { background: #f5f5f5; color: #888; }

.result-section { background: #f9fafb; border-radius: 10px; padding: 14px; margin-bottom: 12px; }
.advice-section { background: #f1f8e9; }
.section-title { font-size: 13px; font-weight: 700; color: #333; margin-bottom: 8px; }
.section-body  { font-size: 13px; color: #555; line-height: 1.8; }
.result-source { font-size: 11px; color: #bbb; text-align: right; margin-top: 4px; }

/* 历史 */
.history-section { margin: 12px 16px 0; }
.history-title { font-size: 15px; font-weight: 700; margin-bottom: 12px; }
.history-list  { display: flex; flex-direction: column; gap: 8px; }
.history-item  { background: #fff; border-radius: 12px; padding: 12px 14px; box-shadow: 0 1px 4px rgba(0,0,0,.05); }
.h-name   { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
.h-meta   { font-size: 12px; color: #aaa; margin-bottom: 4px; }
.h-advice { font-size: 12px; color: #888; line-height: 1.5; }
.empty-history { text-align: center; padding: 30px; color: #bbb; font-size: 13px; }
</style>