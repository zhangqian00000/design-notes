# 第 6 章 · 复制

> 刚保存的资料一度显示正确，刷新后为什么又变成旧版本？
---

[中文原文](https://ddia.vonng.com/ch6/) [章节主旨](#main-idea) [易混点](#mixups) [项目练习](#practice)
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


**阅读说明**　每组知识点上方可回到对应原文，点击正文中的图表编号可对照原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 171 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>副本、角色与确认 · 20 组</summary>
  <div><ul>
<li><strong>道格拉斯·亚当斯</strong>　章首用他在《基本无害》里的话提醒读者留心意料之外的故障。 <a href="/design-notes/ddia/replication/#read-6-0">详解</a></li>
<li><strong>复制</strong>　让联网的几台机器各自保存同一批数据。 <a href="/design-notes/ddia/replication/#read-6-0">详解</a></li>
<li><strong>副本</strong>　参与维护的每一份数据及承载它的节点。 <a href="/design-notes/ddia/replication/#read-6-0">详解</a></li>
<li><strong>地理冗余</strong>　在不同地点存数据，使一地出事时还有别处的副本可用。 <a href="/design-notes/ddia/replication/#read-6-0">详解</a></li>
<li><strong>读吞吐量</strong>　系统在单位时间内能完成的读取数。 <a href="/design-notes/ddia/replication/#read-6-0">详解</a></li>
<li><strong>分片</strong>　将一大批数据拆成由不同节点负责的部分。 <a href="/design-notes/ddia/replication/#read-6-0">详解</a></li>
<li><strong>备份</strong>　留存供事后恢复的历史数据。 <a href="/design-notes/ddia/replication/#read-6-0">详解</a></li>
<li><strong>领导者</strong>　负责接收客户端写入的副本，也叫主库或源。 <a href="/design-notes/ddia/replication/#read-6-1">详解</a></li>
<li><strong>追随者</strong>　接收领导者发来的变化并更新本地数据的副本。 <a href="/design-notes/ddia/replication/#read-6-1">详解</a></li>
<li><strong>单主复制</strong>　同一份数据只有一个负责受理写入的领导者。 <a href="/design-notes/ddia/replication/#read-6-1">详解</a></li>
<li><strong>复制日志</strong>　按顺序记下要传给其他副本的修改。 <a href="/design-notes/ddia/replication/#read-6-1">详解</a></li>
<li><strong>变更流</strong>　连续发送给下游的一系列数据变化。 <a href="/design-notes/ddia/replication/#read-6-1">详解</a></li>
<li><strong>只读副本</strong>　客户端可以查询它，更新由复制过程写入。 <a href="/design-notes/ddia/replication/#read-6-1">详解</a></li>
<li><strong>同步复制</strong>　成功响应要等约定的副本答复。 <a href="/design-notes/ddia/replication/#read-6-2">详解</a></li>
<li><strong>异步复制</strong>　下游进度不作为这次响应的必要条件。 <a href="/design-notes/ddia/replication/#read-6-2">详解</a></li>
<li><strong>半同步复制</strong>　让部分追随者同步跟进，其余在后台追赶。 <a href="/design-notes/ddia/replication/#read-6-2">详解</a></li>
<li><strong>法定人数</strong>　完成某项操作至少需要参与的副本数。 <a href="/design-notes/ddia/replication/#read-6-2">详解</a></li>
<li><strong>多数</strong>　参与者数量超过一半。 <a href="/design-notes/ddia/replication/#read-6-2">详解</a></li>
<li><strong>持久性</strong>　已确认的写入在约定的故障下仍能保留。 <a href="/design-notes/ddia/replication/#read-6-2">详解</a></li>
<li><strong>复制延迟</strong>　写入已经发生而另一份数据尚未反映它的这段落差。 <a href="/design-notes/ddia/replication/#read-6-2">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>快照、追赶与故障切换 · 25 组</summary>
  <div><ul>
<li><strong>一致快照</strong>　对应数据库某个完整时刻的副本。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>日志位点</strong>　表示复制进度的标记。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>LSN</strong>　PostgreSQL 用来定位日志位置的序列号。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>binlog位点</strong>　MySQL 在二进制日志中定位复制起点的方式。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>GTID</strong>　MySQL 识别事务的全局标识符。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>追赶</strong>　把快照之后尚未应用的变化逐一补上。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>对象存储</strong>　通过对象接口存取数据的服务，例如 S3。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>条件写入</strong>　只有当前内容满足事先约定才提交的更新。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>CAS</strong>　比较当前值，匹配预期后再改写。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>分层存储</strong>　让热数据和冷数据使用不同的存储介质。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>FUSE</strong>　在用户空间实现文件系统的接口。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>POSIX</strong>　应用可能依赖的一套文件操作等接口约定。 <a href="/design-notes/ddia/replication/#read-6-3">详解</a></li>
<li><strong>计划停机</strong>　为重启、升级等维护主动下线节点。 <a href="/design-notes/ddia/replication/#read-6-4">详解</a></li>
<li><strong>容错</strong>　部分组件故障时系统仍尽量提供既定服务。 <a href="/design-notes/ddia/replication/#read-6-4">详解</a></li>
<li><strong>恢复日志</strong>　节点用来确定崩溃前已处理进度的记录。 <a href="/design-notes/ddia/replication/#read-6-5">详解</a></li>
<li><strong>增量恢复</strong>　只补缺失的变化，不必重传整份数据库。 <a href="/design-notes/ddia/replication/#read-6-5">详解</a></li>
<li><strong>故障切换</strong>　选出替代领导者并把写请求转过去。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>心跳</strong>　定期表明节点仍可通信的消息。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>超时</strong>　在规定时段内一直没等到响应。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>控制器</strong>　负责协调或指定领导者的节点。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>选举</strong>　由副本协商哪台机器接管。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>脑裂</strong>　彼此隔开的节点同时认为自己能主持同一份写入。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>栅栏机制</strong>　让过期的领导者无法再影响受保护的资源。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>STONITH</strong>　通过强制停止旧节点阻止它继续工作的做法。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
<li><strong>自增主键</strong>　数据库借递增计数器发给新行的编号。 <a href="/design-notes/ddia/replication/#read-6-6">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>三种复制日志 · 13 组</summary>
  <div><ul>
<li><strong>重放</strong>　按日志重现已经执行的修改。 <a href="/design-notes/ddia/replication/#read-6-7">详解</a></li>
<li><strong>复制粒度</strong>　日志究竟记操作、物理变化还是记录级变化。 <a href="/design-notes/ddia/replication/#read-6-7">详解</a></li>
<li><strong>语句复制</strong>　把写入所用的查询语句交给另一节点执行。 <a href="/design-notes/ddia/replication/#read-6-8">详解</a></li>
<li><strong>非确定性</strong>　相同操作重复执行时可能出现不同结果。 <a href="/design-notes/ddia/replication/#read-6-8">详解</a></li>
<li><strong>触发器</strong>　数据变化时由数据库自动执行的逻辑。 <a href="/design-notes/ddia/replication/#read-6-8">详解</a></li>
<li><strong>副作用</strong>　执行语句时引发的其他变化。 <a href="/design-notes/ddia/replication/#read-6-8">详解</a></li>
<li><strong>预写日志</strong>　存储引擎为了故障后恢复而记下的修改，简称 WAL。 <a href="/design-notes/ddia/replication/#read-6-9">详解</a></li>
<li><strong>物理复制</strong>　复制引擎底层的数据布局变化。 <a href="/design-notes/ddia/replication/#read-6-9">详解</a></li>
<li><strong>滚动升级</strong>　逐个替换节点的程序版本。 <a href="/design-notes/ddia/replication/#read-6-9">详解</a></li>
<li><strong>逻辑复制</strong>　用表中记录的变化来说明改了什么。 <a href="/design-notes/ddia/replication/#read-6-10">详解</a></li>
<li><strong>行日志</strong>　以行的插入、删除、更新为单位的日志。 <a href="/design-notes/ddia/replication/#read-6-10">详解</a></li>
<li><strong>行标识</strong>　足以定位被改记录的信息。 <a href="/design-notes/ddia/replication/#read-6-10">详解</a></li>
<li><strong>CDC</strong>　变更数据捕获，让外部系统持续取得数据库变化。 <a href="/design-notes/ddia/replication/#read-6-10">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>复制延迟与读取保证 · 18 组</summary>
  <div><ul>
<li><strong>读扩展</strong>　增加提供查询的副本来分担请求。 <a href="/design-notes/ddia/replication/#read-6-11">详解</a></li>
<li><strong>陈旧读</strong>　读到暂未包含某些已提交修改的版本。 <a href="/design-notes/ddia/replication/#read-6-11">详解</a></li>
<li><strong>最终一致性</strong>　停止写入并让复制充分进行后，各份数据最终相同。 <a href="/design-notes/ddia/replication/#read-6-11">详解</a></li>
<li><strong>收敛</strong>　原本不同的状态逐步达到一致。 <a href="/design-notes/ddia/replication/#read-6-11">详解</a></li>
<li><strong>读己之写</strong>　一个用户提交的变化应当出现在他随后的读取中。 <a href="/design-notes/ddia/replication/#read-6-12">详解</a></li>
<li><strong>写后读一致性</strong>　本节对读己之写的另一种称呼。 <a href="/design-notes/ddia/replication/#read-6-12">详解</a></li>
<li><strong>逻辑时间戳</strong>　用序号等表示操作进度，不要求换算成实际钟点。 <a href="/design-notes/ddia/replication/#read-6-12">详解</a></li>
<li><strong>跨设备保证</strong>　同一个人换手机或电脑后仍能看到自己写过的内容。 <a href="/design-notes/ddia/replication/#read-6-12">详解</a></li>
<li><strong>会话元数据</strong>　标记用户已经完成哪些操作的辅助信息。 <a href="/design-notes/ddia/replication/#read-6-12">详解</a></li>
<li><strong>单调读</strong>　同一用户连续读取时，看到的状态不会退回更早版本。 <a href="/design-notes/ddia/replication/#read-6-13">详解</a></li>
<li><strong>固定路由</strong>　让同一用户的读取尽量落到同一副本。 <a href="/design-notes/ddia/replication/#read-6-13">详解</a></li>
<li><strong>用户标识哈希</strong>　用用户编号算出相对固定的分配结果。 <a href="/design-notes/ddia/replication/#read-6-13">详解</a></li>
<li><strong>一致前缀读</strong>　当读者看到一项变化时，它所依赖的先前变化也应已经可见。 <a href="/design-notes/ddia/replication/#read-6-14">详解</a></li>
<li><strong>因果依赖</strong>　一次操作使用了另一次操作产生的信息。 <a href="/design-notes/ddia/replication/#read-6-14">详解</a></li>
<li><strong>前缀</strong>　从有序历史的开头连续取出的一段。 <a href="/design-notes/ddia/replication/#read-6-14">详解</a></li>
<li><strong>Poons与Cake</strong>　书中用两人关于预见未来的问答演示因果关系。 <a href="/design-notes/ddia/replication/#read-6-14">详解</a></li>
<li><strong>事务保证</strong>　数据库为一组操作提供的共同承诺。 <a href="/design-notes/ddia/replication/#read-6-15">详解</a></li>
<li><strong>NewSQL</strong>　在扩展数据库的同时继续提供事务等能力的一类尝试。 <a href="/design-notes/ddia/replication/#read-6-15">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>多地区写入与拓扑 · 14 组</summary>
  <div><ul>
<li><strong>多主复制</strong>　多个领导者各自接受修改，再互相传送。 <a href="/design-notes/ddia/replication/#read-6-16">详解</a></li>
<li><strong>双向复制</strong>　两个节点都把本地产生的变化传给对方。 <a href="/design-notes/ddia/replication/#read-6-16">详解</a></li>
<li><strong>写入可用性</strong>　有故障时能否继续接受修改。 <a href="/design-notes/ddia/replication/#read-6-16">详解</a></li>
<li><strong>地区</strong>　相互隔着长距离网络的一组部署位置。 <a href="/design-notes/ddia/replication/#read-6-17">详解</a></li>
<li><strong>跨区复制</strong>　把本地变更传给其他地区。 <a href="/design-notes/ddia/replication/#read-6-17">详解</a></li>
<li><strong>本地领导者</strong>　负责接收当前地区客户端请求的主节点。 <a href="/design-notes/ddia/replication/#read-6-17">详解</a></li>
<li><strong>唯一约束</strong>　禁止两个记录使用同一个受限制的值。 <a href="/design-notes/ddia/replication/#read-6-17">详解</a></li>
<li><strong>复制拓扑</strong>　写入从来源走到其他节点的路径安排。 <a href="/design-notes/ddia/replication/#read-6-18">详解</a></li>
<li><strong>环形拓扑</strong>　每个节点把更新传给环上的下一站。 <a href="/design-notes/ddia/replication/#read-6-18">详解</a></li>
<li><strong>星形拓扑</strong>　多个节点借中心节点中转变化。 <a href="/design-notes/ddia/replication/#read-6-18">详解</a></li>
<li><strong>全对全拓扑</strong>　每个领导者直接把修改发给其余领导者。 <a href="/design-notes/ddia/replication/#read-6-18">详解</a></li>
<li><strong>中转故障</strong>　转发节点断开使其他正常节点也收不到消息。 <a href="/design-notes/ddia/replication/#read-6-19">详解</a></li>
<li><strong>消息超越</strong>　后产生的消息经更快路径先到达。 <a href="/design-notes/ddia/replication/#read-6-19">详解</a></li>
<li><strong>操作依赖</strong>　后一次修改要以前一次已经建立的数据为前提。 <a href="/design-notes/ddia/replication/#read-6-19">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>离线编辑与同步引擎 · 12 组</summary>
  <div><ul>
<li><strong>同步引擎</strong>　在后台传播本地修改、接收远端变化的组件。 <a href="/design-notes/ddia/replication/#read-6-20">详解</a></li>
<li><strong>本地副本</strong>　驻留在用户设备上、供应用直接读写的数据。 <a href="/design-notes/ddia/replication/#read-6-20">详解</a></li>
<li><strong>间歇连接</strong>　一台设备时而联网、时而断开的状态。 <a href="/design-notes/ddia/replication/#read-6-20">详解</a></li>
<li><strong>实时协作</strong>　多人编辑时能迅速看到对方的改动。 <a href="/design-notes/ddia/replication/#read-6-21">详解</a></li>
<li><strong>离线优先</strong>　失去网络后仍可继续编辑。 <a href="/design-notes/ddia/replication/#read-6-21">详解</a></li>
<li><strong>本地优先</strong>　原服务商停止运营后，用户仍应能继续使用和协作。 <a href="/design-notes/ddia/replication/#read-6-21">详解</a></li>
<li><strong>开放同步协议</strong>　不把副本交换限定在一家服务商的约定。 <a href="/design-notes/ddia/replication/#read-6-21">详解</a></li>
<li><strong>Git</strong>　允许通过不同仓库托管服务协作的版本控制系统。 <a href="/design-notes/ddia/replication/#read-6-21">详解</a></li>
<li><strong>声明式编程</strong>　应用直接描述要使用的数据，留给底层处理大量同步细节。 <a href="/design-notes/ddia/replication/#read-6-22">详解</a></li>
<li><strong>预下载</strong>　在掉线之前先把可能要用的数据放进设备。 <a href="/design-notes/ddia/replication/#read-6-22">详解</a></li>
<li><strong>Lotus·Notes</strong>　上世纪八十年代就实践过类似同步思路的系统。 <a href="/design-notes/ddia/replication/#read-6-22">详解</a></li>
<li><strong>Automerge与Yjs</strong>　支持协作数据同步的开源工具。 <a href="/design-notes/ddia/replication/#read-6-22">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>冲突检测与合并 · 25 组</summary>
  <div><ul>
<li><strong>写入冲突</strong>　不同地方分别接受的修改合到一起时产生矛盾。 <a href="/design-notes/ddia/replication/#read-6-23">详解</a></li>
<li><strong>并发写入</strong>　双方修改时都不知道对方的结果。 <a href="/design-notes/ddia/replication/#read-6-23">详解</a></li>
<li><strong>维基页面</strong>　允许多位用户修改同一份内容的页面。 <a href="/design-notes/ddia/replication/#read-6-23">详解</a></li>
<li><strong>冲突避免</strong>　预先安排有冲突可能的写入由同一地方处理。 <a href="/design-notes/ddia/replication/#read-6-24">详解</a></li>
<li><strong>归属地区</strong>　为特定用户或记录选定的写入地区。 <a href="/design-notes/ddia/replication/#read-6-24">详解</a></li>
<li><strong>LWW</strong>　最后写入者胜，按统一规则选最大时间戳对应的值。 <a href="/design-notes/ddia/replication/#read-6-25">详解</a></li>
<li><strong>平局规则</strong>　排序依据相同时让各节点选出同一结果的约定。 <a href="/design-notes/ddia/replication/#read-6-25">详解</a></li>
<li><strong>物理时钟</strong>　机器对真实时间的估计。 <a href="/design-notes/ddia/replication/#read-6-25">详解</a></li>
<li><strong>逻辑时钟</strong>　根据事件进展分配顺序信息。 <a href="/design-notes/ddia/replication/#read-6-25">详解</a></li>
<li><strong>UUID</strong>　可给独立新增的记录分配的唯一标识。 <a href="/design-notes/ddia/replication/#read-6-25">详解</a></li>
<li><strong>兄弟值</strong>　同一键下尚未彼此覆盖的多个候选值。 <a href="/design-notes/ddia/replication/#read-6-26">详解</a></li>
<li><strong>手动合并</strong>　让应用或使用者检查并选择怎样组合候选值。 <a href="/design-notes/ddia/replication/#read-6-26">详解</a></li>
<li><strong>并集</strong>　任何一边出现的元素都留下。 <a href="/design-notes/ddia/replication/#read-6-26">详解</a></li>
<li><strong>删除复活</strong>　一边删掉的元素被另一边的旧状态带回。 <a href="/design-notes/ddia/replication/#read-6-26">详解</a></li>
<li><strong>自动冲突解决</strong>　由事先定义的规则合并并发修改。 <a href="/design-notes/ddia/replication/#read-6-27">详解</a></li>
<li><strong>确定性合并</strong>　各副本拿到相同修改后算出相同结果。 <a href="/design-notes/ddia/replication/#read-6-27">详解</a></li>
<li><strong>计数器</strong>　支持增加、减少这类操作的数值。 <a href="/design-notes/ddia/replication/#read-6-27">详解</a></li>
<li><strong>映射</strong>　用键找到对应值的数据集合。 <a href="/design-notes/ddia/replication/#read-6-27">详解</a></li>
<li><strong>OT</strong>　操作变换，依据别处已执行的操作修正当前操作的位置等参数。 <a href="/design-notes/ddia/replication/#read-6-28">详解</a></li>
<li><strong>CRDT</strong>　无冲突复制数据类型，用特定数据表示和合并规则使副本收敛。 <a href="/design-notes/ddia/replication/#read-6-28">详解</a></li>
<li><strong>位置索引</strong>　从头数到操作位置所用的编号。 <a href="/design-notes/ddia/replication/#read-6-28">详解</a></li>
<li><strong>稳定标识</strong>　元素移动后仍能指认该元素的名字。 <a href="/design-notes/ddia/replication/#read-6-28">详解</a></li>
<li><strong>前驱元素</strong>　新内容紧跟在它之后的原有元素。 <a href="/design-notes/ddia/replication/#read-6-28">详解</a></li>
<li><strong>业务约束</strong>　数据无论怎样变化都必须满足的业务规则。 <a href="/design-notes/ddia/replication/#read-6-29">详解</a></li>
<li><strong>重叠预订</strong>　不同预订在同一时段占用了同一个房间。 <a href="/design-notes/ddia/replication/#read-6-29">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>无主复制与仲裁 · 21 组</summary>
  <div><ul>
<li><strong>无主复制</strong>　没有固定的单一节点负责排列所有写入。 <a href="/design-notes/ddia/replication/#read-6-30">详解</a></li>
<li><strong>Dynamo</strong>　亚马逊用于高可用键值存储的系统，带动了这条复制路线。 <a href="/design-notes/ddia/replication/#read-6-30">详解</a></li>
<li><strong>协调者</strong>　代客户端把一次请求转发到副本并收集结果的节点。 <a href="/design-notes/ddia/replication/#read-6-30">详解</a></li>
<li><strong>Riak</strong>　采用 Dynamo 风格复制的数据库。 <a href="/design-notes/ddia/replication/#read-6-30">详解</a></li>
<li><strong>Cassandra与ScyllaDB</strong>　支持按请求选择响应门槛的数据库。 <a href="/design-notes/ddia/replication/#read-6-30">详解</a></li>
<li><strong>并行读</strong>　同时向几个副本索取同一键的值。 <a href="/design-notes/ddia/replication/#read-6-31">详解</a></li>
<li><strong>版本号</strong>　附在数据上的更新标记，用于区分新旧或依赖。 <a href="/design-notes/ddia/replication/#read-6-31">详解</a></li>
<li><strong>仲裁写</strong>　收到规定数量的确认后才报告写入成功。 <a href="/design-notes/ddia/replication/#read-6-31">详解</a></li>
<li><strong>读修复</strong>　查询发现旧值后顺便把较新数据写回。 <a href="/design-notes/ddia/replication/#read-6-32">详解</a></li>
<li><strong>提示移交</strong>　可达节点代存遗漏写入，目标恢复后再交付。 <a href="/design-notes/ddia/replication/#read-6-32">详解</a></li>
<li><strong>提示</strong>　为将来补交而保存的记录。 <a href="/design-notes/ddia/replication/#read-6-32">详解</a></li>
<li><strong>反熵</strong>　后台比较副本差异并补缺的过程。 <a href="/design-notes/ddia/replication/#read-6-32">详解</a></li>
<li><strong>冷数据</strong>　很少有用户读取的数据。 <a href="/design-notes/ddia/replication/#read-6-32">详解</a></li>
<li><strong>复制因子n</strong>　特定键通常保存在多少个节点上。 <a href="/design-notes/ddia/replication/#read-6-33">详解</a></li>
<li><strong>写门槛w</strong>　报告成功前至少要收到几份写确认。 <a href="/design-notes/ddia/replication/#read-6-33">详解</a></li>
<li><strong>读门槛r</strong>　向调用者返回前至少要收齐几份读答复。 <a href="/design-notes/ddia/replication/#read-6-33">详解</a></li>
<li><strong>读写交集</strong>　两次操作各自涉及的节点中共同的那部分。 <a href="/design-notes/ddia/replication/#read-6-33">详解</a></li>
<li><strong>仲裁读</strong>　达到读门槛后比较结果的读取。 <a href="/design-notes/ddia/replication/#read-6-33">详解</a></li>
<li><strong>部分写入</strong>　只有一部分副本保存了某次修改。 <a href="/design-notes/ddia/replication/#read-6-34">详解</a></li>
<li><strong>再平衡</strong>　跨节点调整数据的负责范围。 <a href="/design-notes/ddia/replication/#read-6-34">详解</a></li>
<li><strong>线性一致性</strong>　让读写的外部表现像只操作一份随时保持最新的值。 <a href="/design-notes/ddia/replication/#read-6-34">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>陈旧性、性能与跨区响应 · 10 组</summary>
  <div><ul>
<li><strong>陈旧性</strong>　读到的内容距当前已发生的更新有多远。 <a href="/design-notes/ddia/replication/#read-6-35">详解</a></li>
<li><strong>复制进度差</strong>　以尚未处理的日志量或经过的时间表示落后程度。 <a href="/design-notes/ddia/replication/#read-6-35">详解</a></li>
<li><strong>尾延迟</strong>　最慢一小部分请求的等待时间。 <a href="/design-notes/ddia/replication/#read-6-36">详解</a></li>
<li><strong>请求对冲</strong>　发出多份请求，利用较快返回的结果减少等待。 <a href="/design-notes/ddia/replication/#read-6-36">详解</a></li>
<li><strong>灰色失效</strong>　部分请求异常而其他请求仍正常，难以简单判成宕机。 <a href="/design-notes/ddia/replication/#read-6-36">详解</a></li>
<li><strong>宽松仲裁</strong>　必要时让通常负责集合之外的可达节点也先接收写入。 <a href="/design-notes/ddia/replication/#read-6-36">详解</a></li>
<li><strong>ANY</strong>　部分系统允许用代存方式承认写入的一致性级别。 <a href="/design-notes/ddia/replication/#read-6-36">详解</a></li>
<li><strong>本地法定人数</strong>　只要求当前地区有足够多副本响应。 <a href="/design-notes/ddia/replication/#read-6-37">详解</a></li>
<li><strong>逐地区仲裁</strong>　每一个地区各自达到规定的响应门槛。 <a href="/design-notes/ddia/replication/#read-6-37">详解</a></li>
<li><strong>全局仲裁</strong>　把各地区的副本放在一起计算是否足够。 <a href="/design-notes/ddia/replication/#read-6-37">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>因果历史与版本向量 · 13 组</summary>
  <div><ul>
<li><strong>到达顺序</strong>　各节点实际接收到操作的先后。 <a href="/design-notes/ddia/replication/#read-6-38">详解</a></li>
<li><strong>永久分歧</strong>　新消息停止后各节点仍保存不同结果。 <a href="/design-notes/ddia/replication/#read-6-38">详解</a></li>
<li><strong>冲突检测</strong>　找出哪些写入互不包含对方的结果。 <a href="/design-notes/ddia/replication/#read-6-38">详解</a></li>
<li><strong>先发生</strong>　操作 B 知道或依赖 A，便说 A 先发生于 B。 <a href="/design-notes/ddia/replication/#read-6-39">详解</a></li>
<li><strong>因果并发</strong>　两项操作都未建立在另一项的结果上。 <a href="/design-notes/ddia/replication/#read-6-39">详解</a></li>
<li><strong>覆盖写入</strong>　新操作在已知旧操作的基础上改出新值。 <a href="/design-notes/ddia/replication/#read-6-39">详解</a></li>
<li><strong>因果历史</strong>　某次写入所依据的那些先前修改。 <a href="/design-notes/ddia/replication/#read-6-40">详解</a></li>
<li><strong>单键序号</strong>　单个服务器上，每收到该键一次写入就增加的编号。 <a href="/design-notes/ddia/replication/#read-6-40">详解</a></li>
<li><strong>写入上下文</strong>　客户端送回的上一次读取进度，用来说明它合并过哪些值。 <a href="/design-notes/ddia/replication/#read-6-40">详解</a></li>
<li><strong>版本向量</strong>　为同一键分别记录各副本进度的一组编号。 <a href="/design-notes/ddia/replication/#read-6-41">详解</a></li>
<li><strong>点化版本向量</strong>　细分事件和已知历史的版本向量变体，Riak 2.0 采用过它。 <a href="/design-notes/ddia/replication/#read-6-41">详解</a></li>
<li><strong>因果上下文</strong>　Riak 把版本信息编码后交给客户端带回的内容。 <a href="/design-notes/ddia/replication/#read-6-41">详解</a></li>
<li><strong>向量时钟</strong>　有时与版本向量混称，书中建议比较副本状态时用版本向量一词。 <a href="/design-notes/ddia/replication/#read-6-41">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:1">文献 1</a></strong>　B. G. Lindsay, P. G. Selinger, C. Galtieri, J. N. Gray, R. A. Lorie, T. G. Price, F. Putzolu, I. L. Traiger, and B. W. Wade · Notes on Distributed Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:2">文献 2</a></strong>　Kenny Gryp · MySQL Terminology Updates</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:3">文献 3</a></strong>　Oracle Corporation · Oracle (Active) Data Guard 19c: Real-Time Data Protection and Availability</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:4">文献 4</a></strong>　Microsoft · What is an Always On availability group?</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:5">文献 5</a></strong>　Mostafa Elhemali et al. · Amazon DynamoDB: A Scalable, Predictably Performant, and Fully Managed NoSQL Database Service</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:6">文献 6</a></strong>　Rebecca Taft et al. · CockroachDB: The Resilient Geo-Distributed SQL Database</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:7">文献 7</a></strong>　Dongxu Huang et al. · TiDB: a Raft-based HTAP database</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:8">文献 8</a></strong>　Mallory Knodel and Niels ten Oever · Terminology, Power, and Inclusive Language in Internet-Drafts and RFCs</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:9">文献 9</a></strong>　Buck Hodges · Postmortem: VSTS 4 September 2018</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:10">文献 10</a></strong>　Gunnar Morling · Leader Election With S3 Conditional Writes</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:11">文献 11</a></strong>　Vignesh Chandramohan, Rohan Desai, and Chris Riccomini · SlateDB Manifest Design</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:12">文献 12</a></strong>　Stas Kelvich · Why does Neon use Paxos instead of Raft, and what’s the difference?</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:13">文献 13</a></strong>　Dimitri Fontaine · An introduction to the pg_auto_failover project</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:14">文献 14</a></strong>　Jesse Newland · GitHub availability this week</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:15">文献 15</a></strong>　Mark Imbriaco · Downtime last Saturday</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:16">文献 16</a></strong>　John Hugg · ‘All In’ with Determinism for Performance and Testing in Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:17">文献 17</a></strong>　Hironobu Suzuki · The Internals of PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:18">文献 18</a></strong>　Amit Kapila · WAL Internals of PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:19">文献 19</a></strong>　Amit Kapila · Evolution of Logical Replication</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:20">文献 20</a></strong>　Aru Petchimuthu · Upgrade your Amazon RDS for PostgreSQL or Amazon Aurora PostgreSQL database, Part 2: Using the pglogical extension</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:21">文献 21</a></strong>　Yogeshwer Sharma et al. · Wormhole: Reliable Pub-Sub to Support Geo-Replicated Internet Services</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:22">文献 22</a></strong>　Douglas B. Terry · Replicated Data Consistency Explained Through Baseball</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:23">文献 23</a></strong>　Douglas B. Terry, Alan J. Demers, Karin Petersen, Mike J. Spreitzer, Marvin M. Theher, and Brent B. Welch · Session Guarantees for Weakly Consistent Replicated Data</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:24">文献 24</a></strong>　Werner Vogels · Eventually Consistent</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:25">文献 25</a></strong>　Simon Willison · Reply to: “My thoughts about Fly.io (so far) and other newish technology I’m getting into”</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:26">文献 26</a></strong>　Nithin Tharakan · Scaling Bitbucket’s Database</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:27">文献 27</a></strong>　Terry Pratchett. Reaper Man: A Discworld Novel. Victor Gollancz, 1991.</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:28">文献 28</a></strong>　Peter Bailis, Alan Fekete, Michael J. Franklin, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · Coordination Avoidance in Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:29">文献 29</a></strong>　Yaser Raja and Peter Celentano · PostgreSQL bi-directional replication using pglogical</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:30">文献 30</a></strong>　Robert Hodges · If You *Must* Deploy Multi-Master Replication, Read This First</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–60</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:31">文献 31</a></strong>　Lars Hofhansl · HBASE-7709: Infinite Loop Possible in Master/Master Replication</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:32">文献 32</a></strong>　John Day-Richter · What’s Different About the New Google Docs: Making Collaboration Fast</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:33">文献 33</a></strong>　Evan Wallace · How Figma’s multiplayer technology works</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:34">文献 34</a></strong>　Tuomas Artman · Scaling the Linear Sync Engine</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:35">文献 35</a></strong>　Amr Saafan · Why Sync Engines Might Be the Future of Web Applications</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:36">文献 36</a></strong>　Isaac Hagoel · Are Sync Engines The Future of Web Applications?</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:37">文献 37</a></strong>　Sujay Jayakar · A Map of Sync</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:38">文献 38</a></strong>　Alex Feyerke · Designing Offline-First Web Apps</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:39">文献 39</a></strong>　Martin Kleppmann, Adam Wiggins, Peter van Hardenberg, and Mark McGranaghan · Local-first software: You own your data, in spite of the cloud</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:40">文献 40</a></strong>　Martin Kleppmann · The past, present, and future of local-first</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:41">文献 41</a></strong>　Conrad Hofmeyr · API Calling is to Sync Engines as jQuery is to React</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:42">文献 42</a></strong>　Peter van Hardenberg and Martin Kleppmann · PushPin: Towards Production-Quality Peer-to-Peer Collaboration</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:43">文献 43</a></strong>　Leonard Kawell, Jr., Steven Beckhardt, Timothy Halvorsen, Raymond Ozzie, and Irene Greif · Replicated document management in a group communication system</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:44">文献 44</a></strong>　Ricky Pusch · Explaining how fighting games use delay-based and rollback netcode</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:45">文献 45</a></strong>　Giuseppe DeCandia, Deniz Hastorun, Madan Jampani, Gunavardhan Kakulapati, Avinash Lakshman, Alex Pilchin, Swaminathan Sivasubramanian, Peter Vosshall, and Werner Vogels · Dynamo: Amazon’s Highly Available Key-Value Store</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:46">文献 46</a></strong>　Marc Shapiro, Nuno Preguiça, Carlos Baquero, and Marek Zawirski · A Comprehensive Study of Convergent and Commutative Replicated Data Types</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:47">文献 47</a></strong>　Chengzheng Sun and Clarence Ellis · Operational Transformation in Real-Time Group Editors: Issues, Algorithms, and Achievements</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:48">文献 48</a></strong>　Joseph Gentle and Martin Kleppmann · Collaborative Text Editing with Eg-walker: Better, Faster, Smaller</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:49">文献 49</a></strong>　Dharma Shukla · Azure Cosmos DB: Pushing the frontier of globally distributed databases</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:50">文献 50</a></strong>　David K. Gifford · Weighted Voting for Replicated Data</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:51">文献 51</a></strong>　Heidi Howard, Dahlia Malkhi, and Alexander Spiegelman · Flexible Paxos: Quorum Intersection Revisited</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:52">文献 52</a></strong>　Joseph Blomstedt · Bringing Consistency to Riak</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:53">文献 53</a></strong>　Peter Bailis, Shivaram Venkataraman, Michael J. Franklin, Joseph M. Hellerstein, and Ion Stoica · Quantifying eventual consistency with PBS</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:54">文献 54</a></strong>　Colin Breck · Shared-Nothing Architectures for Server Replication and Synchronization</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:55">文献 55</a></strong>　Jeffrey Dean and Luiz André Barroso · The Tail at Scale</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:56">文献 56</a></strong>　Peng Huang, Chuanxiong Guo, Lidong Zhou, Jacob R. Lorch, Yingnong Dang, Murali Chintalapati, and Randolph Yao · Gray Failure: The Achilles’ Heel of Cloud-Scale Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:57">文献 57</a></strong>　Leslie Lamport · Time, Clocks, and the Ordering of Events in a Distributed System</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:58">文献 58</a></strong>　D. Stott Parker Jr., Gerald J. Popek, Gerard Rudisin, Allen Stoughton, Bruce J. Walker, Evelyn Walton, Johanna M. Chow, David Edwards, Stephen Kiser, and Charles Kline · Detection of Mutual Inconsistency in Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:59">文献 59</a></strong>　Nuno Preguiça, Carlos Baquero, Paulo Sérgio Almeida, Victor Fonte, and Ricardo Gonçalves · Dotted Version Vectors: Logical Clocks for Optimistic Replication</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:60">文献 60</a></strong>　Giridhar Manepalli · Clocks and Causality - Ordering Events in Distributed Systems</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 61–64</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:61">文献 61</a></strong>　Sean Cribbs · A Brief History of Time in Riak</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:62">文献 62</a></strong>　Russell Brown · Vector Clocks Revisited Part 2: Dotted Version Vectors</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:63">文献 63</a></strong>　Carlos Baquero · Version Vectors Are Not Vector Clocks</li>
<li><strong><a href="https://ddia.vonng.com/ch6/#fn:64">文献 64</a></strong>　Reinhard Schwarz and Friedemann Mattern · Detecting Causal Relationships in Distributed Computations: In Search of the Holy Grail</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

用户上传新头像，网站显示保存成功，下一次请求却可能读到旧照片。要解释这两次响应，先找出谁能接受写入，再看响应发出前哪些副本已经确认。允许不止一个地方修改数据时，还必须区分后一次有意覆盖和两个人各改了一份。购物车的五次写入展示了怎样用版本记录这层依赖，把合并的选择留给理解商品含义的一方。

**从读者实际看到的现象选一致性保证**

| 观察到什么 | 需要什么 | 要追踪什么 |
| --- | --- | --- |
| 刚改完资料却没看见 | 读己之写 | 这个人最后一次写到哪里 |
| 看过的新评论刷新后消失 | 单调读 | 这个人上次已经读到哪里 |
| 提问还没出现就有了回答 | 一致前缀读 | 答案依赖的提问是否可见 |

## 三、按原文顺序梳理的 339 个知识点 {#study-points}

### 导言 {#read-6-0}

[回看原文 · 导言](https://ddia.vonng.com/ch6/)
{.study-source}

1. *背景* **引文**　1992 年的《基本无害》从所谓不可能发生的故障说起。
2. *支撑* **就近访问**　用户与数据之间距离缩短，网络等待往往随之缩短。
3. *支撑* **服务延续**　一台机器出故障后仍可借其他副本服务。
4. *支撑* **扩展读取**　把大量查询分摊给几台机器。
5. *核心* **本章假设**　先假定任一节点装得下全部数据。
6. *支撑* **静态情形**　数据不变时拷过去一次即可。
7. *核心* **动态难题**　数据一直变动，系统就必须持续传播修改。
8. *支撑* **三条路线**　单主、多主、无主的区别首先在于哪里有权接收写入。
9. *背景* **历史**　复制从上世纪七十年代已受到研究，网络的基本限制至今仍在。
10. *支撑* **恢复边界**　即时传开的错误删除也能破坏副本，恢复过去状态需要另留历史。

### 单主复制 {#read-6-1}

[回看原文 · 单主复制](https://ddia.vonng.com/ch6/#sec_replication_leader)
{.study-source}

11. *核心* **[图 6-1](https://ddia.vonng.com/ch6/#fig_replication_leader_follower) · 看箭头**　客户端修改先到一个指定节点，变更从这里分发出去。
12. *支撑* **本地执行**　领导者先更新自己管理的数据。
13. *支撑* **下游执行**　追随者照着领导者的顺序更新本地状态。
14. *支撑* **查询路线**　同一个客户端可以另找追随者读取。
15. *支撑* **权限边界**　追随者对外只读，内部仍在写磁盘。
16. *核心* **领导范围**　分片后每片各选一个领导者，因此一台机器可以在不同片里担任不同角色。
17. *背景* **应用**　PostgreSQL、MySQL 等关系库广泛提供这种选择。
18. *背景* **旧称**　较早文献中描述主从复制时常在讨论同一模式。

### 同步复制与异步复制 {#read-6-2}

[回看原文 · 同步复制与异步复制](https://ddia.vonng.com/ch6/#sec_replication_sync_async)
{.study-source}

19. *支撑* **[图 6-2](https://ddia.vonng.com/ch6/#fig_replication_sync_replication) · 头像更新**　沿时间轴找领导者发回成功的时刻。
20. *支撑* **同步路径**　追随者一的确认在成功响应之前。
21. *支撑* **异步路径**　追随者二还未应用，用户也可能收到成功。
22. *支撑* **平常速度**　变更常在不到一秒内传到下游。
23. *核心* **上限问题**　网络拥塞、节点负载或恢复都能把这段时间拉长。
24. *支撑* **同步收益**　主库永久损坏时，已确认的同步副本还留着数据。
25. *支撑* **同步成本**　指定副本不回应就可能一直挡住新写入。
26. *支撑* **全同步风险**　每台都必须回应时，任一台维护都会影响写入。
27. *支撑* **半同步调整**　原同步节点落后时可选择另一台追随者同步。
28. *支撑* **多数算例**　五份中包含领导者的三份同步即可形成多数。
29. *背景* **协议联系**　通过共识选主的系统常使用这种多数规则。
30. *核心* **全异步窗口**　主库一旦永久损坏，尚未传出的成功写入可能消失。
31. *支撑* **继续服务**　即使所有追随者都落后，完全异步的领导者仍可接受修改。

### 设置新的副本 {#read-6-3}

[回看原文 · 设置新的副本](https://ddia.vonng.com/ch6/#sec_replication_new_replica)
{.study-source}

32. *支撑* **新增需求**　扩容和替换损坏节点都可能要新建副本。
33. *支撑* **逐文件复制**　数据在复制期间仍被修改，先后复制的文件可能来自互不相容的状态。
34. *支撑* **停写代价**　全程锁库虽能固定状态，却会影响可用性。
35. *核心* **取基线**　利用数据库自身的快照能力取得内部一致的起点。
36. *支撑* **运送基线**　将快照送到新追随者。
37. *核心* **接缝**　每份快照必须能精确定位其后的第一批变化。
38. *支撑* **定位手段**　PostgreSQL 可记录 LSN，MySQL 可记录 binlog 位点或 GTID。
39. *支撑* **补齐积压**　追随者向领导者请求后续日志并重放。
40. *支撑* **进入常态**　追上后改为连续接收新变化。
41. *支撑* **归档用途**　把定期快照和持续日志留在对象存储，可供灾难恢复或建立新副本。
42. *背景* **存储选择**　S3 和 Google Cloud Storage 等还可以成为数据库的主要存储。
43. *支撑* **跨区能力**　由存储服务承担多可用区复制和持久化。
44. *支撑* **条件更新**　数据库可利用对象的条件写协调事务或选主。
45. *支撑* **开放格式**　Parquet、Iceberg 等让共享存储里的数据更便于集成。
46. *支撑* **延迟代价**　远程对象读写通常慢于本地磁盘和块设备。
47. *支撑* **计费影响**　按调用计费时合批可减少调用，却会增加等待。
48. *支撑* **接口差异**　通过 FUSE 挂载也未必支持随机写、符号链接等所需语义。
49. *支撑* **冷热分工**　把低频访问数据放到对象存储可减少高延迟路径的使用。

### 处理节点故障 {#read-6-4}

[回看原文 · 处理节点故障](https://ddia.vonng.com/ch6/#sec_replication_failover)
{.study-source}

50. *支撑* **日常来源**　节点停机既可能出于故障，也可能出于安全更新。
51. *核心* **运维目标**　能逐一重启机器，避免为单台机器停止整个服务。
52. *支撑* **角色差别**　先判断失去的是变更来源还是接收者。

### 追随者失效：追赶恢复 {#read-6-5}

[回看原文 · 追随者失效：追赶恢复](https://ddia.vonng.com/ch6/#follower-failure-catch-up-recovery)
{.study-source}

53. *支撑* **本地线索**　追随者在磁盘上记录收到的修改。
54. *支撑* **重启定位**　根据这些记录找到故障前最后处理的一笔。
55. *支撑* **请求缺口**　重新连接后向领导者索要遗漏的变化。
56. *核心* **恢复完成**　补完停机期间积压的记录，就能像原来一样继续复制。

### 领导者失效：故障切换 {#read-6-6}

[回看原文 · 领导者失效：故障切换](https://ddia.vonng.com/ch6/#leader-failure-failover)
{.study-source}

57. *支撑* **人工路径**　运维人员可以手动指定接替者并重配系统。
58. *核心* **故障识别**　心跳中断达到阈值只是怀疑失效的证据。
59. *支撑* **可能原因**　机器断电和网络隔离在远处看来可能一样。
60. *支撑* **候选筛选**　通常优先选择进度最接近原主的副本。
61. *支撑* **任命方式**　多数选举或控制器指定都可用来选主。
62. *支撑* **切换路由**　客户端必须把新写入发往接替者。
63. *支撑* **旧主归队**　原节点重新上线时应改作追随者。
64. *核心* **历史分叉**　异步旧主可能保有新主没收到的修改。
65. *支撑* **丢弃成本**　丢掉这段独有历史会违反先前的成功承诺。
66. *背景* **GitHub事故**　一台进度落后的 MySQL 副本被提升。
67. *支撑* **计数器回退**　新主重复分配旧主已经用掉的行号。
68. *支撑* **跨库后果**　Redis 仍按原主键关联数据，错误对应使部分用户看到了他人的私有数据。
69. *核心* **双主风险**　两边继续写会形成互相冲突的历史。
70. *支撑* **隔离旧主**　可通过栅栏剥夺旧领导者继续写入的能力。
71. *支撑* **阈值太长**　真正宕机后的服务中断时间更长。
72. *支撑* **阈值太短**　短暂卡顿便可能引发切换，给原本繁忙的系统增加负担。
73. *支撑* **自动化边界**　故障切换有多种失败方式，有些团队仍保留人工处理。

### 复制日志的实现 {#read-6-7}

[回看原文 · 复制日志的实现](https://ddia.vonng.com/ch6/#sec_replication_implementation)
{.study-source}

74. *核心* **比较入口**　同样是把更新传到另一台机器，日志中记录的对象可以完全不同。
75. *支撑* **判断标准**　检查重放是否确定、是否依赖存储引擎、外部消费者能否理解。

### 基于语句的复制 {#read-6-8}

[回看原文 · 基于语句的复制](https://ddia.vonng.com/ch6/#statement-based-replication)
{.study-source}

76. *支撑* **基本动作**　领导者记录写入语句，追随者解析并再次执行。
77. *核心* **时间函数**　两台机器执行 NOW 的时刻不同。
78. *支撑* **随机函数**　RAND 也可能得出不同值。
79. *支撑* **自增依赖**　生成编号的顺序变了，数据对应关系就会改变。
80. *支撑* **条件依赖**　根据已有数据筛选要更新的行时，前面已执行的修改会影响选择。
81. *支撑* **隐藏动作**　触发器、存储过程等若有不确定副作用也会分叉。
82. *支撑* **替换办法**　把不确定表达式换成领导者算出的固定结果能处理部分情形。

### 预写日志（WAL）传输 {#read-6-9}

[回看原文 · 预写日志（WAL）传输](https://ddia.vonng.com/ch6/#write-ahead-log-wal-shipping)
{.study-source}

83. *支撑* **原有记录**　日志结构存储和原地更新引擎都可能已有记录变化的机制。
84. *支撑* **传送办法**　把同一串用于崩溃恢复的日志交给另一台机器。
85. *支撑* **恢复效果**　追随者执行这些低层变化得到对应的数据结构。
86. *核心* **格式耦合**　某页某偏移处改多少字节，只有了解相同存储布局的引擎才容易解释。
87. *支撑* **版本影响**　新旧版本的物理格式若不兼容，就难以先升级副本再切主。
88. *背景* **实例**　PostgreSQL 等使用过这条复制路线。

### 逻辑（基于行）日志复制 {#read-6-10}

[回看原文 · 逻辑（基于行）日志复制](https://ddia.vonng.com/ch6/#logical-row-based-log-replication)
{.study-source}

89. *核心* **分离日志**　复制可使用区别于内部恢复记录的逻辑格式。
90. *支撑* **插入事件**　提供新行各列的值。
91. *支撑* **删除事件**　提供唯一找到原行所需的信息。
92. *支撑* **无主键情形**　缺乏唯一标识时可能需要原行全部旧值。
93. *支撑* **更新事件**　指出改哪一行以及哪些列变成了什么。
94. *支撑* **大事务**　多行修改产生多条记录，之后标识事务提交。
95. *支撑* **版本弹性**　引擎内部布局改变不一定影响行级消息。
96. *支撑* **异构用途**　数据仓库、缓存与索引程序更容易消费这种日志。
97. *核心* **外部接口**　把数据库变化交给其他系统延伸到后面的 CDC 主题。

### 复制延迟的问题 {#read-6-11}

[回看原文 · 复制延迟的问题](https://ddia.vonng.com/ch6/#sec_replication_lag)
{.study-source}

98. *支撑* **读多写少**　仅读取任务就能压满一台机器时，加追随者可分摊负载。
99. *支撑* **增量代价**　每多一个必须等待的同步节点，越容易被慢节点拖住。
100. *支撑* **常见配置**　因此面向读扩展的副本通常异步更新。
101. *核心* **观察分歧**　同一查询发给不同节点可能返回不同结果。
102. *支撑* **稳定条件**　如果写入停下来，复制最终完成，分歧应消失。
103. *支撑* **时间含义**　最终没有限定等待多少毫秒。
104. *支撑* **极端落后**　负载和网络问题可能让用户长时间看到差异。

### 读己之写 {#read-6-12}

[回看原文 · 读己之写](https://ddia.vonng.com/ch6/#sec_replication_ryw)
{.study-source}

105. *核心* **[图 6-3](https://ddia.vonng.com/ch6/#fig_replication_read_your_writes) · 写完又读**　用户提交后立即刷新，读取却落在还没跟上的机器上。
106. *支撑* **用户感受**　系统已经收下输入，页面却像丢了数据。
107. *支撑* **保证范围**　只要求这个用户看得到自己的写入，其他人的更新可以稍后才出现。
108. *支撑* **按归属分流**　读自己的资料走领导者或已同步副本，读别人资料走普通追随者。
109. *支撑* **分流前提**　请求到来时就得能判断用户是否可能编辑过目标。
110. *支撑* **范围太宽**　大部分记录都能编辑时该规则会把太多读取送回主库。
111. *支撑* **时间办法**　例如修改后一分钟内读主库。
112. *支撑* **进度筛选**　也可排除落后超过设定时间的副本。
113. *核心* **精确办法**　保存最近写入的日志位置，要求读取端至少追到这里。
114. *支撑* **追不上时**　等待副本或换一台达到条件的机器。
115. *支撑* **时钟代价**　若用实际时间代替序号，需要足够准确的时钟。
116. *支撑* **地区选择**　写入必须经过特定地区的主库时，相关读取可能也得跨区。
117. *支撑* **设备切换**　手机上的本地记录不会自己出现在电脑上。
118. *支撑* **共享进度**　跨设备时需集中保存写入标记或采用一致的路由。

### 单调读 {#read-6-13}

[回看原文 · 单调读](https://ddia.vonng.com/ch6/#sec_replication_monotonic_reads)
{.study-source}

119. *支撑* **[图 6-4](https://ddia.vonng.com/ch6/#fig_replication_monotonic_reads) · 两次刷新**　第一次恰好读到新评论，第二次走慢副本，评论又消失。
120. *核心* **异常判断**　用户可以没有写过任何东西，异常发生在两次读取之间。
121. *支撑* **允许落后**　单调读可以一直看到旧版本。
122. *支撑* **禁止倒退**　一旦见过较新进度，之后就不能退回去。
123. *支撑* **路由办法**　用用户标识做哈希，通常让同一用户持续读同一副本。
124. *支撑* **迁移风险**　节点不可用时若换到更落后的副本，问题可能重现。

### 一致前缀读 {#read-6-14}

[回看原文 · 一致前缀读](https://ddia.vonng.com/ch6/#sec_replication_consistent_prefix)
{.study-source}

125. *支撑* **提问**　Poons 先问 Cake 能看到多远的未来。
126. *支撑* **回答**　Cake 听了问题才回答大约十秒。
127. *核心* **[图 6-5](https://ddia.vonng.com/ch6/#fig_replication_consistent_prefix) · 旁听者**　传送答案的路径更快，第三个人可能先听到十秒的答案。
128. *支撑* **缺失关系**　读者看到了依赖操作，却还看不到被依赖的操作。
129. *支撑* **单序列优势**　按同一条有序日志依次应用时，走到答案前已经走过问题。
130. *支撑* **跨片难题**　两条消息在不同分片中独立推进，单片各自有序仍然不够。
131. *支撑* **局部方案**　把有依赖的写入安排在同一分片。
132. *支撑* **一般方案**　显式跟踪依赖，让后果等到原因可见再出现。

### 复制延迟的解决方案 {#read-6-15}

[回看原文 · 复制延迟的解决方案](https://ddia.vonng.com/ch6/#id131)
{.study-source}

133. *支撑* **分析办法**　为用户实际经过的路径设想副本落后几个小时，看哪个结果将不可接受。
134. *支撑* **应用责任**　若数据库保证不足，应用就要另外维护路由和进度。
135. *支撑* **组合难题**　逐个接口修补容易漏掉跨设备或跨分片的组合。
136. *核心* **抽象收益**　由数据库提供事务与一致性保证能减少反复处理边界情况的工作。
137. *背景* **发展方向**　部分分布式系统重新把可扩展性与强事务保证结合起来。

### 多主复制 {#read-6-16}

[回看原文 · 多主复制](https://ddia.vonng.com/ch6/#sec_replication_multi_leader)
{.study-source}

138. *核心* **单点约束**　单主模式中，联系不上负责的领导者就无法向它写入。
139. *支撑* **扩展办法**　允许几台节点分别接收写入。
140. *支撑* **双重角色**　每个领导者接收自己的客户端修改，也接收其他领导者的日志。
141. *支撑* **代价**　同一个对象可能在多个地方同时被改。

### 跨地域运行 {#read-6-17}

[回看原文 · 跨地域运行](https://ddia.vonng.com/ch6/#sec_replication_multi_dc)
{.study-source}

142. *支撑* **[图 6-6](https://ddia.vonng.com/ch6/#fig_replication_multi_dc) · 两层路径**　地区内部沿用单主分发，地区之间由领导者互相同步。
143. *支撑* **距离成本**　单主落在远方时，用户每次写入都要等跨区往返。
144. *支撑* **本地响应**　多主可先向本地用户确认，再异步跨区。
145. *支撑* **地区失效**　单主需要把领导权切到另一地区。
146. *支撑* **多主恢复**　幸存地区继续工作，故障地区回来后补数据。
147. *支撑* **网络中断**　异步链路可暂时积压，不必立刻拦下本地修改。
148. *核心* **约束冲突**　不同地区各自检查同一个名字，都可能认为尚未被占用。
149. *支撑* **选择边界**　必须立即强制全局约束时，单一协调点往往更合适。
150. *支撑* **运维风险**　自动编号、触发器和约束都可能与多主交互出问题。

### 多主复制拓扑 {#read-6-18}

[回看原文 · 多主复制拓扑](https://ddia.vonng.com/ch6/#sec_replication_topologies)
{.study-source}

151. *支撑* **双节点**　两个领导者只需互相发送各自产生的修改。
152. *支撑* **[图 6-7](https://ddia.vonng.com/ch6/#fig_replication_topologies) · 三条路线**　超过两个后可沿环传、经中心转或直接传。
153. *支撑* **转发责任**　环和星形里的节点还要继续发送从别人那里收到的变化。
154. *支撑* **重复传播**　给节点分配唯一标记，记录一笔写入经过哪些节点。
155. *支撑* **终止转发**　看到自己已经处理过的更新时可以忽略。
156. *背景* **同名区分**　仓库里的星型模式讲表关系，这里的星形讲网络路径。

### 不同拓扑的问题 {#read-6-19}

[回看原文 · 不同拓扑的问题](https://ddia.vonng.com/ch6/#problems-with-different-topologies)
{.study-source}

157. *支撑* **单点问题**　环上一个节点失效，后续节点可能都失去更新。
158. *支撑* **中心风险**　星形的中心失效会影响多条复制路径。
159. *支撑* **直接传输**　全对全让其他健康节点之间仍能直接交换。
160. *核心* **[图 6-8](https://ddia.vonng.com/ch6/#fig_replication_causality) · 插入与递增**　A 插入一条记录，B 见到后对它执行递增。
161. *支撑* **第三节点**　C 可能先收到来自 B 的递增，又收到 A 的插入。
162. *支撑* **错误所在**　递增抵达时本地记录还不存在。
163. *支撑* **排序条件**　系统必须识别插入是递增的前提。
164. *支撑* **时钟局限**　依靠各自机器的时间戳未必能还原这一依赖。

### 同步引擎与本地优先软件 {#read-6-20}

[回看原文 · 同步引擎与本地优先软件](https://ddia.vonng.com/ch6/#sec_replication_offline_clients)
{.study-source}

165. *支撑* **设备例子**　手机和笔记本都能查看、编辑日历。
166. *支撑* **本地修改**　断网时编辑仍先落在设备里。
167. *支撑* **恢复连接**　再次联网后要传播这段时间积累的修改。
168. *核心* **架构类比**　把每台设备看成一个地区，每个用户手上就有一个能接收写入的领导者。

### 实时协作、离线优先和本地优先应用 {#read-6-21}

[回看原文 · 实时协作、离线优先和本地优先应用](https://ddia.vonng.com/ch6/#real-time-collaboration-offline-first-and-local-first-apps)
{.study-source}

169. *背景* **产品例子**　Google Docs、Sheets、Figma 和 Linear 都需要快速反映编辑。
170. *支撑* **本地反馈**　键入后立即更新自己的界面，免去每次输入都等待一次往返。
171. *支撑* **远端反馈**　另一位协作者也要尽快看到变更。
172. *支撑* **分工**　同步引擎负责把本地改动和别人传来的改动结合起来。
173. *支撑* **离线能力**　可以断网编辑是离线优先的要求。
174. *核心* **长期控制**　原厂关闭在线服务后仍能协作，是本地优先进一步关心的事。
175. *支撑* **供应商选择**　多家支持同一协议，可以更换同步端。
176. *背景* **Git例子**　仓库能在 GitHub、GitLab 等处托管，未必支持实时同屏。

### 同步引擎的利弊 {#read-6-22}

[回看原文 · 同步引擎的利弊](https://ddia.vonng.com/ch6/#pros-and-cons-of-sync-engines)
{.study-source}

177. *支撑* **简化调用**　显式 RPC 需要逐次考虑失败以及如何更新页面。
178. *支撑* **本地接口**　应用直接操作本地数据，许多网络错误移到同步层处理。
179. *核心* **数据限制**　离线需要的数据最好能在设备上持久保存。
180. *支撑* **正例**　预取一个用户自己创建的文件通常可行。
181. *支撑* **反例**　为购物预先下载整个电商商品目录往往不合适。
182. *背景* **演变**　日历和 Lotus Notes 很早就在做离线同步。
183. *支撑* **服务选择**　Firestore、Realm、Ditto 等依赖特定后端，另有 PouchDB 与 CouchDB 等开源选择。

### 处理写入冲突 {#read-6-23}

[回看原文 · 处理写入冲突](https://ddia.vonng.com/ch6/#sec_replication_write_conflicts)
{.study-source}

184. *核心* **[图 6-9](https://ddia.vonng.com/ch6/#fig_replication_write_conflict) · 两个标题**　用户一从 A 改成 B，用户二从 A 改成 C。
185. *支撑* **当地结果**　两边根据自己看到的 A 做出修改，各自已经收到成功。
186. *支撑* **发现时机**　异步交换后才知道另一个地方也改了标题。
187. *支撑* **时间含义**　离线两次修改即使相差很久，也可能互相没有见过。
188. *支撑* **同步代价**　若等其他地区都检查后再回复，就失去了独立本地确认的好处。

### 冲突避免 {#read-6-24}

[回看原文 · 冲突避免](https://ddia.vonng.com/ch6/#conflict-avoidance)
{.study-source}

189. *支撑* **按对象分配**　每条记录预先指定写入领导者。
190. *支撑* **用户归属**　本人才能改的资料可以固定交给该用户的常驻地区。
191. *支撑* **局部效果**　每个对象在这段时间内相当于单主。
192. *核心* **切换窗口**　地区故障或用户搬迁需要改变归属，新旧归属之间仍可能产生并发修改。

### 最后写入者胜（丢弃并发写入） {#read-6-25}

[回看原文 · 最后写入者胜（丢弃并发写入）](https://ddia.vonng.com/ch6/#sec_replication_lww)
{.study-source}

193. *支撑* **选择规则**　各副本都保留时间戳最大的写入。
194. *支撑* **标题案例**　若 B 的时间戳大，两个副本都丢弃 C。
195. *支撑* **时间相等**　可用值的固定比较规则再选一次。
196. *核心* **收敛代价**　所有节点能同意一个标题，另一笔成功修改却被丢掉。
197. *支撑* **适用条件**　只插入互不重复的键且永不更新时，冲突机会很小。
198. *支撑* **快钟效应**　一台时钟偏快的机器会使随后真正发生的修改反而排得更早。
199. *支撑* **逻辑顺序**　可用逻辑时钟缓解物理钟错序，对确实并发的修改仍需取舍。

### 手动冲突解决 {#read-6-26}

[回看原文 · 手动冲突解决](https://ddia.vonng.com/ch6/#manual-conflict-resolution)
{.study-source}

200. *背景* **Git类比**　两个分支改同一行，合并时可能要人决定留下什么。
201. *支撑* **返回多个值**　数据库可把两个标题都交给应用。
202. *支撑* **接口变化**　调用方原来只接收字符串，现在要处理一组候选。
203. *支撑* **用户负担**　读者可能既不了解编辑意图，也没有权限裁定。
204. *支撑* **重复合并**　两个节点分别组合成 B/C 和 C/B，再次合并会产生重复。
205. *核心* **[图 6-10](https://ddia.vonng.com/ch6/#fig_replication_amazon_anomaly) · 购物车异常**　看每一边还保留了对方删掉的哪件商品。
206. *支撑* **并集缺口**　只看现有元素，分不出某物刚被添加还是另一边已经删掉。
207. *支撑* **异常结果**　取并集可能让书和 DVD 重新出现。

### 自动冲突解决 {#read-6-27}

[回看原文 · 自动冲突解决](https://ddia.vonng.com/ch6/#automatic-conflict-resolution)
{.study-source}

208. *核心* **文本思路**　找出相邻版本各自增删了哪些字符。
209. *支撑* **同点插入**　若多人在同处插入，需要统一次序。
210. *支撑* **购物车改法**　记住书和 DVD 的删除动作后，结果只留下 Soap。
211. *支撑* **计数办法**　合并各自发生的增减，避免对共同部分重复计数。
212. *支撑* **映射办法**　不同键可分开处理，同一键按其值所用的算法合并。
213. *核心* **约束上限**　一个列表最多五项时，合并所有人的合法新增仍可能超过五项。
214. *支撑* **不可兼得**　若必须满足上限，就可能不得不放弃部分添加。

### CRDT 与操作变换 {#read-6-28}

[回看原文 · CRDT 与操作变换](https://ddia.vonng.com/ch6/#sec_replication_crdts)
{.study-source}

215. *支撑* **[图 6-11](https://ddia.vonng.com/ch6/#fig_replication_ot_crdt) · 共同起点**　两边最初都看到 ice。
216. *支撑* **左侧编辑**　在位置 0 插入 n，一边得到 nice。
217. *支撑* **右侧编辑**　在位置 3 插入感叹号，另一边得到 ice!。
218. *核心* **原样套用**　在 nice 的位置 3 插入会得到 nic!e。
219. *支撑* **OT换算**　因为前面多了一个字符，感叹号应从位置 3 调整到 4。
220. *支撑* **另一方向**　尾部插入不改变开头的插入位置。
221. *核心* **合并目标**　两边最终都得到 nice!。
222. *支撑* **CRDT标识**　原来的 i、c、e 分别有 1A、2A、3A 等稳定身份。
223. *支撑* **尾插定位**　新感叹号的身份为 4B，注明跟在 3A 后面。
224. *支撑* **头插定位**　n 的前驱为空，表示插到开头。
225. *支撑* **同处并发**　同一前驱后的插入可按字符 ID 确定顺序。
226. *支撑* **扩展范围**　数组和列表可把字符替换成其他元素。
227. *支撑* **实现选择**　OT 与 CRDT 各有代价，部分算法会结合两种思想。

### 什么是冲突？ {#read-6-29}

[回看原文 · 什么是冲突？](https://ddia.vonng.com/ch6/#what-is-a-conflict)
{.study-source}

228. *支撑* **直观冲突**　一个页面的同一字段被改成两个取值。
229. *支撑* **隐蔽冲突**　两笔预订写入不同记录却占了同一间会议室。
230. *支撑* **检查失效**　两地都查到空闲，再各自接受预订。
231. *核心* **判断范围**　需要检查合并后的业务条件，光查同一个键是否被改不够。
232. *支撑* **后续连接**　事务隔离章节会继续讨论此类先检查再写的问题。

### 无主复制 {#read-6-30}

[回看原文 · 无主复制](https://ddia.vonng.com/ch6/#sec_replication_leaderless)
{.study-source}

233. *背景* **沿革**　无主思路很早就存在，后来因亚马逊 Dynamo 再度受到关注。
234. *核心* **客户端直发**　写入可以同时发给多份副本。
235. *支撑* **代为转发**　也可以由某个节点承担协调工作。
236. *支撑* **角色界限**　协调者无须像领导者一样为所有写入指定共同顺序。
237. *背景* **系统辨认**　Dynamo 论文描述的系统和名称相近的托管服务需区分。

### 当节点故障时写入数据库 {#read-6-31}

[回看原文 · 当节点故障时写入数据库](https://ddia.vonng.com/ch6/#id287)
{.study-source}

238. *支撑* **[图 6-12](https://ddia.vonng.com/ch6/#fig_replication_quorum_node_outage) · 三节点**　其中一台正在停机，写入仍发往三处。
239. *支撑* **两份成功**　两台可用机器答复后就能达到该例要求。
240. *核心* **省去切主**　这个过程中没有提升追随者的步骤。
241. *支撑* **回归风险**　第三台重新上线时还不知道刚才的修改。
242. *支撑* **多读比较**　同时询问多个节点便可能同时收到新旧版本。
243. *支撑* **识别依据**　利用记录随附的版本信息来判断需要保留或修复什么。

### 追赶错过的写入 {#read-6-32}

[回看原文 · 追赶错过的写入](https://ddia.vonng.com/ch6/#sec_replication_read_repair)
{.study-source}

244. *支撑* **读修复例子**　用户 2345 从前两台拿到版本 7，从第三台拿到版本 6。
245. *支撑* **回写动作**　把版本 7 补给第三台。
246. *支撑* **访问偏差**　热门键经常得到这种修复，冷门键可能长久无人访问。
247. *支撑* **提示积累**　故障期间把未交付的修改暂存在其他副本。
248. *支撑* **交付清理**　目标恢复后发送过去，完成后删除提示。
249. *核心* **后台核对**　反熵主动比较内容，能发现一直未被查询的差异。
250. *支撑* **顺序差别**　反熵通常不依照某条领导者日志逐笔传播。
251. *支撑* **时间代价**　后台扫描到某个键可能已经过去很久。

### 读写仲裁 {#read-6-33}

[回看原文 · 读写仲裁](https://ddia.vonng.com/ch6/#sec_replication_quorum_condition)
{.study-source}

252. *核心* **集合范围**　n 指保存这个键的节点数，整个集群可能更大。
253. *支撑* **发起与等待**　请求通常同时发出，门槛决定需要等待多少回应。
254. *核心* **交集条件**　固定的 n 份中，w + r 大于 n，读写集合就不能完全错开。
255. *支撑* **反面推导**　如果两组完全没有共同成员，就需要至少 w + r 台不同机器。
256. *支撑* **相等边界**　w + r 恰好等于 n 时，两组有可能正好分开。
257. *支撑* **常用设置**　n 常取 3 或 5，读写分别等多数。
258. *支撑* **三副本**　n 为 3，写 2 读 2，停一台仍有两台回应。
259. *核心* **[图 6-13](https://ddia.vonng.com/ch6/#fig_replication_quorum_overlap) · 五选三**　从五台里任意挑出两组三台，至少会共用一台。
260. *支撑* **容错计算**　五份读写都要求三份，允许两份不可用。
261. *支撑* **读写偏向**　提高写门槛可以配合较低读门槛，反过来也成立。
262. *支撑* **失败条件**　可达的副本少于相应门槛，这次操作就无法按要求完成。

### 仲裁一致性的局限 {#read-6-34}

[回看原文 · 仲裁一致性的局限](https://ddia.vonng.com/ch6/#sec_replication_quorum_limitations)
{.study-source}

263. *核心* **交集的限度**　两组有共同成员并未解决如何比较多个值。
264. *支撑* **并发写入**　两个客户端同时更新时，没有明显的唯一最后值。
265. *支撑* **读写重叠**　读操作进行期间另一个写还没完成，结果可能新也可能旧。
266. *支撑* **失败残留**　写成功数不足时，已经写进去的机器未必撤销。
267. *支撑* **意外可见**　客户端收到失败，下一次查询仍可能读到这次修改。
268. *支撑* **成员变化**　再平衡时各方对哪几台负责该键的认识可能不同。
269. *支撑* **副本损失**　某台持有新值的机器丢失数据并从旧副本恢复，会减少实际新副本数。
270. *支撑* **时钟干扰**　按物理时间选胜者可能忽略后来发生的操作。
271. *核心* **保证边界**　这些条件足以说明交集公式不能单独推出线性一致。
272. *支撑* **调节意义**　调高读写门槛可改变观察到陈旧数据的概率及等待成本。

### 监控陈旧性 {#read-6-35}

[回看原文 · 监控陈旧性](https://ddia.vonng.com/ch6/#monitoring-staleness)
{.study-source}

273. *支撑* **单主参照物**　领导者和追随者沿一条日志前进，可以比较进度。
274. *支撑* **可观测量**　监控落后的字节量或时间能及时发现复制停滞。
275. *支撑* **无主难点**　没有统一写入顺序，就难靠一个位置说明所有键的落后。
276. *支撑* **提示量**　待移交的提示数量能反映健康状况，却难直接换成用户等待。
277. *核心* **运维问题**　需要量化系统所说的最终究竟可能有多远。

### 单主与无主复制的性能 {#read-6-36}

[回看原文 · 单主与无主复制的性能](https://ddia.vonng.com/ch6/#sec_replication_leaderless_perf)
{.study-source}

278. *支撑* **正常成本**　单主可只找一台读取，无主仲裁常让多份节点同时处理。
279. *支撑* **资源压力**　并发向多个副本请求会耗用更多处理和网络资源。
280. *支撑* **慢主影响**　领导者变慢会连带拖累经过它的请求。
281. *支撑* **切换停顿**　判定故障并另选主也需要时间。
282. *核心* **最快足量**　无主请求等到足够多的快响应就能继续。
283. *支撑* **尾部收益**　只要慢节点没有多到阻止达到门槛，请求对冲就可能缩短长尾。
284. *支撑* **灰色失效**　部分请求偶发缓慢时无需先做出全局失效判断。
285. *支撑* **严重隔离**　联系不到足够多的正常副本时，严格仲裁也会停止。
286. *支撑* **放宽办法**　Riak 和 Dynamo 的宽松仲裁可借其他机器代收。
287. *支撑* **代价**　通常的读集合可能完全绕开代收节点。
288. *支撑* **多主比较**　本地领导者单独确认更能容忍部分网络中断，但远端读取可能很旧。

### 多地区操作 {#read-6-37}

[回看原文 · 多地区操作](https://ddia.vonng.com/ch6/#multi-region-operation)
{.study-source}

289. *支撑* **常规模型**　Cassandra 和 ScyllaDB 可把写入送至所有地区。
290. *支撑* **全局门槛**　把各地全部副本放在一起计算。
291. *支撑* **分区门槛**　也可要求每个地区分别达到法定人数。
292. *支撑* **本地门槛**　只等客户端所在地区能避免远距离慢响应。
293. *核心* **代价**　远端修改尚未抵达本地时更容易读旧。
294. *支撑* **Riak做法**　n 计本地区副本，集群之间另走异步复制。

### 检测并发写入 {#read-6-38}

[回看原文 · 检测并发写入](https://ddia.vonng.com/ch6/#sec_replication_concurrent)
{.study-source}

295. *支撑* **[图 6-14](https://ddia.vonng.com/ch6/#fig_replication_concurrency) · 两个客户端**　A、B 各自把写入同一个键的请求送到三台节点。
296. *支撑* **节点一**　短暂中断使它只收到 A。
297. *支撑* **节点二**　先收 A 后收 B，直接覆盖会留下 B。
298. *支撑* **节点三**　先收 B 后收 A，直接覆盖会留下 A。
299. *核心* **反例结论**　后两台甚至拥有同一组修改，结果仍然不同。
300. *支撑* **修复方向**　必须使用各副本都认可的取舍办法，或检测出需要合并的版本。

### “先发生”关系与并发 {#read-6-39}

[回看原文 · “先发生”关系与并发](https://ddia.vonng.com/ch6/#sec_replication_happens_before)
{.study-source}

301. *支撑* **相关例子**　递增操作使用了已经插入的记录，所以插入先发生。
302. *支撑* **无关例子**　两个客户端都没见过对方的写入，故两次操作并发。
303. *核心* **三种关系**　对 A、B 要区分 A 先、B 先和双方并发。
304. *支撑* **处理区别**　新操作已包含旧状态时可覆盖，互不知情的版本要解决冲突。
305. *支撑* **物理时间**　即使能够测准钟点，也不能据此判断一方看见了什么。

### 捕获先发生关系 {#read-6-40}

[回看原文 · 捕获先发生关系](https://ddia.vonng.com/ch6/#capturing-the-happens-before-relationship)
{.study-source}

306. *核心* **[图 6-15](https://ddia.vonng.com/ch6/#fig_replication_causality_single) · 读图方法**　区分请求携带的旧版本和服务器新分配的版本，前者表示编辑者见过什么。
307. *支撑* **起始条件**　先把问题简化成一台服务器、两个客户端、一辆购物车。
308. *支撑* **第一写**　客户端一加入 milk，得到版本 1。
309. *支撑* **第二写**　客户端二独立加入 eggs，服务器分配版本 2。
310. *支撑* **首次分叉**　第二写没有看过第一写，服务器同时保留 milk 与 eggs。
311. *支撑* **响应内容**　客户端二拿到两个兄弟值和当前编号 2。
312. *支撑* **第三写**　客户端一带回编号 1，提交 milk、flour。
313. *支撑* **版本3的边界**　它可以替换 milk，却不包含 eggs，故保留版本 2 和 3。
314. *支撑* **第四写**　客户端二根据编号 2 合并 eggs、milk，再加入 ham。
315. *支撑* **版本4的边界**　旧的 eggs 分支被覆盖，带 flour 的版本 3 仍需保留。
316. *支撑* **第五写**　客户端一见过编号 3 时返回的两个分支，于是提交 milk、flour、eggs、bacon。
317. *核心* **最终兄弟**　第五写可以替代版本 3，却未见过 ham，最后留下版本 4 和 5。
318. *支撑* **[图 6-16](https://ddia.vonng.com/ch6/#fig_replication_causal_dependencies) · 顺着箭头**　第四写依赖前两写，第五写了解第三写的响应，但未了解第四写。
319. *支撑* **关键观察**　两位用户都没有一直掌握完整的新状态，保留并发分支仍可避免丢弃修改。
320. *支撑* **服务端职责**　按键递增编号，与具体值一起保存。
321. *支撑* **读取职责**　一次返回仍然存活的全部兄弟值和当前版本。
322. *支撑* **客户端职责**　写入前合并上次读到的全部值，并携带那次读的版本。
323. *核心* **覆盖判据**　可以取代不高于所带版本的旧值，更高的值必须另留。
324. *支撑* **无版本写入**　没有声明见过任何旧值的写入被视作与现有值并发。
325. *支撑* **抽象边界**　服务器不需要理解牛奶和鸡蛋的含义，业务合并仍要由合适一方完成。

### 版本向量 {#read-6-41}

[回看原文 · 版本向量](https://ddia.vonng.com/ch6/#version-vectors)
{.study-source}

326. *支撑* **单序号前提**　购物车的编号由一台服务器统一分配。
327. *支撑* **多处写入**　多台都能分配编号时，单独一个数字不能说明各自看到了哪些更新。
328. *核心* **按键分开维护**　对每个键分别记录各副本的版本进度。
329. *支撑* **本地更新**　接受写入的副本增加自己的计数。
330. *支撑* **远端记录**　同时保留自己见过的其他副本进度。
331. *支撑* **随读带出**　客户端读到值时也取得版本向量。
332. *支撑* **随写带回**　另一个节点收到上下文后也能判断哪些版本可以覆盖。
333. *支撑* **跨节点安全**　换副本写入可能产生兄弟值，正确合并时依然能保护各项修改。
334. *背景* **Riak实现**　Riak 2.0 采用点化版本向量，并把上下文编码成字符串。

### 总结 {#read-6-42}

[回看原文 · 总结](https://ddia.vonng.com/ch6/#summary)
{.study-source}

335. *核心* **单主的判断**　先看哪份数据负责排序和确认，再判断故障切换可能遗失的范围。
336. *支撑* **多主的判断**　找到各自确认的写入会在何处相遇。
337. *支撑* **无主的判断**　明确读写分别等待哪些副本、怎样处理未完成写入。
338. *核心* **读者的判断**　分清刚做过的修改、已见过的进度和跨对象的因果顺序。
339. *支撑* **冲突的判断**　区分已经吸收旧值的写入与需要另行合并的并发值。

## 四、逻辑关系 {#relations}

**副本、角色与确认**

- 缩短访问距离 `--并列-->` 容忍节点故障 `--并列-->` 分担查询
- 客户端写入 `--递进-->` 领导者排序 `--递进-->` 追随者按序应用
- 等待指定副本 `--因果-->` 增加已确认的数据副本 `--因果-->` 慢副本进入写入等待路径

**快照、追赶与故障切换**

- 一致快照 `--递进-->` 记录日志起点 `--递进-->` 重放后续变化 `--递进-->` 持续接收新写入
- 追随者恢复要补日志 `--对比-->` 领导者恢复涉及写入归属
- 副本落后 `--因果-->` 计数器回退 `--因果-->` 主键重用 `--因果-->` 外部缓存指向错误用户
- 怀疑失效 `--递进-->` 确定接替者 `--递进-->` 更新路由并限制旧主

**三种复制日志**

- 重放语句 `--并列-->` 重放物理修改 `--并列-->` 重放行变化
- 日志描述具体物理布局 `--因果-->` 追随者必须理解该布局 `--因果-->` 跨版本切换受限
- 重执行表达式 `--对比-->` 传送已算出的行结果

**复制延迟与读取保证**

- 读流量分散到异步副本 `--因果-->` 同一数据存在不同进度 `--因果-->` 相邻请求结果可能不一致
- 写后保存进度 `--递进-->` 比较副本进度 `--递进-->` 达到要求再读
- 观察自己的写入 `--对比-->` 维持自己已读到的进度
- 问题先产生 `--因果-->` 回答依赖问题 `--因果-->` 显示回答时须有提问
- 副本内顺序 `--并列-->` 跨分片依赖 `--并列-->` 用户观察顺序

**多地区写入与拓扑**

- 各地都能先接受写入 `--因果-->` 不同修改可能相互不知情
- 近端写入等待短 `--对比-->` 全局约束可能需要跨区协调
- 沿环逐跳 `--并列-->` 经中心转发 `--并列-->` 各自直接发送
- 链路快慢不同 `--因果-->` 递增越过插入 `--因果-->` 接收端缺少操作对象

**离线编辑与同步引擎**

- 设备离线编辑 `--递进-->` 积累本地修改 `--递进-->` 联网合并
- 本地即时反馈 `--并列-->` 远端低延迟传播
- 需要随时离线可读 `--因果-->` 事先下载所需数据 `--因果-->` 受设备容量限制

**冲突检测与合并**

- 共同起点A `--递进-->` 本地分别得到B和C `--递进-->` 交换后发现冲突
- 固定写入归属 `--因果-->` 同一对象的更新汇集到一个领导者
- 最后写入者胜能选出一致结果 `--对比-->` 保留每一笔已确认修改
- 只保存当前集合 `--因果-->` 丢失删除意图 `--因果-->` 合并时旧商品重新出现
- 合并当前值 `--对比-->` 合并各自做过的操作
- OT 修正位置3为4 `--对比-->` CRDT 记住跟在字符3A之后
- 各自检查空闲 `--因果-->` 分别确认预订 `--因果-->` 合并后时间重叠

**无主复制与仲裁**

- 固定领导者排序 `--对比-->` 临时协调者收集多个答复
- 离线错过写入 `--因果-->` 恢复后返回旧值 `--因果-->` 并行读取暴露差异
- 读取触发修复 `--并列-->` 目标恢复后移交 `--并列-->` 后台主动比对
- 固定副本集合且 w + r 大于 n `--因果-->` 确认集与读取集至少重叠一台
- 有共同响应节点 `--对比-->` 能判定唯一最新值

**陈旧性、性能与跨区响应**

- 缺少统一日志 `--因果-->` 无法用单个位点衡量所有副本的落后
- 重复请求增加开销 `--对比-->` 优先利用快速答复减少尾部等待
- 跨区共同确认 `--对比-->` 地区内先确认再传播

**因果历史与版本向量**

- 两个副本到达顺序相反 `--因果-->` 按当地最后到达覆盖 `--因果-->` 收齐消息仍不一致
- 知道并依赖旧操作 `--对比-->` 双方互不知情
- 见过版本1 `--递进-->` 提交带面粉的新值 `--递进-->` 只覆盖旧牛奶分支
- 第四写没见过面粉 `--并列-->` 第五写没见过火腿 `--因果-->` 两个版本都要留下
- 一台服务器的一把序号 `--递进-->` 每份副本各记进度 `--递进-->` 客户端携带整组上下文
- 谁接收修改 `--递进-->` 何时报告成功 `--递进-->` 谁能读到 `--递进-->` 不同版本如何重合

## 五、易混淆点 {#mixups}

**副本、角色与确认**

1. **有三份实时副本就能恢复误删前的表吗？**　删除也会复制，先检查有没有保留出错前的快照和变更历史。 [回看](#read-6-0)
2. **集群里看到两个领导者就发生脑裂了吗？**　先看它们负责的分片，同一分片同时有两位自认有效的领导者才是这里的风险。 [回看](#read-6-1)
3. **配置里只写了同步就代表每份都更新完了吗？**　检查必须等几份，以及每个确认具体表示哪一步完成。 [回看](#read-6-2)

**快照、追赶与故障切换**

4. **为什么不能拷贝完文件再记日志位置？**　拷贝期间的变化可能既没有进入快照，又在记录的位置之前，追赶时就被跳过了。 [回看](#read-6-3)
5. **每次追随者重启都得重新全量复制吗？**　能定位进度且来源还保留所需日志时，只需补上缺口。 [回看](#read-6-5)
6. **心跳断了能证明机器坏了吗？**　网络中断或进程暂时停顿也会造成超时。 [回看](#read-6-6)
7. **已经选出新主还需要栅栏吗？**　旧主可能仍连着一部分客户端，选举结果未必能立刻传给它。 [回看](#read-6-6)

**三种复制日志**

8. **两边执行完全一样的 SQL 就够了吗？**　还得看输入状态、执行次序以及时间和随机数等隐式输入。 [回看](#read-6-8)
9. **WAL 到了追随者就天然能跨版本吗？**　先确认两个版本对日志和数据页格式的理解相容。 [回看](#read-6-9)
10. **逻辑日志省下的是哪层依赖？**　消费者不用知道物理页偏移，仍要理解表、列和行标识。 [回看](#read-6-10)

**复制延迟与读取保证**

11. **最终一致保证一分钟就更新吗？**　它给出的是停止修改后能否收敛，未规定具体时限。 [回看](#read-6-11)
12. **为什么修改后固定一分钟读主仍有漏洞？**　一分钟后副本有可能还没赶上，这个做法依赖实际延迟。 [回看](#read-6-12)
13. **本人能看到新资料，朋友也一定能吗？**　朋友的请求没有继承本人最近写入的保证。 [回看](#read-6-12)
14. **每次都读同一台就一定读到全局最新吗？**　该副本自身可能仍然落后，固定路由主要减少回退。 [回看](#read-6-13)
15. **旁听者从没写过，为什么顺序仍重要？**　约束来自问题和回答的依赖，与旁听者自己的写入无关。 [回看](#read-6-14)
16. **把所有读都交给应用自己修有没有代价？**　每次加入新的读取路径，都要重新检查原来的进度和依赖假设。 [回看](#read-6-15)

**多地区写入与拓扑**

17. **多主等于多加几个读副本吗？**　要看这些节点能否独立接受客户端写入。 [回看](#read-6-16)
18. **两地各自有唯一索引就能保证全局唯一吗？**　异步交换前两边可能分别通过本地检查。 [回看](#read-6-17)
19. **拓扑图里的星形与事实表有关吗？**　这里的中心承担消息中转，不涉及事实表或维度表。 [回看](#read-6-18)
20. **全对全减少中转故障就能保证消息顺序吗？**　两条消息可沿不同速度的链路抵达，接收方还得了解依赖。 [回看](#read-6-19)

**离线编辑与同步引擎**

21. **手机上的日历为什么和多主数据库放在一起讲？**　手机可以在断开服务器后独立接收修改，与其他副本重新交换时要处理同一类冲突。 [回看](#read-6-20)
22. **能断网用就满足本地优先了吗？**　还要看服务商永久下线后能否继续保存、修改和协作。 [回看](#read-6-21)
23. **同步引擎适合照搬到完整电商目录吗？**　先估算用户离线时必须带走多少数据，目录可能远超个人设备适宜的范围。 [回看](#read-6-22)

**冲突检测与合并**

24. **按服务器收到的先后就能说第二个人有意覆盖吗？**　他看到的如果仍是 A，就没有根据第一个人的 B 修改。 [回看](#read-6-23)
25. **给用户选最近的地区就永远不会冲突吗？**　不同设备和迁移期间的请求可能到达不同地区。 [回看](#read-6-24)
26. **LWW 中的最后是谁说了算？**　系统按分配的时间戳和决胜规则排序，时钟有偏差时与现实时间可能相反。 [回看](#read-6-25)
27. **既然不想丢商品，为什么不能一律取并集？**　不丢新增和尊重删除是两项要求，旧集合里仍有用户已删除的东西。 [回看](#read-6-26)
28. **能自动收敛就能保留所有意图吗？**　列表最多五项这个限制可能与保留所有新增直接冲突。 [回看](#read-6-27)
29. **为什么不能拿到插入下标就直接用？**　该下标指向编辑当时的版本，前面的并发插入已把目标向后移动。 [回看](#read-6-28)
30. **两条记录有不同主键，怎么还会冲突？**　约束管的是房间和时间，主键各不相同也可能违反它。 [回看](#read-6-29)

**无主复制与仲裁**

31. **有一个节点代发请求就算单主吗？**　要看它是否垄断写入顺序，单次请求的协调工作可以由不同节点承担。 [回看](#read-6-30)
32. **副本恢复响应能立刻说明数据最新吗？**　恢复通信和补完中断期间的写入分属两个步骤。 [回看](#read-6-31)
33. **冷门键从来没人读，靠什么追上？**　可以依靠提示移交或定期反熵，读修复需要查询触发。 [回看](#read-6-32)
34. **五台写三台读两台能保证相交吗？**　三台确认之外正好还有两台，读可能只碰到这两台。 [回看](#read-6-33)
35. **仲裁是不是统计哪一个值票数最多？**　门槛统计响应数，判断返回值还要比较版本和冲突。 [回看](#read-6-33)
36. **写入返回失败就可以认定数据没动吗？**　门槛不足可能已有若干副本保存了它。 [回看](#read-6-34)
37. **为什么多数读写仍可能看到回退？**　一次未完成的写入可能出现在这次读的响应中，下一次读却没遇到那份副本。 [回看](#read-6-34)

**陈旧性、性能与跨区响应**

38. **积压一百条提示就是落后一百秒吗？**　数量没有告诉你每条何时产生，也没有说明查询会命中哪些键。 [回看](#read-6-35)
39. **宽松仲裁也凑够了数量，为何可能读不到？**　代收节点可能不在这个键正常的 n 份中，原来的集合前提变了。 [回看](#read-6-36)
40. **本地多数一定碰得到另一个地区的写多数吗？**　两个地区分别计数，两组可以完全不重叠。 [回看](#read-6-37)

**因果历史与版本向量**

41. **把遗漏的 B 再补给节点一就都一致了吗？**　节点二和三已经收齐两次写入，却因使用不同顺序而分歧。 [回看](#read-6-38)
42. **离线隔天修改还可能并发吗？**　如果第二天仍基于同步前的版本，两次修改之间可能没有因果联系。 [回看](#read-6-39)
43. **第五写编号最大，为什么不直接覆盖第四写？**　第五写请求带回的是 3，只能证明见过当时的状态。 [回看](#read-6-40)
44. **版本 2 已经包含牛奶了吗？**　第二次写入本身只提交鸡蛋，服务器的第二次响应才同时带回牛奶和鸡蛋。 [回看](#read-6-40)
45. **换副本写，原来读到的版本信息还有用吗？**　版本向量能告诉新副本这次写入已经观察过哪些历史。 [回看](#read-6-41)
46. **回看开篇，头像变旧一定是保存失败吗？**　先核对写入确认及两次查询各走哪份副本，再排查切换导致的数据损失。 [回看](#read-6-42)

## 六、一句话总结 {#takeaway}

复制要讲清谁能写、何时确认、读到哪一步、冲突怎样合并。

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
