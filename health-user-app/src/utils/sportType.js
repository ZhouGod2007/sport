// 运动记录页展示层工具：运动类型映射、图标字形与数值格式化。
// 纯展示层，不改动任何接口调用与业务数据；色值与 styles/tokens.scss 的 $type-colors 保持一致。

/** 方案约定的运动类型映射；后端类型名会按名称模糊匹配到这里的 key */
export const SPORT_TYPES = [
  { key: 'all', label: '全部', icon: 'list', glyph: '全', color: '#3A8F68' },
  { key: 'jump', label: '跳绳训练', icon: 'rope', glyph: '绳', color: '#3A8F68' },
  { key: 'run', label: '跑步', icon: 'run', glyph: '跑', color: '#5CB389' },
  { key: 'walk', label: '步行', icon: 'walk', glyph: '走', color: '#7CC4A0' },
  { key: 'ride', label: '骑行', icon: 'bike', glyph: '骑', color: '#4CC9F0' },
  { key: 'swim', label: '游泳', icon: 'swim', glyph: '泳', color: '#4CC9F0' },
  { key: 'gym', label: '健身', icon: 'dumbbell', glyph: '练', color: '#F5A35C' }
]

/** 与 $type-colors 对应的 JS 色值表（组件通过内联样式使用） */
export const TYPE_COLORS = {
  jump: '#3A8F68',
  run: '#5CB389',
  walk: '#7CC4A0',
  ride: '#4CC9F0',
  swim: '#4CC9F0',
  gym: '#F5A35C'
}

/** 主色，与 tokens.scss 的 $color-primary 同值；供 JS 侧（showModal confirmColor 等）使用 */
export { BRAND_PRIMARY } from '@/utils/theme'

const KEYWORDS = [
  { key: 'jump', words: ['跳绳', '绳'] },
  { key: 'run', words: ['跑步', '跑'] },
  { key: 'walk', words: ['步行', '走路', '走', '健走'] },
  { key: 'ride', words: ['骑行', '骑车', '自行车'] },
  { key: 'swim', words: ['游泳', '泳'] },
  { key: 'gym', words: ['健身', '力量', '器械', '训练'] }
]

/**
 * 由后端返回的运动类型名称解析展示配置。
 * 后端类型表只有中文 name / id，没有 type key，因此这里做名称包含匹配；
 * 未匹配到时回落为默认绿色 + 名称首字，保证任何自定义类型都能正常渲染。
 */
export function resolveType(name) {
  const label = String(name || '运动').trim()
  const hit = KEYWORDS.find(item => item.words.some(word => label.includes(word)))
  const key = hit ? hit.key : 'default'
  return {
    key,
    label,
    glyph: hit ? SPORT_TYPES.find(t => t.key === key)?.glyph : label.charAt(0),
    color: hit ? TYPE_COLORS[key] : '#3A8F68'
  }
}

/** 时长展示：空/0 → 0；≥60 分钟 → 「x小时y分」；否则返回分钟数字符串 */
export function formatRecordDuration(minutes) {
  const n = Number(minutes) || 0
  if (n < 60) return String(n)
  const hours = Math.floor(n / 60)
  const rest = n % 60
  return rest ? `${hours}小时${rest}分` : `${hours}小时`
}

/** 距离展示：null/undefined → 「—」占位，单位由组件保留 */
export function formatRecordDistance(value) {
  return value === null || value === undefined || value === '' ? '—' : String(value)
}
