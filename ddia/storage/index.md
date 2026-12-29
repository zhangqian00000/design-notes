# 第 4 章 · 存储与检索

> 数据库收到一次写入，磁盘上会发生几次写入？
---

[中文原文](https://ddia.vonng.com/ch4/) [章节主旨](#main-idea) [易混点](#mixups) [项目练习](#practice)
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


**阅读说明**　每组知识点上方可回到对应原文，正文中的图号和示例号可直接打开原图或代码。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 191 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>键值存储与日志 · 21 组</summary>
  <div><ul>
<li><strong>理查德·费曼</strong>　章首引用他在 1985 年研讨会上的话，提醒读者留意事物的实际含义。 <a href="/design-notes/ddia/storage/#read-4-0">详解</a></li>
<li><strong>存储引擎</strong>　负责把记录变成字节、保存下来并在查询时找回的数据库组件。 <a href="/design-notes/ddia/storage/#read-4-0">详解</a></li>
<li><strong>工作负载</strong>　一套系统实际承受的读写类型、比例、规模和访问方式。 <a href="/design-notes/ddia/storage/#read-4-0">详解</a></li>
<li><strong>OLTP</strong>　处理单笔业务操作，常读写少数记录。 <a href="/design-notes/ddia/storage/#read-4-0">详解</a></li>
<li><strong>OLAP</strong>　从大量记录中筛选、汇总并分析规律。 <a href="/design-notes/ddia/storage/#read-4-0">详解</a></li>
<li><strong>I/O</strong>　输入和输出，本章主要指在内存和存储设备之间搬运数据。 <a href="/design-notes/ddia/storage/#read-4-0">详解</a></li>
<li><strong>CPU</strong>　执行比较、解码、过滤和计算等指令的处理器。 <a href="/design-notes/ddia/storage/#read-4-0">详解</a></li>
<li><strong>键值存储</strong>　给出一个键即可保存或取出对应值的系统。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>Bash</strong>　本章用它的两个命令行函数演示简单数据库。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>CSV</strong>　用分隔符把一条记录的多个字段写到一行。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>仅追加日志</strong>　新记录依次写到文件尾部，原位置的记录暂时不动。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>覆盖更新</strong>　同一键再次写入后，读取者要看到新值。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>全表扫描</strong>　为查找符合条件的数据而逐条检查全部记录。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>索引</strong>　额外保存的查找结构，帮助引擎少读无关数据。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>线性复杂度</strong>　数据量增加一倍，扫描工作量也大致增加一倍。 <a href="/design-notes/ddia/storage/#read-4-1">详解</a></li>
<li><strong>哈希映射</strong>　通过键快速定位一项值的结构，本例的值是文件位置。 <a href="/design-notes/ddia/storage/#read-4-2">详解</a></li>
<li><strong>字节偏移量</strong>　从文件开头数到记录开始处的字节数。 <a href="/design-notes/ddia/storage/#read-4-2">详解</a></li>
<li><strong>寻址</strong>　根据已知位置跳到目标数据。 <a href="/design-notes/ddia/storage/#read-4-2">详解</a></li>
<li><strong>点查询</strong>　给一个具体键查它的值。 <a href="/design-notes/ddia/storage/#read-4-2">详解</a></li>
<li><strong>范围查询</strong>　按起止边界取一组有序的键。 <a href="/design-notes/ddia/storage/#read-4-2">详解</a></li>
<li><strong>哈希冲突</strong>　不同键被映射到同一位置，需要进一步区分。 <a href="/design-notes/ddia/storage/#read-4-2">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>有序段、压实与过滤器 · 29 组</summary>
  <div><ul>
<li><strong>有序映射</strong>　按键的比较顺序组织键值对，便于连续扫描。 <a href="/design-notes/ddia/storage/#read-4-3">详解</a></li>
<li><strong>SSTable</strong>　按键排序、建好后通常不再原地修改的表文件。 <a href="/design-notes/ddia/storage/#read-4-3">详解</a></li>
<li><strong>数据块</strong>　一批相邻记录组成的读取与压缩单位。 <a href="/design-notes/ddia/storage/#read-4-3">详解</a></li>
<li><strong>稀疏索引</strong>　只记录部分边界键及其位置的索引。 <a href="/design-notes/ddia/storage/#read-4-3">详解</a></li>
<li><strong>字典树</strong>　共享键的公共前缀，沿字符逐步查找的树。 <a href="/design-notes/ddia/storage/#read-4-3">详解</a></li>
<li><strong>块压缩</strong>　把一批数据一起编码成更少的字节，读取时再解码。 <a href="/design-notes/ddia/storage/#read-4-3">详解</a></li>
<li><strong>内存表（Memtable）</strong>　暂存近期写入、能按键顺序读出的内存结构。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>红黑树</strong>　通过平衡树高支持有序插入和查找。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>跳表</strong>　在有序链上增加跨越多项的查找路径。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>刷盘</strong>　将内存里积累的内容写到持久存储。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>段</strong>　一批写入落盘后形成的独立文件。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>归并</strong>　顺着多个有序输入，反复选出当前最小键。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>压实（Compaction）</strong>　合并已有文件并清除不再需要的数据。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>墓碑</strong>　记录某键已被删除的特殊条目。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>LSM树</strong>　把写入先聚集在内存，再转成有序段并持续归并的结构。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>恢复日志</strong>　用来重建尚未来得及生成有序文件的写入历史。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>校验和</strong>　用于检查一条记录是否完整的附加数值。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>对象存储</strong>　按对象读写完整文件的存储服务，适合存放不可变段。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>RocksDB</strong>　本章反复使用的日志结构存储引擎案例。 <a href="/design-notes/ddia/storage/#read-4-4">详解</a></li>
<li><strong>布隆过滤器</strong>　用少量位快速排除一定不在集合内的键。 <a href="/design-notes/ddia/storage/#read-4-5">详解</a></li>
<li><strong>位数组</strong>　每个位置只能取 0 或 1 的一串标记。 <a href="/design-notes/ddia/storage/#read-4-5">详解</a></li>
<li><strong>哈希函数</strong>　把输入键转换成用于定位的数值。 <a href="/design-notes/ddia/storage/#read-4-5">详解</a></li>
<li><strong>假阳性</strong>　过滤器给出可能存在，文件中实际没有。 <a href="/design-notes/ddia/storage/#read-4-5">详解</a></li>
<li><strong>假阴性</strong>　错把真实存在的键判成不存在，正常构建的标准布隆过滤器能避免这种情况。 <a href="/design-notes/ddia/storage/#read-4-5">详解</a></li>
<li><strong>按大小分层压实</strong>　把小段逐步合入较大的段，偏重接收写入。 <a href="/design-notes/ddia/storage/#read-4-6">详解</a></li>
<li><strong>分级压实</strong>　按层级和键范围组织较小的文件，增量合并。 <a href="/design-notes/ddia/storage/#read-4-6">详解</a></li>
<li><strong>临时空间</strong>　旧文件还在使用而新文件已经开始生成时额外需要的容量。 <a href="/design-notes/ddia/storage/#read-4-6">详解</a></li>
<li><strong>嵌入式数据库</strong>　与应用同进程运行、通过函数调用使用的数据库。 <a href="/design-notes/ddia/storage/#read-4-6">详解</a></li>
<li><strong>多租户</strong>　同一个应用为不同客户分别管理数据。 <a href="/design-notes/ddia/storage/#read-4-6">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>树页、崩溃恢复与查询 · 27 组</summary>
  <div><ul>
<li><strong>B树</strong>　用一层层带有分界键的页组织有序数据的平衡搜索树。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>页</strong>　数据库按固定大小管理和读写的一块数据。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>页引用</strong>　指明另一页存放位置的信息。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>根页</strong>　查找进入树的起点。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>内部页</strong>　记录分界键和下级页入口的页。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>叶页</strong>　查找到底层时保存键和数据或数据位置的页。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>分支因子</strong>　一个内部页可以指向的子页数量。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>页分裂</strong>　一页装不下新条目时把内容拆到两页。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>平衡树</strong>　让各条根到叶的路径保持受控深度的树。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>KiB</strong>　以 1024 字节为单位表示容量。 <a href="/design-notes/ddia/storage/#read-4-7">详解</a></li>
<li><strong>就地覆写</strong>　用新内容更新原来的逻辑页位置。 <a href="/design-notes/ddia/storage/#read-4-8">详解</a></li>
<li><strong>孤儿页</strong>　数据已经写下，但从父页找不到它的页。 <a href="/design-notes/ddia/storage/#read-4-8">详解</a></li>
<li><strong>页撕裂</strong>　同一页只有部分字节完成了新写入。 <a href="/design-notes/ddia/storage/#read-4-8">详解</a></li>
<li><strong>预写日志（WAL）</strong>　先把修改记到日志，再让相应数据页持久化。 <a href="/design-notes/ddia/storage/#read-4-8">详解</a></li>
<li><strong>fsync</strong>　请求操作系统把文件的待写内容同步到持久存储。 <a href="/design-notes/ddia/storage/#read-4-8">详解</a></li>
<li><strong>缓冲池</strong>　在内存中暂存读过或改过的数据页。 <a href="/design-notes/ddia/storage/#read-4-8">详解</a></li>
<li><strong>写时复制（COW）</strong>　把改动写到新位置，再改用指向新内容的引用。 <a href="/design-notes/ddia/storage/#read-4-9">详解</a></li>
<li><strong>键缩写</strong>　内部页只保存足以划分相邻范围的部分键。 <a href="/design-notes/ddia/storage/#read-4-9">详解</a></li>
<li><strong>兄弟页</strong>　同一层中相邻的页。 <a href="/design-notes/ddia/storage/#read-4-9">详解</a></li>
<li><strong>吞吐量</strong>　一段时间内完成的请求数或读写字节数。 <a href="/design-notes/ddia/storage/#read-4-10">详解</a></li>
<li><strong>延迟</strong>　一次访问需要等待的时间。 <a href="/design-notes/ddia/storage/#read-4-10">详解</a></li>
<li><strong>基准测试</strong>　在特定数据和请求条件下测量系统表现。 <a href="/design-notes/ddia/storage/#read-4-10">详解</a></li>
<li><strong>混合引擎</strong>　同时借鉴多种数据组织方法的实现。 <a href="/design-notes/ddia/storage/#read-4-10">详解</a></li>
<li><strong>背压</strong>　下游处理不过来时限制上游继续提交工作的速度。 <a href="/design-notes/ddia/storage/#read-4-11">详解</a></li>
<li><strong>延迟尖峰</strong>　少数请求的等待时间突然大幅增加。 <a href="/design-notes/ddia/storage/#read-4-11">详解</a></li>
<li><strong>NVMe</strong>　用于高速非易失性存储设备的访问协议，支持许多请求并行处理。 <a href="/design-notes/ddia/storage/#read-4-11">详解</a></li>
<li><strong>并发读取</strong>　同时保留多个相互独立、等待完成的读取请求。 <a href="/design-notes/ddia/storage/#read-4-11">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>磁盘、写放大与空间 · 14 组</summary>
  <div><ul>
<li><strong>随机写</strong>　小批写入分散在许多不同位置。 <a href="/design-notes/ddia/storage/#read-4-12">详解</a></li>
<li><strong>顺序写</strong>　较大批的数据连续向后写出。 <a href="/design-notes/ddia/storage/#read-4-12">详解</a></li>
<li><strong>HDD</strong>　依靠旋转盘片和机械磁头读写数据的硬盘。 <a href="/design-notes/ddia/storage/#read-4-12">详解</a></li>
<li><strong>SSD</strong>　使用闪存等介质存储数据的固态硬盘。 <a href="/design-notes/ddia/storage/#read-4-12">详解</a></li>
<li><strong>擦除块</strong>　闪存一次擦除所覆盖的一组页。 <a href="/design-notes/ddia/storage/#read-4-12">详解</a></li>
<li><strong>垃圾回收（GC）</strong>　闪存控制器搬走仍有效的页，从而回收整个块的过程。 <a href="/design-notes/ddia/storage/#read-4-12">详解</a></li>
<li><strong>写入带宽</strong>　单位时间内设备能够承接的数据量。 <a href="/design-notes/ddia/storage/#read-4-12">详解</a></li>
<li><strong>写放大</strong>　为保存同样的业务修改，介质实际写入量相对于基准写入量的倍数。 <a href="/design-notes/ddia/storage/#read-4-13">详解</a></li>
<li><strong>基准写入量</strong>　本节按字节计算时，采用只有追加日志且没有索引的写入量。 <a href="/design-notes/ddia/storage/#read-4-13">详解</a></li>
<li><strong>稳态</strong>　观察时间足够长，持续的后台维护已反映在测量中。 <a href="/design-notes/ddia/storage/#read-4-13">详解</a></li>
<li><strong>碎片化</strong>　可用空间被分散在文件的许多位置，难以作为完整连续空间收回。 <a href="/design-notes/ddia/storage/#read-4-14">详解</a></li>
<li><strong>逻辑删除</strong>　正常查询已经看不到该记录。 <a href="/design-notes/ddia/storage/#read-4-14">详解</a></li>
<li><strong>物理清除</strong>　底层存储中相应的数据副本也被清掉。 <a href="/design-notes/ddia/storage/#read-4-14">详解</a></li>
<li><strong>时间点快照</strong>　记录某个时刻的数据库状态，供备份或测试复用。 <a href="/design-notes/ddia/storage/#read-4-14">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>索引中的值与内存存储 · 17 组</summary>
  <div><ul>
<li><strong>主键</strong>　每行用来唯一标识自己的键。 <a href="/design-notes/ddia/storage/#read-4-15">详解</a></li>
<li><strong>外键</strong>　一条记录中用于指向另一条记录的标识。 <a href="/design-notes/ddia/storage/#read-4-15">详解</a></li>
<li><strong>二级索引</strong>　按主键以外的属性查找记录的额外入口。 <a href="/design-notes/ddia/storage/#read-4-15">详解</a></li>
<li><strong>行标识符</strong>　可指明某一条记录的值。 <a href="/design-notes/ddia/storage/#read-4-15">详解</a></li>
<li><strong>多列索引</strong>　以几个字段共同组织检索次序的结构。 <a href="/design-notes/ddia/storage/#read-4-15">详解</a></li>
<li><strong>聚簇索引</strong>　实际记录随索引中的键一起组织。 <a href="/design-notes/ddia/storage/#read-4-16">详解</a></li>
<li><strong>堆文件</strong>　不按某个业务键强制排列完整行的文件。 <a href="/design-notes/ddia/storage/#read-4-16">详解</a></li>
<li><strong>回表</strong>　通过索引定位后再去取剩余列。 <a href="/design-notes/ddia/storage/#read-4-16">详解</a></li>
<li><strong>覆盖索引</strong>　对某个查询而言，索引里已经有足够的字段得到结果。 <a href="/design-notes/ddia/storage/#read-4-16">详解</a></li>
<li><strong>包含列</strong>　额外保存在索引中、便于直接返回的字段。 <a href="/design-notes/ddia/storage/#read-4-16">详解</a></li>
<li><strong>InnoDB</strong>　MySQL 的一种存储引擎，本节用它展示主键聚簇与二级索引的配合。 <a href="/design-notes/ddia/storage/#read-4-16">详解</a></li>
<li><strong>RAM</strong>　程序运行时直接访问的主存，普通内存断电后不保留内容。 <a href="/design-notes/ddia/storage/#read-4-17">详解</a></li>
<li><strong>内存数据库</strong>　正常查询主要从内存取得数据的数据库。 <a href="/design-notes/ddia/storage/#read-4-17">详解</a></li>
<li><strong>持久性</strong>　系统重启后仍能恢复已确认写入的能力。 <a href="/design-notes/ddia/storage/#read-4-17">详解</a></li>
<li><strong>异步落盘</strong>　先处理内存中的变更，之后再写入持久介质。 <a href="/design-notes/ddia/storage/#read-4-17">详解</a></li>
<li><strong>Memcached</strong>　本节用它说明可在重启时丢掉内容的缓存。 <a href="/design-notes/ddia/storage/#read-4-17">详解</a></li>
<li><strong>Redis</strong>　支持集合、优先队列等结构的内存数据系统。 <a href="/design-notes/ddia/storage/#read-4-17">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>数据仓库与列式布局 · 21 组</summary>
  <div><ul>
<li><strong>下钻</strong>　从粗粒度统计继续查看更细层次的结果。 <a href="/design-notes/ddia/storage/#read-4-18">详解</a></li>
<li><strong>切片与切块</strong>　按维度挑选一个或多个范围，单独查看相应数据。 <a href="/design-notes/ddia/storage/#read-4-18">详解</a></li>
<li><strong>HTAP</strong>　在一个产品里同时提供事务处理和分析能力。 <a href="/design-notes/ddia/storage/#read-4-18">详解</a></li>
<li><strong>弹性</strong>　根据需求增加或收回计算资源的能力。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>数据摄取</strong>　把外部不断产生的数据接进存储或处理系统。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>数据湖</strong>　在共享存储中保存可由不同计算工具读取的数据文件。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>查询引擎</strong>　把用户的查询变成计划并安排计算的组件。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>存储格式</strong>　一份文件内部怎样排列行、列和字节。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>表格式</strong>　描述一张表由哪些文件组成以及采用什么模式。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>数据目录</strong>　管理表名、表集合及相关元数据的服务。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>时间旅行</strong>　查询某张表过去版本的能力。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>Parquet、ORC</strong>　用列式方式保存数据的文件格式。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>Iceberg、Delta</strong>　管理一组数据文件及表版本的方案。 <a href="/design-notes/ddia/storage/#read-4-19">详解</a></li>
<li><strong>行式存储</strong>　一行里的各个字段挨着保存。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
<li><strong>列式存储</strong>　同一列在多行中的值放在一起。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
<li><strong>事实表</strong>　按事件粒度保存大量明细的表。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
<li><strong>维度表</strong>　解释商品、日期等分析角度的较小表。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
<li><strong>行组</strong>　把一批行分在一起，在组内再分别存放每一列。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
<li><strong>列裁剪</strong>　查询只读取计算真正用到的那些列。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
<li><strong>Arrow</strong>　支持在内存中按列组织数据的格式。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
<li><strong>DuckDB</strong>　可嵌入进程的分析数据库，说明单机也能用列式布局。 <a href="/design-notes/ddia/storage/#read-4-20">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>位图、压缩与查询执行 · 31 组</summary>
  <div><ul>
<li><strong>基数</strong>　这里指一列中不同值的数量。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>位图</strong>　用每个位置的一位表示相应记录是否满足条件。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>位图索引</strong>　为不同取值分别保存命中位置。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>稀疏位图</strong>　大多数位置都为零的位图。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>游程编码</strong>　记录连续相同值及重复长度。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>Roaring位图</strong>　根据局部数据特点选用更紧凑表示的位图方案。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>按位或</strong>　两位只要有一位为 1，结果就为 1。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>按位与</strong>　两位都是 1 才得到 1。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>宽列模型</strong>　一行可以有很多列，且不同行可拥有不同字段。 <a href="/design-notes/ddia/storage/#read-4-21">详解</a></li>
<li><strong>排序键</strong>　决定一批记录保存次序的字段。 <a href="/design-notes/ddia/storage/#read-4-22">详解</a></li>
<li><strong>次级排序键</strong>　第一排序值相同的记录再按此字段排列。 <a href="/design-notes/ddia/storage/#read-4-22">详解</a></li>
<li><strong>连续区间</strong>　满足条件的记录在存储顺序上相邻的一段。 <a href="/design-notes/ddia/storage/#read-4-22">详解</a></li>
<li><strong>批量导入</strong>　多行一起写入，分摊整理文件的工作。 <a href="/design-notes/ddia/storage/#read-4-23">详解</a></li>
<li><strong>增量数据</strong>　最近写入、尚未同历史列文件合并的内容。 <a href="/design-notes/ddia/storage/#read-4-23">详解</a></li>
<li><strong>后台合并</strong>　将近期记录与既有存储重新整理成适合读取的布局。 <a href="/design-notes/ddia/storage/#read-4-23">详解</a></li>
<li><strong>查询计划</strong>　引擎为得到结果而安排的一组操作及顺序。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>算子</strong>　执行比较、过滤、连接或聚合的一步计算。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>查询编译</strong>　把特定查询的执行逻辑转换成可运行的代码。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>解释执行</strong>　由引擎已有的操作逐步解释并执行计划。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>向量化执行</strong>　一次让同一算子处理整批列值。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>CPU缓存</strong>　处理器附近临时保存近期数据的小块高速存储。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>缓存未命中</strong>　所需内容不在当前缓存中，需要到下一层取。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>流水线</strong>　让多条指令的不同执行阶段重叠进行。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>分支预测</strong>　处理器预估条件成立与否，以便提前安排指令。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>SIMD</strong>　一条指令同时对多个数据项执行同类操作。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>多线程</strong>　让多个执行线程分担计算工作。 <a href="/design-notes/ddia/storage/#read-4-24">详解</a></li>
<li><strong>普通视图</strong>　保存一个查询定义，访问时用它产生结果。 <a href="/design-notes/ddia/storage/#read-4-25">详解</a></li>
<li><strong>物化视图</strong>　预先计算并保存查询结果，供以后直接读取。 <a href="/design-notes/ddia/storage/#read-4-25">详解</a></li>
<li><strong>预聚合</strong>　在用户查询前先按指定维度汇总数据。 <a href="/design-notes/ddia/storage/#read-4-25">详解</a></li>
<li><strong>数据立方体</strong>　以多个维度的取值组合为坐标存储汇总值。 <a href="/design-notes/ddia/storage/#read-4-25">详解</a></li>
<li><strong>上卷</strong>　沿某些维度继续汇总，得到更粗的结果。 <a href="/design-notes/ddia/storage/#read-4-25">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>多维、文本和向量索引 · 31 组</summary>
  <div><ul>
<li><strong>联合索引</strong>　把多列按指定先后组合成一个可排序的键。 <a href="/design-notes/ddia/storage/#read-4-26">详解</a></li>
<li><strong>前导列</strong>　联合排序中优先级最高的列。 <a href="/design-notes/ddia/storage/#read-4-26">详解</a></li>
<li><strong>多维索引</strong>　同时利用多个坐标条件裁剪候选区域的结构。 <a href="/design-notes/ddia/storage/#read-4-26">详解</a></li>
<li><strong>空间填充曲线</strong>　将多维位置映射为一维次序的一种办法。 <a href="/design-notes/ddia/storage/#read-4-26">详解</a></li>
<li><strong>R树</strong>　用层次化的空间范围组织邻近对象。 <a href="/design-notes/ddia/storage/#read-4-26">详解</a></li>
<li><strong>Bkd树</strong>　递归划分空间、帮助缩小多维查找范围的树结构。 <a href="/design-notes/ddia/storage/#read-4-26">详解</a></li>
<li><strong>PostGIS</strong>　在 PostgreSQL 中处理地理空间数据的扩展。 <a href="/design-notes/ddia/storage/#read-4-26">详解</a></li>
<li><strong>词项</strong>　搜索引擎用于匹配的文本单位。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>倒排索引</strong>　从词反查包含它的文档。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>倒排列表</strong>　一个词项命中的文档编号集合。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>GIN</strong>　PostgreSQL 的一种倒排索引，能从组成元素反查完整记录。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>Lucene</strong>　Elasticsearch 和 Solr 使用的全文索引引擎。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>n-gram</strong>　从文本中连续取 n 个字符得到的片段。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>编辑距离</strong>　把一个字符串变成另一个字符串所需的最少单字符编辑次数。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>有限状态自动机</strong>　按输入字符在有限个状态间移动，用来识别匹配模式。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>莱文斯坦自动机</strong>　可以在编辑距离限制下寻找相近词形的自动机。 <a href="/design-notes/ddia/storage/#read-4-27">详解</a></li>
<li><strong>多模态模型</strong>　能处理文本、图像等不同形式输入的同一套模型。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>语义搜索</strong>　按表达的含义寻找相关内容。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>嵌入模型</strong>　把文本或其他输入转换成一组数值特征的模型。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>向量嵌入</strong>　用多维坐标表示一个对象的结果。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>余弦相似度</strong>　依据两个向量的方向接近程度比较它们。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>欧几里得距离</strong>　两点在坐标空间里的直线距离。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>最近邻</strong>　给定一种远近标准后，与查询点最接近的数据点。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>平面索引</strong>　查询时把所有候选向量逐一比较。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>IVF</strong>　先将相近向量分组，再挑一部分组进行搜索。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>质心</strong>　用一个中心位置代表一组向量。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>探测数</strong>　一次 IVF 查询要检查的分区数。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>HNSW</strong>　在多层近邻图中逐步寻找更近的点。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>近似搜索</strong>　为减少工作量允许遗漏真正最优候选的查询方式。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>Faiss</strong>　提供多种向量索引实现的库。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
<li><strong>pgvector</strong>　为 PostgreSQL 提供向量存储与检索能力的扩展。 <a href="/design-notes/ddia/storage/#read-4-28">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:1">文献 1</a></strong>　Nikolay Samokhvalov · How partial, covering, and multicolumn indexes may slow down UPDATEs in PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:2">文献 2</a></strong>　Goetz Graefe · Modern B-Tree Techniques</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:3">文献 3</a></strong>　Evan Jones · Why databases use ordered indexes but programming uses hash tables</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:4">文献 4</a></strong>　Branimir Lambov · CEP-25: Trie-indexed SSTable format</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:5">文献 5</a></strong>　Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein: Introduction to Algorithms, 3rd edition. MIT Press, 2009.</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:6">文献 6</a></strong>　Branimir Lambov · Trie Memtables in Cassandra</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:7">文献 7</a></strong>　Dhruba Borthakur · The History of RocksDB</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:8">文献 8</a></strong>　Matteo Bertozzi · Apache HBase I/O – HFile</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:9">文献 9</a></strong>　Fay Chang, Jeffrey Dean, Sanjay Ghemawat, Wilson C. Hsieh, Deborah A. Wallach, Mike Burrows, Tushar Chandra, Andrew Fikes, and Robert E. Gruber · Bigtable: A Distributed Storage System for Structured Data</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:10">文献 10</a></strong>　Patrick O’Neil, Edward Cheng, Dieter Gawlick, and Elizabeth O’Neil · The Log-Structured Merge-Tree (LSM-Tree)</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:11">文献 11</a></strong>　Mendel Rosenblum and John K. Ousterhout · The Design and Implementation of a Log-Structured File System</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:12">文献 12</a></strong>　Michael Armbrust et al. · Delta Lake: High-Performance ACID Table Storage over Cloud Object Stores</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:13">文献 13</a></strong>　Burton H. Bloom · Space/Time Trade-offs in Hash Coding with Allowable Errors</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:14">文献 14</a></strong>　Adam Kirsch and Michael Mitzenmacher · Less Hashing, Same Performance: Building a Better Bloom Filter</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:15">文献 15</a></strong>　Thomas Hurst · Bloom Filter Calculator</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:16">文献 16</a></strong>　Chen Luo and Michael J. Carey · LSM-based storage techniques: a survey</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:17">文献 17</a></strong>　Subhadeep Sarkar and Manos Athanassoulis · Dissecting, Designing, and Optimizing LSM-based Data Stores</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:18">文献 18</a></strong>　Mark Callaghan · Name that compaction algorithm</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:19">文献 19</a></strong>　Prashanth Rao · Embedded databases (1): The harmony of DuckDB, KùzuDB and LanceDB</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:20">文献 20</a></strong>　Hacker News discussion · Bluesky migrates to single-tenant SQLite</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:21">文献 21</a></strong>　Rudolf Bayer and Edward M. McCreight · Organization and Maintenance of Large Ordered Indices</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:22">文献 22</a></strong>　Douglas Comer · The Ubiquitous B-Tree</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:23">文献 23</a></strong>　Alex Miller · Torn Write Detection and Protection</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:24">文献 24</a></strong>　C. Mohan and Frank Levine · ARIES/IM: An Efficient and High Concurrency Index Management Method Using Write-Ahead Logging</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:25">文献 25</a></strong>　Hironobu Suzuki · The Internals of PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:26">文献 26</a></strong>　Howard Chu · LDAP at Lightning Speed</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:27">文献 27</a></strong>　Manos Athanassoulis, Michael S. Kester, Lukas M. Maas, Radu Stoica, Stratos Idreos, Anastasia Ailamaki, and Mark Callaghan · Designing Access Methods: The RUM Conjecture</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:28">文献 28</a></strong>　Ben Stopford · Log Structured Merge Trees</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:29">文献 29</a></strong>　Mark Callaghan · The Advantages of an LSM vs a B-Tree</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:30">文献 30</a></strong>　Oana Balmau, Florin Dinu, Willy Zwaenepoel, Karan Gupta, Ravishankar Chandhiramoorthi, and Diego Didona · SILK: Preventing Latency Spikes in Log-Structured Merge Key-Value Stores</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–60</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:31">文献 31</a></strong>　Igor Canadi, Siying Dong, Mark Callaghan, et al · RocksDB Tuning Guide</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:32">文献 32</a></strong>　Gabriel Haas and Viktor Leis · What Modern NVMe Storage Can Do, and How to Exploit it: High-Performance I/O for High-Performance Storage Engines</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:33">文献 33</a></strong>　Emmanuel Goossaert · Coding for SSDs</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:34">文献 34</a></strong>　Jack Vanlightly · Is sequential IO dead in the era of the NVMe drive?</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:35">文献 35</a></strong>　Alibaba Cloud Storage Team · Storage System Design Analysis: Factors Affecting NVMe SSD Performance (2)</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:36">文献 36</a></strong>　Xiao-Yu Hu and Robert Haas · The Fundamental Limit of Flash Random Write Performance: Understanding, Analysis and Performance Modelling</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:37">文献 37</a></strong>　Lanyue Lu, Thanumalayan Sankaranarayana Pillai, Andrea C. Arpaci-Dusseau, and Remzi H. Arpaci-Dusseau · WiscKey: Separating Keys from Values in SSD-conscious Storage</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:38">文献 38</a></strong>　Peter Zaitsev · Innodb Double Write</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:39">文献 39</a></strong>　Tomas Vondra · On the Impact of Full-Page Writes</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:40">文献 40</a></strong>　Mark Callaghan · Read, write &amp; space amplification - B-Tree vs LSM</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:41">文献 41</a></strong>　Mark Callaghan · Choosing Between Efficiency and Performance with RocksDB</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:42">文献 42</a></strong>　Subhadeep Sarkar, Tarikul Islam Papon, Dimitris Staratzis, Zichen Zhu, and Manos Athanassoulis · Enabling Timely and Persistent Deletion in LSM-Engines</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:43">文献 43</a></strong>　Lukas Fittl · Postgres vs. SQL Server: B-Tree Index Differences &amp; the Benefit of Deduplication</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:44">文献 44</a></strong>　Drew Silcock · How Postgres stores data on disk – this one’s a page turner</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:45">文献 45</a></strong>　Joe Webb · Using Covering Indexes to Improve Query Performance</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:46">文献 46</a></strong>　Michael Stonebraker, Samuel Madden, Daniel J. Abadi, Stavros Harizopoulos, Nabil Hachem, and Pat Helland · The End of an Architectural Era (It’s Time for a Complete Rewrite)</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:47">文献 47</a></strong>　VoltDB Technical Overview White Paper</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:48">文献 48</a></strong>　Stephen M. Rumble, Ankita Kejriwal, and John K. Ousterhout · Log-Structured Memory for DRAM-Based Storage</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:49">文献 49</a></strong>　Stavros Harizopoulos, Daniel J. Abadi, Samuel Madden, and Michael Stonebraker · OLTP Through the Looking Glass, and What We Found There</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:50">文献 50</a></strong>　Per-Åke Larson, Cipri Clinciu, Campbell Fraser, Eric N. Hanson, Mostafa Mokhtar, Michal Nowakiewicz, Vassilis Papadimos, Susan L. Price, Srikumar Rangarajan, Remus Rusanu, and Mayukh Saubhasik · Enhancements to SQL Server Column Stores</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:51">文献 51</a></strong>　Franz Färber, Norman May, Wolfgang Lehner, Philipp Große, Ingo Müller, Hannes Rauhe, and Jonathan Dees · The SAP HANA Database – An Architecture Overview</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:52">文献 52</a></strong>　Michael Stonebraker · The Traditional RDBMS Wisdom Is (Almost Certainly) All Wrong</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:53">文献 53</a></strong>　Adam Prout, Szu-Po Wang, Joseph Victor, Zhou Sun, Yongzhu Li, Jack Chen, Evan Bergeron, Eric Hanson, Robert Walzer, Rodrigo Gomes, and Nikita Shamgunov · Cloud-Native Transactions and Analytics in SingleStore</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:54">文献 54</a></strong>　Tino Tereshko and Jordan Tigani · BigQuery under the hood</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:55">文献 55</a></strong>　Wes McKinney · The Road to Composable Data Systems: Thoughts on the Last 15 Years and the Future</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:56">文献 56</a></strong>　Michael Stonebraker, Daniel J. Abadi, Adam Batkin, Xuedong Chen, Mitch Cherniack, Miguel Ferreira, Edmond Lau, Amerson Lin, Sam Madden, Elizabeth O’Neil, Pat O’Neil, Alex Rasin, Nga Tran, and Stan Zdonik · C-Store: A Column-oriented DBMS</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:57">文献 57</a></strong>　Julien Le Dem · Dremel Made Simple with Parquet</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:58">文献 58</a></strong>　Sergey Melnik, Andrey Gubarev, Jing Jing Long, Geoffrey Romer, Shiva Shivakumar, Matt Tolton, and Theo Vassilakis · Dremel: Interactive Analysis of Web-Scale Datasets</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:59">文献 59</a></strong>　Joe Kearney · Understanding Record Shredding: storing nested data in columns</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:60">文献 60</a></strong>　Jamie Brandon · A shallow survey of OLAP and HTAP query engines</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 61–90</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:61">文献 61</a></strong>　Benoit Dageville et al. · The Snowflake Elastic Data Warehouse</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:62">文献 62</a></strong>　Mark Raasveldt and Hannes Mühleisen · Data Management for Data Science Towards Embedded Analytics</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:63">文献 63</a></strong>　Jean-François Im, Kishore Gopalakrishna, Subbu Subramaniam, Mayank Shrivastava, Adwait Tumbde, Xiaotian Jiang, Jennifer Dai, Seunghyun Lee, Neha Pawar, Jialiang Li, and Ravi Aringunram · Pinot: Realtime OLAP for 530 Million Users</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:64">文献 64</a></strong>　Fangjin Yang, Eric Tschetter, Xavier Léauté, Nelson Ray, Gian Merlino, and Deep Ganguli · Druid: A Real-time Analytical Data Store</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:65">文献 65</a></strong>　Chunwei Liu, Anna Pavlenko, Matteo Interlandi, and Brandon Haynes · Deep Dive into Common Open Formats for Analytical DBMSs</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:66">文献 66</a></strong>　Xinyu Zeng, Yulong Hui, Jiahong Shen, Andrew Pavlo, Wes McKinney, and Huanchen Zhang · An Empirical Evaluation of Columnar Storage Formats</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:67">文献 67</a></strong>　Weston Pace · Lance v2: A columnar container format for modern data</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:68">文献 68</a></strong>　Yoav Helfman · Nimble, A New Columnar File Format</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:69">文献 69</a></strong>　Wes McKinney · Apache Arrow: High-Performance Columnar Data Framework</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:70">文献 70</a></strong>　Wes McKinney · Python for Data Analysis, 3rd Edition</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:71">文献 71</a></strong>　Paul Dix · The Design of InfluxDB IOx: An In-Memory Columnar Database Written in Rust with Apache Arrow</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:72">文献 72</a></strong>　Carlota Soto and Mike Freedman · Building Columnar Compression for Large PostgreSQL Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:73">文献 73</a></strong>　Daniel Lemire, Gregory Ssi‐Yan‐Kai, and Owen Kaser · Consistently faster and smaller compressed bitmaps with Roaring</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:74">文献 74</a></strong>　Jaz Volpert · An entire Social Network in 1.6GB (GraphD Part 2)</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:75">文献 75</a></strong>　Daniel J. Abadi, Peter Boncz, Stavros Harizopoulos, Stratos Idreos, and Samuel Madden · The Design and Implementation of Modern Column-Oriented Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:76">文献 76</a></strong>　Andrew Lamb, Matt Fuller, Ramakrishna Varadarajan, Nga Tran, Ben Vandiver, Lyric Doshi, and Chuck Bear · The Vertica Analytic Database: C-Store 7 Years Later</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:77">文献 77</a></strong>　Timo Kersten, Viktor Leis, Alfons Kemper, Thomas Neumann, Andrew Pavlo, and Peter Boncz · Everything You Always Wanted to Know About Compiled and Vectorized Queries But Were Afraid to Ask</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:78">文献 78</a></strong>　Forrest Smith · Memory Bandwidth Napkin Math</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:79">文献 79</a></strong>　Peter Boncz, Marcin Zukowski, and Niels Nes · MonetDB/X100: Hyper-Pipelining Query Execution</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:80">文献 80</a></strong>　Jingren Zhou and Kenneth A. Ross · Implementing Database Operations Using SIMD Instructions</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:81">文献 81</a></strong>　Kevin Bartley · OLTP Queries: Transfer Expensive Workloads to Materialize</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:82">文献 82</a></strong>　Jim Gray, Surajit Chaudhuri, Adam Bosworth, Andrew Layman, Don Reichart, Murali Venkatrao, Frank Pellow, and Hamid Pirahesh · Data Cube: A Relational Aggregation Operator Generalizing Group-By, Cross-Tab, and Sub-Totals</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:83">文献 83</a></strong>　Frank Ramsak, Volker Markl, Robert Fenk, Martin Zirkel, Klaus Elhardt, and Rudolf Bayer · Integrating the UB-Tree into a Database System Kernel</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:84">文献 84</a></strong>　Octavian Procopiuc, Pankaj K. Agarwal, Lars Arge, and Jeffrey Scott Vitter · Bkd-Tree: A Dynamic Scalable kd-Tree</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:85">文献 85</a></strong>　Joseph M. Hellerstein, Jeffrey F. Naughton, and Avi Pfeffer · Generalized Search Trees for Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:86">文献 86</a></strong>　Isaac Brodsky · H3: Uber’s Hexagonal Hierarchical Spatial Index</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:87">文献 87</a></strong>　Robert Escriva, Bernard Wong, and Emin Gün Sirer · HyperDex: A Distributed, Searchable Key-Value Store</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:88">文献 88</a></strong>　Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze · Introduction to Information Retrieval</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:89">文献 89</a></strong>　Jianguo Wang, Chunbin Lin, Yannis Papakonstantinou, and Steven Swanson · An Experimental Study of Bitmap Compression vs. Inverted List Compression</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:90">文献 90</a></strong>　Adrien Grand · What is in a Lucene Index?</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 91–104</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:91">文献 91</a></strong>　Michael McCandless · Visualizing Lucene’s Segment Merges</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:92">文献 92</a></strong>　Lukas Fittl · Understanding Postgres GIN Indexes: The Good and the Bad</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:93">文献 93</a></strong>　Jimmy Angelakos · The State of (Full) Text Search in PostgreSQL 12</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:94">文献 94</a></strong>　Alexander Korotkov · Index support for regular expression search</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:95">文献 95</a></strong>　Michael McCandless · Lucene’s FuzzyQuery Is 100 Times Faster in 4.0</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:96">文献 96</a></strong>　Steffen Heinz, Justin Zobel, and Hugh E. Williams · Burst Tries: A Fast, Efficient Data Structure for String Keys</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:97">文献 97</a></strong>　Klaus U. Schulz and Stoyan Mihov · Fast String Correction with Levenshtein Automata</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:98">文献 98</a></strong>　Tomas Mikolov, Kai Chen, Greg Corrado, and Jeffrey Dean · Efficient Estimation of Word Representations in Vector Space</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:99">文献 99</a></strong>　Jacob Devlin, Ming-Wei Chang, Kenton Lee, and Kristina Toutanova · BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:100">文献 100</a></strong>　Alec Radford, Karthik Narasimhan, Tim Salimans, and Ilya Sutskever · Improving Language Understanding by Generative Pre-Training</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:101">文献 101</a></strong>　Matthijs Douze, Maria Lomeli, and Lucas Hosseini · Faiss indexes</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:102">文献 102</a></strong>　Varik Matevosyan · Understanding pgvector’s HNSW Index Storage in Postgres</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:103">文献 103</a></strong>　Dmitry Baranchuk, Artem Babenko, and Yury Malkov · Revisiting the Inverted Indices for Billion-Scale Approximate Nearest Neighbors</li>
<li><strong><a href="https://ddia.vonng.com/ch4/#fn:104">文献 104</a></strong>　Yury A. Malkov and Dmitry A. Yashunin · Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

从文件末尾追加一条记录很容易，困难的是下一次请求怎样尽快找到正确的版本。B 树用页和边界缩小查找范围，LSM 树把写入聚成有序文件，再通过合并清理历史。分析查询要扫描大量记录，按列读取、压缩和成批运算分别减少数据搬运和 CPU 工作。换成地图、文本或语义搜索，还要根据“匹配”究竟指什么来选择索引。

**先看一次查询读了什么**

| 问题 | 从哪里找 | 代价落在哪里 |
| --- | --- | --- |
| 键 42 的当前值？ | 内存映射指向日志中的最新位置 | 索引占内存，重启时要恢复 |
| 键 251 在哪一页？ | 沿 B 树边界逐层下降 | 页满时要拆分，还要维护父页 |
| 某个键在这些文件里吗？ | 先用布隆过滤器排除不可能的段 | 可能命中的文件仍要核实 |
| 每个星期几卖了多少糖果？ | 取出日期、商品和数量等相关列 | 列间行号必须对齐 |
| 哪些文档与这句话意思相近？ | 比较查询和文档的向量 | 少检查一部分候选可能漏掉真正近邻 |

## 三、按原文顺序梳理的 334 个知识点 {#study-points}

### 导言 {#read-4-0}

[回看原文 · 导言](https://ddia.vonng.com/ch4/)
{.study-source}

1. *背景* **模型与存储**　第 3 章介绍的同一个逻辑表能有多种物理布局，用户看到的列名未必告诉你磁盘上有什么。
2. *核心* **写入目标**　把交给数据库的数据可靠地保存起来。
3. *核心* **读取目标**　按请求找到之前写入的数据，并控制要检查的范围。
4. *支撑* **选择依据**　即使不开发引擎，应用人员也需要根据读写模式判断产品是否合适。
5. *支撑* **业务访问**　获取一条记录与按条件汇总数百万条记录，需要优化的环节不同。
6. *支撑* **其他需求**　按地域、词语和语义相似性查找时，单纯按主键排好序仍不够。

### OLTP 系统的存储与索引 {#read-4-1}

[回看原文 · OLTP 系统的存储与索引](https://ddia.vonng.com/ch4/#sec_storage_oltp)
{.study-source}

7. *核心* **最小数据库**　设置值和读取值两个操作就能展示存储的基本取舍。
8. *支撑* **写入函数**　`db_set` 把键和值按一条记录的格式追加到文件尾。
9. *支撑* **值的内容**　示例把城市与景点写成 JSON，存储层仍把这段内容作为一个值。
10. *支撑* **文本边界**　简单的逗号分隔写法没有完整解决转义等实际格式问题。
11. *支撑* **读函数**　`db_get` 从记录中筛出目标键，再取最后出现的匹配。
12. *支撑* **重写键**　第二次写入键 42 后，文件中两个版本都还在。
13. *核心* **最新版本**　对同一键而言，文件中最后写入的记录代表当前值。
14. *支撑* **追加的优点**　无须先找到旧记录就能完成新值的写入。
15. *背景* **日志一词**　这里指按先后写入的一串记录，内容不局限于排错消息。
16. *支撑* **扫描瓶颈**　取最后一个匹配要检查到末尾，前面找到一次还不能停。
17. *支撑* **查无此键**　找不到记录时，同样可能从头读到尾。
18. *支撑* **规模效应**　记录越多，未经索引的查找所需工作量越大。
19. *核心* **辅助结构**　索引从键出发缩小候选位置，基础内容仍是恢复依据。
20. *支撑* **写入代价**　多一条检索路径就可能多一份需要同步更新的结构。
21. *支撑* **空间代价**　索引本身也占空间，没被查询利用的索引仍有维护成本。

### 日志结构存储 {#read-4-2}

[回看原文 · 日志结构存储](https://ddia.vonng.com/ch4/#sec_storage_log_structured)
{.study-source}

22. *核心* **[图 4-1](https://ddia.vonng.com/ch4/#fig_storage_csv_hash_index) · 分开看两层**　磁盘日志保留完整值，内存里只放每个键的最新位置。
23. *支撑* **新增键**　在文件末尾记下数据后，把记录起点登记到哈希映射。
24. *支撑* **修改键**　旧行无需移动，只需把对应索引更新到新位置。
25. *支撑* **读取第一步**　在内存中用键查出字节偏移量。
26. *支撑* **读取第二步**　从该偏移量读取记录，避免依次扫过前面的行。
27. *核心* **空间泄漏**　索引不再指向旧记录，旧记录占用的磁盘却不会自动释放。
28. *支撑* **重启恢复**　内存索引消失后可以顺序读日志，让后来的偏移量覆盖早期偏移量。
29. *支撑* **冷启动**　文件越大，重建期间要处理的历史记录越多。
30. *支撑* **内存限制**　数据值可以很大，但要按这种方法加速全部键，索引自身须装得下。
31. *支撑* **磁盘哈希困难**　分散访问、扩容搬迁和冲突处理都会拖慢磁盘上的哈希表。
32. *核心* **范围反例**　给出 10000 到 19999 的区间，并不能在哈希表中找到一段连续区域。

### SSTable 文件格式 {#read-4-3}

[回看原文 · SSTable 文件格式](https://ddia.vonng.com/ch4/#the-sstable-file-format)
{.study-source}

33. *核心* **先有序再采样**　键的顺序使一个块的首键可以代表一段连续范围。
34. *支撑* **有序文件**　同一个段内按键依次排列，查区间时可以顺序向后读。
35. *支撑* **块划分**　把若干千字节的相邻键值对作为一个块。
36. *支撑* **索引项**　每个块只留首键和位置，就能减少必须常驻内存的条目。
37. *支撑* **组织索引**　索引可以单独位于文件的一个区域，用树等结构快速找边界。
38. *支撑* **[图 4-2](https://ddia.vonng.com/ch4/#fig_storage_sstable_index) · 比较单词**　handiwork 的排序位置在 handbag 和 handsome 之间。
39. *支撑* **定位前驱**　找不大于目标的最近首键，跳到 handbag 所在块。
40. *支撑* **块内查找**　解码候选块后逐项比较，不能仅凭首键宣布命中。
41. *核心* **停止条件**　已越过目标或到达下一个块仍无匹配，就能排除当前文件。
42. *支撑* **压缩收益**　只读取并解压相关块，既节省空间又减少设备传输量。
43. *支撑* **资源转移**　压缩少用的 I/O 需要以部分解码 CPU 时间来换。

### 构建和合并 SSTable {#read-4-4}

[回看原文 · 构建和合并 SSTable](https://ddia.vonng.com/ch4/#constructing-and-merging-sstables)
{.study-source}

44. *核心* **写入难题**　在排好序的大文件中间插入一个键，可能要移动后面的大量内容。
45. *支撑* **先写内存**　红黑树、跳表或字典树能接收乱序写入，再按键输出。
46. *支撑* **写出条件**　内存表达到设定大小时，将其中的内容按顺序写出。
47. *支撑* **形成新段**　新文件保留自己的索引，旧文件不必随之改动。
48. *支撑* **继续接收写入**　上一个表写盘期间，新写入可以进入另一张内存表。
49. *核心* **查询次序**　先查尚未落盘的数据，再从较新的段查到较旧的段。
50. *支撑* **早停依据**　一旦遇到当前查询可见的最新记录，就不再采用更老的值。
51. *支撑* **查空代价**　没有命中时可能必须检查全部候选段。
52. *支撑* **后台工作**　定期重写若干文件，控制积累的段数。
53. *支撑* **[图 4-3](https://ddia.vonng.com/ch4/#fig_storage_sstable_merging) · 比较各段**　让每个输入停在尚未处理的最小键，选其中排在前面的键写出。
54. *支撑* **重复键**　多个段遇到相同键时，简单示例只保留最新的值。
55. *支撑* **顺序优势**　归并能逐段向前读取，输入总量可以大于可用内存。
56. *核心* **崩溃窗口**　还在内存中的更新尚未成为 SSTable，断电时可能遗失。
57. *支撑* **单独记账**　每次更新还可以追加进恢复日志，重启时据此恢复内存表。
58. *支撑* **顺序区别**　恢复日志按写入次序排列，有序段按键排列。
59. *支撑* **回收日志**　有序文件安全落盘以后，对应的那部分恢复日志才能丢弃。
60. *核心* **删除传播**　新段里写墓碑，让查找停止并屏蔽旧段内仍然存在的值。
61. *支撑* **压实遇墓碑**　合并时可以丢掉被这次删除覆盖的旧版本。
62. *支撑* **回收条件**　确认更旧的段不会重新露出该键时，墓碑才可安全去掉。
63. *背景* **实现脉络**　Bigtable 推广了 SSTable 这一名称，RocksDB、Cassandra 等使用相关思路。
64. *背景* **历史名称**　1996 年发表的日志结构合并树借鉴了更早的日志结构文件系统。
65. *核心* **不可变性**　一个文件写完后不改原处，合并时生成新文件。
66. *支撑* **服务切换**　生成新段期间旧文件继续提供读取，完成后再切换并回收旧段。
67. *支撑* **存储位置**　SlateDB 和 Delta Lake 展示了把不可变文件放入对象存储的做法。
68. *支撑* **合并中断**　未写完的输出可丢弃，仍然完整的旧段是重新合并的依据。
69. *支撑* **日志尾部**　写到一半崩溃可能留下残缺记录，校验信息有助于识别它。

### 布隆过滤器 {#read-4-5}

[回看原文 · 布隆过滤器](https://ddia.vonng.com/ch4/#bloom-filters)
{.study-source}

70. *核心* **目标查询**　长久没有更新的键与完全不存在的键，都可能迫使引擎查许多文件。
71. *支撑* **过滤范围**　通常为每个有序段单独建立过滤器。
72. *支撑* **[图 4-4](https://ddia.vonng.com/ch4/#fig_storage_bloom) · 建表**　例子用 16 个位置表示两个键，未设置的位初始为零。
73. *支撑* **加入键**　对每个键计算一组位置，把这些位置统一设为 1。
74. *支撑* **共享位置**　几个不同的键可能同时把某一位设成 1。
75. *支撑* **复查规则**　查询时使用与构建时一致的计算方式。
76. *支撑* **例题检验**　handheld 对应位置 6、11 和 2，其中只有位置 2 为 1。
77. *核心* **否定可靠**　必要位置里有一位为零，即可安全跳过这个文件。
78. *核心* **肯定待查**　所有位置都为 1 也可能来自别的键，仍需检查实际记录。
79. *支撑* **命中后续**　通过稀疏索引找块，再解码比对完整键。
80. *支撑* **误判后果**　白读了一个候选块并不改变答案，必要时继续检查旧段。
81. *支撑* **参数选择**　键数、总位数和每键检查的位置数共同影响误判概率。
82. *背景* **数量级**　书中粗估每键分配 10 位时假阳性率约 1%，再多 5 位可降低约一个数量级。

### 压实策略 {#read-4-6}

[回看原文 · 压实策略](https://ddia.vonng.com/ch4/#sec_storage_lsm_compaction)
{.study-source}

83. *核心* **策略问题**　需要同时决定何时开始压实以及哪些文件一起重写。
84. *支撑* **按大小分层**　把新小段逐渐并入较大的旧文件，能承受较高的写入吞吐量。
85. *支撑* **大段的成本**　重写大文件前必须准备足够空间同时容纳输入与输出。
86. *支撑* **分级组织**　把键范围切成较小的文件，旧数据逐层向下迁移。
87. *支撑* **增量合并**　一次可以只处理一部分重叠范围，降低临时空间要求。
88. *支撑* **读取优势**　合理组织各层的键范围后，一次点查需要检查的候选文件更少。
89. *核心* **部署形式与结构分开**　同一类索引可以存在于嵌入式库，也可以服务远程客户端。
90. *背景* **嵌入式示例**　SQLite、RocksDB、LMDB 和 DuckDB 都可以直接随应用运行。
91. *支撑* **适用条件**　若每个租户的数据量小且彼此隔离，每户独立使用本地库是一种选择。
92. *支撑* **边界条件**　需要跨租户查询或大量并发事务时，应重新评估上述前提。

### B 树 {#read-4-7}

[回看原文 · B 树](https://ddia.vonng.com/ch4/#sec_storage_b_trees)
{.study-source}

93. *背景* **历史背景**　B 树于 1970 年提出，很快成为大量数据库的常用索引。
94. *核心* **共同能力**　B 树与有序段都利用键的顺序支持点查和范围查。
95. *支撑* **物理差别**　经典 B 树修改固定大小的页，LSM 则生成新的不可变段。
96. *支撑* **页大小**　书中以传统 4 KiB 和 PostgreSQL 默认 8 KiB 说明页大小取决于实现。
97. *支撑* **寻址基础**　一页可以保存其他页的位置，由这些引用构成一棵树。
98. *支撑* **根页入口**　从根开始，将目标键与页内分界键比较。
99. *核心* **[图 4-5](https://ddia.vonng.com/ch4/#fig_storage_b_tree) · 找**　251 第一次比较把查找范围缩小到 200 与 300 之间。
100. *支撑* **继续下降**　下一页再把 251 导向 250 与 270 之间的范围。
101. *支撑* **最终定位**　叶页中能找到目标的值或指向实际数据的引用。
102. *支撑* **分支数量**　图中分支因子只有 6，实际页往往可放下几百个引用。
103. *支撑* **控制高度**　单页能容纳的分界键越多，相同记录数所需的层数通常越少。
104. *支撑* **更新已有键**　找到对应叶页，在该页中修改旧值。
105. *支撑* **插入新键**　若目标叶页仍有空间，按顺序插进去就能完成。
106. *核心* **[图 4-6](https://ddia.vonng.com/ch4/#fig_storage_b_tree_split) · 插入**　334 负责该范围的页已满，需要在边界 337 附近拆成两页。
107. *支撑* **父页工作**　父节点也要增加分界信息，让后续查询能够找到两边。
108. *支撑* **平衡结果**　对 n 个键，树的深度按对数增长，实践中常只需三四层。

### 使 B 树可靠 {#read-4-8}

[回看原文 · 使 B 树可靠](https://ddia.vonng.com/ch4/#sec_storage_btree_wal)
{.study-source}

109. *支撑* **位置稳定**　经典覆写方案让指向该逻辑页的原有引用继续有效。
110. *核心* **多页风险**　分裂时新子页和父页若只写完一部分，树可能断开。
111. *支撑* **孤儿情形**　新页落盘而父页还没有指向它，普通查找就走不到新页。
112. *支撑* **单页风险**　设备若无法保证整页原子写，页内可能混有新旧内容。
113. *核心* **先写日志**　必须先让相关日志获得持久性，再允许对应的数据页写到持久介质。
114. *支撑* **恢复用途**　启动时依据 WAL 恢复一致的树结构。
115. *背景* **文件系统类比**　文件系统的日志机制也用于应对更新期间的崩溃。
116. *支撑* **延后写页**　频繁修改可以先作用在内存中的页上，稍后再统一写盘。
117. *支撑* **确认依据**　日志已可靠同步时，即使最新叶页仍在内存中，崩溃后也有恢复依据。

### B 树变体 {#read-4-9}

[回看原文 · B 树变体](https://ddia.vonng.com/ch4/#b-tree-variants)
{.study-source}

118. *核心* **换位置写**　LMDB 等实现可生成新页，让旧路径暂时保持完整。
119. *支撑* **传播到父层**　子页换了位置，父页也需生成带新引用的版本。
120. *支撑* **并发用途**　保留旧版本有助于读者继续使用一致的旧视图。
121. *支撑* **缩短分界键**　内部节点只需区分两侧范围，无须承载全部业务键。
122. *支撑* **提高扇出**　相同页长下，短键能给更多子页引用腾出空间。
123. *支撑* **物理邻近**　让相邻叶页也尽量靠近存放，可减少范围扫描的跳转。
124. *支撑* **维持成本**　新键持续插入和分裂，物理上的连续性就更难保证。
125. *支撑* **兄弟指针**　给叶页加相邻入口，扫描下一个区间时可以少回到父层。

### 比较 B 树与 LSM 树 {#read-4-10}

[回看原文 · 比较 B 树与 LSM 树](https://ddia.vonng.com/ch4/#sec_storage_btree_lsm_comparison)
{.study-source}

126. *核心* **常见倾向**　写入占主导时 LSM 往往有优势，B 树的读取路径通常较稳定。
127. *支撑* **适用范围**　读写比例、键值大小和更新分布改变后，经验排名也可能改变。
128. *核心* **实测**　用将来真正运行的访问模式比较引擎，才知道哪种代价重要。
129. *支撑* **组合方式**　有些系统维护多棵 B 树，再借鉴 LSM 的方式将它们合并。
130. *支撑* **比较维度**　单看平均写入速度会漏掉读延迟、空间回收和后台工作。

### 读取性能 {#read-4-11}

[回看原文 · 读取性能](https://ddia.vonng.com/ch4/#read-performance)
{.study-source}

131. *核心* **树上的点查**　每层有明确的下一页，树高可用来估计需要访问的页数。
132. *支撑* **实际磁盘次数**　上层页已经缓存在内存时，页访问并不一定对应物理读取。
133. *支撑* **多段点查**　LSM 可能要检查不同压实层级的文件，过滤器能帮助跳过其中一部分。
134. *核心* **范围读取**　B 树找到起点后可以沿有序叶页扫描。
135. *支撑* **多路合并**　LSM 必须综合多个相关段中的有序记录，处理重叠版本。
136. *支撑* **过滤器边界**　普通布隆过滤器适合给定的键，很难遍历整个区间的每一种潜在键。
137. *支撑* **积压起点**　压实落后于新写入时，内存表可能已经没有空间继续接收数据。
138. *核心* **停顿现象**　RocksDB 等实现可能通过暂停请求施加背压，直到刷盘赶上来。
139. *支撑* **读取吞吐**　现代 SSD 可以并行处理多个独立访问，两类引擎都需要主动利用它。

### 顺序与随机写入 {#read-4-12}

[回看原文 · 顺序与随机写入](https://ddia.vonng.com/ch4/#sidebar_sequential)
{.study-source}

140. *支撑* **分散的键**　更新遍布键空间时，B 树要修改的叶页也散落在各处。
141. *支撑* **大块输出**　内存表落盘和段合并通常一次生成较大的新文件。
142. *核心* **顺序的含义**　应用提交的键即使杂乱，也能在内存整理后连续写盘。
143. *支撑* **机械盘成本**　随机访问要等磁头移动和盘片旋转，可能花费毫秒级时间。
144. *支撑* **固态盘差异**　闪存没有机械寻道，逻辑写入却仍受擦除粒度影响。
145. *支撑* **粒度对照**　书中用 4 KiB 页和 512 KiB 擦除块举例，二者差 128 倍。
146. *核心* **有效页搬迁**　一个块里仍有效的内容必须先转移，控制器才能回收这块空间。
147. *支撑* **顺序文件**　一个块主要属于同一文件时，整份文件删除后更容易整块回收。
148. *支撑* **随机混合**　不同寿命的数据挤在一个块里，删掉一部分往往仍有其他有效页。
149. *支撑* **额外带宽**　垃圾回收写出的数据也要占用应用本可以使用的设备带宽。
150. *支撑* **磨损**　额外擦写还会消耗闪存寿命。

### 写放大 {#read-4-13}

[回看原文 · 写放大](https://ddia.vonng.com/ch4/#write-amplification)
{.study-source}

151. *核心* **有序段的重复写**　数据进了恢复日志和新段，还可能在后续多轮压实中再次写出。
152. *支撑* **树页的重复写**　使用 WAL 的引擎既写修改记录，也会把修改后的页写回。
153. *支撑* **局部修改**　即使只改几个字节，恢复要求有时仍需要写出整个页。
154. *核心* **分子**　把工作负载实际造成的磁盘写入字节加起来。
155. *支撑* **分母**　用无索引、仅追加方式写同样工作负载所需的字节作比较。
156. *支撑* **口径**　也有人按 I/O 操作次数定义放大，比较结果时必须使用同一单位。
157. *支撑* **吞吐上限**　在写带宽固定且已耗尽时，每次操作写得越多，能完成的操作数就越少。
158. *支撑* **数据形态**　键和值的长度、新增与覆盖的比例都会影响两种引擎的放大程度。
159. *支撑* **压缩影响**　有序块压缩与避免重写整页可让 LSM 在许多负载下少写一些字节。
160. *支撑* **空库错觉**　刚开始测试时还没出现大规模合并，前台请求几乎独占写入带宽。
161. *核心* **长期观测**　测到压实与新写入同时运行，才有机会看清可持续吞吐量。

### 磁盘空间使用 {#read-4-14}

[回看原文 · 磁盘空间使用](https://ddia.vonng.com/ch4/#disk-space-usage)
{.study-source}

162. *支撑* **空闲页**　B 树删掉大量记录后，一些页暂时空出，可供后续写入复用。
163. *支撑* **文件大小**　空页位于文件中间时，很难直接把这部分空间退给操作系统。
164. *支撑* **有序段整理**　LSM 经常在压实时重新排列内容，段内无需为未来插入预留空槽。
165. *支撑* **压缩收益**　连续块便于压缩，整理后的文件可能更小。
166. *核心* **暂时共存**　多个版本、墓碑与尚未回收的旧文件仍会占用空间。
167. *支撑* **删除期限**　若要求在规定时间内擦除数据，必须检查墓碑要多久才能传播到所有相关层。
168. *核心* **快照第一步**　先把内存表写出，让所需状态都能由稳定文件表示。
169. *支撑* **快照第二步**　记录文件集合，并保留快照仍然引用的段。
170. *支撑* **复用文件**　由于段不会被原地改动，快照建立时无须逐份复制文件。
171. *支撑* **覆写的限制**　会在原位置继续更新的页不能简单靠记录文件名冻结旧状态。

### 多列索引与二级索引 {#read-4-15}

[回看原文 · 多列索引与二级索引](https://ddia.vonng.com/ch4/#sec_storage_index_multicolumn)
{.study-source}

172. *支撑* **主键查找**　同样的按键定位可以用于表里的行、文档或图顶点。
173. *支撑* **按关联查**　在职位表中为用户 ID 建索引，才能方便地找出某人的全部经历。
174. *核心* **重复值**　多个职位可属于同一个人，二级索引键并不要求唯一。
175. *支撑* **列表表示**　一个用户 ID 对应一串职位行标识。
176. *支撑* **复合表示**　也可把职位标识附在用户 ID 后，使每个索引项保持唯一。
177. *支撑* **实现选择**　树页与有序段都可以维护这种检索入口。
178. *核心* **维度区别**　索引是否主键与它使用几个字段是两个问题。

### 在索引中存储值 {#read-4-16}

[回看原文 · 在索引中存储值](https://ddia.vonng.com/ch4/#sec_storage_index_heap)
{.study-source}

179. *核心* **三个去向**　索引项可以带整条记录、指向记录的位置，或只附带常用字段。
180. *支撑* **主键聚簇**　InnoDB 把表的实际记录组织在主键索引中。
181. *支撑* **其他选择**　SQL Server 可以单独选择用于聚簇的索引。
182. *支撑* **二级查主键**　InnoDB 二级索引保存主键，缺少需要的列时再查主键索引。
183. *支撑* **二级查位置**　PostgreSQL 等系统的索引能指向堆文件中的行。
184. *支撑* **共享数据**　多个不同索引可以指向同一份完整记录。
185. *核心* **查询覆盖**　若查询需要的那几列已经在索引里，就有机会避免额外读取整行。
186. *支撑* **维护代价**　附带列越多，索引占用越大，相关字段更新时也要维护副本。
187. *支撑* **原处更新**　新值放得进旧位置时，堆文件可以在原处修改。
188. *支撑* **记录增长**　空间不足时可能要迁移记录，并维护引用或使用转发位置。

### 全内存存储 {#read-4-17}

[回看原文 · 全内存存储](https://ddia.vonng.com/ch4/#sec_storage_inmemory)
{.study-source}

189. *支撑* **磁盘价值**　断电后保留内容和较低的单位容量成本使磁盘仍有用。
190. *支撑* **容量变化**　内存价格下降后，许多应用的全部工作数据都能放进主存。
191. *核心* **先问能否丢失**　可重建缓存和承担权威数据的内存库必须分别评价。
192. *支撑* **硬件路线**　电池供电的内存可帮助部分系统承受电源中断。
193. *支撑* **日志路线**　将变更连续记到磁盘，重启时重新装入内存。
194. *支撑* **快照路线**　定期保存完整状态，减少从头恢复所需工作。
195. *支撑* **复制路线**　可以从其他机器上的副本取回状态。
196. *核心* **分类依据**　读取主要由内存完成的系统，即使为恢复而写磁盘也属于内存数据库。
197. *支撑* **运维收益**　有磁盘文件时，可以借工具备份、检查和离线分析。
198. *背景* **实现类型**　既有 VoltDB 等关系系统，也有 RAMCloud 这样的键值系统。
199. *支撑* **确认时点**　采用异步持久化时，故障可能影响尚未落盘的更新。
200. *支撑* **扩展结构**　内存中的优先队列与集合可以直接提供高层操作，省去复杂的磁盘布局。

### 分析型数据存储 {#read-4-18}

[回看原文 · 分析型数据存储](https://ddia.vonng.com/ch4/#sec_storage_analytics)
{.study-source}

201. *支撑* **分析入口**　SQL 能把筛选与分组要求表达为查询，图形工具可以替用户生成它。
202. *支撑* **交互探索**　分析师先查看汇总，再改变维度或深入某一小组。
203. *核心* **相同接口**　不同数据库都支持 SQL，内部可能专注于完全不同的访问方式。
204. *支撑* **产品分工**　有些数据库优先处理短事务，另一些优先处理长扫描和聚合。
205. *支撑* **混合产品**　支持两类查询的产品也可能分别采用适配不同工作的内部结构。

### 云数据仓库 {#read-4-19}

[回看原文 · 云数据仓库](https://ddia.vonng.com/ch4/#sec_cloud_data_warehouses)
{.study-source}

206. *背景* **部署方式**　传统数仓供应商也提供云服务，BigQuery 等系统则直接面向云端。
207. *支撑* **集成**　云服务通常能直接接收日志并连接云端处理管道。
208. *支撑* **弹性优势**　分析需求改变时，按需取得计算资源比预先配置固定机器更灵活。
209. *核心* **共享基础**　对象存储上的文件可以由多个系统读取，原来一体化的功能因而有机会分开。
210. *支撑* **查询引擎**　Trino、DataFusion 或 Presto 等把 SQL 转为优化后的执行计划。
211. *支撑* **执行任务**　计划可分给多台机器，由引擎自身或其他执行框架完成。
212. *支撑* **文件层**　Parquet、ORC、Lance 等规定怎样解释实际存储的字节。
213. *支撑* **表层**　只知道单个文件如何解码，仍不知道一次查询应当读取哪些文件。
214. *核心* **更新不可变文件**　新增或删除数据时，表格式可以描述新的文件集合与有效内容。
215. *支撑* **历史版本**　表格式记录足够的版本信息后，可对过去的表状态发起查询。
216. *支撑* **目录层**　目录负责登记表和处理创建、改名、移除等操作。
217. *支撑* **服务接口**　一些目录通过独立服务提供 REST 接口，供不同客户端访问。

### 列式存储 {#read-4-20}

[回看原文 · 列式存储](https://ddia.vonng.com/ch4/#sec_storage_column)
{.study-source}

218. *支撑* **规模差异**　事实表可能有数万亿行，而维度表可能只有数百万行，主要读取压力集中在事实表。
219. *支撑* **少列多行**　百余列的宽表中，一次分析常只关心四五列。
220. *核心* **[示例 4-1](https://ddia.vonng.com/ch4/#fig_storage_analytics_query) · 目标**　比较 2024 年不同星期几的水果和糖果销量。
221. *支撑* **时间条件**　通过日期键关联日期维度，以便确定年份和星期几。
222. *支撑* **商品条件**　通过商品键关联商品维度，识别目标类别。
223. *支撑* **数量指标**　从销售事实取数量并汇总，不能只数匹配行。
224. *核心* **实际用列**　事实表只需 `date_key`、`product_sk` 与 quantity 三列。
225. *支撑* **行式读取**　相关记录分散在整行布局中，读一个值时还可能带出很多不用的字段。
226. *支撑* **普通索引的边界**　日期和商品索引能找到行，却不能自动免除读取大量行的开销。
227. *支撑* **[图 4-7](https://ddia.vonng.com/ch4/#fig_column_store) · 改变布局**　把不同交易的同一字段连续放置，跳过与本次分析无关的列。
228. *核心* **还原记录**　每一列必须按照同一组行的顺序保存，第 23 项才能拼回第 23 行。
229. *支撑* **分块裁剪**　当块按时间划分时，可以先排除与查询日期不相交的块。
230. *支撑* **两个层次**　在剩下的块里再读相关列，同时减少行范围和字段范围。
231. *支撑* **可用场景**　云仓库、单机分析库、时间序列系统和内存分析格式都可采用列式布局。
232. *支撑* **嵌套数据**　Parquet 等也能将文档结构拆到列中，列式存储并不只支持平面关系表。

### 列压缩 {#read-4-21}

[回看原文 · 列压缩](https://ddia.vonng.com/ch4/#sec_storage_column_compression)
{.study-source}

233. *支撑* **重复特征**　同类数值相邻，便于根据一列自身的特点选择压缩办法。
234. *支撑* **基数对照**　数十亿条销售记录可能只涉及十万种商品，重复是可利用的信息。
235. *核心* **[图 4-8](https://ddia.vonng.com/ch4/#fig_bitmap_index) · 一值一图**　某列有 n 个不同取值，可以创建 n 份对应位图。
236. *支撑* **位置含义**　第 k 条记录取某值时，该值对应位图的第 k 位为 1。
237. *支撑* **稀疏来源**　一行只属于一种商品，其余商品的位图在这一位大多为零。
238. *支撑* **连续段**　压缩时可以记连续多少个零、多少个一，不必逐位重复保存。
239. *支撑* **自适应表示**　在不同密度的局部区域，紧凑的表示方法也可能不同。
240. *核心* **多个备选**　商品为 31、68、69 中任意一种，把三张位图逐位做或。
241. *核心* **同时满足**　商品为 30 且商店为 3，把商品位图和门店位图逐位做与。
242. *支撑* **对齐前提**　两个输入的同一位必须表示同一笔交易。
243. *支撑* **跨场景**　把关注关系也映射到共同的用户位置，就能用交集找出同时满足两种关系的人。
244. *背景* **名称相近**　Bigtable 等宽列系统把同一行的相关数据放在一起，其组织目标不同于分析型列存。

### 列存储中的排序顺序 {#read-4-22}

[回看原文 · 列存储中的排序顺序](https://ddia.vonng.com/ch4/#sort-order-in-column-storage)
{.study-source}

245. *支撑* **插入顺序**　各列都向末尾追加最简单，但未必方便常见范围查询。
246. *核心* **整行排序**　一旦决定按某列重排，每一列都必须执行同样的行置换。
247. *支撑* **优先日期**　若最常见条件是日期范围，先按日期排可让相关数据相邻。
248. *支撑* **再排商品**　同一天内再按商品排，可聚集相同商品的销售记录。
249. *支撑* **压缩受益**　第一排序列如果只有少量取值，会出现大量连续重复值。
250. *支撑* **效益递减**　越靠后的排序字段越受前面字段限制，能连在一起的相同值越少。
251. *支撑* **取舍**　排序次序应结合查询条件和压缩收益选择。

### 写入列式存储 {#read-4-23}

[回看原文 · 写入列式存储](https://ddia.vonng.com/ch4/#writing-to-column-oriented-storage)
{.study-source}

252. *核心* **写入难处**　在有序压缩列的中间放进一行，可能迫使许多列从该位置开始重写。
253. *支撑* **批处理机会**　数仓常由 ETL 一批批装载，可以让许多行分摊一次重组。
254. *支撑* **借鉴日志结构**　近期变化可先集中放入可写结构，积累后再合并为列文件。
255. *支撑* **读取新数据**　查询如果只扫描旧列文件，就可能漏掉仍在内存的变化。
256. *支撑* **统一结果**　查询引擎负责合并两个来源，使用户仍然像查询一张表那样使用系统。

### 查询执行：编译与向量化 {#read-4-24}

[回看原文 · 查询执行：编译与向量化](https://ddia.vonng.com/ch4/#sec_storage_vectorized)
{.study-source}

257. *核心* **瓶颈转移**　扫描上百万行时，即使读取量下降，每行都要执行的判断仍可能耗尽 CPU。
258. *支撑* **拆解查询**　SQL 会被分成若干算子，各算子接收输入并产生下游要用的结果。
259. *支撑* **列内运算**　一个算子可以判断哪些行的商品属于某个给定集合。
260. *支撑* **逐行成本**　如果每处理一个值就需要反复调函数和分派算子，额外指令会被放大。
261. *核心* **编译路线**　针对这条查询生成代码，把列读取、条件判断和计算放入紧凑循环。
262. *核心* **向量化路线**　复用预先实现的算子，但一次交给它许多值。
263. *支撑* **第一个输入**　商品列与香蕉的 ID 比较，得到标记香蕉交易的位图。
264. *支撑* **第二个输入**　门店列与目标门店 ID 比较，得到该门店的位图。
265. *支撑* **[图 4-9](https://ddia.vonng.com/ch4/#fig_bitmap_and) · 合并**　对两个结果逐位做与，留下目标店里购买香蕉的行。
266. *支撑* **连续访问**　依次处理相邻内存能减少等待缓存未命中的时间。
267. *支撑* **紧凑循环**　少做函数跳转与难预测的分支，能让指令流水线保持忙碌。
268. *支撑* **多数据并行**　SIMD 可用同一条指令处理多个位置的运算。
269. *支撑* **任务并行**　不同线程还能分别承担计算，利用多个执行核心。
270. *支撑* **直接计算**　如果算子能接受压缩表示，就能省去展开数据所需的额外分配和复制。

### 物化视图与多维数据集 {#read-4-25}

[回看原文 · 物化视图与多维数据集](https://ddia.vonng.com/ch4/#sec_storage_materialized_views)
{.study-source}

271. *核心* **复用重复计算**　高频查询若反复对相同明细求和，可以预先保存结果。
272. *支撑* **维护要求**　基础数据变化后，已存下的汇总也要更新。
273. *支撑* **更新责任**　一些数据库负责自动维护，也有专门处理持续视图更新的系统。
274. *支撑* **[图 4-10](https://ddia.vonng.com/ch4/#fig_data_cube) · 两个轴**　把日期和产品当作坐标，每个格子对应一个确定的日期与商品。
275. *支撑* **单元格**　把满足这对条件的交易金额相加得到该格数值。
276. *支撑* **合并日期**　沿日期维度汇总可以得到每个产品的总销售额。
277. *支撑* **合并产品**　反向汇总则得到逐日销售总额。
278. *支撑* **增加维度**　还可把门店、促销与客户加入坐标组合，原理与二维情形一致。
279. *核心* **命中已有汇总**　若所需结果已在立方体中，就无需重新扫描数百万条明细。
280. *支撑* **丢失角度**　如果没保留价格维度，仅凭汇总数无法拆出某个单价范围的贡献。
281. *支撑* **保留明细**　预先计算适合常见问题，意料之外的分析仍可能需要原始事实。

### 多维索引与全文索引 {#read-4-26}

[回看原文 · 多维索引与全文索引](https://ddia.vonng.com/ch4/#sec_storage_multidimensional)
{.study-source}

282. *支撑* **单属性范围**　按用户名排序，可以快速定位以指定字母开头的一段名字。
283. *核心* **电话簿顺序**　先姓后名的索引把同姓的人放在一起，同姓内部再按名字排列。
284. *支撑* **已知全名**　同时给出姓和名，能进一步缩小同姓区间。
285. *支撑* **只给名字**　同名的人散落在许多姓氏之下，无法直接圈定一个紧凑范围。
286. *核心* **地图需求**　当前屏幕中的餐厅必须同时满足经度和纬度的上下界。
287. *支撑* **纬度优先**　先按纬度定位，可能仍要检查这一纬度带内其他经度的大量地点。
288. *支撑* **交换次序**　先按经度也只是换了需要继续过滤的方向。
289. *支撑* **编码路线**　空间填充曲线可把位置编码后交给一维索引。
290. *支撑* **空间树路线**　R 树、Bkd 树等让相邻地点尽量出现在同一子树，以便跳过大片区域。
291. *支撑* **规则网格**　三角形、方形或六边形网格也能把地理位置归入有限区域。
292. *支撑* **颜色选择**　产品的红、绿、蓝三个分量共同限定一个颜色范围。
293. *支撑* **气象记录**　搜索 2013 年内 25 至 30 ℃ 的记录时，二维索引可以同时利用日期和温度。

### 全文检索 {#read-4-27}

[回看原文 · 全文检索](https://ddia.vonng.com/ch4/#sec_storage_full_text)
{.study-source}

294. *支撑* **按词查找**　只知道文档正文中的几个词时，按文档编号排序无法直接给出答案。
295. *支撑* **多维理解**　每个可能出现的词都可以看成一个条件维度。
296. *核心* **反转方向**　建索引时从文档收集词，查询时用词寻找文档编号。
297. *支撑* **单词候选**　每个词项对应一份包含该词的文档列表。
298. *核心* **共同出现**　若要求两个词都在文档里，对相应编号集合求交集。
299. *支撑* **位图联系**　文档位置统一编号后，交集思路与数仓里的按位与类似。
300. *支撑* **有序文件**　Lucene 能把词项到倒排列表的映射存入类似 SSTable 的文件。
301. *支撑* **后台合并**　Lucene 也会在后台归并有序文件，复用了日志结构的思路。
302. *支撑* **数据库中的倒排**　PostgreSQL 的 GIN 索引也能服务全文检索和 JSON 内部字段查询。
303. *支撑* **片段搜索**　hello 的长度三片段依次是 hel、ell 和 llo。
304. *支撑* **子串用途**　对这些片段建索引，可以缩小子串和某些正则查询的候选范围。
305. *支撑* **空间成本**　一个长字符串会贡献许多重叠片段，索引可能相当大。
306. *支撑* **拼写容错**　增加、删除或替换一个字母都可构成一次编辑。
307. *支撑* **自动机路线**　Lucene 利用类似字典树的词项结构和距离约束寻找可能拼错的词。

### 向量嵌入 {#read-4-28}

[回看原文 · 向量嵌入](https://ddia.vonng.com/ch4/#id92)
{.study-source}

308. *支撑* **求助场景**　输入“如何关闭账户”时，帮助中心里相关页面可能用的是“取消订阅”。
309. *核心* **表示步骤**　将每篇文档映射为一组浮点数，保存它在向量空间里的位置。
310. *支撑* **相似假设**　好的表示会让含义相近的文档倾向于靠近。
311. *支撑* **示意维度**　农业和蔬菜例子用三个数帮助想象位置，实际模型可能使用上千维。
312. *支撑* **单维解释**　通常关注整个向量之间的关系，无须给每一个分量单独命名。
313. *支撑* **计算远近**　可以依据方向的相似度，也可以依据点间的直线距离。
314. *支撑* **输入类型**　Word2Vec、BERT 等处理文本，后来也出现了用于图片、音频和视频的嵌入模型。
315. *支撑* **跨媒体**　同一个多模态模型可以为文字和图片分别生成表示。
316. *支撑* **查询语境**　生成检索向量时，模型还可以接收地点等上下文信息。
317. *支撑* **查询过程**　把查询变成可比较的向量，再找索引中与它接近的记录。
318. *支撑* **高维挑战**　适合经纬度的空间索引在高维下难以有效缩小范围。
319. *核心* **逐个比较**　平面索引遍历全部向量，在给定度量下可得到精确近邻。
320. *支撑* **聚类准备**　IVF 预先按向量接近程度组织分区并保存代表位置。
321. *支撑* **选择分区**　查询优先探测接近查询点的若干分区，只在其中做详细比较。
322. *核心* **边界遗漏**　非常接近的两个点也可能分在边界两侧，跳过另一区会漏掉它。
323. *支撑* **探测代价**　增加探测分区通常能提高找到正确候选的机会，也会增加比较量。
324. *支撑* **[图 4-11](https://ddia.vonng.com/ch4/#fig_vector_hnsw) · 图的含义**　HNSW 每个节点是向量，相连表示两者接近。
325. *支撑* **高层起步**　最上层节点少，先在稀疏图中快速接近目标区域。
326. *支撑* **逐层下降**　把这一层找到的节点带到下一层，沿更密集的边继续接近。
327. *核心* **近似边界**　走到底层也不保证检查过真正最近的每一个点。
328. *背景* **实现选择**　Faiss 与 pgvector 都提供 IVF 和 HNSW 相关实现。

### 总结 {#read-4-29}

[回看原文 · 总结](https://ddia.vonng.com/ch4/#summary)
{.study-source}

329. *核心* **先分负载**　短小的读写主要关心怎样快速定位记录，分析聚合更关心扫描多少字节。
330. *支撑* **写入路线**　一类设计在原来位置修改页，另一类设计生成新段并持续合并。
331. *支撑* **读取路线**　组织有序键能缩小查找范围，读取多个版本时还要明确哪个生效。
332. *支撑* **分析路线**　列裁剪和压缩降低数据搬运，查询编译和向量化降低计算成本。
333. *支撑* **专用路径**　空间位置、关键词和语义相似性各自要求不同的候选查找办法。
334. *支撑* **衔接下一章**　选定布局之后，还要考虑记录采用什么编码以及格式改变时旧数据怎么办。

## 四、逻辑关系 {#relations}

**键值存储与日志**

- 业务查询的形状 `--递进-->` 需要访问的数据范围 `--递进-->` 物理布局和索引
- 同一键重复追加 `--因果-->` 文件保留多个版本 `--因果-->` 读时必须识别最新值
- 少读无关记录 `--对比-->` 写入时维护更多索引
- 新值追加 `--因果-->` 偏移量更新 `--因果-->` 旧值在磁盘上仍占空间

**有序段、压实与过滤器**

- 段内按键排序 `--因果-->` 块首键能界定范围 `--因果-->` 只存部分索引项
- 乱序写入 `--递进-->` 内存有序化 `--递进-->` 刷出新段 `--递进-->` 后台归并
- 删除只移走新段记录 `--因果-->` 旧段还保留原值 `--因果-->` 查找可能让旧值重现
- 必要位置出现零 `--因果-->` 确定不在这个段 `--因果-->` 省去一次文件访问
- 所有目标位都是一 `--因果-->` 保留为候选 `--因果-->` 读取真实记录核对
- 写入吞吐优先的大小分层 `--对比-->` 缩小候选文件集合的分级压实

**树页、崩溃恢复与查询**

- 定位叶页 `--递进-->` 空间不足时分裂 `--递进-->` 在父页更新范围和引用
- 页分裂涉及多处修改 `--因果-->` 中断可能破坏可达性 `--因果-->` 需要恢复机制
- 分界键变短 `--因果-->` 单页容纳更多引用 `--因果-->` 树可能更矮
- 压实占用带宽 `--因果-->` 内存表来不及落盘 `--因果-->` 前台可能停顿

**磁盘、写放大与空间**

- 有效页与无效页混放 `--因果-->` 擦除前搬迁有效内容 `--因果-->` 增加带宽占用和磨损
- 实际写入字节增加 `--因果-->` 同样带宽能容纳的业务写入减少
- 查询看不见旧值 `--对比-->` 存储介质上的旧副本已清除
- 文件不可变 `--因果-->` 快照可以共享文件 `--因果-->` 回收前要检查引用

**索引中的值与内存存储**

- 一个索引值命中多行 `--因果-->` 保存行号列表或追加行标识
- 匹配索引键 `--递进-->` 检查所需列是否齐全 `--递进-->` 必要时按引用取整行
- 服务时从内存取值 `--并列-->` 重启时从日志、快照或副本恢复

**数据仓库与列式布局**

- 少量记录的频繁读写 `--对比-->` 跨大量记录的分析汇总
- 目录查表 `--递进-->` 表格式识别文件 `--递进-->` 存储格式解码列 `--递进-->` 执行计划计算结果
- 按日期排除无关块 `--递进-->` 只加载相关列 `--递进-->` 按相同行号组合结果

**位图、压缩与查询执行**

- 许多连续相同位 `--因果-->` 可只保存值与长度 `--因果-->` 位图占用降低
- 任一商品都可用按位或 `--对比-->` 商品与门店同时符合用按位与
- 日期优先排序 `--因果-->` 同日交易聚集 `--因果-->` 日期区间扫描与游程压缩受益
- 插入牵涉多列重排 `--因果-->` 先收集近期变更 `--因果-->` 批量重写分摊成本
- 减少需要读的列 `--并列-->` 减少处理每个值的指令
- 专门生成查询代码 `--对比-->` 复用面向批次的算子
- 事先选定汇总维度 `--因果-->` 常用结果读得更快 `--因果-->` 临时改变口径时可能缺少明细

**多维、文本和向量索引**

- 按姓再按名的一维次序 `--对比-->` 同时按经纬度限定矩形范围
- 词项对应文档集合 `--递进-->` 按查询要求求交集 `--递进-->` 得到同时含多个词的文档
- 文档和查询转为向量 `--递进-->` 按选定度量寻找近邻 `--递进-->` 返回对应文档
- 探测更多分区 `--因果-->` 检查更多候选 `--因果-->` 通常更准也更慢
- 按分区缩小候选 `--对比-->` 沿近邻图逐层接近
- 逻辑记录 `--递进-->` 磁盘布局与检索 `--递进-->` 字节编码与演化

## 五、易混淆点 {#mixups}

**键值存储与日志**

1. **SQL 语句一样就会走同一条读路径吗？**　同样的语义可以由按行或按列存储的系统执行，读取量和计算方式会不同。 [回看](#read-4-0)
2. **找到第一条匹配就返回可以吗？**　文件里旧值排在前面，提前返回可能把已经覆盖的值交给调用者。 [回看](#read-4-1)
3. **既然可以重建索引，为什么还要保留它？**　每次请求重新扫描的代价太高，索引让许多次读取共享一次组织数据的工作。 [回看](#read-4-1)
4. **内存索引要装下全部记录吗？**　图中需要保留每个键和位置，较长的实际值仍在磁盘。 [回看](#read-4-2)

**有序段、压实与过滤器**

5. **稀疏索引里没有目标，文件里就没有吗？**　多数键本来就不在索引里，还要读目标可能落入的块。 [回看](#read-4-3)
6. **恢复日志和 SSTable 是同一个文件吗？**　前者便于按到达顺序补回更新，后者便于按键查找，两者排序目标不同。 [回看](#read-4-4)
7. **合并大文件必须先把所有键装进内存吗？**　输入已经有序，只需比较各段当前候选并逐步推进。 [回看](#read-4-4)
8. **既然已删除，墓碑能立刻清掉吗？**　只要还有旧段可能返回旧值，删除标记就有作用。 [回看](#read-4-4)
9. **误判率 1% 会让 1% 的请求拿到错值吗？**　这里算的是不存在的键可能通过初筛的概率，返回值还要经实际比对。 [回看](#read-4-5)
10. **一个段里没有就能结束查询吗？**　过滤器只代表它所属的文件，别的段仍可能含有目标。 [回看](#read-4-5)
11. **嵌入式就代表数据全在内存吗？**　嵌入说的是怎样调用引擎，本地库完全可以把数据持久化到文件中。 [回看](#read-4-6)

**树页、崩溃恢复与查询**

12. **B 树是不是二叉树？**　它一个内部页可以有很多子页，图 4-5 已经画出了六个分支。 [回看](#read-4-7)
13. **查一次键需要读遍这一层的页吗？**　分界键指明下一步该访问哪个子页，普通单键查找沿一条路径下降。 [回看](#read-4-7)
14. **写了 WAL 就不需要真正的数据页了吗？**　日志负责恢复近期修改，常规查找仍依赖有序页及其引用。 [回看](#read-4-8)
15. **孤儿页和页撕裂有什么区别？**　前者缺少从树上找到页面的路径，后者的问题在该页内容本身。 [回看](#read-4-8)
16. **所有 B 树都原地改页吗？**　写时复制是另一种方案，组织键的逻辑仍然可以沿用 B 树。 [回看](#read-4-9)
17. **B 树与 LSM 树是非此即彼的产品分类吗？**　它们代表组织和更新数据的方法，一种实现可以同时借鉴两者。 [回看](#read-4-10)
18. **点查很快，区间扫描也一定快吗？**　点查可用一个完整键排除许多文件，范围扫描还要合并各段中符合条件的记录。 [回看](#read-4-11)

**磁盘、写放大与空间**

19. **SSD 没有磁头，随机写就没有额外代价了吗？**　仍要看页写入与整块擦除之间的粒度差及垃圾回收工作量。 [回看](#read-4-12)
20. **一次 UPDATE 是一次磁盘写吗？**　日志、数据页、索引和后续重组都可能产生写入，SQL 条数不能代替设备写入量。 [回看](#read-4-13)
21. **只跑空库压测为什么会过于乐观？**　刚开始没有大量旧段要整理，设备还没承担正常运行时的全部工作。 [回看](#read-4-13)
22. **文件没缩小就说明删除失败吗？**　原有空间可能已可复用，数据库文件的长度和查询可见内容是两种指标。 [回看](#read-4-14)

**索引中的值与内存存储**

23. **二级是树的第二层吗？**　它表示另一种查找入口，自己的内部仍可能有很多层。 [回看](#read-4-15)
24. **一个索引能覆盖所有查询吗？**　要把查询需要的条件列与返回列一起看，多取一个未包含字段就可能需要回表。 [回看](#read-4-16)
25. **这里的堆文件是算法题里的最小堆吗？**　这里指行没有特定键顺序的存放区域，和维护最小元素的优先队列用途不同。 [回看](#read-4-16)
26. **只要叫内存数据库就一定会丢数据吗？**　要检查它在什么条件下确认写入、保存了哪些恢复信息以及能承受哪种故障。 [回看](#read-4-17)

**数据仓库与列式布局**

27. **把分析 SQL 放在事务库里就拥有数据仓库了吗？**　能执行语句只说明接口能表达，数据组织方式和处理开销仍然需要判断。 [回看](#read-4-18)
28. **已经有 Parquet 为什么还要 Iceberg？**　能读一个文件不等于知道哪些文件共同构成当前版本的表。 [回看](#read-4-19)
29. **数据目录保存整张事实表吗？**　它管理有哪些表及怎样找到它们，实际列值可以留在共享存储中。 [回看](#read-4-19)
30. **按列存以后，怎样知道销量属于哪一天？**　在同一个行组中，各列的同一位置对应同一条事实。 [回看](#read-4-20)
31. **列式存储的表只能用在大集群吗？**　DuckDB 就展示了单进程内也能从列式分析中获益。 [回看](#read-4-20)

**位图、压缩与查询执行**

32. **布隆过滤器和位图索引都有位，怎么区分？**　前者的位由多个键共享，只作初筛。这里的位对应确定行号，可以精确表示命中行。 [回看](#read-4-21)
33. **列族数据库就是列式数据库吗？**　列族组织同一行的相关字段，分析型列存把许多行的同一字段集中起来。 [回看](#read-4-21)
34. **每列各自排序能把压缩率提到最高吗？**　独立排序会破坏行对应关系，恢复的交易可能把甲商品配上乙商品的销量。 [回看](#read-4-22)
35. **列存只能读不能改吗？**　可以改，关键是怎样避免每插一行就重写许多已经压缩好的列。 [回看](#read-4-23)
36. **向量化查询需要嵌入模型吗？**　这里的向量是同一批等待计算的数值，语义检索的向量才是模型产生的特征表示。 [回看](#read-4-24)
37. **列文件已经在内存里，查询就不会慢吗？**　每行比较、解码和聚合仍要消耗处理器时间。 [回看](#read-4-24)
38. **销售额既然已经求和，还能反推出每件商品的售价吗？**　多种不同的明细都可能得到同一个总数，合计值没有保存这种分解。 [回看](#read-4-25)

**多维、文本和向量索引**

39. **把经纬度都放入联合索引，为什么仍可能多扫许多行？**　先后排序会优先形成一条坐标带，目标矩形在这条带中可能分散成许多段。 [回看](#read-4-26)
40. **倒排索引的倒体现在哪里？**　存文档时知道一篇文章有哪些词，查词时需要反过来知道这个词出现在哪些文章里。 [回看](#read-4-27)
41. **能纠正拼写就能识别同义词吗？**　编辑距离衡量文字改动，意思接近的两句话可能没有相近拼写。 [回看](#read-4-27)
42. **平面索引找到了精确最近邻，就能证明答案正确吗？**　它只保证在指定向量和度量下最近，能否反映用户意图还依赖表示本身。 [回看](#read-4-28)
43. **倒排文件 IVF 和文本倒排列表有什么不同？**　前者按向量所在的分区找候选，后者从具体词项找到文档集合。 [回看](#read-4-28)
44. **HNSW 的层是按文件新旧划分的吗？**　每层表示不同密度的近邻图，与 LSM 的文件压实层级用途不同。 [回看](#read-4-28)
45. **有没有一种索引同时适合所有问题？**　先看查询提供的是精确键、范围、词还是相似度，再检查为此多付的写入和空间成本。 [回看](#read-4-29)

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
