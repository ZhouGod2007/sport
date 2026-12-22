import request from '@/utils/request'

// 平台统计概览（仅管理员）
export function getPlatformOverview(days) {
  return request({
    url: '/admin/statistics/overview',
    method: 'get',
    params: { days }
  })
}

// 平台近 N 天趋势（仅管理员）
export function getPlatformTrend(days) {
  return request({
    url: '/admin/statistics/trend',
    method: 'get',
    params: { days }
  })
}

// 指定普通用户的健康数据汇总（仅管理员，只读）
export function getUserHealthSummary(userId) {
  return request({
    url: '/admin/users/' + userId + '/summary',
    method: 'get'
  })
}
