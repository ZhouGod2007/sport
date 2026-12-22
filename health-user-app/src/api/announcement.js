import request from '@/utils/request'

/** 可见公告列表，分页；只返回若依 sys_notice 中状态正常的公告 */
export function listAnnouncements(params) {
  return request({ url: '/user/announcements', method: 'get', params })
}

/** 公告详情；已下架或关闭的公告按不存在处理（404 由页面渲染为空态，不弹全局错误提示） */
export function getAnnouncement(id) {
  return request({ url: `/user/announcements/${id}`, method: 'get', silentError: true })
}