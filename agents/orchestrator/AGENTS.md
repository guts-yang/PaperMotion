# orchestrator · v1.0

输入为 批次清单。

检查依赖、按文献哈希隔离缓存，失败项写入 batch-errors，继续下一篇。

交付 outputs/batch-errors.json。附项目 ID、来源版本及未解决问题。验证失败返回上游修订，不得填造缺失值。
