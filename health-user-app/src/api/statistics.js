import request from '@/utils/request'

/** 个人统计概览：累计打卡、连续打卡、累计运动次数与时长、当前进行中目标 */
export function getStatisticsOverview() {
  return request({ url: '/user/statistics/overview', method: 'get', silentError: true })
}

/** 运动趋势，days 只允许 7 或 30 */
export function getExerciseTrend(days) {
  return request({ url: '/user/statistics/exercise-trend', method: 'get', params: { days }, silentError: true })
}

/** 年度打卡热力图，endDate 可选，默认服务端今天 */
export function getCheckinHeatmap(endDate) {
  return request({
    url: '/user/statistics/checkin-heatmap',
    method: 'get',
    params: endDate ? { endDate } : {},
    silentError: true
  })
}

/** 所选自然年个人回顾，year 空值由后端按 Asia/Shanghai 当前年处理。 */
export function getAnnualSummary(year) {
  return request({
    url: '/user/statistics/annual-summary',
    method: 'get',
    params: year ? { year } : {},
    silentError: true
  })
}

/** 成就总览、已解锁时间与当前进度。 */
export function getAchievements() {
  return request({ url: '/user/achievements', method: 'get', silentError: true })
}

