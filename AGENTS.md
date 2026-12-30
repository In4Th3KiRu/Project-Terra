# Project-Terra AGENTS.md

`Project-Terra` 是位于 `Project-Sol` 下的独立本地游戏价格监控原型项目（Steam 国区史低监控）。

## 约束与原则
- 与同级子项目（如 `Project-Lua/`）保持完全隔离，不跨目录引用或修改其他子项目文件。
- 优先使用官方公开免 Key 接口（如 Steam Storefront API），不绕过任何验证码或反爬保护。
- 真实采集的价格数据与前端演示预览数据必须严格区分，不得混淆。
- 运行时数据库（`data/`）不纳入 Git 版本控制。
