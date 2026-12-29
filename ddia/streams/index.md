# 第 12 章 · 流处理

> 两次点击只隔一秒，却相差几分钟才到服务器，怎样把它们算进同一个窗口？
---

[阅读第 12 章全文 ↗](https://ddia.vonng.com/ch12/)　[原文 Markdown](https://ddia.vonng.com/ch12/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)　[项目练习](#practice)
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


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>事件</strong>　对一次已发生的事情的记录，例如一次点击。</li>
<li><strong>消息代理</strong>　接收生产者的消息，再将它们交给消费者的中间服务。</li>
<li><strong>偏移量</strong>　一条记录在某个日志分片中的位置标记。</li>
<li><strong>变更数据捕获（CDC）</strong>　把数据库中已提交的变化提取出来，传给其他系统。</li>
<li><strong>事件时间</strong>　事件实际发生的时刻，通常由事件来源写入。</li>
<li><strong>水位线</strong>　处理器对事件时间已经推进到哪里的估计，用来决定何时输出阶段结果。</li>
<li><strong>幂等</strong>　相同操作执行多次，对相关状态的最终影响与执行一次相同。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

事件到达的次序可能不同于事情发生的次序。要回答某一分钟发生了多少次点击，先决定看哪一只钟，再决定等迟到的记录多久。发生故障后，系统还得知道已经算到了哪一条，哪些结果已经交给下游。

## 三、按原文顺序梳理的 19 个知识点 {#study-points}

### 消息读完后还能再读吗

[回看原文 · 传递事件流](https://ddia.vonng.com/ch12/#sec_stream_transmit)
{.study-source}

1. *核心* **确认与重投**　消费者做完工作却来不及确认，代理可能把消息再交付一次。
2. *支撑* **分工与广播**　一组消费者可以分摊任务，不同消费组也可以各自处理同一份输入。
3. *支撑* **有序范围**　基于日志的代理通常保证单个分片内的顺序，跨分片没有天然的统一顺序。
4. *支撑* **记录进度**　保存每个分片的消费位置，可以在恢复时从对应位置继续。
5. *支撑* **保留期限**　消费者落后太久，没读到的旧记录可能已被清理。

### 数据库怎样带动搜索索引

[回看原文 · 数据库与流](https://ddia.vonng.com/ch12/#sec_stream_databases)
{.study-source}

6. *核心* **双写风险**　两次写入中途失败或在两处以不同顺序生效，都会造成结果分歧。
7. *支撑* **初始同步**　先取得一致快照，再接上对应位置之后的变更，才能覆盖复制期间发生的更新。
8. *核心* **日志压实**　保留每个键较新的状态可以帮助重建当前视图，也会丢掉部分历史变化。
9. *支撑* **记录的粒度**　CDC 常呈现行的变化，事件溯源更关心促成变化的业务动作。

### 持续维护查询结果

[回看原文 · 流处理](https://ddia.vonng.com/ch12/#sec_stream_processing)
{.study-source}

10. *核心* **流分析**　数据不断到来时，处理器持续更新计数或其他汇总状态。
11. *支撑* **物化视图**　把每次变更带来的差异应用到已有结果，避免查询时重算全部历史。

### 给迟到的事件安排位置

[回看原文 · 时间推理](https://ddia.vonng.com/ch12/#sec_stream_time)
{.study-source}

12. *核心* **时间口径**　按处理时间分组，同一份输入重播时可能得出不同的窗口结果。
13. *支撑* **截止与修正**　等得久可以收齐更多迟到记录，先发布结果就要决定如何处理后来的修正。
14. *支撑* **窗口类型**　滚动窗口互不重叠，滑动或跳跃窗口可以重叠，会话窗口按活动间隔划分。

### 两条输入怎样配对

[回看原文 · 流连接](https://ddia.vonng.com/ch12/#sec_stream_joins)
{.study-source}

15. *核心* **流与流**　要把展示和点击关联起来，通常需要保留一段时间内能配对的事件。
16. *支撑* **流与表**　给事件补充用户信息时，采用事件发生时的资料或当前资料可能得到不同结果。
17. *支撑* **表与表**　任一张表发生变化，都可能要求更新已保存的连接结果。

### 从故障中恢复

[回看原文 · 容错](https://ddia.vonng.com/ch12/#sec_stream_fault_tolerance)
{.study-source}

18. *核心* **检查点**　把计算状态和输入进度一起保存，故障后从一致的位置恢复。
19. *核心* **写入下游**　重放可能重复产生输出，需要把结果同进度一起提交，或让下游能识别重复。

## 四、逻辑关系 {#relations}

- 消费者完成操作后未能确认 `--因果-->` 同一条消息可能再次送达
- 迟到事件改变已发布的统计 `--因果-->` 下游需要识别并应用修正
- 按发生时刻统计 `--对比-->` 按处理时刻统计

## 五、易混淆点 {#mixups}

**消费过的消息会立即消失吗？**　要看代理的保留策略，日志类代理允许在记录仍然存在时回退重读。

**水位线过去就不会再来旧数据吗？**　它给出进度判断，系统仍需为特别晚到的事件设定规则。

**恢复消费位置就能恢复计数吗？**　还要恢复该位置对应的计数状态，或者用足够长的历史重新计算。

## 六、一句话总结 {#takeaway}

对齐事件时间、消费进度与输出状态，才能解释一次重放。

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
