<template>
  <view class="profile-header">
    <!-- 右上角设置图标（线性图标，半透明白） -->
    <view
      class="profile-header__setting"
      hover-class="profile-header__setting--hover"
      :hover-stay-time="80"
      @tap="emit('setting')"
    >
      <view class="gear"><view class="gear__bar"></view></view>
      <view v-if="hasNotice" class="profile-header__notice-dot"></view>
    </view>

    <!-- 主体：左头像 + 右信息 -->
    <view class="profile-header__body">
      <view class="profile-header__avatar" @tap="emit('avatar')">
        <image v-if="avatar" class="profile-header__avatar-img" :src="avatar" mode="aspectFill" />
        <text v-else class="profile-header__avatar-char">{{ avatarChar }}</text>
      </view>
      <view class="profile-header__info">
        <text class="profile-header__name">{{ displayName }}</text>
        <text class="profile-header__achieve">已连续打卡 {{ continuousDays }} 天</text>
      </view>
    </view>

    <!-- 底部数据栏 -->
    <view class="profile-header__stats">
      <view class="stat-item">
        <text class="stat-item__value">{{ totalDays }}<text class="stat-item__unit">天</text></text>
        <text class="stat-item__label">累计打卡</text>
      </view>
      <view class="stat-item">
        <text class="stat-item__value">{{ durationText }}</text>
        <text class="stat-item__label">运动总时长</text>
      </view>
    </view>
  </view>
</template>

<script setup>
/**
 * 个人信息头卡（P0）：左右结构 + 成就前置 + 底部数据栏 + 右上角设置图标。
 * props:
 *   avatar          String  头像地址；为空时显示昵称首字占位
 *   nickname        String  昵称
 *   continuousDays  Number  连续打卡天数（暖橘强调）
 *   totalDays       Number  累计打卡天数
 *   totalDuration   Number  运动总时长（分钟），≥60 自动转「x小时y分」
 *   hasNotice       Boolean 是否有未读公告（设置图标红点）
 * emit:
 *   setting  点击右上角设置图标
 *   avatar   点击头像
 * 使用示例：
 *   <profile-header :nickname="nickname" :continuous-days="stats.currentStreakDays"
 *                   :total-days="stats.totalCheckinDays" :total-duration="stats.totalDurationMin"
 *                   @setting="goSetting" @avatar="onAvatar" />
 */
import { computed } from 'vue'
import { formatDuration } from '@/utils/statistics'

const props = defineProps({
  avatar: { type: String, default: '' },
  nickname: { type: String, default: '' },
  continuousDays: { type: Number, default: 0 },
  totalDays: { type: Number, default: 0 },
  totalDuration: { type: Number, default: 0 },
  hasNotice: { type: Boolean, default: false }
})
const emit = defineEmits(['setting', 'avatar'])

const displayName = computed(() => props.nickname || '健康用户')
const avatarChar = computed(() => (displayName.value.trim().charAt(0) || '用').toUpperCase())
const durationText = computed(() => {
  const minutes = Number(props.totalDuration) || 0
  return minutes < 60 ? `${minutes}分钟` : formatDuration(minutes)
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.profile-header {
  position: relative;
  overflow: hidden;
  padding: $space-card;
  border-radius: $radius-lg;
  background: $gradient-header;
  box-shadow: $shadow-header;
  color: $color-surface;
  animation: headerIn 0.6s ease backwards;
}
/* 极淡柔光纹理，替代生硬几何色块 */
.profile-header::before {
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

.profile-header__setting {
  position: absolute;
  top: $space-card;
  right: $space-card;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border-radius: $radius-round;
  background: $header-icon-bg;
  color: $color-surface;
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.profile-header__setting--hover { transform: scale(0.94); opacity: 0.9; }
.profile-header__notice-dot {
  position: absolute;
  top: 6rpx;
  right: 6rpx;
  width: 14rpx;
  height: 14rpx;
  border-radius: $radius-round;
  background: $color-accent;
}

/* 设置线性图标：圆环 + 十字齿 */
.gear { position: relative; width: 28rpx; height: 28rpx; }
.gear::before {
  content: '';
  position: absolute;
  inset: 5rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
}
.gear::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 4rpx;
  height: 28rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateX(-50%);
}
.gear__bar {
  position: absolute;
  left: 0;
  top: 50%;
  width: 28rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateY(-50%);
}

.profile-header__body {
  position: relative;
  display: flex;
  align-items: center;
  gap: $space-sm;
}
.profile-header__avatar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  width: 120rpx;
  height: 120rpx;
  box-sizing: border-box;
  border: 4rpx solid $header-avatar-border;
  border-radius: $radius-round;
  background: $header-avatar-bg;
  box-shadow: $shadow-avatar;
}
.profile-header__avatar-img { width: 100%; height: 100%; }
.profile-header__avatar-char {
  font-size: $font-num-md;
  font-weight: 700;
  color: $color-surface;
}
.profile-header__info { min-width: 0; padding-right: $header-setting-clearance; }
.profile-header__name {
  display: block;
  overflow: hidden;
  font-size: $font-h1;
  font-weight: 700;
  color: $color-surface;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.profile-header__achieve {
  display: block;
  margin-top: $space-2xs;
  font-size: $font-cap;
  font-weight: 500;
  color: $color-accent;
}

.profile-header__stats {
  position: relative;
  display: flex;
  gap: $space-module;
  margin-top: $space-sm;
  padding-top: $space-sm;
  border-top: 2rpx solid $header-line;
}
.stat-item { min-width: 0; }
.stat-item__value {
  display: block;
  font-family: 'DIN Alternate', -apple-system, monospace;
  font-size: $font-body;
  font-weight: 700;
  color: $color-surface;
}
.stat-item__unit { margin-left: $space-3xs; font-size: $font-xs; font-weight: 400; }
.stat-item__label {
  display: block;
  margin-top: $space-3xs;
  font-size: $font-xs;
  color: $header-text-soft;
}
</style>
