# DDIA · 数据系统原理

> 《设计数据密集型应用》第二版全书导读与中文原文索引
---

点章名看笔记，点「原文」读中文译文。每章开头可按小节或图表编号跳转。

[序言](https://ddia.vonng.com/preface/)　[完整目录](https://ddia.vonng.com/toc/)　[术语表](https://ddia.vonng.com/glossary/)　[全书索引](https://ddia.vonng.com/indexes/)
{.ddia-links .ddia-tools}

## 第一部分　数据系统基础

一次读写，怎样从应用里的对象变成磁盘上的字节？　[分部导言 ↗](https://ddia.vonng.com/part-i/)
{.ddia-question}

- *01* [数据系统架构中的权衡](/design-notes/ddia/tradeoffs/) [原文 ↗](https://ddia.vonng.com/ch1/ "第 1 章中文原文")
- *02* [定义非功能性需求](/design-notes/ddia/requirements/) [原文 ↗](https://ddia.vonng.com/ch2/ "第 2 章中文原文")
- *03* [数据模型与查询语言](/design-notes/ddia/data-models/) [原文 ↗](https://ddia.vonng.com/ch3/ "第 3 章中文原文")
- *04* [存储与检索](/design-notes/ddia/storage/) [原文 ↗](https://ddia.vonng.com/ch4/ "第 4 章中文原文")
- *05* [编码与演化](/design-notes/ddia/encoding/) [原文 ↗](https://ddia.vonng.com/ch5/ "第 5 章中文原文")
{.ddia-catalog}

## 第二部分　分布式数据

数据分散到多台机器之后，哪些承诺还能兑现？　[分部导言 ↗](https://ddia.vonng.com/part-ii/)
{.ddia-question}

- *06* [复制](/design-notes/ddia/replication/) [原文 ↗](https://ddia.vonng.com/ch6/ "第 6 章中文原文")
- *07* [分片](/design-notes/ddia/partition/) [原文 ↗](https://ddia.vonng.com/ch7/ "第 7 章中文原文")
- *08* [事务](/design-notes/ddia/transactions/) [原文 ↗](https://ddia.vonng.com/ch8/ "第 8 章中文原文")
- *09* [分布式系统的麻烦](/design-notes/ddia/distributed-systems/) [原文 ↗](https://ddia.vonng.com/ch9/ "第 9 章中文原文")
- *10* [一致性与共识](/design-notes/ddia/consistency/) [原文 ↗](https://ddia.vonng.com/ch10/ "第 10 章中文原文")
{.ddia-catalog}

## 第三部分　衍生数据

从一条记录到一项决定，怎样验证结果并承担责任？　[分部导言 ↗](https://ddia.vonng.com/part-iii/)
{.ddia-question}

- *11* [批处理](/design-notes/ddia/batch/) [原文 ↗](https://ddia.vonng.com/ch11/ "第 11 章中文原文")
- *12* [流处理](/design-notes/ddia/streams/) [原文 ↗](https://ddia.vonng.com/ch12/ "第 12 章中文原文")
- *13* [流式系统的哲学](/design-notes/ddia/streaming-systems/) [原文 ↗](https://ddia.vonng.com/ch13/ "第 13 章中文原文")
- *14* [做正确的事情](/design-notes/ddia/ethics/) [原文 ↗](https://ddia.vonng.com/ch14/ "第 14 章中文原文")
{.ddia-catalog}

## 延伸阅读

[专题练习 · 可靠性与尾延迟](/design-notes/ddia/reliability/)　[后记](https://ddia.vonng.com/colophon/)　[翻译贡献者](https://ddia.vonng.com/contrib/)

《设计数据密集型应用》第二版由 Martin Kleppmann 和 Chris Riccomini 合著，冯若航（Vonng）与中文翻译贡献者翻译。本站整理个人读书笔记和项目练习，原文链接指向 [DDIA 中文站](https://ddia.vonng.com/)。

---

本节页面：

- [第 1 章 · 数据系统架构中的权衡](/design-notes/ddia/tradeoffs/): 超市收银时要快速更新几条记录，分析师却想统计各店整月的收入。两类查询该不该共用一个数据库？
- [第 2 章 · 定义非功能性需求](/design-notes/ddia/requirements/): 首页一打开就有内容，刚发的帖子却迟迟看不到。这个系统到底快不快？
- [第 3 章 · 数据模型与查询语言](/design-notes/ddia/data-models/): 一份简历很好读，为什么改个学校名称却要更新几万份简历？
- [第 4 章 · 存储与检索](/design-notes/ddia/storage/): 数据库收到一次写入，磁盘上会发生几次写入？
- [第 5 章 · 编码与演化](/design-notes/ddia/encoding/): 新版本多写了一个字段，为什么旧服务只改了姓名，却把新字段弄丢了？
- [第 6 章 · 复制](/design-notes/ddia/replication/): 刚保存的资料一度显示正确，刷新后为什么又变成旧版本？
- [第 7 章 · 分片](/design-notes/ddia/partition/): 给集群加了一倍机器，为什么最热门的广告仍然打满一台机器？
- [第 8 章 · 事务](/design-notes/ddia/transactions/): 两名医生都确认还有同事值班，为什么最后一个人也没留下？
- [第 9 章 · 分布式系统的麻烦](/design-notes/ddia/distributed-systems/): 一台机器半分钟没回消息，能据此认定它已经宕机吗？
- [第 10 章 · 一致性与共识](/design-notes/ddia/consistency/): 两个用户同时抢同一个名字，给请求发两个不同的编号够吗？
- [第 11 章 · 批处理](/design-notes/ddia/batch/): 一夜之间统计几十亿行日志，怎样让失败的任务只重跑必要的部分？
- [第 12 章 · 流处理](/design-notes/ddia/streams/): 两次点击只隔一秒，却相差几分钟才到服务器，怎样把它们算进同一个窗口？
- [第 13 章 · 流式系统的哲学](/design-notes/ddia/streaming-systems/): 数据库只扣款一次，用户点了重试，为什么仍可能发生两次转账？
- [第 14 章 · 做正确的事情](/design-notes/ddia/ethics/): 推荐系统决定了用户能看见什么，还能用点击率来证明它猜得准吗？
