<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch">
      <el-form-item label="类型名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入运动类型名称"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部状态" clearable style="width: 160px">
          <el-option label="启用" value="ENABLED" />
          <el-option label="停用" value="DISABLED" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['health:exercisetype:add']"
        >新增</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-alert
      class="mb8"
      type="info"
      :closable="false"
      show-icon
      title="运动类型只支持启用或停用，不提供物理删除；停用后不影响已有运动记录，普通用户也不能再选到该类型。"
    />

    <el-table v-loading="loading" :data="typeList" empty-text="暂无运动类型数据">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="类型名称" align="center" prop="name" min-width="160" show-overflow-tooltip />
      <el-table-column label="排序值" align="center" prop="sortOrder" width="110">
        <template #default="scope">{{ scope.row.sortOrder }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="120">
        <template #default="scope">
          <el-tag :type="scope.row.status === 'ENABLED' ? 'success' : 'info'">
            {{ scope.row.status === 'ENABLED' ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createdAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createdAt) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['health:exercisetype:edit']"
          >修改</el-button>
          <el-button
            link
            :type="scope.row.status === 'ENABLED' ? 'warning' : 'success'"
            :icon="scope.row.status === 'ENABLED' ? 'VideoPause' : 'VideoPlay'"
            :loading="statusLoadingId === scope.row.id"
            @click="handleToggleStatus(scope.row)"
            v-hasPermi="['health:exercisetype:edit']"
          >{{ scope.row.status === 'ENABLED' ? '停用' : '启用' }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 新增或修改运动类型 -->
    <el-dialog :title="title" v-model="open" width="480px" append-to-body @closed="reset">
      <el-form ref="typeRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="类型名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入运动类型名称，如 跳绳" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="排序值" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="9999" :step="1" step-strictly controls-position="right" style="width: 180px" />
          <span class="form-tip">越小越靠前</span>
        </el-form-item>
        <el-form-item v-if="!form.id" label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="ENABLED">启用</el-radio>
            <el-radio value="DISABLED">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="submitting" @click="submitForm">确 定</el-button>
          <el-button @click="open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="ExerciseType">
import { listExerciseType, addExerciseType, updateExerciseType, changeExerciseTypeStatus } from '@/api/health/exerciseType'

const { proxy } = getCurrentInstance()

const typeList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const title = ref('')
const submitting = ref(false)
const statusLoadingId = ref(null)

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: undefined,
    status: undefined
  },
  rules: {
    name: [
      { required: true, message: '类型名称不能为空', trigger: 'blur' },
      { max: 50, message: '类型名称长度不能超过50个字符', trigger: 'blur' }
    ],
    sortOrder: [{ required: true, message: '排序值不能为空', trigger: 'blur' }],
    status: [{ required: true, message: '请选择状态', trigger: 'change' }]
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询运动类型列表（含已停用） */
function getList() {
  loading.value = true
  listExerciseType(queryParams.value).then(response => {
    typeList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    typeList.value = []
    total.value = 0
  }).finally(() => {
    loading.value = false
  })
}

/** 搜索 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置搜索 */
function resetQuery() {
  proxy.resetForm('queryRef')
  handleQuery()
}

/** 表单重置 */
function reset() {
  form.value = {
    id: undefined,
    name: undefined,
    sortOrder: 0,
    status: 'ENABLED'
  }
  submitting.value = false
  proxy.resetForm('typeRef')
}

/** 新增 */
function handleAdd() {
  reset()
  open.value = true
  title.value = '新增运动类型'
}

/** 修改名称与排序 */
function handleUpdate(row) {
  reset()
  form.value = {
    id: row.id,
    name: row.name,
    sortOrder: row.sortOrder,
    status: row.status
  }
  open.value = true
  title.value = '修改运动类型'
}

/** 提交 */
function submitForm() {
  proxy.$refs['typeRef'].validate(valid => {
    if (!valid) {
      return
    }
    submitting.value = true
    const payload = { name: form.value.name, sortOrder: form.value.sortOrder }
    const request = form.value.id
      ? updateExerciseType(form.value.id, payload)
      : addExerciseType({ ...payload, status: form.value.status })
    request.then(() => {
      proxy.$modal.msgSuccess(form.value.id ? '修改成功' : '新增成功')
      open.value = false
      getList()
    }).finally(() => {
      submitting.value = false
    })
  })
}

/** 启用 / 停用，变更前二次确认 */
function handleToggleStatus(row) {
  const toEnabled = row.status !== 'ENABLED'
  const targetStatus = toEnabled ? 'ENABLED' : 'DISABLED'
  const tip = toEnabled
    ? `确认启用运动类型“${row.name}”？启用后普通用户即可在选择列表中选择该类型。`
    : `确认停用运动类型“${row.name}”？停用后普通用户新增记录不能再选择该类型，已有历史运动记录仍会正常显示。`
  proxy.$modal.confirm(tip).then(() => {
    statusLoadingId.value = row.id
    return changeExerciseTypeStatus(row.id, targetStatus)
  }).then(() => {
    proxy.$modal.msgSuccess(toEnabled ? '启用成功' : '停用成功')
    getList()
  }).catch(() => {}).finally(() => {
    statusLoadingId.value = null
  })
}

getList()
</script>

<style scoped>
.form-tip {
  margin-left: 10px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
</style>
