# 第 6 章 · 复制

> 刚保存的资料一度显示正确，刷新后为什么又变成旧版本？
---

[阅读第 6 章全文 ↗](https://ddia.vonng.com/ch6/)　[原文 Markdown](https://ddia.vonng.com/ch6/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)　[项目练习](#practice)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 43 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch6/#sec_replication_leader">单主复制</a></strong></p>
<p><a href="https://ddia.vonng.com/ch6/#sec_replication_sync_async">同步复制与异步复制</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_new_replica">设置新的副本</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_failover">处理节点故障</a>　·　<a href="https://ddia.vonng.com/ch6/#follower-failure-catch-up-recovery">追随者失效：追赶恢复</a>　·　<a href="https://ddia.vonng.com/ch6/#leader-failure-failover">领导者失效：故障切换</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_implementation">复制日志的实现</a>　·　<a href="https://ddia.vonng.com/ch6/#statement-based-replication">基于语句的复制</a>　·　<a href="https://ddia.vonng.com/ch6/#write-ahead-log-wal-shipping">预写日志（WAL）传输</a>　·　<a href="https://ddia.vonng.com/ch6/#logical-row-based-log-replication">逻辑（基于行）日志复制</a></p>
<p><strong><a href="https://ddia.vonng.com/ch6/#sec_replication_lag">复制延迟的问题</a></strong></p>
<p><a href="https://ddia.vonng.com/ch6/#sec_replication_ryw">读己之写</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_monotonic_reads">单调读</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_consistent_prefix">一致前缀读</a>　·　<a href="https://ddia.vonng.com/ch6/#id131">复制延迟的解决方案</a></p>
<p><strong><a href="https://ddia.vonng.com/ch6/#sec_replication_multi_leader">多主复制</a></strong></p>
<p><a href="https://ddia.vonng.com/ch6/#sec_replication_multi_dc">跨地域运行</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_topologies">多主复制拓扑</a>　·　<a href="https://ddia.vonng.com/ch6/#problems-with-different-topologies">不同拓扑的问题</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_offline_clients">同步引擎与本地优先软件</a>　·　<a href="https://ddia.vonng.com/ch6/#real-time-collaboration-offline-first-and-local-first-apps">实时协作、离线优先和本地优先应用</a>　·　<a href="https://ddia.vonng.com/ch6/#pros-and-cons-of-sync-engines">同步引擎的利弊</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_write_conflicts">处理写入冲突</a>　·　<a href="https://ddia.vonng.com/ch6/#conflict-avoidance">冲突避免</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_lww">最后写入者胜（丢弃并发写入）</a>　·　<a href="https://ddia.vonng.com/ch6/#manual-conflict-resolution">手动冲突解决</a>　·　<a href="https://ddia.vonng.com/ch6/#automatic-conflict-resolution">自动冲突解决</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_crdts">CRDT 与操作变换</a>　·　<a href="https://ddia.vonng.com/ch6/#what-is-a-conflict">什么是冲突？</a></p>
<p><strong><a href="https://ddia.vonng.com/ch6/#sec_replication_leaderless">无主复制</a></strong></p>
<p><a href="https://ddia.vonng.com/ch6/#id287">当节点故障时写入数据库</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_read_repair">追赶错过的写入</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_quorum_condition">读写仲裁</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_quorum_limitations">仲裁一致性的局限</a>　·　<a href="https://ddia.vonng.com/ch6/#monitoring-staleness">监控陈旧性</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_leaderless_perf">单主与无主复制的性能</a>　·　<a href="https://ddia.vonng.com/ch6/#multi-region-operation">多地区操作</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_concurrent">检测并发写入</a>　·　<a href="https://ddia.vonng.com/ch6/#sec_replication_happens_before">“先发生”关系与并发</a>　·　<a href="https://ddia.vonng.com/ch6/#capturing-the-happens-before-relationship">捕获先发生关系</a>　·　<a href="https://ddia.vonng.com/ch6/#version-vectors">版本向量</a></p>
<p><strong><a href="https://ddia.vonng.com/ch6/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch6/#%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 16 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch6/#fig_replication_leader_follower">图 6-1</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_sync_replication">图 6-2</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_read_your_writes">图 6-3</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_monotonic_reads">图 6-4</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_consistent_prefix">图 6-5</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_multi_dc">图 6-6</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_topologies">图 6-7</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_causality">图 6-8</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_write_conflict">图 6-9</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_amazon_anomaly">图 6-10</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_ot_crdt">图 6-11</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_quorum_node_outage">图 6-12</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_quorum_overlap">图 6-13</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_concurrency">图 6-14</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_causality_single">图 6-15</a>　<a href="https://ddia.vonng.com/ch6/#fig_replication_causal_dependencies">图 6-16</a></p>
</div>
</details>


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>领导者</strong>　单主复制里负责接收写入并安排先后次序的副本。</li>
<li><strong>复制延迟</strong>　变更已在一处生效，另一处尚未追上的时间差。</li>
<li><strong>读己之写</strong>　用户读数据时可以看到自己先前成功提交的修改。</li>
<li><strong>单调读</strong>　一个会话已经看过较新的版本，后面的读取不会退回较旧版本。</li>
<li><strong>一致前缀读</strong>　看到某个结果时，不会遗漏它所依赖的前置写入。</li>
<li><strong>仲裁</strong>　获得规定数量的副本响应，才把一次操作视为成功。</li>
<li><strong>版本向量</strong>　记录各副本所知的更新进度，用于区分先后关系与并发版本。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

复制让同一份数据能在不同节点提供服务，却也让写入确认与读取可见性分开。先看谁有权接受写入，再看确认时哪些节点已经收到数据。若多处都能写，还要定义冲突怎样处理。

## 三、按原文顺序梳理的 17 个知识点 {#study-points}

### 单主写入如何传播

[回看原文 · 单主复制](https://ddia.vonng.com/ch6/#sec_replication_leader)
{.study-source}

1. *核心* **确认时机**　等待同步副本会增加写延迟，异步确认则可能在切主时丢掉尚未复制的提交。
2. *支撑* **添加副本**　先复制一致快照，再从对应的日志位置追赶，避免漏掉复制期间发生的修改。
3. *支撑* **恢复追随者**　记住已应用的日志位置，重新上线后补齐缺口。
4. *支撑* **故障切换**　选出新主后，还要让客户端更新路由，并防止旧主恢复后继续接受写入。
5. *支撑* **复制内容**　语句可能依赖非确定性函数，物理日志依赖存储格式，逻辑行变更更容易跨系统使用。

### 一个用户能看到什么

[回看原文 · 复制延迟的问题](https://ddia.vonng.com/ch6/#sec_replication_lag)
{.study-source}

6. *核心* **刚写完就读取**　可以暂时读取主库，或者等目标副本追到所需位置。
7. *支撑* **跨副本刷新**　先读到快副本再读慢副本，界面可能出现内容倒退。
8. *支撑* **因果顺序**　回复先于问题出现在页面上，意味着读者看到的历史缺了前面一段。

### 多处同时接收修改

[回看原文 · 多主复制](https://ddia.vonng.com/ch6/#sec_replication_multi_leader)
{.study-source}

9. *核心* **跨地区写入**　就近提交可以缩短等待，异地复制时却可能遇到同一对象的不同修改。
10. *背景* **离线协作**　设备断网时仍可编辑，恢复连接后必须处理彼此不知情的变更。
11. *支撑* **冲突避免**　能把同一对象的修改集中到同一处时，可以减少并发冲突。
12. *支撑* **最后写入者胜**　用一个顺序选出赢家很方便，也可能直接丢弃另一位用户的有效修改。
13. *支撑* **自动合并**　CRDT 等方法要为具体操作定义合并规则，业务上互斥的决定仍需额外处理。

### 无主复制的边界

[回看原文 · 无主复制](https://ddia.vonng.com/ch6/#sec_replication_leaderless)
{.study-source}

14. *核心* **副本修复**　读取时比较版本可以修复刚读过的数据，后台同步还能照顾冷数据。
15. *支撑* **集合相交**　固定的 N 个副本上，W 加 R 大于 N 时读写集合一定相交。
16. *核心* **仲裁的局限**　并发写、失败写和临时替代副本都可能让简单的多数派推理失效。
17. *核心* **判断并发**　两次写入若互相都没有观察到对方，就可能要保留两个版本供后续合并。

## 四、逻辑关系 {#relations}

- 异步提交后立刻改读另一副本 `--因果-->` 可能看不到刚才的修改
- 不同设备离线编辑同一对象 `--因果-->` 恢复同步时需要辨别并发版本
- 单主集中排序 `--对比-->` 多主允许独立写入后合并

## 五、易混淆点 {#mixups}

**复制和备份等价吗？**　误删除也能传播给其他副本，恢复历史状态需要单独保留历史。

**读己之写和单调读有什么区别？**　前者盯住自己提交过的版本，后者盯住自己已经读到的版本。

**读写集合相交就有线性一致性吗？**　相交说明有机会遇到保存新值的节点，并发时如何选值和完成读写还要看协议。

## 六、一句话总结 {#takeaway}

先问写入何时确认，再问每种读法究竟能看到哪个版本。

## 【补充】项目练习 · 复制与读写一致性 {#practice}

主库确认提交之后，读副本可能还没有回放这一条日志。此时从副本读取的结果落后于用户刚完成的操作。这叫复制延迟。

### 先区分两种延迟

```mermaid
flowchart LR
 A[上传文档] --> B[(主库)]
 B -->|复制日志| C[(只读副本)]
 B -->|异步任务| D[解析与索引]
 D --> E[全文检索]
```

副本落后影响详情页，索引落后影响搜索结果。即便把详情查询全部切回主库，也不会加快 OCR。

### 如何读到自己的写入

上传响应直接返回文档 ID 和处理状态。详情页可短暂读取主库，或者等待副本追到指定提交位置。搜索页单独标明是否已建立索引。

同步复制能缩小特定故障下的数据损失窗口，代价是写入确认要等待更多节点。

### 再想一步

模拟索引任务暂停 30 秒，检查详情是否可读，搜索是否解释了缺失原因，恢复后是否只出现一条文档。

---

**关联阅读**　[主从复制与故障切换](/design-notes/cases/ch1/#replication)　·　[DDIA 中文版阅读入口](https://ddia.vonng.com/part-i/)
