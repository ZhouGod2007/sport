import request from '@/utils/request'

/** 当前登录用户资料（若依个人中心，返回 data 为 SysUser） */
export function getProfile() {
  return request({ url: '/system/user/profile', method: 'get' })
}

/** 修改本人资料：仅昵称、邮箱、手机号、性别生效 */
export function updateProfile(data) {
  return request({ url: '/system/user/profile', method: 'put', data })
}

/** 修改本人密码：{ oldPassword, newPassword } */
export function updatePassword(data) {
  return request({ url: '/system/user/profile/updatePwd', method: 'put', data })
}
