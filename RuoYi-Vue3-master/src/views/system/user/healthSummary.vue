<template>
  <el-dialog title="健康数据汇总" v-model="visible" width="860px" append-to-body>
    <div v-loading="loading">
      <el-alert
        v-if="errorMessage"
        type="error"
        :title="errorMessage"
        show-icon
        :closable="false"
      />

      <el-descriptions v-else-if="summary" :column="2" border>
        <el-descriptions-item label="登录账号">{{ summary.userName }}</el-descriptions-item>
        <el-descriptions-item label="用户昵称">{{ summary.nickName }}</el-descriptions-item>
        <el-descriptions-item label="账号状态">
          <el-tag :type="summary.status === '0' ? 'success' : 'danger'">
            {{ summary.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="最近打卡日期">
          {{ summary.lastCheckinDate || '暂无打卡' }}
        </el-descriptions-item>
        <el-descriptions-item label="累计打卡天数">{{ summary.totalCheckinDays }} 天</el-descriptions-item>
        <el-descriptions-item label="累计运动次数">{{ summary.totalExerciseCount }} 次</el-descriptions-item>
        <el-descriptions-item label="累计运动时长">{{ summary.totalDurationMin }} 分钟</el-descriptions-item>
      </el-descriptions>

      <el-empty
        v-if="!loading && !errorMessage && isEmpty"
        description="该用户暂无打卡与运动记录"
        :image-size="72"
      />

      <template v-if="summary && !errorMessage">
        <el-row :gutter="16" class="detail-row">
          <el-col :span="12">
            <h4>近期打卡（最多 7 条）</h4>
            <el-table :data="summary.recentCheckins || []" size="small" max-height="220" empty-text="暂无打卡记录">
              <el-table-column prop="checkinDate" label="日期" min-width="120" />
              <el-table-column label="心绪" min-width="100"><template #default="scope">{{ scope.row.mood || '未填写' }}</template></el-table-column>
            </el-table>
          </el-col>
          <el-col :span="12">
            <h4>近期运动（最多 7 条）</h4>
            <el-table :data="summary.recentExercises || []" size="small" max-height="220" empty-text="暂无运动记录">
              <el-table-column prop="exerciseDate" label="日期" min-width="110" />
              <el-table-column prop="exerciseTypeName" label="运动类型" min-width="100" />
              <el-table-column label="时长" width="90"><template #default="scope">{{ scope.row.durationMin }} 分钟</template></el-table-column>
            </el-table>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="detail-row">
          <el-col :span="12">
            <h4>运动类型分布</h4>
            <el-table :data="summary.exerciseTypeStats || []" size="small" max-height="210" empty-text="暂无运动类型数据">
              <el-table-column prop="exerciseTypeName" label="类型" />
              <el-table-column label="次数" width="80"><template #default="scope">{{ scope.row.recordCount }}</template></el-table-column>
              <el-table-column label="时长" width="100"><template #default="scope">{{ scope.row.totalDurationMin }} 分</template></el-table-column>
            </el-table>
          </el-col>
          <el-col :span="12">
            <h4>运动目标完成情况（最近 5 项）</h4>
            <el-empty v-if="!summary.goals?.length" description="暂无运动目标" :image-size="55" />
            <div v-for="(goal, index) in summary.goals || []" :key="`${goal.goalType}-${goal.periodStart}-${index}`" class="goal-item">
              <div class="goal-head"><span>{{ goal.goalType === 'WEEKLY_COUNT' ? '每周运动次数' : '每月运动时长' }} · {{ goal.periodStart }} 至 {{ goal.periodEnd }}</span><el-tag size="small" :type="goal.status === 'ACHIEVED' ? 'success' : goal.status === 'IN_PROGRESS' ? 'primary' : 'info'">{{ goalStatus(goal.status) }}</el-tag></div>
              <el-progress :percentage="goalPercent(goal)" :status="goal.status === 'ACHIEVED' ? 'success' : undefined" />
              <div class="goal-meta">{{ goal.currentValue ?? 0 }} / {{ goal.targetValue }} {{ goal.goalType === 'WEEKLY_COUNT' ? '次' : '分钟' }}</div>
            </div>
          </el-col>
        </el-row>
      </template>

      <p class="summary-tip">
        只读汇总，数据实时取自打卡与运动业务表；本页面不提供修改打卡、运动记录或目标的入口。
      </p>
    </div>

    <template #footer>
      <el-button @click="visible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup name="UserHealthSummary">
import { computed, ref } from 'vue'
import { getUserHealthSummary } from '@/api/health/platformStatistics'

const visible = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const summary = ref(null)

const isEmpty = computed(() => {
  if (!summary.value) {
    return false
  }
  return summary.value.totalCheckinDays === 0 && summary.value.totalExerciseCount === 0
})

/** 打开弹窗并按用户编号查询真实汇总数据 */
async function open(userId) {
  visible.value = true
  loading.value = true
  errorMessage.value = ''
  summary.value = null
  try {
    const result = await getUserHealthSummary(userId)
    summary.value = result.data || null
  } catch (error) {
    errorMessage.value = error?.message || '健康数据加载失败'
  } finally {
    loading.value = false
  }
}

function goalPercent(goal) {
  const current = Number(goal.currentValue || 0)
  const target = Number(goal.targetValue || 0)
  return target > 0 ? Math.min(100, Math.round(current * 100 / target)) : 0
}

function goalStatus(status) {
  return ({ IN_PROGRESS: '进行中', ACHIEVED: '已达成', NOT_ACHIEVED: '未达成', CANCELLED: '已取消' })[status] || status
}

defineExpose({ open })
</script>

<style scoped>
.summary-tip {
  margin: 12px 0 0;
  font-size: 12px;
  color: #909399;
}
.detail-row { margin-top: 18px; }
h4 { margin: 0 0 10px; font-size: 14px; font-weight: 600; }
.goal-item { padding: 8px 0; border-bottom: 1px solid #ebeef5; }
.goal-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 13px; }
.goal-meta { text-align: right; color: #909399; font-size: 12px; }
</style>
