<template>
  <view class="page">
    <view class="page-sub">展示管理员在若依“通知公告”中发布的正常状态公告，按发布时间倒序。</view>

    <view v-if="errorMessage" class="error-bar">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-retry" @tap="refresh">重试</text>
    </view>

    <view v-if="loading && !list.length" class="loading-tip">加载中…</view>
    <view v-else-if="!list.length && !errorMessage" class="empty-state">暂无公告</view>

    <view v-else class="notice-list">
      <view
        v-for="item in list"
        :key="item.id"
        class="notice-card"
        @tap="goDetail(item.id)"
      >
        <view class="notice-top">
          <text class="notice-type" :class="item.noticeType === '2' ? 'is-announcement' : 'is-notice'">
            {{ item.noticeTypeLabel || '通知公告' }}
          </text>
          <text class="notice-time">{{ formatDateTime(item.createTime) }}</text>
        </view>
        <view class="notice-title">{{ item.title }}</view>
      </view>

      <view v-if="list.length" class="load-more">
        {{ loading ? '加载中…' : (finished ? '没有更多了' : '上拉加载更多') }}
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow, onReachBottom } from '@dcloudio/uni-app'
import { listAnnouncements } from '@/api/announcement'
import { formatDateTime } from '@/utils/date'
import { ensureLogin } from '@/utils/guard'

const PAGE_SIZE = 10
const loading = ref(false)
const errorMessage = ref('')
const list = ref([])
const total = ref(0)
const pageNum = ref(1)
const finished = ref(false)

async function loadList(append = false) {
  if (loading.value) return
  loading.value = true
  errorMessage.value = ''
  const requestedPage = pageNum.value
  try {
    const result = await listAnnouncements({ pageNum: requestedPage, pageSize: PAGE_SIZE })
    const rows = result.rows || []
    list.value = append ? list.value.concat(rows) : rows
    total.value = result.total || 0
    finished.value = list.value.length >= total.value
  } catch (error) {
    if (append) {
      pageNum.value = Math.max(1, requestedPage - 1)
    } else {
      list.value = []
      total.value = 0
    }
    errorMessage.value = error?.message || '公告加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function refresh() {
  if (loading.value) return
  pageNum.value = 1
  finished.value = false
  loadList()
}

function goDetail(id) {
  uni.navigateTo({ url: `/pages/announcement/detail?id=${id}` })
}

onShow(async () => {
  const ok = await ensureLogin()
  if (!ok) return
  refresh()
})

onReachBottom(() => {
  if (loading.value || finished.value || errorMessage.value) return
  pageNum.value += 1
  loadList(true)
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
.notice-list {
  display: flex;
  flex-direction: column;
  gap: $space-xs;
}
.notice-card {
  padding: $space-sm;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}
.notice-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
  margin-bottom: 12rpx;
}
.notice-type {
  flex: none;
  padding: 4rpx 18rpx;
  border-radius: $radius-pill;
  font-size: $font-sm;
  background: $color-primary-bg;
  color: $color-primary;
}
.notice-type.is-announcement {
  background: $color-accent-soft;
  color: $color-accent-deep;
}
.notice-time {
  font-size: $font-sm;
  color: $text-3;
}
.notice-title {
  font-size: 30rpx;
  font-weight: 500;
  color: $text-1;
  line-height: 1.5;
  word-break: break-all;
}
</style>