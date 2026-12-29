# 第 10 章 · 一致性与共识

> 两个用户同时抢同一个名字，给请求发两个不同的编号够吗？
---

[中文原文](https://ddia.vonng.com/ch10/) [章节主旨](#main-idea) [易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 36 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch10/#sec_consistency_linearizability">线性一致性</a></strong></p>
<p><a href="https://ddia.vonng.com/ch10/#sec_consistency_lin_definition">什么使系统具有线性一致性？</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_linearizability_usage">依赖线性一致性</a>　·　<a href="https://ddia.vonng.com/ch10/#locking-and-leader-election">锁定与领导者选举</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_uniqueness">约束与唯一性保证</a>　·　<a href="https://ddia.vonng.com/ch10/#cross-channel-timing-dependencies">跨通道时序依赖</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_implementing_linearizable">实现线性一致性系统</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_quorum_linearizable">线性一致性与仲裁</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_linearizability_cost">线性一致性的代价</a>　·　<a href="https://ddia.vonng.com/ch10/#the-cap-theorem">CAP 定理</a>　·　<a href="https://ddia.vonng.com/ch10/#linearizability-and-network-delays">线性一致性与网络延迟</a></p>
<p><strong><a href="https://ddia.vonng.com/ch10/#sec_consistency_logical">ID 生成器和逻辑时钟</a></strong></p>
<p><a href="https://ddia.vonng.com/ch10/#sec_consistency_timestamps">逻辑时钟</a>　·　<a href="https://ddia.vonng.com/ch10/#lamport-timestamps">Lamport 时间戳</a>　·　<a href="https://ddia.vonng.com/ch10/#hybrid-logical-clocks">混合逻辑时钟</a>　·　<a href="https://ddia.vonng.com/ch10/#lamporthybrid-logical-clocks-vs-vector-clocks">Lamport/混合逻辑时钟 vs. 向量时钟</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_linearizable_id">线性一致的 ID 生成器</a>　·　<a href="https://ddia.vonng.com/ch10/#implementing-a-linearizable-id-generator">实现线性一致的 ID 生成器</a>　·　<a href="https://ddia.vonng.com/ch10/#enforcing-constraints-using-logical-clocks">使用逻辑时钟强制约束</a></p>
<p><strong><a href="https://ddia.vonng.com/ch10/#sec_consistency_consensus">共识</a></strong></p>
<p><a href="https://ddia.vonng.com/ch10/#sec_consistency_faces">共识的多面性</a>　·　<a href="https://ddia.vonng.com/ch10/#single-value-consensus">单值共识</a>　·　<a href="https://ddia.vonng.com/ch10/#compare-and-set-as-consensus">比较并设置作为共识</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_shared_logs">共享日志作为共识</a>　·　<a href="https://ddia.vonng.com/ch10/#fetch-and-add-as-consensus">获取并增加作为共识</a>　·　<a href="https://ddia.vonng.com/ch10/#atomic-commitment-as-consensus">原子提交作为共识</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_total_order">共识的实践</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_smr">使用共享日志</a>　·　<a href="https://ddia.vonng.com/ch10/#from-single-leader-replication-to-consensus">从单主复制到共识</a>　·　<a href="https://ddia.vonng.com/ch10/#subtleties-of-consensus">共识的微妙之处</a>　·　<a href="https://ddia.vonng.com/ch10/#pros-and-cons-of-consensus">共识的利弊</a>　·　<a href="https://ddia.vonng.com/ch10/#sec_consistency_coordination">协调服务</a>　·　<a href="https://ddia.vonng.com/ch10/#allocating-work-to-nodes">将工作分配给节点</a>　·　<a href="https://ddia.vonng.com/ch10/#service-discovery">服务发现</a></p>
<p><strong><a href="https://ddia.vonng.com/ch10/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch10/#%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 10 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch10/#fig_consistency_linearizability_0">图 10-1</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_linearizability_1">图 10-2</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_linearizability_2">图 10-3</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_linearizability_3">图 10-4</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_transcoder">图 10-5</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_leaderless">图 10-6</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_cap_availability">图 10-7</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_id_generator">图 10-8</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_lamport_ts">图 10-9</a>　<a href="https://ddia.vonng.com/ch10/#fig_consistency_permissions">图 10-10</a></p>
</div>
</details>


**阅读说明**　每组知识点上方可回到对应原文，点击正文中的图表编号可对照原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 159 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>线性一致与操作历史 · 20 组</summary>
  <div><ul>
<li><strong>弗雷德里克·布鲁克斯</strong>　章首引自《人月神话》作者。 <a href="/design-notes/ddia/consistency/#read-10-0">详解</a></li>
<li><strong>最终一致性</strong>　更新停止且传播完成后，副本最终收敛。 <a href="/design-notes/ddia/consistency/#read-10-0">详解</a></li>
<li><strong>强一致性</strong>　一组更接近单副本行为的保证，具体含义要再明确。 <a href="/design-notes/ddia/consistency/#read-10-0">详解</a></li>
<li><strong>容错</strong>　在部分参与者出故障时维持约定行为。 <a href="/design-notes/ddia/consistency/#read-10-0">详解</a></li>
<li><strong>一致性模型</strong>　规定哪些读写结果允许出现的规则。 <a href="/design-notes/ddia/consistency/#read-10-0">详解</a></li>
<li><strong>线性一致性</strong>　每次操作像在调用和返回之间的某一瞬间，对同一份数据生效。 <a href="/design-notes/ddia/consistency/#read-10-1">详解</a></li>
<li><strong>新鲜度保证</strong>　已完成操作的结果不能被之后发起的读取无故忽略。 <a href="/design-notes/ddia/consistency/#read-10-1">详解</a></li>
<li><strong>原子一致性</strong>　书中列出的线性一致性别称。 <a href="/design-notes/ddia/consistency/#read-10-1">详解</a></li>
<li><strong>实时顺序</strong>　一项操作已经返回，另一项才开始，形成的先后约束。 <a href="/design-notes/ddia/consistency/#read-10-1">详解</a></li>
<li><strong>Aaliyah与Bryce</strong>　两位用不同手机刷新同一场球赛比分的观察者。 <a href="/design-notes/ddia/consistency/#read-10-1">详解</a></li>
<li><strong>寄存器</strong>　保存一个可读写值的逻辑对象。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>操作区间</strong>　从发起调用到收到结果的整段时间。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>线性化点</strong>　用来解释一次操作仿佛瞬间生效的位置。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>并发操作</strong>　调用区间重叠、没有由完成先后直接固定次序的操作。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>CAS</strong>　比较并设置，当前值等于预期才原子地换成新值。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>执行历史</strong>　一组调用开始、结束及返回结果的记录。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>单调读</strong>　同一读者的读取进度不退回。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>可串行化</strong>　一组事务的效果等同某种逐笔执行的次序。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>严格可串行化</strong>　事务既与某个串行顺序等价，也尊重实时先后。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
<li><strong>强单副本可串行化</strong>　严格可串行化的另一名称。 <a href="/design-notes/ddia/consistency/#read-10-2">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>认领资源与跨通道依赖 · 14 组</summary>
  <div><ul>
<li><strong>正确性依赖</strong>　应用只有在某项保证成立时才能维持的规则。 <a href="/design-notes/ddia/consistency/#read-10-3">详解</a></li>
<li><strong>领导者选举</strong>　从多个候选者中确定负责作决定的领导者。 <a href="/design-notes/ddia/consistency/#read-10-4">详解</a></li>
<li><strong>互斥</strong>　同一时刻仅允许一个参与者拥有特定操作权。 <a href="/design-notes/ddia/consistency/#read-10-4">详解</a></li>
<li><strong>分布式锁</strong>　多节点共同使用的资源占有记录。 <a href="/design-notes/ddia/consistency/#read-10-4">详解</a></li>
<li><strong>Curator</strong>　帮助应用使用 ZooKeeper 协调能力的工具库。 <a href="/design-notes/ddia/consistency/#read-10-4">详解</a></li>
<li><strong>共享磁盘</strong>　多个节点能够访问同一存储的架构。 <a href="/design-notes/ddia/consistency/#read-10-4">详解</a></li>
<li><strong>唯一约束</strong>　要求某一属性值至多归一个对象所有。 <a href="/design-notes/ddia/consistency/#read-10-5">详解</a></li>
<li><strong>认领</strong>　尝试把原本空闲的名称分给当前申请者。 <a href="/design-notes/ddia/consistency/#read-10-5">详解</a></li>
<li><strong>条件检查与更新</strong>　把查看能否占用和实际占用合成不可分开的动作。 <a href="/design-notes/ddia/consistency/#read-10-5">详解</a></li>
<li><strong>跨通道依赖</strong>　先发生的事通过另一条通信路径影响下一次请求。 <a href="/design-notes/ddia/consistency/#read-10-6">详解</a></li>
<li><strong>视频转码</strong>　将原始视频转换为适合其他带宽或设备的版本。 <a href="/design-notes/ddia/consistency/#read-10-6">详解</a></li>
<li><strong>消息队列</strong>　把要处理的任务通知交给后台消费者。 <a href="/design-notes/ddia/consistency/#read-10-6">详解</a></li>
<li><strong>文件存储</strong>　为较大的视频等数据提供写入和读取接口。 <a href="/design-notes/ddia/consistency/#read-10-6">详解</a></li>
<li><strong>推送通知</strong>　由服务端主动告诉其他组件已有新事件。 <a href="/design-notes/ddia/consistency/#read-10-6">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>复制、仲裁与 CAP · 20 组</summary>
  <div><ul>
<li><strong>单主路径</strong>　让同一领导者处理指定数据的读写。 <a href="/design-notes/ddia/consistency/#read-10-7">详解</a></li>
<li><strong>陈旧领导者</strong>　仍认为自己在任、实际已经被替换的节点。 <a href="/design-notes/ddia/consistency/#read-10-7">详解</a></li>
<li><strong>Zab</strong>　ZooKeeper 使用的广播与共识协议。 <a href="/design-notes/ddia/consistency/#read-10-7">详解</a></li>
<li><strong>Raft</strong>　etcd 等系统用于维护一致日志的协议。 <a href="/design-notes/ddia/consistency/#read-10-7">详解</a></li>
<li><strong>多主复制</strong>　允许不同位置各自确认写入再交换。 <a href="/design-notes/ddia/consistency/#read-10-7">详解</a></li>
<li><strong>无主仲裁</strong>　没有固定领导者时向多个副本读写并等待足够多答复。 <a href="/design-notes/ddia/consistency/#read-10-7">详解</a></li>
<li><strong>法定人数交集</strong>　一次成功写入与相应的读集合至少共享一个成员。 <a href="/design-notes/ddia/consistency/#read-10-8">详解</a></li>
<li><strong>同步读修复</strong>　把读到的新值补至所需副本后再返回给应用。 <a href="/design-notes/ddia/consistency/#read-10-8">详解</a></li>
<li><strong>进行中的写入</strong>　已有部分副本更新但尚未收齐成功确认的操作。 <a href="/design-notes/ddia/consistency/#read-10-8">详解</a></li>
<li><strong>网络分区</strong>　节点仍可运行但部分节点间无法交换信息。 <a href="/design-notes/ddia/consistency/#read-10-9">详解</a></li>
<li><strong>可用性</strong>　此处要求未故障节点收到的请求能够给出符合定义的响应。 <a href="/design-notes/ddia/consistency/#read-10-9">详解</a></li>
<li><strong>CAP定理</strong>　网络分区时不能同时保证线性一致与定义中的完全可用。 <a href="/design-notes/ddia/consistency/#read-10-10">详解</a></li>
<li><strong>Eric·Brewer</strong>　2000 年为这一取舍提出 CAP 名称。 <a href="/design-notes/ddia/consistency/#read-10-10">详解</a></li>
<li><strong>CP</strong>　在分区下优先保持线性一致、可能停止部分请求的做法。 <a href="/design-notes/ddia/consistency/#read-10-10">详解</a></li>
<li><strong>AP</strong>　在分区下优先回应、可能放宽一致性要求的做法。 <a href="/design-notes/ddia/consistency/#read-10-10">详解</a></li>
<li><strong>分区容错</strong>　系统设计中允许节点之间出现通信隔离。 <a href="/design-notes/ddia/consistency/#read-10-10">详解</a></li>
<li><strong>PACELC</strong>　除分区时的选择外，也讨论正常情况下延迟与一致性的取舍。 <a href="/design-notes/ddia/consistency/#read-10-10">详解</a></li>
<li><strong>内存屏障</strong>　限制处理器或内存操作重排的机制。 <a href="/design-notes/ddia/consistency/#read-10-11">详解</a></li>
<li><strong>缓存一致问题</strong>　不同处理单元对共享数据变化的观察可能有先后差别。 <a href="/design-notes/ddia/consistency/#read-10-11">详解</a></li>
<li><strong>协调延迟</strong>　为和其他节点交换信息并确认结果而增加的等待。 <a href="/design-notes/ddia/consistency/#read-10-11">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>发号与逻辑顺序 · 19 组</summary>
  <div><ul>
<li><strong>发号器</strong>　给记录或事件生成标识符的组件。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>自增计数器</strong>　每次发号时增加一次内部状态。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>获取并增加</strong>　将取得旧数和递增合成一次原子操作。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>分段发号</strong>　各节点先领取互不重叠的编号范围，再在本地独立分配。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>UUID</strong>　通用唯一标识符，标准格式占 128 位。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>GUID</strong>　全局唯一标识符，常与 UUID 指同类标识。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>UUIDv4</strong>　主要靠随机值降低重复概率的 UUID。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>UUIDv7</strong>　在高位包含日历时间信息的 UUID。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>Snowflake</strong>　将时间、来源和序列等信息组合起来的一种发号方法。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>ULID</strong>　一种包含时间信息、便于排序的标识符。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>ObjectID</strong>　MongoDB 使用的一种对象标识符。 <a href="/design-notes/ddia/consistency/#read-10-12">详解</a></li>
<li><strong>逻辑时钟</strong>　追踪操作之间的先后依赖，不要求对应日期。 <a href="/design-notes/ddia/consistency/#read-10-13">详解</a></li>
<li><strong>全序</strong>　任取两个不同值都可以确定哪个在前。 <a href="/design-notes/ddia/consistency/#read-10-13">详解</a></li>
<li><strong>偏序</strong>　允许有些事件之间没有先后关系。 <a href="/design-notes/ddia/consistency/#read-10-13">详解</a></li>
<li><strong>因果一致的排序</strong>　若 A 的结果被 B 使用，A 的时间戳排在 B 之前。 <a href="/design-notes/ddia/consistency/#read-10-13">详解</a></li>
<li><strong>Lamport时间戳</strong>　用本地计数器和节点标识构成的逻辑时间。 <a href="/design-notes/ddia/consistency/#read-10-14">详解</a></li>
<li><strong>莱斯利·兰伯特</strong>　1978 年提出本节所用逻辑时钟方法的研究者。 <a href="/design-notes/ddia/consistency/#read-10-14">详解</a></li>
<li><strong>节点ID</strong>　区分不同计数器来源的唯一名字。 <a href="/design-notes/ddia/consistency/#read-10-14">详解</a></li>
<li><strong>平局规则</strong>　当主排序值相同时，用约定的第二个字段排顺序。 <a href="/design-notes/ddia/consistency/#read-10-14">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>时钟、权限与编号 · 15 组</summary>
  <div><ul>
<li><strong>混合逻辑时钟</strong>　把接近真实时间的物理部分和用于保持顺序的逻辑部分结合，简称 HLC。 <a href="/design-notes/ddia/consistency/#read-10-15">详解</a></li>
<li><strong>时钟回拨</strong>　校时后新的物理读数比此前更小。 <a href="/design-notes/ddia/consistency/#read-10-15">详解</a></li>
<li><strong>向量时钟</strong>　分别记录各参与者的进度，帮助识别因果依赖和并发。 <a href="/design-notes/ddia/consistency/#read-10-16">详解</a></li>
<li><strong>并发识别</strong>　判断两项操作是否彼此都没有依赖对方。 <a href="/design-notes/ddia/consistency/#read-10-16">详解</a></li>
<li><strong>版本向量</strong>　第 6 章用于比较副本版本历史的一组进度。 <a href="/design-notes/ddia/consistency/#read-10-16">详解</a></li>
<li><strong>线性一致发号</strong>　如果一次发号已经完成，之后才发起的调用必须获得更大的号。 <a href="/design-notes/ddia/consistency/#read-10-17">详解</a></li>
<li><strong>跨设备依赖</strong>　同一用户前后动作在不同客户端上完成，后者程序未必自动获知前者。 <a href="/design-notes/ddia/consistency/#read-10-17">详解</a></li>
<li><strong>快照时间戳</strong>　用来判断哪些记录版本属于本次读取的边界。 <a href="/design-notes/ddia/consistency/#read-10-17">详解</a></li>
<li><strong>时间戳预言机</strong>　专门给其他组件提供有序时间戳的服务。 <a href="/design-notes/ddia/consistency/#read-10-18">详解</a></li>
<li><strong>批量预留</strong>　发号者提前把一批号码的上界可靠地记录下来。 <a href="/design-notes/ddia/consistency/#read-10-18">详解</a></li>
<li><strong>高水位</strong>　已经预留的编号进度上界。 <a href="/design-notes/ddia/consistency/#read-10-18">详解</a></li>
<li><strong>Percolator</strong>　影响 TiDB、TiKV 时间戳服务设计的 Google 系统。 <a href="/design-notes/ddia/consistency/#read-10-18">详解</a></li>
<li><strong>TrueTime</strong>　提供可信时间范围的时钟接口。 <a href="/design-notes/ddia/consistency/#read-10-18">详解</a></li>
<li><strong>候选时间戳</strong>　参与竞争时为自己的提议分配的顺序值。 <a href="/design-notes/ddia/consistency/#read-10-19">详解</a></li>
<li><strong>最终裁决</strong>　系统已经有足够依据确认不会再出现改变结论的更早提议。 <a href="/design-notes/ddia/consistency/#read-10-19">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>共识与共同决定 · 21 组</summary>
  <div><ul>
<li><strong>共识</strong>　多个节点从提出的方案中作出一个共同、不可反悔的决定。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>视图戳复制</strong>　用视图切换等办法维护复制状态的协议，简称 VSR。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>Paxos</strong>　一组用于在故障环境中取得共识的算法。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>拜占庭容错共识</strong>　在部分节点可能任意偏离协议时仍要求正确节点一致。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>FLP结论</strong>　完全异步且允许一个进程崩溃时，确定性共识没有对每种执行都终止的保证。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>Fischer、Lynch和Paterson</strong>　FLP 不可能性结果的三位作者。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>异步模型</strong>　不假设消息与进程调度具有已知时限的模型。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>终止保证</strong>　在所声明的条件下，参与者最终会得到结论。 <a href="/design-notes/ddia/consistency/#read-10-20">详解</a></li>
<li><strong>单值共识</strong>　只就一个位置最终取什么值达成决定。 <a href="/design-notes/ddia/consistency/#read-10-21">详解</a></li>
<li><strong>共享日志</strong>　多个参与者共同维护、只能在末尾增加条目的有序历史。 <a href="/design-notes/ddia/consistency/#read-10-21">详解</a></li>
<li><strong>全序广播</strong>　所有正确接收者都按同一个次序交付消息。 <a href="/design-notes/ddia/consistency/#read-10-21">详解</a></li>
<li><strong>原子提交</strong>　让同一事务的所有参与者共同提交或共同中止。 <a href="/design-notes/ddia/consistency/#read-10-21">详解</a></li>
<li><strong>提议</strong>　节点提交给协议的候选值。 <a href="/design-notes/ddia/consistency/#read-10-22">详解</a></li>
<li><strong>决定</strong>　协议最终接受的值。 <a href="/design-notes/ddia/consistency/#read-10-22">详解</a></li>
<li><strong>一致同意</strong>　任何两个已经作出决定的节点都不能选到不同的值。 <a href="/design-notes/ddia/consistency/#read-10-22">详解</a></li>
<li><strong>完整性</strong>　节点一旦作出决定，就不能改成另一个值。 <a href="/design-notes/ddia/consistency/#read-10-22">详解</a></li>
<li><strong>有效性</strong>　决定的值必须来自某个实际提议。 <a href="/design-notes/ddia/consistency/#read-10-22">详解</a></li>
<li><strong>终止性</strong>　在规定的可用条件下，正确参与者最终都会作出决定。 <a href="/design-notes/ddia/consistency/#read-10-22">详解</a></li>
<li><strong>法定人数</strong>　形成有效决定需要的一组参与者。 <a href="/design-notes/ddia/consistency/#read-10-22">详解</a></li>
<li><strong>空寄存器</strong>　初始尚未选定值的存储位置。 <a href="/design-notes/ddia/consistency/#read-10-23">详解</a></li>
<li><strong>原子比较与更新</strong>　检查旧状态与写入新状态之间不允许另一项操作插入。 <a href="/design-notes/ddia/consistency/#read-10-23">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>日志、计数器与原子提交 · 13 组</summary>
  <div><ul>
<li><strong>日志条目</strong>　在共享顺序中占据一个位置的值。 <a href="/design-notes/ddia/consistency/#read-10-24">详解</a></li>
<li><strong>最终追加</strong>　正常提出的追加请求最终要在日志中出现。 <a href="/design-notes/ddia/consistency/#read-10-24">详解</a></li>
<li><strong>可靠交付</strong>　一处已读到的记录最终能被其他正确节点读到。 <a href="/design-notes/ddia/consistency/#read-10-24">详解</a></li>
<li><strong>仅追加</strong>　已读到的部分不能改写，也不能在它之前插入新条目。 <a href="/design-notes/ddia/consistency/#read-10-24">详解</a></li>
<li><strong>共同前缀</strong>　两个节点读到同一位置时，前面按相同次序出现相同条目。 <a href="/design-notes/ddia/consistency/#read-10-24">详解</a></li>
<li><strong>原子广播</strong>　全序广播的另一名称。 <a href="/design-notes/ddia/consistency/#read-10-24">详解</a></li>
<li><strong>日志位置</strong>　一条记录在共同历史中的序号。 <a href="/design-notes/ddia/consistency/#read-10-24">详解</a></li>
<li><strong>共识数</strong>　一个原子原语在这里讨论的模型下能解决共识的参与者数量上限。 <a href="/design-notes/ddia/consistency/#read-10-25">详解</a></li>
<li><strong>争用</strong>　多方同时尝试更新同一个对象。 <a href="/design-notes/ddia/consistency/#read-10-25">详解</a></li>
<li><strong>原子计数器</strong>　多个请求并发递增时仍能区分每次取得的数。 <a href="/design-notes/ddia/consistency/#read-10-25">详解</a></li>
<li><strong>非平凡性</strong>　所有人都同意且没有故障时，协议应当提交，不能永远以中止搪塞。 <a href="/design-notes/ddia/consistency/#read-10-26">详解</a></li>
<li><strong>准备票</strong>　事务参与者对自己能否提交所作的答复。 <a href="/design-notes/ddia/consistency/#read-10-26">详解</a></li>
<li><strong>否决权</strong>　一位必要参与者拒绝，事务便不能提交。 <a href="/design-notes/ddia/consistency/#read-10-26">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>选举、日志与成员变更 · 19 组</summary>
  <div><ul>
<li><strong>Multi-Paxos</strong>　把连续多个日志位置的决定组织在一起的一类 Paxos 协议。 <a href="/design-notes/ddia/consistency/#read-10-27">详解</a></li>
<li><strong>领导者任期</strong>　一个领导者获得当轮权限的阶段。 <a href="/design-notes/ddia/consistency/#read-10-27">详解</a></li>
<li><strong>状态机复制</strong>　多个副本从相同初态按相同顺序执行确定性变化。 <a href="/design-notes/ddia/consistency/#read-10-28">详解</a></li>
<li><strong>确定性更新</strong>　相同输入和状态始终算出相同结果。 <a href="/design-notes/ddia/consistency/#read-10-28">详解</a></li>
<li><strong>事件溯源</strong>　记录导致状态变化的事件，按需重建状态。 <a href="/design-notes/ddia/consistency/#read-10-28">详解</a></li>
<li><strong>CQRS</strong>　将接受修改与提供查询分开组织的模式。 <a href="/design-notes/ddia/consistency/#read-10-28">详解</a></li>
<li><strong>纪元</strong>　相互区分的一轮领导权，后来的轮次编号更大。 <a href="/design-notes/ddia/consistency/#read-10-29">详解</a></li>
<li><strong>投票编号</strong>　Paxos 中用来区分提议轮次的标识。 <a href="/design-notes/ddia/consistency/#read-10-29">详解</a></li>
<li><strong>视图编号</strong>　VSR 用来识别当前视图的标识。 <a href="/design-notes/ddia/consistency/#read-10-29">详解</a></li>
<li><strong>任期编号</strong>　Raft 中标识一轮选举与领导阶段的数值。 <a href="/design-notes/ddia/consistency/#read-10-29">详解</a></li>
<li><strong>选举法定人数</strong>　选出本轮领导者需要的投票集合。 <a href="/design-notes/ddia/consistency/#read-10-29">详解</a></li>
<li><strong>写入法定人数</strong>　接纳一个新日志条目所需的响应集合。 <a href="/design-notes/ddia/consistency/#read-10-29">详解</a></li>
<li><strong>日志新鲜度</strong>　候选者拥有的历史是否足以承接之前确认的结果。 <a href="/design-notes/ddia/consistency/#read-10-30">详解</a></li>
<li><strong>非同步副本选举</strong>　允许尚未追上已确认进度的副本接任。 <a href="/design-notes/ddia/consistency/#read-10-30">详解</a></li>
<li><strong>未决条目</strong>　已经提出但还没有完成协议确认的内容。 <a href="/design-notes/ddia/consistency/#read-10-30">详解</a></li>
<li><strong>重新配置</strong>　在保持协议保证的前提下调整有投票权的成员。 <a href="/design-notes/ddia/consistency/#read-10-30">详解</a></li>
<li><strong>严格多数</strong>　超过所有有票成员一半的数量。 <a href="/design-notes/ddia/consistency/#read-10-31">详解</a></li>
<li><strong>选举抖动</strong>　网络波动引起反复重新选举，系统很难稳定工作。 <a href="/design-notes/ddia/consistency/#read-10-31">详解</a></li>
<li><strong>少数派分区</strong>　失去与多数成员通信、无法独立形成多数的一侧。 <a href="/design-notes/ddia/consistency/#read-10-31">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>协调服务与服务发现 · 18 组</summary>
  <div><ul>
<li><strong>协调服务</strong>　让其他分布式应用共享少量关键决定和配置信息的服务。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>ZooKeeper</strong>　提供协调、通知和会话相关功能的服务。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>etcd</strong>　使用共识维护关键状态的键值服务。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>Consul</strong>　书中列出的协调和服务发现工具。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>Chubby</strong>　Google 用于协调和锁定的服务。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>栅栏令牌</strong>　标明当前授权代次的递增标识。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>会话</strong>　客户端与协调系统维持一段时间的逻辑联系。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>临时节点</strong>　ZooKeeper 中随相关会话到期而去除的记录。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>变更通知</strong>　让订阅者获知关心的数据已经发生修改。 <a href="/design-notes/ddia/consistency/#read-10-32">详解</a></li>
<li><strong>任务分配</strong>　决定哪个进程负责哪部分工作。 <a href="/design-notes/ddia/consistency/#read-10-33">详解</a></li>
<li><strong>成员关系</strong>　记录当前有哪些可参与服务的实例。 <a href="/design-notes/ddia/consistency/#read-10-33">详解</a></li>
<li><strong>分配元数据</strong>　说明某个分片、任务或角色当前由谁负责的小量信息。 <a href="/design-notes/ddia/consistency/#read-10-33">详解</a></li>
<li><strong>BookKeeper</strong>　书中讨论的借助协调系统管理分布式工作的一例。 <a href="/design-notes/ddia/consistency/#read-10-33">详解</a></li>
<li><strong>服务发现</strong>　根据逻辑服务名查到当前可连接的地址。 <a href="/design-notes/ddia/consistency/#read-10-34">详解</a></li>
<li><strong>服务注册</strong>　实例把可用地址等信息告诉目录。 <a href="/design-notes/ddia/consistency/#read-10-34">详解</a></li>
<li><strong>DNS</strong>　通过名称查找服务地址的常用基础设施。 <a href="/design-notes/ddia/consistency/#read-10-34">详解</a></li>
<li><strong>观察者</strong>　ZooKeeper 中接收复制日志、提供读取但不参与投票的副本。 <a href="/design-notes/ddia/consistency/#read-10-34">详解</a></li>
<li><strong>缓存地址</strong>　复用上一次查到的位置来减少重复查询。 <a href="/design-notes/ddia/consistency/#read-10-34">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:1">文献 1</a></strong>　Maurice P. Herlihy and Jeannette M. Wing · Linearizability: A Correctness Condition for Concurrent Objects</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:2">文献 2</a></strong>　Leslie Lamport · On interprocess communication</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:3">文献 3</a></strong>　David K. Gifford · Information Storage in a Decentralized Computer System</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:4">文献 4</a></strong>　Martin Kleppmann · Please Stop Calling Databases CP or AP</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:5">文献 5</a></strong>　Kyle Kingsbury · Call Me Maybe: MongoDB Stale Reads</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:6">文献 6</a></strong>　Kyle Kingsbury · Computational Techniques in Knossos</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:7">文献 7</a></strong>　Kyle Kingsbury and Peter Alvaro · Elle: Inferring Isolation Anomalies from Experimental Observations</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:8">文献 8</a></strong>　Paolo Viotti and Marko Vukolić · Consistency in Non-Transactional Distributed Storage Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:9">文献 9</a></strong>　Peter Bailis · Linearizability Versus Serializability</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:10">文献 10</a></strong>　Daniel Abadi · Correctness Anomalies Under Serializable Isolation</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:11">文献 11</a></strong>　Peter Bailis, Aaron Davidson, Alan Fekete, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · Highly Available Transactions: Virtues and Limitations</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:12">文献 12</a></strong>　Philip A. Bernstein, Vassos Hadzilacos, and Nathan Goodman · Concurrency Control and Recovery in Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:13">文献 13</a></strong>　Andrei Matei · CockroachDB’s consistency model</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:14">文献 14</a></strong>　Murat Demirbas · Strict-serializability, but at what cost, for what purpose?</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:15">文献 15</a></strong>　Ben Darnell · How to talk about consistency and isolation in distributed DBs</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:16">文献 16</a></strong>　Daniel Abadi · An explanation of the difference between Isolation levels vs. Consistency levels</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:17">文献 17</a></strong>　Mike Burrows · The Chubby Lock Service for Loosely-Coupled Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:18">文献 18</a></strong>　Flavio P. Junqueira and Benjamin Reed · ZooKeeper: Distributed Process Coordination</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:19">文献 19</a></strong>　Murali Vallath · Oracle 10g RAC Grid, Services &amp; Clustering</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:20">文献 20</a></strong>　Peter Bailis, Alan Fekete, Michael J. Franklin, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · Coordination Avoidance in Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:21">文献 21</a></strong>　Kyle Kingsbury · Call Me Maybe: etcd and Consul</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:22">文献 22</a></strong>　Flavio P. Junqueira, Benjamin C. Reed, and Marco Serafini · Zab: High-Performance Broadcast for Primary-Backup Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:23">文献 23</a></strong>　Diego Ongaro and John K. Ousterhout · In Search of an Understandable Consensus Algorithm</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:24">文献 24</a></strong>　Hagit Attiya, Amotz Bar-Noy, and Danny Dolev · Sharing Memory Robustly in Message-Passing Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:25">文献 25</a></strong>　Nancy Lynch and Alex Shvartsman · Robust Emulation of Shared Memory Using Dynamic Quorum-Acknowledged Broadcasts</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:26">文献 26</a></strong>　Christian Cachin, Rachid Guerraoui, and Luís Rodrigues · Introduction to Reliable and Secure Distributed Programming</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:27">文献 27</a></strong>　Niklas Ekström, Mikhail Panchenko, and Jonathan Ellis · Possible Issue with Read Repair?</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:28">文献 28</a></strong>　Maurice P. Herlihy · Wait-Free Synchronization</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:29">文献 29</a></strong>　Armando Fox and Eric A. Brewer · Harvest, Yield, and Scalable Tolerant Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:30">文献 30</a></strong>　Seth Gilbert and Nancy Lynch · Brewer’s Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–60</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:31">文献 31</a></strong>　Seth Gilbert and Nancy Lynch · Perspectives on the CAP Theorem</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:32">文献 32</a></strong>　Eric A. Brewer · CAP Twelve Years Later: How the ‘Rules’ Have Changed</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:33">文献 33</a></strong>　Susan B. Davidson, Hector Garcia-Molina, and Dale Skeen · Consistency in Partitioned Networks</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:34">文献 34</a></strong>　Paul R. Johnson and Robert H. Thomas · RFC 677: The Maintenance of Duplicate Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:35">文献 35</a></strong>　Michael J. Fischer and Alan Michael · Sacrificing Serializability to Attain High Availability of Data in an Unreliable Network</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:36">文献 36</a></strong>　Eric A. Brewer · NoSQL: Past, Present, Future</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:37">文献 37</a></strong>　Adrian Cockcroft · Migrating to Microservices</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:38">文献 38</a></strong>　Martin Kleppmann · A Critique of the CAP Theorem</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:39">文献 39</a></strong>　Daniel Abadi · Problems with CAP, and Yahoo’s little known NoSQL system</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:40">文献 40</a></strong>　Daniel Abadi · Hazelcast and the Mythical PA/EC System</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:41">文献 41</a></strong>　Eric Brewer · Spanner, TrueTime &amp; The CAP Theorem</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:42">文献 42</a></strong>　Daniel J. Abadi · Consistency Tradeoffs in Modern Distributed Database System Design</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:43">文献 43</a></strong>　Nancy A. Lynch · A Hundred Impossibility Proofs for Distributed Computing</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:44">文献 44</a></strong>　Prince Mahajan, Lorenzo Alvisi, and Mike Dahlin · Consistency, Availability, and Convergence</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:45">文献 45</a></strong>　Hagit Attiya, Faith Ellen, and Adam Morrison · Limitations of Highly-Available Eventually-Consistent Data Stores</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:46">文献 46</a></strong>　Peter Sewell, Susmit Sarkar, Scott Owens, Francesco Zappa Nardelli, and Magnus O. Myreen · x86-TSO: A Rigorous and Usable Programmer’s Model for x86 Multiprocessors</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:47">文献 47</a></strong>　Martin Thompson · Memory Barriers/Fences</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:48">文献 48</a></strong>　Ulrich Drepper · What Every Programmer Should Know About Memory</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:49">文献 49</a></strong>　Hagit Attiya and Jennifer L. Welch · Sequential Consistency Versus Linearizability</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:50">文献 50</a></strong>　Kyzer R. Davis, Brad G. Peabody, and Paul J. Leach · Universally Unique IDentifiers (UUIDs)</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:51">文献 51</a></strong>　Ryan King · Announcing Snowflake</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:52">文献 52</a></strong>　Alizain Feerasta · Universally Unique Lexicographically Sortable Identifier</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:53">文献 53</a></strong>　Rob Conery · A Better ID Generator for PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:54">文献 54</a></strong>　Leslie Lamport · Time, Clocks, and the Ordering of Events in a Distributed System</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:55">文献 55</a></strong>　Sandeep S. Kulkarni, Murat Demirbas, Deepak Madeppa, Bharadwaj Avva, and Marcelo Leone · Logical Physical Clocks</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:56">文献 56</a></strong>　Manuel Bravo, Nuno Diegues, Jingna Zeng, Paolo Romano, and Luís Rodrigues · On the use of Clocks to Enforce Consistency in the Cloud</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:57">文献 57</a></strong>　Daniel Peng and Frank Dabek · Large-Scale Incremental Processing Using Distributed Transactions and Notifications</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:58">文献 58</a></strong>　Tushar Deepak Chandra, Robert Griesemer, and Joshua Redstone · Paxos Made Live – An Engineering Perspective</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:59">文献 59</a></strong>　Will Portnoy · Lessons Learned from Implementing Paxos</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:60">文献 60</a></strong>　Brian M. Oki and Barbara H. Liskov · Viewstamped Replication: A New Primary Copy Method to Support Highly-Available Distributed Systems</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 61–90</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:61">文献 61</a></strong>　Barbara H. Liskov and James Cowling · Viewstamped Replication Revisited</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:62">文献 62</a></strong>　Leslie Lamport · The Part-Time Parliament</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:63">文献 63</a></strong>　Leslie Lamport · Paxos Made Simple</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:64">文献 64</a></strong>　Robbert van Renesse and Deniz Altinbuken · Paxos Made Moderately Complex</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:65">文献 65</a></strong>　Diego Ongaro · Consensus: Bridging Theory and Practice</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:66">文献 66</a></strong>　Heidi Howard, Malte Schwarzkopf, Anil Madhavapeddy, and Jon Crowcroft · Raft Refloated: Do We Have Consensus?</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:67">文献 67</a></strong>　André Medeiros · ZooKeeper’s Atomic Broadcast Protocol: Theory and Practice</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:68">文献 68</a></strong>　Robbert van Renesse, Nicolas Schiper, and Fred B. Schneider · Vive La Différence: Paxos vs. Viewstamped Replication vs. Zab</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:69">文献 69</a></strong>　Heidi Howard and Richard Mortier · Paxos vs Raft: Have we reached consensus on distributed consensus?</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:70">文献 70</a></strong>　Miguel Castro and Barbara H. Liskov · Practical Byzantine Fault Tolerance and Proactive Recovery</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:71">文献 71</a></strong>　Shehar Bano, Alberto Sonnino, Mustafa Al-Bassam, Sarah Azouvi, Patrick McCorry, Sarah Meiklejohn, and George Danezis · SoK: Consensus in the Age of Blockchains</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:72">文献 72</a></strong>　Michael J. Fischer, Nancy Lynch, and Michael S. Paterson · Impossibility of Distributed Consensus with One Faulty Process</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:73">文献 73</a></strong>　Tushar Deepak Chandra and Sam Toueg · Unreliable Failure Detectors for Reliable Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:74">文献 74</a></strong>　Michael Ben-Or · Another Advantage of Free Choice: Completely Asynchronous Agreement Protocols</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:75">文献 75</a></strong>　Cynthia Dwork, Nancy Lynch, and Larry Stockmeyer · Consensus in the Presence of Partial Synchrony</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:76">文献 76</a></strong>　Xavier Défago, André Schiper, and Péter Urbán · Total Order Broadcast and Multicast Algorithms: Taxonomy and Survey</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:77">文献 77</a></strong>　Hagit Attiya and Jennifer Welch. Distributed Computing: Fundamentals, Simulations and Advanced Topics, 2nd edition. John Wiley &amp; Sons, 2004.</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:78">文献 78</a></strong>　Rachid Guerraoui · Revisiting the Relationship Between Non-Blocking Atomic Commitment and Consensus</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:79">文献 79</a></strong>　Jim N. Gray and Leslie Lamport · Consensus on Transaction Commit</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:80">文献 80</a></strong>　Fred B. Schneider · Implementing Fault-Tolerant Services Using the State Machine Approach: A Tutorial</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:81">文献 81</a></strong>　Alexander Thomson, Thaddeus Diamond, Shu-Chun Weng, Kun Ren, Philip Shao, and Daniel J. Abadi · Calvin: Fast Distributed Transactions for Partitioned Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:82">文献 82</a></strong>　Mahesh Balakrishnan, Dahlia Malkhi, Ted Wobber, Ming Wu, Vijayan Prabhakaran, Michael Wei, John D. Davis, Sriram Rao, Tao Zou, and Aviad Zuck · Tango: Distributed Data Structures over a Shared Log</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:83">文献 83</a></strong>　Mahesh Balakrishnan, Dahlia Malkhi, Vijayan Prabhakaran, Ted Wobber, Michael Wei, and John D. Davis · CORFU: A Shared Log Design for Flash Clusters</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:84">文献 84</a></strong>　Vasilis Gavrielatos, Antonios Katsarakis, and Vijay Nagarajan · Odyssey: the impact of modern hardware on strongly-consistent replication protocols</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:85">文献 85</a></strong>　Heidi Howard, Dahlia Malkhi, and Alexander Spiegelman · Flexible Paxos: Quorum Intersection Revisited</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:86">文献 86</a></strong>　Martin Kleppmann · Distributed Systems lecture notes</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:87">文献 87</a></strong>　Kyle Kingsbury · Call Me Maybe: Elasticsearch 1.5.0</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:88">文献 88</a></strong>　Heidi Howard and Jon Crowcroft · Coracle: Evaluating Consensus at the Internet Edge</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:89">文献 89</a></strong>　Tom Lianza and Chris Snook · A Byzantine failure in the real world</li>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:90">文献 90</a></strong>　Ivan Kelly · BookKeeper Tutorial</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 91–91</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch10/#fn:91">文献 91</a></strong>　Jack Vanlightly · Apache BookKeeper Insights Part 1 — External Consensus and Dynamic Membership</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

两位球迷先后刷新比分，后一人却读到更旧的结果。要排除这种现象，所有请求必须像在一份数据上生效，并且尊重实际已完成的先后。给聊天消息排号、抢注用户名和接替旧领导者，都需要说清哪些顺序必须得到所有人的承认。共识把这个要求落实为能在故障后继续使用的共同决定，再由共享日志和协调服务交给应用。

**四种“有序”分别允许你推断什么**

| 工具 | 能据此判断 | 仍不能只靠它判断 |
| --- | --- | --- |
| 带分片号的独立发号 | 来源不同也能避免重号 | 16 一定先于 17 发出 |
| Lamport 时间戳 | 已知的因果关系不会被排反 | 编号较小的消息一定导致了另一条 |
| 向量时钟 | 两个事件是否有依赖或互相并发 | 所有并发事件天然有唯一先后 |
| 线性一致的递增发号 | 前一请求已结束，后来发起的一定拿到更大号 | 两条业务操作的全部字段一起原子提交 |

## 三、按原文顺序梳理的 310 个知识点 {#study-points}

### 导言 {#read-10-0}

[回看原文 · 导言](https://ddia.vonng.com/ch10/)
{.study-source}

1. *背景* **开篇**　书中引用 1995 年版《人月神话》引出复杂性问题。
2. *支撑* **复制动机**　数据分布在多处可以容错，也带来先后不同的视图。
3. *支撑* **第一条路线**　让应用知道副本可能分歧，自行处理冲突。
4. *支撑* **第二条路线**　数据库对应用呈现更接近单份数据的行为。
5. *核心* **选择**　先看业务能否容忍短暂分歧和并发冲突，再看协调成本。
6. *支撑* **本章线索**　从单个对象的观察顺序走向发号、共同决定和实际协调服务。

### 线性一致性 {#read-10-1}

[回看原文 · 线性一致性](https://ddia.vonng.com/ch10/#sec_consistency_linearizability)
{.study-source}

7. *支撑* **单副本直觉**　有多个实际副本，用户仍像在访问同一个对象。
8. *核心* **[图 10-1](https://ddia.vonng.com/ch10/#fig_consistency_linearizability_0) · 先听再刷**　Aaliyah 看到了终场结果，立即告诉身边的 Bryce。
9. *支撑* **第二次请求**　Bryce 听完以后才发起刷新。
10. *支撑* **实际结果**　落后副本仍把比赛显示为尚未结束。
11. *支撑* **不合之处**　两次读取并未重叠，后一次退回已经过去的状态。
12. *支撑* **同时刷新的差别**　若两次请求同时进行，系统有更大空间安排先后。
13. *支撑* **核心标尺**　跨客户端的实际完成顺序也要得到尊重。

### 什么使系统具有线性一致性？ {#read-10-2}

[回看原文 · 什么使系统具有线性一致性？](https://ddia.vonng.com/ch10/#sec_consistency_lin_definition)
{.study-source}

14. *支撑* **[图 10-2](https://ddia.vonng.com/ch10/#fig_consistency_linearizability_1) · 横条**　每条横线从客户端发请求开始，到拿到回复结束。
15. *支撑* **初值**　x 从 0 变为 1。
16. *支撑* **全在之前**　写入还没开始就结束的读取只能见到 0。
17. *支撑* **全在之后**　写入已经完成后才开始的读取只能见到 1。
18. *支撑* **重叠区**　与写操作重叠的一次读取孤立来看可以得到 0 或 1。
19. *核心* **额外限制**　不能为每次重叠的读取单独随意选择结果。
20. *支撑* **[图 10-3](https://ddia.vonng.com/ch10/#fig_consistency_linearizability_2) · 观察传播**　A 已经返回 1，随后 B 才发起读取。
21. *支撑* **跨人约束**　即使写操作还在进行，B 也不能无缘无故再得到 0。
22. *支撑* **放置方法**　给每个操作在自己的横条内找一个生效点。
23. *支撑* **检查方法**　按点的先后从左往右执行，所有读数都要和当时的状态吻合。
24. *支撑* **条件更新**　CAS 成功要求当时的旧值与期望相等。
25. *支撑* **失败结果**　若值已变，CAS 返回失败，不能改变当前状态。
26. *支撑* **[图 10-4](https://ddia.vonng.com/ch10/#fig_consistency_linearizability_3) · 两次成功**　B 和 C 的条件更新各自找到了符合预期的时刻。
27. *支撑* **失败的D**　处理 D 的更新时，实际值已经与其预期不同。
28. *支撑* **读取变化**　C 可以先读到 1 再读到 2，因为中间有另一项修改。
29. *核心* **阴影错误**　A 已经读到 4 并返回，B 随后开始的最后一次读取却得到 2。
30. *支撑* **重叠不足**　虽然 B 和从 2 改到 4 的操作重叠，A 的观测已经排除了这个结果。
31. *支撑* **派生保证**　线性一致能够提供读己之写、单调读及相关因果读取保证。
32. *支撑* **检查难点**　需要同时考察许多客户端请求的时序。
33. *支撑* **术语辨别**　线性一致性常讨论单个对象，可串行化讨论跨多个对象的一组事务。
34. *核心* **结合要求**　严格可串行化同时保留事务串行等价与非重叠请求的实时次序。
35. *支撑* **名称注意**　顺序一致性另有含义，不能因名字相似直接代换。

### 依赖线性一致性 {#read-10-3}

[回看原文 · 依赖线性一致性](https://ddia.vonng.com/ch10/#sec_consistency_linearizability_usage)
{.study-source}

36. *支撑* **影响区分**　慢几秒才看见终场比分通常损失很小。
37. *核心* **关键情形**　若结果决定谁获得独占资源、是否满足唯一性或接下来读取哪个文件，旧数据可能直接导致错误。

### 锁定与领导者选举 {#read-10-4}

[回看原文 · 锁定与领导者选举](https://ddia.vonng.com/ch10/#locking-and-leader-election)
{.study-source}

38. *支撑* **单主要求**　同一份数据只能承认一个有效领导者。
39. *支撑* **锁的表示**　可让候选者争用同一个锁对象。
40. *核心* **成功含义**　两个竞争者不能各自在本地看到空闲后都获得同一项权利。
41. *背景* **工具选择**　ZooKeeper 配合 Curator 等可以提供构造锁和选举的能力。
42. *支撑* **栅栏联系**　还要防止旧持有者在失去授权后继续操作资源。
43. *背景* **数据库内部**　Oracle RAC 等共享存储系统也需要协调并发访问。

### 约束与唯一性保证 {#read-10-5}

[回看原文 · 约束与唯一性保证](https://ddia.vonng.com/ch10/#sec_consistency_uniqueness)
{.study-source}

44. *支撑* **用户名**　用户名或邮箱必须唯一对应一个账号时要处理并发注册。
45. *支撑* **文件名**　同一个目录里的同名创建也有类似冲突。
46. *核心* **空值比较**　可以把名字当作一个寄存器，仅在当前位置为空时写入用户 ID。
47. *支撑* **失败方**　先前已经有人成功占用，后来者应立即得到冲突。
48. *支撑* **可放宽场景**　有的业务允许暂时重名再协调，就不需要写入时立即决定。
49. *支撑* **数据库条件**　是否真有强制保证要看约束执行和底层隔离。

### 跨通道时序依赖 {#read-10-6}

[回看原文 · 跨通道时序依赖](https://ddia.vonng.com/ch10/#cross-channel-timing-dependencies)
{.study-source}

50. *支撑* **隐藏通信**　两名球迷的声音把第一次观察传给第二个人。
51. *支撑* **[图 10-5](https://ddia.vonng.com/ch10/#fig_consistency_transcoder) · 数据通道**　Web 服务器先把视频交给文件存储。
52. *支撑* **确认点**　等待文件写入报告成功。
53. *支撑* **通知通道**　随后把转码指令提交给消息队列。
54. *支撑* **大小动机**　视频可能有数十兆字节，消息中只传处理所需的引用更合适。
55. *核心* **竞态**　消息投递可能快于文件在副本之间的传播。
56. *支撑* **第五步**　转码器收到任务时读到旧视频，甚至发现文件尚不存在。
57. *支撑* **顺序证据**　转码指令是在文件写成功之后发出的，转码器的读取必然更晚。
58. *支撑* **保证**　如果文件读写线性一致，就不能忽略这次已经完成的创建。
59. *支撑* **另一条路**　若能显式携带版本依赖，接收者也可等到所需内容可见。
60. *支撑* **一般情形**　数据存储之外的推送也可能让应用察觉类似问题。

### 实现线性一致性系统 {#read-10-7}

[回看原文 · 实现线性一致性系统](https://ddia.vonng.com/ch10/#sec_consistency_implementing_linearizable)
{.study-source}

61. *支撑* **直接实现**　真正只有一个副本时容易提供单份数据的行为，却不具备副本容错。
62. *支撑* **单主潜力**　若读写都交给当前真正的领导者，可以构造线性一致操作。
63. *核心* **前提风险**　旧主自认为仍在任，或切换时丢失已确认修改，都可能破坏保证。
64. *支撑* **普通追随者**　直接让落后的追随者回答也可能读旧。
65. *支撑* **共识路线**　自动选举与安全交接可以防止冲突的历史获得承认。
66. *背景* **实现**　ZooKeeper 使用 Zab，etcd 使用 Raft。
67. *支撑* **接口差别**　同一个共识系统也可能为了性能提供较弱的读取。
68. *支撑* **多主问题**　两地可以先各自确认同键写入，之后才知道冲突。
69. *支撑* **无主问题**　仅靠读写法定人数还要面对正在传播的修改。
70. *支撑* **时间戳问题**　Cassandra、ScyllaDB 等依赖物理时间选择版本时还会受时钟误差影响。

### 线性一致性与仲裁 {#read-10-8}

[回看原文 · 线性一致性与仲裁](https://ddia.vonng.com/ch10/#sec_consistency_quorum_linearizable)
{.study-source}

71. *核心* **[图 10-6](https://ddia.vonng.com/ch10/#fig_consistency_leaderless) · 参数**　三份副本，写要求三份，读要求两份。
72. *支撑* **初态**　x 为 0，客户端打算改成 1。
73. *支撑* **传播途中**　暂时只有第一台收到新值。
74. *支撑* **A的读取**　两个响应里有一个新值，A 先返回 1。
75. *支撑* **B的读取**　A 结束后，B 询问的另两份仍为 0，返回 0。
76. *核心* **公式边界**　读集合必和完成的写集合相交，这笔写却还在进行。
77. *支撑* **违规依据**　A 已经观察到新值，后来的 B 不能再选旧状态。
78. *支撑* **读侧改法**　读者返回前同步修复足够多副本。
79. *支撑* **写侧改法**　写前先读法定人数，取得已见最大时间戳，再选择更大版本。
80. *支撑* **额外成本**　读写都可能增加网络交互。
81. *支撑* **操作范围**　普通寄存器的方案还不能直接提供完整的原子比较并设置。

### 线性一致性的代价 {#read-10-9}

[回看原文 · 线性一致性的代价](https://ddia.vonng.com/ch10/#sec_linearizability_cost)
{.study-source}

82. *支撑* **[图 10-7](https://ddia.vonng.com/ch10/#fig_consistency_cap_availability) · 断开的地区**　两个地区之间的通信断了，客户端仍能访问本地机器。
83. *支撑* **多主选择**　两地都继续提供本地写入和读取。
84. *支撑* **代价**　在联络恢复之前，一地看不到另一地已经完成的写入。
85. *支撑* **单主选择**　仍连得上领导者的客户端可以继续请求。
86. *核心* **隔离端**　无法联系领导者的地区若坚持线性一致，就必须拒绝或等待部分操作。
87. *支撑* **取舍位置**　具体受影响的是通信被隔开的请求路径。

### CAP 定理 {#read-10-10}

[回看原文 · CAP 定理](https://ddia.vonng.com/ch10/#the-cap-theorem)
{.study-source}

88. *背景* **历史**　分布式数据库领域在七十年代已认识到类似限制。
89. *背景* **传播**　CAP 在 Web 与 NoSQL 的讨论中广为人知。
90. *核心* **常见误读**　简单说任意三选二，会把无法由应用禁止的网络故障也当成可关闭的选项。
91. *支撑* **条件表达**　既然分区可能发生，应明确分区期间打算牺牲哪项保证。
92. *支撑* **一致性含义**　这里 C 特指线性一致，不能替代 ACID 中的业务一致性。
93. *支撑* **可用性含义**　形式定义比日常统计服务在线百分比严格。
94. *支撑* **范围局限**　定理只覆盖一种一致性与一类网络故障。
95. *背景* **实践观察**　书中引述 Google 数据，网络分区导致的事故占比不到 8%。
96. *支撑* **正常期间**　即便没有故障，为了取得强保证仍可能多等网络通信。
97. *支撑* **扩展视角**　PACELC 把正常时期的延迟取舍也纳入讨论。

### 线性一致性与网络延迟 {#read-10-11}

[回看原文 · 线性一致性与网络延迟](https://ddia.vonng.com/ch10/#linearizability-and-network-delays)
{.study-source}

98. *支撑* **单机类比**　多核读写共享内存时也会为性能允许较弱的可见性。
99. *支撑* **屏障代价**　想获得更强顺序需要付出约束执行的成本。
100. *支撑* **取舍动机**　现实系统常因为正常请求太慢而放松保证。
101. *核心* **网络关系**　消息延迟不可预测时，线性一致读写不能总是以纯本地速度完成。
102. *背景* **研究依据**　Attiya 与 Welch 等研究讨论线性一致的通信时间代价。

### ID 生成器和逻辑时钟 {#read-10-12}

[回看原文 · ID 生成器和逻辑时钟](https://ddia.vonng.com/ch10/#sec_consistency_logical)
{.study-source}

103. *支撑* **整数空间**　32 位无符号整数只能表示约 40 多亿个值，常使用 64 位编号。
104. *支撑* **[图 10-8](https://ddia.vonng.com/ch10/#fig_consistency_id_generator) · 聊天发号**　不同发送者通过同一个计数器给消息领取递增编号。
105. *支撑* **用户需求**　人们常希望回复排在它回答的消息之后。
106. *支撑* **本机实现**　原子递增可以让多个线程共享一份计数器。
107. *支撑* **重启风险**　计数器若只在内存里，重启后可能发出重复编号。
108. *支撑* **单点风险**　发号节点宕机可能影响所有依赖者。
109. *支撑* **吞吐限制**　大量请求集中在一个节点容易形成瓶颈。
110. *支撑* **地理距离**　跨地区领取号码也要付出网络等待。
111. *支撑* **分源办法**　两个节点一个发奇数、一个发偶数，或把分片号放进一部分位。
112. *核心* **16与17**　两个节点各有自己的进度，编号 16 的消息未必早于 17。
113. *支撑* **批量办法**　A 领 1 至 1,000，B 领 1,001 至 2,000。
114. *支撑* **顺序反例**　B 可能先发出 1,001，A 过一会儿才用掉较小的号码。
115. *支撑* **随机办法**　UUID 可以由不同节点独立产生。
116. *支撑* **代价**　随机编号更长，通常不能说明产生顺序。
117. *支撑* **高位时间**　把日历时间放在前部能提供大致按时间排列的效果。
118. *支撑* **解决同刻**　剩余位置可放分片号和本地递增数，或足够长的随机值。
119. *背景* **实例**　UUID 第 7 版、Snowflake、ULID、Hazelcast Flake 和 ObjectID 都体现利用时间信息的思路。
120. *核心* **时钟局限**　同步误差可能颠倒事件，近似有序未必尊重因果关系。

### 逻辑时钟 {#read-10-13}

[回看原文 · 逻辑时钟](https://ddia.vonng.com/ch10/#sec_consistency_timestamps)
{.study-source}

121. *支撑* **需求一**　编号要足够紧凑，便于携带和保存。
122. *支撑* **需求二**　需要一个全序来稳定排列消息。
123. *支撑* **需求三**　排列应当尊重已知的因果关系。
124. *核心* **无时间也可排序**　使用事件和消息就能维护这类顺序，无须准确 GPS 时间。
125. *支撑* **并发处理**　没有因果联系的事件可按统一规则决定显示先后。

### Lamport 时间戳 {#read-10-14}

[回看原文 · Lamport 时间戳](https://ddia.vonng.com/ch10/#lamport-timestamps)
{.study-source}

126. *核心* **组成**　每个节点持有一个计数器和一个唯一 ID。
127. *支撑* **本地生成**　每次发出新时间戳先推进计数器。
128. *支撑* **随消息传播**　把自己的计数值附在发送的消息上。
129. *支撑* **接收更新**　收到更大的计数就把自己推进到至少那个数。
130. *支撑* **[图 10-9](https://ddia.vonng.com/ch10/#fig_consistency_lamport_ts) · 两个起点**　Aaliyah 和 Caleb 都从 0 开始，未见过对方的消息。
131. *支撑* **第一次发出**　两人各自把自己的计数加到 1。
132. *支撑* **接收人**　Bryce 收到两条消息后知道进度至少为 1。
133. *支撑* **回复**　Bryce 发出回复时使用 2，排在刚才两条消息之后。
134. *核心* **比较顺序**　先按计数器从小到大，再按节点 ID 的字典序。
135. *支撑* **完整结果**　先是计数 1 的 Aaliyah，再是计数 1 的 Caleb，最后是计数 2 的 Bryce。
136. *支撑* **任意部分**　前两人的顺序来自 ID 规则，不能说 Caleb 必定看过 Aaliyah。

### 混合逻辑时钟 {#read-10-15}

[回看原文 · 混合逻辑时钟](https://ddia.vonng.com/ch10/#hybrid-logical-clocks)
{.study-source}

137. *支撑* **普通逻辑钟限制**　计数器距离真实时间有多远没有固定关系。
138. *支撑* **独立变化**　两台少有交流的机器可能积累截然不同的计数。
139. *支撑* **混合方案**　生成新值时同时考虑本地物理时间和见过的逻辑进度。
140. *核心* **回拨处理**　即使 NTP 把日历钟向后拨，新的混合时间戳也继续向前。
141. *支撑* **代价**　逻辑值可能略领先于本机物理时间。
142. *背景* **使用例子**　CockroachDB 使用混合逻辑时钟。

### Lamport/混合逻辑时钟 vs. 向量时钟 {#read-10-16}

[回看原文 · Lamport/混合逻辑时钟 vs. 向量时钟](https://ddia.vonng.com/ch10/#lamporthybrid-logical-clocks-vs-vector-clocks)
{.study-source}

143. *支撑* **单向结论**　事件有因果先后时，Lamport 编号按该顺序排列。
144. *核心* **逆向不成立**　看见两个不同计数，不能反推较大者一定看过较小者。
145. *支撑* **同计数例子**　图中两条计数同为 1 的独立消息可以确定相互并发。
146. *支撑* **向量代价**　为了区分更多依赖信息，要携带更多计数。
147. *支撑* **选择**　排序和识别冲突需要的证据不同。

### 线性一致的 ID 生成器 {#read-10-17}

[回看原文 · 线性一致的 ID 生成器](https://ddia.vonng.com/ch10/#sec_consistency_linearizable_id)
{.study-source}

148. *支撑* **时钟能力**　Lamport 和 HLC 只能保证新值排在已知依赖之后。
149. *核心* **实时要求**　即使两端没有通信，只要 A 已经结束而 B 才开始，B 的编号也应更大。
150. *支撑* **[图 10-10](https://ddia.vonng.com/ch10/#fig_consistency_permissions) · 第一步**　用户在笔记本上把公开账户改成私密。
151. *支撑* **第二步**　用户见到操作完成后，用手机上传只想给朋友看的照片。
152. *支撑* **信息断点**　照片库没读账户库的修改，可能使用落后的计数。
153. *支撑* **时间倒置**　照片时间戳小于权限变更时间戳。
154. *核心* **危险快照**　访客的快照落在两个编号之间，看得到新照片却只能读到旧的公开设置。
155. *支撑* **显式依赖**　上传前读权限可以补充信息，但每个写入入口都要做到。
156. *支撑* **设备局限**　在一台设备记住上次写入时间不能覆盖这次换设备。
157. *支撑* **统一发号**　用线性一致的时间戳让后一次上传必定排在权限变更之后。

### 实现线性一致的 ID 生成器 {#read-10-18}

[回看原文 · 实现线性一致的 ID 生成器](https://ddia.vonng.com/ch10/#implementing-a-linearizable-id-generator)
{.study-source}

158. *支撑* **直接方案**　由同一节点按请求逐个原子递增。
159. *支撑* **持久要求**　重启后不得从已经使用过的位置重新发号。
160. *支撑* **容错要求**　用安全的单主复制保留需要接管的进度。
161. *背景* **产品术语**　TiDB、TiKV 把这种服务称为时间戳预言机。
162. *核心* **预留上限**　将整批号码预留成功的记录先落盘并复制。
163. *支撑* **逐个发放**　仍由同一在任节点按请求次序分配。
164. *支撑* **提前续批**　一批快用尽时准备下一批。
165. *支撑* **故障恢复**　不确定哪些已经发出时跳过未能确定的旧批次，允许留下空号。
166. *支撑* **与分段区别**　多个节点拿不同批独立对外发号则失去共同次序。
167. *支撑* **跨区成本**　向固定地区领取编号会增加其他地区的等待。
168. *核心* **时钟路线**　Spanner 可依靠有界时钟及刻意等待来保持非重叠调用的先后。
169. *支撑* **必要条件**　真实时间必须在承诺的区间之内，普通本地时间戳没有这项保证。

### 使用逻辑时钟强制约束 {#read-10-19}

[回看原文 · 使用逻辑时钟强制约束](https://ddia.vonng.com/ch10/#enforcing-constraints-using-logical-clocks)
{.study-source}

170. *支撑* **竞争办法**　两人同时申请同名时，可以设想让逻辑时间戳较小的人获胜。
171. *支撑* **已知最小**　参与者只能比较自己已经收到的申请。
172. *核心* **未知消息**　无法排除网络里还滞留着一个更小的申请。
173. *支撑* **等待全部**　要直接排除这个可能，就得听过所有可能产生更小时间戳的节点。
174. *支撑* **故障矛盾**　只要一台无法回应，服务就无法宣布胜者。
175. *支撑* **问题转换**　需要在部分节点失联时仍能确定谁被承认。

### 共识 {#read-10-20}

[回看原文 · 共识](https://ddia.vonng.com/ch10/#sec_consistency_consensus)
{.study-source}

176. *支撑* **问题归纳**　要选谁当领导者、哪个请求取得名字、日志下一项写什么，都有共同裁决的部分。
177. *支撑* **本机与多机**　在同一 CPU 上可用原子指令，跨机器的难题是参与者可能失联。
178. *背景* **常见协议**　VSR、Paxos、Raft、Zab 都研究怎样在部分故障时保持一致。
179. *支撑* **故障模型**　常见数据库协议侧重崩溃与恢复。
180. *支撑* **更强假设**　BFT 协议考虑相互矛盾的消息，常要求异常参与者少于三分之一。
181. *核心* **FLP条件**　即使只允许一个进程崩溃，纯异步模型下也可能有一个执行始终不能决定。
182. *支撑* **限制对象**　不能保证每次终止，不意味着所有尝试都会失败。
183. *支撑* **实践办法**　可以在有利时序下依赖超时等机制取得进展。
184. *支撑* **安全底线**　在不利时序里宁可暂缓，也不应决定相互冲突的值。
185. *支撑* **思想联系**　这一分工对应第 9 章的安全性与活性。

### 共识的多面性 {#read-10-21}

[回看原文 · 共识的多面性](https://ddia.vonng.com/ch10/#sec_consistency_faces)
{.study-source}

186. *支撑* **一种决定**　从多个提议中选一个值，可用于竞争同一个锁。
187. *支撑* **一串决定**　多次决定接下来的日志条目构成共享历史。
188. *支撑* **提交决定**　原子提交还要遵守各参与者是否准备成功的限制。
189. *核心* **理解办法**　对照不同接口能借助什么共同决定来实现彼此。

### 单值共识 {#read-10-22}

[回看原文 · 单值共识](https://ddia.vonng.com/ch10/#single-value-consensus)
{.study-source}

190. *支撑* **选举例子**　各节点可提议自己的 ID 作为领导者。
191. *支撑* **并发竞争**　允许不同人同时提出不同的值。
192. *核心* **共同结果**　即使起点不同，已决定的参与者也必须得到同一个值。
193. *支撑* **不可反悔**　同一轮次不能先决定 A 后决定 B。
194. *支撑* **禁止凭空产生**　假如没人提议 C，就不能选出 C。
195. *支撑* **最终完成**　只保证不说错却永不回答并不够。
196. *支撑* **性质划分**　一致同意、完整性、有效性属于安全性，终止属于活性。
197. *支撑* **无故障简化**　指定一人决定很容易，问题在于他可能永久消失。
198. *支撑* **故障要求**　不能把等待某个永远不会回来的节点作为唯一办法。
199. *核心* **多数条件**　本章的典型协议需要严格多数能参与才能保证继续推进。
200. *支撑* **大规模中断**　超出容错范围可以停止决定，却不应因此得出矛盾结果。

### 比较并设置作为共识 {#read-10-23}

[回看原文 · 比较并设置作为共识](https://ddia.vonng.com/ch10/#compare-and-set-as-consensus)
{.study-source}

201. *支撑* **初态**　把共识用的寄存器设为空，候选值均非空。
202. *支撑* **竞争**　每位参与者都尝试仅在为空时写入自己的提议。
203. *支撑* **唯一成功**　第一个成功后，后续同样的条件都不再成立。
204. *支撑* **读取决定**　失败者读出寄存器里已经写好的值。
205. *核心* **前提**　这次 CAS 本身必须线性一致且能容错，不能让两份独立副本各自选一个。
206. *支撑* **反向联系**　借助共识确定操作次序也能构建此类条件更新。

### 共享日志作为共识 {#read-10-24}

[回看原文 · 共享日志作为共识](https://ddia.vonng.com/ch10/#sec_consistency_shared_logs)
{.study-source}

207. *支撑* **多次决定**　为持续更新的数据库只决定一个值不够，需要决定一串值。
208. *核心* **最终追加**　未崩溃的请求者最终能读到自己请求加入的值。
209. *支撑* **可靠传播**　已交付的条目不能从其他正确读者的未来历史中消失。
210. *支撑* **历史稳定**　重启后重新读取也应保留先前已交付的顺序。
211. *支撑* **前缀比较**　读者可以进度不同，却不能在同一段已交付历史里出现两个版本。
212. *支撑* **来源检查**　每个条目都来自某人曾发出的追加请求。
213. *支撑* **广播解释**　追加相当于广播，读到条目相当于交付。
214. *支撑* **日志到共识**　参与者各自追加提议，使用日志中第一项作为共同决定。
215. *支撑* **共识到日志**　每个位置单独决定要写进哪个值。
216. *支撑* **竞争失败**　若某提议没有取得当前位置，可继续尝试后续位置。
217. *核心* **故障切换**　只有单一领导者却无法自动接替时，领导者消失就会让日志失去进展。

### 获取并增加作为共识 {#read-10-25}

[回看原文 · 获取并增加作为共识](https://ddia.vonng.com/ch10/#fetch-and-add-as-consensus)
{.study-source}

218. *支撑* **CAS到计数**　先读当前值，再尝试以这个旧值为条件写回加一。
219. *支撑* **失败重读**　若别人先更新就重新读取和尝试。
220. *支撑* **性能差异**　争用很高时，反复失败的尝试可能比原生递增昂贵。
221. *支撑* **反向尝试**　让每位候选人对从零开始的计数器执行获取并增加。
222. *支撑* **胜者信息**　拿到零的人知道自己排第一。
223. *核心* **失败者信息**　拿到较大数字的人通常只知道自己没赢，不知道是谁赢。
224. *支撑* **两人特例**　双方先交换提议，拿到 1 的人知道胜者只能是对方。
225. *支撑* **共识数**　在书中讨论的这个模型里获取并增加的共识数为二。
226. *支撑* **能力差别**　CAS 和共享日志可以处理任意数量的提议者。

### 原子提交作为共识 {#read-10-26}

[回看原文 · 原子提交作为共识](https://ddia.vonng.com/ch10/#atomic-commitment-as-consensus)
{.study-source}

227. *支撑* **共同基础**　参与者要对事务结果一致、保持决定并按条件终止。
228. *核心* **更强限制**　提交必须获得所有必要参与者同意。
229. *支撑* **中止情况**　任一方拒绝，最终决定必须为中止。
230. *支撑* **顺利情况**　全部同意且没有故障，非平凡性要求真正提交。
231. *支撑* **通信困难**　超时等故障下即使没有明确拒绝也可能选择中止。
232. *支撑* **借助共识**　可把参与者的准备结果组织为可靠的共同决定。
233. *支撑* **反向思路**　候选者在一组法定人数节点上用本地 CAS 尝试认领空位置。
234. *支撑* **成功判据**　各分支都通过并原子提交，所写的值成为决定。
235. *支撑* **重试路径**　若原子提交中止，可用新事务重试。
236. *支撑* **前提区分**　能在故障后继续推进的原子提交能力与普通可能阻塞的 2PC 实现要分开看。

### 共识的实践 {#read-10-27}

[回看原文 · 共识的实践](https://ddia.vonng.com/ch10/#sec_consistency_total_order)
{.study-source}

237. *支撑* **实际对象**　许多系统需要的是连续的操作顺序。
238. *支撑* **工程选择**　Raft、Zab、Multi-Paxos 等都能围绕有序日志来理解。
239. *核心* **关注点**　看怎样在换主时延续已经确认的历史。

### 使用共享日志 {#read-10-28}

[回看原文 · 使用共享日志](https://ddia.vonng.com/ch10/#sec_consistency_smr)
{.study-source}

240. *支撑* **日志即输入**　让每项决定代表一次数据库操作。
241. *核心* **副本相同条件**　初始状态相同、输入顺序相同、执行确定，三者共同保证相同结果。
242. *支撑* **事件联系**　第 3 章的事件溯源也可根据有序事实重建状态。
243. *支撑* **流处理联系**　后续章节会利用可重复读取的日志更新派生数据。
244. *支撑* **抢占资源**　让同一用户名的申请按日志先后排列，最早有效申请取得它。
245. *支撑* **条件更新**　把比较条件与修改一起按序执行，即可确定成功与否。
246. *支撑* **重复利用**　一个共享日志可以承载很多次不同的决定。
247. *支撑* **主要限制**　本地副本的执行进度仍可能不同，读时还要决定等到哪里。

### 从单主复制到共识 {#read-10-29}

[回看原文 · 从单主复制到共识](https://ddia.vonng.com/ch10/#from-single-leader-replication-to-consensus)
{.study-source}

248. *支撑* **单主基础**　领导者能给日志条目排出一个次序。
249. *支撑* **手工局限**　依赖管理员等待和切换，很难满足自动持续进展。
250. *支撑* **表面循环**　选领导者看起来需要共识，而已有领导者才好组织共识。
251. *核心* **拆开问题**　先用更高纪元选出该轮唯一领导者，再由它组织后续追加。
252. *支撑* **旧主错觉**　不同纪元的两个节点可能都认为自己仍在任。
253. *支撑* **投票纪律**　已认可更新纪元的节点不能继续支持过期轮次的冲突请求。
254. *支撑* **每笔确认**　新领导者仍需把条目交给法定人数。
255. *核心* **交集作用**　选举和写入的法定人数有重叠，旧主就不能依靠一组完全不知情的节点继续决定。
256. *支撑* **两次选择**　一次决定由谁负责排序，另一次决定具体哪些条目得到承认。
257. *支撑* **与2PC区别**　共识中复制同一状态的节点通常只需要法定人数，跨片事务却有不同资源必须准备。

### 共识的微妙之处 {#read-10-30}

[回看原文 · 共识的微妙之处](https://ddia.vonng.com/ch10/#subtleties-of-consensus)
{.study-source}

258. *支撑* **共同结构**　先由选举授权，再把新条目同步给规定的法定人数。
259. *核心* **换主要求**　新主开展写入或强读前要掌握先前所有已确认的日志。
260. *支撑* **Raft策略**　选举时检查候选日志是否足够新。
261. *支撑* **Paxos策略**　也可让新领导者取得权限后先恢复必须保留的历史。
262. *支撑* **错误接替**　落后的节点直接开始写可能覆盖已经承认的条目。
263. *背景* **Kafka选项**　非同步副本选举可以加快部分场景的恢复，却有放弃已确认数据的风险。
264. *支撑* **未决情况**　旧主提过、尚未完成投票的内容要按协议另行处理。
265. *核心* **读取风险**　旧领导者只读自己的状态也可能把旧值交给用户。
266. *支撑* **强读路径**　书中以 etcd 联系法定人数核实领导权的方式说明线性一致读取。
267. *支撑* **成员变更**　有投票权的节点集合也是协议状态，加入退出需要安全处理。
268. *支撑* **维护情形**　新增地区、迁出旧机器都需要考虑成员交接。

### 共识的利弊 {#read-10-31}

[回看原文 · 共识的利弊](https://ddia.vonng.com/ch10/#pros-and-cons-of-consensus)
{.study-source}

269. *支撑* **验证必要**　有自动故障切换的单主系统也要处理共识问题。
270. *支撑* **实现风险**　使用成熟协议不代表实现和周边系统绝对正确。
271. *支撑* **三节点**　三台至少等两台，可以容忍一台不可用。
272. *支撑* **五节点**　五台至少等三台，可以容忍两台不可用。
273. *核心* **吞吐成本**　更多节点要共同维护同一段历史，增加成员不等于增加分片。
274. *支撑* **地域成本**　跨区法定人数会把长距离通信带进操作延迟。
275. *支撑* **隔离后果**　多数不可达时，少数端不能自行形成冲突的决定。
276. *支撑* **超时过长**　真实故障后接管缓慢。
277. *支撑* **超时过短**　偶发延迟也会触发选举。
278. *背景* **链路例子**　特定不稳定链路在某些 Raft 情形下就可能造成反复换主。
279. *支撑* **其他选择**　若不愿承担协调代价，需重新审视业务是否接受较弱复制保证。

### 协调服务 {#read-10-32}

[回看原文 · 协调服务](https://ddia.vonng.com/ch10/#sec_consistency_coordination)
{.study-source}

280. *支撑* **目标**　让另一个分布式系统中的节点共享少量协调状态。
281. *背景* **应用关系**　Kubernetes 依赖 etcd，Spark 和 Flink 的部分高可用配置使用 ZooKeeper。
282. *支撑* **数据规模**　协调数据通常小到可以保存在内存中。
283. *支撑* **持久要求**　体积小仍要写盘和复制以应对故障。
284. *支撑* **条件更新**　可使用原子比较与设置建立锁等抽象。
285. *核心* **编号用途**　日志顺序能产生用于防旧请求的栅栏令牌。
286. *支撑* **接口实例**　ZooKeeper 的 zxid、cversion 与 etcd 的修订号能表达相关进度。
287. *支撑* **心跳作用**　客户端通过持续会话让服务判断自己是否仍连接。
288. *支撑* **短暂断开**　TCP 断开不一定立刻使租约结束。
289. *支撑* **会话过期**　超过约定时限后才会清理相应临时记录。
290. *支撑* **订阅变化**　其他节点可以登记对某项数据变动的关注。
291. *支撑* **组合效果**　故障检测与变更通知让其他节点知道需要重新分配任务。

### 将工作分配给节点 {#read-10-33}

[回看原文 · 将工作分配给节点](https://ddia.vonng.com/ch10/#allocating-work-to-nodes)
{.study-source}

292. *支撑* **工作对象**　可以分配数据分片、领导权、后台任务或 Actor。
293. *支撑* **变动来源**　机器增加、退出和进程失效都会改变责任划分。
294. *核心* **协调方法**　用条件更新、临时记录、通知等原语组成分配流程。
295. *支撑* **库的作用**　Curator 等库把常见协调操作封装起来。
296. *支撑* **规模解耦**　数千个业务节点不必全部参与同一项共识投票。
297. *支撑* **常用组合**　三台或五台协调节点可以为许多其他节点保存分配信息。
298. *支撑* **数据边界**　大块业务内容仍放在业务系统中，协调服务只记录它们的位置或归属。

### 服务发现 {#read-10-34}

[回看原文 · 服务发现](https://ddia.vonng.com/ch10/#service-discovery)
{.study-source}

299. *支撑* **发现目标**　客户端先知道服务名称，还需要找到实际实例位置。
300. *支撑* **协调目录**　可以通过 ZooKeeper 或 Consul 等记录位置。
301. *支撑* **新鲜度取舍**　地址短时过期未必带来不可逆后果，客户端往往可以重新发现。
302. *支撑* **DNS选择**　因此服务发现并非所有读取都需要线性一致。
303. *核心* **观察者**　观察者维护自己的 ZooKeeper 副本却不进入投票集合。
304. *支撑* **读取代价**　观察者的本地结果可能陈旧。
305. *支撑* **扩展收益**　允许较弱读取能提高读吞吐，也使断开多数连接时一些查询仍可使用。

### 总结 {#read-10-35}

[回看原文 · 总结](https://ddia.vonng.com/ch10/#summary)
{.study-source}

306. *核心* **顺序问题**　单副本外观要求不同客户端也能承认已经完成的观察。
307. *支撑* **时间问题**　逻辑时钟可以尊重已知依赖，却不一定看到所有真实先后。
308. *支撑* **裁决问题**　共同决定可以表现为选择一个值、确认日志下一项或决定事务结果。
309. *支撑* **故障问题**　换主时必须保留此前已经确认的历史。
310. *支撑* **应用问题**　把确实需要强保证的少量决定交给共识，其他路径按其读取要求取舍。

## 四、逻辑关系 {#relations}

**线性一致与操作历史**

- 应用看见副本分歧并处理 `--对比-->` 系统用协调隐藏部分分歧
- 一人已经看见终场 `--递进-->` 告诉另一人 `--递进-->` 另一人才刷新 `--递进-->` 不能再回到赛中
- 操作区间内找生效点 `--递进-->` 按点排序 `--递进-->` 核对每次读取和条件写入
- 读与写重叠允许选择 `--对比-->` 其他已完成的读取会限制选择

**认领资源与跨通道依赖**

- 陈旧显示影响体验 `--对比-->` 陈旧裁决影响正确性
- 线性一致地认领锁 `--递进-->` 获得领导权 `--递进-->` 资源端识别过期授权
- 两个客户端分别先查后写 `--对比-->` 原子地检查空位并占用
- 上传已确认 `--递进-->` 队列投递指令 `--递进-->` 转码器读文件
- 消息传播快于副本复制 `--因果-->` 任务先到而文件不可见

**复制、仲裁与 CAP**

- 内部有共识协议 `--对比-->` 外部每一种读接口都提供强保证
- 一份先更新 `--因果-->` A 读到新值 `--因果-->` B 从另两份读出旧值
- 完成的写入集合有交集 `--对比-->` 进行中的写入未必覆盖任意读集合
- 继续在隔离侧回答可能读旧 `--对比-->` 拒绝或等待使部分请求不可用
- 发生分区时看一致性和可用性 `--对比-->` 正常时也要看一致性和延迟
- 加强跨节点顺序保证 `--因果-->` 部分请求必须等待通信

**发号与逻辑顺序**

- 不重复的号码 `--对比-->` 能够表达真实先后的号码
- 批量预分配 `--因果-->` 减少发号通信 `--因果-->` 号码大小与实际使用顺序脱节
- 保留因果顺序 `--并列-->` 为并发事件确定共同的排序
- 接收别人的进度 `--递进-->` 把本地计数推到较大值 `--递进-->` 下一次生成再递增

**时钟、权限与编号**

- 物理时钟提供时间参照 `--并列-->` 逻辑部分保持顺序
- 因果先后可以推出逻辑顺序 `--对比-->` 逻辑顺序不能反推出因果先后
- 笔记本修改权限 `--递进-->` 手机上传照片 `--递进-->` 相互独立的进度可能倒置 `--递进-->` 快照暴露旧权限
- 先持久记录批次上界 `--递进-->` 在任节点逐个分配 `--递进-->` 故障后越过旧预留范围
- 能给收到的事件排序 `--对比-->` 能确定排在前面的事件已经全部收到

**共识与共同决定**

- 纯异步且可能崩溃 `--因果-->` 不能要求确定性算法对所有调度都保证最终作出决定
- 始终不作冲突决定 `--并列-->` 在合适条件下最终完成
- 决定一个值 `--并列-->` 决定追加顺序 `--并列-->` 决定事务命运
- 一致同意 `--并列-->` 完整性 `--并列-->` 有效性 `--递进-->` 限制可以决定什么
- 足够多节点恢复通信 `--因果-->` 协议具备继续推进的条件
- 寄存器为空 `--递进-->` 第一次成功写入获胜 `--递进-->` 其他人读到同一个决定

**日志、计数器与原子提交**

- 日志首项可决定一个值 `--对比-->` 逐位置共识可形成共享日志
- 能选出第一个执行者 `--对比-->` 所有人能知道第一个执行者提议的值
- 共识选择一个提议 `--对比-->` 原子提交必须遵守全部参与者的表态

**选举、日志与成员变更**

- 相同初态 `--并列-->` 共享日志顺序 `--并列-->` 确定性执行 `--因果-->` 相同状态
- 更高任期获得多数支持 `--因果-->` 旧任期无法再取得足够新确认
- 选出新主 `--递进-->` 确认保留既有提交 `--递进-->` 安全对外服务
- 增加投票节点提高部分故障容忍度 `--对比-->` 每次共同决策要承担更多协调成本

**协调服务与服务发现**

- 心跳长期中断 `--因果-->` 会话到期 `--因果-->` 临时记录消失 `--因果-->` 其他参与者接到通知
- 少数协调节点决定归属 `--递进-->` 大量工作节点执行实际任务
- 注册服务位置 `--递进-->` 客户端发现地址 `--递进-->` 向业务实例发送实际请求
- 判断要保留的顺序 `--递进-->` 明确谁来决定 `--递进-->` 检查故障切换能否保留决定

## 五、易混淆点 {#mixups}

**线性一致与操作历史**

1. **两个人读到不同比分就一定违反线性一致性吗？**　要看读取和更新怎样重叠，能否排出一个尊重真实先后的顺序。 [回看](#read-10-1)
2. **写请求还没返回，别人为什么可以先看到 1？**　生效点可以在请求返回之前，只要之后的观察也能和这个点相容。 [回看](#read-10-2)
3. **线性一致为什么不保证一次事务里两次读取相同？**　两次独立读取之间可以有其他已生效写入，多语句隔离要另行约定。 [回看](#read-10-2)
4. **可串行化已经有了顺序，还缺什么？**　普通串行等价未必要求遵守所有非重叠事务的实时顺序。 [回看](#read-10-2)

**认领资源与跨通道依赖**

5. **有一致的锁服务就能省略栅栏吗？**　锁服务作出的决定还需要在真正被修改的资源处得到执行。 [回看](#read-10-4)
6. **先执行一次线性一致的查询，再单独写入够吗？**　两步间另一个客户端仍能抢先占用，检查与写入要组成一个有条件的整体。 [回看](#read-10-5)
7. **文件写完再发消息，程序顺序明明正确，为什么读不到？**　生产者等到的是存储的成功响应，消费者可能访问还没追到那个版本的另一份副本。 [回看](#read-10-6)

**复制、仲裁与 CAP**

8. **只读主库还会读错吗？**　路由若指到已经失去领导权的旧主，它可能给出过时答案。 [回看](#read-10-7)
9. **已经要求写三份，为什么还会倒退？**　写三份限定什么时候向写者报告成功，未禁止其他读者提前看见其中一份。 [回看](#read-10-8)
10. **发生分区时强一致系统的所有地区都要停吗？**　能安全完成操作的一侧仍可能继续，无法确认状态的那部分才面临取舍。 [回看](#read-10-9)
11. **CAP 中的 C 是借贷一定平衡吗？**　这里讨论跨副本的线性一致行为，借贷约束属于事务和应用规则。 [回看](#read-10-10)
12. **可以选择不允许网络分区发生吗？**　应用可以规定发生时如何响应，却不能保证现实网络永远连通。 [回看](#read-10-10)
13. **不发生网络故障就能免费得到线性一致吗？**　健康网络仍有往返延迟，强保证在正常负载下也有代价。 [回看](#read-10-11)

**发号与逻辑顺序**

14. **UUID 能避免重号，为什么聊天还要讨论时钟？**　唯一性解决区分两条消息，显示回复时还要尊重它依赖的消息。 [回看](#read-10-12)
15. **一个节点只发奇数，另一个发偶数，按整数排序有什么问题？**　发偶数的节点可能落后很多，数值上的前后不能说明真实发送次序。 [回看](#read-10-12)
16. **因果顺序自己就是全序吗？**　相互独立的事件可能没有因果先后，为它们安排顺序还需要额外规则。 [回看](#read-10-13)
17. **两人都生成 1 怎么还能区分？**　完整标记带有节点名，比较顺序由计数和节点名共同决定。 [回看](#read-10-14)

**时钟、权限与编号**

18. **HLC 看起来像日历时间，就等于全局准确时间吗？**　为了遵守已知依赖它可能走在物理钟前面，也不知道未收到的消息。 [回看](#read-10-15)
19. **为什么不统一用最短的时间戳？**　排消息只要有序，合并并发版本时却要知道双方有没有包含对方。 [回看](#read-10-16)
20. **照片库和权限库各自都按顺序写，为什么会有问题？**　用户的动作跨越两台设备，两套内部顺序未必共同反映他亲历的先后。 [回看](#read-10-17)
21. **允许跳号和保证单调冲突吗？**　前后严格增加不要求相邻差一，跳过不确定编号有助于避免重用。 [回看](#read-10-18)
22. **批量预留和给多台机器分别发号段为何结论不同？**　看谁实际决定下一位客户的号码，这里的发放顺序仍由一个在任节点管理。 [回看](#read-10-18)
23. **有全序就能立刻告诉用户抢注成功吗？**　还必须知道是否会有排得更早的申请在路上，不能只比较手头的值。 [回看](#read-10-19)

**共识与共同决定**

24. **FLP 已经说不可能，Raft 为什么还能工作？**　限制针对所有允许执行都保证终止，实际协议可在网络和调度恢复后重新推进。 [回看](#read-10-20)
25. **一致同意要求大家一开始提议相同吗？**　提议可以不同，必须一致的是最后决定。 [回看](#read-10-22)
26. **一个永远只返回常数的程序算共识吗？**　若没有人提议该值，它违反有效性。 [回看](#read-10-22)
27. **用进程内 CAS 能让多台电脑共同选主吗？**　每台电脑各有一份内存，解决这里的问题需要大家共同承认的同一对象。 [回看](#read-10-23)

**日志、计数器与原子提交**

28. **两台副本日志一样长才叫共同前缀吗？**　一台可以已经读得更远，要求是二者都读到的部分完全相同。 [回看](#read-10-24)
29. **先通知读者再改写前面的记录可行吗？**　读者已依据旧顺序作出决定，改写会违反仅追加性质。 [回看](#read-10-24)
30. **三个人都知道自己的编号，为什么不够？**　第二名只知道前面有人，未必知道另外哪一人最先执行以及他提议了什么。 [回看](#read-10-25)
31. **为了安全一律中止可以吗？**　这违反非平凡性，在全体同意且没有故障时必须能够提交。 [回看](#read-10-26)

**选举、日志与成员变更**

32. **有了共享日志就可以在副本执行时任意读本地时间吗？**　不同机器的时间值可能不同，执行同一条日志也会得出不同结果。 [回看](#read-10-28)
33. **有领导者为何还需要每次写都联系其他节点？**　它可能已经被替换却毫不知情，本地写成功不足以代表共同决定。 [回看](#read-10-29)
34. **换主时复制了全部已提交日志，那条还没投完票的请求怎么办？**　要根据具体协议恢复未决条目，不能把发出提议等同于已提交。 [回看](#read-10-30)
35. **只读请求不会改数据，为什么也涉及共识？**　如果声称返回最新值，回答者必须排除自己已经失去领导权的可能。 [回看](#read-10-30)
36. **把三节点改成四节点就能容忍两台掉线吗？**　四节点的严格多数仍需三台在线，允许掉线的仍只有一台。 [回看](#read-10-31)

**协调服务与服务发现**

37. **可以把所有业务文件放进协调服务吗？**　这里的设计面向少量关键状态，共识复制和内存容量都限制了大批数据的使用。 [回看](#read-10-32)
38. **管理几千个分片，协调集群也得有几千票吗？**　分片数是被管理对象数，投票节点只负责少量决定，两者可以相差很大。 [回看](#read-10-33)
39. **观察者知道最新领导者地址，就能代替领导者裁决吗？**　提供地址和获得投票授权是两回事，观察者本身不参与共识投票。 [回看](#read-10-34)
40. **回到两位球迷，最少需要确认什么事实？**　先确认第一位已经读到终场并完成请求，第二位在这之后才刷新，而且没有新的比分修改。 [回看](#read-10-35)

## 六、一句话总结 {#takeaway}

线性一致约束观察顺序，共识让各节点承认同一个决定。
