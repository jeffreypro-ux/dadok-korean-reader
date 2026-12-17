# 다독 · 韩语分级阅读

一个面向个人自学的响应式韩语阅读网站：电脑端读短文，手机端复习文中词汇。

## 已实现

- 内置 10 篇 TOPIK GUIDE Level 1 真实短文，保留来源；
- 1,357 个词次均有中文释义，452 个句次均有逐句翻译；
- 辅助阅读／独立阅读两种模式；
- 点词释义、逐句翻译、全文翻译、字号调整；
- 预生成韩文真人音色朗读，支持全文、单句、词典原形与句中形式；无缓存音频时回退到浏览器语音；
- 收藏词汇时同时保存文章原句；
- 手机端语境卡片复习，支持“不认识／有点印象／认识”；
- 复习间隔与已认识状态；
- 文章库搜索、难度与阅读状态筛选；
- 手动粘贴导入、编辑和删除文章；
- 阅读进度、词汇和设置持久保存；
- JSON 数据备份与恢复；
- GitHub Pages 自动部署工作流。

## 运行

需要 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

打开终端显示的本地地址。构建生产版本：

```bash
npm run build
npm run preview
```

## 上传到 GitHub

建议创建**私有仓库**，不要把 `node_modules` 或 `dist` 上传进去。

### 网页上传

1. 解压项目文件；
2. 在 GitHub 新建仓库；
3. 选择“ uploading an existing file ”；
4. 上传解压后的全部项目文件，包括 `.github` 目录；
5. 提交到 `main` 分支。

### 命令行上传

```bash
git init
git add .
git commit -m "Initial Korean reading app"
git branch -M main
git remote add origin 你的仓库地址
git push -u origin main
```

## 开启 GitHub Pages

1. 打开仓库的 **Settings → Pages**；
2. 将 **Source** 设置为 **GitHub Actions**；
3. 推送到 `main` 后，工作流会自动构建并部署；
4. 在 Actions 中确认部署成功，再从 Pages 页面打开网站地址。

路由使用 HashRouter，适合 GitHub Pages 静态托管。

## 导入文章格式

韩文与中文使用空行分段，两种语言的段落数量必须一致。

词汇每行一个：

```text
고양이|猫|고양이가,고양이예요
마시다|喝|마셔요
```

格式为“词典原形｜中文释义｜句中形式”。多个句中形式用逗号隔开；省略第三部分时，只匹配词典原形。

## 数据边界

这是可直接静态部署的本地优先版本。学习数据保存在当前浏览器的 `localStorage`：

- 不会自动同步到其他设备；
- 清除浏览器数据会删除学习记录；
- 换设备前，请在“设置与备份”导出 JSON，再到新设备恢复；
- 云端账号、数据库与自动同步尚未接入，不应把当前版本描述为云同步版本。

内置文章的 1,178 段唯一文本均带预生成音频。未命中缓存的导入内容使用浏览器内置 `speechSynthesis`，实际音色取决于设备和浏览器。

## 内容来源

内置韩文原文来自 TOPIK GUIDE · 다독 公开分级阅读器，详见 `CREDITS.md`。中文释义与翻译用于个人学习。公开传播或商用前，请自行确认原文授权。

## 技术

React、TypeScript、Vite、Tailwind CSS、Lucide、Sonner。
