<template>
  <view class="checkin-btn-wrap">
    <!-- 呼吸/脉冲光晕放在外环层（仅 transform/opacity），不覆盖按钮本体的 :active 缩放 -->
    <view class="checkin-btn-halo" :class="haloClass"></view>
    <view class="checkin-btn" :class="btnClass" @tap="onPress">
      <!-- 顶部高光：玻璃球质感 -->
      <view class="checkin-btn__gloss"></view>
      <!-- 白色日历打卡图标（纯 CSS）+ 小叶子 -->
      <view v-if="showIcon" class="checkin-btn__icon">
        <view class="cal">
          <view class="cal__ring cal__ring--l"></view>
          <view class="cal__ring cal__ring--r"></view>
          <view class="cal__body">
            <view v-if="state === 'ready'" class="cal__tick"></view>
            <view v-else class="cal__dot"></view>
          </view>
        </view>
        <text class="checkin-btn__leaf">🌿</text>
      </view>
      <view class="checkin-btn__main" :class="{ 'checkin-btn__main--countdown': state === 'running' }">{{ mainText }}</view>
      <view v-if="subText" class="checkin-btn__sub">{{ subText }}</view>
    </view>
    <!-- 打卡成功光圈：scale + opacity 单次扩散 -->
    <view v-if="ripple" class="checkin-btn-ripple"></view>
  </view>
</template>

<script setup>
/**
 * 今日打卡核心圆形按钮（设计稿 v2.0 图 1：玻璃质感绿色圆球 + 白色日历打卡图标 + 主副文案）。
 * 七态状态机：idle 去设置运动 / setup 开始运动 / running 倒计时 / paused 已暂停 /
 * ready 立即打卡 / saving 保存中 / submitting 打卡中。
 * 只负责展示与点击分发，计时/暂停/保存/打卡等业务逻辑全部由页面处理。
 * props:
 *   state       String  七态之一
 *   countdown   String  倒计时文案，如 '05:00'（running 态使用）
 *   durationMin Number  已完成运动分钟数（ready 态副文案）
 *   ripple      Boolean 打卡成功光圈扩散（页面在成功后置 true，800ms 后复位）
 * emit:
 *   press  点击主按钮（页面按当前状态分发：展开/开始/暂停/继续/打卡）
 */
import { computed } from 'vue'

const props = defineProps({
  state: { type: String, default: 'idle' },
  countdown: { type: String, default: '' },
  durationMin: { type: Number, default: 0 },
  ripple: { type: Boolean, default: false }
})
const emit = defineEmits(['press'])

const mainText = computed(() => {
  switch (props.state) {
    case 'running': return props.countdown || '00:00'
    case 'paused': return '已暂停'
    case 'ready': return '立即打卡'
    case 'saving': return '保存中…'
    case 'submitting': return '打卡中…'
    case 'setup': return '开始运动'
    default: return '去设置运动'
  }
})
const subText = computed(() => {
  switch (props.state) {
    case 'running': return '点击暂停'
    case 'paused': return '点击继续运动'
    case 'ready': return '花1分钟，记录今天的你'
    case 'saving': return '正在记录本次运动'
    case 'submitting': return '正在为你记录'
    case 'setup': return '按当前设置计时'
    default: return '展开下方任务设置'
  }
})
/* 日历图标：只有可立即打卡 / 待设置两个状态出现，其余状态让位给倒计时文字 */
const showIcon = computed(() => ['idle', 'setup', 'ready'].includes(props.state))

const btnClass = computed(() => `checkin-btn--${props.state}`)
const haloClass = computed(() => ({
  'checkin-btn-halo--breathe': props.state === 'idle' || props.state === 'ready',
  'checkin-btn-halo--running': props.state === 'running' || props.state === 'paused'
}))
function onPress() {
  // 保存中 / 打卡中禁用点击，防止重复提交
  if (props.state === 'saving' || props.state === 'submitting') return
  emit('press')
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.checkin-btn-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 460rpx;
  max-width: 100%;
  height: 460rpx;
}

/* 外环光晕层：呼吸/脉冲只动画 transform/opacity，走合成层 */
.checkin-btn-halo {
  position: absolute;
  inset: $space-xs;
  border-radius: $radius-round;
  background: radial-gradient(circle, rgba(92, 179, 137, 0.22) 0%, transparent 66%);
  opacity: 0.8;
}
.checkin-btn-halo--breathe { animation: haloBreathe 2.6s ease-in-out infinite; }
.checkin-btn-halo--running {
  background: radial-gradient(circle, $color-accent-soft 0%, transparent 66%);
  animation: haloBreathe 1.6s ease-in-out infinite;
}
@keyframes haloBreathe {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.08); opacity: 1; }
}

.checkin-btn {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: $space-2xs;
  width: 350rpx;
  height: 350rpx;
  max-width: 80%;
  max-height: 80%;
  box-sizing: border-box;
  border: 10rpx solid rgba(255, 255, 255, 0.75);
  border-radius: $radius-round;
  color: $color-surface;
  overflow: hidden;
  transition: transform 0.15s ease, box-shadow 0.3s ease;
}
/* 外圈淡绿描边：设计稿的悬浮双环 */
.checkin-btn::before {
  content: '';
  position: absolute;
  inset: -22rpx;
  border-radius: $radius-round;
  border: 2rpx solid rgba(92, 179, 137, 0.25);
  pointer-events: none;
}
.checkin-btn:active { transform: scale(0.96); }

/* 顶部高光 */
.checkin-btn__gloss {
  position: absolute;
  left: 12%;
  top: 4%;
  width: 76%;
  height: 42%;
  border-radius: 50%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0) 100%);
  pointer-events: none;
}

/* 白色日历打卡图标（线性）+ 右下小叶子 */
.checkin-btn__icon {
  position: relative;
  width: 84rpx;
  height: 80rpx;
  margin-bottom: 4rpx;
}
.cal { position: absolute; left: 0; top: 8rpx; width: 76rpx; height: 68rpx; }
.cal__body {
  position: absolute;
  left: 0;
  top: 8rpx;
  width: 76rpx;
  height: 60rpx;
  box-sizing: border-box;
  border: 6rpx solid $color-surface;
  border-radius: 12rpx;
}
.cal__body::before {
  content: '';
  position: absolute;
  left: -6rpx;
  right: -6rpx;
  top: 12rpx;
  height: 6rpx;
  background: $color-surface;
}
.cal__ring {
  position: absolute;
  top: 0;
  width: 8rpx;
  height: 16rpx;
  border-radius: $radius-xs;
  background: $color-surface;
}
.cal__ring--l { left: 16rpx; }
.cal__ring--r { right: 16rpx; }
.cal__tick {
  position: absolute;
  left: 50%;
  top: 56%;
  width: 24rpx;
  height: 12rpx;
  box-sizing: border-box;
  border-left: 6rpx solid $color-surface;
  border-bottom: 6rpx solid $color-surface;
  border-bottom-left-radius: 4rpx;
  transform: translate(-50%, -50%) rotate(-45deg);
}
.cal__dot {
  position: absolute;
  left: 50%;
  top: 60%;
  width: 12rpx;
  height: 12rpx;
  border-radius: $radius-round;
  background: $color-surface;
  transform: translate(-50%, -50%);
}
.checkin-btn__leaf {
  position: absolute;
  right: -10rpx;
  bottom: -6rpx;
  font-size: 30rpx;
  line-height: 1;
}

/* 七态视觉：玻璃绿球（idle/setup/ready）→ 暖金（running/paused）→ 浅主色（busy） */
.checkin-btn--idle {
  background: radial-gradient(circle at 32% 26%, #6FBF97 0%, #3A8F68 52%, #24583F 100%);
  box-shadow: $glow-checkin;
}
.checkin-btn--setup {
  background: radial-gradient(circle at 32% 26%, #6FBF97 0%, #3A8F68 52%, #24583F 100%);
  box-shadow: $glow-checkin-soft;
}
.checkin-btn--running {
  background: radial-gradient(circle at 32% 26%, #F7C98B 0%, #F5A35C 52%, #D97F2E 100%);
  box-shadow: 0 12rpx 40rpx rgba(245, 163, 92, 0.4);
}
.checkin-btn--paused {
  background: radial-gradient(circle at 32% 26%, #F7C98B 0%, #F5A35C 52%, #D97F2E 100%);
  opacity: 0.88;
}
.checkin-btn--ready {
  background: radial-gradient(circle at 32% 26%, #7CC9A2 0%, #3A8F68 50%, #1F4D36 100%);
  box-shadow: $glow-checkin;
}
.checkin-btn--saving,
.checkin-btn--submitting {
  background: radial-gradient(circle at 32% 26%, #9CCDB4 0%, #6BA98C 60%, #4E8A6C 100%);
  opacity: 0.85;
}

.checkin-btn__main {
  font-size: 42rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
  text-shadow: 0 2rpx 8rpx rgba(34, 51, 43, 0.2);
}
.checkin-btn__main--countdown {
  font-size: $font-num-entry;
  font-variant-numeric: tabular-nums;
}
.checkin-btn__sub {
  max-width: 82%;
  font-size: $font-sm;
  color: $color-surface;
  opacity: 0.85;
  text-align: center;
}

.checkin-btn-ripple {
  position: absolute;
  width: 350rpx;
  height: 350rpx;
  border-radius: $radius-round;
  border: 4rpx solid $color-primary;
  pointer-events: none;
  animation: rippleOut 0.8s ease-out forwards;
}
@keyframes rippleOut {
  from { transform: scale(1); opacity: 0.6; }
  to { transform: scale(1.6); opacity: 0; }
}
</style>