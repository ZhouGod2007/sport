// 「我的」页面 Mock 数据层：字段与后端接口对齐，仅用于设计预览/字段对照，不接入运行时。
// 真实数据来源：
//   GET  /getInfo                   → { user: { userName, nickName, avatar } }
//   GET  /user/statistics/overview  → data: { currentStreakDays, totalCheckinDays, totalDurationMin }
//   GET  /user/wechat/status        → data: boolean（是否已绑定微信）
//   GET  /user/announcements        → { rows, total }（公告列表；无未读字段，红点为本地已读标记）

export const minePage = {
  user: {
    avatar: '',
    nickname: 'zyz',
    account: 'zyz',
    wechatBound: false
  },
  stats: {
    continuousDays: 371,
    totalDays: 371,
    totalDuration: 1280 // 分钟
  },
  dataMenu: [
    { key: 'achievement', icon: 'medal', label: '我的成就', desc: '查看已点亮的勋章', type: 'arrow' },
    { key: 'statistics', icon: 'chart', label: '打卡数据', desc: '查看历史打卡明细', type: 'arrow' },
    { key: 'goal', icon: 'target', label: '运动目标设置', desc: '设定每日运动目标', type: 'arrow' }
  ],
  accountMenu: [
    {
      key: 'bind',
      icon: 'wechat',
      label: '微信绑定',
      desc: '绑定后可用微信一键登录',
      type: 'tag',
      tagText: '未绑定',
      tagType: 'gray'
    },
    { key: 'notice', icon: 'notice', label: '系统公告', desc: '查看通知与服务动态', type: 'arrow', badge: true },
    { key: 'feedback', icon: 'edit', label: '意见反馈', desc: '帮助我们做得更好', type: 'arrow' },
    { key: 'about', icon: 'info', label: '关于我们', desc: '版本 V1.0.0', type: 'arrow', extra: 'V1.0.0' }
  ],
  showQuote: true
}
