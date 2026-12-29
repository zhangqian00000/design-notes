# 第 13 章 · 流式系统的哲学

> 数据库只扣款一次，用户点了重试，为什么仍可能发生两次转账？
---

[中文原文](https://ddia.vonng.com/ch13/) [章节主旨](#main-idea) [易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 54 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch13/#sec_future_integration">数据集成</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#id442">通过衍生数据组合专用工具</a>　·　<a href="https://ddia.vonng.com/ch13/#id443">理解数据流</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_derived_vs_transactions">衍生数据与分布式事务</a>　·　<a href="https://ddia.vonng.com/ch13/#id335">全序的局限</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_capture_causality">排序事件以捕获因果关系</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_batch_streaming">批处理与流处理</a>　·　<a href="https://ddia.vonng.com/ch13/#id446">维护衍生状态</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_reprocessing">为应用演化而重新处理数据</a>　·　<a href="https://ddia.vonng.com/ch13/#id338">统一批处理与流处理</a></p>
<p><strong><a href="https://ddia.vonng.com/ch13/#sec_future_unbundling">分拆数据库</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#id447">组合使用数据存储技术</a>　·　<a href="https://ddia.vonng.com/ch13/#id340">创建索引</a>　·　<a href="https://ddia.vonng.com/ch13/#id341">一切的元数据库</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_unbundling_favor">让分拆行得通</a>　·　<a href="https://ddia.vonng.com/ch13/#id448">分拆式系统与集成式系统</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_dataflow">围绕数据流设计应用</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_dataflow_derivation">应用代码作为衍生函数</a>　·　<a href="https://ddia.vonng.com/ch13/#id344">分离应用代码与状态</a>　·　<a href="https://ddia.vonng.com/ch13/#id450">数据流：状态变更与应用代码的相互作用</a>　·　<a href="https://ddia.vonng.com/ch13/#id345">流处理器与服务</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_observing">观察衍生状态</a>　·　<a href="https://ddia.vonng.com/ch13/#id451">物化视图与缓存</a>　·　<a href="https://ddia.vonng.com/ch13/#id347">有状态、可离线的客户端</a>　·　<a href="https://ddia.vonng.com/ch13/#id348">将状态变更推送给客户端</a>　·　<a href="https://ddia.vonng.com/ch13/#id349">端到端事件流</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_read_events">读也是事件</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_unbundled_multi_shard">多分片数据处理</a></p>
<p><strong><a href="https://ddia.vonng.com/ch13/#sec_future_correctness">追求正确性</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#sec_future_end_to_end">数据库的端到端原则</a>　·　<a href="https://ddia.vonng.com/ch13/#id353">恰好一次执行操作</a>　·　<a href="https://ddia.vonng.com/ch13/#id354">抑制重复</a>　·　<a href="https://ddia.vonng.com/ch13/#%E4%BE%8B-13-1-%E4%BB%8E%E4%B8%80%E4%B8%AA%E8%B4%A6%E6%88%B7%E5%90%91%E5%8F%A6%E4%B8%80%E4%B8%AA%E8%B4%A6%E6%88%B7%E9%9D%9E%E5%B9%82%E7%AD%89%E5%9C%B0%E8%BD%AC%E8%B4%A6">例 13-1. 从一个账户向另一个账户非幂等地转账</a>　·　<a href="https://ddia.vonng.com/ch13/#id355">唯一标识请求</a>　·　<a href="https://ddia.vonng.com/ch13/#%E4%BE%8B-13-2-%E4%BD%BF%E7%94%A8%E5%94%AF%E4%B8%80-id-%E6%8A%91%E5%88%B6%E9%87%8D%E5%A4%8D%E8%AF%B7%E6%B1%82">例 13-2. 使用唯一 ID 抑制重复请求</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_e2e_argument">端到端原则</a>　·　<a href="https://ddia.vonng.com/ch13/#id357">在数据系统中应用端到端思维</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_constraints">强制约束</a>　·　<a href="https://ddia.vonng.com/ch13/#id452">唯一性约束需要共识</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_uniqueness_log">基于日志的消息传递中的唯一性</a>　·　<a href="https://ddia.vonng.com/ch13/#id360">多分片请求处理</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_integrity">及时性与完整性</a>　·　<a href="https://ddia.vonng.com/ch13/#id453">数据流系统的正确性</a>　·　<a href="https://ddia.vonng.com/ch13/#id362">宽松解释约束</a>　·　<a href="https://ddia.vonng.com/ch13/#id454">避免协调的数据系统</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_verification">信任但验证</a>　·　<a href="https://ddia.vonng.com/ch13/#id455">面对软件缺陷时维护完整性</a>　·　<a href="https://ddia.vonng.com/ch13/#id364">不要盲信承诺</a>　·　<a href="https://ddia.vonng.com/ch13/#id365">为可审计性而设计</a>　·　<a href="https://ddia.vonng.com/ch13/#id456">再谈端到端原则</a>　·　<a href="https://ddia.vonng.com/ch13/#id366">可审计数据系统的工具</a></p>
<p><strong><a href="https://ddia.vonng.com/ch13/#id367">本章小结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#%E8%84%9A%E6%B3%A8">脚注</a>　·　<a href="https://ddia.vonng.com/ch13/#references">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 2 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch13/#fig_future_write_read_paths">图 13-1</a>　<a href="https://ddia.vonng.com/ch13/#fig_future_multi_shard">图 13-2</a></p>
</div>
</details>


**阅读说明**　每组知识点上方可回到对应原文，点击正文中的图表编号可对照原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 211 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>数据集成与事件顺序 · 34 组</summary>
  <div><ul>
<li><strong>圣托马斯·阿奎那</strong>　章首引自他在 1265 至 1274 年间写的《神学大全》，用航行谈工具与目的。 <a href="/design-notes/ddia/streaming-systems/#read-13-0">详解</a></li>
<li><strong>可靠性</strong>　遇到故障仍能完成预期工作。 <a href="/design-notes/ddia/streaming-systems/#read-13-0">详解</a></li>
<li><strong>可伸缩性</strong>　负载变化时，系统有办法应付。 <a href="/design-notes/ddia/streaming-systems/#read-13-0">详解</a></li>
<li><strong>可维护性</strong>　后续人员能理解、运行和改进系统。 <a href="/design-notes/ddia/streaming-systems/#read-13-0">详解</a></li>
<li><strong>事件驱动架构</strong>　让已经发生的事触发其他组件的后续工作。 <a href="/design-notes/ddia/streaming-systems/#read-13-0">详解</a></li>
<li><strong>数据集成</strong>　让分散在各处的数据按需要的形式到达各个使用者。 <a href="/design-notes/ddia/streaming-systems/#read-13-1">详解</a></li>
<li><strong>访问模式</strong>　应用写什么、怎么查、多久查一次等使用特点。 <a href="/design-notes/ddia/streaming-systems/#read-13-1">详解</a></li>
<li><strong>通用数据库</strong>　能应付许多日常需求，也有特别擅长和不擅长的负载。 <a href="/design-notes/ddia/streaming-systems/#read-13-1">详解</a></li>
<li><strong>OLTP</strong>　处理下单、记账之类短小读写的在线事务系统。 <a href="/design-notes/ddia/streaming-systems/#read-13-2">详解</a></li>
<li><strong>全文检索索引</strong>　按文中出现的词找出相关文档。 <a href="/design-notes/ddia/streaming-systems/#read-13-2">详解</a></li>
<li><strong>记录系统</strong>　保存业务事实的权威版本，其他表示可以从这里恢复。 <a href="/design-notes/ddia/streaming-systems/#read-13-2">详解</a></li>
<li><strong>衍生数据</strong>　经过转换、计算后得到的另一种表示。 <a href="/design-notes/ddia/streaming-systems/#read-13-2">详解</a></li>
<li><strong>数据流</strong>　数据从哪里产生、经过哪些变换、最后流向哪里。 <a href="/design-notes/ddia/streaming-systems/#read-13-3">详解</a></li>
<li><strong>CDC</strong>　变更数据捕获，把数据库中已经发生的变化送到外部。 <a href="/design-notes/ddia/streaming-systems/#read-13-3">详解</a></li>
<li><strong>双写</strong>　一个应用分别向两处提交同一更新。 <a href="/design-notes/ddia/streaming-systems/#read-13-3">详解</a></li>
<li><strong>全序</strong>　任意两个事件都能确定谁先谁后。 <a href="/design-notes/ddia/streaming-systems/#read-13-3">详解</a></li>
<li><strong>确定性</strong>　给定相同输入和初始状态，就能得到相同结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-3">详解</a></li>
<li><strong>幂等性</strong>　同一个操作执行多次，最终效果与只执行一次相同。 <a href="/design-notes/ddia/streaming-systems/#read-13-3">详解</a></li>
<li><strong>分布式事务</strong>　在多个参与者之间协调提交或中止。 <a href="/design-notes/ddia/streaming-systems/#read-13-4">详解</a></li>
<li><strong>互斥锁</strong>　让冲突操作不能同时占用同一资源。 <a href="/design-notes/ddia/streaming-systems/#read-13-4">详解</a></li>
<li><strong>两阶段提交</strong>　先询问各方能否提交，再通知最终决定，简称 2PC。 <a href="/design-notes/ddia/streaming-systems/#read-13-4">详解</a></li>
<li><strong>XA</strong>　让事务管理器协调不同资源的一套接口。 <a href="/design-notes/ddia/streaming-systems/#read-13-4">详解</a></li>
<li><strong>异步更新</strong>　主路径先完成，其他系统稍后跟进。 <a href="/design-notes/ddia/streaming-systems/#read-13-4">详解</a></li>
<li><strong>领导者</strong>　负责接收写入、给事件排队的节点。 <a href="/design-notes/ddia/streaming-systems/#read-13-5">详解</a></li>
<li><strong>分片</strong>　将不同数据交给不同分区处理。 <a href="/design-notes/ddia/streaming-systems/#read-13-5">详解</a></li>
<li><strong>多主复制</strong>　多个地点都能先接收本地写入，再互相同步。 <a href="/design-notes/ddia/streaming-systems/#read-13-5">详解</a></li>
<li><strong>全序广播</strong>　让参与者按相同次序交付同一组消息。 <a href="/design-notes/ddia/streaming-systems/#read-13-5">详解</a></li>
<li><strong>共识</strong>　多个节点就一个决定取得一致。 <a href="/design-notes/ddia/streaming-systems/#read-13-5">详解</a></li>
<li><strong>并发事件</strong>　彼此没有因果依赖的事件。 <a href="/design-notes/ddia/streaming-systems/#read-13-6">详解</a></li>
<li><strong>因果依赖</strong>　后一个动作建立在先前发生或已经看见的事实之上。 <a href="/design-notes/ddia/streaming-systems/#read-13-6">详解</a></li>
<li><strong>逻辑时间戳</strong>　用随事件推进的编号表达顺序。 <a href="/design-notes/ddia/streaming-systems/#read-13-6">详解</a></li>
<li><strong>元数据</strong>　为解释记录额外携带的编号、依赖等信息。 <a href="/design-notes/ddia/streaming-systems/#read-13-6">详解</a></li>
<li><strong>冲突解决</strong>　多种修改出现分歧后，按照规则合并或选择结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-6">详解</a></li>
<li><strong>不可逆副作用</strong>　已经发生且事后难以收回的外部动作，例如通知用户。 <a href="/design-notes/ddia/streaming-systems/#read-13-6">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>重新计算与演进 · 21 组</summary>
  <div><ul>
<li><strong>批处理</strong>　针对范围有限的一批输入计算结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-7">详解</a></li>
<li><strong>流处理</strong>　随着新事件持续到达，逐步更新计算结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-7">详解</a></li>
<li><strong>衍生状态</strong>　根据既有输入维护的、可供查询的结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-7">详解</a></li>
<li><strong>纯函数</strong>　结果只依赖输入，计算时不顺带修改外部世界。 <a href="/design-notes/ddia/streaming-systems/#read-13-8">详解</a></li>
<li><strong>副作用</strong>　计算之外发生的可观察变化。 <a href="/design-notes/ddia/streaming-systems/#read-13-8">详解</a></li>
<li><strong>算子</strong>　处理流水线中负责一项变换的步骤。 <a href="/design-notes/ddia/streaming-systems/#read-13-8">详解</a></li>
<li><strong>受管状态</strong>　由处理框架负责保存和故障恢复的中间结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-8">详解</a></li>
<li><strong>二级索引</strong>　提供主键之外的另一条查询路径。 <a href="/design-notes/ddia/streaming-systems/#read-13-8">详解</a></li>
<li><strong>重新处理</strong>　用已有数据重新运行计算，产出另一份结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-9">详解</a></li>
<li><strong>模式迁移</strong>　把数据从旧组织方式变成新方式。 <a href="/design-notes/ddia/streaming-systems/#read-13-9">详解</a></li>
<li><strong>双轨距</strong>　一段线路铺三条轨，宽窄两种列车各用其中两条。 <a href="/design-notes/ddia/streaming-systems/#read-13-9">详解</a></li>
<li><strong>BART</strong>　旧金山湾区的交通系统，轨距和美国大多数铁路不同。 <a href="/design-notes/ddia/streaming-systems/#read-13-9">详解</a></li>
<li><strong>渐进迁移</strong>　新旧结果并存，逐步把读取方切到新版本。 <a href="/design-notes/ddia/streaming-systems/#read-13-9">详解</a></li>
<li><strong>回退</strong>　新方案出问题时切回仍可用的旧方案。 <a href="/design-notes/ddia/streaming-systems/#read-13-9">详解</a></li>
<li><strong>Lambda架构</strong>　分别走历史批处理和近期流处理，再合并结果的早期思路。 <a href="/design-notes/ddia/streaming-systems/#read-13-10">详解</a></li>
<li><strong>Kappa架构</strong>　让历史和新事件经过同一套流处理逻辑。 <a href="/design-notes/ddia/streaming-systems/#read-13-10">详解</a></li>
<li><strong>重放</strong>　把保存的旧事件重新交给处理程序。 <a href="/design-notes/ddia/streaming-systems/#read-13-10">详解</a></li>
<li><strong>事件时间</strong>　被记录的事情实际发生的时刻。 <a href="/design-notes/ddia/streaming-systems/#read-13-10">详解</a></li>
<li><strong>处理时间</strong>　程序真正读到并处理这条记录的时刻。 <a href="/design-notes/ddia/streaming-systems/#read-13-10">详解</a></li>
<li><strong>Apache·Beam</strong>　描述批流计算的一套编程接口。 <a href="/design-notes/ddia/streaming-systems/#read-13-10">详解</a></li>
<li><strong>Flink与Dataflow</strong>　可以执行这类计算的运行系统。 <a href="/design-notes/ddia/streaming-systems/#read-13-10">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>数据库的组合与分拆 · 23 组</summary>
  <div><ul>
<li><strong>Unix</strong>　依靠文件、管道等通用约定组织小工具的操作系统。 <a href="/design-notes/ddia/streaming-systems/#read-13-11">详解</a></li>
<li><strong>关系模型</strong>　以关系组织数据，让用户描述想要的结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-11">详解</a></li>
<li><strong>SQL</strong>　关系数据库常用的声明式查询语言。 <a href="/design-notes/ddia/streaming-systems/#read-13-11">详解</a></li>
<li><strong>NoSQL运动</strong>　将更多数据模型与存储方式引入分布式在线系统的潮流。 <a href="/design-notes/ddia/streaming-systems/#read-13-11">详解</a></li>
<li><strong>物化视图</strong>　预先保存的查询结果，输入变化后要继续维护。 <a href="/design-notes/ddia/streaming-systems/#read-13-12">详解</a></li>
<li><strong>复制日志</strong>　记录数据库更新，供副本依次应用。 <a href="/design-notes/ddia/streaming-systems/#read-13-12">详解</a></li>
<li><strong>增量维护</strong>　只处理新变化影响的那部分结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-12">详解</a></li>
<li><strong>CREATE·INDEX</strong>　要求数据库为已有数据创建新索引的 SQL 命令。 <a href="/design-notes/ddia/streaming-systems/#read-13-13">详解</a></li>
<li><strong>初始快照</strong>　某个时点已经存在的全部数据。 <a href="/design-notes/ddia/streaming-systems/#read-13-13">详解</a></li>
<li><strong>追随者</strong>　从已有副本取得初始内容并持续接收后续写入的节点。 <a href="/design-notes/ddia/streaming-systems/#read-13-13">详解</a></li>
<li><strong>ETL</strong>　抽取、转换、加载，把来源数据整理后送到目标系统。 <a href="/design-notes/ddia/streaming-systems/#read-13-14">详解</a></li>
<li><strong>元数据库</strong>　这里把组织内许多系统及其数据流合起来看成一个大数据库。 <a href="/design-notes/ddia/streaming-systems/#read-13-14">详解</a></li>
<li><strong>联合数据库</strong>　在不同存储之上提供统一查询，也称多模存储。 <a href="/design-notes/ddia/streaming-systems/#read-13-14">详解</a></li>
<li><strong>外部数据封装器</strong>　PostgreSQL 接入外部数据源的一种机制。 <a href="/design-notes/ddia/streaming-systems/#read-13-14">详解</a></li>
<li><strong>Trino、Hoptimator与Xorq</strong>　原文列举的跨来源查询工具。 <a href="/design-notes/ddia/streaming-systems/#read-13-14">详解</a></li>
<li><strong>分拆数据库</strong>　将维护索引、视图等工作拆到能分别选用的组件中。 <a href="/design-notes/ddia/streaming-systems/#read-13-14">详解</a></li>
<li><strong>松散耦合</strong>　组件依靠稳定接口交流，不要求彼此同时在线或同步升级。 <a href="/design-notes/ddia/streaming-systems/#read-13-15">详解</a></li>
<li><strong>幂等写入</strong>　重复应用同一次更新时不会额外改变结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-15">详解</a></li>
<li><strong>消费者滞后</strong>　下游尚未读完来源已经保存的事件。 <a href="/design-notes/ddia/streaming-systems/#read-13-15">详解</a></li>
<li><strong>集成式系统</strong>　把多种能力放进同一产品并共同优化。 <a href="/design-notes/ddia/streaming-systems/#read-13-16">详解</a></li>
<li><strong>过早优化</strong>　需求尚不明确就为假定的性能问题固定设计。 <a href="/design-notes/ddia/streaming-systems/#read-13-16">详解</a></li>
<li><strong>Debezium</strong>　从多种数据库读取变更流的工具。 <a href="/design-notes/ddia/streaming-systems/#read-13-16">详解</a></li>
<li><strong>Kafka协议</strong>　许多事件流工具用于交换消息的通用协议。 <a href="/design-notes/ddia/streaming-systems/#read-13-16">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>应用代码与状态 · 24 组</summary>
  <div><ul>
<li><strong>VisiCalc</strong>　1979 年的电子表格软件，输入格一变，依赖它的公式会重算。 <a href="/design-notes/ddia/streaming-systems/#read-13-17">详解</a></li>
<li><strong>数据流编程</strong>　先写出各个结果依赖哪些输入，让系统在输入变化时安排更新。 <a href="/design-notes/ddia/streaming-systems/#read-13-17">详解</a></li>
<li><strong>SSTable与B树</strong>　两种可以按键的顺序组织数据、用于查找的结构。 <a href="/design-notes/ddia/streaming-systems/#read-13-18">详解</a></li>
<li><strong>衍生函数</strong>　规定如何从一组输入算出另一组数据。 <a href="/design-notes/ddia/streaming-systems/#read-13-18">详解</a></li>
<li><strong>倒排索引</strong>　从词反查包含它的文档。 <a href="/design-notes/ddia/streaming-systems/#read-13-18">详解</a></li>
<li><strong>词干提取与词形还原</strong>　把不同词形整理为更便于匹配的形式。 <a href="/design-notes/ddia/streaming-systems/#read-13-18">详解</a></li>
<li><strong>特征提取</strong>　从原始训练数据中找出模型使用的属性。 <a href="/design-notes/ddia/streaming-systems/#read-13-18">详解</a></li>
<li><strong>用户定义函数</strong>　由使用者提供、交给系统执行的计算代码。 <a href="/design-notes/ddia/streaming-systems/#read-13-18">详解</a></li>
<li><strong>无状态服务</strong>　本次请求结束后，无需由这台服务器记住下次请求所需的状态。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>持久状态</strong>　进程退出后仍需保留的数据。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>Kubernetes与Docker</strong>　原文用作专门部署和运行应用的工具示例。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>Mesos与YARN</strong>　负责集群资源和任务管理的系统。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>阿隆佐·邱奇</strong>　提出 lambda 演算的数学家，姓氏 Church 在这里还构成一个双关语。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>lambda演算</strong>　一种用函数表达计算的形式，原文强调其中没有可覆写变量。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>观察者模式</strong>　状态改变时主动通知关心它的代码。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>轮询</strong>　按一定间隔反复查询，看看值有没有变。 <a href="/design-notes/ddia/streaming-systems/#read-13-19">详解</a></li>
<li><strong>Actor</strong>　通过收发消息执行工作、维护自身状态的计算单元。 <a href="/design-notes/ddia/streaming-systems/#read-13-20">详解</a></li>
<li><strong>触发器</strong>　指定数据变化时自动运行的一段逻辑。 <a href="/design-notes/ddia/streaming-systems/#read-13-20">详解</a></li>
<li><strong>日志型消息代理</strong>　持久保存有顺序的记录，让消费者按位置读取。 <a href="/design-notes/ddia/streaming-systems/#read-13-20">详解</a></li>
<li><strong>流算子</strong>　读取一类事件，再输出另一类事件或状态更新的程序。 <a href="/design-notes/ddia/streaming-systems/#read-13-20">详解</a></li>
<li><strong>REST接口</strong>　通过网络发出请求并等待服务给出响应的常见接口形式。 <a href="/design-notes/ddia/streaming-systems/#read-13-21">详解</a></li>
<li><strong>RPC</strong>　像调用函数一样向远处服务发起一次请求。 <a href="/design-notes/ddia/streaming-systems/#read-13-21">详解</a></li>
<li><strong>订阅变更流</strong>　预先约定接收此后发生的数据变化。 <a href="/design-notes/ddia/streaming-systems/#read-13-21">详解</a></li>
<li><strong>流连接</strong>　按相关字段和时间条件把两路事件联系起来。 <a href="/design-notes/ddia/streaming-systems/#read-13-21">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>读写路径与终端 · 26 组</summary>
  <div><ul>
<li><strong>写路径</strong>　信息进入系统后，为将来查询提前做的工作。 <a href="/design-notes/ddia/streaming-systems/#read-13-22">详解</a></li>
<li><strong>读路径</strong>　请求到来后，为得到并返回结果所做的工作。 <a href="/design-notes/ddia/streaming-systems/#read-13-22">详解</a></li>
<li><strong>立即求值</strong>　输入一到就开始算。 <a href="/design-notes/ddia/streaming-systems/#read-13-22">详解</a></li>
<li><strong>惰性求值</strong>　等真正要用结果时才算。 <a href="/design-notes/ddia/streaming-systems/#read-13-22">详解</a></li>
<li><strong>AND</strong>　要求文档同时满足各项条件。 <a href="/design-notes/ddia/streaming-systems/#read-13-23">详解</a></li>
<li><strong>OR</strong>　若干备选条件命中其中之一即可。 <a href="/design-notes/ddia/streaming-systems/#read-13-23">详解</a></li>
<li><strong>grep</strong>　按模式逐段扫描文本的工具。 <a href="/design-notes/ddia/streaming-systems/#read-13-23">详解</a></li>
<li><strong>查询缓存</strong>　预存某些查询的答案，重复访问时可以直接取用。 <a href="/design-notes/ddia/streaming-systems/#read-13-23">详解</a></li>
<li><strong>有状态客户端</strong>　在终端保存模型和其他运行数据的应用。 <a href="/design-notes/ddia/streaming-systems/#read-13-24">详解</a></li>
<li><strong>本地优先软件</strong>　用户可以先读写设备上的数据，再与外部同步。 <a href="/design-notes/ddia/streaming-systems/#read-13-24">详解</a></li>
<li><strong>模型对象</strong>　客户端用来保存并展示业务信息的数据对象。 <a href="/design-notes/ddia/streaming-systems/#read-13-24">详解</a></li>
<li><strong>RSS</strong>　可通过定期拉取获取更新的订阅格式。 <a href="/design-notes/ddia/streaming-systems/#read-13-25">详解</a></li>
<li><strong>服务器发送事件</strong>　服务器可以通过持续的 HTTP 响应发送多次更新，浏览器提供 EventSource 接口。 <a href="/design-notes/ddia/streaming-systems/#read-13-25">详解</a></li>
<li><strong>WebSocket</strong>　浏览器和服务器能持续双向发送消息的连接。 <a href="/design-notes/ddia/streaming-systems/#read-13-25">详解</a></li>
<li><strong>断线追赶</strong>　重新联网后读取离线期间错过的变化。 <a href="/design-notes/ddia/streaming-systems/#read-13-25">详解</a></li>
<li><strong>React与Elm</strong>　根据状态变化更新用户界面的工具。 <a href="/design-notes/ddia/streaming-systems/#read-13-26">详解</a></li>
<li><strong>端到端事件流</strong>　让一台设备产生的修改经过后端处理，继续抵达另一台设备。 <a href="/design-notes/ddia/streaming-systems/#read-13-26">详解</a></li>
<li><strong>低延迟交互</strong>　本节所谓实时强调尽快反映变化。 <a href="/design-notes/ddia/streaming-systems/#read-13-26">详解</a></li>
<li><strong>随机访问</strong>　直接找到所需记录，避免从第一条开始顺序扫描。 <a href="/design-notes/ddia/streaming-systems/#read-13-27">详解</a></li>
<li><strong>读事件</strong>　把一次查询请求也表示为可传递的记录。 <a href="/design-notes/ddia/streaming-systems/#read-13-27">详解</a></li>
<li><strong>流表连接</strong>　用事件中的键查一张持续更新的表。 <a href="/design-notes/ddia/streaming-systems/#read-13-27">详解</a></li>
<li><strong>协同分区</strong>　让需要匹配的两边按同一规则分配到相应分片。 <a href="/design-notes/ddia/streaming-systems/#read-13-27">详解</a></li>
<li><strong>持续订阅</strong>　保留查询，让它将来还能匹配新变化。 <a href="/design-notes/ddia/streaming-systems/#read-13-27">详解</a></li>
<li><strong>Storm</strong>　提供分布式处理能力的流系统。 <a href="/design-notes/ddia/streaming-systems/#read-13-28">详解</a></li>
<li><strong>分布式RPC</strong>　让一次请求引发多处计算，再合并回答。 <a href="/design-notes/ddia/streaming-systems/#read-13-28">详解</a></li>
<li><strong>信誉评分</strong>　反欺诈时用于估计某个地址等信息是否可疑的信号。 <a href="/design-notes/ddia/streaming-systems/#read-13-28">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>正确性与重复请求 · 21 组</summary>
  <div><ul>
<li><strong>正确性</strong>　明确规定应用在正常和故障情况下哪些结果允许出现。 <a href="/design-notes/ddia/streaming-systems/#read-13-29">详解</a></li>
<li><strong>弱隔离</strong>　事务并发时允许出现某些相互影响的隔离级别。 <a href="/design-notes/ddia/streaming-systems/#read-13-29">详解</a></li>
<li><strong>Kyle·Kingsbury</strong>　用故障实验检查数据库实际行为的研究者。 <a href="/design-notes/ddia/streaming-systems/#read-13-29">详解</a></li>
<li><strong>Jepsen</strong>　用实验检验产品在故障中是否兑现一致性等承诺的工具和研究项目。 <a href="/design-notes/ddia/streaming-systems/#read-13-29">详解</a></li>
<li><strong>可串行化</strong>　并发事务的结果可以解释为某种逐个执行的顺序。 <a href="/design-notes/ddia/streaming-systems/#read-13-30">详解</a></li>
<li><strong>不可变记录</strong>　写下后保留原样，以便事后检查与重算。 <a href="/design-notes/ddia/streaming-systems/#read-13-30">详解</a></li>
<li><strong>恰好一次效果</strong>　发生重试后，处理结果仍与无故障执行一次相同，也叫等效一次。 <a href="/design-notes/ddia/streaming-systems/#read-13-31">详解</a></li>
<li><strong>操作ID</strong>　用来区分不同业务动作的编号。 <a href="/design-notes/ddia/streaming-systems/#read-13-31">详解</a></li>
<li><strong>栅栏机制</strong>　接任者开始工作后，阻止旧执行者继续修改受保护的状态。 <a href="/design-notes/ddia/streaming-systems/#read-13-31">详解</a></li>
<li><strong>重复抑制</strong>　识别重复到达的同一次操作，避免再次生效。 <a href="/design-notes/ddia/streaming-systems/#read-13-32">详解</a></li>
<li><strong>TCP</strong>　在一条连接上提供可靠有序字节传输的协议。 <a href="/design-notes/ddia/streaming-systems/#read-13-32">详解</a></li>
<li><strong>COMMIT</strong>　请求数据库正式提交当前事务的指令。 <a href="/design-notes/ddia/streaming-systems/#read-13-32">详解</a></li>
<li><strong>非幂等转账</strong>　每成功执行一遍，就会再移动一笔相同金额。 <a href="/design-notes/ddia/streaming-systems/#read-13-33">详解</a></li>
<li><strong>POST</strong>　常用来提交表单或发起操作的 HTTP 请求。 <a href="/design-notes/ddia/streaming-systems/#read-13-33">详解</a></li>
<li><strong>提交后重定向</strong>　Post/Redirect/Get 让正常提交后的页面刷新变成读取请求。 <a href="/design-notes/ddia/streaming-systems/#read-13-33">详解</a></li>
<li><strong>请求ID</strong>　从用户发起动作开始就伴随该动作的唯一标识。 <a href="/design-notes/ddia/streaming-systems/#read-13-34">详解</a></li>
<li><strong>UUID</strong>　可用于给不同操作分配独立编号的一种标识符。 <a href="/design-notes/ddia/streaming-systems/#read-13-34">详解</a></li>
<li><strong>隐藏表单字段</strong>　随表单一起发出、无需用户手填的数据项。 <a href="/design-notes/ddia/streaming-systems/#read-13-34">详解</a></li>
<li><strong>唯一性约束</strong>　由数据库保证某列或一组列的取值不能重复。 <a href="/design-notes/ddia/streaming-systems/#read-13-35">详解</a></li>
<li><strong>请求表</strong>　保存每次请求的编号、来源账户、目标账户和金额。 <a href="/design-notes/ddia/streaming-systems/#read-13-35">详解</a></li>
<li><strong>写偏差</strong>　并发事务各自看起来都检查通过，合起来却可能破坏规则。 <a href="/design-notes/ddia/streaming-systems/#read-13-35">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>端到端原则和约束 · 18 组</summary>
  <div><ul>
<li><strong>端到端原则</strong>　有些保证只有了解整个操作的应用两端共同参与才能完整实现。 <a href="/design-notes/ddia/streaming-systems/#read-13-36">详解</a></li>
<li><strong>Saltzer、Reed与Clark</strong>　1984 年提出端到端原则的三位作者。 <a href="/design-notes/ddia/streaming-systems/#read-13-36">详解</a></li>
<li><strong>校验和</strong>　用来检查数据传输或保存过程中是否发生变化的附加信息。 <a href="/design-notes/ddia/streaming-systems/#read-13-36">详解</a></li>
<li><strong>TLS</strong>　为通信双方之间的连接提供保护的协议。 <a href="/design-notes/ddia/streaming-systems/#read-13-36">详解</a></li>
<li><strong>认证</strong>　检查通信对方是否确为预期身份。 <a href="/design-notes/ddia/streaming-systems/#read-13-36">详解</a></li>
<li><strong>事务中止</strong>　放弃本次事务，使其未完成的修改不作为成功结果留下。 <a href="/design-notes/ddia/streaming-systems/#read-13-37">详解</a></li>
<li><strong>部分失效</strong>　整个请求中只有某些环节出错，其他步骤可能已经完成。 <a href="/design-notes/ddia/streaming-systems/#read-13-37">详解</a></li>
<li><strong>容错抽象</strong>　把大量故障情况归为少数可理解、可处理的结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-37">详解</a></li>
<li><strong>约束</strong>　数据在更新后必须满足的规则。 <a href="/design-notes/ddia/streaming-systems/#read-13-38">详解</a></li>
<li><strong>唯一标识</strong>　在规定范围内只能对应一个对象的名称或编号。 <a href="/design-notes/ddia/streaming-systems/#read-13-38">详解</a></li>
<li><strong>资源冲突</strong>　多个请求试图同时取得同一份有限资源。 <a href="/design-notes/ddia/streaming-systems/#read-13-38">详解</a></li>
<li><strong>共识决策</strong>　冲突出现时，各节点认同哪项请求获准。 <a href="/design-notes/ddia/streaming-systems/#read-13-39">详解</a></li>
<li><strong>Raft</strong>　在节点失效等情况下仍能维护共同日志、选出领导者的共识算法。 <a href="/design-notes/ddia/streaming-systems/#read-13-39">详解</a></li>
<li><strong>脑裂</strong>　不同节点都以为自己可以代表系统独立作决定。 <a href="/design-notes/ddia/streaming-systems/#read-13-39">详解</a></li>
<li><strong>同步协调</strong>　先和相关参与者取得一致，再给出不能反悔的结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-39">详解</a></li>
<li><strong>共享日志</strong>　多个消费者能够以相同顺序读取的消息记录。 <a href="/design-notes/ddia/streaming-systems/#read-13-40">详解</a></li>
<li><strong>哈希分片</strong>　由指定键的散列值决定消息归属。 <a href="/design-notes/ddia/streaming-systems/#read-13-40">详解</a></li>
<li><strong>输出流</strong>　处理完输入后写出接受、拒绝或其他结果的消息流。 <a href="/design-notes/ddia/streaming-systems/#read-13-40">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>跨分片转账与完整性 · 24 组</summary>
  <div><ul>
<li><strong>源账户</strong>　从这里付款，处理者负责检查可用余额。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>目标账户</strong>　接收付款的账户。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>手续费账户</strong>　单独记录手续费收入的账户。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>金额预留</strong>　先把已批准的款项占住，避免后续申请再次使用。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>出账事件</strong>　通知付款方完成一笔已经获准的付款。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>入账事件</strong>　要求收款一侧把对应金额记入账中。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>至少一次传递</strong>　保证应送的消息最终能到，恢复时可能重复。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>原子追加</strong>　单条输入要么进入日志，要么不进入，不留下半条指令。 <a href="/design-notes/ddia/streaming-systems/#read-13-41">详解</a></li>
<li><strong>严格可串行化</strong>　事务既像逐个执行，也遵守现实中已经完成和后来开始的先后关系。 <a href="/design-notes/ddia/streaming-systems/#read-13-42">详解</a></li>
<li><strong>及时性</strong>　用户能否看到所需要的最新状态。 <a href="/design-notes/ddia/streaming-systems/#read-13-42">详解</a></li>
<li><strong>完整性</strong>　记录没有丢失、损坏、凭空增加或互相矛盾。 <a href="/design-notes/ddia/streaming-systems/#read-13-42">详解</a></li>
<li><strong>线性一致性</strong>　让操作表现得像在调用与返回之间的某一时刻生效。 <a href="/design-notes/ddia/streaming-systems/#read-13-42">详解</a></li>
<li><strong>写后读一致性</strong>　写入者随后读取时能看到自己的修改。 <a href="/design-notes/ddia/streaming-systems/#read-13-42">详解</a></li>
<li><strong>CAP中的一致性</strong>　本节指线性一致性，关注读写在时间上的可见顺序。 <a href="/design-notes/ddia/streaming-systems/#read-13-42">详解</a></li>
<li><strong>原子提交</strong>　让一组参与者就共同提交或共同中止取得一致。 <a href="/design-notes/ddia/streaming-systems/#read-13-43">详解</a></li>
<li><strong>事件溯源</strong>　保留业务事件，并让当前状态由这些事件推导出来。 <a href="/design-notes/ddia/streaming-systems/#read-13-43">详解</a></li>
<li><strong>存储过程</strong>　在数据库中执行预先定义的一组处理步骤。 <a href="/design-notes/ddia/streaming-systems/#read-13-43">详解</a></li>
<li><strong>宽松约束</strong>　业务允许规则暂时被突破，但要求随后妥善修正。 <a href="/design-notes/ddia/streaming-systems/#read-13-44">详解</a></li>
<li><strong>超卖</strong>　接受的预订数量超过眼下可交付的资源。 <a href="/design-notes/ddia/streaming-systems/#read-13-44">详解</a></li>
<li><strong>透支</strong>　提取金额超过账户已有余额。 <a href="/design-notes/ddia/streaming-systems/#read-13-44">详解</a></li>
<li><strong>补偿性事务</strong>　通过一项新的业务操作处理先前产生的不合预期的后果。 <a href="/design-notes/ddia/streaming-systems/#read-13-44">详解</a></li>
<li><strong>避免协调</strong>　只在决定确实需要一致意见的地方安排同步等待。 <a href="/design-notes/ddia/streaming-systems/#read-13-45">详解</a></li>
<li><strong>异步跨区复制</strong>　各地先处理本地操作，再将更新传到其他地区。 <a href="/design-notes/ddia/streaming-systems/#read-13-45">详解</a></li>
<li><strong>局部事务</strong>　只在一个范围有限的组件中保证操作一起生效。 <a href="/design-notes/ddia/streaming-systems/#read-13-45">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>验证、审计与来源 · 20 组</summary>
  <div><ul>
<li><strong>系统模型</strong>　推理时约定哪些故障可能发生、哪些组件可以暂时信任。 <a href="/design-notes/ddia/streaming-systems/#read-13-46">详解</a></li>
<li><strong>fsync</strong>　要求系统把文件修改同步到持久存储的操作。 <a href="/design-notes/ddia/streaming-systems/#read-13-46">详解</a></li>
<li><strong>静默损坏</strong>　数据已经变化，却没有同时出现明显的报错。 <a href="/design-notes/ddia/streaming-systems/#read-13-46">详解</a></li>
<li><strong>外键</strong>　要求记录引用的目标符合指定的关联规则。 <a href="/design-notes/ddia/streaming-systems/#read-13-47">详解</a></li>
<li><strong>ACID中的一致性</strong>　事务从满足业务规则的状态出发，完成后仍满足这些规则。 <a href="/design-notes/ddia/streaming-systems/#read-13-47">详解</a></li>
<li><strong>软件缺陷窗口</strong>　出现错误行为到被发现并修复之间，数据可能已受影响的时期。 <a href="/design-notes/ddia/streaming-systems/#read-13-47">详解</a></li>
<li><strong>审计</strong>　有计划地检查数据和操作能否对得上。 <a href="/design-notes/ddia/streaming-systems/#read-13-48">详解</a></li>
<li><strong>HDFS</strong>　分布式文件系统，原文用它说明大规模存储如何主动检查文件。 <a href="/design-notes/ddia/streaming-systems/#read-13-48">详解</a></li>
<li><strong>Amazon·S3</strong>　原文列举的对象存储服务。 <a href="/design-notes/ddia/streaming-systems/#read-13-48">详解</a></li>
<li><strong>自我验证</strong>　让系统持续核查自身完整性，也叫自我审计。 <a href="/design-notes/ddia/streaming-systems/#read-13-48">详解</a></li>
<li><strong>数据溯源</strong>　追查一份结果来自哪些输入、经由哪些步骤产生。 <a href="/design-notes/ddia/streaming-systems/#read-13-49">详解</a></li>
<li><strong>可审计性</strong>　事后能凭留下的证据解释并核对系统做过的事。 <a href="/design-notes/ddia/streaming-systems/#read-13-49">详解</a></li>
<li><strong>冗余计算</strong>　额外运行一条计算流程，用来比较结果。 <a href="/design-notes/ddia/streaming-systems/#read-13-49">详解</a></li>
<li><strong>时间旅行式调试</strong>　用历史输入和相应版本的逻辑重建过去的执行情况。 <a href="/design-notes/ddia/streaming-systems/#read-13-49">详解</a></li>
<li><strong>端到端完整性检查</strong>　从源头输入一直核对到最终产物，把中途的转换也放进检查范围。 <a href="/design-notes/ddia/streaming-systems/#read-13-50">详解</a></li>
<li><strong>独立审计表</strong>　在业务表之外另记变更，便于日后查阅。 <a href="/design-notes/ddia/streaming-systems/#read-13-51">详解</a></li>
<li><strong>硬件安全模块</strong>　用于保管密钥和执行签名等操作的专用设备。 <a href="/design-notes/ddia/streaming-systems/#read-13-51">详解</a></li>
<li><strong>共享账本</strong>　多方能够核对的一组追加记录，原文举出 Bitcoin 和 Ethereum。 <a href="/design-notes/ddia/streaming-systems/#read-13-51">详解</a></li>
<li><strong>默克尔树</strong>　用分层汇总记录摘要的方式帮助核对数据。 <a href="/design-notes/ddia/streaming-systems/#read-13-51">详解</a></li>
<li><strong>证书透明性</strong>　通过公开可检查的日志记录证书信息的一种做法。 <a href="/design-notes/ddia/streaming-systems/#read-13-51">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:1">文献 1</a></strong>　Rachid Belaid · Postgres Full-Text Search is Good Enough!</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:2">文献 2</a></strong>　Philippe Ajoux, Nathan Bronson, Sanjeev Kumar, Wyatt Lloyd, and Kaushik Veeraraghavan · Challenges to Adopting Stronger Consistency at Scale</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:3">文献 3</a></strong>　Pat Helland and Dave Campbell · Building on Quicksand</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:4">文献 4</a></strong>　Jessica Kerr · Provenance and Causality in Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:5">文献 5</a></strong>　Jay Kreps · The Log: What Every Software Engineer Should Know About Real-Time Data’s Unifying Abstraction</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:6">文献 6</a></strong>　Pat Helland · Life Beyond Distributed Transactions: An Apostate’s Opinion</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:7">文献 7</a></strong>　Lionel A. Smith · The Broad Gauge Story</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:8">文献 8</a></strong>　Jacqueline Xu · Online Migrations at Scale</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:9">文献 9</a></strong>　Flavio Santos and Robert Stephenson · Changing the Wheels on a Moving Bus — Spotify’s Event Delivery Migration</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:10">文献 10</a></strong>　Molly Bartlett Dishman and Martin Fowler · Agile Architecture</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:11">文献 11</a></strong>　Nathan Marz and James Warren · Big Data: Principles and Best Practices of Scalable Real-Time Data Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:12">文献 12</a></strong>　Jay Kreps · Questioning the Lambda Architecture</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:13">文献 13</a></strong>　Raul Castro Fernandez, Peter Pietzuch, Jay Kreps, Neha Narkhede, Jun Rao, Joel Koshy, Dong Lin, Chris Riccomini, and Guozhang Wang · Liquid: Unifying Nearline and Offline Big Data Integration</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:14">文献 14</a></strong>　Dennis M. Ritchie and Ken Thompson · The UNIX Time-Sharing System</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:15">文献 15</a></strong>　Wes McKinney · The Road to Composable Data Systems: Thoughts on the Last 15 Years and the Future</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:16">文献 16</a></strong>　Eric A. Brewer and Joseph M. Hellerstein · CS262a: Advanced Topics in Computer Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:17">文献 17</a></strong>　Michael Stonebraker · The Case for Polystores</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:18">文献 18</a></strong>　Jennie Duggan, Aaron J. Elmore, Michael Stonebraker, Magda Balazinska, Bill Howe, Jeremy Kepner, Sam Madden, David Maier, Tim Mattson, and Stan Zdonik · The BigDAWG Polystore System</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:19">文献 19</a></strong>　David B. Lomet, Alan Fekete, Gerhard Weikum, and Mike Zwilling · Unbundling Transaction Services in the Cloud</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:20">文献 20</a></strong>　Martin Kleppmann and Jay Kreps · Kafka, Samza and the Unix Philosophy of Distributed Data</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:21">文献 21</a></strong>　John Hugg · Winning Now and in the Future: Where Volt Active Data Shines</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:22">文献 22</a></strong>　Felienne Hermans · Spreadsheets Are Code</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:23">文献 23</a></strong>　Dan Bricklin and Bob Frankston · VisiCalc: Information from Its Creators</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:24">文献 24</a></strong>　D. Sculley, Gary Holt, Daniel Golovin, Eugene Davydov, Todd Phillips, Dietmar Ebner, Vinay Chaudhary, and Michael Young · Machine Learning: The High-Interest Credit Card of Technical Debt</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:25">文献 25</a></strong>　Peter Bailis, Alan Fekete, Michael J. Franklin, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · Feral Concurrency Control: An Empirical Investigation of Modern Application Integrity</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:26">文献 26</a></strong>　Guy Steele · Re: Need for Macros (Was Re: Icon)</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:27">文献 27</a></strong>　Ben Stopford · Microservices in a Streaming World</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:28">文献 28</a></strong>　Adam Bellemare · Building Event-Driven Microservices, 2nd Edition</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:29">文献 29</a></strong>　Christian Posta · Why Microservices Should Be Event Driven: Autonomy vs Authority</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:30">文献 30</a></strong>　Alex Feyerke · Designing Offline-First Web Apps</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–59</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:31">文献 31</a></strong>　Martin Kleppmann · Turning the Database Inside-out with Apache Samza.</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:32">文献 32</a></strong>　Sebastian Burckhardt, Daan Leijen, Jonathan Protzenko, and Manuel Fähndrich · Global Sequence Protocol: A Robust Abstraction for Replicated Shared State</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:33">文献 33</a></strong>　Evan Czaplicki and Stephen Chong · Asynchronous Functional Reactive Programming for GUIs</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:34">文献 34</a></strong>　Eno Thereska, Damian Guy, Michael Noll, and Neha Narkhede · Unifying Stream Processing and Interactive Queries in Apache Kafka</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:35">文献 35</a></strong>　Frank McSherry · Dataflow as Database</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:36">文献 36</a></strong>　Peter Alvaro · I See What You Mean</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:37">文献 37</a></strong>　Nathan Marz · Trident: A High-Level Abstraction for Realtime Computation</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:38">文献 38</a></strong>　Edi Bice · Low Latency Web Scale Fraud Prevention with Apache Samza, Kafka and Friends</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:39">文献 39</a></strong>　Charity Majors · The Accidental DBA</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:40">文献 40</a></strong>　Arthur J. Bernstein, Philip M. Lewis, and Shiyong Lu · Semantic Conditions for Correctness at Different Isolation Levels</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:41">文献 41</a></strong>　Sudhir Jorwekar, Alan Fekete, Krithi Ramamritham, and S. Sudarshan · Automating the Detection of Snapshot Isolation Anomalies</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:42">文献 42</a></strong>　Kyle Kingsbury · Jepsen: Distributed Systems Safety Research</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:43">文献 43</a></strong>　Michael Jouravlev · Redirect After Post</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:44">文献 44</a></strong>　Jerome H. Saltzer, David P. Reed, and David D. Clark · End-to-End Arguments in System Design</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:45">文献 45</a></strong>　Peter Bailis, Alan Fekete, Michael J. Franklin, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · Coordination Avoidance in Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:46">文献 46</a></strong>　Alex Yarmula · Strong Consistency in Manhattan</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:47">文献 47</a></strong>　Martin Kleppmann, Alastair R. Beresford, and Boerge Svingen · Online Event Processing: Achieving consistency where distributed transactions have failed</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:48">文献 48</a></strong>　Jim Gray · The Transaction Concept: Virtues and Limitations</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:49">文献 49</a></strong>　Hector Garcia-Molina and Kenneth Salem · Sagas</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:50">文献 50</a></strong>　Annamalai Gurusami and Daniel Price · Bug #73170: Duplicates in Unique Secondary Index Because of Fix of Bug#68021</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:51">文献 51</a></strong>　Gary Fredericks · Postgres Serializability Bug</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:52">文献 52</a></strong>　Xiao Chen · HDFS DataNode Scanners and Disk Checker Explained</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:53">文献 53</a></strong>　Daniel Persson · How does Ceph scrubbing work?</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:54">文献 54</a></strong>　Jay Kreps · Getting Real About Distributed System Reliability</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:55">文献 55</a></strong>　Martin Fowler · The LMAX Architecture</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:56">文献 56</a></strong>　Sam Stokes · Move Fast with Confidence</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:57">文献 57</a></strong>　Ralph C. Merkle · A Digital Signature Based on a Conventional Encryption Function</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:58">文献 58</a></strong>　Ben Laurie · Certificate Transparency</li>
<li><strong><a href="https://ddia.vonng.com/ch13/#fn:59">文献 59</a></strong>　Mark D. Ryan · Enhanced Certificate Transparency and End-to-End Encrypted Mail</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

用户点一次转账，网络却可能把这次操作变成两笔交易。要判断哪里出了错，先画清哪些地方接收原始写入，哪些地方只根据这些写入更新自己的结果。保留事件及其依赖，既能让新旧系统并行演进，也能在失败后重新计算。接下来要分别回答数据多快可见、一笔钱会不会算错，最后还要能拿出记录核对这两个承诺。

**同一笔转账，分别检查什么**

| 观察到的现象 | 先查哪一处 | 要弄清的问题 |
| --- | --- | --- |
| 提交后连接断开 | 首次提交的请求编号 | 重试会不会让 4321 号账户再付 11 美元 |
| 付款方先看到扣款 | 收款侧的处理进度 | 入账事件在途中，还是已经丢失 |
| 收款侧收到两次通知 | 入账记录中的请求编号 | 同一笔钱是否只加了一次 |
| 很久以后两边仍然对不上 | 原始指令、审批记录和各账户流水 | 从哪一步起，实际结果偏离了应有结果 |

## 三、按原文顺序梳理的 371 个知识点 {#study-points}

### 导言 {#read-13-0}

[回看原文 · 导言](https://ddia.vonng.com/ch13/)
{.study-source}

1. *背景* **船长的任务**　船只保持完好是为了出航，评判系统也要回到它服务的目的。
2. *支撑* **回到设计目标**　第 2 章的三个要求在本章成为检验组合方案的标准。
3. *支撑* **已有手段**　复制可以容忍故障，分片分担负载，抽象让实现更容易调整。
4. *核心* **作者的立场**　本章以事件流为中心提出一条设计思路，读者需要判断它在自己场景中的代价。

### 数据集成 {#read-13-1}

[回看原文 · 数据集成](https://ddia.vonng.com/ch13/#sec_future_integration)
{.study-source}

5. *支撑* **存取问题**　仅说先存后取，还不足以决定如何设计数据库。
6. *支撑* **方案差异**　索引结构、数据模型和复制方式都提供了不同选择。
7. *支撑* **工具取舍**　一种产品很难同时在每种使用方式下表现出色。
8. *背景* **选型偏差**　供应商往往更愿介绍适合自己的场景。
9. *核心* **第二道难题**　即便知道每种工具各有所长，同一应用的多种需求仍可能要求组合使用它们。

### 通过衍生数据组合专用工具 {#read-13-2}

[回看原文 · 通过衍生数据组合专用工具](https://ddia.vonng.com/ch13/#id442)
{.study-source}

10. *支撑* **简单搜索**　PostgreSQL 内置的全文检索有时已经够用。
11. *支撑* **复杂检索**　对搜索有更高要求时，可交给专用检索工具。
12. *核心* **角色分工**　搜索系统善于按词找文档，权威记录通常仍保存在事务数据库。
13. *支撑* **新增去向**　相同变更还可用来计算分析指标、优化排名或训练推荐系统。
14. *支撑* **通知**　变化本身也可能触发给用户发送消息的动作。
15. *支撑* **维护成本**　每多一种表示，就多出一条需要保证数据正确到达的路径。

### 理解数据流 {#read-13-3}

[回看原文 · 理解数据流](https://ddia.vonng.com/ch13/#id443)
{.study-source}

16. *核心* **先找写入口**　为每种副本标清谁可以直接修改它。
17. *支撑* **传播路径**　一种方案是先写记录系统，再把提交的更新传给搜索系统。
18. *支撑* **单向限制**　这时搜索索引只接收数据库派生的变更。
19. *支撑* **并发双写**　两名写入者都成功，也可能在两个系统中以相反顺序覆盖同一个值。
20. *支撑* **永久分歧**　若此后没有新写入或校正，等待再久也不会自动对齐。
21. *核心* **共同顺序**　先约定写入顺序，再按该顺序更新每种表示，能消除这类分歧。
22. *支撑* **排序位置**　顺序由哪个组件确定可以选择，关键是其他组件遵守同一决定。
23. *支撑* **故障恢复**　确定性便于重算，幂等性便于重试已经做过的步骤。

### 衍生数据与分布式事务 {#read-13-4}

[回看原文 · 衍生数据与分布式事务](https://ddia.vonng.com/ch13/#sec_future_derived_vs_transactions)
{.study-source}

24. *支撑* **共同目标**　两类方案都要解决顺序以及部分操作失败以后怎么办。
25. *支撑* **排序办法**　事务可以用锁安排冲突写入，衍生系统按日志位置处理。
26. *支撑* **失败办法**　事务可以中止，日志系统可以从已有位置按确定规则重试。
27. *核心* **观察时刻**　同步事务提交后通常可读到新状态，异步索引在同一时刻可能仍是旧的。
28. *支撑* **有限范围**　在参与者和成本可控时，分布式事务有成功经验。
29. *支撑* **跨产品困难**　XA 的性能和容错局限之外，推广新协议还得让许多现有工具配合。
30. *支撑* **设计责任**　选用日志集成时要明确怎样处理暂时陈旧的结果。

### 全序的局限 {#read-13-5}

[回看原文 · 全序的局限](https://ddia.vonng.com/ch13/#id335)
{.study-source}

31. *支撑* **单主的便利**　小系统常能让一个节点为所有变更排序。
32. *核心* **吞吐瓶颈**　如果所有事件都要经过一个领导者，它能处理的速度就限制了整体。
33. *支撑* **分片的代价**　每片内有序，不能据此比较不同分片的两次写入。
34. *支撑* **跨地域写入**　不同地区独立接收请求时，各地日志没有天然的统一顺序。
35. *支撑* **微服务边界**　独立服务各自保存状态，跨服务的先后关系需要另行传递。
36. *支撑* **离线输入**　设备本地先改、联网后同步，服务器和设备看到的顺序可能不同。
37. *支撑* **理论边界**　全序广播和共识可以互相用来实现对方，已有协议并不自动消除排序瓶颈。

### 排序事件以捕获因果关系 {#read-13-6}

[回看原文 · 排序事件以捕获因果关系](https://ddia.vonng.com/ch13/#sec_future_capture_causality)
{.study-source}

38. *支撑* **无关的事件**　没有先后依赖的事件，往往允许任选一种顺序。
39. *核心* **分手场景**　一位用户先解除与前任的好友关系，再发布仅好友可见的消息。
40. *支撑* **数据分开**　好友变更和新消息可能分别经过不同分片或服务。
41. *支撑* **到达颠倒**　通知服务先收到消息时，本地好友列表中可能仍有前任。
42. *支撑* **连接的实质**　发给谁取决于把消息和哪一个版本的好友关系相连。
43. *支撑* **外部后果**　即使稍后删掉列表中的前任，也无法保证对方没看到已发出的通知。
44. *支撑* **逻辑时钟**　可以在没有集中排序时提供比较顺序的依据，但还得传递元数据并处理迟到事件。
45. *支撑* **记录所见**　一种设想是把作决定时看到的状态记成有编号的事件。
46. *支撑* **引用依赖**　后来的写入可以携带这个编号，明确它基于哪一次观察。
47. *支撑* **合并的边界**　冲突解决能修正内部状态，却未必能撤销外部动作。
48. *背景* **开放问题**　如何低成本捕捉全部必要依赖，同时避免全局排序，仍有待探索。

### 批处理与流处理 {#read-13-7}

[回看原文 · 批处理与流处理](https://ddia.vonng.com/ch13/#sec_future_batch_streaming)
{.study-source}

49. *核心* **目标位置**　集成要关心每项数据在什么地方以何种形式可用。
50. *支撑* **不同产物**　搜索索引、推荐列表与聚合指标都可以由基础记录计算。
51. *支撑* **共同思路**　批和流都能表达从输入到输出的变换。
52. *支撑* **边界差异**　批任务面对有限输入，流任务通常无法等到全部输入到齐。

### 维护衍生状态 {#read-13-8}

[回看原文 · 维护衍生状态](https://ddia.vonng.com/ch13/#id446)
{.study-source}

53. *支撑* **函数式思路**　任何语言都可以把计算写成输入输出明确的步骤。
54. *支撑* **持续计算**　流框架还要让算子的状态跨事件保留并能从故障中恢复。
55. *核心* **可推理性**　知道输入和变换规则，就能说明一项结果来自哪些数据。
56. *支撑* **落地边界**　可把真正对外写入的动作集中在计算完成之后。
57. *支撑* **同步维护**　表与索引可以在同一次事务中更新。
58. *支撑* **故障扩散**　若每次请求都同步等待全部目标，某个目标变慢就可能拖住上游。
59. *支撑* **跨片成本**　一次基础记录变化可能需要通知其他分片上的二级索引。
60. *支撑* **异步选择**　分批、可靠地传递变化可以减少跨片同步等待。

### 为应用演化而重新处理数据 {#read-13-9}

[回看原文 · 为应用演化而重新处理数据](https://ddia.vonng.com/ch13/#sec_future_reprocessing)
{.study-source}

61. *支撑* **快慢分工**　流任务及时维护现有视图，批任务能为新视图补齐很久以前的记录。
62. *核心* **改模型**　保留基础数据，就有机会为新需求另建一种组织形式。
63. *背景* **铁路困境**　19 世纪英国各条线路的轨距不统一，列车无法自由换线。
64. *背景* **1846年**　统一轨距确定后，改造仍要考虑铁路不能长期停运。
65. *支撑* **增铺第三轨**　新旧列车共用一根轨道，各自再用另一根。
66. *支撑* **退出条件**　要等旧列车全部换完，才能拆掉旧规格专用的那根轨道。
67. *背景* **残留差异**　改造成本很高，BART 说明不同轨距仍可长期存在。
68. *支撑* **并建视图**　保留旧视图服务现有读者，另从历史数据算出新视图。
69. *支撑* **逐步换读**　先让一部分用户使用新结果，检查后再扩大比例。
70. *核心* **可逆阶段**　旧视图仍可用时，新方案出问题可以迅速切回。
71. *支撑* **最后清理**　等所有使用方都完成迁移后，才能删去旧表示。

### 统一批处理与流处理 {#read-13-10}

[回看原文 · 统一批处理与流处理](https://ddia.vonng.com/ch13/#id338)
{.study-source}

72. *背景* **路线变化**　作者指出早期 Lambda 方案如今已较少采用。
73. *核心* **复用逻辑**　Kappa 思路要求同一引擎能处理历史记录和新到事件。
74. *支撑* **日志来源**　保留的消息可以退回更早的位置重读。
75. *支撑* **文件来源**　超出日志保留范围的历史也可以来自分布式文件或对象存储。
76. *支撑* **结果要求**　有故障重试时，最终输出应与一次顺利运行的结果相同。
77. *支撑* **清理半成品**　失败任务留下的部分输出不能再次算入正式结果。
78. *核心* **时间窗口**　重放旧记录要按事件发生时刻分组，按今天的运行时刻分组会改变历史统计。
79. *支撑* **接口和执行**　Beam 表达计算，Flink 或 Google Cloud Dataflow 可以执行它。

### 分拆数据库 {#read-13-11}

[回看原文 · 分拆数据库](https://ddia.vonng.com/ch13/#sec_future_unbundling)
{.study-source}

80. *支撑* **共同任务**　从高处看，操作系统与数据库都让程序保存、读取和加工数据。
81. *支撑* **批处理类比**　大规模批处理可以看成把 Unix 中串联工具的思路扩展到多台机器。
82. *支撑* **千万级反例**　一个目录塞入 1000 万个小文件会难倒不少文件系统，表中 1000 万行却很常见。
83. *支撑* **Unix的简单**　操作系统提供基础资源和少量通用接口，组合细节由程序处理。
84. *支撑* **数据库的简单**　查询者用 SQL 表意，索引选择、执行和恢复等复杂性留给系统。
85. *背景* **历史起点**　Unix 与关系模型都在 20 世纪 70 年代出现。
86. *核心* **设计问题**　能否既让工具易于组合，又让使用者免于反复处理底层细节？

### 组合使用数据存储技术 {#read-13-12}

[回看原文 · 组合使用数据存储技术](https://ddia.vonng.com/ch13/#id447)
{.study-source}

87. *支撑* **按字段找记录**　二级索引保存另一种查找顺序。
88. *支撑* **按查询保存结果**　物化视图提前完成一部分以后会反复执行的计算。
89. *支撑* **跨节点同步**　副本可以通过复制日志跟随主库。
90. *支撑* **文本查询**　全文索引按词组织文档。
91. *核心* **内外对应**　用批任务建索引、用事件流维护视图、用 CDC 传递更新，都能在库外完成类似工作。

### 创建索引 {#read-13-13}

[回看原文 · 创建索引](https://ddia.vonng.com/ch13/#id340)
{.study-source}

92. *核心* **补历史**　新建索引时，数据库要读取表里原有的记录。
93. *支撑* **建立结构**　抽取要索引的字段，按需要的结构组织索引项。
94. *支撑* **处理中途写入**　构建期间发生的更新也要有办法纳入。
95. *支撑* **长期维护**　索引建好后，新事务仍要维护对应索引项。
96. *支撑* **副本类比**　建立追随者和启动 CDC 同样要先得到起点，再追上变化。
97. *支撑* **输入差别**　扫描当前表可以建出当前索引，却不一定能还原过去每次修改。

### 一切的元数据库 {#read-13-14}

[回看原文 · 一切的元数据库](https://ddia.vonng.com/ch13/#id341)
{.study-source}

98. *支撑* **整体视角**　团队之间的 ETL 和流任务可以承担数据库内部维护衍生结构的职责。
99. *支撑* **组件边界**　这些职责可以由不同厂商、机器和团队分别实现。
100. *核心* **联合读取**　统一查询接口让读者一次组合来自多处的数据。
101. *支撑* **绕过统一接口**　需要专有能力的应用仍可直接使用底层引擎。
102. *支撑* **实现代价**　高层语义让查询者省事，却给接口实现带来复杂性。
103. *支撑* **未解的写入**　联合查询本身不能保证各来源收到彼此的更新。
104. *核心* **分拆写入**　用统一的变化传递方式，把原本耦合在一个引擎中的维护工作拆开。
105. *支撑* **管道类比**　低层接口负责连接组件，高层语言再负责编排它们。

### 让分拆行得通 {#read-13-15}

[回看原文 · 让分拆行得通](https://ddia.vonng.com/ch13/#sec_future_unbundling_favor)
{.study-source}

106. *支撑* **组合的两面**　跨系统读取和跨系统同步都服务于同一目标。
107. *支撑* **写入更难**　一处失败时要保证其他地方最终也能得到正确结果。
108. *核心* **简化接口**　日志加幂等写入比要求所有异构组件共同参与事务更容易推广。
109. *支撑* **内部仍可用事务**　某个流引擎可以在内部用分布式事务保证处理效果。
110. *支撑* **系统层隔离**　一个消费者变慢时，其他组件可以继续推进，落后者稍后再追赶。
111. *支撑* **团队层隔离**　约定好事件接口，各团队就能独立改进内部实现。

### 分拆式系统与集成式系统 {#read-13-16}

[回看原文 · 分拆式系统与集成式系统](https://ddia.vonng.com/ch13/#id448)
{.study-source}

112. *支撑* **现有优势**　单个数据库对其目标负载往往优化得很好。
113. *支撑* **运维账**　每增加一种组件，就增加学习、配置、监控和排障工作。
114. *支撑* **提前定型**　为尚未出现的需求拆得过细，反而可能让系统僵化。
115. *核心* **选择门槛**　一个产品已经满足全部需求时，直接使用它通常更合适。
116. *支撑* **组合的价值**　多种差异很大的负载并存时，才更值得把各自适合的工具接起来。
117. *支撑* **现有配合**　Debezium 抽取变更，事件协议负责传递，增量视图引擎持续计算复杂查询结果。

### 围绕数据流设计应用 {#read-13-17}

[回看原文 · 围绕数据流设计应用](https://ddia.vonng.com/ch13/#sec_future_dataflow)
{.study-source}

118. *支撑* **求和公式**　一列中任意一格变化，都可能影响这列的合计。
119. *核心* **迁移到数据库**　改一行记录时，它影响的索引、缓存和统计结果都应该跟着更新。
120. *支撑* **抽象的好处**　公式作者只写怎么算，不必手动安排每次刷新。
121. *支撑* **工程困难**　跨越多套语言和工具的应用，很难强制所有人使用同一框架。

### 应用代码作为衍生函数 {#read-13-18}

[回看原文 · 应用代码作为衍生函数](https://ddia.vonng.com/ch13/#sec_future_dataflow_derivation)
{.study-source}

122. *支撑* **字段变换**　在 SSTable 或 B 树这样的有序结构中，二级索引可以看成抽取字段再排序的结果。
123. *支撑* **语言处理**　全文检索可能先识别语种，再分词和归并词形。
124. *支撑* **查询准备**　拼写纠正、同义词处理也可能在构建倒排索引前发生。
125. *支撑* **训练关系**　模型来自对训练数据做特征提取和统计计算。
126. *支撑* **预测关系**　一次预测依赖当前输入和模型，也就间接依赖训练数据。
127. *支撑* **界面缓存**　展示哪些字段、怎样汇总，决定了缓存的生成办法。
128. *支撑* **界面改版**　修改展示要求可能需要更换计算代码并重建现有缓存。
129. *核心* **能力分界**　常见变换可做成建索引命令，特定业务的复杂转换仍需自定义代码。

### 分离应用代码与状态 {#read-13-19}

[回看原文 · 分离应用代码与状态](https://ddia.vonng.com/ch13/#id344)
{.study-source}

130. *支撑* **运行环境**　现代应用有特定的部署需求，把代码全塞进数据库很难满足这些需求。
131. *支撑* **专用工具**　部署系统可专注处理应用运行和资源分配。
132. *支撑* **调度自由**　无状态服务的后续请求可以交给另一台服务器。
133. *核心* **状态去向**　方便增减的是服务实例，用户长期需要的数据通常仍保存在数据库中。
134. *背景* **双关由来**　Church 兼指邱奇与教会，state 兼指状态与国家。
135. *支撑* **共享变量类比**　网络数据库像一个能跨进程访问、又能持久保存的共享变量。
136. *支撑* **被动读取**　普通变量改了，之前读过它的代码一般不会自动收到通知。
137. *支撑* **变化订阅**　传统数据库常需反复查询，订阅机制给了程序主动接收变化的办法。

### 数据流：状态变更与应用代码的相互作用 {#read-13-20}

[回看原文 · 数据流：状态变更与应用代码的相互作用](https://ddia.vonng.com/ch13/#id450)
{.study-source}

138. *核心* **新的交互**　代码得知一处状态改变后，计算并引发另一处状态改变。
139. *支撑* **几种先例**　CDC、Actor、触发器和增量视图都体现了这种联动。
140. *支撑* **库外运行**　索引、缓存、模型训练和分析任务也可以接收同类变化。
141. *支撑* **次序要求**　多个结果依赖同一批有先后关系的修改，就需要遵守相同顺序。
142. *支撑* **漏一条的代价**　一次丢失有可能让衍生结果永久偏离原始数据。
143. *支撑* **两处容错**　既要保证变更送达，也要保证目标成功保存对应更新。
144. *支撑* **组合方式**　一段应用代码处理变化并输出新变化，下一段接着处理。

### 流处理器与服务 {#read-13-21}

[回看原文 · 流处理器与服务](https://ddia.vonng.com/ch13/#id345)
{.study-source}

145. *支撑* **共同目的**　流算子和微服务都可以分工开发、独立部署。
146. *支撑* **交互差别**　前者常以异步事件相连，后者在本例中使用同步调用。
147. *支撑* **跨币种订单**　商品定价货币与支付货币不同，结算时需要汇率。
148. *支撑* **按需查询**　订单到了才询问远端汇率服务，购买过程就得等待这次网络往返。
149. *核心* **提前订阅**　汇率变化时更新订单服务的本地副本，结算时直接读取。
150. *支撑* **本地位置**　这份汇率可以保存在同一台机器，甚至同一进程内。
151. *支撑* **缓存也要维护**　用普通服务缓存汇率，同样要安排轮询或订阅。
152. *支撑* **故障影响**　减少付款时的同步依赖，可以降低远端服务短暂故障造成的影响。
153. *核心* **历史重算**　今天重放旧订单，必须找出当时使用的汇率版本才有机会复原结果。

### 观察衍生状态 {#read-13-22}

[回看原文 · 观察衍生状态](https://ddia.vonng.com/ch13/#sec_future_observing)
{.study-source}

154. *支撑* **写入起点**　文档更新后，后续可能还有多轮批处理或流处理。
155. *核心* **[图 13-1](https://ddia.vonng.com/ch13/#fig_future_write_read_paths) · 搜索索引的两端**　从文档一侧沿更新走到索引，再从查询一侧找到同一个索引，就能定位两条路径的交点。
156. *支撑* **读取动作**　读请求查找已有结果，继续处理后构造响应。
157. *支撑* **完整旅程**　生产信息与使用信息的人可以不同，路径合起来才覆盖全程。
158. *支撑* **求值时机**　写路径提前做的工作即使无人查询也会发生。
159. *核心* **移动交点**　改变存下来的中间结果，就改变了每次写入和查询分别要做多少工作。

### 物化视图与缓存 {#read-13-23}

[回看原文 · 物化视图与缓存](https://ddia.vonng.com/ch13/#id451)
{.study-source}

160. *支撑* **按词维护**　文档更新时需要修正其中各词项对应的索引。
161. *支撑* **读时组合**　查询多个词时需要求交，同义词的匹配可以求并。
162. *支撑* **不建索引**　写入开销低，查询却可能遍历所有文档。
163. *支撑* **极端预计算**　如果所有答案都已存好，查询几乎只剩下取结果。
164. *支撑* **组合爆炸**　可组合的搜索条件太多，提前穷举并维护全部结果难以实现。
165. *核心* **折中选择**　为一部分常见查询物化结果，罕见问题仍走索引。
166. *支撑* **维护责任**　新文档若应当进入某个已有结果，就要维护那份结果。
167. *支撑* **回看时间线**　名人和普通用户的关注者数量不同，适合提前计算的工作量也可以不同。

### 有状态、可离线的客户端 {#read-13-24}

[回看原文 · 有状态、可离线的客户端](https://ddia.vonng.com/ch13/#id347)
{.study-source}

168. *支撑* **旧浏览器模式**　每次交互都依靠服务器往返，离线时能做的事很少。
169. *支撑* **客户端变化**　浏览器和移动应用可以就地处理许多交互。
170. *支撑* **持久化价值**　本地保存的数据使断网后继续工作成为可能。
171. *支撑* **远端到本地**　可以把设备上的模型看作远端状态的本地副本。
172. *核心* **本地到屏幕**　屏幕像素又是这份模型经过渲染得到的物化结果。

### 将状态变更推送给客户端 {#read-13-25}

[回看原文 · 将状态变更推送给客户端](https://ddia.vonng.com/ch13/#id348)
{.study-source}

173. *支撑* **传统页面**　浏览器加载的是某一刻的内容，服务器变化后页面不会自己知道。
174. *支撑* **订阅名义**　RSS 等订阅仍可通过定期 HTTP 查询实现。
175. *支撑* **主动传递**　服务器发送事件或 WebSocket 可以在变化出现时通知终端。
176. *核心* **路径延伸**　服务端主动更新设备缓存，相当于把写路径推进到设备上。
177. *支撑* **离线缺口**　连接中断时推送无法到达，重连需要从中断处补齐。
178. *支撑* **订阅者视角**　可以把每台设备看成只关心自己那一小股变化的消费者。

### 端到端事件流 {#read-13-26}

[回看原文 · 端到端事件流](https://ddia.vonng.com/ch13/#id349)
{.study-source}

179. *支撑* **界面机制**　若模型变化已能驱动界面，远端更新也可以进入同一条事件管道。
180. *核心* **跨设备路径**　一端触发修改，后端保存并传播，另一端更新模型后重绘。
181. *支撑* **时间目标**　作者举出全程不到一秒的可能体验。
182. *支撑* **已有应用**　即时通信和网络游戏已经广泛使用低延迟交互。
183. *支撑* **旧假设阻力**　许多框架按一个请求得到一个响应设计，难以持续产生结果。
184. *支撑* **使用收益**　打通后可以在更灵敏的界面与离线使用之间取得更好的配合。

### 读也是事件 {#read-13-27}

[回看原文 · 读也是事件](https://ddia.vonng.com/ch13/#sec_future_read_events)
{.study-source}

185. *支撑* **保留结果的意义**　有了可查的状态，读者无须为每个请求重放整条日志。
186. *支撑* **复用内部状态**　流处理器本来就要维护状态，开放查询后可承担部分数据库职责。
187. *支撑* **查询进入日志**　可以把读请求交给算子，再从输出流接收回答。
188. *核心* **读写汇合**　查询流与当前状态相连，就是一次流表连接。
189. *支撑* **路由要求**　读请求要到保存对应键的分片才能正确匹配。
190. *支撑* **一次性查询**　匹配完当前状态便可以丢掉请求。
191. *支撑* **持续查询**　保留订阅，后来的事件也能与它匹配。
192. *支撑* **购物例子**　想理解顾客为何购买，要知道当时展示的库存和预计送达日期。
193. *核心* **记录所见**　仅保留用户查过什么，无法确定页面当时返回了什么。
194. *支撑* **保留代价**　保存读请求和结果增加存储与 I/O，也能为追踪决定提供线索。

### 多分片数据处理 {#read-13-28}

[回看原文 · 多分片数据处理](https://ddia.vonng.com/ch13/#sec_future_unbundled_multi_shard)
{.study-source}

195. *支撑* **单片成本**　简单按键读取时，绕经事件管道可能得不偿失。
196. *核心* **多片用途**　当问题需要多个分片共同回答时，可以把查询拆成一组相互连接的计算。
197. *支撑* **链接传播**　先找出分享同一 URL 的用户，再查各自的关注者。
198. *支撑* **集合合并**　同一个人可能关注多个发布者，计算覆盖人数要取并集。
199. *支撑* **多维反欺诈**　同一笔订单可能分别需要 IP、邮件地址、账单地址和收货地址的信誉。
200. *支撑* **重分配数据**　这些库的分片键不同，需要按下一次连接的键重新路由。
201. *支撑* **数仓类比**　数据仓库也通过类似的分布式执行图组合查询步骤。

### 追求正确性 {#read-13-29}

[回看原文 · 追求正确性](https://ddia.vonng.com/ch13/#sec_future_correctness)
{.study-source}

202. *支撑* **修复的差别**　只读服务修复后可以重新提供答案，错误写入则可能在重启后依然存在。
203. *核心* **先定语义**　即使消息超时、节点失联，也应能判断系统结果是否符合要求。
204. *支撑* **含糊的承诺**　只有最终一致这样的标签，很难判断某次异常读写能否接受。
205. *支撑* **实际环境**　开发时没出现的错误，换到更严苛的并发和故障环境中可能暴露。
206. *支撑* **实验教训**　Jepsen 检查显示，产品描述和特定配置下的实际行为可能有距离。
207. *支撑* **取舍边界**　容许偶尔丢数据能简化系统，要求精确结果就要明确承担什么代价。
208. *支撑* **事务的地位**　事务能解决一部分问题，还需分析应用跨边界的行为。

### 数据库的端到端原则 {#read-13-30}

[回看原文 · 数据库的端到端原则](https://ddia.vonng.com/ch13/#sec_future_end_to_end)
{.study-source}

209. *支撑* **强保证的范围**　数据库可以正确执行应用交给它的一组错误命令。
210. *支撑* **恢复材料**　保留最初输入并支持重算，有助于在代码修复后纠正结果。
211. *核心* **仍有漏洞**　如果同一个意图被记录成两个看似不同的事件，保留两条历史也不能自动识别重复。

### 恰好一次执行操作 {#read-13-31}

[回看原文 · 恰好一次执行操作](https://ddia.vonng.com/ch13/#id353)
{.study-source}

212. *支撑* **未知结果**　处理出错时，调用方可能不知道前一次修改是否已经生效。
213. *支撑* **重发风险**　上次已成功却没回音，再做一次可能产生重复。
214. *核心* **两种损坏**　同一次服务收两次钱和一次也没收到都违背预期。
215. *支撑* **执行与效果**　允许程序实际运行多次，要求最终只留下应有的一次效果。
216. *支撑* **额外记录**　将非幂等操作做成幂等，可能需要保存已经处理的操作编号。
217. *支撑* **切换风险**　节点接管后还要防止旧节点继续执行过期操作。

### 抑制重复 {#read-13-32}

[回看原文 · 抑制重复](https://ddia.vonng.com/ch13/#id354)
{.study-source}

218. *支撑* **包重传**　网络中同一段数据可能因为确认丢失而重传。
219. *支撑* **单连接去重**　TCP 在把数据交给应用前会过滤同一连接内的重复。
220. *核心* **危险时刻**　客户端已发送 COMMIT，数据库回执到达之前连接断开。
221. *支撑* **两种可能**　事务可能已经提交，也可能未能完成，客户端只知道没有收到结果。

### 例 13-1. 从一个账户向另一个账户非幂等地转账 {#read-13-33}

[回看原文 · 例 13-1. 从一个账户向另一个账户非幂等地转账](https://ddia.vonng.com/ch13/#%E4%BE%8B-13-1-%E4%BB%8E%E4%B8%80%E4%B8%AA%E8%B4%A6%E6%88%B7%E5%90%91%E5%8F%A6%E4%B8%80%E4%B8%AA%E8%B4%A6%E6%88%B7%E9%9D%9E%E5%B9%82%E7%AD%89%E5%9C%B0%E8%BD%AC%E8%B4%A6)
{.study-source}

222. *核心* **例13-1的转账方向**　1234 号账户增加 11 美元，4321 号账户减少 11 美元。
223. *支撑* **事务保护**　两次余额更新同属一个事务，可以一起成功或一起撤销。
224. *支撑* **重连后的区别**　第二条 TCP 连接发送的事务不会被当作第一条连接内的重复数据。
225. *核心* **重试算例**　首笔已提交又重做一次，4321 共付出 22 美元，1234 也共收到 22 美元。
226. *支撑* **账平仍错**　两边增减的总额仍相抵，用户却只想转 11 美元。
227. *支撑* **跨层盲区**　即便能在数据库连接间辨认同一事务，也未覆盖用户设备到服务器那一段。
228. *支撑* **弱信号案例**　手机发出 POST 后失去信号，用户可能确认浏览器提示并再次提交。
229. *支撑* **重定向局限**　成功后的重定向能减少刷新造成的重复，首次 POST 超时却等不到它。

### 唯一标识请求 {#read-13-34}

[回看原文 · 唯一标识请求](https://ddia.vonng.com/ch13/#id355)
{.study-source}

230. *核心* **生成位置**　在首次提交前就给这次操作分配编号。
231. *支撑* **随请求传递**　把编号写入表单，随 POST 到达应用，再继续送进数据库。
232. *支撑* **重试不换号**　同一操作因超时再次提交时沿用原编号。
233. *支撑* **区分新意图**　用户真的想再转同样金额时，另一次操作应有独立编号。

### 例 13-2. 使用唯一 ID 抑制重复请求 {#read-13-35}

[回看原文 · 例 13-2. 使用唯一 ID 抑制重复请求](https://ddia.vonng.com/ch13/#%E4%BE%8B-13-2-%E4%BD%BF%E7%94%A8%E5%94%AF%E4%B8%80-id-%E6%8A%91%E5%88%B6%E9%87%8D%E5%A4%8D%E8%AF%B7%E6%B1%82)
{.study-source}

234. *核心* **例13-2的执行顺序**　先向 requests 写入请求编号、4321、1234 和 11.00，再更新两边余额。
235. *支撑* **首次提交**　编号尚未使用时，插入和两条余额变更可以一同提交。
236. *支撑* **重复提交**　`request_id` 被唯一约束保护，再次插入同一编号会失败。
237. *支撑* **中止效果**　重复请求所在事务随之中止，第二次余额更新不能生效。
238. *核心* **并发反例**　两个事务都先查后插，可能都在对方提交前看见编号不存在。
239. *支撑* **数据库保证**　即使隔离级别较弱，数据库通常仍能执行声明过的唯一性约束。
240. *支撑* **另一种用途**　请求表也保存了可重读的业务事件，可以供事件溯源或 CDC 使用。
241. *支撑* **衍生余额**　若下游能按编号保证每笔只生效一次，也可以稍后再从事件维护余额。

### 端到端原则 {#read-13-36}

[回看原文 · 端到端原则](https://ddia.vonng.com/ch13/#sec_future_e2e_argument)
{.study-source}

242. *核心* **谁认识同一次操作**　只有应用知道用户的两次提交何时代表同一项请求。
243. *支撑* **层次边界**　TCP 认识连接内的重传，流框架认识自身处理的消息，两者都未必认识用户重新点的按钮。
244. *支撑* **把识别延长**　客户端给出的同一个事务标识需要一路传到最终写入处。
245. *支撑* **完整性类比**　链路与传输层的检查覆盖一段通信，数据还可能在该段以外损坏。
246. *支撑* **保密类比**　家中 WiFi 的保护范围有限，数据离开这一段仍有其他环节。
247. *支撑* **低层价值**　在靠近问题处及时处理重传和损坏，可以节约上层重试的成本。

### 在数据系统中应用端到端思维 {#read-13-37}

[回看原文 · 在数据系统中应用端到端思维](https://ddia.vonng.com/ch13/#id357)
{.study-source}

248. *支撑* **应用责任**　使用强隔离的数据库仍要从业务边界处理重复提交。
249. *支撑* **现有范例**　TCP 屏蔽了许多传输细节，应用开发者无须自己处理每个丢包。
250. *支撑* **事务的帮助**　事务把若干复杂问题归结为提交成功或中止。
251. *支撑* **异构代价**　跨越不同存储技术时，实现和运维这种统一机制会更难。
252. *支撑* **自制恢复的危险**　把失败处理分散到业务代码中，很容易漏掉并发或部分失效的组合。
253. *核心* **有待改进的抽象**　作者希望能同时表达应用独有的正确性要求，并保留大规模运行所需的效率。

### 强制约束 {#read-13-38}

[回看原文 · 强制约束](https://ddia.vonng.com/ch13/#sec_future_constraints)
{.study-source}

254. *支撑* **由编号推广**　请求编号不能重复只是唯一性问题的一例。
255. *支撑* **账户身份**　用户名和电子邮件地址都可能被用作用户的唯一标识。
256. *支撑* **文件名称**　同一个命名范围内两个文件不能占用同一名字。
257. *支撑* **席位预订**　同一航班或同一场演出的同一座位不能分给两个人。
258. *支撑* **数量上限**　防透支和防超卖需要判断剩余数量能否满足本次请求。
259. *支撑* **时间区间**　会议室即使预订起点不同，只要占用时段相交也可能冲突。
260. *核心* **共同问题**　需要让所有可能相互冲突的请求有机会被一起判断。

### 唯一性约束需要共识 {#read-13-39}

[回看原文 · 唯一性约束需要共识](https://ddia.vonng.com/ch13/#id452)
{.study-source}

261. *核心* **同值竞争**　两个不同请求同时申请一个名字时，最多只能接受一个。
262. *支撑* **集中裁决**　把所有冲突交给同一个领导者，可以在一处逐个决定。
263. *支撑* **远端成本**　客户端即使远在另一地区也得等负责裁决的节点。
264. *支撑* **领导者故障**　不能仅凭怀疑原节点失效就让两个领导者同时接受申请。
265. *支撑* **按约束分片**　请求去重可按请求编号分片，用户名唯一则要按用户名分片。
266. *核心* **异步多主反例**　两个地区可能都在看到对方写入前宣布同一名字申请成功。
267. *支撑* **严格要求**　如果一次冲突都不允许发生，就无法完全免去协调。

### 基于日志的消息传递中的唯一性 {#read-13-40}

[回看原文 · 基于日志的消息传递中的唯一性](https://ddia.vonng.com/ch13/#sec_future_uniqueness_log)
{.study-source}

268. *支撑* **分片内顺序**　日志给同一分片的订阅者一个共同次序。
269. *核心* **用户名路由**　把申请写成消息，按申请的用户名计算分片。
270. *支撑* **依次处理**　一个处理器按该分片的日志顺序读取申请。
271. *支撑* **保留占用表**　本地状态记下哪些名字已经给了谁。
272. *支撑* **成功分支**　名字空闲时记下占用并发出成功结果。
273. *支撑* **失败分支**　后来者再申请同一名字时得到拒绝。
274. *支撑* **客户端观察**　从结果流中找出对应自己请求的消息。
275. *支撑* **扩展方式**　不同名字之间没有冲突时，可交给其他分片并行处理。
276. *支撑* **推广前提**　一种规则只有在潜在冲突能汇聚到负责判断的地方时，才适合这样执行。

### 多分片请求处理 {#read-13-41}

[回看原文 · 多分片请求处理](https://ddia.vonng.com/ch13/#id360)
{.study-source}

277. *支撑* **分片冲突**　例 13-2 的请求编号、付款账号与收款账号可能分属不同分片。
278. *支撑* **传统解法**　让涉及的分片协调原子提交，会牵制各片独立处理其他事务。
279. *核心* **[图 13-2](https://ddia.vonng.com/ch13/#fig_future_multi_shard) · 先看付款方再跟三条事件**　图中的三个账户分别负责付款、收款和手续费，先在源账户决定是否批准，再追踪各自的后续记录。
280. *支撑* **第一步路由**　客户端分配请求编号，初始消息按源账户编号写入相应日志。
281. *支撑* **先去重**　源账户处理者保留已处理请求，识别旧编号后不再重复批准。
282. *支撑* **再查余额**　对新的请求，检查源账户还有没有足够的可用资金。
283. *核心* **预留的意义**　批准后先在本地预留款项，以免下一笔付款再次使用同一份余额。
284. *支撑* **发送三路**　出账发回源账户，另两条入账分别发往目标账户和手续费账户。
285. *支撑* **全程同号**　三条输出都带着最初那一个请求编号。
286. *支撑* **出账回到自己**　在等待出账事件返回时，源处理者还可能处理其他不相关的消息。
287. *支撑* **识别预留**　通过编号找到已预留的付款，将其完成，重复的出账事件不再扣款。
288. *支撑* **两个收款方**　目标和手续费账户分别入账，分别对自己的重复事件去重。
289. *支撑* **物理位置**　图中画成三个分片，算法并不要求三个账户一定分开。
290. *支撑* **崩溃位置**　处理源请求时可能刚发出部分事件，也可能一条都没发出便崩溃。
291. *核心* **重放前提**　恢复后按相同输入和状态确定性地作出相同决定，重新发出同一组带编号的消息。
292. *支撑* **下游效果**　已到达的重复项被识别，先前缺失的项得以补齐。
293. *支撑* **原子起点**　整条链以源日志中的单条请求为起点，依靠可靠恢复让获批请求最终产生全部效果。
294. *支撑* **框架的帮助**　恰好一次机制能让处理进度与本地状态配套恢复，重做时从对应的旧状态开始。
295. *支撑* **等待批准**　客户端可以监听源分片，等带有本次编号的出账结果。
296. *支撑* **明确拒绝**　余额不足时可以专门发出拒绝消息，让调用方知道判定已经完成。

### 及时性与完整性 {#read-13-42}

[回看原文 · 及时性与完整性](https://ddia.vonng.com/ch13/#sec_future_integrity)
{.study-source}

297. *支撑* **事务的便利**　在严格可串行化的条件下，提交后才开始的事务应看得到这次效果。
298. *支撑* **异步观察**　日志写入成功后，消费者不必已经处理完。
299. *支撑* **等待选择**　客户端仍可主动等待批准或拒绝消息，获得自己所需的答复。
300. *支撑* **判断独立**　是否有足够余额，由处理者依据账户状态判定，用户等待多久不改变规则。
301. *核心* **暂时看旧**　读到落后副本造成的差异，在副本追上后可以消失。
302. *支撑* **及时性的强弱**　要求所有人按同一个实时顺序看到修改，比只保证读到自己的写入更强。
303. *核心* **永久错误**　索引永久漏掉文档、账目出现矛盾时，反复刷新通常无济于事。
304. *支撑* **完整性手段**　原子性与持久性有助于避免残缺写入和已确认数据丢失。
305. *支撑* **账单延迟**　最近 24 小时内的消费还没有显示，可能只是异步结算仍在进行。
306. *支撑* **核对公式**　上期余额加上本期带正负方向的交易合计，应当对得上本期余额。
307. *支撑* **资金缺失**　顾客已经被扣款而商户最终没有收到钱，属于更严重的完整性问题。

### 数据流系统的正确性 {#read-13-43}

[回看原文 · 数据流系统的正确性](https://ddia.vonng.com/ch13/#id453)
{.study-source}

308. *支撑* **事务打包**　事务产品常在同一套机制中同时提供若干可见性和完整性保证。
309. *核心* **拆开评估**　异步方案可以暂时还读不到新余额，同时保证最终每笔都算对。
310. *支撑* **单条指令**　把一次写入意图表示成一条可以原子保存的消息。
311. *支撑* **确定衍生**　让其余更新由这条消息和已有状态按确定规则生成。
312. *支撑* **全程去重**　保留客户端最初生成的编号，跨越多次传输和多层处理。
313. *支撑* **纠错入口**　保留不可变输入，修复计算程序后还能重建衍生结果。

### 宽松解释约束 {#read-13-44}

[回看原文 · 宽松解释约束](https://ddia.vonng.com/ch13/#id362)
{.study-source}

314. *支撑* **严格底线**　真正要求从不冲突的规则仍需要协调。
315. *支撑* **库存案例**　发生缺货时商家可能补订货物、解释延期并给出折扣。
316. *支撑* **机票与客房**　有些经营者预计一部分预订不会兑现，因此主动超卖。
317. *支撑* **银行风险**　银行可以追收透支和费用，并用每日提款上限限制风险。
318. *支撑* **跨组织差异**　银行间结算无法假定各自的内部系统始终同时更新。
319. *核心* **补偿的含义**　已经交付的现金不能靠回滚数据库取回，可能需要追偿。
320. *支撑* **决定时点**　有些检查能放到写入之后、真正不可挽回的动作之前。
321. *支撑* **成本归属**　是否值得承担违约和补偿的代价需要业务决定。
322. *支撑* **完整记录**　即使允许超卖，也必须保留每笔预订并能追踪后续处理。

### 避免协调的数据系统 {#read-13-45}

[回看原文 · 避免协调的数据系统](https://ddia.vonng.com/ch13/#id454)
{.study-source}

323. *支撑* **合并两项观察**　衍生结果可以异步保持完整，部分约束也可以事后修正。
324. *支撑* **跨区例子**　多个数据中心接收本地请求，区域之间稍后复制。
325. *核心* **明确让步**　允许各区独立推进，就不能同时承诺全局线性一致。
326. *支撑* **保留局部保护**　维护某个衍生状态时，仍可在适合的范围内使用可串行化事务。
327. *支撑* **选择性等待**　不可撤销的操作前若必须严格验证，就让那一步等待协调。
328. *支撑* **两面成本**　协调过少会增加补偿，过多则会拖慢服务并影响可用性。

### 信任但验证 {#read-13-46}

[回看原文 · 信任但验证](https://ddia.vonng.com/ch13/#sec_future_verification)
{.study-source}

329. *支撑* **可预期故障**　进程崩溃、突然断电、消息延迟或丢失常被纳入模型。
330. *支撑* **信任前提**　一种模型可能假设同步后的磁盘数据不会消失。
331. *支撑* **计算前提**　通常也默认内存能保留写入值，CPU 能正确执行乘法。
332. *核心* **现实检验**　绝大部分时间成立的假设仍要问在多大规模下会被打破。
333. *支撑* **规模影响**　每次出现概率很小的损坏，在海量操作中也可能实际发生。

### 面对软件缺陷时维护完整性 {#read-13-47}

[回看原文 · 面对软件缺陷时维护完整性](https://ddia.vonng.com/ch13/#id455)
{.study-source}

334. *支撑* **软件风险**　正确传送了一条错误计算的结果，网络校验也未必能发现。
335. *背景* **MySQL实例**　某些过去的版本曾未能正确维持唯一性。
336. *背景* **PostgreSQL实例**　原文提到其可串行化隔离曾发生写偏差异常。
337. *支撑* **时间差**　软件后来得到修正，也要考虑此前写入的数据。
338. *支撑* **应用层缺陷**　很多业务程序得到的审查少于成熟数据库，却承担了维护业务规则的责任。
339. *核心* **归纳前提**　初态正确且每次变换都守住规则，才能从前一状态推知下一状态正确。
340. *支撑* **前提失效**　错误代码或过弱的隔离都可能打破这条推理。

### 不要盲信承诺 {#read-13-48}

[回看原文 · 不要盲信承诺](https://ddia.vonng.com/ch13/#id364)
{.study-source}

341. *支撑* **审计范围**　金融业特别重视对账，其他重要数据同样需要检查。
342. *支撑* **实际回读**　想确认文件仍然能读，就得真正读取内容。
343. *支撑* **副本核对**　HDFS 和 S3 等系统会在后台检查文件并同其他副本比较。
344. *支撑* **主动维护**　文件也可从一块磁盘迁移到另一块，降低持续静默损坏的风险。
345. *支撑* **恢复时机**　等唯一需要恢复的那天才发现备份无法使用，可能已经太晚。
346. *核心* **信任程度**　接受设备通常可靠，与假设设备绝不出错是两种设计。
347. *支撑* **长期方向**　作者希望更多系统把持续自检作为自身能力。

### 为可审计性而设计 {#read-13-49}

[回看原文 · 为可审计性而设计](https://ddia.vonng.com/ch13/#id365)
{.study-source}

348. *支撑* **只看修改**　一次事务可能改动多个对象，仅看前后值很难解释原始目的。
349. *支撑* **丢掉的过程**　触发这些修改的应用调用已经结束，事后可能无法复现。
350. *核心* **保留业务事件**　原始输入不被覆盖，余额等当前结果由事件计算出来。
351. *支撑* **版本条件**　同一份日志配合同一版本的确定性代码，才有条件复现当时的更新。
352. *支撑* **日志核查**　可保存校验信息，检查事件内容有没有损坏。
353. *支撑* **重算核查**　重新运行批处理或流处理，把结果与已存状态进行比较。
354. *支撑* **并行检查**　也可以同时运行另一条衍生流程，观察两边是否分歧。
355. *支撑* **调试价值**　看到问题发生前有哪些事件，就更容易解释为何产生了当时的结果。

### 再谈端到端原则 {#read-13-50}

[回看原文 · 再谈端到端原则](https://ddia.vonng.com/ch13/#id456)
{.study-source}

356. *支撑* **发现过迟**　损坏扩散到下游才被看见，会让定位和修正更困难。
357. *支撑* **定期执行**　不能确信每个部件永不出错时，应安排重复核查。
358. *核心* **覆盖范围**　从原始事件核对最终视图，也就检查了中间存储、传输、服务和算法的共同效果。
359. *支撑* **演化收益**　能持续发现偏差，开发者才更有把握修改应用和上线新版本。

### 可审计数据系统的工具 {#read-13-51}

[回看原文 · 可审计数据系统的工具](https://ddia.vonng.com/ch13/#id366)
{.study-source}

360. *支撑* **独立记录的局限**　多写一张表仍要确保审计记录与业务变更没有脱节。
361. *支撑* **签名的边界**　保护记录写入后的完整性，无法据此认定最初进来的业务内容就正确。
362. *支撑* **多方核对**　共享账本展示了不同副本持续核查记录的思路。
363. *支撑* **成本约束**　对多数一般应用，整套区块链机制开销过大。
364. *支撑* **较轻的例子**　证书透明性允许日志由一个领导者维护，同时让外部检查其承诺。
365. *背景* **研究方向**　作者把更普遍的可审计数据系统列作值得关注的方向。

### 本章小结 {#read-13-52}

[回看原文 · 本章小结](https://ddia.vonng.com/ch13/#id367)
{.study-source}

366. *核心* **选定事实来源**　先确定每项数据由谁接收原始写入，再设计去往各个读者的变换。
367. *支撑* **可演进的视图**　把索引和缓存当作可重算的结果，就能另建一份验证新逻辑。
368. *支撑* **组件协作**　以事件接口连接独立工具，让不同团队能够分别改进实现。
369. *支撑* **终端体验**　把变化送到设备，可能同时改善交互速度和离线能力。
370. *支撑* **正确性分工**　对重复、延迟、约束冲突和永久损坏要分别安排处理。
371. *核心* **检验终点**　一套数据流的价值，最后要由用户实际看到和得到的业务结果来检验。

## 四、逻辑关系 {#relations}

**数据集成与事件顺序**

- 系统要完成的工作 `--递进-->` 选择数据组织方式 `--递进-->` 检查实际结果
- 弄清一个组件适合什么 `--递进-->` 弄清不同组件如何协作
- 事务记录 `--并列-->` 搜索表示 `--并列-->` 分析结果 `--并列-->` 用户通知
- 两处各自决定覆盖顺序 `--因果-->` 最后保留的值可能不同
- 锁定并协调提交 `--对比-->` 确定事件顺序后分别追赶
- 分片并行写入 `--并列-->` 多地接收写入 `--并列-->` 客户端离线操作
- 先解除好友 `--递进-->` 再发消息 `--递进-->` 通知时须使用已经解除关系的名单
- 新消息先到 `--因果-->` 用旧名单连接 `--因果-->` 通知发给不该收到的人

**重新计算与演进**

- 处理已知范围的历史 `--对比-->` 随时接收后续变化
- 确定输入和变换 `--因果-->` 可以重算并检查衍生状态
- 历史数据重算 `--递进-->` 新旧视图并行 `--递进-->` 逐步转移读取 `--递进-->` 旧视图退役
- 保存历史输入 `--并列-->` 控制重试后的输出 `--并列-->` 按事件时间划窗

**数据库的组合与分拆**

- 底层工具便于自由连接 `--对比-->` 高层查询隐藏执行细节
- 二级索引 `--并列-->` 物化视图 `--并列-->` 复制副本 `--并列-->` 全文索引
- 快照建立起点 `--递进-->` 接上增量 `--递进-->` 持续维护
- 联合解决如何一起查 `--对比-->` 分拆解决如何分别更新
- 日志暂存变化 `--因果-->` 消费者可独立恢复 `--因果-->` 减少同步故障扩散
- 单一负载的深度优化 `--对比-->` 多类负载的组合能力

**应用代码与状态**

- 基础单元格变化 `--因果-->` 所有引用它的公式重算
- 训练数据 `--递进-->` 提取特征并训练 `--递进-->` 模型与本次输入共同决定预测
- 应用实例随时替换 `--对比-->` 业务状态继续保存
- 可靠传递输入 `--并列-->` 可靠更新状态 `--并列-->` 保留必要顺序
- 订单到达后询问远端 `--对比-->` 事先订阅汇率并在本地连接

**读写路径与终端**

- 文档变动 `--递进-->` 更新搜索索引 `--递进-->` 查询读取索引 `--递进-->` 组合响应
- 扫描全部文档 `--递进-->` 按词查索引 `--递进-->` 直接读取常见查询结果
- 服务器数据 `--递进-->` 终端模型 `--递进-->` 屏幕显示
- 断网期间错过通知 `--因果-->` 重连后按进度补齐
- 一端操作 `--递进-->` 服务端传播 `--递进-->` 另一端模型改变 `--递进-->` 界面自动更新
- 一次匹配后结束 `--对比-->` 保留条件并持续匹配
- 查出发布者 `--递进-->` 取得各自关注者 `--递进-->` 取并集后计数

**正确性与重复请求**

- 写错的数据持久保存 `--因果-->` 修复进程后仍要修复结果
- 数据库按规则执行 `--对比-->` 应用准确表达用户意图
- 处理代码可能执行多次 `--对比-->` 同一笔付款只生效一次
- 提交回执丢失 `--因果-->` 客户端无法凭断线判断是否成功
- 用户只提交一笔 `--递进-->` 首笔成功但回执丢失 `--递进-->` 重连再提交 `--递进-->` 两笔各自成功
- 客户端确定编号 `--递进-->` 服务原样传递 `--递进-->` 数据库按编号判断
- 同一编号再次插入 `--因果-->` 唯一性约束拒绝 `--因果-->` 重复事务中止

**端到端原则和约束**

- 每段分别核验 `--对比-->` 从原始意图核验最终效果
- 事务简化局部失败处理 `--并列-->` 应用界定跨层正确性
- 一个名字 `--并列-->` 一个座位 `--并列-->` 一段不能重叠的使用时间
- 同一候选值汇聚到一处 `--因果-->` 排出先后 `--因果-->` 只能有一个成功者
- 按名字分片 `--递进-->` 依次检查占用 `--递进-->` 写入裁决 `--递进-->` 客户端取回对应结果

**跨分片转账与完整性**

- 源账户按序验资 `--递进-->` 预留款项 `--递进-->` 出账与两笔入账分别处理 `--递进-->` 按原编号消除重放
- 单条输入原子追加 `--并列-->` 可恢复的确定性计算 `--并列-->` 可靠传递与各侧去重
- 晚一点出现但能追上 `--对比-->` 永久漏记或金额算错
- 原始事件可保存 `--并列-->` 衍生过程可复现 `--并列-->` 重复请求可识别 `--并列-->` 错误结果可重建
- 严格拒绝每一次冲突 `--对比-->` 容许暂时冲突并承担补偿成本
- 业务可接受补偿 `--因果-->` 缩小同步协调范围 `--因果-->` 局部故障时更多工作仍能继续

**验证、审计与来源**

- 操作总量很大 `--因果-->` 罕见错误也值得安排检测
- 历史版本有缺陷 `--因果-->` 部分结果可能受损 `--因果-->` 升级后仍须检查旧数据
- 写入时报告成功 `--对比-->` 以后仍能完整读出
- 保留原始输入 `--递进-->` 找到当时的计算版本 `--递进-->` 重新运行 `--递进-->` 对照已保存结果
- 及早发现偏差 `--因果-->` 缩小排查范围 `--因果-->` 更有把握演进系统
- 记录写入后可核查 `--对比-->` 最初写入的事实本身正确
- 谁接收事实 `--递进-->` 谁负责变换 `--递进-->` 用户何时看见 `--递进-->` 怎样核对最终效果

## 五、易混淆点 {#mixups}

**数据集成与事件顺序**

1. **有一个性能很好的数据库，为什么还要研究集成？**　一次业务操作可能同时影响交易记录、搜索和推荐，单项测试不能说明整条路径是否正确。 [回看](#read-13-1)
2. **两个写接口都返回成功，可以排除不一致吗？**　还要看并发写入在两处的相对顺序，成功回执只说明各次写入被接受。 [回看](#read-13-3)
3. **让所有系统按同一顺序处理，就能同时读到新值吗？**　顺序相同可以有不同进度，落后的消费者还没走到那条更新。 [回看](#read-13-4)
4. **两个分片都有从小到大的流水号，能直接合起来排吗？**　两个编号来自各自的序列，单看大小不能还原跨片的先后依赖。 [回看](#read-13-5)
5. **把两条记录按时间戳排好再修复列表就够了吗？**　如果通知已经送达，修正列表只能影响下一次，保护不了这一次的隐私。 [回看](#read-13-6)

**重新计算与演进**

6. **流算子有状态，还能按确定性计算吗？**　可以，给定同样的初始状态、事件次序和变换规则，更新过程仍能复现。 [回看](#read-13-8)
7. **新视图第一次算完，就相当于铁路改造结束了吗？**　还要保证后续变化能跟上，并等依赖旧视图的读者全部迁走。 [回看](#read-13-9)
8. **昨天的事件今天重放，为什么不能直接看机器现在几点？**　同一批历史可能在几分钟内重放完，按处理时刻会把原来分散的事件挤到一起。 [回看](#read-13-10)

**数据库的组合与分拆**

9. **都能存数据，为什么不能直接把每行记录存成一个文件？**　文件系统和数据库优化的管理单位不同，千万个目录项和千万行表记录的开销并不相同。 [回看](#read-13-11)
10. **有了当前表快照，就拥有完整事件历史了吗？**　快照只说明某一刻留下了什么，已经被覆盖的旧值可能早已不在。 [回看](#read-13-13)
11. **一条 SQL 能查三个系统，是否说明写一次三边都会变？**　统一查询没有规定更新如何传播，仍要检查各系统之间的写入路径。 [回看](#read-13-14)
12. **流引擎内部用事务，和系统边界使用日志矛盾吗？**　两者作用范围不同，组件内部可以严格协调，对外仍只要求按约定传递事件。 [回看](#read-13-15)
13. **分拆越多越先进吗？**　每多一项基础设施都要付出配置和维护代价，要先说清单个产品究竟缺哪项能力。 [回看](#read-13-16)

**应用代码与状态**

14. **为什么讲完分布式系统还要回到电子表格？**　一个公式同时写清了依赖和计算，作者希望跨系统的衍生数据也能这样维护。 [回看](#read-13-17)
15. **缓存只是从原表抄一份吗？**　页面缓存可能已拼好若干字段并做了聚合，页面规则一变，旧内容就可能无法再用。 [回看](#read-13-18)
16. **网站采用无状态服务，用户资料会随服务器重启而消失吗？**　资料通常放在独立的持久存储里，无状态说明下一次请求无需回到原实例。 [回看](#read-13-19)
17. **消息代理保存了所有消息，为什么还会算错？**　处理器读完后可能来不及更新目标，读取进度和状态更新必须一起考虑。 [回看](#read-13-20)
18. **重放订单时直接套最新汇率，结果会一样吗？**　不一定，汇率会变，旧订单依赖的是原先计算时选中的版本。 [回看](#read-13-21)

**读写路径与终端**

19. **一次写请求返回，整条写路径就走完了吗？**　后台索引或视图可能还在更新，写路径可以延续到请求返回之后。 [回看](#read-13-22)
20. **为什么不把所有搜索结果都缓存起来？**　候选词和组合方式太多，新文档还会影响许多答案，更新代价也要算进去。 [回看](#read-13-23)
21. **把客户端算作数据系统的一部分有什么用？**　屏幕可能仍在显示旧副本，检查服务器数据库无法单独说明用户看到了什么。 [回看](#read-13-24)
22. **有了 WebSocket 还需要保存变化吗？**　连接只能解决在线时的传输，设备离线时发生的修改还得另有办法找回。 [回看](#read-13-25)
23. **不到一秒是这类系统都承诺的硬期限吗？**　这是原文举的低延迟体验示例，没有给出每次操作都必须满足的时间保证。 [回看](#read-13-26)
24. **数据库有完整的写记录，能确定顾客下单前看到了什么吗？**　读取可能经过缓存或落后副本，记录那次具体的查询结果才能直接回答。 [回看](#read-13-27)
25. **为什么不直接把各发布者的关注人数相加？**　同一关注者可能出现在几份名单里，相加会重复计数。 [回看](#read-13-28)

**正确性与重复请求**

26. **系统一直可用就代表结果可靠吗？**　持续返回答案和答案符合业务规则是两个问题，尤其要检查故障时已经写下的结果。 [回看](#read-13-29)
27. **恰好一次意味着处理函数只会进入一次吗？**　故障时可以重新执行，关键是最终可见的业务结果与成功执行一次等价。 [回看](#read-13-31)
28. **连接断了，数据库一定会回滚吗？**　如果 COMMIT 已经生效，断开的可能只是把成功消息送回去的连接。 [回看](#read-13-32)
29. **两次转账都满足原子性，哪里错了？**　原子性只保证每一笔的两条更新同进同退，没有约束一个用户意图被执行几笔。 [回看](#read-13-33)
30. **用账号、金额相同来判重可以吗？**　两笔合法转账也可能同额同向，只有同一意图的重试才应该共用编号。 [回看](#read-13-34)
31. **把编号传给数据库就够了吗？**　还得让数据库强制执行唯一性，或由后续处理按编号去重，单独存一列不会自动阻止重复。 [回看](#read-13-35)

**端到端原则和约束**

32. **既然最终还得检查，底层的可靠传输是不是白做了？**　底层可以快速处理常见故障，应用才能少做许多跨系统重试。 [回看](#read-13-36)
33. **用了可串行化，两个重复事务会怎样？**　先完整执行一笔再完整执行另一笔也符合可串行化，业务仍需判断它们是否来自同一意图。 [回看](#read-13-37)
34. **请求编号都不同，还可能违反唯一性吗？**　两位不同顾客的请求完全可以各有唯一编号，却都要同一个座位。 [回看](#read-13-38)
35. **按用户自己的编号分片可以保证用户名唯一吗？**　不同编号可能申请同一名字，应按待检查的名字路由，保证冲突请求相遇。 [回看](#read-13-39)
36. **把消息追加成功，用户名就归我了吗？**　追加说明申请已经排进队列，还要等处理者核对占用表并给出结果。 [回看](#read-13-40)

**跨分片转账与完整性**

37. **三个事件共用一个编号，为什么不会把手续费也去掉？**　每个账户对自己负责的记录去重，收款方处理过并不表示手续费账户也处理过。 [回看](#read-13-41)
38. **刚发出收款消息就崩溃，恢复后全发一次会多收钱吗？**　在原文设定下，重发仍带同一编号，已入账的一侧会忽略重复，另一侧能补上遗漏。 [回看](#read-13-41)
39. **第一步为什么按源账户分片，不按请求编号？**　同一账户的两笔不同请求要竞争同一份余额，按源账户汇聚才能依次检查预留。 [回看](#read-13-41)
40. **过了 24 小时还没出现，就一定算丢失吗？**　24 小时只是账单例子，判断还要看处理进度、原始记录和最终对账结果。 [回看](#read-13-42)
41. **用户一直等到批准，三个分片就同时可见了吗？**　批准说明源账户已经给出决定，其他分片仍可能在处理各自的事件。 [回看](#read-13-42)
42. **异步系统只承诺最终更新，能容忍偶尔漏一条吗？**　漏掉且无法恢复会破坏完整性，允许暂时落后并没有允许永久缺失。 [回看](#read-13-43)
43. **允许透支等不等于余额可以算错？**　透支可以是获准的业务结果，已经取走的金额和欠款仍要精确记账。 [回看](#read-13-44)
44. **避免协调就是删掉全部事务吗？**　单个组件内部仍可用事务，关键是哪些决定必须让多个地点同时参与。 [回看](#read-13-45)

**验证、审计与来源**

45. **证明了某个算法正确，为什么还要查存储？**　证明有自己的故障假设，实际硬件可能碰到这些假设没覆盖的情况。 [回看](#read-13-46)
46. **校验和对得上，余额就没问题吗？**　程序一开始若算错了钱，传输过程仍然可以毫无差错。 [回看](#read-13-47)
47. **有几份备份就能放心吗？**　副本数量不能说明现在是否可读，仍要主动回读和核对。 [回看](#read-13-48)
48. **事件溯源和数据溯源是一个概念吗？**　前者用事件构建状态，后者关心结果的来历，保存事件是帮助追查来历的一种办法。 [回看](#read-13-49)
49. **各服务的健康检查都通过，还要对最终数据吗？**　运行中的服务也可能做错变换，需要从业务输入检查真正的输出。 [回看](#read-13-50)
50. **能证明历史没被改，就能证明当时转账金额对吗？**　原始指令也可能录错，记录完整仍需和业务证据核对。 [回看](#read-13-51)

## 六、一句话总结 {#takeaway}

顺着事件追到最终结果，分清看见得晚和算错了，再用记录验证。
