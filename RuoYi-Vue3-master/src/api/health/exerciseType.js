import request from '@/utils/request'

// 查询运动类型列表（含停用）
export function listExerciseType(query) {
  return request({
    url: '/admin/exercise-types',
    method: 'get',
    params: query
  })
}

// 新增运动类型
export function addExerciseType(data) {
  return request({
    url: '/admin/exercise-types',
    method: 'post',
    data: data
  })
}

// 修改运动类型名称与排序
export function updateExerciseType(id, data) {
  return request({
    url: '/admin/exercise-types/' + id,
    method: 'put',
    data: data
  })
}

// 启用或停用运动类型
export function changeExerciseTypeStatus(id, status) {
  return request({
    url: '/admin/exercise-types/' + id + '/status',
    method: 'put',
    data: { status }
  })
}