# 第 12 章 · 流处理

> 两次点击只隔一秒，却相差几分钟才到服务器，怎样把它们算进同一个窗口？
---

[中文原文](https://ddia.vonng.com/ch12/) [章节主旨](#main-idea) [易混点](#mixups) [项目练习](#practice)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 52 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch12/#sec_stream_transmit">传递事件流</a></strong></p>
<p><a href="https://ddia.vonng.com/ch12/#sec_stream_messaging">消息传递系统</a>　·　<a href="https://ddia.vonng.com/ch12/#id296">直接从生产者传递给消费者</a>　·　<a href="https://ddia.vonng.com/ch12/#id433">消息代理</a>　·　<a href="https://ddia.vonng.com/ch12/#id297">消息代理与数据库的对比</a>　·　<a href="https://ddia.vonng.com/ch12/#id298">多个消费者</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_reordering">确认应答与重新传递</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_log">基于日志的消息代理</a>　·　<a href="https://ddia.vonng.com/ch12/#id300">使用日志进行消息存储</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_logs_vs_messaging">日志与传统消息传递的比较</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_log_offsets">消费者偏移量</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_disk_usage">磁盘空间使用</a>　·　<a href="https://ddia.vonng.com/ch12/#id459">当消费者跟不上生产者时</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_replay">重播旧消息</a></p>
<p><strong><a href="https://ddia.vonng.com/ch12/#sec_stream_databases">数据库与流</a></strong></p>
<p><a href="https://ddia.vonng.com/ch12/#sec_stream_sync">保持系统同步</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_cdc">变更数据捕获</a>　·　<a href="https://ddia.vonng.com/ch12/#id307">变更数据捕获的实现</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_cdc_snapshot">初始快照</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_log_compaction">日志压实</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_change_api">变更流的 API 支持</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_event_sourcing">变更数据捕获与事件溯源</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_immutability">状态、流和不变性</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_immutability_pros">不可变事件的优点</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_deriving_views">从同一事件日志中派生多个视图</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_concurrency">并发控制</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_immutability_limitations">不变性的局限</a></p>
<p><strong><a href="https://ddia.vonng.com/ch12/#sec_stream_processing">流处理</a></strong></p>
<p><a href="https://ddia.vonng.com/ch12/#sec_stream_uses">流处理的应用</a>　·　<a href="https://ddia.vonng.com/ch12/#id317">复合事件处理</a>　·　<a href="https://ddia.vonng.com/ch12/#id318">流分析</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_mat_view">维护物化视图</a>　·　<a href="https://ddia.vonng.com/ch12/#id320">在流上搜索</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_actors_drpc">事件驱动架构与 RPC</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_time">时间推理</a>　·　<a href="https://ddia.vonng.com/ch12/#id322">事件时间与处理时间</a>　·　<a href="https://ddia.vonng.com/ch12/#id323">处理滞留事件</a>　·　<a href="https://ddia.vonng.com/ch12/#id438">你用的是谁的时钟？</a>　·　<a href="https://ddia.vonng.com/ch12/#id324">窗口的类型</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_joins">流连接</a>　·　<a href="https://ddia.vonng.com/ch12/#id440">流流连接（窗口连接）</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_table_joins">流表连接（流扩充）</a>　·　<a href="https://ddia.vonng.com/ch12/#id326">表表连接（维护物化视图）</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_join_time">连接的时间依赖性</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_fault_tolerance">容错</a>　·　<a href="https://ddia.vonng.com/ch12/#id329">微批处理与检查点</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_atomic_commit">再谈原子提交</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_idempotence">幂等性</a>　·　<a href="https://ddia.vonng.com/ch12/#sec_stream_state_fault_tolerance">失败后重建状态</a></p>
<p><strong><a href="https://ddia.vonng.com/ch12/#id332">本章小结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch12/#%E8%84%9A%E6%B3%A8">脚注</a>　·　<a href="https://ddia.vonng.com/ch12/#references">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 8 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch12/#fig_stream_multi_consumer">图 12-1</a>　<a href="https://ddia.vonng.com/ch12/#fig_stream_redelivery">图 12-2</a>　<a href="https://ddia.vonng.com/ch12/#fig_stream_kafka_partitions">图 12-3</a>　<a href="https://ddia.vonng.com/ch12/#fig_stream_write_order">图 12-4</a>　<a href="https://ddia.vonng.com/ch12/#fig_stream_change_capture">图 12-5</a>　<a href="https://ddia.vonng.com/ch12/#fig_stream_compaction">图 12-6</a>　<a href="https://ddia.vonng.com/ch12/#fig_stream_integral">图 12-7</a>　<a href="https://ddia.vonng.com/ch12/#fig_stream_processing_time">图 12-8</a></p>
</div>
</details>


**阅读说明**　每组知识点上方可回到对应原文，点击正文中的图表编号可对照原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 188 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>事件、订阅与传递 · 15 组</summary>
  <div><ul>
<li><strong>约翰·加尔</strong>　章首引用他在 1975 年 Systemantics 中对复杂系统演化的观察。 <a href="/design-notes/ddia/streams/#read-12-0">详解</a></li>
<li><strong>衍生数据</strong>　可以从一组基础事实重新计算出来的信息。 <a href="/design-notes/ddia/streams/#read-12-0">详解</a></li>
<li><strong>有界数据</strong>　能在某个明确位置读完的输入。 <a href="/design-notes/ddia/streams/#read-12-0">详解</a></li>
<li><strong>无界数据</strong>　未来可能一直出现新的记录。 <a href="/design-notes/ddia/streams/#read-12-0">详解</a></li>
<li><strong>流处理</strong>　随着新数据出现持续处理的计算方式。 <a href="/design-notes/ddia/streams/#read-12-0">详解</a></li>
<li><strong>事件流</strong>　按时间不断产生的一系列离散记录。 <a href="/design-notes/ddia/streams/#read-12-0">详解</a></li>
<li><strong>事件</strong>　对某件已经发生的事情留下的一条记录。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>事件时间</strong>　事情在来源处发生的时刻。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>生产者</strong>　产生并发送事件的程序，也称发布者。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>消费者</strong>　读取或接收事件的程序，也称订阅者。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>主题</strong>　把一类相关消息组织在一起的命名通道。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>发布</strong>　将记录写入供其他人读取的通道。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>订阅</strong>　表明自己关心哪些主题或事件。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>轮询</strong>　不断重复检查是否出现新内容。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
<li><strong>触发器</strong>　发生指定变化时自动执行动作的机制。 <a href="/design-notes/ddia/streams/#read-12-1">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>背压、直连与消息代理 · 15 组</summary>
  <div><ul>
<li><strong>消息传递系统</strong>　在生产与处理之间运送事件的机制。 <a href="/design-notes/ddia/streams/#read-12-2">详解</a></li>
<li><strong>发布订阅</strong>　发送者按主题发布，接收者选择要接收的主题。 <a href="/design-notes/ddia/streams/#read-12-2">详解</a></li>
<li><strong>消息缓冲</strong>　暂时保留来不及处理的记录。 <a href="/design-notes/ddia/streams/#read-12-2">详解</a></li>
<li><strong>背压</strong>　下游来不及消费时限制上游继续生产。 <a href="/design-notes/ddia/streams/#read-12-2">详解</a></li>
<li><strong>流量控制</strong>　协调发送速度与接收能力的办法。 <a href="/design-notes/ddia/streams/#read-12-2">详解</a></li>
<li><strong>消息持久性</strong>　代理或机器故障后消息仍能保留下来的能力。 <a href="/design-notes/ddia/streams/#read-12-2">详解</a></li>
<li><strong>直连</strong>　生产者不经过独立存储代理而把内容交给接收方。 <a href="/design-notes/ddia/streams/#read-12-3">详解</a></li>
<li><strong>UDP</strong>　一种不自动提供重传与有序交付的数据报协议。 <a href="/design-notes/ddia/streams/#read-12-3">详解</a></li>
<li><strong>ZeroMQ</strong>　提供进程间和网络消息通信的程序库。 <a href="/design-notes/ddia/streams/#read-12-3">详解</a></li>
<li><strong>StatsD</strong>　收集应用计数和计时等指标的工具。 <a href="/design-notes/ddia/streams/#read-12-3">详解</a></li>
<li><strong>Webhook</strong>　某项变化发生时向预先指定的 HTTP 地址发请求。 <a href="/design-notes/ddia/streams/#read-12-3">详解</a></li>
<li><strong>RPC</strong>　通过网络请求远端执行某项操作。 <a href="/design-notes/ddia/streams/#read-12-3">详解</a></li>
<li><strong>消息代理</strong>　专门接收、暂存并分发消息的中间服务。 <a href="/design-notes/ddia/streams/#read-12-4">详解</a></li>
<li><strong>消息队列</strong>　等待被处理的一组消息。 <a href="/design-notes/ddia/streams/#read-12-4">详解</a></li>
<li><strong>异步发送</strong>　生产者可以在消费者处理结束之前继续执行。 <a href="/design-notes/ddia/streams/#read-12-4">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分工、确认与重投 · 15 组</summary>
  <div><ul>
<li><strong>JMS</strong>　Java 中使用消息服务的接口规范。 <a href="/design-notes/ddia/streams/#read-12-5">详解</a></li>
<li><strong>AMQP</strong>　应用之间传递消息的一类协议。 <a href="/design-notes/ddia/streams/#read-12-5">详解</a></li>
<li><strong>RabbitMQ</strong>　常用消息代理。 <a href="/design-notes/ddia/streams/#read-12-5">详解</a></li>
<li><strong>ActiveMQ</strong>　书中列举的消息中间件。 <a href="/design-notes/ddia/streams/#read-12-5">详解</a></li>
<li><strong>工作集</strong>　代理当前需要高频读写或管理的消息集合。 <a href="/design-notes/ddia/streams/#read-12-5">详解</a></li>
<li><strong>XA</strong>　协调多个异构资源事务的一套标准接口。 <a href="/design-notes/ddia/streams/#read-12-5">详解</a></li>
<li><strong>负载均衡</strong>　把同一份消费工作分给多个执行者。 <a href="/design-notes/ddia/streams/#read-12-6">详解</a></li>
<li><strong>扇出</strong>　把同一个事件分别交给多个独立用途。 <a href="/design-notes/ddia/streams/#read-12-6">详解</a></li>
<li><strong>消费者组</strong>　组内成员共同承担一份消费任务，组与组各自推进。 <a href="/design-notes/ddia/streams/#read-12-6">详解</a></li>
<li><strong>并行度</strong>　同时能够工作的执行单元数量。 <a href="/design-notes/ddia/streams/#read-12-6">详解</a></li>
<li><strong>确认应答</strong>　消费者告诉代理某条消息已经处理成功。 <a href="/design-notes/ddia/streams/#read-12-7">详解</a></li>
<li><strong>重新传递</strong>　没有确认的消息再次交给消费者。 <a href="/design-notes/ddia/streams/#read-12-7">详解</a></li>
<li><strong>至少一次交付</strong>　系统会重试以免漏掉消息，接收方可能遇到重复。 <a href="/design-notes/ddia/streams/#read-12-7">详解</a></li>
<li><strong>死信队列</strong>　将持续处理失败的消息单独存放的通道，简称 DLQ。 <a href="/design-notes/ddia/streams/#read-12-7">详解</a></li>
<li><strong>毒消息</strong>　内容导致消费者一遍遍失败、妨碍后续工作的消息。 <a href="/design-notes/ddia/streams/#read-12-7">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>日志、偏移量与重播 · 23 组</summary>
  <div><ul>
<li><strong>基于日志的代理</strong>　按追加顺序保留消息，让读者各自选择进度。 <a href="/design-notes/ddia/streams/#read-12-8">详解</a></li>
<li><strong>重播</strong>　重新读取以前已经处理过的事件。 <a href="/design-notes/ddia/streams/#read-12-8">详解</a></li>
<li><strong>消费位置</strong>　记录读者当前读到了哪一条附近的标记。 <a href="/design-notes/ddia/streams/#read-12-8">详解</a></li>
<li><strong>追加日志</strong>　只从尾部依次增加记录的文件或逻辑序列。 <a href="/design-notes/ddia/streams/#read-12-9">详解</a></li>
<li><strong>分区</strong>　一个主题内可独立写入与读取的有序日志。 <a href="/design-notes/ddia/streams/#read-12-9">详解</a></li>
<li><strong>偏移量</strong>　表示消息在某一分区中的位置。 <a href="/design-notes/ddia/streams/#read-12-9">详解</a></li>
<li><strong>分区键</strong>　用来选择事件落到哪个分区的属性。 <a href="/design-notes/ddia/streams/#read-12-9">详解</a></li>
<li><strong>Kafka</strong>　使用分区日志保存并分发事件的系统。 <a href="/design-notes/ddia/streams/#read-12-9">详解</a></li>
<li><strong>Kinesis</strong>　亚马逊提供的流式数据服务。 <a href="/design-notes/ddia/streams/#read-12-9">详解</a></li>
<li><strong>分区分配</strong>　把组内每个分区交给负责读取它的消费者。 <a href="/design-notes/ddia/streams/#read-12-10">详解</a></li>
<li><strong>队头阻塞</strong>　前面一条慢消息挡住后面本来能快速完成的消息。 <a href="/design-notes/ddia/streams/#read-12-10">详解</a></li>
<li><strong>逐条分配</strong>　代理按单条消息决定给哪位工作者处理。 <a href="/design-notes/ddia/streams/#read-12-10">详解</a></li>
<li><strong>消费偏移量</strong>　消费组在某一分区上保存的进度。 <a href="/design-notes/ddia/streams/#read-12-11">详解</a></li>
<li><strong>进度提交</strong>　把当前已经处理到的位置可靠记录下来。 <a href="/design-notes/ddia/streams/#read-12-11">详解</a></li>
<li><strong>积压量</strong>　已经写进日志但某个组还没有处理完的部分。 <a href="/design-notes/ddia/streams/#read-12-11">详解</a></li>
<li><strong>日志段</strong>　为便于管理而切出的连续一段日志文件。 <a href="/design-notes/ddia/streams/#read-12-12">详解</a></li>
<li><strong>保留期</strong>　代理允许历史记录留存、供重新读取的时间范围。 <a href="/design-notes/ddia/streams/#read-12-12">详解</a></li>
<li><strong>环形缓冲区</strong>　总容量有限，新内容继续进入时旧内容逐步退出。 <a href="/design-notes/ddia/streams/#read-12-12">详解</a></li>
<li><strong>分层存储</strong>　将旧段移到另一层成本或性能不同的存储中。 <a href="/design-notes/ddia/streams/#read-12-12">详解</a></li>
<li><strong>消费者滞后</strong>　读者进度与日志最新位置之间的距离。 <a href="/design-notes/ddia/streams/#read-12-13">详解</a></li>
<li><strong>保留边界</strong>　仍然可以从代理取回的最早记录位置。 <a href="/design-notes/ddia/streams/#read-12-13">详解</a></li>
<li><strong>进度回退</strong>　主动把消费位置改到较早的偏移量。 <a href="/design-notes/ddia/streams/#read-12-14">详解</a></li>
<li><strong>历史重算</strong>　使用保留下来的原始事件重新生成结果。 <a href="/design-notes/ddia/streams/#read-12-14">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>双写、CDC 与快照 · 19 组</summary>
  <div><ul>
<li><strong>记录系统</strong>　承担保存权威事实责任的系统。 <a href="/design-notes/ddia/streams/#read-12-15">详解</a></li>
<li><strong>变更日志</strong>　按发生顺序记录状态怎样改变。 <a href="/design-notes/ddia/streams/#read-12-15">详解</a></li>
<li><strong>事件溯源</strong>　先保存作为事实的事件，再从这些事件构造应用状态。 <a href="/design-notes/ddia/streams/#read-12-15">详解</a></li>
<li><strong>状态机复制</strong>　在多处按共同顺序执行相同的状态转移。 <a href="/design-notes/ddia/streams/#read-12-15">详解</a></li>
<li><strong>双写</strong>　应用为同一变化分别调用两个系统的写接口。 <a href="/design-notes/ddia/streams/#read-12-16">详解</a></li>
<li><strong>缓存失效</strong>　删除或标记可能已经过期的缓存结果。 <a href="/design-notes/ddia/streams/#read-12-16">详解</a></li>
<li><strong>搜索索引</strong>　用来按文本和其他属性找记录的衍生结构。 <a href="/design-notes/ddia/streams/#read-12-16">详解</a></li>
<li><strong>部分失败</strong>　一处已成功，另一处没有完成。 <a href="/design-notes/ddia/streams/#read-12-16">详解</a></li>
<li><strong>变更数据捕获</strong>　把数据库已经发生的修改提取为外部可消费的流，简称 CDC。 <a href="/design-notes/ddia/streams/#read-12-17">详解</a></li>
<li><strong>下游系统</strong>　依赖上游数据构建其他查询能力的系统。 <a href="/design-notes/ddia/streams/#read-12-17">详解</a></li>
<li><strong>异构复制</strong>　将一种数据库的变化应用到另一种存储或数据结构。 <a href="/design-notes/ddia/streams/#read-12-17">详解</a></li>
<li><strong>逻辑复制日志</strong>　以行的增加、删除和更新表示修改的日志。 <a href="/design-notes/ddia/streams/#read-12-18">详解</a></li>
<li><strong>源连接器</strong>　从某种来源取出变化并转换为事件的组件。 <a href="/design-notes/ddia/streams/#read-12-18">详解</a></li>
<li><strong>Debezium</strong>　将多种数据库修改转换为变更事件的开源项目。 <a href="/design-notes/ddia/streams/#read-12-18">详解</a></li>
<li><strong>Kafka·Connect</strong>　在 Kafka 与外部数据系统间搬运记录的框架。 <a href="/design-notes/ddia/streams/#read-12-18">详解</a></li>
<li><strong>衍生系统</strong>　可以根据上游事实重新创建的专用数据系统。 <a href="/design-notes/ddia/streams/#read-12-18">详解</a></li>
<li><strong>初始快照</strong>　建立新下游时拷贝的某一时点完整状态。 <a href="/design-notes/ddia/streams/#read-12-19">详解</a></li>
<li><strong>增量衔接</strong>　从快照对应的准确位置继续消费后来的变化。 <a href="/design-notes/ddia/streams/#read-12-19">详解</a></li>
<li><strong>DBLog</strong>　Netflix 为数据拷贝和持续变化衔接开发的工具。 <a href="/design-notes/ddia/streams/#read-12-19">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>压实、业务事件与读模型 · 20 组</summary>
  <div><ul>
<li><strong>日志压实</strong>　按键去掉被后续新状态覆盖的旧记录。 <a href="/design-notes/ddia/streams/#read-12-20">详解</a></li>
<li><strong>墓碑</strong>　用特殊删除标记表示某个键已不存在。 <a href="/design-notes/ddia/streams/#read-12-20">详解</a></li>
<li><strong>完整值</strong>　一条记录自身就能说明该键当时的状态。 <a href="/design-notes/ddia/streams/#read-12-20">详解</a></li>
<li><strong>增量操作</strong>　必须结合此前状态才能知道结果的变化。 <a href="/design-notes/ddia/streams/#read-12-20">详解</a></li>
<li><strong>变更流接口</strong>　数据库正式提供的持续读取数据变化的入口。 <a href="/design-notes/ddia/streams/#read-12-21">详解</a></li>
<li><strong>Datastream</strong>　Google Cloud 提供的数据变更传送服务。 <a href="/design-notes/ddia/streams/#read-12-21">详解</a></li>
<li><strong>领域事件</strong>　直接表示一次业务事实的事件。 <a href="/design-notes/ddia/streams/#read-12-22">详解</a></li>
<li><strong>领域模型</strong>　系统内部用来表示业务对象和状态的结构。 <a href="/design-notes/ddia/streams/#read-12-22">详解</a></li>
<li><strong>发件箱模式</strong>　让业务修改与专门对外发布的记录在同一数据库事务内写入。 <a href="/design-notes/ddia/streams/#read-12-22">详解</a></li>
<li><strong>外部模式</strong>　下游依赖的事件字段及其含义。 <a href="/design-notes/ddia/streams/#read-12-22">详解</a></li>
<li><strong>CQRS</strong>　将接收修改的模型与为查询准备的模型分开。 <a href="/design-notes/ddia/streams/#read-12-22">详解</a></li>
<li><strong>状态</strong>　某个观察点上对象呈现的内容。 <a href="/design-notes/ddia/streams/#read-12-23">详解</a></li>
<li><strong>状态转移</strong>　一条事件把旧状态变成新状态的过程。 <a href="/design-notes/ddia/streams/#read-12-23">详解</a></li>
<li><strong>Jim·Gray与Andreas·Reuter</strong>　书中引用两人在 1992 年关于日志与数据库状态的论述。 <a href="/design-notes/ddia/streams/#read-12-23">详解</a></li>
<li><strong>分类账</strong>　以持续追加的记录反映资金变动的账本。 <a href="/design-notes/ddia/streams/#read-12-24">详解</a></li>
<li><strong>更正事件</strong>　对先前错误另记一笔修正的事实。 <a href="/design-notes/ddia/streams/#read-12-24">详解</a></li>
<li><strong>可审计性</strong>　能根据保存的记录追查发生过什么及怎样修正。 <a href="/design-notes/ddia/streams/#read-12-24">详解</a></li>
<li><strong>接收端</strong>　消费事件并把结果写到具体目标的组件。 <a href="/design-notes/ddia/streams/#read-12-25">详解</a></li>
<li><strong>读模型</strong>　为某类查询准备的专门数据结构。 <a href="/design-notes/ddia/streams/#read-12-25">详解</a></li>
<li><strong>物化视图</strong>　保存计算结果并随输入变化更新的视图。 <a href="/design-notes/ddia/streams/#read-12-25">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>并发、删除与流计算 · 16 组</summary>
  <div><ul>
<li><strong>单写入者</strong>　让同一类相互冲突的决定由一个执行者依次处理。 <a href="/design-notes/ddia/streams/#read-12-26">详解</a></li>
<li><strong>异步视图</strong>　从事件更新但可能暂时落后的查询状态。 <a href="/design-notes/ddia/streams/#read-12-26">详解</a></li>
<li><strong>并发合并</strong>　让多方独立生成变化，之后处理彼此不相容的结果。 <a href="/design-notes/ddia/streams/#read-12-26">详解</a></li>
<li><strong>历史留存</strong>　长期保存用于恢复和审计的旧事件。 <a href="/design-notes/ddia/streams/#read-12-27">详解</a></li>
<li><strong>切除</strong>　从本来保留历史的系统中移除特定信息。 <a href="/design-notes/ddia/streams/#read-12-27">详解</a></li>
<li><strong>数据删除要求</strong>　需要让某些信息从可恢复内容和其他副本中消失的要求。 <a href="/design-notes/ddia/streams/#read-12-27">详解</a></li>
<li><strong>流算子</strong>　持续接收输入事件并计算输出的步骤。 <a href="/design-notes/ddia/streams/#read-12-28">详解</a></li>
<li><strong>处理作业</strong>　多个流算子组成的运行单元。 <a href="/design-notes/ddia/streams/#read-12-28">详解</a></li>
<li><strong>处理管道</strong>　上一步的结果被后一步继续读取的一串处理过程。 <a href="/design-notes/ddia/streams/#read-12-28">详解</a></li>
<li><strong>状态</strong>　为了处理未来事件而保留的中间信息。 <a href="/design-notes/ddia/streams/#read-12-28">详解</a></li>
<li><strong>欺诈检测</strong>　根据交易或行为特征发现值得进一步检查的异常。 <a href="/design-notes/ddia/streams/#read-12-29">详解</a></li>
<li><strong>低延迟处理</strong>　希望事情发生不久就作出判断和响应。 <a href="/design-notes/ddia/streams/#read-12-29">详解</a></li>
<li><strong>复合事件处理</strong>　从一系列输入中识别预先描述的关联模式，简称 CEP。 <a href="/design-notes/ddia/streams/#read-12-30">详解</a></li>
<li><strong>复合事件</strong>　多个基本事件满足条件以后形成的一项高层事实。 <a href="/design-notes/ddia/streams/#read-12-30">详解</a></li>
<li><strong>持续查询</strong>　注册以后不断用于判断新事件的查询。 <a href="/design-notes/ddia/streams/#read-12-30">详解</a></li>
<li><strong>模式匹配</strong>　判断输入是否构成指定的组合或次序。 <a href="/design-notes/ddia/streams/#read-12-30">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分析、视图与持续搜索 · 13 组</summary>
  <div><ul>
<li><strong>流分析</strong>　持续计算一段历史数据的数量、速率或分布。 <a href="/design-notes/ddia/streams/#read-12-31">详解</a></li>
<li><strong>窗口</strong>　为当前计算选取的一段事件范围。 <a href="/design-notes/ddia/streams/#read-12-31">详解</a></li>
<li><strong>百分位点</strong>　表示一定比例的观察值不超过的数值位置。 <a href="/design-notes/ddia/streams/#read-12-31">详解</a></li>
<li><strong>近似统计</strong>　用一定误差换取较小的状态或计算成本。 <a href="/design-notes/ddia/streams/#read-12-31">详解</a></li>
<li><strong>HyperLogLog</strong>　用较小空间估算不同元素数量的算法。 <a href="/design-notes/ddia/streams/#read-12-31">详解</a></li>
<li><strong>增量视图维护</strong>　根据输入变化只更新受影响的查询结果，简称 IVM。 <a href="/design-notes/ddia/streams/#read-12-32">详解</a></li>
<li><strong>全量刷新</strong>　重新执行整项查询并替换旧结果。 <a href="/design-notes/ddia/streams/#read-12-32">详解</a></li>
<li><strong>持续维护</strong>　让来源的后续修改继续更新已保存视图。 <a href="/design-notes/ddia/streams/#read-12-32">详解</a></li>
<li><strong>反向搜索</strong>　把查询保存下来，让新文档来寻找与之匹配的查询。 <a href="/design-notes/ddia/streams/#read-12-33">详解</a></li>
<li><strong>订阅条件</strong>　用户希望后来出现符合某种要求的内容时收到通知。 <a href="/design-notes/ddia/streams/#read-12-33">详解</a></li>
<li><strong>事件驱动架构</strong>　组件通过事件或消息相互触发工作的组织方式。 <a href="/design-notes/ddia/streams/#read-12-34">详解</a></li>
<li><strong>Actor</strong>　以消息交换信息、独立处理自身状态的执行单元。 <a href="/design-notes/ddia/streams/#read-12-34">详解</a></li>
<li><strong>请求响应</strong>　请求方期待接收方返回这次调用结果的交互。 <a href="/design-notes/ddia/streams/#read-12-34">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>时间、滞留与窗口 · 18 组</summary>
  <div><ul>
<li><strong>时间语义</strong>　说明一个时间字段代表事件发生、到达还是处理的约定。 <a href="/design-notes/ddia/streams/#read-12-35">详解</a></li>
<li><strong>处理时间</strong>　流算子实际处理某条记录的时间。 <a href="/design-notes/ddia/streams/#read-12-35">详解</a></li>
<li><strong>事件乱序</strong>　事件出现于处理器的先后与实际发生的先后不同。 <a href="/design-notes/ddia/streams/#read-12-36">详解</a></li>
<li><strong>处理积压</strong>　事件已经发生、尚在等待处理的部分。 <a href="/design-notes/ddia/streams/#read-12-36">详解</a></li>
<li><strong>追赶</strong>　以高于实际生成速率的速度处理此前的积压。 <a href="/design-notes/ddia/streams/#read-12-36">详解</a></li>
<li><strong>滞留事件</strong>　窗口已经宣布完成以后才收到、本应属于该窗口的事件。 <a href="/design-notes/ddia/streams/#read-12-37">详解</a></li>
<li><strong>窗口关闭</strong>　系统依据当前进度决定公布某段统计的动作。 <a href="/design-notes/ddia/streams/#read-12-37">详解</a></li>
<li><strong>更正</strong>　为已经发布的窗口发送纳入迟到内容后的新结果。 <a href="/design-notes/ddia/streams/#read-12-37">详解</a></li>
<li><strong>撤回</strong>　通知下游原先某一项结果不再成立。 <a href="/design-notes/ddia/streams/#read-12-37">详解</a></li>
<li><strong>设备时间</strong>　移动设备自己记录的本地钟点。 <a href="/design-notes/ddia/streams/#read-12-38">详解</a></li>
<li><strong>接收时间</strong>　服务器看到消息到达时的读数。 <a href="/design-notes/ddia/streams/#read-12-38">详解</a></li>
<li><strong>时钟偏移</strong>　两个时钟对同一实际时刻给出的读数之差。 <a href="/design-notes/ddia/streams/#read-12-38">详解</a></li>
<li><strong>滚动窗口</strong>　固定长度、相互不重叠，每条事件只归一窗。 <a href="/design-notes/ddia/streams/#read-12-39">详解</a></li>
<li><strong>跳跃窗口</strong>　长度固定，按固定步长开始新窗口，允许相邻窗口重叠。 <a href="/design-notes/ddia/streams/#read-12-39">详解</a></li>
<li><strong>滑动窗口</strong>　按事件彼此间的时间距离选择相关记录。 <a href="/design-notes/ddia/streams/#read-12-39">详解</a></li>
<li><strong>会话窗口</strong>　用一段持续不活动来划分同一用户的活动。 <a href="/design-notes/ddia/streams/#read-12-39">详解</a></li>
<li><strong>步长</strong>　相邻两个固定窗口开始时间之间的距离。 <a href="/design-notes/ddia/streams/#read-12-39">详解</a></li>
<li><strong>窗口状态</strong>　为当前仍可能变化的窗口保存的数据。 <a href="/design-notes/ddia/streams/#read-12-39">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>三种流连接 · 18 组</summary>
  <div><ul>
<li><strong>流连接</strong>　把持续到来的相关记录匹配起来。 <a href="/design-notes/ddia/streams/#read-12-40">详解</a></li>
<li><strong>流—流连接</strong>　在时间范围内寻找两边互相关联的活动。 <a href="/design-notes/ddia/streams/#read-12-40">详解</a></li>
<li><strong>流—表连接</strong>　用查询时选定的表状态补充一条事件。 <a href="/design-notes/ddia/streams/#read-12-40">详解</a></li>
<li><strong>表—表连接</strong>　两边的状态都可能改变，持续更新它们的连接结果。 <a href="/design-notes/ddia/streams/#read-12-40">详解</a></li>
<li><strong>窗口连接</strong>　只考虑处于给定时间范围内的事件配对。 <a href="/design-notes/ddia/streams/#read-12-41">详解</a></li>
<li><strong>会话ID</strong>　帮助把同一次浏览或搜索过程的行为联系起来的标识。 <a href="/design-notes/ddia/streams/#read-12-41">详解</a></li>
<li><strong>点击率</strong>　衡量有多少次展示或搜索产生有效点击的指标。 <a href="/design-notes/ddia/streams/#read-12-41">详解</a></li>
<li><strong>自连接</strong>　把同一股流放在匹配的两边，寻找相关记录。 <a href="/design-notes/ddia/streams/#read-12-41">详解</a></li>
<li><strong>流扩充</strong>　用另一份状态为到来的事件添加字段。 <a href="/design-notes/ddia/streams/#read-12-42">详解</a></li>
<li><strong>本地查询表</strong>　在处理器附近保存、可按键查找的参考数据。 <a href="/design-notes/ddia/streams/#read-12-42">详解</a></li>
<li><strong>散列连接</strong>　将一侧数据建成按键查询的表，再用另一侧逐条查找。 <a href="/design-notes/ddia/streams/#read-12-42">详解</a></li>
<li><strong>物化连接</strong>　把两个数据集按关联条件产生的结果提前保存。 <a href="/design-notes/ddia/streams/#read-12-43">详解</a></li>
<li><strong>关注关系表</strong>　记录谁关注了谁的当前关系。 <a href="/design-notes/ddia/streams/#read-12-43">详解</a></li>
<li><strong>时间线</strong>　用户能看到的一批近期帖子。 <a href="/design-notes/ddia/streams/#read-12-43">详解</a></li>
<li><strong>增量更新</strong>　只改变受到一项新事件影响的结果。 <a href="/design-notes/ddia/streams/#read-12-43">详解</a></li>
<li><strong>版本化关联</strong>　保留参考记录的多个版本，并说明一项业务事实引用哪一版。 <a href="/design-notes/ddia/streams/#read-12-44">详解</a></li>
<li><strong>缓慢变化维度</strong>　数据仓库中偶尔变化却要保留历史含义的属性，简称 SCD。 <a href="/design-notes/ddia/streams/#read-12-44">详解</a></li>
<li><strong>跨流交错</strong>　多条流的事件在执行时被轮流处理的次序。 <a href="/design-notes/ddia/streams/#read-12-44">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>检查点、幂等与恢复 · 16 组</summary>
  <div><ul>
<li><strong>恰好一次语义</strong>　即使内部重复执行，最终受保护结果仍等同于每条输入生效一次。 <a href="/design-notes/ddia/streams/#read-12-45">详解</a></li>
<li><strong>恢复边界</strong>　故障后从哪个已知状态与输入位置继续的界限。 <a href="/design-notes/ddia/streams/#read-12-45">详解</a></li>
<li><strong>微批处理</strong>　把连续输入切成一连串短小批次来处理。 <a href="/design-notes/ddia/streams/#read-12-46">详解</a></li>
<li><strong>检查点</strong>　将处理进度和当前状态保存成一致的恢复起点。 <a href="/design-notes/ddia/streams/#read-12-46">详解</a></li>
<li><strong>屏障</strong>　插入数据流中用于分隔检查点前后记录的标记。 <a href="/design-notes/ddia/streams/#read-12-46">详解</a></li>
<li><strong>滚动检查点</strong>　不断用较近的可恢复状态替代更早的起点。 <a href="/design-notes/ddia/streams/#read-12-46">详解</a></li>
<li><strong>流内事务</strong>　将可控范围内的输入进度、状态修改和输出写入一起提交。 <a href="/design-notes/ddia/streams/#read-12-47">详解</a></li>
<li><strong>原子提交</strong>　这些相关变化要么都生效，要么都不生效。 <a href="/design-notes/ddia/streams/#read-12-47">详解</a></li>
<li><strong>外部接收端</strong>　不一定受流引擎事务管理的目标系统。 <a href="/design-notes/ddia/streams/#read-12-47">详解</a></li>
<li><strong>幂等性</strong>　重复应用同一操作对受保护状态没有额外影响。 <a href="/design-notes/ddia/streams/#read-12-48">详解</a></li>
<li><strong>去重偏移量</strong>　记录某个值已经应用过的输入进度。 <a href="/design-notes/ddia/streams/#read-12-48">详解</a></li>
<li><strong>确定性重播</strong>　相同输入以相同顺序运行时得到相同输出。 <a href="/design-notes/ddia/streams/#read-12-48">详解</a></li>
<li><strong>栅栏机制</strong>　让失去权限的旧任务不能在恢复后继续改写目标。 <a href="/design-notes/ddia/streams/#read-12-48">详解</a></li>
<li><strong>状态副本</strong>　为故障后恢复而保留的计算状态副本。 <a href="/design-notes/ddia/streams/#read-12-49">详解</a></li>
<li><strong>状态变更日志</strong>　按顺序持续记录本地计算状态的变化。 <a href="/design-notes/ddia/streams/#read-12-49">详解</a></li>
<li><strong>恢复重放</strong>　从可用的起始状态再应用对应输入事件。 <a href="/design-notes/ddia/streams/#read-12-49">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:1">文献 1</a></strong>　Tyler Akidau, Robert Bradshaw, Craig Chambers, Slava Chernyak, Rafael J. Fernández-Moctezuma, Reuven Lax, Sam McVeety, Daniel Mills, Frances Perry, Eric Schmidt, and Sam Whittle · The Dataflow Model: A Practical Approach to Balancing Correctness, Latency, and Cost in Massive-Scale, Unbounded, Out-of-Order Data Processing</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:2">文献 2</a></strong>　Harold Abelson, Gerald Jay Sussman, and Julie Sussman · Structure and Interpretation of Computer Programs</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:3">文献 3</a></strong>　Patrick Th. Eugster, Pascal A. Felber, Rachid Guerraoui, and Anne-Marie Kermarrec · The Many Faces of Publish/Subscribe</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:4">文献 4</a></strong>　Don Carney, Uğur Çetintemel, Mitch Cherniack, Christian Convey, Sangdon Lee, Greg Seidman, Michael Stonebraker, Nesime Tatbul, and Stan Zdonik · Monitoring Streams – A New Class of Data Management Applications</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:5">文献 5</a></strong>　Matthew Sackman · Pushing Back</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:6">文献 6</a></strong>　Thomas Figg (tef) · how (not) to write a pipeline</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:7">文献 7</a></strong>　Vicent Martí · Brubeck, a statsd-Compatible Metrics Aggregator</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:8">文献 8</a></strong>　Seth Lowenberger · MoldUDP64 Protocol Specification V 1.00</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:9">文献 9</a></strong>　Ian Malpass · Measure Anything, Measure Everything</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:10">文献 10</a></strong>　Dieter Plaetinck · 25 Graphite, Grafana and statsd Gotchas</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:11">文献 11</a></strong>　Jeff Lindsay · Web Hooks to Revolutionize the Web</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:12">文献 12</a></strong>　Jim N. Gray · Queues Are Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:13">文献 13</a></strong>　Mark Hapner, Rich Burridge, Rahul Sharma, Joseph Fialli, Kate Stout, and Nigel Deakin · JSR-343 Java Message Service (JMS) 2.0 Specification</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:14">文献 14</a></strong>　Sanjay Aiyagari et al. · AMQP: Advanced Message Queuing Protocol Specification</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:15">文献 15</a></strong>　Architectural overview of Pub/Sub</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:16">文献 16</a></strong>　Aris Tzoumas · Lessons from scaling PostgreSQL queues to 100k events per second</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:17">文献 17</a></strong>　Robin Moffatt · Kafka Connect Deep Dive – Error Handling and Dead Letter Queues</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:18">文献 18</a></strong>　Dunith Danushka · Message reprocessing: How to implement the dead letter queue</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:19">文献 19</a></strong>　Damien Gasparina, Loic Greffier, and Sebastien Viale · KIP-1034: Dead letter queue in Kafka Streams</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:20">文献 20</a></strong>　Jay Kreps, Neha Narkhede, and Jun Rao · Kafka: A Distributed Messaging System for Log Processing</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:21">文献 21</a></strong>　Jay Kreps · Benchmarking Apache Kafka: 2 Million Writes Per Second (On Three Cheap Machines)</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:22">文献 22</a></strong>　Kartik Paramasivam · How We’re Improving and Advancing Kafka at LinkedIn</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:23">文献 23</a></strong>　Philippe Dobbelaere and Kyumars Sheykh Esmaili · Kafka versus RabbitMQ: A comparative study of two industry reference publish/subscribe implementations</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:24">文献 24</a></strong>　Kate Holterhoff · Why Message Queues Endure: A History</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:25">文献 25</a></strong>　Andrew Schofield · KIP-932: Queues for Kafka</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:26">文献 26</a></strong>　Jack Vanlightly · The advantages of queues on logs</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:27">文献 27</a></strong>　Jay Kreps · The Log: What Every Software Engineer Should Know About Real-Time Data’s Unifying Abstraction</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:28">文献 28</a></strong>　Andy Hattemer · Change Data Capture is having a moment. Why?</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:29">文献 29</a></strong>　Prem Santosh Udaya Shankar · Streaming MySQL Tables in Real-Time to Kafka</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:30">文献 30</a></strong>　Andreas Andreakis, Ioannis Papapanagiotou · DBLog: A Watermark Based Change-Data-Capture Framework</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–60</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:31">文献 31</a></strong>　Jiri Pechanec · Percolator</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:32">文献 32</a></strong>　Debezium maintainers · Debezium Connector for Cassandra</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:33">文献 33</a></strong>　Neha Narkhede · Announcing Kafka Connect: Building Large-Scale Low-Latency Data Pipelines</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:34">文献 34</a></strong>　Chris Riccomini · Kafka change data capture breaks database encapsulation</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:35">文献 35</a></strong>　Gunnar Morling · “Change Data Capture Breaks Encapsulation”. Does it, though?</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:36">文献 36</a></strong>　Gunnar Morling · Revisiting the Outbox Pattern</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:37">文献 37</a></strong>　Ashish Gupta and Inderpal Singh Mumick · Maintenance of Materialized Views: Problems, Techniques, and Applications</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:38">文献 38</a></strong>　Mihai Budiu, Tej Chajed, Frank McSherry, Leonid Ryzhyk, Val Tannen · DBSP: Incremental Computation on Streams and Its Applications to Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:39">文献 39</a></strong>　Jim Gray and Andreas Reuter · Transaction Processing: Concepts and Techniques</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:40">文献 40</a></strong>　Martin Kleppmann · Accounting for Computer Scientists</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:41">文献 41</a></strong>　Pat Helland · Immutability Changes Everything</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:42">文献 42</a></strong>　Martin Kleppmann · Making Sense of Stream Processing</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:43">文献 43</a></strong>　Kartik Paramasivam · Stream Processing Hard Problems – Part 1: Killing Lambda</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:44">文献 44</a></strong>　Stéphane Derosiaux · CQRS: What? Why? How?</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:45">文献 45</a></strong>　Baron Schwartz · Immutability, MVCC, and Garbage Collection</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:46">文献 46</a></strong>　Daniel Eloff, Slava Akhmechet, Jay Kreps, et al · Re: Turning the Database Inside-out with Apache Samza</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:47">文献 47</a></strong>　Datomic Documentation: Excision</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:48">文献 48</a></strong>　Fossil Documentation: Deleting Content from Fossil</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:49">文献 49</a></strong>　Jay Kreps · The irony of distributed systems is that data loss is really easy but deleting data is surprisingly hard.</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:50">文献 50</a></strong>　Brent Robinson · Crypto shredding: How it can solve modern data retention challenges</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:51">文献 51</a></strong>　Matthew D. Green and Ian Miers · Forward Secure Asynchronous Messaging from Puncturable Encryption</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:52">文献 52</a></strong>　David C. Luckham · What’s the Difference Between ESP and CEP?</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:53">文献 53</a></strong>　Arvind Arasu, Shivnath Babu, and Jennifer Widom · The CQL Continuous Query Language: Semantic Foundations and Query Execution</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:54">文献 54</a></strong>　Julian Hyde · Data in Flight: How Streaming SQL Technology Can Help Solve the Web 2.0 Data Crunch</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:55">文献 55</a></strong>　Philippe Flajolet, Éric Fusy, Olivier Gandouet, and Frédéric Meunier · HyperLogLog: The Analysis of a Near-Optimal Cardinality Estimation Algorithm</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:56">文献 56</a></strong>　Jay Kreps · Questioning the Lambda Architecture</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:57">文献 57</a></strong>　Ian Reppel · An Overview of Apache Streaming Technologies</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:58">文献 58</a></strong>　Jay Kreps · Why Local State is a Fundamental Primitive in Stream Processing</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:59">文献 59</a></strong>　RisingWave Labs · Deep Dive Into the RisingWave Stream Processing Engine - Part 2: Computational Model</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:60">文献 60</a></strong>　Frank McSherry, Derek G. Murray, Rebecca Isaacs, and Michael Isard · Differential dataflow</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 61–84</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:61">文献 61</a></strong>　Andy Hattemer · Incremental Computation in the Database</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:62">文献 62</a></strong>　Shay Banon · Percolator</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:63">文献 63</a></strong>　Alan Woodward and Martin Kleppmann · Real-Time Full-Text Search with Luwak and Samza</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:64">文献 64</a></strong>　Tyler Akidau · The World Beyond Batch: Streaming 102</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:65">文献 65</a></strong>　Stephan Ewen · Streaming Analytics with Apache Flink</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:66">文献 66</a></strong>　Tyler Akidau, Alex Balikov, Kaya Bekiroğlu, Slava Chernyak, Josh Haberman, Reuven Lax, Sam McVeety, Daniel Mills, Paul Nordstrom, and Sam Whittle · MillWheel: Fault-Tolerant Stream Processing at Internet Scale</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:67">文献 67</a></strong>　Alex Dean · Improving Snowplow’s Understanding of Time</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:68">文献 68</a></strong>　Azure Stream Analytics: Windowing functions</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:69">文献 69</a></strong>　Rajagopal Ananthanarayanan, Venkatesh Basker, Sumit Das, Ashish Gupta, Haifeng Jiang, Tianhao Qiu, Alexey Reznichenko, Deomid Ryabkov, Manpreet Singh, and Shivakumar Venkataraman · Photon: Fault-Tolerant and Scalable Joining of Continuous Data Streams</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:70">文献 70</a></strong>　Ben Kirwin · Doing the Impossible: Exactly-Once Messaging Patterns in Kafka</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:71">文献 71</a></strong>　Pat Helland · Data on the Outside Versus Data on the Inside</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:72">文献 72</a></strong>　Ralph Kimball and Margy Ross · The Data Warehouse Toolkit: The Definitive Guide to Dimensional Modeling</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:73">文献 73</a></strong>　Viktor Klang · I’m coining the phrase ’effectively-once’ for message processing with at-least-once + idempotent operations</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:74">文献 74</a></strong>　Matei Zaharia, Tathagata Das, Haoyuan Li, Scott Shenker, and Ion Stoica · Discretized Streams: An Efficient and Fault-Tolerant Model for Stream Processing on Large Clusters</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:75">文献 75</a></strong>　Kostas Tzoumas, Stephan Ewen, and Robert Metzger · High-Throughput, Low-Latency, and Exactly-Once Stream Processing with Apache Flink</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:76">文献 76</a></strong>　Paris Carbone, Gyula Fóra, Stephan Ewen, Seif Haridi, and Kostas Tzoumas · Lightweight Asynchronous Snapshots for Distributed Dataflows</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:77">文献 77</a></strong>　Ryan Betts and John Hugg · Fast Data: Smart and at Scale</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:78">文献 78</a></strong>　Neha Narkhede and Guozhang Wang · Exactly-Once Semantics Are Possible: Here’s How Kafka Does It</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:79">文献 79</a></strong>　Jason Gustafson, Flavio Junqueira, Apurva Mehta, Sriram Subramanian, and Guozhang Wang · KIP-98 – Exactly Once Delivery and Transactional Messaging</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:80">文献 80</a></strong>　Pat Helland · Idempotence Is Not a Medical Condition</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:81">文献 81</a></strong>　Jay Kreps · Re: Trying to Achieve Deterministic Behavior on Recovery/Rewind</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:82">文献 82</a></strong>　E. N. (Mootaz) Elnozahy, Lorenzo Alvisi, Yi-Min Wang, and David B. Johnson · A Survey of Rollback-Recovery Protocols in Message-Passing Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:83">文献 83</a></strong>　Adam Warski · Kafka Streams – How Does It Fit the Stream Processing Landscape?</li>
<li><strong><a href="https://ddia.vonng.com/ch12/#fn:84">文献 84</a></strong>　Stephan Ewen, Fabian Hueske, and Xiaowei Jiang · Batch as a Special Case of Streaming and Alibaba’s contribution of Blink</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

批处理可以读到文件末尾再给答案，持续到来的事件没有最后一行。消息系统先要决定哪些人各取一份、怎样标记处理进度，以及落后后能否重读。把数据库的变化也看成事件，就能解释如何持续维护搜索索引、统计结果和时间线。最后还要规定迟到事件算在哪一段时间，以及崩溃后怎样让输出与消费进度重新对上。

**同样在处理搜索事件，三个问题需要保留什么**

| 问题 | 要留的状态 | 什么时候能给出结果 |
| --- | --- | --- |
| 用户搜索后点了哪条链接 | 同一会话中两侧近期的事件 | 匹配到点击，或约定的等待窗口结束 |
| 这次访问属于哪类用户 | 按用户编号查到的画像及所需历史版本 | 明确要用哪一版画像之后 |
| 谁的时间线需要更新 | 当前关注关系与帖子集合 | 任意一侧变化时更新受影响部分 |

## 三、按原文顺序梳理的 373 个知识点 {#study-points}

### 导言 {#read-12-0}

[回看原文 · 导言](https://ddia.vonng.com/ch12/)
{.study-source}

1. *背景* **引题**　开场提醒复杂系统通常从有效的简单机制逐步演变。
2. *支撑* **批次边界**　作业可以先把某一天的数据当成固定输入。
3. *支撑* **持续来源**　现实中的访问和交易在切完当天文件后还会继续。
4. *支撑* **等待代价**　越晚开始下一轮批处理，新结果就越迟出现。
5. *核心* **处理变化**　持续运行的任务能在变化到来后较快更新结果。
6. *支撑* **同名辨别**　Unix、Java 和 TCP 也使用流这个词，所传的单位和处理约定不尽相同。
7. *支撑* **本章单位**　这里首先关注一条一条的事件记录。

### 传递事件流 {#read-12-1}

[回看原文 · 传递事件流](https://ddia.vonng.com/ch12/#sec_stream_transmit)
{.study-source}

8. *支撑* **单位转换**　批处理读一条记录，流系统也需要明确每个处理单位。
9. *支撑* **事件样例**　一个请求、一次用户动作或一条设备测量值都可成为事件。
10. *支撑* **时间信息**　事件通常带有表示发生时间的字段。
11. *支撑* **传输格式**　记录可用 JSON 等格式编码后发送。
12. *支撑* **角色关系**　同一程序可以消费一种主题，再为下一步生产另一种事件。
13. *支撑* **按主题分流**　生产者无需逐个指定所有后续处理程序。
14. *支撑* **文件办法**　可以向文件不断追加，读者定期检查末尾。
15. *支撑* **轮询代价**　间隔太长导致消息延后，太短又产生大量无效检查。
16. *核心* **通知动机**　能在新内容写入时通知读者，更适合低延迟处理。

### 消息传递系统 {#read-12-2}

[回看原文 · 消息传递系统](https://ddia.vonng.com/ch12/#sec_stream_messaging)
{.study-source}

17. *支撑* **单向传递**　最简单的路径是一个发送者直接面对一个接收者。
18. *支撑* **多方情况**　现实中一个主题可能同时有多个写入者和读者。
19. *核心* **速率问题**　生产者比消费者更快时要决定谁为差额负责。
20. *支撑* **方案一**　舍弃超过处理能力的消息。
21. *支撑* **方案二**　用队列缓冲，稍后再处理。
22. *支撑* **方案三**　施加背压让生产者减速。
23. *支撑* **缓冲边界**　内存会耗尽，转向磁盘又要付出读写成本。
24. *核心* **故障问题**　节点重启或消费者离线时消息能保留多久。
25. *支撑* **可靠代价**　写盘和复制会增加写入成本。
26. *支撑* **业务选择**　少量指标缺失和丢失一笔交易的后果不同。

### 直接从生产者传递给消费者 {#read-12-3}

[回看原文 · 直接从生产者传递给消费者](https://ddia.vonng.com/ch12/#id296)
{.study-source}

27. *支撑* **数据报路线**　可把事件直接发往某个监听地址。
28. *背景* **库的例子**　ZeroMQ 等可以为直接连接提供更高层的接口。
29. *支撑* **监控例子**　StatsD 接收来自应用的指标，允许的损失取决于指标用途。
30. *支撑* **HTTP路线**　以回调地址接收事件是 Webhook 常见做法。
31. *支撑* **好处**　中间环节少，目标在线时可以很快传过去。
32. *核心* **双方耦合**　接收方离线时需要发送者自己决定如何重试或保留。
33. *支撑* **发送方故障**　尚未可靠保存的待发事件可能随进程消失。

### 消息代理 {#read-12-4}

[回看原文 · 消息代理](https://ddia.vonng.com/ch12/#id433)
{.study-source}

34. *支撑* **中间角色**　生产者把记录交给代理，消费者以后从代理取得它。
35. *支撑* **集中责任**　由代理处理大量连接、缓存和部分重试逻辑。
36. *支撑* **时间解耦**　两端不必一直同时在线。
37. *核心* **确认区分**　代理收下消息与业务消费者完成修改是不同的两个时刻。
38. *支撑* **排队延迟**　发送成功后，消息还可能在队列中等很久。

### 消息代理与数据库的对比 {#read-12-5}

[回看原文 · 消息代理与数据库的对比](https://ddia.vonng.com/ch12/#id297)
{.study-source}

39. *支撑* **相似之处**　数据库和代理都可能持久保存内容并支持事务。
40. *支撑* **生命周期**　数据库通常一直保留记录，传统队列往往在成功消费后删掉消息。
41. *支撑* **工作假设**　传统代理常按尚未处理的队列较短来设计。
42. *支撑* **积压恶化**　队列长到需要更频繁访问磁盘，处理速度可能进一步下降。
43. *支撑* **查询差异**　数据库支持查找和筛选，消息接口通常围绕投递与订阅。
44. *支撑* **主动方向**　数据库经常由调用者按需查询，代理可以在新消息到来时通知。
45. *背景* **产品范围**　RabbitMQ、ActiveMQ、IBM MQ、Azure Service Bus 等提供不同的消息能力。

### 多个消费者 {#read-12-6}

[回看原文 · 多个消费者](https://ddia.vonng.com/ch12/#id298)
{.study-source}

46. *核心* **[图 12-1](https://ddia.vonng.com/ch12/#fig_stream_multi_consumer) · 看接收者**　若三个消费者是在做同一项工作，每条消息通常只需要其中一个处理。
47. *支撑* **组内分工**　增加成员可以把多条昂贵任务分开。
48. *支撑* **另一需求**　若不同服务分别要用这条事实，每种用途都需要一份。
49. *支撑* **扇出结果**　统计与其他用途可以各自收到同样的记录。
50. *支撑* **组合**　两个消费者组各拿一份，每组内部再把工作分掉。
51. *背景* **实现联系**　Kafka 使用消费者组表达这种组合。

### 确认应答与重新传递 {#read-12-7}

[回看原文 · 确认应答与重新传递](https://ddia.vonng.com/ch12/#sec_stream_reordering)
{.study-source}

52. *支撑* **故障窗口**　消费者刚取得消息就可能崩溃。
53. *支撑* **确认时机**　代理等待消费者处理成功的明确答复。
54. *支撑* **未确认后果**　在确认前断开时，代理可以重新交给其他消费者。
55. *支撑* **重复情形**　数据库工作已经完成，消费者却没来得及确认。
56. *核心* **[图 12-2](https://ddia.vonng.com/ch12/#fig_stream_redelivery) · 交错**　消费者二处理 m3 时失败，消费者一正在处理 m4。
57. *支撑* **重投路线**　m3 稍后被分给消费者一。
58. *支撑* **最终观察**　消费者一处理的次序可以是 m4、m3、m5。
59. *支撑* **顺序影响**　即使初次按序发送，完成时看到的次序仍可能变化。
60. *支撑* **独立任务**　若各消息互不依赖，这种乱序可能无害。
61. *支撑* **反复失败**　格式错误等固定问题并不会因为重试次数多而消失。
62. *支撑* **隔离路线**　把该消息移到死信队列后，原队列继续前进。
63. *核心* **后续责任**　监控死信并检查处理失败的原因，不能把隔离等同于处理完成。

### 基于日志的消息代理 {#read-12-8}

[回看原文 · 基于日志的消息代理](https://ddia.vonng.com/ch12/#sec_stream_log)
{.study-source}

64. *支撑* **传统限制**　成功处理即删除时，以后新增的读者看不到之前的消息。
65. *支撑* **文件启发**　文件被一个程序读过后仍可由另一个程序从头再读。
66. *支撑* **批处理联系**　反复试验同一份输入是第 11 章的重要优点。
67. *核心* **组合目标**　保留持久历史，同时让读者及时得到新到达的内容。

### 使用日志进行消息存储 {#read-12-9}

[回看原文 · 使用日志进行消息存储](https://ddia.vonng.com/ch12/#id300)
{.study-source}

68. *支撑* **写入路线**　生产者把新记录追加到日志末端。
69. *支撑* **读取路线**　读者从某个位置向后顺序读取。
70. *支撑* **到达末尾**　消费者可以继续观察后面新增的记录。
71. *支撑* **扩展瓶颈**　一块磁盘处理不过来时，可以将日志分成多个分区。
72. *支撑* **主题结构**　一个主题由承载同类事件的一组分区组成。
73. *核心* **[图 12-3](https://ddia.vonng.com/ch12/#fig_stream_kafka_partitions) · 分开读图**　每个分区各有自己的尾部和偏移量序列。
74. *支撑* **顺序范围**　一个分区内部偏移量随追加前进。
75. *支撑* **跨区限制**　不同分区中的相同偏移量不指向同一条消息。
76. *支撑* **并行收益**　不同机器可以同时负责不同分区。
77. *背景* **系统比较**　Kafka 和 Kinesis 暴露这种读取模型，有的产品内部相近而外部提供其他 API。
78. *支撑* **磁盘与吞吐**　顺序写和分片并行能让落盘与高吞吐共存。

### 日志与传统消息传递的比较 {#read-12-10}

[回看原文 · 日志与传统消息传递的比较](https://ddia.vonng.com/ch12/#sec_stream_logs_vs_messaging)
{.study-source}

79. *支撑* **扇出实现**　不同组可以各自完整读取同一份日志。
80. *支撑* **组内分工**　经典日志消费模型把不同分区分给不同成员。
81. *核心* **并行上限**　一个分区同一时刻由组内一个消费者负责，成员多于分区时会有空闲。
82. *支撑* **顺序好处**　同一消费者沿一个分区依次读，容易维持顺序。
83. *支撑* **慢消息问题**　一条很慢的任务会压住该分区后面的记录。
84. *支撑* **选型一**　每条工作昂贵而顺序不重要时，逐条分配较灵活。
85. *支撑* **选型二**　大量轻量工作且要求稳定顺序时，分区日志有优势。
86. *支撑* **实现演进**　书中指出两类产品的能力边界也在变化。
87. *支撑* **选键技巧**　让同一用户的相关事件按用户 ID 分到同一分区。

### 消费者偏移量 {#read-12-11}

[回看原文 · 消费者偏移量](https://ddia.vonng.com/ch12/#sec_stream_log_offsets)
{.study-source}

88. *支撑* **顺序前提**　连续处理后，进度之前的部分都应已完成。
89. *支撑* **簿记优势**　可以定期保存一个位置，省去逐条保留确认状态。
90. *支撑* **吞吐收益**　易于把多项工作组成批次或流水处理。
91. *支撑* **复制类比**　与追随者记录复制日志位置相似。
92. *核心* **故障恢复**　新消费者从最近已保存的位置接手。
93. *支撑* **重复范围**　最近一段已经执行却尚未记录进度的内容可能再来一次。

### 磁盘空间使用 {#read-12-12}

[回看原文 · 磁盘空间使用](https://ddia.vonng.com/ch12/#sec_stream_disk_usage)
{.study-source}

94. *支撑* **空间上限**　持续追加迟早需要释放本地磁盘。
95. *支撑* **回收粒度**　通常按段删除或归档旧记录。
96. *支撑* **概念类比**　可把历史想成容量很大的滚动缓冲区。
97. *支撑* **算例条件**　一块容量 20 TB 的磁盘以每秒 250 MB 持续写入。
98. *核心* **计算**　约 2,000 万 MB 除以每秒 250 MB，得到约 80,000 秒。
99. *支撑* **换算**　再除以 3,600，得到约 22 小时。
100. *支撑* **并行比较**　同时增加等量磁盘和满速输入时，容量与总带宽同比提升。
101. *支撑* **现实条件**　平均速率低于满速时，同样容量可以保留更久。
102. *支撑* **扩展办法**　Kafka、Redpanda 等系统可借远端对象存储扩展日志历史。

### 当消费者跟不上生产者时 {#read-12-13}

[回看原文 · 当消费者跟不上生产者时](https://ddia.vonng.com/ch12/#id459)
{.study-source}

103. *支撑* **容量选择**　日志让生产者在某个读者暂时落后时仍可追加。
104. *核心* **越界风险**　若所需位置已经被删除，该读者无法靠本地日志补回这一段。
105. *支撑* **监控目标**　及时发现读取进度离保留边界还有多少余量。
106. *支撑* **恢复窗口**　预留的历史足够长，就能在丢失前修复并追赶。
107. *支撑* **独立性**　一个消费者暂停通常不改变其他消费组的偏移量。

### 重播旧消息 {#read-12-14}

[回看原文 · 重播旧消息](https://ddia.vonng.com/ch12/#sec_stream_replay)
{.study-source}

108. *支撑* **日志不随读删除**　让消费动作在输入层面可重复。
109. *支撑* **调试用途**　修复程序后可以重看出问题的一段事件。
110. *支撑* **新增用途**　新消费者可从较早进度建立新的衍生数据。
111. *核心* **结果边界**　重置偏移量只改变接下来读取什么，不会自动撤销以前写到外部的内容。

### 数据库与流 {#read-12-15}

[回看原文 · 数据库与流](https://ddia.vonng.com/ch12/#sec_stream_databases)
{.study-source}

112. *支撑* **双向联系**　事件流可以作为长期记录，数据库内部也已经有变更流。
113. *支撑* **复制例子**　追随者通过领导者日志恢复当前数据。
114. *支撑* **状态机例子**　各副本根据同样的有序变化产生相同状态。
115. *支撑* **本节问题**　如何让不同类型的存储也能沿一条明确顺序跟进变化。

### 保持系统同步 {#read-12-16}

[回看原文 · 保持系统同步](https://ddia.vonng.com/ch12/#sec_stream_sync)
{.study-source}

116. *支撑* **多份用途**　主数据库接收事务，搜索索引、缓存、分析仓库各自服务不同读取。
117. *支撑* **批量同步**　定期抽取可以刷新各份数据，但变化与可见之间有延迟。
118. *支撑* **直接双写**　应用先改数据库，然后更新索引或让缓存失效。
119. *核心* **[图 12-4](https://ddia.vonng.com/ch12/#fig_stream_write_order) · 两个客户端**　两个请求都想更新 X，并且都严格先数据库、后索引。
120. *支撑* **数据库顺序**　先写 A 后写 B，最终 X 是 B。
121. *支撑* **索引顺序**　另一条路径先写 B 后写 A，最终 X 是 A。
122. *核心* **全成功也出错**　所有调用即使成功，两个系统仍可永久停在不同结果。
123. *支撑* **另一类故障**　数据库成功后索引调用失败，也会造成不一致。
124. *支撑* **原子性需求**　让两边共同提交要处理跨系统原子提交问题。
125. *支撑* **次序需求**　即使解决成败问题，还要处理并发时两边接受修改的顺序。
126. *支撑* **改换来源**　让一处负责接收修改，其他地方跟随它决定的顺序。

### 变更数据捕获 {#read-12-17}

[回看原文 · 变更数据捕获](https://ddia.vonng.com/ch12/#sec_stream_cdc)
{.study-source}

127. *支撑* **内部边界**　复制日志过去常是存储引擎的内部实现。
128. *支撑* **开放变化**　下游希望连续取得已写入数据库的变更，不必重新扫全表。
129. *核心* **[图 12-5](https://ddia.vonng.com/ch12/#fig_stream_change_capture) · 单一来源**　应用写入数据库，CDC 按数据库的写入顺序向外传递。
130. *支撑* **消费一步**　下游读出变化，对搜索条目做对应更新。
131. *支撑* **顺序优势**　同一条记录的后续值不会再由两条无关路径擅自反序。
132. *支撑* **解耦**　获得新用途时可另加消费者，不必再修改所有业务写入路径。

### 变更数据捕获的实现 {#read-12-18}

[回看原文 · 变更数据捕获的实现](https://ddia.vonng.com/ch12/#id307)
{.study-source}

133. *支撑* **主次关系**　原数据库是写入来源，下游像不同类型的追随者。
134. *支撑* **日志复用**　行级逻辑日志比物理存储修改更便于外部使用。
135. *支撑* **工程问题**　需要表示更新前后内容、主键和模式变化。
136. *背景* **支持范围**　Debezium 提供 MySQL、PostgreSQL、Oracle、SQL Server、Db2 等来源的连接器。
137. *背景* **其他工具**　Maxwell、GoldenGate 也出现在本节的实现讨论中。
138. *核心* **延迟预期**　变更进入消息系统并由下游采用通常是异步的。

### 初始快照 {#read-12-19}

[回看原文 · 初始快照](https://ddia.vonng.com/ch12/#sec_stream_cdc_snapshot)
{.study-source}

139. *支撑* **完整重放**　如果历史从未截断，可以从空库逐步应用全部变化。
140. *支撑* **现实成本**　长期保留与重新执行所有修改会占用空间和时间。
141. *支撑* **新索引需求**　只收今天的新写入会漏掉很久没有变动的旧记录。
142. *核心* **两步方案**　先取得基线，再从与其对应的日志位置继续跟随。
143. *支撑* **边界风险**　扫描期间数据库还在变，要让快照与增量覆盖之间没有缺口。
144. *背景* **现成能力**　Debezium、DBLog 等提供相关快照处理能力。

### 日志压实 {#read-12-20}

[回看原文 · 日志压实](https://ddia.vonng.com/ch12/#sec_stream_log_compaction)
{.study-source}

145. *核心* **[图 12-6](https://ddia.vonng.com/ch12/#fig_stream_compaction) · 猫咪视频**　mew、purr、scratch 和 yawn 是不同的视频键，值代表播放总次数。
146. *支撑* **筛选规则**　对同一个键只需保留能说明其最新状态的记录。
147. *支撑* **未变动键**　很早写入却从未被覆盖的值仍然重要。
148. *支撑* **删除处理**　特殊空值通知旧的键值应被删除。
149. *支撑* **空间影响**　压实后主要由当前仍需保留的键和值决定所需容量。
150. *支撑* **恢复路径**　从最早保留位置依次读到头，可还原当前键值状态。
151. *核心* **适用条件**　若消息只表示加一次，丢掉此前增量会改变总数。
152. *支撑* **历史区别**　压实能够保留当前状态所需信息，却不保证能查询每次历史变化。
153. *背景* **实现**　Kafka 支持按键压实日志。

### 变更流的 API 支持 {#read-12-21}

[回看原文 · 变更流的 API 支持](https://ddia.vonng.com/ch12/#sec_stream_change_api)
{.study-source}

154. *支撑* **实现差异**　有些系统已有可消费的变更流接口，有些需要连接器解读日志。
155. *支撑* **托管方案**　云服务可以代为处理读取数据源和持续投递。
156. *背景* **数据库实例**　书中联系 MySQL、PostgreSQL 和 Cassandra 讨论 CDC 支持。
157. *支撑* **集成方式**　连接器可以把不同接口产生的变化交给同一消息系统。

### 变更数据捕获与事件溯源 {#read-12-22}

[回看原文 · 变更数据捕获与事件溯源](https://ddia.vonng.com/ch12/#sec_stream_event_sourcing)
{.study-source}

158. *核心* **CDC起点**　应用直接更新数据库，变更流反映数据库记录的改动。
159. *支撑* **事件溯源起点**　先记录应用层发生的事情，之后再投影成便于查询的状态。
160. *支撑* **抽象层次**　行已经变化与用户为什么做这件事并不总能互相推回。
161. *支撑* **外部耦合**　直接公开内部表结构可能让每次模式调整都波及消费者。
162. *支撑* **接口思路**　给外部事件设计单独的字段与兼容约定。
163. *核心* **发件箱做法**　在同一数据库里专门保存要对外发布的记录。
164. *支撑* **原子边界**　业务表和发件箱在一个本地事务中一起提交。
165. *支撑* **传播路径**　使用 CDC 读取发件箱再向外提供事件。
166. *支撑* **区别**　前面举例的双写跨了两个独立系统，发件箱把需要共同生效的两笔写留在一处。
167. *支撑* **仍有成本**　应用需要生成正确的外部事件并维护它的模式。
168. *支撑* **历史含义**　业务事件通常需要保留，不能简单把同一对象的旧事件全删掉。
169. *支撑* **重建成本**　历史很长时可以利用快照减少重放量。

### 状态、流和不变性 {#read-12-23}

[回看原文 · 状态、流和不变性](https://ddia.vonng.com/ch12/#sec_stream_immutability)
{.study-source}

170. *支撑* **[图 12-7](https://ddia.vonng.com/ch12/#fig_stream_integral) · 从左往右**　依次应用变化，可以从某一初态算出后来各时点的状态。
171. *支撑* **反向看**　记录状态怎样改变，就得到一条变更流。
172. *支撑* **积分类比**　把历史变化积累起来能得到当前状态。
173. *支撑* **微分类比**　观察状态的变化可理解流与表之间的联系。
174. *核心* **局限**　当前值本身通常不足以唯一还原每一步历史。
175. *支撑* **压实联系**　压实历史能慢慢接近只保存当前状态的一张表。

### 不可变事件的优点 {#read-12-24}

[回看原文 · 不可变事件的优点](https://ddia.vonng.com/ch12/#sec_stream_immutability_pros)
{.study-source}

176. *支撑* **账本方式**　修改历史记录会抹去当初发生的事情。
177. *支撑* **出错处理**　可以再追加一项相反或修正的操作。
178. *核心* **审计收益**　既留有原错，也保留后来谁怎样纠正的线索。
179. *支撑* **恢复收益**　发现衍生逻辑错误时，可从保留的事实重新计算。
180. *支撑* **分析价值**　原事件往往保留了最终状态中已经丢失的信息。

### 从同一事件日志中派生多个视图 {#read-12-25}

[回看原文 · 从同一事件日志中派生多个视图](https://ddia.vonng.com/ch12/#sec_stream_deriving_views)
{.study-source}

181. *支撑* **一对多来源**　相同事件可以分别送往搜索、分析和其他目标。
182. *支撑* **独立选择**　每个消费者可以按自己的查询需求组织内容。
183. *背景* **实例**　Druid 等系统能直接消费 Kafka 中的数据。
184. *支撑* **变更便利**　需要新的查询方式时可以从旧事件建立新视图。
185. *核心* **读写分离**　写入时保存事实，读取时利用专门结构。
186. *支撑* **对比传统表**　大量查询共享一套存储布局时，某些访问模式难以同时优化。
187. *支撑* **时间线联系**　第 2 章预先计算的首页时间线也可视为专用读模型。

### 并发控制 {#read-12-26}

[回看原文 · 并发控制](https://ddia.vonng.com/ch12/#sec_stream_concurrency)
{.study-source}

188. *支撑* **延迟问题**　事件已写入，消费者却还未把查询状态更新完。
189. *支撑* **决策风险**　根据滞后的视图检查约束，可能再次接受不该通过的动作。
190. *支撑* **串行办法**　让同一份状态的检查和事件生成在同一顺序内完成。
191. *支撑* **分区办法**　把需要共同判断的相关事件聚在同一分区。
192. *核心* **局部限制**　若规则涉及多处分区，单分区排序无法直接解决。
193. *支撑* **另一类系统**　Git、Mercurial、Fossil 等也展示了保留多条历史再合并的思路。

### 不变性的局限 {#read-12-27}

[回看原文 · 不变性的局限](https://ddia.vonng.com/ch12/#sec_stream_immutability_limitations)
{.study-source}

194. *支撑* **空间限制**　旧值更新频繁而当前有效状态很小时，保留全部历史代价很高。
195. *支撑* **合规压力**　GDPR 等要求使某些个人数据不能无限期留存。
196. *支撑* **逻辑标记**　添加删除事件只会改变之后看到的状态，原始旧记录仍可能存在。
197. *支撑* **特殊支持**　Datomic、Fossil 等提供移除历史内容的特定能力。
198. *支撑* **物理介质**　SSD 等设备上的覆盖和回收方式使彻底删除更难确认。
199. *支撑* **派生范围**　搜索、副本、备份与其他下游也可能已经各留一份。
200. *核心* **设计边界**　建立长期事件存储前应明确哪些内容需要删除以及相关副本在哪里。

### 流处理 {#read-12-28}

[回看原文 · 流处理](https://ddia.vonng.com/ch12/#sec_stream_processing)
{.study-source}

201. *支撑* **简单消费**　可以把事件写到数据库、缓存或搜索索引。
202. *支撑* **外部动作**　也可在特定条件下触发通知等动作。
203. *核心* **流的变换**　处理器还可以消费一条或几条流，再产生新的流。
204. *支撑* **组成方式**　令下游算子消费上游算子的输出，形成管道。
205. *支撑* **批流联系**　对每条输入做映射或过滤都比较直接。
206. *支撑* **困难操作**　连接和分组往往需要等待其他记录，而输入永远不会结束。

### 流处理的应用 {#read-12-29}

[回看原文 · 流处理的应用](https://ddia.vonng.com/ch12/#sec_stream_uses)
{.study-source}

207. *支撑* **交易监测**　异常付款常需要在结果扩散前被发现。
208. *支撑* **市场反应**　交易系统根据连续变化的市场消息作决定。
209. *支撑* **制造监测**　生产设备的连续读数可以暴露需要立即处理的异常。
210. *背景* **其他应用**　情报分析等场景也会从持续事件中寻找值得关注的组合。
211. *支撑* **共同需求**　数据还在生成时，使用者已经需要部分结果。

### 复合事件处理 {#read-12-30}

[回看原文 · 复合事件处理](https://ddia.vonng.com/ch12/#id317)
{.study-source}

212. *背景* **研究脉络**　本节追溯到上世纪九十年代的相关研究。
213. *支撑* **普通查询**　先保存数据，后给出问题并搜索。
214. *核心* **方向颠倒**　CEP 先登记想捕捉的模式，再等待相应数据。
215. *支撑* **高层结果**　匹配成功后可以发出新的复合事件。
216. *支撑* **历史需要**　为识别先后相连的模式，可能要保留先前事件。
217. *支撑* **表达方式**　可以用类 SQL 的语言描述事件间约束。
218. *背景* **工具**　Esper、Apama、StreamBase 等服务于这种处理，Flink 等也提供相关能力。

### 流分析 {#read-12-31}

[回看原文 · 流分析](https://ddia.vonng.com/ch12/#id318)
{.study-source}

219. *支撑* **CEP对照**　复合事件关心是否出现某种模式，分析常关心许多事件共同的统计性质。
220. *支撑* **频率问题**　一种事件每秒发生多少次。
221. *支撑* **分布问题**　一段时间的响应时间分布是什么样。
222. *支撑* **对比问题**　当前统计与平时相比是否异常。
223. *核心* **五分钟例子**　汇总前五分钟请求数，再换算平均每秒请求数。
224. *支撑* **同窗分位**　该段时间第 99 百分位响应时间描述另一种性质。
225. *支撑* **选择窗口**　多秒聚合能平滑一秒内的小波动，也要保留对新变化的反应能力。
226. *支撑* **资源取舍**　大量不同访客的精确去重需要保留很多信息，可考虑近似办法。
227. *背景* **实现**　Spark Streaming、Flink、Samza、Beam、Kafka Streams 等支持流式计算。

### 维护物化视图 {#read-12-32}

[回看原文 · 维护物化视图](https://ddia.vonng.com/ch12/#sec_stream_mat_view)
{.study-source}

228. *支撑* **状态视角**　从事件日志导出的当前数据本身就可以视为物化视图。
229. *支撑* **时间范围**　很早的有效事实仍可能决定今天的结果。
230. *支撑* **与窗口差异**　只保存最近五分钟通常不足以得到一张完整表。
231. *背景* **下游例子**　Kafka Streams 等可从输入持续更新视图。
232. *支撑* **传统刷新**　PostgreSQL 等支持按请求刷新物化视图。
233. *支撑* **重复工作**　来源只变一小处，全量重算却会处理大量未变数据。
234. *支撑* **新鲜度问题**　两次刷新之间用户一直看到旧结果。
235. *核心* **增量办法**　维护输入修改对结果的影响，避免每次都重新计算。
236. *背景* **产品线索**　Materialize、RisingWave、ClickHouse、Feldera 等以不同方式支持持续计算或增量视图。

### 在流上搜索 {#read-12-33}

[回看原文 · 在流上搜索](https://ddia.vonng.com/ch12/#id320)
{.study-source}

237. *支撑* **方向**　普通检索用新查询找旧文档。
238. *核心* **反向思路**　在持续搜索中保留很多既有查询，每篇新文档到达时找适用的条件。
239. *支撑* **触发结果**　匹配后可以通知相应订阅者。
240. *支撑* **实现需要**　查询数量很大时要考虑如何加快新文档与查询的匹配。
241. *背景* **实践**　Elasticsearch 有相应的反向匹配能力。

### 事件驱动架构与 RPC {#read-12-34}

[回看原文 · 事件驱动架构与 RPC](https://ddia.vonng.com/ch12/#sec_stream_actors_drpc)
{.study-source}

242. *支撑* **共同点**　消息可用于组件协作，也可用于生成新的衍生数据。
243. *支撑* **主要用途**　Actor 更关心并发组件如何合作，流处理更关心数据如何变化。
244. *支撑* **通信寿命**　Actor 常用短暂的一对一消息，持久日志可反复供多个订阅者使用。
245. *核心* **拓扑差异**　Actor 可以循环对话，数据流常形成输入和输出明确的无环图。
246. *支撑* **重叠之处**　某些框架也能把流计算放进请求返回路径。
247. *支撑* **判断方法**　看数据要不要保留、重放和供多方消费。

### 时间推理 {#read-12-35}

[回看原文 · 时间推理](https://ddia.vonng.com/ch12/#sec_stream_time)
{.study-source}

248. *支撑* **批作业习惯**　处理昨天的数据时，记录属于昨天这一点与今天何时运行作业无关。
249. *支撑* **连续运行误区**　流程序通常紧跟输入，容易把系统现在的时间直接当成事件时间。
250. *核心* **时间问题**　按分钟汇总时要先确定哪一只钟决定记录属于哪一分钟。

### 事件时间与处理时间 {#read-12-36}

[回看原文 · 事件时间与处理时间](https://ddia.vonng.com/ch12/#id322)
{.study-source}

251. *支撑* **延迟来源**　网络、缓冲、程序重启或等待队列都可能改变到达顺序。
252. *支撑* **来源分散**　不同设备走不同路径，较早发生的事件未必先到。
253. *背景* **影片类比**　原文用系列电影上映年份和故事次序说明两条独立的时间轴。
254. *支撑* **类比对应**　集数类似事件时序，观看顺序类似实际处理次序。
255. *核心* **[图 12-8](https://ddia.vonng.com/ch12/#fig_stream_processing_time) · 处理变慢**　处理器某段时间吞吐下降，按处理时间统计会显示事件数下降。
256. *支撑* **恢复之后**　快速消化积压时又会出现人为尖峰。
257. *支撑* **问题所在**　输入本身可能一直稳定，波动来自程序执行。
258. *支撑* **选择依据**　若衡量用户当时做了什么，应主要看事件发生时间。
259. *支撑* **再处理**　同一份历史重播时，处理时间已经改变，事件时间仍能保留原来的业务归属。

### 处理滞留事件 {#read-12-37}

[回看原文 · 处理滞留事件](https://ddia.vonng.com/ch12/#id323)
{.study-source}

260. *支撑* **分钟案例**　正在统计本小时第 37 分钟的请求量。
261. *支撑* **后续到达**　大部分新事件已属于第 38、39 分钟。
262. *核心* **未定事实**　其他机器可能仍缓冲着第 37 分钟的记录。
263. *支撑* **等待策略**　一段时间收不到旧窗口数据后可以按规则关闭。
264. *支撑* **取舍一**　忽略过晚事件，简化下游处理但留下统计误差。
265. *支撑* **监测需要**　可以记录被忽略的规模，判断误差是否可接受。
266. *支撑* **取舍二**　收到迟到内容后更新窗口结果。
267. *核心* **下游要求**　新值可能需要替换或撤回旧输出，不能当成一份额外的完整统计继续相加。
268. *支撑* **进度线索**　若来源有明确的顺序与进度通知，可以据此更有把握地决定关闭时间。

### 你用的是谁的时钟？ {#read-12-38}

[回看原文 · 你用的是谁的时钟？](https://ddia.vonng.com/ch12/#id438)
{.study-source}

269. *支撑* **离线场景**　用户可能先在手机上操作，几小时甚至几天后才联网。
270. *支撑* **设备优点**　用户操作发生时设备就在现场。
271. *支撑* **设备缺点**　用户可能把时钟设错。
272. *支撑* **服务器优势**　服务器时钟通常更容易统一管理。
273. *支撑* **服务器不足**　上传时间可能离真实操作已很远。
274. *核心* **三个记录**　同时记录设备事件时刻、设备发送时刻和服务器接收时刻。
275. *支撑* **偏移估计**　用服务端接收读数减设备发送读数。
276. *支撑* **事件校正**　把估计的偏移加到设备记下的事件时刻。
277. *支撑* **前提一**　网络传输时间相对所需精度很小。
278. *支撑* **前提二**　从事件发生到发送之间，设备时钟偏移近似不变。

### 窗口的类型 {#read-12-39}

[回看原文 · 窗口的类型](https://ddia.vonng.com/ch12/#id324)
{.study-source}

279. *核心* **滚动例子**　10 时 03 分 00 秒到 03 分 59 秒的事件归在同一分钟。
280. *支撑* **下一窗口**　10 时 04 分整开始下一组。
281. *支撑* **实现**　分钟级别可向下取整到整分钟作为分组键。
282. *核心* **跳跃例子**　统计最近五分钟，每过一分钟输出一份。
283. *支撑* **第一组**　从 10 时 03 分开始，到 10 时 08 分之前。
284. *支撑* **第二组**　从 10 时 04 分开始，到 10 时 09 分之前。
285. *支撑* **重叠区域**　两窗共享其中四分钟，部分记录参与多个结果。
286. *支撑* **复用**　可先算一分钟的统计，再把相邻五个结果合并。
287. *核心* **滑动例子**　10 时 03 分 39 秒和 10 时 08 分 12 秒相差 4 分 33 秒。
288. *支撑* **判定**　两者相差不足五分钟，可在相应的滑动窗口中一起考虑。
289. *支撑* **边界差异**　若窗口只在整分钟开启，前一窗 08 分整已结束，后一窗又错过 03 分 39 秒。
290. *支撑* **实现选择**　可以维护按时间排列的缓冲区，过期的事件移出。
291. *核心* **会话例子**　同一个用户连续 30 分钟没有活动，就可结束前一段会话。
292. *支撑* **长度差异**　一直有新活动时会话可能持续很久。
293. *支撑* **状态上限**　单纯窗口计数可以只留一个计数器。
294. *支撑* **状态压力**　要逐项淘汰或匹配记录时，窗口越长、吞吐越高，需要保存的事件越多。

### 流连接 {#read-12-40}

[回看原文 · 流连接](https://ddia.vonng.com/ch12/#sec_stream_joins)
{.study-source}

295. *支撑* **共同难题**　无法等输入完全到齐才开始做连接。
296. *支撑* **分类依据**　先辨认输入代表一串活动，还是一张表的持续变化。
297. *核心* **状态差别**　活动之间通常有时间边界，连接当前表却可能要记住很久以前的记录。

### 流流连接（窗口连接） {#read-12-41}

[回看原文 · 流流连接（窗口连接）](https://ddia.vonng.com/ch12/#id440)
{.study-source}

298. *支撑* **搜索输入**　记录一次搜索及相关标识。
299. *支撑* **点击输入**　记录用户随后选择哪个结果。
300. *支撑* **不确定间隔**　有人几秒后点开，也有人过了很久才回到标签页。
301. *支撑* **无点击**　用户也可能一直不点。
302. *核心* **不能只存点击**　只在点击事件里附上搜索词会漏掉全部未点击的搜索。
303. *支撑* **统计后果**　漏掉这些搜索就失去了计算点击率需要的分母。
304. *支撑* **时间约定**　本例选择只配对间隔不超过一小时的搜索与点击。
305. *支撑* **乱序考虑**　点击可能先于对应的搜索事件抵达。
306. *支撑* **两侧索引**　按会话 ID 保存两边在窗口内的事件。
307. *支撑* **到达步骤**　先登记新事件，再检查另一边有没有匹配记录。
308. *支撑* **成功匹配**　输出哪个搜索结果被选择。
309. *支撑* **到期动作**　搜索超出等待范围仍无点击，就发出没有匹配的结果。

### 流表连接（流扩充） {#read-12-42}

[回看原文 · 流表连接（流扩充）](https://ddia.vonng.com/ch12/#sec_stream_table_joins)
{.study-source}

310. *支撑* **与批连接相同**　按用户 ID 给活动记录加上档案属性。
311. *支撑* **差异**　活动持续产生，不能为每次新事件重跑整批连接。
312. *支撑* **直接查询**　每个事件都访问远端用户服务可能带来很高的请求负载。
313. *核心* **本地副本**　先把所需用户资料放到处理器本地，按 ID 查表。
314. *支撑* **初始化**　可以使用用户库快照。
315. *支撑* **持续维护**　再通过 CDC 把以后发生的资料更新送到本地。
316. *支撑* **处理动作**　活动到达时查相应用户，把属性放进输出。
317. *支撑* **时间范围**　即使某用户很久没改资料，下一次活动仍可能用到他的档案。

### 表表连接（维护物化视图） {#read-12-43}

[回看原文 · 表表连接（维护物化视图）](https://ddia.vonng.com/ch12/#id326)
{.study-source}

318. *支撑* **表一**　当前有哪些帖子以及作者是谁。
319. *支撑* **表二**　每个作者有哪些关注者。
320. *支撑* **目标**　每个人的主页应显示自己关注的那些作者的近期帖子。
321. *核心* **新增帖子**　把新帖子分发给当前所有关注者。
322. *支撑* **删除帖子**　从已经收录它的时间线中去掉。
323. *支撑* **删除账户**　相应帖子的派生记录也要清理。
324. *核心* **新增关注**　把被关注者最近已经发布的内容加入新关注者的时间线。
325. *支撑* **取消关注**　移除该作者以前已进入这一时间线的帖子。
326. *支撑* **两边状态**　处理器要能查到相关帖子，也要能查到当前关注关系。
327. *支撑* **乘积类比**　一侧变化时用另一侧的当前内容计算结果增量，两侧的贡献合起来维护连接。

### 连接的时间依赖性 {#read-12-44}

[回看原文 · 连接的时间依赖性](https://ddia.vonng.com/ch12/#sec_stream_join_time)
{.study-source}

328. *支撑* **时间问题**　用户修改资料的同时产生活动，应该用老资料还是新资料。
329. *支撑* **顺序限制**　同一分区有序无法替多股独立输入定义共同先后。
330. *支撑* **重演风险**　两次处理时消费交错不同，结果可能不一致。
331. *支撑* **税率案例**　重新算旧发票时不能直接套上现在的税率。
332. *核心* **明确版本**　每次税率变化都分配新标识，开票时保存适用的税率标识。
333. *支撑* **效果**　重放时按事实引用的版本连接，减少到达顺序对结果的影响。

### 容错 {#read-12-45}

[回看原文 · 容错](https://ddia.vonng.com/ch12/#sec_stream_fault_tolerance)
{.study-source}

334. *支撑* **批处理经验**　失败时丢弃该次任务的不完整输出，再重跑。
335. *支撑* **流的困难**　任务可能一直运行，既不能等待全流结束，也不能抹掉全部以往结果。
336. *支撑* **目标范围**　要在较小单位内处理重复、漏算和部分结果。
337. *核心* **语义焦点**　检查最终效果，执行次数本身可以超过一次。

### 微批处理与检查点 {#read-12-46}

[回看原文 · 微批处理与检查点](https://ddia.vonng.com/ch12/#id329)
{.study-source}

338. *支撑* **微批路线**　Spark Streaming 把输入切成许多小批。
339. *支撑* **恢复粒度**　失败时可重试对应批次。
340. *支撑* **窗口含义**　批边界天然形成按处理时间切分的固定窗口。
341. *支撑* **跨批状态**　业务需要更长事件窗口时，状态必须跨越多个小批保留。
342. *核心* **Flink路线**　让算子周期性持久化状态，由屏障界定快照。
343. *支撑* **恢复过程**　从最近完成的检查点开始，处理之后的未完成部分。
344. *支撑* **输出边界**　要丢弃或处理该点到崩溃间已经产生的未完成结果。
345. *支撑* **区别**　检查点周期并不直接规定业务窗口多长。

### 再谈原子提交 {#read-12-47}

[回看原文 · 再谈原子提交](https://ddia.vonng.com/ch12/#sec_stream_atomic_commit)
{.study-source}

346. *支撑* **三项工作**　处理一条消息可能推进输入进度、改本地状态、产生输出。
347. *支撑* **先记进度风险**　若输出前崩溃，恢复后可能跳过未完成内容。
348. *支撑* **先写输出风险**　若更新进度前崩溃，恢复后可能重复写出。
349. *核心* **共同边界**　只有当状态与输出安全生效时，才把输入视为已处理。
350. *支撑* **实现范围**　Dataflow、VoltDB、Kafka 等可在各自受控环境内实现相关承诺。
351. *支撑* **跨边界限制**　把消息写到外部服务之后，还要另查对方能否加入或支持重复处理。

### 幂等性 {#read-12-48}

[回看原文 · 幂等性](https://ddia.vonng.com/ch12/#sec_stream_idempotence)
{.study-source}

352. *支撑* **天然例子**　在没有其他插入的情况下，再删一次已经删除的键不会进一步改变状态。
353. *支撑* **反例**　同一条加一操作执行两次会多算一次。
354. *核心* **改造方法**　把最近应用的输入偏移量与结果保存在一起。
355. *支撑* **判断重复**　同一分区中已计入的消息再次到来时跳过。
356. *支撑* **顺序前提**　恢复后必须按预期次序重播相同记录。
357. *支撑* **确定性前提**　重做计算不应随时序而随意改变业务结果。
358. *支撑* **写入前提**　还要排除其他节点并发改写同一值。
359. *支撑* **故障切换**　被认为已经死亡的旧任务可能继续执行，此时需要栅栏保护。
360. *背景* **实践**　Storm Trident 等使用了相关思路。

### 失败后重建状态 {#read-12-49}

[回看原文 · 失败后重建状态](https://ddia.vonng.com/ch12/#sec_stream_state_fault_tolerance)
{.study-source}

361. *支撑* **所需内容**　窗口计数、均值、直方图以及连接中的表和索引都属于需要恢复的状态。
362. *支撑* **远程路线**　放到有复制的远端存储可以保留状态。
363. *支撑* **访问代价**　每条事件访问一次远端数据库可能拖慢计算。
364. *支撑* **本地路线**　把状态留在处理器附近，再以检查点或日志复制。
365. *支撑* **恢复接管**　新任务取得已保存的状态后继续消费。
366. *核心* **短窗选择**　窗口足够短时，重新读一遍对应事件可能更便宜。
367. *支撑* **查表选择**　CDC 维持的本地副本可以从压实后的变更日志重新得到。
368. *支撑* **时间成本**　需要重新读取的数据量决定恢复要等多久。

### 本章小结 {#read-12-50}

[回看原文 · 本章小结](https://ddia.vonng.com/ch12/#id332)
{.study-source}

369. *核心* **先看传递**　分清逐条确认还是按分区位置消费。
370. *支撑* **再看来源**　分清业务事件、数据库行变化和由它们构造的当前状态。
371. *支撑* **时间检查**　说清用哪一个时间、何时关闭、晚到后如何修正。
372. *支撑* **连接检查**　明确每一侧是活动还是长期状态，哪些历史仍可能参与计算。
373. *支撑* **恢复检查**　对照状态、输出与偏移量，找出崩溃后会少算或多算的位置。

## 四、逻辑关系 {#relations}

**事件、订阅与传递**

- 没有输入终点 `--因果-->` 不能靠读完再算 `--因果-->` 持续维护衍生结果
- 事件到达 `--递进-->` 发布到主题 `--递进-->` 感兴趣的消费者接收

**背压、直连与消息代理**

- 生产长期快于消费 `--因果-->` 选择丢弃、缓冲或限制上游
- 速率不匹配怎样处理 `--并列-->` 节点失效后怎样恢复
- 直接调用减少中转 `--对比-->` 需要发送方处理接收者暂时离线
- 生产者交给代理 `--递进-->` 代理保留 `--递进-->` 消费者执行 `--递进-->` 报告处理结果

**分工、确认与重投**

- 确认后删除的队列 `--对比-->` 面向持续查询的数据库
- 同一组内分摊任务 `--对比-->` 独立组间各收一份
- 业务完成后确认前崩溃 `--因果-->` 代理重新传递 `--因果-->` 消费者需要处理重复
- m3 处理中断 `--因果-->` m4 先完成 `--因果-->` 重新投递改变处理顺序

**日志、偏移量与重播**

- 保留事件历史 `--并列-->` 通知有新内容 `--因果-->` 支持实时消费与历史重播
- 主题拆成独立日志 `--因果-->` 多台机器并行处理 `--因果-->` 顺序限定在分区内
- 按消息分工较灵活 `--对比-->` 按分区分工便于保持顺序
- 处理多条 `--递进-->` 保存一次进度 `--递进-->` 故障后从记录点重读
- 可用空间除以持续写入速率 `--因果-->` 得到粗略保留时间
- 处理速度持续低于写入 `--因果-->` 积压增加 `--因果-->` 所需旧段可能被清理
- 保留旧消息 `--递进-->` 调回进度 `--递进-->` 以新逻辑重新处理

**双写、CDC 与快照**

- 已保存状态产生变更流 `--对比-->` 变更流重建状态
- 数据库按 A、B 接收 `--并列-->` 索引按 B、A 接收 `--因果-->` 所有调用都成功却留下不同结果
- 双写时一次失败 `--对比-->` 两边都成功却顺序反转
- 应用提交数据库 `--递进-->` 捕获变更 `--递进-->` 按来源顺序维护下游
- 数据库内部存储布局 `--对比-->` 连接器对外提供的记录变化
- 基线涵盖旧记录 `--并列-->` 增量覆盖后续更新 `--因果-->` 建立可持续维护的新副本

**压实、业务事件与读模型**

- 按时间删旧段可能丢掉冷键 `--对比-->` 按键压实保留尚有效的旧值
- 行级变化向外传播 `--对比-->` 业务事件先成为记录再导出状态
- 业务表与发件箱本地同提 `--递进-->` 连接器读取 `--递进-->` 下游处理
- 事件历史逐项累积 `--因果-->` 得到状态
- 原记录保留 `--并列-->` 追加更正 `--因果-->` 既能算正确状态又能追查过程
- 统一保存事件 `--递进-->` 分别生成多个读模型 `--递进-->` 独立支持不同查询

**并发、删除与流计算**

- 视图异步更新 `--因果-->` 当前查询可能落后 `--因果-->` 约束判断需核对权威状态
- 事件不可变便于审计 `--对比-->` 删除要求需要处理历史和所有派生副本
- 输入事件 `--递进-->` 算子更新状态 `--递进-->` 向后继算子发出新事件
- 信息价值随等待下降 `--因果-->` 处理必须跟上事件到达
- 预先登记模式 `--递进-->` 连续检查新事件 `--递进-->` 匹配后发出复合事件

**分析、视图与持续搜索**

- 识别少数特定组合 `--对比-->` 统计一段时间内整批事件的性质
- 全量刷新间隔长 `--因果-->` 视图在两次刷新间逐渐落后
- 只改受影响的结果 `--对比-->` 重新执行整条查询
- 新问题检索已有文档 `--对比-->` 新文档匹配已有问题

**时间、滞留与窗口**

- 先选时间含义 `--递进-->` 再按相应时间分配窗口
- 处理暂时停顿 `--因果-->` 待处理事件累积 `--因果-->` 恢复时按处理时间出现尖峰
- 大量第39分钟事件已到 `--对比-->` 不能由此证明第37分钟全部到齐
- 迟到后放弃并记录误差 `--对比-->` 接受迟到并修正已发布结果
- 记录发送与接收读数 `--递进-->` 估算两台钟的偏移 `--递进-->` 修正事件时刻
- 固定且不重叠的滚动窗 `--对比-->` 固定步长、可重叠的跳跃窗
- 按彼此距离分组 `--对比-->` 按空闲间隔划分会话

**三种流连接**

- 两股活动流 `--并列-->` 活动与状态 `--并列-->` 两份持续变化的状态
- 同时保留搜索与点击 `--因果-->` 能区分已点击和到期未点击 `--因果-->` 点击率分母完整
- 快照建立本地表 `--递进-->` 变更流保持更新 `--递进-->` 活动事件到来时按键扩充
- 帖子变化时找关注者 `--并列-->` 关注关系变化时找现有帖子
- 依赖处理时的当前状态 `--因果-->` 重播次序不同 `--因果-->` 同一事实可能连接到另一版本

**检查点、幂等与恢复**

- 运行没有终点 `--因果-->` 不能以整个作业作为回滚单位 `--因果-->` 需要更小的恢复边界
- 微批次决定一次重试范围 `--对比-->` 事件窗口决定哪些记录属于一次统计
- 消费进度 `--并列-->` 状态更新 `--并列-->` 输出发布 `--递进-->` 在同一恢复边界核对
- 重复加一会多算 `--对比-->` 同时保存值与处理位置可识别重复
- 保留可恢复的计算状态 `--对比-->` 从仍在的输入重新计算
- 谁保留事件 `--递进-->` 窗口按什么时间 `--递进-->` 状态保存多久 `--递进-->` 恢复后如何防止重复

## 五、易混淆点 {#mixups}

**事件、订阅与传递**

1. **把每天的日志拆成小时文件，就等同于事件流吗？**　每个文件仍有末尾，持续处理的是这些记录不断到来的过程。 [回看](#read-12-0)
2. **事件和字节流的边界在哪里？**　事件有具体记录含义与边界，单纯连续字节还要规定如何分出每条记录。 [回看](#read-12-1)

**背压、直连与消息代理**

3. **只要加一个更大的队列就能解决持续过载吗？**　它延长了可缓冲的时间，长期输入仍高于处理能力就会再次积压。 [回看](#read-12-2)
4. **用了 TCP 直连就能以后重播吗？**　传输连接不会替应用保存可供以后重新读取的长期历史。 [回看](#read-12-3)
5. **发布成功能马上告诉用户后台工作已做完吗？**　要看收到的是代理接收确认还是下游工作完成通知。 [回看](#read-12-4)

**分工、确认与重投**

6. **新增一个消费者会让每条消息多执行一次吗？**　先看它加入原组还是另建独立组，再看代理的投递约定。 [回看](#read-12-6)
7. **消息按顺序入队就能保证业务也按这个顺序完成吗？**　多个工作者和故障重投都能改变完成顺序。 [回看](#read-12-7)
8. **死信队列能保证坏数据最终被修好吗？**　它保留问题并放行后续工作，修正与重新处理仍要安排。 [回看](#read-12-7)

**日志、偏移量与重播**

9. **两个分区都有偏移量 100，能直接判断谁先发生吗？**　只能在同一分区内按偏移量比较追加先后。 [回看](#read-12-9)
10. **加一倍消费者就能把日志消费速度也加倍吗？**　达到分区并行度后，再增加组内成员未必分得到工作。 [回看](#read-12-10)
11. **为什么已经处理了还会重复？**　真正执行到的位置和最后一次可靠保存的位置可能不同。 [回看](#read-12-11)
12. **22 小时是 Kafka 的固定保留期吗？**　它来自给定容量和写入速率的算例，实际要看保留设置与有效空间。 [回看](#read-12-12)
13. **消费者停一天能否全部补上？**　先核实停下的位置是否仍在保留范围，还要有能力在恢复后追赶。 [回看](#read-12-13)
14. **把进度调到最早就能恢复从系统上线以来的历史吗？**　只能重读仍然存在的日志，已经清理的部分不在其中。 [回看](#read-12-14)

**双写、CDC 与快照**

15. **每位程序员都遵守先写库再写索引，为什么还会错？**　这只规定了单个请求内部的次序，没有规定两位客户端在两个系统中的相对顺序。 [回看](#read-12-16)
16. **CDC 能让搜索和写入同时完成吗？**　它提供跟随来源的路径，异步处理仍会产生进度差。 [回看](#read-12-17)
17. **新消费者只从此刻开始订阅行不行？**　如果要建立完整索引，还需要以前创建且以后可能永远不再修改的记录。 [回看](#read-12-19)

**压实、业务事件与读模型**

18. **同一个视频只留最后一条，为什么播放量不会少？**　图里的值是当时的累计数，若每条只记增加一次就不能这样处理。 [回看](#read-12-20)
19. **发件箱也是写两张表，怎么避免原来的双写问题？**　数据库能用同一笔事务覆盖这两张表，跨系统投递另由变更流负责。 [回看](#read-12-22)
20. **看见用户状态从 A 变成 B，就一定知道业务原因吗？**　不同操作可能改变相同字段，领域事件可以显式保存意图。 [回看](#read-12-22)
21. **既然状态和流能互相联系，从现在一行就能推回每次操作吗？**　不同历史可能到达相同结果，必须保留相应变化才有证据。 [回看](#read-12-23)
22. **多做一张视图就需要业务服务再加一次外部写入吗？**　可以从现有事件流新增独立消费者，前提是这条流保留了它所需的事实。 [回看](#read-12-25)

**并发、删除与流计算**

23. **所有事件都是追加，为什么还会并发出错？**　不同事件本身都可以合法追加，合起来却可能违背余额或唯一性等规则。 [回看](#read-12-26)
24. **查询已经看不见用户，还算保留个人数据吗？**　旧事件和下游副本可能仍能恢复它，当前视图没有显示只是其中一步。 [回看](#read-12-27)
25. **CEP 等于把所有事件保存好再做一次查询吗？**　它把查询先保存下来，数据陆续到来时不断检查是否满足。 [回看](#read-12-30)

**分析、视图与持续搜索**

26. **平均每秒请求量和 P99 响应时间能互相代替吗？**　前者测进入系统的流量，后者测较慢请求需要等待多久。 [回看](#read-12-31)
27. **一张当前余额表为什么不能只看最近五分钟？**　早先入账的金额仍然影响今天余额，除非已经把旧影响折入可靠的初态。 [回看](#read-12-32)
28. **系统用了消息队列就属于流处理吗？**　先看消息是短暂安排一次调用，还是作为持续输入维护后续计算。 [回看](#read-12-34)

**时间、滞留与窗口**

29. **处理器每秒突然处理十倍消息，是否说明用户流量涨了十倍？**　还要看这些消息的发生时间，程序可能只是在处理积压。 [回看](#read-12-36)
30. **能不能等到保证没有迟到消息才算？**　没有来源进度保证时，单靠静默无法证明所有消息已经到齐。 [回看](#read-12-37)
31. **如果用户在离线期间手动改了时间，这个估计还能直接用吗？**　发送时测到的偏移未必适用于当初操作时的读数。 [回看](#read-12-38)
32. **相差不到五分钟的两件事，一定会进入同一个五分钟跳跃窗吗？**　不一定，03 分 39 秒与 08 分 12 秒可以刚好跨过所有按整分钟启动的五分钟窗。 [回看](#read-12-39)
33. **会话窗口是固定三十分钟吗？**　三十分钟是示例中的空闲阈值，实际会话本身可以长得多。 [回看](#read-12-39)

**三种流连接**

34. **保存了每次点击关联的搜索词，为什么仍然算不准点击率？**　没有任何点击的搜索不会产生点击记录，无法知道这部分有多少。 [回看](#read-12-41)
35. **能像搜索事件那样一小时后把用户画像也删掉吗？**　画像代表可持续使用的状态，多久没有修改与它是否仍有效并不相同。 [回看](#read-12-42)
36. **只监听发帖事件能把时间线维护正确吗？**　新关注时要补以前的帖子，取消关注时要移除已有结果，两者都没有产生新帖子。 [回看](#read-12-43)
37. **为什么新税率表覆盖旧记录会影响历史账单？**　旧发票需要成交当时的税率，只有当前值就没有足够信息重建原结果。 [回看](#read-12-44)

**检查点、幂等与恢复**

38. **设置一分钟检查点就只能计算一分钟的指标吗？**　五分钟窗口可以跨越多个检查点，检查点还要保存该窗口未完成的状态。 [回看](#read-12-46)
39. **Kafka 内部的事务承诺会自动覆盖外部数据库吗？**　先确认外部写入是否真正参与同一个提交协议，否则需要独立处理重复。 [回看](#read-12-47)
40. **只在进程内记住上次处理的偏移量够吗？**　状态和进度必须一起经受崩溃，否则恢复后无法判断结果是否已经包含那条消息。 [回看](#read-12-48)
41. **每个计数器都要远程复制吗？**　短窗口若能快速重放历史，也可以直接从输入恢复。 [回看](#read-12-49)
42. **重放能力、正确结果和恰好一次能画等号吗？**　重放只说明输入可以再读，结果还要依靠确定的计算和能应对重复的输出机制。 [回看](#read-12-50)

## 六、一句话总结 {#takeaway}

流处理要把持续输入、事件时间、状态变化和恢复进度一起考虑。

## 【补充】项目练习 · 流处理与事件时间 {#practice}

一条点击发生在 10:01:58，网络中断后于 10:03:04 抵达。按处理时间统计会记在 10:03，按事件时间则记在 10:01。两种口径回答不同的问题。

### 时间窗口与水位线

使用左闭右开的分钟窗口时，10:02:00 属于下一分钟。水位线表示处理系统对事件时间进度的估计。它帮助判断何时可以输出窗口结果，并不能保证更早的事件永远不会再来。

### 允许修正结果

先发布暂定计数，允许一定时间内的迟到数据修正。超出范围的事件写入补算队列。

例如初值 80，迟到 3 条，输出带版本号的新总数 83。下游采用按键覆盖且只接受更新版本的方式，避免把 80 和 83 相加。

### 再想一步

流作业支持重放时，要确认外部存储如何处理重复结果。选择覆盖总数或增量累加，会直接影响恢复方案。

---

**关联阅读**　[消息队列与异步处理](/design-notes/cases/ch1/#message-queue)　·　[DDIA 中文版阅读入口](https://ddia.vonng.com/part-i/)
