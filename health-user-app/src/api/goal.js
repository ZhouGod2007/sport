import request from '@/utils/request'

/** 当前进行中目标及实时进度；没有进行中目标时 data 为 null */
export function getCurrentGoal() {
  return request({ url: '/user/goals/current', method: 'get' })
}

/**
 * 同 getCurrentGoal，但不弹全局错误提示。
 * 供运动记录页顶部入口等"失败静默降级"的展示场景使用，不影响既有调用方。
 */
export function getCurrentGoalSilent() {
  return request({ url: '/user/goals/current', method: 'get', silentError: true })
}

/** 创建目标：只提交 goalType 和 targetValue，周期与状态由服务端计算 */
export function createGoal(data) {
  return request({ url: '/user/goals', method: 'post', data })
}

/** 修改进行中目标的目标值 */
export function updateGoal(id, data) {
  return request({ url: `/user/goals/${id}`, method: 'put', data })
}

/** 取消进行中目标 */
export function cancelGoal(id) {
  return request({ url: `/user/goals/${id}/cancel`, method: 'put' })
}

/** 历史目标分页（已达成、未达成、已取消） */
export function getGoalHistory(params) {
  return request({ url: '/user/goals/history', method: 'get', params })
}