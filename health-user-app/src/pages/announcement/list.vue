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
.notice-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.notice-card {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #fff;
}
.notice-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 12rpx;
}
.notice-type {
  flex: none;
  padding: 4rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  background: #e8f8f0;
  color: #0b8f5c;
}
.notice-type.is-announcement {
  background: #fdf3e7;
  color: #a8641c;
}
.notice-time {
  font-size: 22rpx;
  color: #8a94a6;
}
.notice-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #1f2d3d;
  line-height: 1.5;
  word-break: break-all;
}
</style>