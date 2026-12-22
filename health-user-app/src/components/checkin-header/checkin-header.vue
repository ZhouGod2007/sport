<template>
  <view class="checkin-header">
    <!-- 顶行：问候语 + 半透明日历按钮（图标 + 文字） -->
    <view class="checkin-header__top">
      <text class="checkin-header__greeting">{{ greeting }}</text>
      <view
        class="checkin-header__calendar"
        hover-class="checkin-header__calendar--hover"
        :hover-stay-time="80"
        @tap="emit('calendar')"
      >
        <view class="icon-cal"><view class="icon-cal__pin"></view></view>
        <text class="checkin-header__calendar-label">日历</text>
      </view>
    </view>

    <!-- 日期：页面第一视觉焦点 -->
    <view class="checkin-header__date">{{ dateText }}</view>

    <!-- 状态标签：已打卡为暖橘填充，未打卡为半透明状态文案 -->
    <view class="checkin-header__tags">
      <text v-if="todayCount > 0" class="checkin-header__tag checkin-header__tag--orange">今日已打卡 {{ todayCount }} 次</text>
      <text v-else class="checkin-header__tag">{{ statusText }}</text>
      <text v-if="!enabled" class="checkin-header__tag checkin-header__tag--orange">打卡已暂停</text>
    </view>

    <!-- 数据栏：三栏均分，无竖线；连续打卡暖橘高亮 -->
    <view class="checkin-header__stats">
      <view class="stat-col" @tap="emit('select', 'history')">
        <text class="stat-col__num stat-col__num--accent">{{ stats.currentStreakDays || 0 }}</text>
        <text class="stat-col__label">连续打卡(天)</text>
      </view>
      <view class="stat-col" @tap="emit('select', 'history')">
        <text class="stat-col__num">{{ stats.totalCheckinDays || 0 }}</text>
        <text class="stat-col__label">累计打卡(天)</text>
      </view>
      <view class="stat-col" @tap="emit('select', 'statistics')">
        <text class="stat-col__num" :class="{ 'stat-col__num--long': durationText.length > 6 }">{{ durationText }}</text>
        <text class="stat-col__label">累计运动(分)</text>
      </view>
    </view>
  </view>
</template>

<script setup>
/**
 * 今日打卡顶部信息头卡（P0）：$gradient-header 渐变 + 柔光纹理 + 暖橘标签 + 三栏无竖线数据栏。
 * props:
 *   greeting   String  问候语（含称呼，如「中午好，同学」）
 *   dateText   String  日期文案（如「12月18日 · 星期五」）
 *   statusText String  未打卡时的状态文案（如「今天也要动起来」）
 *   todayCount Number  今日打卡次数，>0 时显示暖橘「今日已打卡 N 次」标签
 *   enabled    Boolean 打卡开关，false 时追加「打卡已暂停」警示标签
 *   stats      Object  { currentStreakDays, totalCheckinDays, totalDurationMin }
 * emit:
 *   calendar        点击右上角日历按钮
 *   select(kind)    点击数据栏；kind 为 'history'（连续/累计打卡）或 'statistics'（累计运动）
 * 使用示例：
 *   <checkin-header :greeting="headerGreeting" :date-text="heroDate" :status-text="statusText"
 *     :today-count="today.checkinCountToday || 0" :enabled="today.enabled" :stats="statsOverview"
 *     @calendar="goHistory" @select="onHeaderSelect" />
 */
import { computed } from 'vue'
import { formatNumber } from '@/utils/statistics'

const props = defineProps({
  greeting: { type: String, default: '' },
  dateText: { type: String, default: '' },
  statusText: { type: String, default: '' },
  todayCount: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },
  stats: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['calendar', 'select'])

const durationText = computed(() => formatNumber(props.stats.totalDurationMin))
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.checkin-header {
  position: relative;
  overflow: hidden;
  padding: $space-card;
  border-radius: $radius-lg;
  background: $gradient-header;
  box-shadow: $shadow-header;
  color: $color-surface;
  animation: headerIn 0.6s ease backwards;
}
/* 柔光纹理，与「我的」页头卡一致，禁止几何色块 */
.checkin-header::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 85% 15%, $header-glow 0%, transparent 55%);
  pointer-events: none;
}
@keyframes headerIn {
  from { opacity: 0; transform: translateY(24rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.checkin-header__top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-xs;
}
.checkin-header__greeting {
  font-size: $font-cap;
  color: $header-text-soft;
  word-break: break-all;
}
.checkin-header__calendar {
  display: flex;
  flex: none;
  align-items: center;
  gap: $space-2xs;
  padding: $space-2xs $space-xs;
  border-radius: $radius-md;
  background: $header-icon-bg;
  transition: background 0.2s ease;
}
.checkin-header__calendar--hover { background: $header-avatar-bg; }
.checkin-header__calendar-label { font-size: $font-xs; color: $color-surface; }

.checkin-header__date {
  position: relative;
  z-index: 1;
  margin-top: $space-2xs;
  font-size: $font-num-lg;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: $color-surface;
}

.checkin-header__tags {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: $space-2xs;
  margin-top: $space-xs;
}
.checkin-header__tag {
  display: inline-block;
  padding: $space-2xs $space-xs;
  border-radius: $radius-sm;
  background: $header-icon-bg;
  font-size: $font-sm;
  font-weight: 500;
  color: $color-surface;
}
.checkin-header__tag--orange { background: $tag-orange-bg; color: $tag-orange-text; }

.checkin-header__stats {
  position: relative;
  z-index: 1;
  display: flex;
  margin-top: $space-sm;
  padding-top: $space-sm;
  border-top: 2rpx solid $header-line;
}
.stat-col { flex: 1; text-align: center; }
.stat-col__num {
  display: block;
  font-size: $font-num-sm;
  font-weight: 700;
  line-height: 1.1;
  font-family: 'DIN Alternate', -apple-system, monospace;
  color: $color-surface;
}
.stat-col__num--accent { color: $color-accent; }
.stat-col__num--long { font-size: $font-h1; }
.stat-col__label {
  display: block;
  margin-top: $space-3xs;
  font-size: $font-xs;
  color: $header-text-soft;
}

/* 日历线性图标：外框 + 横线 + 两个钉（纯 CSS，无图标库） */
.icon-cal { position: relative; width: 28rpx; height: 28rpx; color: $color-surface; }
.icon-cal::before {
  content: '';
  position: absolute;
  left: 1rpx;
  top: 5rpx;
  width: 26rpx;
  height: 22rpx;
  box-sizing: border-box;
  border: 3rpx solid currentColor;
  border-radius: $radius-2xs;
}
.icon-cal::after {
  content: '';
  position: absolute;
  left: 5rpx;
  right: 5rpx;
  top: 13rpx;
  height: 3rpx;
  background: currentColor;
}
.icon-cal__pin {
  position: absolute;
  left: 7rpx;
  top: 0;
  width: 3rpx;
  height: 9rpx;
  border-radius: $radius-xs;
  background: currentColor;
  box-shadow: 11rpx 0 0 currentColor;
}
</style>
