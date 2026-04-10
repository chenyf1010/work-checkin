# 📝 工作拜访打卡系统

工作打卡记录，记录拜访客户，云端存储，团队使用，权限分离，免费部署简单

## ✨ 特性

- ✅ 自动记录打卡时间
- ✅ 支持拍照上传照片
- ✅ 输入客户单位 + 拜访内容
- ✅ 数据存在 GitHub Gist 云端免费稳定
- ✅ 每个人只能看自己数据，权限分离
- ✅ 管理员导出全部 CSV
- ✅ 纯静态网页，部署到 Netlify 免费，支持 20 人团队使用
- ✅ 手机电脑都能用，响应式布局

## 🚀 一键部署

如果你觉得好用，麻烦给点个 ⭐ 谢谢🎉

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/chenyf/work-checkin)

## ⚙️ 配置

### 1️⃣ 创建 GitHub Gist

1. 登录 GitHub → 创建一个**公开 Gist** 👉 https://gist.github.com/
2. 创建完了之后，复制你的 **Gist ID** 就是 URL 最后的那串字符
3. 创建你的 GitHub 个人访问 token 👉 https://github.com/settings/tokens → 新建 token，只需要给 gist 权限就行
4. 打开 `js/cloud.js` 填上你的 Gist ID 和 token

### 2️⃣ 部署

配置完了推送到 GitHub，点上面按钮部署到 Netlify 就搞定了

## 💡 使用

- 团队每个人打开网页，输入自己工号登录就能打卡
- 管理员打开 `admin.html` 就能看到所有人打卡记录，导出 CSV

> 完成了，有问题随时提 issue 😘

## 📝 许可证

MIT ✨ 搞定了 🎉 
