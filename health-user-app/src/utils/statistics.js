// 健康统计页展示层工具：文案、格式化、热力图派生、数字动效。
// 全部为纯函数，不改动任何接口调用与业务数据。

/** 成就头卡差异化文案 */
export function getAchievementText(days) {
  const d = Number(days) || 0
  if (d >= 365) return '一整年的坚持，超棒！'
  if (d >= 100) return '百日之约，已达成！'
  if (d >= 30) return '坚持一个月，习惯正在养成'
  if (d >= 7) return '一周打卡，良好开端'
  return '从今天开始，见证改变'
}

/** 下一里程碑：7 / 30 / 100 / 365 / 之后每 100 天一档 */
export function getMilestone(days) {
  const d = Number(days) || 0
  const steps = [7, 30, 100, 365]
  for (const step of steps) {
    if (d < step) return step
  }
  return (Math.floor(d / 100) + 1) * 100
}

/** 数字千分位；空值显示 0 */
export function formatNumber(value) {
  const n = Number(value) || 0
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/** 时长 ≥ 60 分钟自动转「x小时y分」，否则返回分钟数字符串 */
export function formatDuration(minutes) {
  const n = Number(minutes) || 0
  if (n < 60) return String(n)
  const hours = Math.floor(n / 60)
  const rest = n % 60
  return rest ? `${hours}小时${rest}分` : `${hours}小时`
}

/**
 * 热力图分级：后端只返回 {date, checkedIn} 布尔值，无法直接得到单日次数。
 * 这里在展示层按「该自然周打卡天数」派生 4 级色阶，含义为周活跃度：
 * 未打卡=0，周内 1-2 天=1（轻度），3-4 天=2（正常），5 天及以上=3（满额）。
 * 若后端将来返回 count，则优先按 count 与目标值分级。
 */
export function getHeatLevel(count, target = 1) {
  if (!count) return 0
  if (count < target * 0.4) return 1
  if (count < target) return 2
  return 3
}

function weekdayIndex(dateStr) {
  const [year, month, day] = String(dateStr).split('-').map(Number)
  return (new Date(year, month - 1, day).getDay() + 6) % 7 // 周一=0
}

const HEAT_COLUMNS = 53
const HEAT_ROWS = 7
const HEAT_CAPACITY = HEAT_COLUMNS * HEAT_ROWS
const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']

/**
 * 由热力图 items 派生固定 53 列 × 7 行的渲染数据。
 * 每列按接口顺序连续放置 7 天，星期轴从首个日期所在星期开始轮转；
 * 这样既保留全部日期，又不会因自然周对齐偶尔扩张为 54 列。
 * 返回 { cells, blanks, columns, rows, weekdayLabels, monthMarks, totalDays, attendanceRate }
 */
export function buildHeatmap(items) {
  const list = Array.isArray(items) ? items : []
  const visible = list.slice(-HEAT_CAPACITY)
  const cells = visible.map((item, index) => ({
    date: item.date,
    checkedIn: Boolean(item.checkedIn),
    level: 0,
    count: Number(item.count) || 0,
    col: Math.floor(index / HEAT_ROWS),
    row: index % HEAT_ROWS
  }))

  // 按连续 7 天分桶统计活跃度，用于派生 4 级色阶
  const bucketCount = new Array(HEAT_COLUMNS).fill(0)
  cells.forEach(cell => {
    if (cell.checkedIn) bucketCount[cell.col] += 1
  })
  cells.forEach(cell => {
    if (!cell.checkedIn) {
      cell.level = 0
    } else if (cell.count > 0) {
      cell.level = getHeatLevel(cell.count, 1)
    } else {
      const count = bucketCount[cell.col]
      cell.level = count >= 5 ? 3 : (count >= 3 ? 2 : 1)
    }
  })

  // 月份轴：列首日期所在月份变化处打标，间隔不足时顺延，避免文字重叠
  const monthMarks = []
  let lastMonth = -1
  let lastMarkCol = -99
  for (let col = 0; col < HEAT_COLUMNS; col += 1) {
    const first = cells.find(cell => cell.col === col)
    if (!first) continue
    const month = Number(String(first.date).split('-')[1])
    if (month !== lastMonth && col - lastMarkCol >= 4) {
      monthMarks.push({ label: `${month}月`, col })
      lastMonth = month
      lastMarkCol = col
    }
  }

  const firstWeekday = visible.length ? weekdayIndex(visible[0].date) : 0
  const weekdayLabels = Array.from({ length: HEAT_ROWS }, (_, row) => {
    const label = WEEKDAY_LABELS[(firstWeekday + row) % HEAT_ROWS]
    return row % 2 === 0 ? `周${label}` : ''
  })
  const totalDays = list.filter(item => Boolean(item.checkedIn)).length
  const attendanceRate = list.length ? Math.round((totalDays / list.length) * 100) : 0

  return {
    cells,
    blanks: HEAT_CAPACITY - cells.length,
    columns: HEAT_COLUMNS,
    rows: HEAT_ROWS,
    weekdayLabels,
    monthMarks,
    totalDays,
    attendanceRate
  }
}

/** 日期加减天数，返回 YYYY-MM-DD */
export function shiftDate(dateStr, delta) {
  const [year, month, day] = String(dateStr).split('-').map(Number)
  const d = new Date(year, month - 1, day + delta)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * 最长连续打卡：传入热力图 items [{date, checkedIn}]，按连续日期段扫描取最长。
 * 只覆盖接口返回的日期窗口（近一年）。
 */
export function calcLongestStreak(items) {
  const set = new Set((Array.isArray(items) ? items : [])
    .filter(item => item && item.checkedIn)
    .map(item => item.date))
  let best = 0
  set.forEach(date => {
    if (set.has(shiftDate(date, -1))) return
    let len = 1
    let cursor = date
    while (set.has(shiftDate(cursor, 1))) {
      cursor = shiftDate(cursor, 1)
      len += 1
    }
    if (len > best) best = len
  })
  return best
}

/** 数字滚动递增（easeOutCubic），返回清理函数 */
export function animateNumber(from, to, duration, onUpdate) {
  const startValue = Number(from) || 0
  const endValue = Number(to) || 0
  const ms = duration || 800
  if (startValue === endValue) {
    onUpdate(endValue)
    return () => {}
  }
  const start = Date.now()
  const timer = setInterval(() => {
    const p = Math.min((Date.now() - start) / ms, 1)
    const eased = 1 - Math.pow(1 - p, 3)
    onUpdate(Math.round(startValue + (endValue - startValue) * eased))
    if (p >= 1) clearInterval(timer)
  }, 16)
  return () => clearInterval(timer)
}
