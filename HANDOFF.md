# 交接说明

给接手的人（或 Codex）看的。仓库名 `toskaUI`，作者 幡幡（Toska），GitHub [@TangfanOVO](https://github.com/TangfanOVO)。

## 两套材质

仓库的文档站由 `tools/build.py` 构建。原烟云首页使用 `#all`，旧的组件地址保持不变。`#herbarium` 是百草集，单件地址如 `#herbarium/05b`。两套共用导航、搜索、页内目录和昼夜设置。对外入口只保留本仓库。发布目录为 `docs/`，不包含开发用批注和截图记录。

## 目录

```
README.md              仓库首页（最上面是预览大图）
HANDOFF.md             这份说明
docs/                  生成好的网站，GitHub Pages 从这里发布；别手改，改源码后重新生成
  index.html           文档站
  collections.*        双材质站点交互和样式
  herbarium/           花草运行库、目录和备用帧
  showcase.html        全部组件放一页的展示页
  c/<id>.html          每个组件一个独立文件，也就是网站上“复制代码”拿到的东西
materials/collections.js、collections.css  共用菜单与百草集的目录、检索、详情、下载
materials/herbarium/   百草集源码和构建
  src/library.js       独立组件挂载、卸载和配置
  src/player.js        自动播放与同步对照，使用独立状态，滚出视口暂停
  src/demo-*.js        每个编号的演示动作，构建时校验覆盖范围
  src/Bough.vue        顶部花枝和依次开花
  src/directory.js     用途分组与关键词
  src/g/list.js        合并各组组件与异稿
  build.mjs            编译 Vue 和 Three.js，83 的静态花像与备用帧各自按需载入
materials/cloud/src/   烟云材质的源码
  core.css             配色变量（白天、夜里、灰底白云）和公用样式
  core.pre.js          物理和画法：弹簧、烟、雾、软体、阈值滤镜、流动的块、水滴……
  core.post.js         主循环、换配色、演示脚本的执行器
  comps/<id>.*         每个组件的 html / css / js
  meta.json            展示页的分组、说明（tip 也是 Prompt 里“这个组件的交互”）
  catalog.json         文档站的目录：照 Reka 分组，每个组件有哪些样式
  demos.json           每个组件的演示脚本（假鼠标怎么点）
  docs.html            文档站页面；docs.kit.js 是站上自己的云控件和换日夜的水流
tools/
  build.py             生成 docs/
  check.js             检查全部组件页：报错、手机宽度溢出、演示能不能跑完
  addbatch.py          把一批新组件（@@@ 分段的文本文件）写进 src/
  preview/             重录 README 里的预览 GIF：grid.py → record.js → make-gifs.sh
preview/*.gif          README 用的预览图
```

## 常用命令

```bash
python3 tools/build.py                 # 改了源码以后，重新生成 docs/
npm ci && npx playwright install chromium webkit
node tools/check.js                    # 检查烟云的 77 个独立页面
npm run check:collections              # 百草集枝叶接点、菜单打断、抽屉同步、头像和整站回归
node tools/preview/portraits.js         # 改过 83 的昙花、月季或光照后，先重拍花像再构建
npm run preview                        # 重录全部预览 GIF（要装 ffmpeg），大约十分钟
```

## 给百草集加组件

在对应分组注册可挂载的组件，给主编号补上 `src/directory.js` 的用途。异稿用原编号加字母，按主编号归组。构建会检查是否有重复编号和遗漏分组。站点、独立下载和嵌入组件共用同一份模型源码。文件投放只用文件名和大小做预览。

## 给烟云加一个组件或样式

1. 在 `materials/cloud/src/comps/` 加 `<id>.html`、`<id>.css`、`<id>.js`。
2. `meta.json` 加一条（id、名字、分组、tip），`catalog.json` 里对应的 Reka 组件下面加一个样式（id、label、h、sc、isNew），`demos.json` 加演示脚本。
3. `python3 tools/build.py`，再 `node tools/check.js`。

## 烟云材质的规则（新组件照这个做）

- 组件旁边铺一块 canvas 画特效，canvas 加阈值滤镜（`#solid`）：软的烟团过了阈值就是同色、硬边、不透明的实心。
- 烟和组件是同一种材料：贴着组件冒出来时连在一起；消失是缩没，不是变淡。
- 实心＝稳定，雾＝正在变：要换位置的先化开、飘过去、再凝回来；跑起来往身后喷，停着才往上冒小云。
- 弹层 q 弹着鼓出来，关掉时化成小云散掉；越严肃的组件越安静（警告框不冒烟，但照样弹）。
- 打字、按住连发这种高频操作不冒烟；“减弱动态效果”打开时关掉所有烟、扭曲和回弹。
- 所有动都用弹簧（半隐式积分，240Hz 子步）；四个手感参数：速度、弹性、扭曲、烟雾。夸张程度跟着弹性和扭曲走，默认要安静。
- 颜色只用变量：`--bg`、`--ink`、`--body`、`--body-ink`、`--track`……换一组变量就是换一套配色。
- 压在实心上的字要反色；DOM 上的细线不能盖在实心线上（会显得空心）。
- 示例里的名字：中文 幡幡，英文 Toska（@toska）。

## 参考和许可

烟云的组件结构、键盘操作和示例文字参考 [Reka UI](https://reka-ui.com)，材质和动法的灵感来自 Tim McMasters 的 [goopUI](https://goop.timmcmasters.work)。百草集使用 Vue、Reka UI 和 Three.js，相关许可随运行库与独立 HTML 保留。
