# 第 4 章 · 存储与检索

> 数据库收到一次写入，磁盘上会发生几次写入？
---

[阅读第 4 章全文 ↗](https://ddia.vonng.com/ch4/)　[原文 Markdown](https://ddia.vonng.com/ch4/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)　[项目练习](#practice)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 30 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch4/#sec_storage_oltp">OLTP 系统的存储与索引</a></strong></p>
<p><a href="https://ddia.vonng.com/ch4/#sec_storage_log_structured">日志结构存储</a>　·　<a href="https://ddia.vonng.com/ch4/#the-sstable-file-format">SSTable 文件格式</a>　·　<a href="https://ddia.vonng.com/ch4/#constructing-and-merging-sstables">构建和合并 SSTable</a>　·　<a href="https://ddia.vonng.com/ch4/#bloom-filters">布隆过滤器</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_lsm_compaction">压实策略</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_b_trees">B 树</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_btree_wal">使 B 树可靠</a>　·　<a href="https://ddia.vonng.com/ch4/#b-tree-variants">B 树变体</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_btree_lsm_comparison">比较 B 树与 LSM 树</a>　·　<a href="https://ddia.vonng.com/ch4/#read-performance">读取性能</a>　·　<a href="https://ddia.vonng.com/ch4/#sidebar_sequential">顺序与随机写入</a>　·　<a href="https://ddia.vonng.com/ch4/#write-amplification">写放大</a>　·　<a href="https://ddia.vonng.com/ch4/#disk-space-usage">磁盘空间使用</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_index_multicolumn">多列索引与二级索引</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_index_heap">在索引中存储值</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_inmemory">全内存存储</a></p>
<p><strong><a href="https://ddia.vonng.com/ch4/#sec_storage_analytics">分析型数据存储</a></strong></p>
<p><a href="https://ddia.vonng.com/ch4/#sec_cloud_data_warehouses">云数据仓库</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_column">列式存储</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_column_compression">列压缩</a>　·　<a href="https://ddia.vonng.com/ch4/#sort-order-in-column-storage">列存储中的排序顺序</a>　·　<a href="https://ddia.vonng.com/ch4/#writing-to-column-oriented-storage">写入列式存储</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_vectorized">查询执行：编译与向量化</a>　·　<a href="https://ddia.vonng.com/ch4/#sec_storage_materialized_views">物化视图与多维数据集</a></p>
<p><strong><a href="https://ddia.vonng.com/ch4/#sec_storage_multidimensional">多维索引与全文索引</a></strong></p>
<p><a href="https://ddia.vonng.com/ch4/#sec_storage_full_text">全文检索</a>　·　<a href="https://ddia.vonng.com/ch4/#id92">向量嵌入</a></p>
<p><strong><a href="https://ddia.vonng.com/ch4/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch4/#%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 12 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch4/#fig_storage_csv_hash_index">图 4-1</a>　<a href="https://ddia.vonng.com/ch4/#fig_storage_sstable_index">图 4-2</a>　<a href="https://ddia.vonng.com/ch4/#fig_storage_sstable_merging">图 4-3</a>　<a href="https://ddia.vonng.com/ch4/#fig_storage_bloom">图 4-4</a>　<a href="https://ddia.vonng.com/ch4/#fig_storage_b_tree">图 4-5</a>　<a href="https://ddia.vonng.com/ch4/#fig_storage_b_tree_split">图 4-6</a>　<a href="https://ddia.vonng.com/ch4/#fig_column_store">图 4-7</a>　<a href="https://ddia.vonng.com/ch4/#fig_bitmap_index">图 4-8</a>　<a href="https://ddia.vonng.com/ch4/#fig_bitmap_and">图 4-9</a>　<a href="https://ddia.vonng.com/ch4/#fig_data_cube">图 4-10</a>　<a href="https://ddia.vonng.com/ch4/#fig_vector_hnsw">图 4-11</a></p>
<p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch4/#fig_storage_analytics_query">示例 4-1</a></p>
</div>
</details>


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>SSTable</strong>　按键有序、写完后不原地修改的文件。</li>
<li><strong>Memtable</strong>　先在内存里接住新写入的有序结构。</li>
<li><strong>压实</strong>　把几份有序文件合并，清理不再需要的旧版本。</li>
<li><strong>布隆过滤器</strong>　能排除肯定不存在的键，判断可能存在时还要继续查。</li>
<li><strong>WAL</strong>　更新数据页之前先记录重做信息，崩溃后用于恢复。</li>
<li><strong>写放大</strong>　底层实际写入量与应用逻辑写入量的比值。</li>
<li><strong>倒排索引</strong>　按词项列出包含它的文档，方便反向查找。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

读写请求看似简单，存储引擎却要在查找、更新和回收空间之间分配工作。B 树把定位工作组织在页里，LSM 树把许多小写入集中起来再合并。分析查询更看重一次扫描到底读了多少无关数据。

## 三、按原文顺序梳理的 15 个知识点 {#study-points}

### 键值怎样落盘

[回看原文 · OLTP 系统的存储与索引](https://ddia.vonng.com/ch4/#sec_storage_oltp)
{.study-source}

1. *核心* **索引成本**　维护一条额外查找路径会增加写入和占用空间的成本。
2. *支撑* **追加日志**　把新值写到文件尾很直接，查询时却得知道哪个位置保存最新版本。
3. *支撑* **稀疏索引**　文件有序后，索引只需记住部分边界，就能定位待查的数据块。
4. *支撑* **LSM 读路径**　先查内存，再按新旧顺序检查可能包含该键的文件，遇到有效删除标记也要停止。
5. *核心* **压实跟不上**　积压的文件会拖累读取，并让旧数据占用更多空间。

### 用页维护顺序

[回看原文 · B 树](https://ddia.vonng.com/ch4/#sec_storage_b_trees)
{.study-source}

6. *核心* **页分裂**　目标页装不下新记录时，拆分页面并更新父节点中的导航信息。
7. *支撑* **崩溃恢复**　一次分裂可能改好几页，必须能从只写了一部分的状态恢复。
8. *支撑* **索引覆盖**　把查询需要的值直接放进索引可以减少回表，代价是索引变大。
9. *支撑* **多列索引**　按组合键排序时，前导列的取值会决定后续列能否形成紧凑的可扫描区间。

### 减少分析查询读取的数据量

[回看原文 · 分析型数据存储](https://ddia.vonng.com/ch4/#sec_storage_analytics)
{.study-source}

10. *核心* **列式存储**　报表只读少量列时，可跳过其余列的大部分字节。
11. *支撑* **排序与压缩**　把相同值排在一起，可以用连续段的值和长度代替反复存储。
12. *支撑* **向量化执行**　成批处理同一列的数据，让处理器减少逐行解释的开销。
13. *支撑* **物化视图**　事先算好部分聚合，读得更快，基础数据变化时需要维护结果。

### 检索方式决定索引结构

[回看原文 · 多维索引与全文索引](https://ddia.vonng.com/ch4/#sec_storage_multidimensional)
{.study-source}

14. *核心* **空间查询**　二维矩形范围很难直接映射成单一连续键区间，可用多维索引组织位置。
15. *支撑* **文本与向量**　词项检索找包含哪些词的文档，向量检索按表示之间的距离寻找相近对象。

## 四、逻辑关系 {#relations}

- 压实赶不上写入 `--因果-->` 待读取的文件增多
- 查询只涉及少量列 `--因果-->` 列式布局有机会减少读取量
- B 树在页内维护次序 `--对比-->` LSM 树在合并时整理有序文件

## 五、易混淆点 {#mixups}

**布隆过滤器说存在就能返回结果吗？**　它只能排除一部分文件，仍需查实际记录。

**B 树和 LSM 树谁一定更快？**　取决于读写比例、数据规模、缓存命中和后台合并的压力。

**主键索引能替代全文检索吗？**　知道文档编号和只知道文中几个词，是两种查找条件。

## 六、一句话总结 {#takeaway}

先画出读写路径，再比较索引省下的读取和增加的维护。

## 【补充】项目练习 · 索引与存储引擎 {#practice}

文档平台里最常见的请求是“我的最新 20 篇文档”。数据库若只能逐行筛选，再按时间排序，文档越多，读到第一页的代价也可能越大。

### 先写查询，再决定索引

```sql
SELECT id, title, created_at
FROM documents
WHERE owner_id = 42
ORDER BY created_at DESC, id DESC
LIMIT 20;

CREATE INDEX docs_by_owner_time
ON documents (owner_id, created_at DESC, id DESC);
```

这是示意表。索引先按用户聚集记录，再按时间与编号排序。编号解决时间相同导致翻页顺序不稳定的问题。

### B+ 树与 LSM 树

B+ 树的有序叶节点适合范围查询。LSM 树先积累内存写入，再生成有序文件，后台合并文件。后者把部分写入成本推迟了，查询却可能要检查多个文件。

额外索引会占用存储，写入时也要维护。应在测试库对比查询计划、读取页数与写入吞吐。

### 再想一步

若第一页已有索引却仍然很慢，先查一次页面触发了多少条 SQL，再考虑是否需要缓存。

---

**关联阅读**　[Paperless 文档检索](/design-notes/projects/oncall/)　·　[DDIA 中文版阅读入口](https://ddia.vonng.com/part-i/)
