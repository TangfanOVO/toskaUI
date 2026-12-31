# toskaUI

两套可以直接上手玩的动效组件。**烟云**靠聚散和回弹表达状态，**百草集**让花、叶和水珠跟着手势变化。

[打开烟云](https://tangfanovo.github.io/toskaUI/#all)　·　[打开百草集](https://tangfanovo.github.io/toskaUI/#herbarium)

## 烟云

按下按钮，边缘冒出一小团云。拨动开关，云团拖出尾迹，再聚成一个圆点。

61 个组件，共 77 种样式。可以切换白天、灰底白云和夜间配色，单独调节速度、弹性、扭曲和烟雾。

[![烟云循环演示，包含按钮、选择框、开关、色块选择、范围日历和通知](preview/hero.gif)](https://tangfanovo.github.io/toskaUI/#all)

## 静汀 · 百草集

点亮收藏，昙花从枝头展开。压弯叶尖，水珠就弹到另一片叶子上。按顺序选三种颜色，花瓣从外向内染开。

109 个组件，另有 27 款异稿。白天和黑夜都能切换标准或枝叶版，花草可以上色，也可以用极简画法。想看清花瓣怎么展开，可以并排慢放。

[![百草集循环演示，包含昙花收藏、梅樱分段选择、叶底悬珠、月季选项、睡莲分页和三色染瓣](preview/herbarium.gif)](https://tangfanovo.github.io/toskaUI/#herbarium)

## 怎么用

- 在顶栏切换「烟云」和「百草集」。按 `⌘ K` 或 `Ctrl K` 搜索，百草集也可以直接搜花名或编号，比如 `05b`。
- 在列表里直接试玩，或点「播放这一组」。点组件名进详情，看其他样式、复制代码或复制 Prompt。
- 在百草集详情里点「自动播放」看单件循环。点「并排播放」可以按设计、枝叶、昼夜或画法对照。随时点组件接手，或按 Esc 停止。
- 烟云复制的是完整 HTML。百草集可以下载独立 HTML，也可以把 [herbarium](docs/herbarium) 目录放在项目里，用同一份脚本挂载多个组件。

## 本地开发

```sh
npm ci
npm run build
npm start
```

浏览器打开 [本地预览](http://127.0.0.1:54070/)。[烟云源码](materials/cloud)　·　[百草集源码](materials/herbarium)　·　[开发和录制说明](HANDOFF.md)

幡幡（Toska）　·　[MIT License](LICENSE)
