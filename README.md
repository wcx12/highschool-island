# 高中岛 · 黄花园

[进入校园](https://wcx12.github.io/highschool-island/)　·　[打开阅读版](https://wcx12.github.io/highschool-island/#read)

一款以重庆市巴蜀中学校黄花园校区为原型的三维散步游戏。可以在校门回头看一眼，捡一片梧桐叶，去操场跑一圈，再到菩提树下等钟响。

## 操作

- 手机按住左下角摇杆行走，推到底跑步。拖动屏幕环顾，双指缩放。点地图选站点，顺着路线自动走过去。
- 电脑用 WASD 或方向键移动，按住 Shift 跑步。鼠标拖动环顾，E 互动，M 导览，B 手记，P 第一人称，G 俯视，C 镜头回正。
- 进度存在浏览器本地，不会自动在不同浏览器或设备间同步。无 WebGL 2 时可从手记阅读各站。

## 画面取材

以[校方提供的校庆图片](https://cq.cnr.cn/cqjy/2021jyyw/20230912/t20230912_526417442.shtml)和[学校公开的校园风光](https://bashu.com.cn/BsClass/1)为外观参照。校门、楼前的菩提树、至善楼、长廊和跑道按多幅照片中的可见比例作三维建模。场景使用原创几何和程序纹理，游戏中不附原始照片。

本项目为非官方创作。岛上的地形、道路、遮挡区域和相互距离经过艺术处理，不能用于实地导航或测绘。角色与情节均属虚构。

## 本地构建

使用 Node.js 24。在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
npm start
```

打开终端显示的本机地址，也可以直接打开构建生成的 `高中岛.html`。浏览器回归使用 Playwright，可先运行 `npx playwright install chromium`，再运行 `npm run test:pages` 与 `npm run smoke`。运行 `npm run capture` 可以重拍模型的固定视角。

提交到 main 后，GitHub Actions 在干净环境中执行测试与构建，并用项目子路径检查页面和存档。仅部署静态构建目录。渲染使用 Three.js，授权声明随 HTML 保留。
