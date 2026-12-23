<template>
  <view class="fab-tabbar">
    <view class="fab-tabbar__bar">
      <view class="fab-tabbar__track">
        <!-- 滑动高亮圆：从上一个 tab 位置滑到当前选中位置 -->
        <view class="fab-tabbar__glow" :style="{ left: glowLeft }">
          <view class="fab-tabbar__glow-core"></view>
        </view>
        <view
          v-for="tab in tabs"
          :key="tab.key"
          class="fab-item"
          :class="{ 'is-active': tab.key === current }"
          hover-class="fab-item--hover"
          :hover-stay-time="80"
          @tap="onSwitch(tab)"
        >
          <view class="fab-item__icon" :key="`icon-${tab.key}-${pulse}`">
            <view class="ticon" :class="`ticon--${tab.key}`">
              <view class="ticon__extra"></view>
            </view>
          </view>
          <text class="fab-item__label">{{ tab.label }}</text>
        </view>
      </view>
    </view>
    <!-- 中央叶芽：纯装饰，不拦截点击 -->
    <view class="fab-tabbar__leaf">
      <image class="fab-tabbar__leaf-img" src="/static/illustrations/login-leaf.png" mode="aspectFit" />
    </view>
  </view>
</template>

<script setup>
/**
 * 悬浮胶囊底部导航（视频同款选中动效）：白色胶囊 + 中央叶芽 + 滑动高亮圆 + 面性图标。
 * 需与 pages.json 原生 tabBar 配合：原生栏由 App.vue 启动时隐藏，switchTab 能力保持不变。
 * props:
 *   current  String  当前页标识：checkin | record | statistics | mine
 * 说明：
 *   图标为纯 CSS 面性造型（房子/运动鞋/柱状图/人形），颜色随选中态过渡；
 *   高亮圆为「跨页滑动」：globalData 记住上一个 tab 位置，新页面挂载后
 *   圆先停在旧位置，下一帧平移到新位置，形成从起点滑到终点的位移动画；
 *   图标弹跳延迟至圆抵达后播放。
 */
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'

const props = defineProps({
  current: { type: String, required: true }
})

const tabs = [
  { key: 'checkin', label: '今日打卡', path: '/pages/checkin/index' },
  { key: 'record', label: '运动记录', path: '/pages/record/index' },
  { key: 'statistics', label: '健康统计', path: '/pages/statistics/index' },
  { key: 'mine', label: '我的', path: '/pages/mine/index' }
]

const activeIndex = computed(() => Math.max(0, tabs.findIndex(tab => tab.key === props.current)))

/* 跨页面滑动：全局记住上一个 tab 位置，新页面的导航先渲染在旧位置再滑过来 */
const app = getApp()
if (!app.globalData) app.globalData = {}
const prevIndex = Number.isInteger(app.globalData.__tabbarIndex)
  ? app.globalData.__tabbarIndex
  : activeIndex.value
app.globalData.__tabbarIndex = activeIndex.value

const glowIndex = ref(prevIndex)
const glowLeft = computed(() => `${(glowIndex.value + 0.5) * 25}%`)

const pulse = ref(0)
onShow(() => {
  pulse.value += 1
  // 延迟一帧落位，触发 left 过渡：高亮圆从上一个 tab 滑到当前 tab
  setTimeout(() => { glowIndex.value = activeIndex.value }, 50)
})

function onSwitch(tab) {
  if (tab.key === props.current) return
  uni.switchTab({
    url: tab.path,
    fail: () => uni.showToast({ title: '页面打开失败，请重试', icon: 'none' })
  })
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.fab-tabbar {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: calc(20rpx + env(safe-area-inset-bottom));
  z-index: 998;
}
.fab-tabbar__bar {
  padding: 6rpx 10rpx 8rpx;
  border-radius: $radius-pill;
  background: $color-surface;
  box-shadow: 0 12rpx 40rpx rgba(44, 107, 80, 0.16), 0 2rpx 8rpx rgba(34, 51, 43, 0.05);
}
/* 图标行内容区：高亮圆以此为定位参照 */
.fab-tabbar__track {
  position: relative;
  display: flex;
  align-items: stretch;
}

/* 滑动高亮圆：从上一个 tab 槽位平移到当前槽位，带轻微过冲回弹 */
.fab-tabbar__glow {
  position: absolute;
  top: -8rpx;
  left: 12.5%;
  z-index: 0;
  width: 72rpx;
  height: 72rpx;
  transform: translateX(-50%);
  pointer-events: none;
  transition: left 0.42s cubic-bezier(0.3, 1.15, 0.4, 1);
}
.fab-tabbar__glow-core {
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-round;
  background: rgba(58, 143, 104, 0.14);
}

/* 中央叶芽：白圆座 + 水彩叶，凸出于胶囊顶边 */
.fab-tabbar__leaf {
  position: absolute;
  left: 50%;
  top: -32rpx;
  width: 88rpx;
  height: 88rpx;
  margin-left: -44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-round;
  background: $color-surface;
  box-shadow: 0 -8rpx 24rpx rgba(44, 107, 80, 0.18), 0 2rpx 8rpx rgba(34, 51, 43, 0.06);
  pointer-events: none;
}
.fab-tabbar__leaf-img { width: 60rpx; height: 60rpx; }

/* ===== 项 ===== */
.fab-item {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  min-width: 0;
  padding: 10rpx 0 6rpx;
  border-radius: $radius-lg;
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.fab-item--hover { opacity: 0.7; transform: scale(0.95); }
.fab-item__icon { width: 44rpx; height: 44rpx; }
.fab-item__label { font-size: $font-sm; color: $text-3; transition: color 0.25s ease; }
.is-active .fab-item__label { color: $color-primary; font-weight: 600; }

/* ===== 面性图标（纯 CSS，currentColor 随选中态过渡） ===== */
.ticon {
  position: relative;
  width: 44rpx;
  height: 44rpx;
  color: $text-3;
  transition: color 0.25s ease;
}
.is-active .ticon {
  color: $color-primary;
  /* 延迟到高亮圆抵达后再弹跳，起止都是原尺寸避免跳变 */
  animation: tabIconPop 0.4s ease 0.24s;
}
.ticon__extra { display: none; }

/* 房子：三角屋顶 + 圆角屋身 + 白门 */
.ticon--checkin::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 0;
  height: 0;
  transform: translateX(-50%);
  border-left: 17rpx solid transparent;
  border-right: 17rpx solid transparent;
  border-bottom: 13rpx solid currentColor;
}
.ticon--checkin::after {
  content: '';
  position: absolute;
  left: 5rpx;
  right: 5rpx;
  top: 12rpx;
  bottom: 0;
  background: currentColor;
  border-radius: 4rpx 4rpx 8rpx 8rpx;
}
.ticon--checkin .ticon__extra {
  display: block;
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 12rpx;
  height: 14rpx;
  background: $color-surface;
  border-radius: 6rpx 6rpx 0 0;
  transform: translateX(-50%);
}

/* 运动鞋：鞋底 + 鞋帮 + 白色斜纹 */
.ticon--record::before {
  content: '';
  position: absolute;
  left: 0;
  bottom: 3rpx;
  width: 44rpx;
  height: 13rpx;
  background: currentColor;
  border-radius: 7rpx 10rpx 5rpx 7rpx;
}
.ticon--record::after {
  content: '';
  position: absolute;
  left: 3rpx;
  bottom: 14rpx;
  width: 22rpx;
  height: 18rpx;
  background: currentColor;
  border-radius: 11rpx 3rpx 0 0;
  transform: skewX(-14deg);
}
.ticon--record .ticon__extra {
  display: block;
  position: absolute;
  left: 8rpx;
  bottom: 18rpx;
  width: 12rpx;
  height: 4rpx;
  background: $color-surface;
  border-radius: 2rpx;
  transform: rotate(-24deg);
}

/* 柱状图：三根圆角柱 */
.ticon--statistics::before {
  content: '';
  position: absolute;
  left: 2rpx;
  bottom: 0;
  width: 10rpx;
  height: 18rpx;
  background: currentColor;
  border-radius: 4rpx;
}
.ticon--statistics::after {
  content: '';
  position: absolute;
  right: 2rpx;
  bottom: 0;
  width: 10rpx;
  height: 32rpx;
  background: currentColor;
  border-radius: 4rpx;
}
.ticon--statistics .ticon__extra {
  display: block;
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 10rpx;
  height: 25rpx;
  margin-left: -5rpx;
  background: currentColor;
  border-radius: 4rpx;
}

/* 人形：圆头 + 肩部弧 */
.ticon--mine::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 17rpx;
  height: 17rpx;
  background: currentColor;
  border-radius: $radius-round;
  transform: translateX(-50%);
}
.ticon--mine::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 36rpx;
  height: 17rpx;
  background: currentColor;
  border-radius: 18rpx 18rpx 7rpx 7rpx;
  transform: translateX(-50%);
}

/* ===== 切换动画 ===== */
@keyframes tabIconPop {
  0% { transform: scale(1); }
  45% { transform: scale(1.16); }
  100% { transform: scale(1); }
}
</style>
