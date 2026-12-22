import request from '@/utils/request'

export function getTodayCheckin() {
  return request({ url: '/user/checkins/today', method: 'get' })
}

export function addCheckin(data) {
  return request({ url: '/user/checkins', method: 'post', data })
}

export function getCheckinHistory(params) {
  return request({ url: '/user/checkins', method: 'get', params })
}