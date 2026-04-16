<template>
  <div class="agri-page">
    <div class="top-bar">
      <h2>🌾 农旅融合</h2>
    </div>

    <!-- Tab切换 -->
    <div class="tabs">
      <button v-for="t in tabs" :key="t.key" :class="['tab', active===t.key?'tab-active':'']"
              @click="active=t.key">{{ t.label }}</button>
    </div>

    <!-- 农场风景 -->
    <div v-if="active==='scenes'" class="scene-list">
      <div v-if="!scenes.length" class="loading">加载中...</div>
      <div v-for="s in scenes" :key="s.id" class="scene-card" @click="openScene(s)">
        <div class="scene-img-wrap">
          <img :src="s.image_url" :alt="s.title" class="scene-img"
               @error="e => e.target.src=fallbackImg(s.emoji)" />
          <div class="scene-overlay">
            <div class="scene-title">{{ s.title }}</div>
          </div>
        </div>
        <div class="scene-loc">{{ s.location }}</div>
        <div class="scene-tags">
          <span v-for="tag in s.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>
    </div>

    <!-- 认养计划 -->
    <div v-if="active==='adoption'" class="adopt-list">
      <div v-if="!plans.length" class="loading">加载中...</div>
      <div v-for="p in plans" :key="p.id" class="adopt-card">
        <div class="adopt-img-wrap">
          <img :src="p.image_url" :alt="p.title" class="adopt-img"
               @error="e => e.target.src=fallbackImg(p.emoji)" />
        </div>
        <div class="adopt-body">
          <div class="adopt-title">{{ p.title }}</div>
          <div class="adopt-includes">
            <span v-for="inc in p.includes.slice(0,3)" :key="inc" class="inc-tag">✓ {{ inc }}</span>
          </div>
          <div class="adopt-meta">
            <span class="adopt-duration">⏱ {{ p.duration }}</span>
            <span class="adopt-stock">剩余 {{ p.stock }} 名额</span>
          </div>
          <div class="adopt-footer">
            <div class="adopt-price">¥{{ p.price }}</div>
            <button class="btn-adopt" @click="openAdopt(p)">立即认养</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 体验活动 -->
    <div v-if="active==='activities'" class="act-list">
      <div v-if="!activities.length" class="loading">加载中...</div>
      <div v-for="a in activities" :key="a.id" class="act-card">
        <div class="act-img-wrap">
          <img :src="a.image_url" :alt="a.title" class="act-img"
               @error="e => e.target.src=fallbackImg(a.emoji)" />
          <span class="act-badge">¥{{ a.price_per_person }}/人</span>
        </div>
        <div class="act-body">
          <div class="act-title">{{ a.title }}</div>
          <div class="act-meta">⏱ {{ a.duration }} · 👥 {{ a.min_persons }}-{{ a.max_persons }}人</div>
          <div class="act-desc">{{ a.desc }}</div>
          <div class="act-dates">📅 {{ a.available_dates.join(' / ') }}</div>
          <button class="btn-book" @click="openBook(a)">立即预约</button>
        </div>
      </div>
    </div>

    <!-- 风景详情弹窗 -->
    <div v-if="detailScene" class="modal-mask" @click.self="detailScene=null">
      <div class="modal">
        <img :src="detailScene.image_url" :alt="detailScene.title" class="modal-img"
             @error="e => e.target.src=fallbackImg(detailScene.emoji)" />
        <h3>{{ detailScene.title }}</h3>
        <p class="modal-desc">{{ detailScene.desc }}</p>
        <div class="modal-loc">📍 {{ detailScene.location }}</div>
        <div class="modal-tags">
          <span v-for="t in detailScene.tags" :key="t" class="tag">{{ t }}</span>
        </div>
        <button class="btn-close" @click="detailScene=null">关闭</button>
      </div>
    </div>

    <!-- 认养弹窗 -->
    <div v-if="adoptPlan" class="modal-mask" @click.self="adoptPlan=null">
      <div class="modal">
        <h3>{{ adoptPlan.title }}</h3>
        <div class="adopt-inc-list">
          <div v-for="inc in adoptPlan.includes" :key="inc" class="inc-row">✅ {{ inc }}</div>
        </div>
        <div class="form-item">
          <label>联系人姓名 *</label>
          <input v-model="adoptForm.contact_name" placeholder="收货姓名" />
        </div>
        <div class="form-item">
          <label>联系电话 *</label>
          <input v-model="adoptForm.contact_phone" placeholder="手机号码" />
        </div>
        <div class="form-item">
          <label>备注</label>
          <input v-model="adoptForm.remark" placeholder="选填" />
        </div>
        <div class="modal-price">合计：¥{{ adoptPlan.price }}</div>
        <button class="btn-adopt full" @click="submitAdopt" :disabled="adopting">
          {{ adopting?'提交中...':'确认认养' }}
        </button>
        <div v-if="adoptMsg" class="adopt-msg" :class="adoptOk?'msg-ok':'msg-err'">{{ adoptMsg }}</div>
      </div>
    </div>

    <!-- 预约弹窗 -->
    <div v-if="bookAct" class="modal-mask" @click.self="bookAct=null">
      <div class="modal">
        <h3>预约：{{ bookAct.title }}</h3>
        <div class="form-item">
          <label>活动日期 *</label>
          <select v-model="bookForm.activity_date">
            <option v-for="d in bookAct.available_dates" :key="d" :value="d">{{ d }}</option>
          </select>
        </div>
        <div class="form-item">
          <label>参与人数 *（{{ bookAct.min_persons }}-{{ bookAct.max_persons }}人）</label>
          <input v-model.number="bookForm.participants" type="number"
                 :min="bookAct.min_persons" :max="bookAct.max_persons" />
        </div>
        <div class="form-item">
          <label>联系人姓名 *</label>
          <input v-model="bookForm.contact_name" placeholder="预约人姓名" />
        </div>
        <div class="form-item">
          <label>联系电话 *</label>
          <input v-model="bookForm.contact_phone" placeholder="手机号码" />
        </div>
        <div class="modal-price">合计：¥{{ (bookAct.price_per_person * (bookForm.participants||1)).toFixed(2) }}</div>
        <button class="btn-adopt full" @click="submitBook" :disabled="booking">
          {{ booking?'预约中...':'确认预约' }}
        </button>
        <div v-if="bookMsg" class="adopt-msg" :class="bookOk?'msg-ok':'msg-err'">{{ bookMsg }}</div>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'

const tabs = [
  { key: 'scenes',     label: '🏞 农场风景' },
  { key: 'adoption',   label: '🌱 认养计划' },
  { key: 'activities', label: '🎪 体验活动' },
]
const active     = ref('scenes')
const scenes     = ref([])
const plans      = ref([])
const activities = ref([])
const detailScene= ref(null)
const adoptPlan  = ref(null)
const bookAct    = ref(null)
const adopting   = ref(false)
const booking    = ref(false)
const adoptMsg   = ref('')
const adoptOk    = ref(true)
const bookMsg    = ref('')
const bookOk     = ref(true)
const toast      = ref('')
const adoptForm  = ref({ contact_name:'', contact_phone:'', remark:'' })
const bookForm   = ref({ activity_date:'', participants:1, contact_name:'', contact_phone:'' })

// 图片加载失败时使用 emoji 占位
function fallbackImg(emoji) {
  const canvas = document.createElement('canvas')
  canvas.width = 200; canvas.height = 200
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f1f8e9'; ctx.fillRect(0,0,200,200)
  ctx.font = '80px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(emoji||'🌿', 100, 100)
  return canvas.toDataURL()
}

function showToast(msg) { toast.value = msg; setTimeout(() => toast.value='', 2800) }
function openScene(s)  { detailScene.value = s }
function openAdopt(p)  { adoptPlan.value = p; adoptForm.value = {contact_name:'',contact_phone:'',remark:''}; adoptMsg.value='' }
function openBook(a)   { bookAct.value = a; bookForm.value = {activity_date: a.available_dates[0]||'', participants:a.min_persons, contact_name:'', contact_phone:''}; bookMsg.value='' }

async function load() {
  try {
    const [s, p, a] = await Promise.all([
      request.get('/api/agritourism/scenes'),
      request.get('/api/agritourism/adoption_plans'),
      request.get('/api/agritourism/activities'),
    ])
    scenes.value     = s.scenes     || []
    plans.value      = p.plans      || []
    activities.value = a.activities || []
  } catch (e) { console.error(e) }
}

async function submitAdopt() {
  if (!adoptForm.value.contact_name || !adoptForm.value.contact_phone) {
    adoptMsg.value = '请填写联系人姓名和电话'; adoptOk.value = false; return
  }
  adopting.value = true; adoptMsg.value = ''
  try {
    const res = await request.post('/api/agritourism/adopt', {
      plan_id: adoptPlan.value.id, ...adoptForm.value
    })
    adoptMsg.value = res.msg || '认养成功！'; adoptOk.value = true
    setTimeout(() => { adoptPlan.value = null; showToast('认养成功！') }, 1500)
  } catch (e) { adoptMsg.value = e.message; adoptOk.value = false }
  adopting.value = false
}

async function submitBook() {
  if (!bookForm.value.contact_name || !bookForm.value.contact_phone) {
    bookMsg.value = '请填写联系人信息'; bookOk.value = false; return
  }
  booking.value = true; bookMsg.value = ''
  try {
    const res = await request.post('/api/agritourism/book_activity', {
      activity_id: bookAct.value.id, ...bookForm.value
    })
    bookMsg.value = res.msg || '预约成功！'; bookOk.value = true
    setTimeout(() => { bookAct.value = null; showToast('预约成功！') }, 1500)
  } catch (e) { bookMsg.value = e.message; bookOk.value = false }
  booking.value = false
}

onMounted(load)
</script>

<style scoped>
.agri-page { min-height: 100vh; background: var(--bg, #f5f7f2); padding-bottom: 60px; }
.top-bar { padding: 16px 16px 0; }
.top-bar h2 { font-size: 20px; font-weight: 800; margin: 0 0 14px; }
.tabs { display: flex; gap: 8px; padding: 0 16px 14px; overflow-x: auto; }
.tab { padding: 8px 16px; background: #fff; border: 1.5px solid #e0e0e0; border-radius: 20px; font-size: 13px; cursor: pointer; white-space: nowrap; transition: all .15s; }
.tab-active { background: #4caf50; color: #fff; border-color: #4caf50; font-weight: 700; }
.loading { text-align: center; padding: 40px; color: #aaa; }

/* 风景 */
.scene-list { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 0 14px; }
.scene-card { background: #fff; border-radius: 14px; overflow: hidden; cursor: pointer; box-shadow: 0 1px 6px rgba(0,0,0,.07); }
.scene-img-wrap { position: relative; padding-top: 70%; overflow: hidden; }
.scene-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .3s; }
.scene-card:hover .scene-img { transform: scale(1.05); }
.scene-overlay { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,.5)); padding: 20px 10px 8px; }
.scene-title { color: #fff; font-size: 14px; font-weight: 700; }
.scene-loc  { font-size: 11px; color: #888; padding: 6px 10px 4px; }
.scene-tags { display: flex; flex-wrap: wrap; gap: 4px; padding: 0 10px 10px; }
.tag { font-size: 11px; background: #e8f5e9; color: #2e7d32; padding: 2px 7px; border-radius: 8px; }

/* 认养 */
.adopt-list { display: flex; flex-direction: column; gap: 12px; padding: 0 14px; }
.adopt-card { background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 6px rgba(0,0,0,.07); display: flex; }
.adopt-img-wrap { width: 120px; flex-shrink: 0; }
.adopt-img { width: 100%; height: 100%; object-fit: cover; }
.adopt-body { flex: 1; padding: 14px; }
.adopt-title { font-size: 14px; font-weight: 800; margin-bottom: 8px; }
.adopt-includes { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px; }
.inc-tag { font-size: 11px; background: #f1f8e9; color: #388e3c; padding: 2px 7px; border-radius: 8px; }
.adopt-meta { display: flex; gap: 12px; font-size: 12px; color: #888; margin-bottom: 10px; }
.adopt-footer { display: flex; align-items: center; justify-content: space-between; }
.adopt-price { font-size: 18px; font-weight: 800; color: #e53935; }
.btn-adopt { padding: 8px 16px; background: #4caf50; color: #fff; border: none; border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; }
.btn-adopt.full { width: 100%; padding: 13px; border-radius: 12px; font-size: 15px; margin-top: 8px; }
.btn-adopt:disabled { opacity: .6; cursor: not-allowed; }

/* 活动 */
.act-list { display: flex; flex-direction: column; gap: 14px; padding: 0 14px; }
.act-card { background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 6px rgba(0,0,0,.07); }
.act-img-wrap { position: relative; padding-top: 50%; }
.act-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; }
.act-badge { position: absolute; top: 10px; right: 10px; background: rgba(229,57,53,.9); color: #fff; font-size: 13px; font-weight: 700; padding: 4px 10px; border-radius: 12px; }
.act-body { padding: 14px; }
.act-title { font-size: 16px; font-weight: 800; margin-bottom: 6px; }
.act-meta  { font-size: 13px; color: #888; margin-bottom: 8px; }
.act-desc  { font-size: 13px; color: #555; line-height: 1.6; margin-bottom: 8px; }
.act-dates { font-size: 12px; color: #aaa; margin-bottom: 12px; }
.btn-book  { width: 100%; padding: 12px; background: linear-gradient(135deg, #4caf50, #388e3c); color: #fff; border: none; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer; }

/* 弹窗 */
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 16px; }
.modal { background: #fff; border-radius: 18px; padding: 20px; width: 100%; max-width: 480px; max-height: 85vh; overflow-y: auto; }
.modal-img { width: 100%; height: 180px; object-fit: cover; border-radius: 12px; margin-bottom: 14px; }
.modal h3  { font-size: 16px; font-weight: 800; margin: 0 0 12px; }
.modal-desc{ font-size: 13px; color: #555; line-height: 1.7; margin-bottom: 10px; }
.modal-loc { font-size: 13px; color: #888; margin-bottom: 10px; }
.modal-tags{ display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
.modal-price { font-size: 18px; font-weight: 800; color: #e53935; margin: 12px 0 4px; text-align: right; }
.btn-close { margin-top: 14px; padding: 10px 24px; background: #f5f5f5; border: none; border-radius: 10px; cursor: pointer; font-size: 14px; width: 100%; }
.adopt-inc-list { margin-bottom: 14px; }
.inc-row { font-size: 13px; color: #555; padding: 5px 0; border-bottom: 1px solid #f5f5f5; }
.form-item { margin-bottom: 12px; }
label { display: block; font-size: 13px; color: #555; font-weight: 600; margin-bottom: 5px; }
input, select { width: 100%; box-sizing: border-box; padding: 9px 12px; border: 1.5px solid #e0e0e0; border-radius: 10px; font-size: 14px; outline: none; }
input:focus, select:focus { border-color: #4caf50; }
.adopt-msg { margin-top: 10px; font-size: 13px; text-align: center; padding: 8px; border-radius: 8px; }
.msg-ok    { background: #e8f5e9; color: #2e7d32; }
.msg-err   { background: #ffebee; color: #c62828; }
.toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: #4caf50; color: #fff; padding: 12px 24px; border-radius: 24px; font-size: 14px; font-weight: 600; z-index: 200; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
</style>