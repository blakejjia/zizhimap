# 通鉴舆图 · Agent 工作入口

新增、修订或批量生成纪事时，先读 [纪事录入指南](scripts/CHRONICLE.md)，再对照 [v1 Schema](scripts/chronicle.schema.json) 和 [已有数据](scripts/chronicle.json)。早期架构笔记仅供了解项目历史。

- 只编辑 `scripts/chronicle.json` 中相关的地点和事件，保留已有 ID 与无关记录。
- 运行 `npm run events` 和 `npm test`。把源数据与生成的 `web/data/events.js` 一起交付。
- 仓库公开。课程转写、私有摘录、检索日志和未核实的候选资料留在仓库发布范围之外。交付时列出改动的 ID、核对依据、存疑项与验证结果。
