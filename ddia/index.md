# DDIA · 数据系统原理
围绕《设计数据密集型应用》整理的主题笔记。用一条查询、一次故障或一个小实验，解释系统做出取舍的原因。

[DDIA 中文版阅读入口](https://ddia.vonng.com/part-i/)

---

本节页面：

- [第 1 章 · 数据系统架构中的权衡](/design-notes/ddia/tradeoffs/): 超市收银时要快速更新几条记录，分析师却想统计各店整月的收入。两类查询该不该共用一个数据库？
- [第 2 章 · 定义非功能性需求](/design-notes/ddia/requirements/): 首页一打开就有内容，刚发的帖子却迟迟看不到。这个系统到底快不快？
- [可靠性与尾延迟](/design-notes/ddia/reliability/): 为什么平均响应很快，用户仍然频繁遇到卡顿？
- [索引与存储引擎](/design-notes/ddia/storage/): 写一条文档记录，为什么还要更新好几棵树？
- [复制与读写一致性](/design-notes/ddia/replication/): 刚上传的手册，在搜索页为什么找不到？
- [分区与热点](/design-notes/ddia/partition/): 机器翻倍，为什么最忙的节点还是忙？
- [事务与幂等](/design-notes/ddia/transactions/): 客户端超时重试，如何保证只生成一张工单？
- [流处理与事件时间](/design-notes/ddia/streams/): 迟到两分钟的点击，该记在哪一分钟？
