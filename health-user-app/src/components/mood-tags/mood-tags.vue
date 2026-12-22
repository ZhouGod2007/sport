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
        :class="{ 'mood-tag--active': value === item, 'mood-tag--disabled': disabled }"
        @tap="onSelect(item)"
      >{{ item }}</view>
    </view>
  </view>
</template>

<script setup>
/**
 * 心绪标签组（P0）：flex 均分自适应屏宽，选中主色填充白字，再点已选中项可取消。
 * props:
 *   label    String   组标题，默认「今天的心绪」
 *   required Boolean  是否必填，false 时标题旁显示「（选填）」
 *   options  Array    标签文案数组，今日打卡页为 ['清静','平和','精进','元气','疲惫']
 *   value    String   当前选中项，空串表示未选
 *   disabled Boolean  打卡提交中禁用点击
 * emit:
 *   change(value)  点击标签；再次点击已选中项时抛出 ''（取消选中）
 * 使用示例：
 *   <mood-tags :options="moods" :value="mood" :disabled="submitting" @change="onMoodChange" />
 */
const props = defineProps({
  label: { type: String, default: '今天的心绪' },
  required: { type: Boolean, default: false },
  options: { type: Array, default: () => [] },
  value: { type: String, default: '' },
  disabled: { type: Boolean, default: false }
})
const emit = defineEmits(['change'])

function onSelect(item) {
  if (props.disabled) return
  emit('change', props.value === item ? '' : item)
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.mood-tags__label {
  font-size: $font-h2;
  font-weight: 600;
  color: $text-1;
}
.mood-tags__optional {
  margin-left: $space-2xs;
  font-size: $font-cap;
  font-weight: 400;
  color: $text-3;
}
.mood-tags__list {
  display: flex;
  flex-wrap: wrap;
  gap: $space-xs;
  margin-top: $space-sm;
}
.mood-tag {
  flex: 1;
  min-width: 120rpx;
  padding: $space-xs 0;
  border-radius: $radius-sm;
  background: $color-tag-bg;
  color: $text-2;
  font-size: $font-tag;
  text-align: center;
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;
}
.mood-tag--active {
  background: $color-primary;
  color: $color-surface;
  font-weight: 500;
  box-shadow: $shadow-btn;
}
.mood-tag:active { transform: scale(0.95); }
.mood-tag--disabled { opacity: 0.6; }
</style>
