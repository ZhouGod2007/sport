<template>
  <view class="legal-page">
    <view class="legal-head">
      <view class="legal-title">{{ isPrivacy ? '隐私政策' : '用户服务协议' }}</view>
      <view class="legal-meta">更新日期：2026 年 12 月 18 日</view>
    </view>

    <view class="legal-card">
      <view v-if="isPrivacy" class="legal-body">
        <view class="section">
          <view class="section-title">一、我们收集的信息</view>
          <view class="section-text">当你使用本小程序时，我们会在你授权范围内收集必要的账号信息（用户名、昵称）、你主动填写的运动与打卡记录，以及用于微信登录的匿名标识（openid）。我们不会收集与功能无关的个人信息。</view>
        </view>
        <view class="section">
          <view class="section-title">二、信息的使用</view>
          <view class="section-text">我们仅使用上述信息为你提供打卡、运动记录、统计回顾、挑战排行等核心功能，用于账号识别、数据展示与安全校验。我们不会将你的个人信息出售或提供给第三方。</view>
        </view>
        <view class="section">
          <view class="section-title">三、信息的存储与安全</view>
          <view class="section-text">你的数据存储在受保护的服务器中，并通过访问权限控制、加密传输等措施保障安全。登录凭证仅保存在你的设备本地。我们采取合理措施防止数据泄露、篡改或丢失。</view>
        </view>
        <view class="section">
          <view class="section-title">四、信息共享与披露</view>
          <view class="section-text">除法律法规另有规定或经你明确同意外，我们不会向任何第三方披露你的个人信息。排行榜仅展示昵称与汇总数据，不公开你的个人身份与联系方式。</view>
        </view>
        <view class="section">
          <view class="section-title">五、你的权利</view>
          <view class="section-text">你有权访问、更正或删除你的个人数据。如需注销账号或删除数据，请联系管理员处理。撤回授权可能导致部分功能不可用。</view>
        </view>
        <view class="section">
          <view class="section-title">六、政策更新</view>
          <view class="section-text">本政策可能因功能调整而更新，更新后将在小程序内公示。继续使用即视为你已阅读并同意更新后的政策。</view>
        </view>
      </view>

      <view v-else class="legal-body">
        <view class="section">
          <view class="section-title">一、服务说明</view>
          <view class="section-text">本小程序为个人健康打卡与运动记录工具，提供每日签到、运动记录、健康统计、目标管理、运动挑战与系统等公告功能。本协议适用于所有注册用户。</view>
        </view>
        <view class="section">
          <view class="section-title">二、账号注册与使用</view>
          <view class="section-text">你可以使用手机号/账号密码注册，或直接通过微信一键登录（未注册账号将自动创建）。你应妥善保管账号信息，因个人原因导致的账号风险由你自行承担。</view>
        </view>
        <view class="section">
          <view class="section-title">三、用户行为规范</view>
          <view class="section-text">你承诺发布与记录的内容真实、合法，不得利用本服务从事任何违法违规或损害他人权益的行为。对违规行为，我们有权限制或终止你的账号使用。</view>
        </view>
        <view class="section">
          <view class="section-title">四、数据与内容归属</view>
          <view class="section-text">你通过本服务产生的打卡与运动数据归你所有。排行榜等展示内容基于你的授权汇总呈现，具体规则见隐私政策。</view>
        </view>
        <view class="section">
          <view class="section-title">五、免责声明</view>
          <view class="section-text">本小程序提供的健康与运动数据仅供参考，不构成医疗建议。因网络故障、设备原因或不可抗力导致的服务中断，我们将尽力恢复，但不承担由此产生的间接损失。</view>
        </view>
        <view class="section">
          <view class="section-title">六、协议变更</view>
          <view class="section-text">我们可根据法律法规或功能调整修订本协议，修订后将在小程序内公示。继续使用本服务即视为你接受修订后的协议。</view>
        </view>
      </view>

      <view class="legal-footer">如对本协议有疑问，请联系系统管理员</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const isPrivacy = ref(false)

onLoad(options => {
  isPrivacy.value = options?.type === 'privacy'
  uni.setNavigationBarTitle({
    title: isPrivacy.value ? '隐私政策' : '用户服务协议'
  })
})
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.legal-page {
  min-height: 100vh;
  padding: $space-card 28rpx 60rpx;
  box-sizing: border-box;
  background: $color-bg-top;
}
.legal-head {
  padding: 12rpx $space-2xs $space-sm;
}
.legal-title {
  font-size: 38rpx;
  font-weight: 700;
  color: $text-1;
}
.legal-meta {
  margin-top: 10rpx;
  font-size: $font-sm;
  color: $text-3;
}
.legal-card {
  background: $color-surface;
  border-radius: $radius-lg;
  padding: $space-card 28rpx;
  box-shadow: $shadow-card;
}
.section {
  margin-bottom: 30rpx;
}
.section-title {
  font-size: 27rpx;
  font-weight: 600;
  color: $color-primary;
  margin-bottom: 12rpx;
}
.section-text {
  font-size: $font-cap;
  line-height: 1.7;
  color: $text-2;
  text-align: justify;
}
.legal-footer {
  margin-top: 20rpx;
  padding-top: $space-sm;
  border-top: 1rpx solid $divider;
  font-size: $font-sm;
  color: $text-3;
  text-align: center;
}
</style>
