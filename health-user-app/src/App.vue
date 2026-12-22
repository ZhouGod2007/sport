<script setup>
import { onLaunch } from '@dcloudio/uni-app'

onLaunch(() => {
  // 启动时不做强制跳转，登录态由各页面的 ensureLogin 守卫统一处理
})
</script>

<style lang="scss">
page {
  --brand: #43877a;
  --brand-strong: #285f59;
  --brand-soft: #eaf2ed;
  --ink: #263a3d;
  --muted: #7e8988;
  --line: #e5ebe6;
  --surface: #fffefa;
  --page-bg: #f1f4f0;
  --wot-color-theme: #4e8172;
  --wot-color-success: #6b9a78;
  --wot-button-primary-bg-color: #4e8172;
  background-color: var(--page-bg);
  background-image: radial-gradient(ellipse at 90% 0%, rgba(205, 220, 206, 0.22), transparent 42%);
  font-size: 28rpx;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

/* 通用卡片 */
.card {
  background: var(--surface);
  border-radius: 24rpx;
  padding: 28rpx;
  margin: 24rpx;
  border: 1rpx solid rgba(215, 226, 217, 0.8);
  box-shadow: 0 10rpx 28rpx rgba(37, 63, 56, 0.045);
}

.card-title {
  font-size: 31rpx;
  font-weight: 650;
  color: var(--ink);
  margin-bottom: 20rpx;
}

.section-caption {
  color: var(--muted);
  font-size: 23rpx;
  line-height: 1.5;
}

/* 列表空态 */
.empty-state {
  padding: 100rpx 40rpx;
  text-align: center;
  color: #8a94a6;
  font-size: 26rpx;
}

/* 底部加载更多提示 */
.load-more {
  text-align: center;
  color: #a5aebc;
  font-size: 24rpx;
  padding: 24rpx 0 40rpx;
}
</style>
