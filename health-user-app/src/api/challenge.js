import request from '@/utils/request'

export function getCurrentExerciseChallenge() {
  return request({ url: '/user/challenges/current', method: 'get', silentError: true })
}

export function joinCurrentExerciseChallenge() {
  return request({ url: '/user/challenges/current/join', method: 'post', silentError: true })
}
