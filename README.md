# 资治通鉴图 · 通鉴舆图

[打开地图](https://zizhimap.jia-yx.com) · [秦末楚汉之际](https://zizhimap.jia-yx.com/?year=-206) · [汉长安城](https://zizhimap.jia-yx.com/?site=han)

读《资治通鉴》时，可以把这张地图放在手边。从周威烈王二十三年（前403年）到后周显德六年（959年），沿时间轴逐年查看政权疆域、都城、城邑、关隘与山川。全图跨越 1,362 个年份，公元前一年之后直接进入公元一年。

## 从一场战役读起

打开[前205年的地图](https://zizhimap.jia-yx.com/?year=-205)，在左上角选择「彭城之战」。地图会移向彭城。在面板内阅读事件经过，查看谁进入彭城、谁回师突袭、谁趁风突围。缩小地图可以对照周边政权与河流，收起纪事后仍停留在当前视角。

- **查年份**　拖动底部时间轴，或从朝代菜单跳到某段历史。用左右箭头逐年比较。
- **看地势**　在「图层」里单独开关疆域、山影、河湖和地名。滚轮以指针为中心连续缩放，近景瓦片随视野自动加载。
- **读纪事**　点击当年大事或地图上的事件图标。点击地点查看历年纪事，返回箭头回到上一项，Esc 或点击地图空白处退出。图层菜单可调整事件类别与密度。首批收录秦汉纪事 15 组，共 41 个行动步骤。
- **看城址**　从「城址」进入秦咸阳或汉长安，点选轮廓查看复原依据和原图出处。

## 如何理解图上的位置

年份可以逐年选择，疆界按历史分期绘制。同一分期内的多个年份可能共用一套边界。纪事沿用当年的底图，战役发生时的实际控制范围可能与图示不同。

地名经《资治通鉴》原文同名筛选，卷号便于回查。同名异地、异体字和古今位置差异仍需考证。城址据图配准，秦咸阳只展示局部遗迹。近景现代水系供地形对照，古今河道可能不同。

## 本地运行

使用支持 WebGL 2 的浏览器。MapLibre GL JS、基础地图、纪事与城址随仓库提供，近景山影和现代水系需要联网。用 Node.js 启动本地 HTTP 服务，无需安装依赖。

~~~sh
npm start
npm test
~~~

访问 [本地地图](http://127.0.0.1:4174/)。部署时将静态发布目录设为 web，仓库已提供 Vercel 配置。

## 数据与维护

| 路径 | 内容 |
| --- | --- |
| [web/data](web/data) | 可直接使用的地图、纪事、城址 GeoJSON 和地形概览 |
| [scripts](scripts) | 地名校对、地图筛选、城址转换和纪事构建脚本 |
| [tests.cjs](tests.cjs) | 年份、历史分期与城址等数据检查 |

重建底图时，用 scripts/export-atlas.js 导出江山时序快照到 .local/atlas.json，并将 Natural Earth 的 ne_50m_land.geojson 保存为 .local/land.json，再运行 npm run atlas。编辑 [纪事数据](scripts/chronicle.json) 后运行 `npm run events` 生成前端文件。参见 [纪事 v1 Schema](scripts/chronicle.schema.json)。只有重新核查旧课程转写的 `npm run events:audit` 需要未公开资料，输出保存在 research 下。浏览、部署和运行测试均可直接使用仓库内成品。

地图与地形改编自 [江山时序](https://github.com/DeanChensj/jiangshan-map)（© 2026 DeanChensj），遵循 [GPL-3.0](web/data/LICENSE.txt)。其他来源包括 Natural Earth、AWS Terrain Tiles、OpenFreeMap 与 OpenStreetMap 贡献者。详见[数据说明](web/data/NOTICE.txt)和[第三方组件许可](web/vendor)。

### 录入纪事

请先阅读 [Agent 工作入口](AGENTS.md) 和 [纪事录入指南](scripts/CHRONICLE.md)，其中包含字段说明、图标选择、完整示例及验收流程。

以 [chronicle.json](scripts/chronicle.json) 为源文件，按 [v1 Schema](scripts/chronicle.schema.json) 录入。只在前端呈现可公开的内容。

- 地点以稳定 ID 为键。坐标使用 WGS84，经度在前。名称、今地、简介与沿革对应地点卡片。随年份变化的政权与行政归属写在 periods，起年包含、止年不含。没有依据时留空。
- 每个事件有独立 ID。公元前年份用负数，无公元零年。同年按录入顺序连续阅读。重要度 1 至 5 只影响概览排序和地图展示，5 最优先。
- placeIds 首项决定图标位置，其余地点参与高亮、视角计算和双向索引。位置未知可用空数组，仍能从年份概览阅读。steps 按经过排序，可为空。
- reference.volume 为通鉴卷号，excerpt 为可公开原文，lesson 为课程索引或公开简介。不要放入私有课程转写。事件类别由 type 对应的 SVG 决定，图例见 web/events-ui.js。
- 运行 `npm run events` 生成静态资源，再运行 `npm test`。浏览器只读取生成的新版文件。
