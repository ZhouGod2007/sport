<template>
  <view class="page">
    <view class="page-sub">公告内容由管理员发布，正文经过安全过滤后展示。</view>

    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @tap="loadDetail">重试</text>
    </view>

    <view v-if="loading" class="loading-tip">加载中…</view>

    <view v-else-if="detail" class="card detail-card">
      <view class="detail-head">
        <view class="detail-title">{{ detail.title }}</view>
        <view class="detail-meta">
          <text class="detail-type">{{ detail.noticeTypeLabel || '通知公告' }}</text>
          <text>发布时间：{{ formatDateTime(detail.createTime) }}</text>
        </view>
      </view>
      <!-- 正文白名单过滤后交给 rich-text 渲染，禁止脚本、事件属性和危险协议 -->
      <view class="detail-content">
        <rich-text :nodes="safeContent"></rich-text>
      </view>
    </view>

    <view v-else-if="!loading && !errorMessage && notFound" class="empty-state">公告不存在或已下架</view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getAnnouncement } from '@/api/announcement'
import { formatDateTime } from '@/utils/date'
import { sanitizeRichText } from '@/utils/richText'
import { ensureLogin } from '@/utils/guard'

const loading = ref(false)
const errorMessage = ref('')
const detail = ref(null)
const notFound = ref(false)
const announcementId = ref('')

const safeContent = computed(() => {
  if (!detail.value?.content) {
    return ''
  }
  return sanitizeRichText(detail.value.content)
})

async function loadDetail() {
  if (!announcementId.value) return
  loading.value = true
  errorMessage.value = ''
  notFound.value = false
  detail.value = null
  try {
    const result = await getAnnouncement(announcementId.value)
    detail.value = result.data || null
    notFound.value = !detail.value
  } catch (error) {
    if (error?.code === 404) {
      // 公告不存在或已下架：按空态展示，不当作异常
      notFound.value = true
    } else {
      errorMessage.value = error?.message || '公告加载失败，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}

onLoad(async options => {
  announcementId.value = options?.id || ''
  const ok = await ensureLogin()
  if (!ok) return
  loadDetail()
})
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.page-sub {
  margin-bottom: 20rpx;
  font-size: 24rpx;
  color: #8a94a6;
  line-height: 1.6;
}
.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
  padding: 20rpx 24rpx;
  border-radius: 16rpx;
  background: #fef0f0;
}
.error-text {
  flex: 1;
  font-size: 26rpx;
  color: #f56c6c;
}
.error-retry {
  flex: none;
  padding: 8rpx 24rpx;
  border-radius: 999rpx;
  border: 1rpx solid #f56c6c;
  font-size: 24rpx;
  color: #f56c6c;
}
.loading-tip {
  padding: 60rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #8a94a6;
}
.detail-card {
  padding: 28rpx;
}
.detail-head {
  padding-bottom: 20rpx;
  margin-bottom: 24rpx;
  border-bottom: 1rpx solid #e6ebf1;
}
.detail-title {
  margin-bottom: 16rpx;
  font-size: 38rpx;
  font-weight: 650;
  color: #1f2d3d;
  line-height: 1.4;
}
.detail-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16rpx;
  font-size: 24rpx;
  color: #8a94a6;
}
.detail-type {
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  background: #e8f8f0;
  color: #0b8f5c;
}
.detail-content {
  font-size: 28rpx;
  line-height: 1.85;
  color: #1f2d3d;
  word-break: break-all;
}
</style>