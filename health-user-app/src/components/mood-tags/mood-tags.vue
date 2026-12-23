<template>
  <view class="mood-tags">
    <view class="mood-tags__label">
      {{ label }}<text v-if="!required" class="mood-tags__optional">（选填）</text>
    </view>
    <view class="mood-tags__list">
      <view
        v-for="item in options"
        :key="item"
        class="mood-tag"
        :class="[`mood-tag--${toneOf(item)}`, { 'mood-tag--active': value === item, 'mood-tag--disabled': disabled }]"
        @tap="onSelect(item)"
      >
        <text v-if="emojiOf(item)" class="mood-tag__emoji">{{ emojiOf(item) }}</text>
        <text class="mood-tag__text">{{ item }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
/**
 * 心绪标签组（设计稿 v2.0 图 1：白底彩边胶囊 + 表情符号，五种心绪各有专属色）。
 * 选中时填充对应浅色底并加粗，再点已选中项可取消。
 * props:
 *   label    String   组标题，默认「我此刻的心情是 💗」
 *   required Boolean  是否必填，false 时标题旁显示「（选填）」
 *   options  Array    标签文案数组，今日打卡页为 ['平静','开心','疲惫','焦虑','很棒']
 *   value    String   当前选中项，空串表示未选
 *   disabled Boolean  打卡提交中禁用点击
 * emit:
 *   change(value)  点击标签；再次点击已选中项时抛出 ''（取消选中）
 */
const props = defineProps({
  label: { type: String, default: '我此刻的心情是 💗' },
  required: { type: Boolean, default: false },
  options: { type: Array, default: () => [] },
  value: { type: String, default: '' },
  disabled: { type: Boolean, default: false }
})
const emit = defineEmits(['change'])

/* 心绪 → 表情 + 配色（未匹配到的选项用中性灰） */
const MOOD_META = {
  平静: { emoji: '🍃', tone: 'green' },
  开心: { emoji: '😊', tone: 'orange' },
  疲惫: { emoji: '😔', tone: 'blue' },
  焦虑: { emoji: '😟', tone: 'yellow' },
  很棒: { emoji: '🧡', tone: 'coral' },
  // 兼容旧数据文案
  清静: { emoji: '🍃', tone: 'green' },
  平和: { emoji: '😌', tone: 'green' },
  精进: { emoji: '🔥', tone: 'orange' },
  元气: { emoji: '☀️', tone: 'yellow' }
}
function emojiOf(item) {
  return MOOD_META[item]?.emoji || ''
}
function toneOf(item) {
  return MOOD_META[item]?.tone || 'gray'
}

function onSelect(item) {
  if (props.disabled) return
  emit('change', props.value === item ? '' : item)
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.mood-tags__label {
  font-size: $font-tag;
  font-weight: 500;
  color: $text-1;
  text-align: center;
  font-family: 'Kaiti SC', 'STKaiti', 'KaiTi', '楷体', serif;
  letter-spacing: 2rpx;
}
.mood-tags__optional {
  margin-left: 4rpx;
  font-size: $font-xs;
  font-weight: 400;
  color: $text-3;
}
.mood-tags__list {
  display: flex;
  gap: 12rpx;
  margin-top: $space-sm;
}
.mood-tag {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  padding: 16rpx 0;
  border-radius: $radius-pill;
  border: 2rpx solid $divider;
  background: $color-surface;
  color: $text-2;
  font-size: $font-cap;
  text-align: center;
  box-shadow: 0 4rpx 12rpx rgba(34, 51, 43, 0.04);
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease, border-color 0.2s ease;
}
.mood-tag__emoji { font-size: 26rpx; line-height: 1; }
.mood-tag__text { line-height: 1.2; }

/* 五种心绪专属彩边 */
.mood-tag--green { border-color: rgba(58, 143, 104, 0.45); color: $color-primary; }
.mood-tag--orange { border-color: rgba(245, 163, 92, 0.6); color: $color-accent-deep; }
.mood-tag--blue { border-color: rgba(123, 143, 166, 0.45); color: #64798F; }
.mood-tag--yellow { border-color: rgba(201, 162, 39, 0.5); color: #A9812F; }
.mood-tag--coral { border-color: rgba(232, 131, 111, 0.55); color: #D06A55; }
.mood-tag--gray { border-color: $divider; color: $text-2; }

/* 选中：对应浅色填充 + 加粗 */
.mood-tag--green.mood-tag--active { background: $color-primary-bg; border-color: $color-primary; font-weight: 700; }
.mood-tag--orange.mood-tag--active { background: rgba(245, 163, 92, 0.16); border-color: $color-accent-deep; font-weight: 700; }
.mood-tag--blue.mood-tag--active { background: rgba(123, 143, 166, 0.14); border-color: #64798F; font-weight: 700; }
.mood-tag--yellow.mood-tag--active { background: $color-warning-bg; border-color: #A9812F; font-weight: 700; }
.mood-tag--coral.mood-tag--active { background: rgba(232, 131, 111, 0.14); border-color: #D06A55; font-weight: 700; }
.mood-tag--gray.mood-tag--active { background: $color-tag-bg; border-color: $text-2; font-weight: 700; }

.mood-tag:active { transform: scale(0.95); }
.mood-tag--disabled { opacity: 0.6; }
</style>