<template>
  <view class="unlock-overlay" @tap="emit('close')">
    <view class="unlock-card" @tap.stop>
      <view class="unlock-rays"></view>
      <view class="unlock-title">🎉 解锁新成就</view>
      <view class="unlock-subtitle">坚持有了回响，继续加油</view>

      <view class="unlock-list">
        <view v-for="item in items" :key="item.code" class="unlock-item">
          <view class="unlock-icon">{{ item.icon || '🏅' }}</view>
          <view class="unlock-item-copy">
            <view class="unlock-item-head">
              <text class="unlock-item-name">{{ item.title }}</text>
              <text class="unlock-item-level">{{ item.level }}</text>
            </view>
            <text class="unlock-item-desc">{{ item.description }}</text>
          </view>
          <text class="unlock-item-points">+{{ item.points || 0 }}</text>
        </view>
      </view>

      <view class="unlock-actions">
        <view class="unlock-btn unlock-btn--ghost" @tap="emit('close')">知道了</view>
        <view class="unlock-btn unlock-btn--primary" @tap="emit('view')">查看成就</view>
      </view>
    </view>
  </view>
</template>

<script setup>
/**
 * 成就解锁庆祝弹窗（P3 仪式感）：打卡成功后检测到新解锁勋章时全屏弹出。
 * props:
 *   items Array 新解锁成就列表，元素形如 { code, title, icon, level, description, points }
 * emit:
 *   close 点击遮罩/「知道了」
 *   view  点击「查看成就」（页面跳转成就墙）
 * 使用示例：
 *   <achievement-unlock v-if="showUnlock" :items="unlockedNew"
 *     @close="showUnlock = false" @view="goAchievements" />
 */
defineProps({
  items: { type: Array, default: () => [] }
})
const emit = defineEmits(['close', 'view'])
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.unlock-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(20, 35, 28, 0.55);
  animation: overlayIn 0.25s ease;
}
@keyframes overlayIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.unlock-card {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  width: 600rpx;
  max-width: 84vw;
  padding: $space-card $space-sm $space-sm;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-header;
  text-align: center;
  animation: cardPop 0.4s cubic-bezier(0.34, 1.4, 0.64, 1) backwards;
}
@keyframes cardPop {
  from { opacity: 0; transform: scale(0.82) translateY(30rpx); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

/* 顶部暖橘柔光，呼应头卡光语言 */
.unlock-rays {
  position: absolute;
  top: -120rpx;
  left: 50%;
  width: 480rpx;
  height: 240rpx;
  transform: translateX(-50%);
  background: radial-gradient(ellipse, $color-accent-soft 0%, transparent 70%);
  pointer-events: none;
}

.unlock-title {
  position: relative;
  font-size: $font-h1;
  font-weight: 700;
  color: $text-1;
}
.unlock-subtitle {
  margin-top: $space-2xs;
  font-size: $font-cap;
  color: $text-3;
}

.unlock-list {
  margin-top: $space-sm;
  max-height: 440rpx;
  overflow-y: auto;
  text-align: left;
}
.unlock-item {
  display: flex;
  align-items: center;
  gap: $space-xs;
  padding: $space-xs;
  border-radius: $radius-md;
  background: $color-primary-bg;
}
.unlock-item + .unlock-item { margin-top: $space-2xs; }
.unlock-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-round;
  background: $color-surface;
  box-shadow: $shadow-accent;
  font-size: 44rpx;
}
.unlock-item-copy { flex: 1; min-width: 0; }
.unlock-item-head { display: flex; align-items: center; gap: $space-2xs; }
.unlock-item-name {
  font-size: $font-body;
  font-weight: 700;
  color: $text-1;
}
.unlock-item-level {
  flex: none;
  padding: 2rpx 12rpx;
  border-radius: $radius-2xs;
  background: $color-accent-soft;
  color: $color-accent-deep;
  font-size: $font-xs;
  font-weight: 600;
}
.unlock-item-desc {
  display: block;
  margin-top: 4rpx;
  font-size: $font-sm;
  color: $text-3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.unlock-item-points {
  flex: none;
  font-size: $font-tag;
  font-weight: 700;
  color: $color-accent-deep;
}

.unlock-actions {
  display: flex;
  gap: $space-xs;
  margin-top: $space-sm;
}
.unlock-btn {
  flex: 1;
  padding: $space-xs 0;
  border-radius: $radius-pill;
  font-size: $font-body;
  font-weight: 600;
  text-align: center;
}
.unlock-btn--ghost {
  background: $color-tag-bg;
  color: $text-2;
}
.unlock-btn--primary {
  background: $gradient-btn;
  color: $color-surface;
  box-shadow: $shadow-btn;
}
</style>
