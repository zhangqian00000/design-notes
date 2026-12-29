# 第 7 章 · 分片

> 给集群加了一倍机器，为什么最热门的广告仍然打满一台机器？
---

[阅读第 7 章全文 ↗](https://ddia.vonng.com/ch7/)　[原文 Markdown](https://ddia.vonng.com/ch7/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)　[项目练习](#practice)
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


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>分片</strong>　把一个数据集拆成几个部分，分别由不同节点负责。</li>
<li><strong>多租户</strong>　多个客户共用同一套系统，数据和负载需要相互隔离。</li>
<li><strong>范围分片</strong>　让相邻的键落在相邻的逻辑范围，便于按区间查找。</li>
<li><strong>哈希分片</strong>　先把键映射为哈希值，再按映射结果选分片。</li>
<li><strong>热点</strong>　少数键或分片承担了远高于其他位置的访问量。</li>
<li><strong>再平衡</strong>　在节点间重新分配数据和负载。</li>
<li><strong>二级索引</strong>　除了主键以外，按其他属性查找记录的路径。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

分片把不同数据分给不同节点，性能取决于请求是不是也跟着分散。某个键占据大部分流量时，均匀分配键的数量帮助有限。选分片键时，还得算上查询、迁移和维护二级索引的成本。

## 三、按原文顺序梳理的 16 个知识点 {#study-points}

### 什么时候值得拆分

[回看原文 · 分片的利与弊](https://ddia.vonng.com/ch7/#sec_sharding_reasons)
{.study-source}

1. *核心* **容量与吞吐**　单机存不下全部数据或单机负载过重时，拆分有机会解除限制。
2. *支撑* **额外代价**　跨片连接、事务、查询和运维都需要处理多个参与者。
3. *背景* **租户边界**　把同一租户的数据放在一起能减少跨片操作，大客户仍可能单独撑满一片。

### 从访问模式选择键

[回看原文 · 键值数据的分片](https://ddia.vonng.com/ch7/#sec_sharding_key_value)
{.study-source}

4. *核心* **连续键**　范围扫描有利于时间段查询，按递增时间写入却可能集中在最后一个分片。
5. *支撑* **分裂与合并**　按范围管理分片时，可以拆开过大的范围，合并太小的范围。
6. *支撑* **哈希的代价**　不同键更容易分散，原来的相邻键也可能离得很远。
7. *支撑* **直接取模**　把节点数直接作为模数，节点数一变就会重新映射大量键。
8. *支撑* **逻辑分片**　让逻辑分片数多于机器数，可以只把一部分分片搬到新增机器。
9. *支撑* **一致性哈希**　按环上位置分配范围，节点变化时只迁移受影响的区间。
10. *核心* **单个热键**　哈希无法把同一个键自动拆开，必要时将一次聚合拆成多个局部结果。
11. *支撑* **迁移压力**　复制数据会消耗网络和磁盘，自动再平衡需要防止故障期间继续放大负载。

### 请求如何到达正确节点

[回看原文 · 请求路由](https://ddia.vonng.com/ch7/#sec_sharding_routing)
{.study-source}

12. *核心* **路由位置**　客户端、路由层或任意接入节点都可以负责找到目标分片。
13. *支撑* **映射变化**　迁移后要更新路由信息，旧映射可能需要转发或重试。

### 索引跟数据还是跟属性

[回看原文 · 分片与二级索引](https://ddia.vonng.com/ch7/#sec_sharding_secondary_indexes)
{.study-source}

14. *核心* **本地索引**　写入可以在一片完成，按非分片键查询可能要广播并汇总。
15. *支撑* **全局索引**　按索引键路由可以缩小查询范围，写入时则可能跨片更新。
16. *支撑* **更新时机**　若异步维护全局索引，刚提交的记录可能还查不到。

## 四、逻辑关系 {#relations}

- 相邻键保留顺序 `--因果-->` 区间查询可以少访问几个分片
- 单个键承担大部分写入 `--因果-->` 只增加节点难以缓解热点
- 按分片维护本地索引 `--对比-->` 按属性组织全局索引

## 五、易混淆点 {#mixups}

**分片和复制能同时用吗？**　可以，先决定数据属于哪一片，再为这一片维护多个副本。

**数据量均匀就够了吗？**　还需看请求频率、记录大小和单次计算开销。

**全局索引会让所有操作更快吗？**　按属性查询通常更集中，但更新索引可能增加跨片工作。

## 六、一句话总结 {#takeaway}

让请求随数据一起分散，并算清跨片查询与迁移成本。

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
