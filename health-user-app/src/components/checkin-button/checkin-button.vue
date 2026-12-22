<template>
  <view class="checkin-btn-wrap">
    <!-- 呼吸/脉冲光晕放在外环层（仅 transform/opacity），不覆盖按钮本体的 :active 缩放 -->
    <view class="checkin-btn-halo" :class="haloClass"></view>
    <view class="checkin-btn" :class="btnClass" @tap="onPress">
      <view class="checkin-btn__main" :class="{ 'checkin-btn__main--countdown': state === 'running' }">{{ mainText }}</view>
      <view v-if="subText" class="checkin-btn__sub">{{ subText }}</view>
    </view>
    <!-- 打卡成功光圈：scale + opacity 单次扩散 -->
    <view v-if="ripple" class="checkin-btn-ripple"></view>
  </view>
</template>

<script setup>
/**
 * 今日打卡核心圆形按钮（P0）：七态状态机 + 双层外环 + 柔光外发光 + 呼吸动效。
 * 只负责展示与点击分发，计时/暂停/保存/打卡等业务逻辑全部由页面处理。
 * props:
 *   state       String  七态之一：
 *                 'idle'       去设置运动（未展开任务设置）
 *                 'setup'      开始运动（已展开，按当前设置计时）
 *                 'running'    运动中（主文案显示 countdown）
 *                 'paused'     已暂停（点击继续运动）
 *                 'ready'      立即打卡（运动记录已保存）
 *                 'saving'     保存中…（运动记录写入中）
 *                 'submitting' 打卡中…（打卡接口请求中）
 *   countdown   String  倒计时文案，如 '05:00'（running 态使用）
 *   durationMin Number  已完成运动分钟数（ready 态副文案）
 *   ripple      Boolean 打卡成功光圈扩散（页面在成功后置 true，800ms 后复位）
 * emit:
 *   press  点击主按钮（页面按当前状态分发：展开/开始/暂停/继续/打卡）
 * 使用示例：
 *   <checkin-button :state="punchState" :countdown="workoutCountdown"
 *     :duration-min="exerciseCompleted?.durationMin || 0" :ripple="showRipple"
 *     @press="onPunchClick" />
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
    case 'ready': return `${props.durationMin}分钟运动已完成`
    case 'saving': return '正在记录本次运动'
    case 'submitting': return '正在为你记录'
    case 'setup': return '按当前设置计时'
    default: return '展开下方任务设置'
  }
})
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
  width: 440rpx;
  max-width: 100%;
  height: 440rpx;
}

/* 外环光晕层：呼吸/脉冲只动画 transform/opacity，走合成层 */
.checkin-btn-halo {
  position: absolute;
  inset: $space-sm;
  border-radius: $radius-round;
  background: radial-gradient(circle, $color-primary-soft 0%, transparent 68%);
  opacity: 0.7;
}
.checkin-btn-halo--breathe { animation: haloBreathe 2.6s ease-in-out infinite; }
.checkin-btn-halo--running {
  background: radial-gradient(circle, $color-accent-soft 0%, transparent 68%);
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
  width: 320rpx;
  height: 320rpx;
  max-width: 82%;
  max-height: 82%;
  box-sizing: border-box;
  border-radius: $radius-round;
  color: $color-surface;
  box-shadow: $glow-checkin-soft;
  transition: transform 0.15s ease, box-shadow 0.3s ease;
}
/* 双层外环：强化悬浮感 */
.checkin-btn::before {
  content: '';
  position: absolute;
  inset: -24rpx;
  border-radius: $radius-round;
  border: 2rpx solid $color-primary-soft;
  pointer-events: none;
}
.checkin-btn::after {
  content: '';
  position: absolute;
  inset: -56rpx;
  border-radius: $radius-round;
  border: 2rpx solid $color-primary-soft;
  opacity: 0.5;
  pointer-events: none;
}
.checkin-btn:active { transform: scale(0.96); }

/* 七态视觉：主色（idle/setup）→ 暖金（running/paused）→ 亮绿（ready）→ 浅主色（busy） */
.checkin-btn--idle { background: $btn-checkin-idle; box-shadow: $glow-checkin; }
.checkin-btn--setup { background: $btn-checkin-setup; }
.checkin-btn--running { background: $btn-checkin-running; }
.checkin-btn--paused { background: $btn-checkin-running; opacity: 0.88; }
.checkin-btn--ready { background: $btn-checkin-ready; box-shadow: $glow-checkin; }
.checkin-btn--saving,
.checkin-btn--submitting { background: $btn-checkin-busy; opacity: 0.85; }

.checkin-btn__main { font-size: $font-num-md; font-weight: 700; }
.checkin-btn__main--countdown {
  font-size: $font-num-entry;
  font-variant-numeric: tabular-nums;
}
.checkin-btn__sub { font-size: $font-sm; color: $color-surface; opacity: 0.78; }

.checkin-btn-ripple {
  position: absolute;
  width: 320rpx;
  height: 320rpx;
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
