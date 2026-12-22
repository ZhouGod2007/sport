# 个人健康打卡与运动记录系统 · 前端

本仓库只包含两个前端工程，**不包含 Java 后端、数据库脚本和部署配置**。

后端为 RuoYi 3.9.2（Spring Boot + JDK 17），需要单独部署；没有后端时前端只能查看界面，无法登录和读取数据。

## 目录

| 目录 | 说明 | 技术栈 |
|---|---|---|
| `RuoYi-Vue3-master/` | 管理员后台 | Vue 3.5 + Vite 6 + Pinia + Vue Router + Element Plus + ECharts |
| `health-user-app/` | 微信小程序（普通用户端） | uni-app CLI + Vue 3 + Vite 5 + SCSS |

## 功能概览

**小程序（普通用户）**

- 登录：微信一键登录（未注册自动建号）、账号密码登录（连续输错 3 次后要求验证码）、注册、忘记密码
- 今日打卡：运动计时 → 保存运动记录 → 打卡，支持心绪与感悟、同日多次打卡
- 历史打卡：月历 + 列表
- 运动记录：新增 / 修改 / 删除、日期与类型筛选、分页、自定义运动类型
- 运动目标：每周次数 / 每月时长，实时进度
- 健康统计：概览、7/30 天趋势、年度热力图、年度回顾
- 成就系统：13 项成就、首次解锁时间、积分
- 每周挑战与全员排行榜
- 设置：个人资料、修改密码、微信绑定、运动类型管理、协议与关于

**管理后台（管理员）**

- 若依系统管理（用户、角色、菜单、部门、岗位、字典、参数、通知公告、日志）
- 健康数据总览：用户数、累计打卡、运动记录、今日打卡人数、近 7 天趋势
- 用户管理列表中的「健康数据」只读汇总弹窗
- 运动类型管理：新增、改名、排序、启用 / 停用

## 本地运行

### 1. 准备后端

先启动 MySQL、Redis 和后端服务（默认 `http://localhost:8080`）。前端不自带后端。

### 2. 管理后台

```bash
cd RuoYi-Vue3-master
npm ci
npm run dev
```

- 访问 `http://localhost:80`
- 请求前缀 `/dev-api`，由 Vite 代理到 `http://localhost:8080`（可在 `vite.config.js` 或环境变量 `VITE_API_TARGET` 修改）

生产构建：

```bash
npm run build:prod
```

产物在 `dist/`，需配合 nginx 反代 `/prod-api` 到后端。

### 3. 微信小程序

```bash
cd health-user-app
npm ci
npm run dev:mp-weixin
```

用**微信开发者工具**导入编译产物目录：

```
health-user-app/dist/dev/mp-weixin
```

不要导入 `health-user-app` 源码目录，必须导入包含 `app.json` 的产物目录。

开发时小程序直连 `http://localhost:8080`，需要在微信开发者工具中勾选「不校验合法域名」。

生产构建需要已备案的 HTTPS 后端域名：

```bash
cp .env.production.example .env.production
# 编辑 .env.production，把 https://api.example.com 换成真实域名
npm run build:mp-weixin
```

未设置 `VITE_API_BASE` 或仍使用 HTTP / 占位域名时，构建会主动报错，避免生成无法提交审核的包。

## 说明

- 仓库中不含任何密钥、密码或证书；AppID 在 `health-user-app/src/manifest.json`，AppSecret 只在后端环境变量中配置。
- `.env.production`、编译产物 `dist/`、`node_modules/` 均已在 `.gitignore` 中排除。
- 基础脚手架来自 [RuoYi-Vue](https://gitee.com/y_project/RuoYi-Vue) 3.9.2（MIT），健康打卡业务代码为本项目新增。
