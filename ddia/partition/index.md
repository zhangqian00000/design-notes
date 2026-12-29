# 第 7 章 · 分片

> 给集群加了一倍机器，为什么最热门的广告仍然打满一台机器？
---

[中文原文](https://ddia.vonng.com/ch7/) [章节主旨](#main-idea) [易混点](#mixups) [项目练习](#practice)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 18 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch7/#sec_sharding_reasons">分片的利与弊</a></strong></p>
<p><a href="https://ddia.vonng.com/ch7/#sec_sharding_multitenancy">面向多租户的分片</a></p>
<p><strong><a href="https://ddia.vonng.com/ch7/#sec_sharding_key_value">键值数据的分片</a></strong></p>
<p><a href="https://ddia.vonng.com/ch7/#sec_sharding_key_range">按键的范围分片</a>　·　<a href="https://ddia.vonng.com/ch7/#rebalancing-key-range-sharded-data">再平衡键范围分片数据</a>　·　<a href="https://ddia.vonng.com/ch7/#sec_sharding_hash">按键的哈希分片</a>　·　<a href="https://ddia.vonng.com/ch7/#hash-modulo-number-of-nodes">哈希取模节点数</a>　·　<a href="https://ddia.vonng.com/ch7/#fixed-number-of-shards">固定数量的分片</a>　·　<a href="https://ddia.vonng.com/ch7/#sharding-by-hash-range">按哈希范围分片</a>　·　<a href="https://ddia.vonng.com/ch7/#sec_sharding_consistent_hashing">一致性哈希</a>　·　<a href="https://ddia.vonng.com/ch7/#sec_sharding_skew">倾斜的工作负载与缓解热点</a>　·　<a href="https://ddia.vonng.com/ch7/#sec_sharding_operations">运维：自动/手动再平衡</a></p>
<p><strong><a href="https://ddia.vonng.com/ch7/#sec_sharding_routing">请求路由</a></strong></p>
<p><strong><a href="https://ddia.vonng.com/ch7/#sec_sharding_secondary_indexes">分片与二级索引</a></strong></p>
<p><a href="https://ddia.vonng.com/ch7/#id166">本地二级索引</a>　·　<a href="https://ddia.vonng.com/ch7/#id167">全局二级索引</a></p>
<p><strong><a href="https://ddia.vonng.com/ch7/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch7/#%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 10 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch7/#fig_sharding_replicas">图 7-1</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_encyclopedia">图 7-2</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_hash_mod_n">图 7-3</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_rebalance_fixed">图 7-4</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_hash_range">图 7-5</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_cassandra">图 7-6</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_routing">图 7-7</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_zookeeper">图 7-8</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_local_secondary">图 7-9</a>　<a href="https://ddia.vonng.com/ch7/#fig_sharding_global_secondary">图 7-10</a></p>
</div>
</details>


**阅读说明**　每组知识点上方可回到对应原文，点击正文中的图表编号可对照原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 141 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>分片、分区与副本 · 15 组</summary>
  <div><ul>
<li><strong>格蕾丝·霍珀</strong>　章首引述她在 1962 年对描述数据与关系的思考。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>复制</strong>　同一批数据在不同节点各留一份。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>分片</strong>　把不同记录分配给不同管理单元。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>分区</strong>　很多系统中与分片同义，有时专指单机内的划分。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>节点</strong>　承载一个或多个分片副本的机器或实例。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>分片副本</strong>　某个分片在一个节点上的拷贝。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>领导者</strong>　接收该分片写入的副本。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>追随者</strong>　从领导者接收该分片变化的副本。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>Range</strong>　CockroachDB 称一段范围为 range。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>Region</strong>　HBase、TiDB 中的数据划分单位。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>Tablet</strong>　Bigtable、YugabyteDB 中的表分片。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>vnode</strong>　虚节点，用更细的逻辑单位分摊数据。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>vBucket</strong>　Couchbase 对虚桶的称法。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>网络分区</strong>　部分节点间失去通信的故障。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
<li><strong>《网络创世纪》</strong>　一款常被用来解释 shard 词源的网络游戏。 <a href="/design-notes/ddia/partition/#read-7-0">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>扩展与租户隔离 · 22 组</summary>
  <div><ul>
<li><strong>可伸缩性</strong>　随数据量和请求量增加仍能满足目标的能力。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>水平伸缩</strong>　通过增加机器分担工作，也叫横向伸缩。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>读扩展</strong>　把读取分给更多副本。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>写吞吐量</strong>　单位时间内能处理的写操作数。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>分区键</strong>　用来决定一条记录由哪个分片负责的字段或字段组合。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>键值数据库</strong>　主要按已知键存取值的数据库。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>二级索引</strong>　通过主键以外的属性找记录的结构。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>跨片操作</strong>　需要两个或更多分片参与的操作。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>分布式事务</strong>　协调不同节点共同完成一次事务。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>NUMA</strong>　不同处理器访问不同位置内存的代价并不一样。 <a href="/design-notes/ddia/partition/#read-7-1">详解</a></li>
<li><strong>SaaS</strong>　用户通过服务使用软件，服务方负责运行。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>租户</strong>　服务中的一个客户组织，可以有多个用户。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>多租户</strong>　同一个服务承载多个相互独立的客户数据集。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>物理隔离</strong>　把不同客户的数据放进彼此分开的存储环境。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>性能隔离</strong>　减少一个客户的重操作对其他客户响应速度的影响。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>单元化架构</strong>　把一组租户的应用和存储一起放在相对独立的单元里。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>故障隔离</strong>　限制一次故障能影响到的范围。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>数据驻留</strong>　对数据存放地的要求。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>GDPR</strong>　书中用于说明个人访问及删除数据权利的法规。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>司法管辖区</strong>　一套法律要求适用的地域范围。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>模式迁移</strong>　调整存储记录的结构。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
<li><strong>按租户恢复</strong>　单独把某个客户的数据还原到过去的状态。 <a href="/design-notes/ddia/partition/#read-7-2">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>负载、范围与拆分 · 22 组</summary>
  <div><ul>
<li><strong>均衡</strong>　分配数据和请求时让各节点承担相称的工作。 <a href="/design-notes/ddia/partition/#read-7-3">详解</a></li>
<li><strong>再平衡</strong>　节点或负载变化后重新安排数据位置。 <a href="/design-notes/ddia/partition/#read-7-3">详解</a></li>
<li><strong>倾斜</strong>　少数分片获得了过多数据或请求。 <a href="/design-notes/ddia/partition/#read-7-3">详解</a></li>
<li><strong>热分片</strong>　负载异常高的一片。 <a href="/design-notes/ddia/partition/#read-7-3">详解</a></li>
<li><strong>热点</strong>　工作集中、拖住整体吞吐的位置。 <a href="/design-notes/ddia/partition/#read-7-3">详解</a></li>
<li><strong>热键</strong>　一个键本身就承接了极高流量。 <a href="/design-notes/ddia/partition/#read-7-3">详解</a></li>
<li><strong>定位算法</strong>　给定分区键便能找到负责分片的规则。 <a href="/design-notes/ddia/partition/#read-7-3">详解</a></li>
<li><strong>键范围分片</strong>　将排序后的键空间切成连续区间。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>边界值</strong>　区分相邻两个范围的分界。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>范围扫描</strong>　从起始键顺序读到结束键。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>联合索引</strong>　把几个字段按先后顺序组织成一个查找键。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>有序存储</strong>　让相邻键易于顺序遍历的布局。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>B树</strong>　用有序树页组织键的索引。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>SSTable</strong>　按键排序存放记录的文件。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>时间戳</strong>　本例中记录传感器何时取样的值。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>递增键</strong>　新写入不断趋向排序末端的键。 <a href="/design-notes/ddia/partition/#read-7-4">详解</a></li>
<li><strong>预拆分</strong>　空表开始写入之前先设一组范围。 <a href="/design-notes/ddia/partition/#read-7-5">详解</a></li>
<li><strong>动态分片</strong>　根据数据和负载增减分片。 <a href="/design-notes/ddia/partition/#read-7-5">详解</a></li>
<li><strong>范围拆分</strong>　一个旧范围变成多个连续的子范围。 <a href="/design-notes/ddia/partition/#read-7-5">详解</a></li>
<li><strong>范围合并</strong>　把相邻的小范围并成较大的一片。 <a href="/design-notes/ddia/partition/#read-7-5">详解</a></li>
<li><strong>拆分阈值</strong>　达到规定大小或持续负载时触发拆分的条件。 <a href="/design-notes/ddia/partition/#read-7-5">详解</a></li>
<li><strong>压实</strong>　重写并整理已有文件，这里用来类比拆分的成本。 <a href="/design-notes/ddia/partition/#read-7-5">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>哈希、取模与分配表 · 16 组</summary>
  <div><ul>
<li><strong>哈希函数</strong>　把一个键算成取值范围固定的数。 <a href="/design-notes/ddia/partition/#read-7-6">详解</a></li>
<li><strong>哈希空间</strong>　所有可能输出值的集合。 <a href="/design-notes/ddia/partition/#read-7-6">详解</a></li>
<li><strong>确定性</strong>　同样输入要产生可重复的结果。 <a href="/design-notes/ddia/partition/#read-7-6">详解</a></li>
<li><strong>均匀分布</strong>　不同输入的结果大致分散到整个输出范围。 <a href="/design-notes/ddia/partition/#read-7-6">详解</a></li>
<li><strong>Murmur3</strong>　书中列举的分片哈希函数。 <a href="/design-notes/ddia/partition/#read-7-6">详解</a></li>
<li><strong>跨进程稳定性</strong>　在不同程序实例中计算同一键得到相同的分片依据。 <a href="/design-notes/ddia/partition/#read-7-6">详解</a></li>
<li><strong>取模</strong>　通过除法的余数把数映射到有限个编号。 <a href="/design-notes/ddia/partition/#read-7-7">详解</a></li>
<li><strong>模数</strong>　取余运算中的除数。 <a href="/design-notes/ddia/partition/#read-7-7">详解</a></li>
<li><strong>节点映射</strong>　从键或分片编号确定实际负责机器的关系。 <a href="/design-notes/ddia/partition/#read-7-7">详解</a></li>
<li><strong>数据迁移</strong>　把记录的物理存放位置从一台机器改到另一台。 <a href="/design-notes/ddia/partition/#read-7-7">详解</a></li>
<li><strong>固定分片</strong>　预先确定逻辑分片数量，增删机器时主要调整片的归属。 <a href="/design-notes/ddia/partition/#read-7-8">详解</a></li>
<li><strong>间接映射</strong>　先找到片，再通过另一份分配表找机器。 <a href="/design-notes/ddia/partition/#read-7-8">详解</a></li>
<li><strong>分配表</strong>　记录每个逻辑分片当前位于何处。 <a href="/design-notes/ddia/partition/#read-7-8">详解</a></li>
<li><strong>整片迁移</strong>　把一个分片整体移动，不重算其中每条记录的归属。 <a href="/design-notes/ddia/partition/#read-7-8">详解</a></li>
<li><strong>重新分片</strong>　改动既有数据的分片划分方式。 <a href="/design-notes/ddia/partition/#read-7-8">详解</a></li>
<li><strong>异构节点</strong>　计算或存储能力不同的机器。 <a href="/design-notes/ddia/partition/#read-7-8">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>哈希范围与迁移 · 15 组</summary>
  <div><ul>
<li><strong>哈希范围分片</strong>　给每片分配一段连续的哈希输出。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>复合键</strong>　由多个字段共同组成的键。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>片内排序</strong>　在选定分片后用剩余字段决定顺序。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>聚簇列</strong>　决定同一分区内哪些记录放得更近的列。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>微分区</strong>　Snowflake 自动组织记录的较小存储单位。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>聚簇键</strong>　指导系统把相关记录放在一起的列组合。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>范围边界</strong>　将整个数值空间切为若干段的位置。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>随机边界</strong>　用随机位置划分范围，各段不必等长。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>过滤效率</strong>　查询时跳过无关记录或数据块的能力。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>压缩率</strong>　描述数据压缩后占用空间变化的指标。 <a href="/design-notes/ddia/partition/#read-7-9">详解</a></li>
<li><strong>一致性哈希</strong>　让键分布大致均匀，并尽量减少分配单位变化时需要搬动的键。 <a href="/design-notes/ddia/partition/#read-7-10">详解</a></li>
<li><strong>最高随机权重</strong>　一种一致性哈希方案，也称约会哈希。 <a href="/design-notes/ddia/partition/#read-7-10">详解</a></li>
<li><strong>约会哈希</strong>　新节点可以从许多旧节点分别分到一些键。 <a href="/design-notes/ddia/partition/#read-7-10">详解</a></li>
<li><strong>跳跃一致性哈希</strong>　另一种尽量保持原有键分配的办法。 <a href="/design-notes/ddia/partition/#read-7-10">详解</a></li>
<li><strong>迁移粒度</strong>　一次重分配搬动的是整段范围还是分散的键。 <a href="/design-notes/ddia/partition/#read-7-10">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>热点与再平衡 · 13 组</summary>
  <div><ul>
<li><strong>工作负载</strong>　请求的数量、类型以及这些请求集中在哪些键上。 <a href="/design-notes/ddia/partition/#read-7-11">详解</a></li>
<li><strong>请求速率</strong>　某个键在一段时间内收到请求的快慢。 <a href="/design-notes/ddia/partition/#read-7-11">详解</a></li>
<li><strong>热键隔离</strong>　把高负载的键单独安排到一个分片甚至一台机器。 <a href="/design-notes/ddia/partition/#read-7-11">详解</a></li>
<li><strong>随机后缀</strong>　在原键后加随机编号，使写入分散到多个实际键。 <a href="/design-notes/ddia/partition/#read-7-11">详解</a></li>
<li><strong>读时合并</strong>　读取时重新收集分散的结果组成业务需要的完整答案。 <a href="/design-notes/ddia/partition/#read-7-11">详解</a></li>
<li><strong>热度管理</strong>　根据分片的忙闲程度调整资源。 <a href="/design-notes/ddia/partition/#read-7-11">详解</a></li>
<li><strong>自适应容量</strong>　云服务自动应对负载不均的一种机制。 <a href="/design-notes/ddia/partition/#read-7-11">详解</a></li>
<li><strong>自动再平衡</strong>　系统自己决定何时拆分和迁移。 <a href="/design-notes/ddia/partition/#read-7-12">详解</a></li>
<li><strong>手动再平衡</strong>　管理员明确选择如何调整分片。 <a href="/design-notes/ddia/partition/#read-7-12">详解</a></li>
<li><strong>半自动方案</strong>　系统提出分配建议，管理员决定是否生效。 <a href="/design-notes/ddia/partition/#read-7-12">详解</a></li>
<li><strong>自动伸缩</strong>　随负载变化增加或减少容量。 <a href="/design-notes/ddia/partition/#read-7-12">详解</a></li>
<li><strong>失效检测</strong>　根据一段时间内观察到的响应判断机器是否还能服务。 <a href="/design-notes/ddia/partition/#read-7-12">详解</a></li>
<li><strong>级联失效</strong>　一处故障引出的额外负载让其他节点也相继失效。 <a href="/design-notes/ddia/partition/#read-7-12">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>请求路由与协调 · 17 组</summary>
  <div><ul>
<li><strong>请求路由</strong>　把请求送到真正负责目标记录的节点。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>服务发现</strong>　找出当前可以提供某项服务的实例。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>路由层</strong>　只负责查找目标和转交请求的中间服务。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>感知分片的客户端</strong>　自己掌握分片规则和节点位置的客户端。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>协调服务</strong>　维护供多个组件共同依赖的分配信息。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>权威映射</strong>　在各方看法冲突时用来确认分片归属的记录。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>脑裂</strong>　互相隔离的协调者分别给出不相容的决定。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>共识</strong>　多个参与者就一项决定形成共同结果。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>ZooKeeper</strong>　用于协调节点并维护分片分配信息的服务。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>etcd</strong>　可以保存节点和服务位置等共享信息的协调服务。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>订阅</strong>　某项记录有变化时由系统主动通知使用者。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>配置服务器</strong>　MongoDB 中维护集群配置信息的服务。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>mongos</strong>　MongoDB 中接收并路由请求的进程。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>Raft</strong>　一些系统内置的共识协议。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>流言协议</strong>　节点之间不断交换自己知道的集群变化。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>DNS</strong>　通过名字取得可连接地址的系统。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
<li><strong>OLTP</strong>　以单笔业务的查询、修改为主的在线事务处理。 <a href="/design-notes/ddia/partition/#read-7-13">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>二级索引与跨片读写 · 21 组</summary>
  <div><ul>
<li><strong>主键</strong>　唯一标识记录的键。 <a href="/design-notes/ddia/partition/#read-7-14">详解</a></li>
<li><strong>主键索引</strong>　以主键为入口定位记录的结构。 <a href="/design-notes/ddia/partition/#read-7-14">详解</a></li>
<li><strong>属性查询</strong>　给出颜色等属性来寻找对应记录。 <a href="/design-notes/ddia/partition/#read-7-14">详解</a></li>
<li><strong>全文搜索</strong>　按文章中出现的词找到文档。 <a href="/design-notes/ddia/partition/#read-7-14">详解</a></li>
<li><strong>索引值</strong>　被用作查找条件的具体字段值。 <a href="/design-notes/ddia/partition/#read-7-14">详解</a></li>
<li><strong>本地二级索引</strong>　只收录本分片记录的辅助索引。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>按文档分区</strong>　文档和指向它的索引条目由同一片管理。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>倒排列表</strong>　某个词或属性值对应的一批记录编号。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>color:red</strong>　从红色这个条件查找车辆编号的索引项。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>make</strong>　车辆例子中存放品牌的属性。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>分散查询</strong>　将同一筛选条件发往多个分片。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>汇总结果</strong>　把各分片匹配到的记录合在一起。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>尾延迟放大</strong>　请求要等待许多参与者时，遇到慢响应的概率增加。 <a href="/design-notes/ddia/partition/#read-7-15">详解</a></li>
<li><strong>全局二级索引</strong>　收录全部主数据分片中符合条件的记录。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
<li><strong>词项</strong>　查询能单独使用的某个词或属性值。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
<li><strong>按词项分区</strong>　由索引值而非原记录位置决定索引分片。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
<li><strong>列表交集</strong>　在多个条件对应的编号集合里都出现的编号。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
<li><strong>回表</strong>　先得到编号，再据此取完整记录。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
<li><strong>原子更新</strong>　要求主记录和相关索引修改共同生效。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
<li><strong>异步索引</strong>　主记录先更新，索引稍后才跟进。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
<li><strong>陈旧结果</strong>　索引还显示更新前的内容。 <a href="/design-notes/ddia/partition/#read-7-16">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:1">文献 1</a></strong>　Claire Giordano · Understanding partitioning and sharding in Postgres and Citus</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:2">文献 2</a></strong>　Brandur Leach · Partitioning in Postgres, 2022 edition</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:3">文献 3</a></strong>　Raph Koster · Database “sharding” came from UO?</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:4">文献 4</a></strong>　Garrett Fidalgo · Herding elephants: Lessons learned from sharding Postgres at Notion</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:5">文献 5</a></strong>　Ulrich Drepper · What Every Programmer Should Know About Memory</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:6">文献 6</a></strong>　Jingyu Zhou et al. · FoundationDB: A Distributed Unbundled Transactional Key Value Store</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:7">文献 7</a></strong>　Marco Slot · Citus 12: Schema-based sharding for PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:8">文献 8</a></strong>　Robisson Oliveira · Reducing the Scope of Impact with Cell-Based Architecture</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:9">文献 9</a></strong>　Gwen Shapira · Things DBs Don’t Do - But Should</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:10">文献 10</a></strong>　Malte Schwarzkopf, Eddie Kohler, M. Frans Kaashoek, and Robert Morris · Position: GDPR Compliance by Construction</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:11">文献 11</a></strong>　Gwen Shapira · Introducing pg_karnak: Transactional schema migration across tenant databases</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:12">文献 12</a></strong>　Arka Ganguli, Guido Iaquinti, Maggie Zhou, and Rafael Chacón · Scaling Datastores at Slack with Vitess</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:13">文献 13</a></strong>　Ikai Lan · App Engine Datastore Tip: Monotonically Increasing Values Are Bad</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:14">文献 14</a></strong>　Enis Soztutar · Apache HBase Region Splitting and Merging</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:15">文献 15</a></strong>　Eric Evans · Rethinking Topology in Cassandra</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:16">文献 16</a></strong>　Martin Kleppmann · Java’s hashCode Is Not Safe for Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:17">文献 17</a></strong>　Mostafa Elhemali et al. · Amazon DynamoDB: A Scalable, Predictably Performant, and Fully Managed NoSQL Database Service</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:18">文献 18</a></strong>　Brandon Williams · Virtual Nodes in Cassandra 1.2</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:19">文献 19</a></strong>　Branimir Lambov · New Token Allocation Algorithm in Cassandra 3.0</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:20">文献 20</a></strong>　David Karger, Eric Lehman, Tom Leighton, Rina Panigrahy, Matthew Levine, and Daniel Lewin · Consistent Hashing and Random Trees: Distributed Caching Protocols for Relieving Hot Spots on the World Wide Web</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:21">文献 21</a></strong>　Damian Gryski · Consistent Hashing: Algorithmic Tradeoffs</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:22">文献 22</a></strong>　David G. Thaler and Chinya V. Ravishankar · Using name-based mappings to increase hit rates</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:23">文献 23</a></strong>　John Lamping and Eric Veach · A Fast, Minimal Memory, Consistent Hash Algorithm</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:24">文献 24</a></strong>　Samuel Axon · 3% of Twitter’s Servers Dedicated to Justin Bieber</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:25">文献 25</a></strong>　Gerald Guo and Thawan Kooburat · Scaling services with Shard Manager</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:26">文献 26</a></strong>　Sangmin Lee, Zhenhua Guo, Omer Sunercan, Jun Ying, Thawan Kooburat, Suryadeep Biswal, Jun Chen, Kun Huang, Yatpang Cheung, Yiding Zhou, Kaushik Veeraraghavan, Biren Damani, Pol Mauri Ruiz, Vikas Mehta, and Chunqiang Tang · Shard Manager: A Generic Shard Management Framework for Geo-distributed Applications</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:27">文献 27</a></strong>　Scott Lystig Fritchie · A Critique of Resizable Hash Tables: Riak Core &amp; Random Slicing</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:28">文献 28</a></strong>　Andy Warfield · Building and operating a pretty big storage system called S3</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:29">文献 29</a></strong>　Rich Houlihan · DynamoDB adaptive capacity: smooth performance for chaotic workloads (DAT327)</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:30">文献 30</a></strong>　Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze · Introduction to Information Retrieval</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–34</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:31">文献 31</a></strong>　Michael Busch, Krishna Gade, Brian Larson, Patrick Lok, Samuel Luckenbill, and Jimmy Lin · Earlybird: Real-Time Search at Twitter</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:32">文献 32</a></strong>　Nadav Har’El · Indexing in Cassandra 3</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:33">文献 33</a></strong>　Zachary Tong · Customizing Your Document Routing</li>
<li><strong><a href="https://ddia.vonng.com/ch7/#fn:34">文献 34</a></strong>　Andrew Pavlo · H-Store Frequently Asked Questions</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

把所有传感器当月的读数放在一起，查一个月的数据很方便，今天的新读数却也挤到了同一台机器。换成按设备编号分散写入，按月查全网就得访问更多地方。分片设计要同时看数据量、请求集中在哪些键、扩容要搬多少数据，以及怎样找到迁移后的记录。二手车检索进一步说明，按车辆编号分得再均匀，也得另想办法回答「哪些车是红色的」。

**用同一批传感器数据比较三种组织方法**

| 怎样组织 | 写到哪里 | 查询一个月的代价 |
| --- | --- | --- |
| 按时间范围 | 新数据都写当前范围 | 可以连续扫描 |
| 传感器编号在前，时间在后 | 多台设备可以写到不同范围 | 每台设备各扫一段 |
| 将设备编号哈希，片内按时间排列 | 不同设备有机会分散到不同分片 | 知道设备就能定位，再在片内扫时间范围 |

## 三、按原文顺序梳理的 260 个知识点 {#study-points}

### 导言 {#read-7-0}

[回看原文 · 导言](https://ddia.vonng.com/ch7/)
{.study-source}

1. *背景* **章首视角**　霍珀提出用定义、优先级及数据关系来描述计算问题。
2. *支撑* **两类分布**　先区分把同一数据多存几份与让不同节点存不同部分。
3. *核心* **逻辑归属**　通常一条记录只归一个分片。
4. *支撑* **局部独立**　每片可视为一个小数据库，能单独完成许多操作。
5. *支撑* **跨片例外**　有的数据库还能在一次操作里使用多个分片。
6. *支撑* **物理冗余**　同一分片可在多台机器上保存副本。
7. *支撑* **组合收益**　单条记录只有一个逻辑归属，依然可以靠复制容错。
8. *核心* **[图 7-1](https://ddia.vonng.com/ch7/#fig_sharding_replicas) · 沿分片看**　同一分片的领导者和追随者分散在不同节点。
9. *支撑* **沿节点看**　同一台机器可以负责甲片的写入，同时跟随乙片。
10. *背景* **Kafka用语**　Kafka 把这种划分叫 partition。
11. *背景* **范围用语**　CockroachDB 说 range，HBase 与 TiDB 说 region。
12. *背景* **表分片用语**　Bigtable 和 YugabyteDB 说 tablet。
13. *背景* **虚拟单位**　Cassandra、ScyllaDB 和 Riak 使用 vnode，Couchbase 使用虚桶。
14. *支撑* **术语边界**　某些数据库把表在同一实例内的划分与跨机器分片分开称呼。
15. *背景* **词源说法**　一种解释来自游戏中碎水晶映出的多个世界。
16. *背景* **另一说法**　也有人从早期系统名称的缩写解释 shard 一词。
17. *核心* **同名陷阱**　网络分区说的是通信中断，拆数据时谈的分区是一项设计决定。

### 分片的利与弊 {#read-7-1}

[回看原文 · 分片的利与弊](https://ddia.vonng.com/ch7/#sec_sharding_reasons)
{.study-source}

18. *核心* **容量瓶颈**　单机装不下所有数据时，要让不同机器分别承担一部分。
19. *支撑* **写入瓶颈**　写太多时，仅增加完整副本不会减少每份需要处理的修改。
20. *支撑* **读取瓶颈**　若只是查询量大，可以先考虑第 6 章的读副本。
21. *支撑* **横向扩展**　把原本集中到一台机器的负载分给多台。
22. *支撑* **采用时机**　仅靠单机仍能满足需求时，提前分片会带来管理负担。
23. *核心* **键的决定**　相同分区键的记录会一起落在同一片。
24. *支撑* **已知分区键**　可直接定位所需的数据范围。
25. *支撑* **未知分区键**　可能要在所有片上尝试同一项查询。
26. *支撑* **键值模型**　常规查找已给出目标键，容易据此分片。
27. *支撑* **其他查询**　二级索引和关联查询所需的数据可能分散。
28. *支撑* **写入范围**　相关记录不在一起时，一次逻辑写入触及多片。
29. *支撑* **事务代价**　多处修改需要一致生效时，分布式事务比单机事务复杂。
30. *支撑* **单机用途**　即使在一台机器上，也可分片利用多核和内存局部性。
31. *背景* **实现线索**　书中用 Redis、VoltDB、FoundationDB 等讨论把工作分配给不同处理单元。

### 面向多租户的分片 {#read-7-2}

[回看原文 · 面向多租户的分片](https://ddia.vonng.com/ch7/#sec_sharding_multitenancy)
{.study-source}

32. *背景* **营销服务例子**　注册企业是租户，企业员工是其中的账号。
33. *支撑* **天然边界**　一个租户通常拥有一套与他人分开的数据。
34. *支撑* **独占方案**　每个租户可以有一个独立分片。
35. *支撑* **合并方案**　小租户也可以共用较大的分片。
36. *支撑* **落地方式**　可用独立数据库，也可在同一个大系统内划分。
37. *支撑* **性能影响**　分开部署可减少重计算拖慢其他客户的机会。
38. *支撑* **访问风险**　物理隔离能降低权限逻辑出错后跨租户泄露的可能。
39. *核心* **单元范围**　隔离可从数据库上移到为这些租户服务的应用进程。
40. *支撑* **故障范围**　一个单元失效时，其他单元仍可相对独立地运行。
41. *支撑* **单独备份**　每个租户有自己的恢复材料。
42. *支撑* **单独回退**　某企业误删数据时，可以仅恢复该企业。
43. *支撑* **导出与删除**　若个人数据按人集中，就更容易找全该人的数据。
44. *支撑* **地域放置**　满足特定地域要求时，可把租户分片指定到合适的区域。
45. *支撑* **迁移顺序**　可以分批把租户移到新模式，缩小一次改动的影响。
46. *核心* **大客户问题**　单个租户超过机器容量，还得在租户内部继续分。
47. *支撑* **小客户问题**　一客一库可能带来过多分片和管理负担。
48. *支撑* **查询代价**　未来若需要跨租户关联，原来的独立边界就会增加工作。

### 键值数据的分片 {#read-7-3}

[回看原文 · 键值数据的分片](https://ddia.vonng.com/ch7/#sec_sharding_key_value)
{.study-source}

49. *支撑* **两项目标**　既要把存储量分开，也要让查询和写入分开。
50. *支撑* **理想假设**　暂时不计复制以及协调代价。
51. *支撑* **容量上界**　十台均衡节点理论上可以装下一台的十倍数据。
52. *支撑* **吞吐上界**　若每份工作也均分，十台理论上可以处理十倍读写。
53. *支撑* **加入节点**　十台增加到十一台时要让新机器接到实际工作。
54. *支撑* **移除节点**　减少到九台时要由留下的机器接走原来的负载。
55. *核心* **极端反例**　只有一台繁忙、九台闲置，整个集群仍受一台机器限制。
56. *支撑* **数据倾斜**　键数量相同也可能有些键关联了更大的值。
57. *支撑* **访问倾斜**　少数名人账号能吸引大多数访问。
58. *支撑* **可查找性**　分配要兼顾均匀与可定位，读时必须知道该问谁。

### 按键的范围分片 {#read-7-4}

[回看原文 · 按键的范围分片](https://ddia.vonng.com/ch7/#sec_sharding_key_range)
{.study-source}

59. *核心* **[图 7-2](https://ddia.vonng.com/ch7/#fig_sharding_encyclopedia) · 百科分卷**　标题相当于分区键，每卷容纳一段连续的标题。
60. *支撑* **定位一步**　比较标题与各卷的边界就知道要拿哪卷。
61. *支撑* **分界原则**　每个字母开头的词条数量不同，按同样多的字母分卷不一定均匀。
62. *支撑* **手工划界**　管理员知道分布时可以指定边界。
63. *支撑* **自动划界**　数据库也可跟踪数据分布自动调整。
64. *背景* **应用实例**　Bigtable、HBase 等使用按范围管理数据的办法。
65. *支撑* **片内顺序**　每片内仍可用 B 树或 SSTable 保存有序键。
66. *支撑* **范围优势**　相邻目标集中在一起，方便连续读取。
67. *支撑* **传感器方案**　按测量时间排序，取得某月读数只需检查对应时间范围。
68. *支撑* **按月分片**　历史各月分别归属于自己的分片。
69. *核心* **当前月过热**　新读数都记录当下的时间，所以全部写进本月。
70. *支撑* **历史片空闲**　旧月份仍占容量，却几乎不分担新增写入。
71. *支撑* **改键顺序**　把设备编号放在时间戳前面，先分设备再排日期。
72. *支撑* **分散前提**　需要很多不同设备同时产生数据，才能把写入打散。
73. *支撑* **单设备读取**　已知设备编号时仍能顺着时间查。
74. *核心* **全网代价**　查全体设备某月读数要为各设备分别做范围查询。

### 再平衡键范围分片数据 {#read-7-5}

[回看原文 · 再平衡键范围分片数据](https://ddia.vonng.com/ch7/#rebalancing-key-range-sharded-data)
{.study-source}

75. *支撑* **空库难点**　还没数据就缺少据以划分的分布。
76. *支撑* **提前配置**　HBase 和 MongoDB 等允许先给出初始范围。
77. *支撑* **信息要求**　预拆分需要大致预知将来常见的键。
78. *支撑* **初期风险**　如果只有一个起始分片，早期流量可能全压在一台机器上。
79. *核心* **扩张办法**　把增长的一段拆成几个相邻子范围。
80. *支撑* **物理分散**　拆开后子范围才能放到不同节点。
81. *支撑* **收缩办法**　大量删除后可合并已经变小的相邻范围。
82. *支撑* **大小触发**　书中举出 HBase 默认 10 GB 的分片大小例子。
83. *支撑* **流量触发**　有些系统还观察写吞吐量是否持续超标。
84. *支撑* **小而热**　即使占用空间不大也可能因写得太频繁被拆。
85. *支撑* **动态收益**　分片数量能随数据库的规模变化。
86. *核心* **成本来源**　拆开时往往需要把全部相关数据重新写入新文件。
87. *支撑* **负载叠加**　最需要拆的分片本来可能就非常忙，重写开销可能压垮它。

### 按键的哈希分片 {#read-7-6}

[回看原文 · 按键的哈希分片](https://ddia.vonng.com/ch7/#sec_sharding_hash)
{.study-source}

88. *核心* **基本思路**　先改变键的排列位置，再按计算结果分配。
89. *支撑* **连续输入**　邻近的时间戳可以得到相距很远的结果。
90. *支撑* **32位例子**　无符号 32 位结果从 0 到 2³²−1。
91. *支撑* **分布要求**　大量不同的相似键也应大致铺开。
92. *支撑* **重复输入**　同一个分区键反复计算仍得到同一值。
93. *支撑* **函数选择**　分片关注稳定分布和不同节点间结果一致。
94. *背景* **数据库例子**　书中列出 MongoDB 与 Cassandra、ScyllaDB 的不同选择。
95. *支撑* **语言陷阱**　语言运行时的对象哈希未必保证不同进程给出相同结果。
96. *核心* **取舍**　原键的邻近关系被打散，范围查询也失去原有便利。

### 哈希取模节点数 {#read-7-7}

[回看原文 · 哈希取模节点数](https://ddia.vonng.com/ch7/#hash-modulo-number-of-nodes)
{.study-source}

97. *支撑* **十台编号**　节点从 0 编到 9。
98. *支撑* **直接计算**　哈希值对 10 取余，结果就是十进制个位。
99. *支撑* **成立条件**　节点数不变时，每次都能算出同一台机器。
100. *核心* **[图 7-3](https://ddia.vonng.com/ch7/#fig_sharding_hash_mod_n) · 从三到四**　先找原来都在节点 0 的哈希值 0、3、6、9。
101. *支撑* **哈希值0**　除以 3 或 4 都余 0，可以不搬。
102. *支撑* **哈希值3**　原来余 0，现在余 3，交给新节点。
103. *支撑* **哈希值6**　现在余 2，要从旧节点 0 搬到旧节点 2。
104. *支撑* **哈希值9**　现在余 1，要从旧节点 0 搬到旧节点 1。
105. *核心* **额外迁移**　增加机器造成的流量不只流向新机器，原有机器之间也在搬。
106. *支撑* **原因**　键的哈希值没有变，改变的是最后一步的除数。
107. *支撑* **目标**　尽量只移动为恢复均衡所必需的数据。

### 固定数量的分片 {#read-7-8}

[回看原文 · 固定数量的分片](https://ddia.vonng.com/ch7/#fixed-number-of-shards)
{.study-source}

108. *核心* **多设一层**　选一个远多于机器数量的逻辑分片数。
109. *支撑* **例子起点**　十台机器先分出 1,000 个逻辑分片。
110. *支撑* **起始分配**　每台正好负责 100 片。
111. *支撑* **键到分片**　对 1,000 取余，结果是分片号。
112. *支撑* **片到节点**　用另外保存的表找到对应机器。
113. *支撑* **[图 7-4](https://ddia.vonng.com/ch7/#fig_sharding_rebalance_fixed) · 新节点加入**　从已有机器各选出一些完整分片交给新节点。
114. *支撑* **保持不变**　键的分片号和总分片数都不变。
115. *支撑* **变化部分**　只有被移动的分片需要调整节点归属。
116. *支撑* **传输窗口**　复制文件需要时间，完成前仍按原来的对应关系服务。
117. *支撑* **选择总数**　因数多的总数能在不同规模集群间均分。
118. *支撑* **性能差异**　强一些的机器可以多承担若干片。
119. *背景* **采用实例**　Citus、Riak、Elasticsearch、Couchbase 等体现这种分配思想。
120. *支撑* **扩展上限**　如果机器比片还多，单靠重分配没法给每台机器分一片。
121. *支撑* **重划成本**　拆旧片并写新文件会需要额外空间。
122. *支撑* **在线限制**　有些系统重新分片时无法继续接收写入。
123. *支撑* **数据增长**　固定片数下单片平均大小随数据总量增长。
124. *支撑* **片太大**　搬迁或故障恢复要传输大量数据。
125. *支撑* **片太小**　大量单元各自带来管理开销。
126. *核心* **初始难题**　如果未来规模差别很大，很难一次选中始终合适的数量。

### 按哈希范围分片 {#read-7-9}

[回看原文 · 按哈希范围分片](https://ddia.vonng.com/ch7/#sharding-by-hash-range)
{.study-source}

127. *核心* **组合目标**　保留按范围拆分的灵活性，同时把原本相邻的键分散。
128. *支撑* **先做变换**　这里切分的是哈希输出空间。
129. *支撑* **[图 7-5](https://ddia.vonng.com/ch7/#fig_sharding_hash_range) · 缩小的空间**　示例把结果缩成 16 位，便于在纸上比较边界。
130. *支撑* **取值数量**　0 到 65,535 包含 65,536 个可能的值。
131. *支撑* **第一段**　0 至 16,383 属于分片 0。
132. *支撑* **第二段**　16,384 至 32,767 属于分片 1。
133. *支撑* **边界检查**　16,383 与 16,384 在不同分片，前者仍属于第一段。
134. *支撑* **实际位宽**　实际的哈希值通常至少有 32 位。
135. *支撑* **相似输入**　即使时间戳相邻，结果也可能分到完全不同的段。
136. *支撑* **动态调整**　可像原键范围一样拆大段、合小段。
137. *核心* **失去的顺序**　按原分区键查询一段范围时，目标可能散布在全部分片。
138. *支撑* **局部补救**　多列键可以只用第一列选择分片。
139. *支撑* **查询条件**　固定第一列后，其他列排序仍能支持高效的范围查询。
140. *背景* **BigQuery**　分区键决定分区，聚簇列帮助安排内部顺序。
141. *背景* **Snowflake**　系统自动划分微分区，用户仍能指定聚簇键。
142. *背景* **Delta·Lake**　支持手工或自动划分并使用聚簇键。
143. *支撑* **聚簇收益**　相近数据放在一起还有利于压缩和过滤。
144. *背景* **数据库选择**　YugabyteDB 和 DynamoDB 使用哈希范围，MongoDB 也能选择。
145. *支撑* **[图 7-6](https://ddia.vonng.com/ch7/#fig_sharding_cassandra) · 随机切分**　图中 0 至 1,023 的空间按随机边界拆开，一个节点得到三段。
146. *支撑* **实现参数**　书中列出的默认范围数是 Cassandra 每节点 8 个、ScyllaDB 每节点 256 个。
147. *支撑* **大小抵消**　一台机器分得多段，可让偏大和偏小的范围相互抵消。
148. *支撑* **入群动作**　新节点 3 从节点 1 取得两段的一部分。
149. *支撑* **另一来源**　节点 2 也把自己一段中的一部分交出去。
150. *支撑* **离群动作**　移除相应的边界可以合并范围。
151. *核心* **移动范围**　原有节点只需交出被划走的部分。

### 一致性哈希 {#read-7-10}

[回看原文 · 一致性哈希](https://ddia.vonng.com/ch7/#sec_sharding_consistent_hashing)
{.study-source}

152. *核心* **第一项目标**　各分片接到的键数量大致均衡。
153. *核心* **第二项目标**　分片数量改变时尽量少让已有键改变归属。
154. *支撑* **名词边界**　此处一致性描述分配的稳定性。
155. *支撑* **副本区别**　它不保证几个副本读到同一个值。
156. *支撑* **事务区别**　它也不负责维护 ACID 的业务一致性。
157. *支撑* **范围路线**　Cassandra 一类做法加入节点时拆开少数现有范围。
158. *支撑* **散键路线**　约会哈希与跳跃一致性哈希可以从各个旧节点选出单独的键。
159. *支撑* **选择依据**　要考虑应用搬一段连续数据方便，还是逐键移动方便。

### 倾斜的工作负载与缓解热点 {#read-7-11}

[回看原文 · 倾斜的工作负载与缓解热点](https://ddia.vonng.com/ch7/#sec_sharding_skew)
{.study-source}

160. *核心* **键数的盲点**　分片键的数量接近，背后的数据大小和请求频率仍可能相差很远。
161. *支撑* **名人案例**　有数百万粉丝的用户发起活动会带来短时集中访问。
162. *支撑* **定位热键**　热点可能是名人账号，也可能是大家集中评论的事件。
163. *支撑* **同键限制**　哈希会把同一个键反复送往同一处。
164. *支撑* **单独放置**　把过热的键从普通键中隔离，可以减少牵连。
165. *支撑* **专机上限**　单独给它一台机器也只得到一台的处理能力。
166. *核心* **拆键步骤**　对热点请求增加随机前缀或后缀。
167. *支撑* **编号计算**　两位十进制编号能产生从 00 到 99 的一百种选择。
168. *支撑* **写入分散**　原来只发往一个键的写入改发到一百个不同键。
169. *支撑* **分片差别**　一百个键可能仍有多个落在同一片。
170. *支撑* **读取成本**　查原来完整的结果必须找齐这一百份并合并。
171. *核心* **收益范围**　拆散的是写入，处理一次完整读取时各片仍要参加。
172. *支撑* **冷键代价**　低频键用同样做法只会平添查找和记录成本。
173. *支撑* **额外状态**　应用要知道哪些键已经拆分。
174. *支撑* **转换时机**　还得设计普通键升为热键的处理流程。
175. *支撑* **随时间变化**　今天最热的事件可能很快就无人关注。
176. *背景* **云服务做法**　亚马逊把这类自动调节称为热度管理或自适应容量。

### 运维：自动/手动再平衡 {#read-7-12}

[回看原文 · 运维：自动/手动再平衡](https://ddia.vonng.com/ch7/#sec_sharding_operations)
{.study-source}

177. *支撑* **控制范围**　决策包括何时拆、从哪里移、移到哪里。
178. *支撑* **全自动收益**　日常运维需要的人工干预更少。
179. *背景* **云上例子**　DynamoDB 宣称可在几分钟内增加或减少分片。
180. *支撑* **手工控制**　人员可以根据现场状况决定暂缓操作。
181. *背景* **折中产品**　Couchbase 和 Riak 可先计算推荐方案，再等待确认。
182. *支撑* **迁移成本**　大量数据要经过磁盘和网络，迁移不是免费的。
183. *核心* **误判开端**　节点过载导致答复变慢，故障检测可能把它当作已失效。
184. *支撑* **自动反应**　系统开始把工作转移出去。
185. *支撑* **连锁影响**　新负载和迁移流量又使其他节点变慢。
186. *支撑* **故障扩大**　其他节点也被误判并移走工作，形成循环。
187. *支撑* **复核价值**　人工参与会放慢反应，却有机会中止这类错误循环。

### 请求路由 {#read-7-13}

[回看原文 · 请求路由](https://ddia.vonng.com/ch7/#sec_sharding_routing)
{.study-source}

188. *核心* **两次查找**　先用键算出分片，再确定这一片此刻归哪个节点。
189. *支撑* **位置变化**　迁移、加入和退出都可能使之前记住的地址过时。
190. *支撑* **[图 7-7](https://ddia.vonng.com/ch7/#fig_sharding_routing) · 任意节点**　客户端可以先找任一节点，由它自己处理或转交目标。
191. *支撑* **中间层方案**　所有请求先经过专门的路由服务。
192. *支撑* **直接方案**　客户端自己根据分配表直接联系目标节点。
193. *支撑* **责任移动**　选择哪种方案，决定谁负责维护最新位置。
194. *支撑* **决策问题**　要有办法决定分片放在哪里。
195. *支撑* **容错问题**　单一协调者停机时也要能继续管理分片。
196. *支撑* **双重决定**　若旧协调者仍在工作，两个协调者可能给出矛盾分配。
197. *支撑* **通知问题**　新分配需要让所有负责路由的参与者知道。
198. *核心* **在途请求**　新机器已接管时，发给旧地址的请求可能还在路上。
199. *支撑* **[图 7-8](https://ddia.vonng.com/ch7/#fig_sharding_zookeeper) · 注册**　节点向 ZooKeeper 登记，分配信息集中维护。
200. *支撑* **权威来源**　协调服务利用共识避免矛盾的决定。
201. *支撑* **订阅通知**　路由层或客户端订阅变更以便更新本地映射。
202. *支撑* **触发事件**　分片换主、节点加入或退出都可能触发通知。
203. *背景* **产品用例**　HBase 与 SolrCloud 使用 ZooKeeper。
204. *背景* **服务定位**　Kubernetes 用 etcd 记录服务实例运行位置。
205. *背景* **MongoDB**　配置服务器保存信息，mongos 承担路由。
206. *背景* **内置协调**　Kafka、YugabyteDB 和 TiDB 采用内置 Raft 协议。
207. *支撑* **另一方式**　Cassandra、ScyllaDB 和 Riak 通过流言协议传播状态。
208. *支撑* **一致性差别**　流言交换期间，不同部分可能对同一分片有不同认识。
209. *支撑* **架构联系**　部分无主系统本来就允许较弱的一致性。
210. *核心* **首次连接**　无论谁负责路由，客户端首先仍得知道一个可用地址。
211. *支撑* **DNS适用处**　入口地址变化较慢时，DNS 通常足够。
212. *支撑* **分析查询差别**　事务常寻找单个键，分析查询常要并行连接和汇总很多片。

### 分片与二级索引 {#read-7-14}

[回看原文 · 分片与二级索引](https://ddia.vonng.com/ch7/#sec_sharding_secondary_indexes)
{.study-source}

213. *支撑* **已知主键**　分区键若取自主键或它的前一部分，就可以直接定位。
214. *支撑* **二级入口**　只知道某个属性时可能对应很多不同记录。
215. *支撑* **活动例子**　查用户 123 的全部操作，结果不止一行。
216. *支撑* **文本例子**　找所有含 hogwash 的文章，词语不能代替文章编号。
217. *支撑* **车辆例子**　红色对应许多不同的车。
218. *背景* **数据库差异**　键值系统未必提供二级索引，搜索引擎尤其依赖这类索引。
219. *核心* **设计问题**　需要决定让索引跟随记录存放，还是按属性值独立分配。

### 本地二级索引 {#read-7-15}

[回看原文 · 本地二级索引](https://ddia.vonng.com/ch7/#id166)
{.study-source}

220. *支撑* **[图 7-9](https://ddia.vonng.com/ch7/#fig_sharding_local_secondary) · 先看车号**　车辆编号 0 到 499 属于分片 0。
221. *支撑* **另一片**　500 到 999 属于分片 1。
222. *支撑* **颜色条件**　车号决定存放位置，颜色不决定。
223. *支撑* **品牌条件**　可以另外为品牌创建索引。
224. *支撑* **新增红车**　该车所在片把它的 ID 加入本地红色倒排列表。
225. *支撑* **删除车辆**　同一片负责从索引里去掉对应关系。
226. *支撑* **修改属性**　同一片可以维护本记录相关的索引变化。
227. *核心* **写入好处**　主记录和它的本地索引可在一片内完成修改。
228. *支撑* **已知分区**　查指定分区内的属性，只需搜那一片。
229. *支撑* **部分答案**　如果只愿意看部分匹配，任一片可以先提供它的结果。
230. *支撑* **完整答案**　两片都可能有红车，先搜完一片不能宣布结束。
231. *核心* **完整查询**　缺少分区键时必须问遍所有可能分片，再合并编号。
232. *支撑* **并行局限**　即使同时发出，也要等最慢的必要响应。
233. *支撑* **吞吐局限**　增加片数可以增加容量，每片仍要处理每次全局搜索。
234. *背景* **系统例子**　书中列出 MongoDB、Elasticsearch、SolrCloud 等使用本地二级索引的系统。

### 全局二级索引 {#read-7-16}

[回看原文 · 全局二级索引](https://ddia.vonng.com/ch7/#id167)
{.study-source}

235. *支撑* **覆盖范围**　同一个颜色条目下可以列出来自任何片的车辆 ID。
236. *支撑* **单点问题**　把完整全局索引塞到一台会形成新的瓶颈。
237. *核心* **独立分片**　全局索引自身也要切分，切法可以不同于车辆表。
238. *支撑* **[图 7-10](https://ddia.vonng.com/ch7/#fig_sharding_global_secondary) · 红色路线**　红车编号集中在 color:red 这个索引项。
239. *支撑* **颜色边界**　a 到 r 开头的颜色在索引片 0，因此 red 从这里找。
240. *支撑* **另一范围**　s 到 z 开头的颜色在索引片 1。
241. *支撑* **品牌边界**　品牌有自己的范围，图中分界在 f 与 h 之间。
242. *支撑* **范围选择**　可按词项的字母顺序分段。
243. *支撑* **哈希选择**　也可以对词项取哈希后分片。
244. *核心* **单条件收益**　只查红车 ID 时能直接取对应的一个倒排列表。
245. *支撑* **完整记录**　拿到编号后仍可能访问许多主数据分片。
246. *支撑* **多条件**　颜色和品牌可能落在不同索引片。
247. *支撑* **交集算法**　要求既是红色又是某品牌时，保留两个列表都出现的编号。
248. *支撑* **传输成本**　短列表容易交换，长列表的网络传输可能相当昂贵。
249. *支撑* **写入扇出**　新增一辆车可能要更新车辆片、颜色片和品牌片。
250. *核心* **同步方案**　可用分布式事务让主记录和相关索引共同完成。
251. *支撑* **异步方案**　先更新主记录，随后维护索引，期间查询可能遗漏新车。
252. *背景* **实现例子**　CockroachDB、TiDB、YugabyteDB 使用全局二级索引。
253. *背景* **DynamoDB**　同时提供两类索引，其中全局索引异步反映修改。
254. *支撑* **适用负载**　读多写少且列表不太长时，全局索引有吸引力。

### 总结 {#read-7-17}

[回看原文 · 总结](https://ddia.vonng.com/ch7/#summary)
{.study-source}

255. *核心* **分配判断**　先确认主流访问能否给出分区键。
256. *支撑* **范围判断**　需要连续扫描时要保留相应字段的顺序。
257. *支撑* **热点判断**　检查新写入集中在相邻键还是同一个键。
258. *支撑* **迁移判断**　找出增加机器后哪些数据需要搬动。
259. *支撑* **索引判断**　分开计算更新记录、查询编号、读取完整结果分别会访问哪些片。
260. *核心* **下一章**　若一次更新需要两个分片配合，其中一片成功另一片失败，就进入事务问题。

## 四、逻辑关系 {#relations}

**分片、分区与副本**

- 分片决定记录归属 `--并列-->` 复制决定同一记录存几份
- 沿分片找副本 `--对比-->` 沿节点看它同时承担哪些角色

**扩展与租户隔离**

- 读取超载时增加副本 `--对比-->` 数据或写入超载时分片
- 按同一字段集中记录 `--因果-->` 按这个字段查询可少访问节点
- 租户自成一组 `--因果-->` 可独立迁移、恢复或选择存放地区
- 少数超大租户可能要再拆 `--对比-->` 许多小租户可能要合放

**负载、范围与拆分**

- 数据量均衡 `--并列-->` 访问量均衡 `--并列-->` 扩缩容时可调整
- 时间排第一 `--因果-->` 新记录聚在末端 `--因果-->` 当前月成为热点
- 时间优先便于跨设备查询 `--对比-->` 设备优先便于分散当前写入
- 达到空间或负载阈值 `--递进-->` 划出子范围 `--递进-->` 移到不同节点
- 热分片触发拆分 `--因果-->` 重写消耗资源 `--因果-->` 短期内负载继续上升

**哈希、取模与分配表**

- 相邻输入经哈希打散 `--因果-->` 连续写入不再只落在最后一个范围
- 机器数变成新模数 `--因果-->` 大量余数改变 `--因果-->` 旧节点之间也要搬数据
- 键对固定数取模 `--递进-->` 得到逻辑分片 `--递进-->` 查当前机器
- 整片搬迁不变更键归属 `--对比-->` 重新分片要重新组织数据

**哈希范围与迁移**

- 对首列哈希 `--递进-->` 确定分片 `--递进-->` 在片内按其余字段查范围
- 原键区间连续 `--对比-->` 哈希结果区间连续
- 随机划界让每段大小不同 `--因果-->` 一台持有多段可减轻偏差
- 尽量均分现有键 `--并列-->` 增删节点时尽量少移动旧键
- 拆少数范围 `--对比-->` 从许多节点各取部分键

**热点与再平衡**

- 一把热键拆成百个子键 `--因果-->` 单次写入分散 `--因果-->` 完整读取要收集百份
- 键数均匀 `--对比-->` 每个键背后的请求量均匀
- 过载导致超时 `--因果-->` 误判节点失效 `--因果-->` 触发搬迁 `--因果-->` 其他节点也过载

**请求路由与协调**

- 分区键 `--递进-->` 逻辑分片 `--递进-->` 当前负责节点
- 节点转发 `--并列-->` 专门路由层 `--并列-->` 客户端直连
- 权威分配变化 `--因果-->` 订阅者更新 `--因果-->` 后续请求转向新地址

**二级索引与跨片读写**

- 按主键直接定位 `--对比-->` 按属性寻找一批主键
- 主记录和索引同片 `--因果-->` 修改局部完成 `--因果-->` 全量属性查询需跨片汇总
- 分片越多 `--因果-->` 一次完整查询等的响应越多 `--因果-->` 越容易碰到慢片
- 按红色定位索引片 `--递进-->` 取得车辆编号 `--递进-->` 按编号读取主数据
- 颜色列表 `--并列-->` 品牌列表 `--递进-->` 取共同出现的编号
- 本地索引让修改集中 `--对比-->` 全局索引让单词项查找集中
- 主记录与索引跨片 `--因果-->` 可能只完成一部分 `--因果-->` 需要界定事务保证

## 五、易混淆点 {#mixups}

**分片、分区与副本**

1. **一行只属于一片，为什么在三台机器上都能找到？**　它在三个地方出现的是同一逻辑分片的三份副本。 [回看](#read-7-0)
2. **节点数能当作分片数吗？**　一个节点能同时保存多个分片，一个分片也可以有多个副本。 [回看](#read-7-0)

**扩展与租户隔离**

3. **数据量还小也能分片吗？**　能，隔离租户和利用多核也可能是理由，先核对收益能否抵消复杂性。 [回看](#read-7-1)
4. **为什么复制不能直接解决所有写入过载？**　每份完整副本最终仍要处理这批数据的全部变更。 [回看](#read-7-1)
5. **同一企业的每个员工都算一个租户吗？**　在邮件营销例子里租户是企业，账号只是这套数据的使用者。 [回看](#read-7-2)
6. **分片后权限校验可以省掉吗？**　物理分开只减少错误波及的范围，访问控制依旧决定谁可以读写。 [回看](#read-7-2)
7. **数据驻留和故障隔离看的是同一件事吗？**　前者问数据放在哪个司法管辖区，后者问故障能传多远。 [回看](#read-7-2)

**负载、范围与拆分**

8. **十台服务器就能稳定获得十倍吞吐吗？**　这是忽略复制且工作可均分时的理想情形，热键会让许多机器闲置。 [回看](#read-7-3)
9. **每卷分同样数量的字母就均匀吗？**　词条密度不同，目标是卷的大小合适。 [回看](#read-7-4)
10. **把设备编号放前面，时间索引就没有用了吗？**　同一设备内部仍按时间排列，跨设备查询才需要合并多段。 [回看](#read-7-4)
11. **不到 10 GB 就不会被拆吗？**　10 GB 是书中某系统的例子，其他机制还会根据持续写入量决定。 [回看](#read-7-5)

**哈希、取模与分配表**

12. **每次都给记录一个随机数可以代替哈希吗？**　查询再次拿到原键时必须能算出相同的落点。 [回看](#read-7-6)
13. **为什么专门看 6 和 9？**　它们移向原来就存在的节点，直接说明额外搬迁发生在哪里。 [回看](#read-7-7)
14. **固定分片也用了取模，为什么更好扩容？**　这里取模用的 1,000 没有改变，变的是片到节点的分配表。 [回看](#read-7-8)
15. **固定了分片数量，分片大小也固定吗？**　数据继续增长，片数不变反而意味着平均每片会更大。 [回看](#read-7-8)

**哈希范围与迁移**

16. **哈希分片后是不是所有范围查询都很慢？**　只要查询固定同一分区键，就能继续利用片内排好序的其他列。 [回看](#read-7-9)
17. **图里的每节点三段是实际默认值吗？**　三段是画图用的例子，书中另列了产品的默认配置。 [回看](#read-7-9)
18. **为什么哈希后还要保存范围边界？**　哈希只算出一个数，范围边界才说明这个数由哪个分片负责。 [回看](#read-7-9)
19. **一致性哈希一定要画成一个环吗？**　本章按分配和迁移性质界定它，还列出了约会哈希与跳跃一致性哈希。 [回看](#read-7-10)
20. **名字里有一致性，能避免读旧吗？**　读旧取决于复制和读取规则，键分配稳定不能给出新鲜度保证。 [回看](#read-7-10)

**热点与再平衡**

21. **给所有键都加两位随机数行不行？**　对普通键，完整读取也要合并一百份，额外代价通常不值得。 [回看](#read-7-11)
22. **拆出一百个键就一定有一百个分片吗？**　分片规则还会把不同键分配到同一片。 [回看](#read-7-11)
23. **隔离热键和拆散热键有什么区别？**　前者给它独立资源，后者把同一项业务拆到多个实际键上。 [回看](#read-7-11)
24. **自动化会在什么时候使情况更糟？**　如果系统把暂时慢误判为已宕机，搬迁工作就会叠加到过载上。 [回看](#read-7-12)

**请求路由与协调**

25. **客户端只知道域名也能用分片数据库吗？**　可以先连任意节点或路由服务，由它们继续定位。 [回看](#read-7-13)
26. **DNS 可以完全替代分片表吗？**　入口地址和每片的当前归属变化频率不同，前者通常由 DNS 解决。 [回看](#read-7-13)
27. **协调服务已经换了地址，旧请求会自动消失吗？**　已经发出的请求仍可能到达旧节点，迁移时得考虑这段交接期。 [回看](#read-7-13)

**二级索引与跨片读写**

28. **有索引就能从颜色算出车辆所在片吗？**　还要看索引按车分还是按颜色分。 [回看](#read-7-14)
29. **每个分片都有颜色索引，还用把条件发给所有片吗？**　每个索引只知道当地的红车，查全库仍要问全。 [回看](#read-7-15)
30. **查每片的索引等于扫描所有车辆吗？**　每片可以利用本地倒排列表，代价在于访问所有相关分片和等待结果。 [回看](#read-7-15)
31. **全局索引能保证查红车只访问一次吗？**　只取该词项的 ID 列表时可以只查一片，完整资料仍要按车号获取。 [回看](#read-7-16)
32. **车辆已经保存成功，为什么按颜色还搜不到？**　全局索引若异步更新，索引进度可能落后于主记录。 [回看](#read-7-16)
33. **全局索引是不是每台都放完整索引？**　全局指覆盖的记录范围，索引本身仍可按词项拆开。 [回看](#read-7-16)
34. **读完分片为什么马上要看事务？**　本来能在一处完成的更新分到多台后，就需要约定部分失败时保留什么。 [回看](#read-7-17)

## 六、一句话总结 {#takeaway}

分片键决定请求落点，也决定哪些查询和更新必须跨机器。

## 【补充】项目练习 · 分区与热点 {#practice}

假设按广告编号分区，某条广告拿到了全部点击的 60%。其余广告均匀分配也无济于事，这条广告的写入仍集中在一台节点。

### 选分区键时看访问方式

范围分区便于按时间段读取，但不断追加的时间戳可能把新写入推向最后一个分区。哈希分区将不同键打散，同一热键仍在同一个位置。

### 把热点拆为多个局部计数

```text
bucket = hash(event_id) % 16
key    = (ad_id, minute, bucket)
```

先写 16 个桶，再合并得到分钟总数。重试时必须让同一事件进入同一桶，并且有单独的去重机制。分桶本身不能防重复。

当热点很少出现时，可以只给热点键扩桶，减少普通查询的合并成本。

### 再想一步

用一份均匀流量和一份单广告占六成的流量分别压测，对比最忙分区的队列长度和 P99。

---

**关联阅读**　[分片键与热点键](/design-notes/cases/ch1/#sharding)　·　[DDIA 中文版阅读入口](https://ddia.vonng.com/part-i/)
