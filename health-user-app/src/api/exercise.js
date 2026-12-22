import request from '@/utils/request'

/** 当前可用运动类型（仅启用，按排序值升序） */
export function getExerciseTypes() {
  return request({ url: '/user/exercise-types', method: 'get' })
}

/** 添加当前用户自己的运动类型 */
export function addCustomExerciseType(data) {
  return request({ url: '/user/exercise-types', method: 'post', data })
}

/**
 * 本人自定义运动类型（含已停用），设置页「运动类型管理」使用。
 * options.silentError=true 时失败不弹全局提示，供设置主页只做数量展示的静默降级场景。
 */
export function getMyExerciseTypes(options = {}) {
  return request({ url: '/user/exercise-types/mine', method: 'get', ...options })
}

/** 修改本人自定义运动类型名称 */
export function updateMyExerciseType(id, data) {
  return request({ url: `/user/exercise-types/${id}`, method: 'put', data })
}

/** 启用/停用本人自定义运动类型：status 传 'ENABLED' 或 'DISABLED' */
export function changeMyExerciseTypeStatus(id, status) {
  return request({ url: `/user/exercise-types/${id}/status`, method: 'put', data: { status } })
}

/** 本人运动记录分页列表 */
export function getExerciseRecords(params) {
  return request({ url: '/user/exercise-records', method: 'get', params })
}

/** 本人运动记录详情 */
export function getExerciseRecord(id) {
  return request({ url: `/user/exercise-records/${id}`, method: 'get' })
}

/** 新增本人运动记录 */
export function addExerciseRecord(data) {
  return request({ url: '/user/exercise-records', method: 'post', data })
}

/** 修改本人运动记录 */
export function updateExerciseRecord(id, data) {
  return request({ url: `/user/exercise-records/${id}`, method: 'put', data })
}

/** 删除本人运动记录 */
export function deleteExerciseRecord(id) {
  return request({ url: `/user/exercise-records/${id}`, method: 'delete' })
}
