<template>
  <view v-if="active" class="confetti-layer">
    <view
      v-for="(piece, index) in pieces"
      :key="index"
      class="confetti-piece"
      :style="piece"
    ></view>
  </view>
</template>

<script setup>
/**
 * 打卡成功彩屑爆发层（P3 仪式感）：纯 CSS 粒子，无 canvas，pointer-events 全穿透。
 * 从屏幕中上部（打卡按钮附近）向四周喷射 20 片主色/暖橘彩屑，约 1.3s 后自然消失。
 * props:
 *   active Boolean 页面在打卡成功后置 true，1500ms 后复位（组件随 v-if 卸载）
 * 使用示例：
 *   <confetti-burst :active="showConfetti" />
 */
import { computed } from 'vue'

const props = defineProps({
  active: { type: Boolean, default: false }
})

// 品牌调色板：主色两档 + 暖橘三档，与 tokens 对齐
const COLORS = ['#3A8F68', '#5CB389', '#F5A35C', '#F7C98B', '#E68A3C']

const pieces = computed(() => {
  const list = []
  for (let i = 0; i < 20; i += 1) {
    // 全向喷射：随机角度 + 随机距离，近小远大
    const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.6
    const distance = 180 + Math.random() * 220
    const tx = Math.round(Math.cos(angle) * distance)
    const ty = Math.round(Math.sin(angle) * distance * 0.85 - 60)
    const size = 10 + Math.round(Math.random() * 10)
    list.push({
      width: `${size}rpx`,
      height: `${Math.round(size * (0.5 + Math.random() * 0.7))}rpx`,
      background: COLORS[i % COLORS.length],
      borderRadius: Math.random() > 0.5 ? '999rpx' : '4rpx',
      '--tx': `${tx}rpx`,
      '--ty': `${ty}rpx`,
      '--rot': `${Math.round(360 + Math.random() * 720)}deg`,
      animationDelay: `${Math.round(Math.random() * 120)}ms`,
      animationDuration: `${900 + Math.round(Math.random() * 400)}ms`
    })
  }
  return list
})
</script>

<style scoped lang="scss">
.confetti-layer {
  position: fixed;
  top: 42%;
  left: 50%;
  width: 0;
  height: 0;
  z-index: 999;
  pointer-events: none;
}

.confetti-piece {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  animation-name: confettiFly;
  animation-timing-function: cubic-bezier(0.2, 0.6, 0.4, 1);
  animation-fill-mode: forwards;
}

@keyframes confettiFly {
  0% {
    transform: translate(0, 0) rotate(0deg) scale(1);
    opacity: 1;
  }
  70% {
    opacity: 1;
  }
  100% {
    transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(0.4);
    opacity: 0;
  }
}
</style>
