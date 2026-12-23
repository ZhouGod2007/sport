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

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.page {
  padding: $space-sm $space-page;
}
.page-sub {
  margin-bottom: 20rpx;
  font-size: $font-cap;
  color: $text-3;
  line-height: 1.6;
}
.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin-bottom: 20rpx;
  padding: 20rpx $space-sm;
  border-radius: $radius-md;
  background: $color-error-bg;
}
.error-text {
  flex: 1;
  font-size: 26rpx;
  color: $color-error;
}
.error-retry {
  flex: none;
  padding: $space-2xs $space-sm;
  border-radius: $radius-pill;
  border: 1rpx solid $color-error;
  font-size: $font-cap;
  color: $color-error;
}
.loading-tip {
  padding: 60rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: $text-3;
}
.detail-card {
  padding: $space-card;
}
.detail-head {
  padding-bottom: 20rpx;
  margin-bottom: $space-sm;
  border-bottom: 1rpx solid $divider;
}
.detail-title {
  margin-bottom: $space-xs;
  font-size: 38rpx;
  font-weight: 650;
  color: $text-1;
  line-height: 1.4;
}
.detail-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: $space-xs;
  font-size: $font-cap;
  color: $text-3;
}
.detail-type {
  padding: 4rpx $space-xs;
  border-radius: $radius-pill;
  background: $color-primary-bg;
  color: $color-primary;
}
.detail-content {
  font-size: 28rpx;
  line-height: 1.7;
  color: $text-1;
  word-break: break-all;
}
</style>