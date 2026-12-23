<script setup>
import { onLaunch } from '@dcloudio/uni-app'

onLaunch(() => {
  // 底部导航由自定义悬浮胶囊组件（tab-bar）渲染，隐藏原生 tabBar；
  // 页面级 onShow 会再兜底调用一次，防止个别平台首帧闪现
  uni.hideTabBar({ animation: false, fail: () => {} })
  // 启动时不做强制跳转，登录态由各页面的 ensureLogin 守卫统一处理
})
</script>

<style lang="scss">
/* #ifdef H5 */
/* 自定义悬浮胶囊 tabBar：直接隐藏 H5 原生 tabBar，避免 hideTabBar 首帧闪现 */
.uni-tabbar {
  display: none !important;
}
/* #endif */

page {
  /* 以下变量为 styles/tokens.scss 同值别名；新增颜色必须先在 tokens 定义再同步此处，禁止漂移 */
  --brand: #3A8F68;          /* $color-primary */
  --brand-strong: #2C6B50;   /* $gradient-header 中段 */
  --brand-soft: #E8F3ED;     /* $color-primary-bg */
  --ink: #22332B;            /* $text-1 */
  --muted: #6B7B72;          /* $text-2 */
  --line: #EEF1F0;           /* $divider */
  --surface: #FFFFFF;        /* $color-surface */
  --page-bg: #F7FBF9;        /* $color-bg-top */
  /* wot-design-uni 主题对齐 tokens 主色/暖橘/低饱和危险色 */
  --wot-color-theme: #3A8F68;
  --wot-color-success: #3A8F68;
  --wot-color-warning: #F5A35C;
  --wot-color-danger: #B85C5C;
  --wot-button-primary-bg-color: #3A8F68;
  --wot-button-primary-border-color: #3A8F68;
  /* tokens 的 CSS 变量导出，供无法 @import SCSS 的消费方使用 */
  --t-primary: #3A8F68;
  --t-primary-light: #5CB389;
  --t-accent: #F5A35C;
  --t-text-3: #9AA8A1;
  --t-radius-lg: 32rpx;
  --t-shadow-card: 0 4rpx 24rpx rgba(58, 143, 104, 0.06);
  background-color: var(--page-bg);
  background-image: radial-gradient(ellipse at 90% 0%, rgba(92, 179, 137, 0.12), transparent 42%);
  font-size: 28rpx;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

/* 通用卡片：与 tokens 系卡片同规格（32rpx 圆角、无描边、绿调柔影） */
.card {
  background: var(--surface);
  border-radius: 32rpx;
  padding: 32rpx;
  margin: 24rpx 32rpx;
  border: none;
  box-shadow: 0 4rpx 24rpx rgba(58, 143, 104, 0.06);
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 24rpx;
}

.section-caption {
  color: var(--muted);
  font-size: 23rpx;
  line-height: 1.5;
}

/* 列表空态：色值对齐 $text-3；P3 将由 empty-guide 组件取代 */
.empty-state {
  padding: 100rpx 40rpx;
  text-align: center;
  color: #9AA8A1;
  font-size: 26rpx;
}

/* 底部加载更多提示：色值对齐 $text-3；P3 将由 list-footer 组件取代 */
.load-more {
  text-align: center;
  color: #9AA8A1;
  font-size: 24rpx;
  padding: 24rpx 0 40rpx;
}
</style>
