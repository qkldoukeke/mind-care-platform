# 安心咨询平台

这是一个前后端分离的在线心理咨询服务平台，代码已放在 `E:\codex项目`。项目优先实现了 1 对 1 心理咨询和视频课程，并补充了审核员、客服两个角色，便于资质审核、内容审核和危机分流。

## 功能范围

- 角色：管理员、审核员、客服、心理咨询师、普通用户
- 用户：邮箱注册登录、JWT、个人资料、通知、评价
- 咨询师：入驻申请、资质审核、擅长领域、价格、排班
- 1 对 1 咨询：咨询师筛选、预约、订单、沙箱支付、Socket.io 聊天、WebRTC 信令入口、咨询记录保存
- 课程：视频课程列表、详情、章节、Video.js 播放、购买订单
- 测评：SDS/SAS 简版量表、在线答题、自动评分和建议
- 社区：文章发布、XSS 过滤、审核流、评论接口
- 后台：用户管理、咨询师/课程/文章审核、运营统计
- 部署：MySQL、Redis、MinIO 的 Docker Compose，Nginx 反向代理配置，Swagger API 入口

## 技术栈

- 前端：Vue 3、Composition API、Element Plus、Pinia、Vue Router 4、Axios、Socket.io-client、Video.js、ECharts/TinyMCE 依赖预留
- 后端：Node.js、Express、Sequelize 6、MySQL 8、Socket.io、JWT、bcrypt、Multer/MinIO 配置位、Winston、Morgan、BullMQ 依赖预留

## 启动顺序

1. 安装依赖

```bash
npm.cmd --prefix backend install
npm.cmd --prefix frontend install
```

2. 启动基础服务

```bash
docker compose up -d mysql redis minio
```

3. 初始化数据库

```bash
npm.cmd --prefix backend run seed
```

4. 启动后端

```bash
npm.cmd --prefix backend run dev
```

5. 启动前端

```bash
npm.cmd --prefix frontend run dev
```

6. 访问

- 前端：[http://localhost:3000](http://localhost:3000)
- API 文档：[http://localhost:8080/api](http://localhost:8080/api)
- 健康检查：[http://localhost:8080/api/health](http://localhost:8080/api/health)
- MinIO 控制台：[http://localhost:9001](http://localhost:9001)

## 演示账号

初始化后可用以下账号登录，密码均为 `Password123`。

- 管理员：`admin@mindcare.local`
- 审核员：`audit@mindcare.local`
- 普通用户：`user@mindcare.local`
- 咨询师：`counselor@mindcare.local`

## 生产化待接入

- 支付宝/微信支付 SDK：当前为沙箱支付闭环
- 阿里云短信、邮件服务：接口配置位已保留
- MinIO 分片上传和视频转码：配置位和依赖已保留
- WebRTC：当前实现 Socket.io 信令入口和本地媒体预览，真实连麦需补 SDP/ICE 协商界面
- 隐私合规：咨询记录和测评报告字段按加密存储命名，生产需接入 KMS/密钥轮换、审计日志和数据留存策略
