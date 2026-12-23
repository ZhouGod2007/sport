<template>
  <view class="menu-group">
    <text v-if="title" class="menu-group__title">{{ title }}</text>
    <view class="menu-group__card">
      <view
        v-for="item in items"
        :key="item.key"
        class="menu-item"
        hover-class="menu-item--hover"
        :hover-stay-time="80"
        @tap="emit('select', item)"
      >
        <view class="menu-item__icon">
          <view class="icon" :class="`icon--${item.icon}`"><view class="icon__dot"></view></view>
        </view>
        <view class="menu-item__main">
          <text class="menu-item__label">{{ item.label }}</text>
          <text v-if="item.desc" class="menu-item__desc">{{ item.desc }}</text>
        </view>
        <view class="menu-item__extra">
          <text v-if="item.type === 'tag'" class="tag-status" :class="`tag-status--${item.tagType || 'gray'}`">{{ item.tagText }}</text>
          <text v-else-if="item.extra" class="menu-item__version">{{ item.extra }}</text>
          <view v-if="item.badge" class="menu-item__badge"></view>
          <text v-if="item.type !== 'tag' && !item.badge" class="menu-item__arrow">›</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
/**
 * 分组菜单列表（P0，全局复用：我的页、设置页、公告页均可套用）。
 * props:
 *   title  String  组标题，可空
 *   items  Array   菜单项
 *     item: {
 *       key,                                  // 唯一标识，回调时原样返回
 *       icon,                                 // 图标名：medal | chart | target | wechat | notice | edit | info
 *                                              //        user | lock | list | doc | shield | refresh（设置页）
 *       label, desc,                          // 标题与辅助说明
 *       type: 'arrow' | 'tag',                // 右侧形态：箭头 或 状态标签
 *       tagText, tagType: 'gray' | 'green',   // type 为 tag 时的文案与配色
 *       badge,                                // 布尔，右侧红点
 *       extra                                 // type 为 arrow 时的右侧补充文字（如版本号）
 *     }
 * emit:
 *   select(item)  点击某一项（事件名避开原生 tap 冒泡）
 * 使用示例：
 *   <menu-group title="账户与设置" :items="accountMenu" @select="onMenuSelect" />
 */
defineProps({
  title: { type: String, default: '' },
  items: { type: Array, default: () => [] }
})
const emit = defineEmits(['select'])
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.menu-group { margin-bottom: $space-sm; }
.menu-group__title {
  display: block;
  padding: 0 $space-xs $space-xs;
  font-size: $font-cap;
  color: $text-3;
}
.menu-group__card {
  overflow: hidden;
  border-radius: $radius-lg;
  background: $color-surface;
  box-shadow: $shadow-card;
}

.menu-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: $space-sm;
  padding: $space-card;
  transition: background 0.2s ease;
}
.menu-item--hover { background: $color-bg-top; }
/* 分隔线：左缩进对齐标题（图标 72 + 间距 24 + 卡片内边距 32） */
.menu-item:not(:last-child)::after {
  content: '';
  position: absolute;
  left: $menu-divider-indent;
  right: 0;
  bottom: 0;
  height: 2rpx;
  background: $divider;
}

.menu-item__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-round;
  background: $color-primary-bg;
  color: $color-primary;
}
.menu-item__main { flex: 1; min-width: 0; }
.menu-item__label {
  display: block;
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.menu-item__desc {
  display: block;
  margin-top: $space-3xs;
  overflow: hidden;
  font-size: $font-tag;
  color: $text-3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-item__extra {
  display: flex;
  flex: none;
  align-items: center;
  gap: $space-2xs;
}
.tag-status {
  padding: $space-3xs $space-xs;
  border-radius: $radius-sm;
  font-size: $font-sm;
}
.tag-status--gray { background: $color-tag-bg; color: $text-3; }
.tag-status--green { background: $color-primary-bg; color: $color-primary; }
.menu-item__version { font-size: $font-sm; color: $text-3; }
.menu-item__badge {
  width: 14rpx;
  height: 14rpx;
  border-radius: $radius-round;
  background: $color-accent;
}
.menu-item__arrow { font-size: $font-body; color: $text-3; }

/* ===== 线性图标（2px 描边，纯 CSS，无第三方图标库） ===== */
.icon {
  position: relative;
  width: 36rpx;
  height: 36rpx;
}
.icon__dot { position: absolute; }

/* 勋章：圆环 + 绶带 */
.icon--medal::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 22rpx;
  height: 22rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
  transform: translateX(-50%);
}
.icon--medal::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 16rpx;
  height: 12rpx;
  box-sizing: border-box;
  border-left: 4rpx solid currentColor;
  border-right: 4rpx solid currentColor;
  transform: translateX(-50%);
}

/* 图表：三根柱 */
.icon--chart::before,
.icon--chart::after,
.icon--chart .icon__dot {
  content: '';
  position: absolute;
  bottom: 0;
  width: 6rpx;
  border-radius: $radius-xs;
  background: currentColor;
}
.icon--chart::before { left: 3rpx; height: 14rpx; }
.icon--chart .icon__dot { left: 15rpx; height: 22rpx; }
.icon--chart::after { right: 3rpx; height: 30rpx; }

/* 靶心：双圆环 */
.icon--target::before {
  content: '';
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
}
.icon--target::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 14rpx;
  height: 14rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
  transform: translate(-50%, -50%);
}

/* 微信：两个气泡 */
.icon--wechat::before {
  content: '';
  position: absolute;
  left: 0;
  top: 2rpx;
  width: 26rpx;
  height: 22rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-sm;
}
.icon--wechat::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 2rpx;
  width: 20rpx;
  height: 16rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-sm;
  background: $color-primary-bg;
}

/* 公告：展板 + 底座 */
.icon--notice::before {
  content: '';
  position: absolute;
  left: 2rpx;
  top: 2rpx;
  width: 32rpx;
  height: 22rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-2xs;
}
.icon--notice::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2rpx;
  width: 14rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateX(-50%);
}

/* 反馈：斜置铅笔 + 基线 */
.icon--edit::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 42%;
  width: 30rpx;
  height: 10rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-xs;
  transform: translate(-50%, -50%) rotate(-45deg);
}
.icon--edit::after {
  content: '';
  position: absolute;
  left: 2rpx;
  bottom: 0;
  width: 32rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
}

/* 关于：圆环 + i */
.icon--info::before {
  content: '';
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
}
.icon--info::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 8rpx;
  width: 4rpx;
  height: 10rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateX(-50%);
}
.icon--info .icon__dot {
  left: 50%;
  top: 8rpx;
  width: 4rpx;
  height: 4rpx;
  border-radius: $radius-round;
  background: currentColor;
  transform: translateX(-50%);
}

/* 用户：头部圆环 + 肩部弧线（设置页「个人资料」） */
.icon--user::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 2rpx;
  width: 14rpx;
  height: 14rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-round;
  transform: translateX(-50%);
}
.icon--user::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2rpx;
  width: 28rpx;
  height: 14rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-bottom: none;
  border-radius: 16rpx 16rpx 0 0;
  transform: translateX(-50%);
}

/* 锁：锁身 + 锁梁 + 锁孔（设置页「修改密码」） */
.icon--lock::before {
  content: '';
  position: absolute;
  left: 4rpx;
  bottom: 2rpx;
  width: 28rpx;
  height: 20rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-2xs;
}
.icon--lock::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 2rpx;
  width: 18rpx;
  height: 16rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-bottom: none;
  border-radius: 12rpx 12rpx 0 0;
  transform: translateX(-50%);
}
.icon--lock .icon__dot {
  left: 50%;
  bottom: 9rpx;
  width: 4rpx;
  height: 6rpx;
  border-radius: $radius-xs;
  background: currentColor;
  transform: translateX(-50%);
}

/* 列表：三横线（设置页「运动类型管理」） */
.icon--list::before,
.icon--list::after,
.icon--list .icon__dot {
  content: '';
  position: absolute;
  left: 4rpx;
  width: 28rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
}
.icon--list::before { top: 6rpx; }
.icon--list .icon__dot { top: 16rpx; }
.icon--list::after { top: 26rpx; }

/* 文档：纸张 + 两条正文线（设置页「用户服务协议」） */
.icon--doc::before {
  content: '';
  position: absolute;
  left: 6rpx;
  top: 2rpx;
  width: 24rpx;
  height: 32rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: $radius-2xs;
}
.icon--doc::after {
  content: '';
  position: absolute;
  left: 12rpx;
  top: 12rpx;
  width: 12rpx;
  height: 4rpx;
  border-radius: $radius-xs;
  background: currentColor;
  box-shadow: 0 8rpx 0 currentColor;
}

/* 盾牌：盾形 + 对勾（设置页「隐私政策」） */
.icon--shield::before {
  content: '';
  position: absolute;
  left: 4rpx;
  top: 2rpx;
  width: 28rpx;
  height: 32rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: 6rpx 6rpx 16rpx 16rpx;
}
.icon--shield::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 12rpx;
  height: 6rpx;
  box-sizing: border-box;
  border-left: 4rpx solid currentColor;
  border-bottom: 4rpx solid currentColor;
  transform: translate(-50%, -70%) rotate(-45deg);
}

/* 更新：开口圆环 + 箭头（设置页「检查更新」） */
.icon--refresh::before {
  content: '';
  position: absolute;
  inset: 2rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-right-color: transparent;
  border-radius: $radius-round;
}
.icon--refresh::after {
  content: '';
  position: absolute;
  right: 0;
  top: 4rpx;
  width: 0;
  height: 0;
  border-left: 10rpx solid currentColor;
  border-top: 7rpx solid transparent;
  border-bottom: 7rpx solid transparent;
}

/* 日历：方框 + 顶横 + 挂耳 + 日期点（我的页「年度回顾」） */
.icon--calendar::before {
  content: '';
  position: absolute;
  left: 2rpx;
  top: 5rpx;
  width: 32rpx;
  height: 29rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: 6rpx;
}
.icon--calendar::after {
  content: '';
  position: absolute;
  left: 2rpx;
  right: 2rpx;
  top: 14rpx;
  height: 4rpx;
  background: currentColor;
}
.icon--calendar .icon__dot {
  left: 50%;
  bottom: 8rpx;
  width: 8rpx;
  height: 8rpx;
  border-radius: 2rpx;
  background: currentColor;
  transform: translateX(-50%);
}

/* 喇叭：锥形筒 + 声波（我的页「系统公告」） */
.icon--horn::before {
  content: '';
  position: absolute;
  left: 2rpx;
  top: 10rpx;
  width: 16rpx;
  height: 16rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: 4rpx 0 0 4rpx;
}
.icon--horn::after {
  content: '';
  position: absolute;
  left: 14rpx;
  top: 4rpx;
  width: 0;
  height: 0;
  border-top: 14rpx solid transparent;
  border-bottom: 14rpx solid transparent;
  border-left: 14rpx solid currentColor;
}
.icon--horn .icon__dot {
  right: 0;
  top: 50%;
  width: 8rpx;
  height: 16rpx;
  box-sizing: border-box;
  border-right: 4rpx solid currentColor;
  border-radius: 0 8rpx 8rpx 0;
  transform: translateY(-50%);
}

/* 运动鞋：鞋底 + 鞋帮斜线（我的页「运动类型管理」） */
.icon--shoe::before {
  content: '';
  position: absolute;
  left: 0;
  bottom: 4rpx;
  width: 36rpx;
  height: 12rpx;
  box-sizing: border-box;
  border: 4rpx solid currentColor;
  border-radius: 4rpx 10rpx 6rpx 4rpx;
}
.icon--shoe::after {
  content: '';
  position: absolute;
  left: 2rpx;
  bottom: 14rpx;
  width: 16rpx;
  height: 14rpx;
  box-sizing: border-box;
  border-left: 4rpx solid currentColor;
  border-top: 4rpx solid currentColor;
  border-radius: 8rpx 0 0 0;
  transform: skewX(-18deg);
}
.icon--shoe .icon__dot {
  left: 20rpx;
  bottom: 16rpx;
  width: 10rpx;
  height: 4rpx;
  border-radius: 2rpx;
  background: currentColor;
  transform: rotate(-24deg);
}
</style>
