# 💗 情侣网站使用说明

这是一个纯静态的多页情侣网站，包含：

- **首页**：恋爱计时器 + 下一个纪念日倒计时 + 功能导航
- **时间线**：关于我们的重要节点
- **相册**：照片墙（点击放大）
- **情书**：信封开启动画 + 一封信
- **恋爱日记**：日常点滴记录
- **愿望清单**：想一起做的事（可勾选，进度自动保存）

## 一、怎么修改内容

**所有私人内容都集中在 `js/config.js` 一个文件里**，用记事本或任意编辑器打开修改即可。改完保存，刷新浏览器就能看到效果。

常用修改项：

| 想改什么 | 改 config.js 里的哪一处 |
|---|---|
| 网站标题 | `siteTitle` |
| 两人的昵称 | `names.me` / `names.you` |
| 在一起的日子 | `startDate`（格式 `年-月-日`） |
| 首页一句话 | `slogan` |
| 纪念日/生日 | `anniversaries` 数组 |
| 时间线内容 | `timeline` 数组 |
| 照片 | `album` 数组 |
| 情书内容 | `letter` |
| 日记 | `diary` 数组 |
| 愿望清单 | `wishes` 数组 |

> 注意：文字里如果要写英文双引号 `"`，请写成 `\"`（前面加一个反斜杠）。

## 二、怎么放照片

在 `love-site` 文件夹里新建一个 `img` 文件夹，把照片放进去（建议 JPG/PNG），
然后在 `config.js` 的 `album` 里写：

```js
{ src: "img/我的照片.jpg", text: "照片说明文字" },
```

照片没准备好时，`src` 留空 `""` 会显示好看的占位卡片，不影响其它功能。

## 三、本地预览

最简单：直接双击打开 `index.html` 就能看（计时、倒计时、愿望勾选都能用）。

也可以启动一个本地服务器（更接近真实部署）：

```bash
# 在 love-site 文件夹里执行（需要已安装 Node.js）
npx serve .
# 或
python -m http.server 8000
```

然后浏览器访问 `http://localhost:8000`。

## 四、免费部署上线（推荐）

网站是纯静态的，不需要服务器，直接免费托管即可，手机也能访问并分享给对方。

### 方式 A：GitHub Pages（最常用）

1. 注册 <https://github.com> 账号；
2. 新建一个仓库（Repository），名字随意，如 `love-site`；
3. 把 `love-site` 文件夹里的**所有文件**上传到这个仓库；
4. 仓库页面 → Settings → Pages → Source 选 `main` 分支 → 保存；
5. 稍等几分钟，会得到一个网址：`https://你的用户名.github.io/love-site/`。

### 方式 B：Netlify（拖拽即可，最简单）

1. 打开 <https://app.netlify.com> 用 GitHub 登录；
2. 把整个 `love-site` 文件夹直接**拖到网页上**；
3. 立刻得到一个 `xxx.netlify.app` 网址。

### 方式 C：Vercel

1. 打开 <https://vercel.com> 用 GitHub 登录；
2. Import 这个仓库，框架选 "Other"，构建命令留空；
3. 得到 `xxx.vercel.app` 网址。

## 五、文件结构

```
love-site/
├── index.html      首页（计时器 + 倒计时）
├── timeline.html   时间线
├── album.html      相册
├── letter.html     情书
├── diary.html      日记
├── wishes.html     愿望清单
├── css/
│   ├── style.css   全局样式
│   └── pages.css   各页面样式
├── js/
│   ├── config.js   ★ 内容配置（改这里！）
│   └── main.js     脚本逻辑
└── img/            （放照片，可选）
```
