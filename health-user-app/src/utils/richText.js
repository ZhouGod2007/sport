/**
 * 公告正文安全过滤（H5 与小程序通用，不依赖 DOM）：
 * 白名单标签 + 白名单属性，剔除脚本、事件属性、危险协议与 style，
 * 输出字符串供 rich-text 组件渲染。与 Web 端 DOMPurify 白名单口径一致并更收紧。
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'div', 'span', 'strong', 'b', 'em', 'i', 'u', 's',
  'ul', 'ol', 'li', 'blockquote', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'a', 'img', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'hr', 'pre', 'code'
])

const ALLOWED_ATTRS = new Set(['href', 'title', 'target', 'rel', 'src', 'alt', 'colspan', 'rowspan'])

const VOID_TAGS = new Set(['br', 'hr', 'img'])

function escapeText(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function normalizeUrlForValidation(value) {
  return value
    .replace(/&#(?:x([\da-f]+)|(\d+));?/gi, (match, hex, decimal) => {
      const code = Number.parseInt(hex || decimal, hex ? 16 : 10)
      return code >= 0 && code <= 0x7f ? String.fromCharCode(code) : '\ufffd'
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n')
    .replace(/[\u0000-\u0020\u007f]+/g, '')
    .toLowerCase()
}

/** 放行安全协议与相对地址；拒绝协议相对地址及未知协议 */
function safeUrl(value, attribute) {
  const normalized = normalizeUrlForValidation(value.trim())
  const scheme = normalized.match(/^([a-z][a-z0-9+.-]*):/)
  if (scheme) {
    const allowed = attribute === 'href'
      ? ['http', 'https', 'mailto']
      : ['http', 'https']
    if (!allowed.includes(scheme[1])) return ''
    if ((scheme[1] === 'http' || scheme[1] === 'https') && !normalized.startsWith(`${scheme[1]}://`)) {
      return ''
    }
    return value
  }
  if (normalized.startsWith('//')) return ''
  return value
}

function filterAttrs(rawAttrs) {
  const result = []
  const attrRegex = /([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)')/g
  let match
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase()
    const value = match[3] ?? match[4] ?? ''
    if (!ALLOWED_ATTRS.has(name)) continue
    if (name === 'href' || name === 'src') {
      const url = safeUrl(value, name)
      if (!url) continue
      result.push(`${name}="${escapeAttr(url)}"`)
      continue
    }
    result.push(`${name}="${escapeAttr(value)}"`)
  }
  return result.length ? ' ' + result.join(' ') : ''
}

export function sanitizeRichText(html) {
  if (!html) return ''
  // 先整体移除脚本、样式等危险块（含内容）
  let source = String(html)
    .replace(/<script[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<style[\s\S]*?<\/style\s*>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe\s*>/gi, '')
    .replace(/<object[\s\S]*?<\/object\s*>/gi, '')
    .replace(/<embed[\s\S]*?(<\/embed\s*>|\/?>)/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')

  const output = []
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^<>]*?)?)\s*(\/?)>/g
  let lastIndex = 0
  let match
  while ((match = tagRegex.exec(source)) !== null) {
    if (match.index > lastIndex) {
      output.push(escapeText(source.slice(lastIndex, match.index)))
    }
    lastIndex = tagRegex.lastIndex
    const tag = match[1].toLowerCase()
    const isClose = match[0].startsWith('</')
    if (!ALLOWED_TAGS.has(tag)) continue
    if (isClose) {
      if (!VOID_TAGS.has(tag)) output.push(`</${tag}>`)
      continue
    }
    const attrs = filterAttrs(match[2] || '')
    output.push(VOID_TAGS.has(tag) ? `<${tag}${attrs}/>` : `<${tag}${attrs}>`)
  }
  if (lastIndex < source.length) {
    output.push(escapeText(source.slice(lastIndex)))
  }
  return output.join('')
}