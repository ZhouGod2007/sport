// 运动记录页 Mock 数据层：字段与后端接口对齐，仅用于设计预览/字段对照，不接入运行时。
// 真实数据来源：
//   GET  /user/exercise-records      → { rows, total }
//   GET  /user/challenges/current    → data: WeeklyExerciseChallenge
//   GET  /user/goals/current         → data: GoalView | null
//   GET  /user/exercise-types        → data: ExerciseType[]

export const recordPage = {
  // 对应 WeeklyExerciseChallenge：targetDurationMin / currentDurationMin / progressPercent
  challenge: { done: 90, target: 150, unit: '分钟', percent: 60 },
  // 对应 GoalView：progressPercent / remainingValue / periodEnd
  goal: { cycle: '本期', remainDays: 3, progress: 0.62, percent: 62 },
  total: 1,
  list: [
    {
      id: 'r001',
      exerciseTypeId: 3,
      exerciseTypeName: '步行',
      exerciseTypeStatus: 'ENABLED',
      exerciseDate: '2026-12-18',
      durationMin: 1,
      distanceKm: null,
      remark: '今日运动任务'
    }
  ],
  isEmpty: false,
  isEnded: true
}
