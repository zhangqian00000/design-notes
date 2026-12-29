# 第 8 章 · 事务

> 两名医生都确认还有同事值班，为什么最后一个人也没留下？
---

[中文原文](https://ddia.vonng.com/ch8/) [章节主旨](#main-idea) [易混点](#mixups) [项目练习](#practice)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 63 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch8/#sec_transactions_overview">事务到底是什么？</a></strong></p>
<p><a href="https://ddia.vonng.com/ch8/#sec_transactions_acid">ACID 的含义</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_acid_atomicity">原子性</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_acid_consistency">一致性</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_acid_isolation">隔离性</a>　·　<a href="https://ddia.vonng.com/ch8/#durability">持久性</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_multi_object">单对象与多对象操作</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_single_object">单对象写入</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_need">多对象事务的需求</a>　·　<a href="https://ddia.vonng.com/ch8/#handling-errors-and-aborts">处理错误和中止</a></p>
<p><strong><a href="https://ddia.vonng.com/ch8/#sec_transactions_isolation_levels">弱隔离级别</a></strong></p>
<p><a href="https://ddia.vonng.com/ch8/#sec_transactions_read_committed">读已提交</a>　·　<a href="https://ddia.vonng.com/ch8/#no-dirty-reads">没有脏读</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_dirty_write">没有脏写</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_read_committed_impl">实现读已提交</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_snapshot_isolation">快照隔离与可重复读</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_snapshot_impl">多版本并发控制（MVCC）</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_mvcc_visibility">观察一致快照的可见性规则</a>　·　<a href="https://ddia.vonng.com/ch8/#indexes-and-snapshot-isolation">索引与快照隔离</a>　·　<a href="https://ddia.vonng.com/ch8/#snapshot-isolation-repeatable-read-and-naming-confusion">快照隔离、可重复读和命名混淆</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_lost_update">防止丢失更新</a>　·　<a href="https://ddia.vonng.com/ch8/#atomic-write-operations">原子写操作</a>　·　<a href="https://ddia.vonng.com/ch8/#explicit-locking">显式锁定</a>　·　<a href="https://ddia.vonng.com/ch8/#automatically-detecting-lost-updates">自动检测丢失更新</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_compare_and_set">条件写入（比较并设置）</a>　·　<a href="https://ddia.vonng.com/ch8/#conflict-resolution-and-replication">冲突解决与复制</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_write_skew">写偏差与幻读</a>　·　<a href="https://ddia.vonng.com/ch8/#characterizing-write-skew">写偏差的特征</a>　·　<a href="https://ddia.vonng.com/ch8/#more-examples-of-write-skew">写偏差的更多例子</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_phantom">导致写偏差的幻读</a>　·　<a href="https://ddia.vonng.com/ch8/#materializing-conflicts">物化冲突</a></p>
<p><strong><a href="https://ddia.vonng.com/ch8/#sec_transactions_serializability">可串行化</a></strong></p>
<p><a href="https://ddia.vonng.com/ch8/#sec_transactions_serial">实际串行执行</a>　·　<a href="https://ddia.vonng.com/ch8/#encapsulating-transactions-in-stored-procedures">将事务封装在存储过程中</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_stored_proc_tradeoffs">存储过程的利弊</a>　·　<a href="https://ddia.vonng.com/ch8/#sharding">分片</a>　·　<a href="https://ddia.vonng.com/ch8/#summary-of-serial-execution">串行执行总结</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_2pl">两阶段锁定（2PL）</a>　·　<a href="https://ddia.vonng.com/ch8/#implementation-of-two-phase-locking">两阶段锁定的实现</a>　·　<a href="https://ddia.vonng.com/ch8/#performance-of-two-phase-locking">两阶段锁定的性能</a>　·　<a href="https://ddia.vonng.com/ch8/#predicate-locks">谓词锁</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_2pl_range">索引范围锁</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_ssi">可串行化快照隔离（SSI）</a>　·　<a href="https://ddia.vonng.com/ch8/#pessimistic-versus-optimistic-concurrency-control">悲观并发控制与乐观并发控制</a>　·　<a href="https://ddia.vonng.com/ch8/#decisions-based-on-an-outdated-premise">基于过时前提的决策</a>　·　<a href="https://ddia.vonng.com/ch8/#detecting-stale-mvcc-reads">检测陈旧的 MVCC 读取</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_detecting_writes_affect_reads">检测影响先前读取的写入</a>　·　<a href="https://ddia.vonng.com/ch8/#performance-of-serializable-snapshot-isolation">可串行化快照隔离的性能</a></p>
<p><strong><a href="https://ddia.vonng.com/ch8/#sec_transactions_distributed">分布式事务</a></strong></p>
<p><a href="https://ddia.vonng.com/ch8/#sec_transactions_2pc">两阶段提交（2PC）</a>　·　<a href="https://ddia.vonng.com/ch8/#a-system-of-promises">系统承诺</a>　·　<a href="https://ddia.vonng.com/ch8/#coordinator-failure">协调者失效</a>　·　<a href="https://ddia.vonng.com/ch8/#three-phase-commit">三阶段提交</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_xa">跨不同系统的分布式事务</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_exactly_once">恰好一次消息处理</a>　·　<a href="https://ddia.vonng.com/ch8/#xa-transactions">XA 事务</a>　·　<a href="https://ddia.vonng.com/ch8/#holding-locks-while-in-doubt">存疑时持有锁</a>　·　<a href="https://ddia.vonng.com/ch8/#recovering-from-coordinator-failure">从协调者失效中恢复</a>　·　<a href="https://ddia.vonng.com/ch8/#problems-with-xa-transactions">XA 事务的问题</a>　·　<a href="https://ddia.vonng.com/ch8/#sec_transactions_internal">数据库内部的分布式事务</a>　·　<a href="https://ddia.vonng.com/ch8/#exactly-once-message-processing-revisited">再谈恰好一次消息处理</a></p>
<p><strong><a href="https://ddia.vonng.com/ch8/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch8/#references">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 17 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch8/#fig_transactions_increment">图 8-1</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_read_uncommitted">图 8-2</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_atomicity">图 8-3</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_read_committed">图 8-4</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_dirty_writes">图 8-5</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_item_many_preceders">图 8-6</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_mvcc">图 8-7</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_write_skew">图 8-8</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_stored_proc">图 8-9</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_detect_mvcc">图 8-10</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_detect_index_range">图 8-11</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_non_atomic">图 8-12</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_two_phase_commit">图 8-13</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_2pc_crash">图 8-14</a></p>
<p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch8/#ch_transactions_isolation_levels">表 8-1</a></p>
<p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch8/#fig_transactions_select_for_update">示例 8-1</a>　<a href="https://ddia.vonng.com/ch8/#fig_transactions_meeting_rooms">示例 8-2</a></p>
</div>
</details>


**阅读说明**　每组知识点上方可回到对应原文，正文中的图号和示例号可直接打开原图或代码。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 187 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>事务边界与 ACID · 27 组</summary>
  <div><ul>
<li><strong>詹姆斯·科贝特</strong>　章首引用他与合作者在 Spanner 论文中对应用复杂度的讨论。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>事务</strong>　把若干读写当成一次逻辑工作来处理的机制。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>提交</strong>　接受本次事务的修改，使其正式生效。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>中止</strong>　放弃本次事务，取消其写入。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>回滚</strong>　撤回已经执行但未正式提交的修改。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>并发控制</strong>　安排同时进行的操作，限制它们相互干扰。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>竞态条件</strong>　操作时序稍有变化就可能引起错误的情形。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>Horizon事件</strong>　第 2 章介绍的英国邮局系统事故，本章借它强调数据正确性。 <a href="/design-notes/ddia/transactions/#read-8-0">详解</a></li>
<li><strong>System·R</strong>　IBM 在上世纪七十年代开发的早期关系数据库系统。 <a href="/design-notes/ddia/transactions/#read-8-1">详解</a></li>
<li><strong>NoSQL</strong>　一批探索不同数据模型和扩展方式的数据库。 <a href="/design-notes/ddia/transactions/#read-8-1">详解</a></li>
<li><strong>NewSQL</strong>　结合分布式扩展与事务保证的一类系统。 <a href="/design-notes/ddia/transactions/#read-8-1">详解</a></li>
<li><strong>ACID</strong>　原子性、一致性、隔离性和持久性四个维度的合称。 <a href="/design-notes/ddia/transactions/#read-8-2">详解</a></li>
<li><strong>Härder与Reuter</strong>　1983 年提出 ACID 这一术语的两位研究者。 <a href="/design-notes/ddia/transactions/#read-8-2">详解</a></li>
<li><strong>BASE</strong>　基本可用、软状态和最终一致性的合称。 <a href="/design-notes/ddia/transactions/#read-8-2">详解</a></li>
<li><strong>软状态</strong>　即使没有新输入，数据状态也可能随后台传播而改变。 <a href="/design-notes/ddia/transactions/#read-8-2">详解</a></li>
<li><strong>原子性</strong>　一组修改要么共同生效，要么一起撤回。 <a href="/design-notes/ddia/transactions/#read-8-3">详解</a></li>
<li><strong>可中止性</strong>　出错后能够扔掉这次工作已经产生的部分结果。 <a href="/design-notes/ddia/transactions/#read-8-3">详解</a></li>
<li><strong>不变式</strong>　业务状态每次正式生效后都应该满足的规则。 <a href="/design-notes/ddia/transactions/#read-8-4">详解</a></li>
<li><strong>约束</strong>　交给数据库自动检查的规则。 <a href="/design-notes/ddia/transactions/#read-8-4">详解</a></li>
<li><strong>ACID一致性</strong>　正确事务把满足业务规则的状态变到另一个合规状态。 <a href="/design-notes/ddia/transactions/#read-8-4">详解</a></li>
<li><strong>隔离性</strong>　规定并发事务之间能看到或干扰彼此到什么程度。 <a href="/design-notes/ddia/transactions/#read-8-5">详解</a></li>
<li><strong>串行执行</strong>　一个事务做完后下一个才开始。 <a href="/design-notes/ddia/transactions/#read-8-5">详解</a></li>
<li><strong>可串行化</strong>　并发运行得到的结果能够由某个逐笔执行的顺序解释。 <a href="/design-notes/ddia/transactions/#read-8-5">详解</a></li>
<li><strong>持久性</strong>　向用户确认提交后，在承诺覆盖的故障中仍保有结果。 <a href="/design-notes/ddia/transactions/#read-8-6">详解</a></li>
<li><strong>非易失性存储</strong>　断电后仍能保留内容的存储。 <a href="/design-notes/ddia/transactions/#read-8-6">详解</a></li>
<li><strong>fsync</strong>　请求操作系统把文件修改同步到持久存储。 <a href="/design-notes/ddia/transactions/#read-8-6">详解</a></li>
<li><strong>预写日志</strong>　数据页未全部落盘时可用于恢复已提交修改的记录。 <a href="/design-notes/ddia/transactions/#read-8-6">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>单对象、跨对象与中止 · 18 组</summary>
  <div><ul>
<li><strong>单对象操作</strong>　只处理一条记录、一个键或一份文档。 <a href="/design-notes/ddia/transactions/#read-8-7">详解</a></li>
<li><strong>多对象事务</strong>　把多个对象的变化纳入同一个提交决定。 <a href="/design-notes/ddia/transactions/#read-8-7">详解</a></li>
<li><strong>未读计数</strong>　为免每次重数邮件而单独保存的汇总数。 <a href="/design-notes/ddia/transactions/#read-8-7">详解</a></li>
<li><strong>事务边界</strong>　表示哪些请求属于同一次提交的标记。 <a href="/design-notes/ddia/transactions/#read-8-7">详解</a></li>
<li><strong>批量写接口</strong>　一次请求传多项修改，具体承诺要看接口定义。 <a href="/design-notes/ddia/transactions/#read-8-7">详解</a></li>
<li><strong>原子递增</strong>　直接请求数据库在当前值基础上增加指定数量。 <a href="/design-notes/ddia/transactions/#read-8-8">详解</a></li>
<li><strong>条件写入</strong>　只有当前状态满足给定条件才允许修改。 <a href="/design-notes/ddia/transactions/#read-8-8">详解</a></li>
<li><strong>比较并设置</strong>　检查值仍符合预期，再把它更新为新值，简称 CAS。 <a href="/design-notes/ddia/transactions/#read-8-8">详解</a></li>
<li><strong>外键</strong>　用一个表里的字段引用另一表的记录。 <a href="/design-notes/ddia/transactions/#read-8-9">详解</a></li>
<li><strong>反规范化</strong>　把同一事实保存在多处来换取读取便利。 <a href="/design-notes/ddia/transactions/#read-8-9">详解</a></li>
<li><strong>索引维护</strong>　主记录变化时同步调整查找入口。 <a href="/design-notes/ddia/transactions/#read-8-9">详解</a></li>
<li><strong>瞬态错误</strong>　当下失败，重新执行有可能成功的情况。 <a href="/design-notes/ddia/transactions/#read-8-10">详解</a></li>
<li><strong>永久错误</strong>　若不改变输入或程序就会继续失败的情况。 <a href="/design-notes/ddia/transactions/#read-8-10">详解</a></li>
<li><strong>重试</strong>　再执行一次完整的工作。 <a href="/design-notes/ddia/transactions/#read-8-10">详解</a></li>
<li><strong>指数退避</strong>　多次失败后逐步拉长下一次尝试前的等待。 <a href="/design-notes/ddia/transactions/#read-8-10">详解</a></li>
<li><strong>幂等</strong>　多次执行同一请求与成功执行一次有相同的业务效果。 <a href="/design-notes/ddia/transactions/#read-8-10">详解</a></li>
<li><strong>副作用</strong>　除事务内写入以外还引起的变化，如发邮件。 <a href="/design-notes/ddia/transactions/#read-8-10">详解</a></li>
<li><strong>ORM</strong>　在应用对象和数据库记录之间转换的工具。 <a href="/design-notes/ddia/transactions/#read-8-10">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>读已提交与快照 · 17 组</summary>
  <div><ul>
<li><strong>弱隔离</strong>　只排除部分并发异常的事务保证。 <a href="/design-notes/ddia/transactions/#read-8-11">详解</a></li>
<li><strong>隔离级别</strong>　数据库对并发可见行为的一组约定。 <a href="/design-notes/ddia/transactions/#read-8-11">详解</a></li>
<li><strong>读已提交</strong>　不读取别人的未提交值，也不直接覆盖别人的未提交写入。 <a href="/design-notes/ddia/transactions/#read-8-12">详解</a></li>
<li><strong>读未提交</strong>　可能读到另一事务尚未提交的修改。 <a href="/design-notes/ddia/transactions/#read-8-12">详解</a></li>
<li><strong>脏读</strong>　使用他人未提交的写入。 <a href="/design-notes/ddia/transactions/#read-8-12">详解</a></li>
<li><strong>脏写</strong>　覆盖他人尚未提交的写入。 <a href="/design-notes/ddia/transactions/#read-8-12">详解</a></li>
<li><strong>级联中止</strong>　一笔事务失败，使用其未提交结果的其他事务也被迫撤回。 <a href="/design-notes/ddia/transactions/#read-8-13">详解</a></li>
<li><strong>冲突写入</strong>　两笔事务尝试改变同一个对象的内容。 <a href="/design-notes/ddia/transactions/#read-8-14">详解</a></li>
<li><strong>丢失更新</strong>　一个客户端根据过期值写回，抹掉另一个客户端已经完成的更新。 <a href="/design-notes/ddia/transactions/#read-8-14">详解</a></li>
<li><strong>行锁</strong>　以一条记录为单位限制冲突访问。 <a href="/design-notes/ddia/transactions/#read-8-15">详解</a></li>
<li><strong>写锁</strong>　修改前取得的排他权。 <a href="/design-notes/ddia/transactions/#read-8-15">详解</a></li>
<li><strong>已提交版本</strong>　最近正式生效、可供其他读者使用的状态。 <a href="/design-notes/ddia/transactions/#read-8-15">详解</a></li>
<li><strong>读偏差</strong>　多次读取分别正确，却拼出了从未共同存在的状态。 <a href="/design-notes/ddia/transactions/#read-8-16">详解</a></li>
<li><strong>不可重复读</strong>　同一事务再次查看同一对象时发现结果变了。 <a href="/design-notes/ddia/transactions/#read-8-16">详解</a></li>
<li><strong>快照隔离</strong>　一笔事务通常用同一份一致视图进行读取。 <a href="/design-notes/ddia/transactions/#read-8-16">详解</a></li>
<li><strong>一致快照</strong>　用同一个观察位置解释所有相关数据的视图。 <a href="/design-notes/ddia/transactions/#read-8-16">详解</a></li>
<li><strong>完整性检查</strong>　扫描数据来核对各项业务规则是否成立。 <a href="/design-notes/ddia/transactions/#read-8-16">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>多版本与可见性 · 14 组</summary>
  <div><ul>
<li><strong>MVCC</strong>　多版本并发控制，为同一条记录保留多个版本供不同读者选择。 <a href="/design-notes/ddia/transactions/#read-8-17">详解</a></li>
<li><strong>事务ID</strong>　区分是哪笔事务执行修改的标识。 <a href="/design-notes/ddia/transactions/#read-8-17">详解</a></li>
<li><strong>创建标记</strong>　记录哪个事务插入了这一版本。 <a href="/design-notes/ddia/transactions/#read-8-17">详解</a></li>
<li><strong>删除标记</strong>　记录哪个事务让这一版不再有效。 <a href="/design-notes/ddia/transactions/#read-8-17">详解</a></li>
<li><strong>vacuum</strong>　清理不再被任何相关快照需要的旧版本。 <a href="/design-notes/ddia/transactions/#read-8-17">详解</a></li>
<li><strong>活跃事务</strong>　快照建立时已经开始却还没有结束的事务。 <a href="/design-notes/ddia/transactions/#read-8-18">详解</a></li>
<li><strong>可见性规则</strong>　判断某条记录版本能否被当前观察者看见的方法。 <a href="/design-notes/ddia/transactions/#read-8-18">详解</a></li>
<li><strong>版本指针</strong>　让索引或记录找到某个历史版本的引用。 <a href="/design-notes/ddia/transactions/#read-8-19">详解</a></li>
<li><strong>不可变结构</strong>　已经发布的节点不再原地修改。 <a href="/design-notes/ddia/transactions/#read-8-19">详解</a></li>
<li><strong>写时复制</strong>　变化时只创建需要替换的路径，让旧版本继续被读取。 <a href="/design-notes/ddia/transactions/#read-8-19">详解</a></li>
<li><strong>压实</strong>　整理保留中的数据并清除不再需要的旧内容。 <a href="/design-notes/ddia/transactions/#read-8-19">详解</a></li>
<li><strong>可重复读</strong>　SQL 中的一个隔离级别名，各产品实际保证并不完全相同。 <a href="/design-notes/ddia/transactions/#read-8-20">详解</a></li>
<li><strong>语句快照</strong>　一条查询确定一次观察点。 <a href="/design-notes/ddia/transactions/#read-8-20">详解</a></li>
<li><strong>事务快照</strong>　同一笔事务的多条普通查询共享一个观察点。 <a href="/design-notes/ddia/transactions/#read-8-20">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>丢失更新与条件写入 · 17 组</summary>
  <div><ul>
<li><strong>读改写</strong>　先取旧值，在程序里算出新值，再交回数据库覆盖。 <a href="/design-notes/ddia/transactions/#read-8-21">详解</a></li>
<li><strong>局部更新</strong>　只改对象中的一部分。 <a href="/design-notes/ddia/transactions/#read-8-21">详解</a></li>
<li><strong>整值覆盖</strong>　用新对象替换原来的全部内容。 <a href="/design-notes/ddia/transactions/#read-8-21">详解</a></li>
<li><strong>相对修改</strong>　告诉数据库在现有结果上做什么。 <a href="/design-notes/ddia/transactions/#read-8-22">详解</a></li>
<li><strong>排他锁</strong>　取得后阻止其他冲突操作同时进入。 <a href="/design-notes/ddia/transactions/#read-8-22">详解</a></li>
<li><strong>单线程执行</strong>　一次由一个执行线程依次处理彼此冲突的操作。 <a href="/design-notes/ddia/transactions/#read-8-22">详解</a></li>
<li><strong>显式锁定</strong>　应用在查询中主动要求保护即将使用的数据。 <a href="/design-notes/ddia/transactions/#read-8-23">详解</a></li>
<li><strong>FOR·UPDATE</strong>　读取匹配行时先为后续修改锁住这些行。 <a href="/design-notes/ddia/transactions/#read-8-23">详解</a></li>
<li><strong>死锁</strong>　几笔事务互相等待对方已经拿到的资源，无法继续。 <a href="/design-notes/ddia/transactions/#read-8-23">详解</a></li>
<li><strong>冲突检测</strong>　检查并发操作是否令本次事务的修改不再安全。 <a href="/design-notes/ddia/transactions/#read-8-24">详解</a></li>
<li><strong>事务重算</strong>　重新读取、重新判断并重新生成写入。 <a href="/design-notes/ddia/transactions/#read-8-24">详解</a></li>
<li><strong>乐观锁定</strong>　假定冲突不常发生，写回时验证读到的旧值仍然有效。 <a href="/design-notes/ddia/transactions/#read-8-25">详解</a></li>
<li><strong>条件谓词</strong>　修改真正生效前必须满足的表达式。 <a href="/design-notes/ddia/transactions/#read-8-25">详解</a></li>
<li><strong>权威副本</strong>　能决定某次条件更新是否通过的单一来源。 <a href="/design-notes/ddia/transactions/#read-8-26">详解</a></li>
<li><strong>兄弟值</strong>　同一键上需要继续合并的并发结果。 <a href="/design-notes/ddia/transactions/#read-8-26">详解</a></li>
<li><strong>可交换操作</strong>　在适用条件下交换顺序仍得到同一结果的操作。 <a href="/design-notes/ddia/transactions/#read-8-26">详解</a></li>
<li><strong>CRDT</strong>　支持副本独立更新并按规则合并的数据类型。 <a href="/design-notes/ddia/transactions/#read-8-26">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>写偏差、幻读与约束 · 14 组</summary>
  <div><ul>
<li><strong>写偏差</strong>　两笔事务根据同一前提各自做出合法修改，合在一起却破坏了前提。 <a href="/design-notes/ddia/transactions/#read-8-27">详解</a></li>
<li><strong>值班约束</strong>　本例要求每个班次至少留一位医生。 <a href="/design-notes/ddia/transactions/#read-8-27">详解</a></li>
<li><strong>Aaliyah与Bryce</strong>　书中同时尝试退出同一班次的两位医生。 <a href="/design-notes/ddia/transactions/#read-8-27">详解</a></li>
<li><strong>读集合</strong>　事务作决定时参考过的数据。 <a href="/design-notes/ddia/transactions/#read-8-28">详解</a></li>
<li><strong>写集合</strong>　事务实际改变的数据。 <a href="/design-notes/ddia/transactions/#read-8-28">详解</a></li>
<li><strong>跨行约束</strong>　必须把多行放在一起才能判断的规则。 <a href="/design-notes/ddia/transactions/#read-8-28">详解</a></li>
<li><strong>重叠区间</strong>　两个时间范围共享一段时间。 <a href="/design-notes/ddia/transactions/#read-8-29">详解</a></li>
<li><strong>唯一性</strong>　同一用户名等受限值只能成功分给一个对象。 <a href="/design-notes/ddia/transactions/#read-8-29">详解</a></li>
<li><strong>重复消费</strong>　同一笔可用资金或积分被多项支出同时用掉。 <a href="/design-notes/ddia/transactions/#read-8-29">详解</a></li>
<li><strong>幻读</strong>　其他事务的写入改变了符合某个查询条件的行集合。 <a href="/design-notes/ddia/transactions/#read-8-30">详解</a></li>
<li><strong>空结果</strong>　查询执行时没有任何已有行匹配。 <a href="/design-notes/ddia/transactions/#read-8-30">详解</a></li>
<li><strong>谓词</strong>　判定一行是否符合查询要求的条件。 <a href="/design-notes/ddia/transactions/#read-8-30">详解</a></li>
<li><strong>物化冲突</strong>　把抽象的冲突转换成两笔事务都会尝试锁住的真实行。 <a href="/design-notes/ddia/transactions/#read-8-31">详解</a></li>
<li><strong>时段表</strong>　预先列出可供锁定的房间与时间组合。 <a href="/design-notes/ddia/transactions/#read-8-31">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>串行执行与存储过程 · 14 组</summary>
  <div><ul>
<li><strong>串行等价</strong>　能找到逐个执行同一批事务并得到相同结果的顺序。 <a href="/design-notes/ddia/transactions/#read-8-32">详解</a></li>
<li><strong>2PL</strong>　两阶段锁定，使用锁来约束并发访问。 <a href="/design-notes/ddia/transactions/#read-8-32">详解</a></li>
<li><strong>SSI</strong>　可串行化快照隔离，通过检查读写依赖排除危险执行。 <a href="/design-notes/ddia/transactions/#read-8-32">详解</a></li>
<li><strong>活跃数据集</strong>　当前负载经常读写的那部分数据。 <a href="/design-notes/ddia/transactions/#read-8-33">详解</a></li>
<li><strong>内存数据库</strong>　主要从内存提供数据访问的系统。 <a href="/design-notes/ddia/transactions/#read-8-33">详解</a></li>
<li><strong>OLTP</strong>　由大量短小业务操作组成的在线事务负载。 <a href="/design-notes/ddia/transactions/#read-8-33">详解</a></li>
<li><strong>交互式事务</strong>　应用发一条语句，拿到结果后再决定下一条。 <a href="/design-notes/ddia/transactions/#read-8-34">详解</a></li>
<li><strong>存储过程</strong>　把整段事务逻辑放到数据库一侧执行。 <a href="/design-notes/ddia/transactions/#read-8-34">详解</a></li>
<li><strong>网络往返</strong>　请求送到远端并拿到回复的一来一回。 <a href="/design-notes/ddia/transactions/#read-8-34">详解</a></li>
<li><strong>过程语言</strong>　数据库支持的编写过程逻辑的语言。 <a href="/design-notes/ddia/transactions/#read-8-35">详解</a></li>
<li><strong>确定性过程</strong>　同样的输入和初态产生同样的结果。 <a href="/design-notes/ddia/transactions/#read-8-35">详解</a></li>
<li><strong>状态机复制</strong>　多个副本按同一顺序执行相同的确定性操作来保持一致。 <a href="/design-notes/ddia/transactions/#read-8-35">详解</a></li>
<li><strong>单片事务</strong>　需要的读写都集中在一个分片。 <a href="/design-notes/ddia/transactions/#read-8-36">详解</a></li>
<li><strong>跨片事务</strong>　需要两个或更多分片共同完成的事务。 <a href="/design-notes/ddia/transactions/#read-8-36">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>两阶段锁定 · 10 组</summary>
  <div><ul>
<li><strong>强严格两阶段锁定</strong>　本节讨论的 2PL 变体，所持的读写锁到事务结束才释放。 <a href="/design-notes/ddia/transactions/#read-8-38">详解</a></li>
<li><strong>阻塞</strong>　需要的资源暂不可得，当前操作必须等待。 <a href="/design-notes/ddia/transactions/#read-8-38">详解</a></li>
<li><strong>共享锁</strong>　允许其他读者也持有的锁。 <a href="/design-notes/ddia/transactions/#read-8-39">详解</a></li>
<li><strong>独占锁</strong>　不与同一对象上的其他读写锁相容的锁。 <a href="/design-notes/ddia/transactions/#read-8-39">详解</a></li>
<li><strong>锁升级</strong>　将原有共享访问权改为独占访问权。 <a href="/design-notes/ddia/transactions/#read-8-39">详解</a></li>
<li><strong>多读单写</strong>　可有多个并行读者，独占写者则需要排除其他冲突访问。 <a href="/design-notes/ddia/transactions/#read-8-39">详解</a></li>
<li><strong>谓词锁</strong>　保护满足某个查询条件的对象集合，包括将来才可能出现的行。 <a href="/design-notes/ddia/transactions/#read-8-41">详解</a></li>
<li><strong>索引范围锁</strong>　用索引上一段范围近似保护查询条件。 <a href="/design-notes/ddia/transactions/#read-8-42">详解</a></li>
<li><strong>间隙保护</strong>　保护现有索引项之间可能插入新值的位置。 <a href="/design-notes/ddia/transactions/#read-8-42">详解</a></li>
<li><strong>表锁</strong>　用整张表作为锁的范围。 <a href="/design-notes/ddia/transactions/#read-8-42">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>SSI 与冲突检测 · 15 组</summary>
  <div><ul>
<li><strong>快照读取</strong>　从同一个一致视图中选择数据。 <a href="/design-notes/ddia/transactions/#read-8-43">详解</a></li>
<li><strong>读写依赖</strong>　一笔事务所读的结果会受另一笔事务写入的影响。 <a href="/design-notes/ddia/transactions/#read-8-43">详解</a></li>
<li><strong>危险交错</strong>　若允许相关事务都提交，可能无法用串行顺序解释的调度。 <a href="/design-notes/ddia/transactions/#read-8-43">详解</a></li>
<li><strong>悲观并发控制</strong>　预先限制可能冲突的操作，避免它们同时发生。 <a href="/design-notes/ddia/transactions/#read-8-44">详解</a></li>
<li><strong>乐观并发控制</strong>　先执行，再检查这次执行能否安全生效。 <a href="/design-notes/ddia/transactions/#read-8-44">详解</a></li>
<li><strong>互斥</strong>　让相冲突的操作不能同时占有某项资源。 <a href="/design-notes/ddia/transactions/#read-8-44">详解</a></li>
<li><strong>决策前提</strong>　应用根据查询结果决定下一步行动时所依赖的事实。 <a href="/design-notes/ddia/transactions/#read-8-45">详解</a></li>
<li><strong>失效前提</strong>　并发提交使先前判断不再成立的条件。 <a href="/design-notes/ddia/transactions/#read-8-45">详解</a></li>
<li><strong>陈旧读取</strong>　按快照正确读到旧值，但用于决策时相关状态已被并发事务改变。 <a href="/design-notes/ddia/transactions/#read-8-46">详解</a></li>
<li><strong>提交验证</strong>　在最后确认前检查依赖是否出现危险。 <a href="/design-notes/ddia/transactions/#read-8-46">详解</a></li>
<li><strong>读痕迹</strong>　记录哪些事务读过一个索引范围或数据项的辅助信息。 <a href="/design-notes/ddia/transactions/#read-8-47">详解</a></li>
<li><strong>冲突通知</strong>　写入触及已读范围时建立的依赖记录。 <a href="/design-notes/ddia/transactions/#read-8-47">详解</a></li>
<li><strong>跟踪粒度</strong>　记录冲突时精确到行、范围还是整张表。 <a href="/design-notes/ddia/transactions/#read-8-48">详解</a></li>
<li><strong>误报</strong>　没有必要拒绝的工作也被保守规则挡下。 <a href="/design-notes/ddia/transactions/#read-8-48">详解</a></li>
<li><strong>中止率</strong>　尝试执行的事务中未能提交的比例。 <a href="/design-notes/ddia/transactions/#read-8-48">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分布式原子提交 · 16 组</summary>
  <div><ul>
<li><strong>原子提交</strong>　所有参与者要对同一笔事务共同提交或共同中止。 <a href="/design-notes/ddia/transactions/#read-8-49">详解</a></li>
<li><strong>提交记录</strong>　写入持久日志、表明事务已经决定生效的记录。 <a href="/design-notes/ddia/transactions/#read-8-49">详解</a></li>
<li><strong>部分提交</strong>　参与者中有的正式生效、另一些放弃的异常。 <a href="/design-notes/ddia/transactions/#read-8-49">详解</a></li>
<li><strong>两阶段提交</strong>　跨节点先收集能否提交的承诺，再分发共同决定，简称 2PC。 <a href="/design-notes/ddia/transactions/#read-8-50">详解</a></li>
<li><strong>协调者</strong>　负责征询参与者、持久记录并传播最终决定的角色。 <a href="/design-notes/ddia/transactions/#read-8-50">详解</a></li>
<li><strong>事务管理器</strong>　协调者的另一称呼。 <a href="/design-notes/ddia/transactions/#read-8-50">详解</a></li>
<li><strong>参与者</strong>　管理部分事务数据并执行准备与最终决定的节点。 <a href="/design-notes/ddia/transactions/#read-8-50">详解</a></li>
<li><strong>准备阶段</strong>　正式询问所有参与者能否承诺提交的阶段。 <a href="/design-notes/ddia/transactions/#read-8-50">详解</a></li>
<li><strong>决定阶段</strong>　发出统一提交或中止指令的阶段。 <a href="/design-notes/ddia/transactions/#read-8-50">详解</a></li>
<li><strong>全局事务ID</strong>　串起各个本地事务分支的唯一编号。 <a href="/design-notes/ddia/transactions/#read-8-51">详解</a></li>
<li><strong>持久决定</strong>　即使协调者重启也能查回的全局结果。 <a href="/design-notes/ddia/transactions/#read-8-51">详解</a></li>
<li><strong>提交点</strong>　协调者正式记下不可反悔决定的时刻。 <a href="/design-notes/ddia/transactions/#read-8-51">详解</a></li>
<li><strong>存疑</strong>　参与者已投同意票，却不知道最终结论的状态。 <a href="/design-notes/ddia/transactions/#read-8-52">详解</a></li>
<li><strong>阻塞式协议</strong>　某些故障下必须等待指定参与方恢复才能继续。 <a href="/design-notes/ddia/transactions/#read-8-52">详解</a></li>
<li><strong>三阶段提交</strong>　为减少提交过程中的阻塞而设计、依赖时间假设的协议。 <a href="/design-notes/ddia/transactions/#read-8-53">详解</a></li>
<li><strong>延迟上界</strong>　消息传送或进程反应绝不会超过的时长。 <a href="/design-notes/ddia/transactions/#read-8-53">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>XA 与消息处理 · 25 组</summary>
  <div><ul>
<li><strong>同构事务</strong>　同一种数据库内部协调多个节点的事务。 <a href="/design-notes/ddia/transactions/#read-8-54">详解</a></li>
<li><strong>异构事务</strong>　跨不同类型的数据库或消息系统共同提交。 <a href="/design-notes/ddia/transactions/#read-8-54">详解</a></li>
<li><strong>互操作</strong>　让不同系统按共同约定协同工作。 <a href="/design-notes/ddia/transactions/#read-8-54">详解</a></li>
<li><strong>消息确认</strong>　告诉代理这条消息已经完成处理。 <a href="/design-notes/ddia/transactions/#read-8-55">详解</a></li>
<li><strong>重投</strong>　未确认的消息被代理再次交给消费者。 <a href="/design-notes/ddia/transactions/#read-8-55">详解</a></li>
<li><strong>恰好一次语义</strong>　重试后对受保护的结果仍只生效一次。 <a href="/design-notes/ddia/transactions/#read-8-55">详解</a></li>
<li><strong>XA</strong>　1991 年发布、供不同资源管理器参与分布式事务的 X/Open 接口标准。 <a href="/design-notes/ddia/transactions/#read-8-56">详解</a></li>
<li><strong>资源管理器</strong>　通过接口参与事务的数据库或消息代理。 <a href="/design-notes/ddia/transactions/#read-8-56">详解</a></li>
<li><strong>JTA</strong>　Java 事务协调接口。 <a href="/design-notes/ddia/transactions/#read-8-56">详解</a></li>
<li><strong>JDBC</strong>　Java 程序访问数据库的接口。 <a href="/design-notes/ddia/transactions/#read-8-56">详解</a></li>
<li><strong>JMS</strong>　Java 程序使用消息服务的接口。 <a href="/design-notes/ddia/transactions/#read-8-56">详解</a></li>
<li><strong>事务分支</strong>　某位参与者负责的本地部分。 <a href="/design-notes/ddia/transactions/#read-8-56">详解</a></li>
<li><strong>锁等待</strong>　其他事务必须等持锁的工作结束才能访问冲突数据。 <a href="/design-notes/ddia/transactions/#read-8-57">详解</a></li>
<li><strong>存疑窗口</strong>　从作出准备承诺到获知最终决定之间的等待期。 <a href="/design-notes/ddia/transactions/#read-8-57">详解</a></li>
<li><strong>孤立事务</strong>　协调者无法再提供结论、参与者却仍处于准备状态的事务。 <a href="/design-notes/ddia/transactions/#read-8-58">详解</a></li>
<li><strong>启发式决策</strong>　参与者或管理员在没拿到共同决定时自行选择结果。 <a href="/design-notes/ddia/transactions/#read-8-58">详解</a></li>
<li><strong>单点故障</strong>　一个组件失效就能妨碍整个流程完成。 <a href="/design-notes/ddia/transactions/#read-8-59">详解</a></li>
<li><strong>无状态服务</strong>　实例替换时无需依赖原机器独有的长期状态。 <a href="/design-notes/ddia/transactions/#read-8-59">详解</a></li>
<li><strong>持久化执行</strong>　记录执行过程，允许换进程继续未完成的工作。 <a href="/design-notes/ddia/transactions/#read-8-59">详解</a></li>
<li><strong>复制协调者</strong>　让多个节点保存事务决定，从而允许接管。 <a href="/design-notes/ddia/transactions/#read-8-60">详解</a></li>
<li><strong>共识复制</strong>　通过协议使多个副本对关键记录取得共同结果。 <a href="/design-notes/ddia/transactions/#read-8-60">详解</a></li>
<li><strong>内部提交协议</strong>　同一数据系统可为自己的分片专门设计的原子提交办法。 <a href="/design-notes/ddia/transactions/#read-8-60">详解</a></li>
<li><strong>消息ID</strong>　重复投递时仍能识别同一条业务消息的编号。 <a href="/design-notes/ddia/transactions/#read-8-61">详解</a></li>
<li><strong>去重记录</strong>　与业务变化放在一起保存、证明消息已生效的标记。 <a href="/design-notes/ddia/transactions/#read-8-61">详解</a></li>
<li><strong>消息代理</strong>　接收、保留并向消费者分发消息的系统。 <a href="/design-notes/ddia/transactions/#read-8-61">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:1">文献 1</a></strong>　Steven J. Murdoch · What went wrong with Horizon: learning from the Post Office Trial</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:2">文献 2</a></strong>　Donald D. Chamberlin et al. · A History and Evaluation of System R</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:3">文献 3</a></strong>　Jim N. Gray, Raymond A. Lorie, Gianfranco R. Putzolu, and Irving L. Traiger · Granularity of Locks and Degrees of Consistency in a Shared Data Base</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:4">文献 4</a></strong>　Kapali P. Eswaran, Jim N. Gray, Raymond A. Lorie, and Irving L. Traiger · The Notions of Consistency and Predicate Locks in a Database System</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:5">文献 5</a></strong>　Rebecca Taft et al. · CockroachDB: The Resilient Geo-Distributed SQL Database</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:6">文献 6</a></strong>　Dongxu Huang et al. · TiDB: a Raft-based HTAP database</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:7">文献 7</a></strong>　James C. Corbett et al. · Spanner: Google’s Globally-Distributed Database</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:8">文献 8</a></strong>　Jingyu Zhou et al. · FoundationDB: A Distributed Unbundled Transactional Key Value Store</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:9">文献 9</a></strong>　Theo Härder and Andreas Reuter · Principles of Transaction-Oriented Database Recovery</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:10">文献 10</a></strong>　Peter Bailis, Alan Fekete, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · HAT, not CAP: Towards Highly Available Transactions</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:11">文献 11</a></strong>　Armando Fox, Steven D. Gribble, Yatin Chawathe, Eric A. Brewer, and Paul Gauthier · Cluster-Based Scalable Network Services</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:12">文献 12</a></strong>　Tony Andrews · Enforcing Complex Constraints in Oracle</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:13">文献 13</a></strong>　Philip A. Bernstein, Vassos Hadzilacos, and Nathan Goodman · Concurrency Control and Recovery in Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:14">文献 14</a></strong>　Alan Fekete, Dimitrios Liarokapis, Elizabeth O’Neil, Patrick O’Neil, and Dennis Shasha · Making Snapshot Isolation Serializable</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:15">文献 15</a></strong>　Mai Zheng, Joseph Tucek, Feng Qin, and Mark Lillibridge · Understanding the Robustness of SSDs Under Power Fault</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:16">文献 16</a></strong>　Laurie Denness · SSDs: A Gift and a Curse</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:17">文献 17</a></strong>　Adam Surak · When Solid State Drives Are Not That Solid</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:18">文献 18</a></strong>　Hewlett Packard Enterprise · Bulletin: (Revision) HPE SAS Solid State Drives - Critical Firmware Upgrade Required for Certain HPE SAS Solid State Drive Models to Prevent Drive Failure at 32,768 Hours of Operation</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:19">文献 19</a></strong>　Craig Ringer et al · PostgreSQL’s handling of fsync() errors is unsafe and risks data loss at least on XFS</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:20">文献 20</a></strong>　Anthony Rebello, Yuvraj Patel, Ramnatthan Alagappan, Andrea C. Arpaci-Dusseau, and Remzi H. Arpaci-Dusseau · Can Applications Recover from fsync Failures?</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:21">文献 21</a></strong>　Thanumalayan Sankaranarayana Pillai, Vijay Chidambaram, Ramnatthan Alagappan, Samer Al-Kiswany, Andrea C. Arpaci-Dusseau, and Remzi H. Arpaci-Dusseau · Crash Consistency: Rethinking the Fundamental Abstractions of the File System</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:22">文献 22</a></strong>　Thanumalayan Sankaranarayana Pillai, Vijay Chidambaram, Ramnatthan Alagappan, Samer Al-Kiswany, Andrea C. Arpaci-Dusseau, and Remzi H. Arpaci-Dusseau · All File Systems Are Not Created Equal: On the Complexity of Crafting Crash-Consistent Applications</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:23">文献 23</a></strong>　Chris Siebenmann · Unix’s File Durability Problem</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:24">文献 24</a></strong>　Aishwarya Ganesan, Ramnatthan Alagappan, Andrea C. Arpaci-Dusseau, and Remzi H. Arpaci-Dusseau · Redundancy Does Not Imply Fault Tolerance: Analysis of Distributed Storage Reactions to Single Errors and Corruptions</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:25">文献 25</a></strong>　Lakshmi N. Bairavasundaram, Garth R. Goodson, Bianca Schroeder, Andrea C. Arpaci-Dusseau, and Remzi H. Arpaci-Dusseau · An Analysis of Data Corruption in the Storage Stack</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:26">文献 26</a></strong>　Bianca Schroeder, Raghav Lagisetty, and Arif Merchant · Flash Reliability in Production: The Expected and the Unexpected</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:27">文献 27</a></strong>　Don Allison · SSD Storage – Ignorance of Technology Is No Excuse</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:28">文献 28</a></strong>　Gordon Mah Ung · Debunked: Your SSD won’t lose data if left unplugged after all</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:29">文献 29</a></strong>　Martin Kleppmann · Hermitage: Testing the ‘I’ in ACID</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:30">文献 30</a></strong>　Todd Warszawski and Peter Bailis · ACIDRain: Concurrency-Related Attacks on Database-Backed Web Applications</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–60</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:31">文献 31</a></strong>　Tristan D’Agosta · BTC Stolen from Poloniex</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:32">文献 32</a></strong>　bitcointhief2 · How I Stole Roughly 100 BTC from an Exchange and How I Could Have Stolen More!</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:33">文献 33</a></strong>　Sudhir Jorwekar, Alan Fekete, Krithi Ramamritham, and S. Sudarshan · Automating the Detection of Snapshot Isolation Anomalies</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:34">文献 34</a></strong>　Michael Melanson · Transactions: The Limits of Isolation</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:35">文献 35</a></strong>　Edward Kim · How ACH works: A developer perspective — Part 1</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:36">文献 36</a></strong>　Hal Berenson, Philip A. Bernstein, Jim N. Gray, Jim Melton, Elizabeth O’Neil, and Patrick O’Neil · A Critique of ANSI SQL Isolation Levels</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:37">文献 37</a></strong>　Atul Adya · Weak Consistency: A Generalized Theory and Optimistic Implementations for Distributed Transactions</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:38">文献 38</a></strong>　Peter Bailis, Aaron Davidson, Alan Fekete, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · Highly Available Transactions: Virtues and Limitations</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:39">文献 39</a></strong>　Natacha Crooks, Youer Pu, Lorenzo Alvisi, and Allen Clement · Seeing is Believing: A Client-Centric Specification of Database Isolation</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:40">文献 40</a></strong>　Bruce Momjian · MVCC Unmasked</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:41">文献 41</a></strong>　Peter Alvaro and Kyle Kingsbury · MySQL 8.0.34</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:42">文献 42</a></strong>　Egor Rogov · PostgreSQL 14 Internals</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:43">文献 43</a></strong>　Hironobu Suzuki · The Internals of PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:44">文献 44</a></strong>　Rohan Reddy Alleti · Internals of MVCC in Postgres: Hidden costs of Updates vs Inserts</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:45">文献 45</a></strong>　Andy Pavlo and Bohan Zhang · The Part of PostgreSQL We Hate the Most</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:46">文献 46</a></strong>　Yingjun Wu, Joy Arulraj, Jiexi Lin, Ran Xian, and Andrew Pavlo · An empirical evaluation of in-memory multi-version concurrency control</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:47">文献 47</a></strong>　Nikita Prokopov · Unofficial Guide to Datomic Internals</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:48">文献 48</a></strong>　Daniil Svetlov · A Practical Guide to Taming Postgres Isolation Anomalies</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:49">文献 49</a></strong>　Nate Wiger · An Atomic Rant</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:50">文献 50</a></strong>　James Coglan · Reading and writing, part 3: web applications</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:51">文献 51</a></strong>　Peter Bailis, Alan Fekete, Michael J. Franklin, Ali Ghodsi, Joseph M. Hellerstein, and Ion Stoica · Feral Concurrency Control: An Empirical Investigation of Modern Application Integrity</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:52">文献 52</a></strong>　Jaana Dogan · Things I Wished More Developers Knew About Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:53">文献 53</a></strong>　Michael J. Cahill, Uwe Röhm, and Alan Fekete · Serializable Isolation for Snapshot Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:54">文献 54</a></strong>　Dan R. K. Ports and Kevin Grittner · Serializable Snapshot Isolation in PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:55">文献 55</a></strong>　Douglas B. Terry, Marvin M. Theimer, Karin Petersen, Alan J. Demers, Mike J. Spreitzer and Carl H. Hauser · Managing Update Conflicts in Bayou, a Weakly Connected Replicated Storage System</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:56">文献 56</a></strong>　Hans-Jürgen Schönig · Constraints over multiple rows in PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:57">文献 57</a></strong>　Michael Stonebraker, Samuel Madden, Daniel J. Abadi, Stavros Harizopoulos, Nabil Hachem, and Pat Helland · The End of an Architectural Era (It’s Time for a Complete Rewrite)</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:58">文献 58</a></strong>　John Hugg · H-Store/VoltDB Architecture vs. CEP Systems and Newer Streaming Architectures</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:59">文献 59</a></strong>　Robert Kallman, Hideaki Kimura, Jonathan Natkins, Andrew Pavlo, Alexander Rasin, Stanley Zdonik, Evan P. C. Jones, Samuel Madden, Michael Stonebraker, Yang Zhang, John Hugg, and Daniel J. Abadi · H-Store: A High-Performance, Distributed Main Memory Transaction Processing System</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:60">文献 60</a></strong>　Rich Hickey · The Architecture of Datomic</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 61–85</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:61">文献 61</a></strong>　John Hugg · Debunking Myths About the VoltDB In-Memory Database</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:62">文献 62</a></strong>　Xinjing Zhou, Viktor Leis, Xiangyao Yu, and Michael Stonebraker · OLTP Through the Looking Glass 16 Years Later: Communication is the New Bottleneck</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:63">文献 63</a></strong>　Xinjing Zhou, Xiangyao Yu, Goetz Graefe, and Michael Stonebraker · Lotus: scalable multi-partition transactions on single-threaded partitioned databases</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:64">文献 64</a></strong>　Joseph M. Hellerstein, Michael Stonebraker, and James Hamilton · Architecture of a Database System</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:65">文献 65</a></strong>　Michael J. Cahill · Serializable Isolation for Snapshot Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:66">文献 66</a></strong>　Cristian Diaconu, Craig Freedman, Erik Ismert, Per-Åke Larson, Pravin Mittal, Ryan Stonecipher, Nitin Verma, and Mike Zwilling · Hekaton: SQL Server’s Memory-Optimized OLTP Engine</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:67">文献 67</a></strong>　Thomas Neumann, Tobias Mühlbauer, and Alfons Kemper · Fast Serializable Multi-Version Concurrency Control for Main-Memory Database Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:68">文献 68</a></strong>　D. Z. Badal · Correctness of Concurrency Control and Implications in Distributed Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:69">文献 69</a></strong>　Rakesh Agrawal, Michael J. Carey, and Miron Livny · Concurrency Control Performance Modeling: Alternatives and Implications</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:70">文献 70</a></strong>　Marc Brooker · Snapshot Isolation vs Serializability</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:71">文献 71</a></strong>　B. G. Lindsay, P. G. Selinger, C. Galtieri, J. N. Gray, R. A. Lorie, T. G. Price, F. Putzolu, I. L. Traiger, and B. W. Wade · Notes on Distributed Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:72">文献 72</a></strong>　C. Mohan, Bruce G. Lindsay, and Ron Obermarck · Transaction Management in the R* Distributed Database Management System</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:73">文献 73</a></strong>　X/Open Company Ltd · Distributed Transaction Processing: The XA Specification</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:74">文献 74</a></strong>　Ivan Silva Neto and Francisco Reverbel · Lessons Learned from Implementing WS-Coordination and WS-AtomicTransaction</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:75">文献 75</a></strong>　James E. Johnson, David E. Langworthy, Leslie Lamport, and Friedrich H. Vogt · Formal Specification of a Web Services Protocol</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:76">文献 76</a></strong>　Jim Gray · The Transaction Concept: Virtues and Limitations</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:77">文献 77</a></strong>　Dale Skeen · Nonblocking Commit Protocols</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:78">文献 78</a></strong>　Gregor Hohpe · Your Coffee Shop Doesn’t Use Two-Phase Commit</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:79">文献 79</a></strong>　Pat Helland · Life Beyond Distributed Transactions: An Apostate’s Opinion</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:80">文献 80</a></strong>　Jonathan Oliver · My Beef with MSDTC and Two-Phase Commits</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:81">文献 81</a></strong>　Oren Eini (Ahende Rahien) · The Fallacy of Distributed Transactions</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:82">文献 82</a></strong>　Clemens Vasters · Transactions in Windows Azure (with Service Bus) – An Email Discussion</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:83">文献 83</a></strong>　Ajmer Dhariwal · Orphaned MSDTC Transactions (-2 spids)</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:84">文献 84</a></strong>　Paul Randal · Real World Story of DBCC PAGE Saving the Day</li>
<li><strong><a href="https://ddia.vonng.com/ch8/#fn:85">文献 85</a></strong>　Guozhang Wang, Lei Chen, Ayusman Dikshit, Jason Gustafson, Boyang Chen, Matthias J. Sax, John Roesler, Sophie Blee-Goldman, Bruno Cadonna, Apurva Mehta, Varun Madan, and Jun Rao · Consistency and Completeness: Rethinking Distributed Stream Processing in Apache Kafka</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

一封邮件写进收件箱，未读计数却没更新。若是进程写到一半崩溃，要靠原子性撤回半套结果，若是另一个请求恰好读到中间状态，就得讨论隔离性。读到已提交的值也未必能拼出同一个时刻的余额，而看到同一个快照的两位医生又可能一起请假。操作跨越几个分片时，还要让各处在提交与中止之间作出共同决定。

**从应用允许出错的地方反推要检查的保证**

| 现场 | 问题出在哪里 | 要检查的机制 |
| --- | --- | --- |
| 新邮件有了，计数更新失败 | 一组修改只留下一半 | 原子中止 |
| 两笔余额单独都真实，合计少了钱 | 读到了不同时间的状态 | 一致快照 |
| 两人各加一次，计数只加一 | 后来写回的值覆盖他人结果 | 原子递增、冲突检测或锁 |
| 两位医生各改自己的行，没人值班 | 共同决策依据被另一笔写入改变 | 可串行化或保护相关数据 |
| 一个分片已提交，另一个失败 | 各地最终决定不同 | 原子提交 |

## 三、按原文顺序梳理的 420 个知识点 {#study-points}

### 导言 {#read-8-0}

[回看原文 · 导言](https://ddia.vonng.com/ch8/)
{.study-source}

1. *背景* **开场**　2012 年 Spanner 论文把实现协议的代价与要求每个应用自行处理错误的代价放在一起比较。
2. *支撑* **数据库故障**　软件错误或硬件损坏可能在写入中发生。
3. *支撑* **应用崩溃**　客户端也可能在连续几步操作之间退出。
4. *支撑* **通信中断**　请求发出后连接可能断开。
5. *支撑* **同时改写**　多个请求可能修改同一份数据。
6. *支撑* **中间观察**　读取者可能看见没有业务意义的半成品。
7. *核心* **抽象目的**　让调用者可以把一组操作当成一个具有约定失败行为的整体。
8. *支撑* **取舍**　有些应用可以用专门办法保证安全或用较弱保证换取性能。
9. *支撑* **判断顺序**　先列出应用不能接受的结果，再检查数据库能排除哪些。
10. *支撑* **两条主线**　并发控制约束可见结果，跨节点原子提交约束共同决定。

### 事务到底是什么？ {#read-8-1}

[回看原文 · 事务到底是什么？](https://ddia.vonng.com/ch8/#sec_transactions_overview)
{.study-source}

11. *背景* **沿革**　1975 年前后 System R 中形成的许多事务思想沿用至今。
12. *支撑* **关系数据库**　即使实现不同，关系数据库呈现的事务接口有不少共通之处。
13. *背景* **重新取舍**　2000 年代后期一些非关系系统弱化或省去多对象事务。
14. *支撑* **争论焦点**　保证强弱会改变应用代码需要承担的工作。
15. *核心* **共存实例**　Spanner、TiDB、CockroachDB、FoundationDB 等说明分布式存储也能提供事务。
16. *支撑* **实际选择**　根据负载和可接受的错误选保证，不能根据产品类别直接作答。

### ACID 的含义 {#read-8-2}

[回看原文 · ACID 的含义](https://ddia.vonng.com/ch8/#sec_transactions_acid)
{.study-source}

17. *背景* **命名**　ACID 便于记住四类性质。
18. *支撑* **实现差异**　尤其是隔离性，不同实现承诺的内容可能差很多。
19. *核心* **审查方法**　看到支持 ACID 还要问实际隔离级别与持久化设置。
20. *支撑* **另一缩写**　BASE 也没有给出一套足够精确的行为规范。

### 原子性 {#read-8-3}

[回看原文 · 原子性](https://ddia.vonng.com/ch8/#sec_transactions_acid_atomicity)
{.study-source}

21. *支撑* **日常歧义**　多线程编程中说一项操作原子，常强调中途不能被其他线程插入。
22. *核心* **这里关注失败**　ACID 中的 A 要回答做了一半怎么办。
23. *支撑* **无保证时**　应用要判断哪些步骤已经完成，再尝试撤销。
24. *支撑* **中止效果**　之前的写入不作为已提交结果留下。
25. *支撑* **重试基础**　撤销干净后才更容易从头执行同一事务。

### 一致性 {#read-8-4}

[回看原文 · 一致性](https://ddia.vonng.com/ch8/#sec_transactions_acid_consistency)
{.study-source}

26. *支撑* **术语检查**　副本一致性关心不同拷贝是否相符。
27. *支撑* **快照含义**　一致快照关心观察到的变化能否来自同一份历史。
28. *支撑* **哈希含义**　一致性哈希关心重分配时有多少键要搬动。
29. *支撑* **CAP含义**　CAP 语境通常关心线性一致性。
30. *核心* **事务含义**　此处的 C 关心应用不变式。
31. *支撑* **账务例子**　记账系统要让借贷变化符合约定。
32. *支撑* **可声明部分**　唯一性、外键等约束可以让数据库代为检查。
33. *支撑* **逻辑责任**　数据库不知道所有业务规则，应用仍要写出正确的状态转移。

### 隔离性 {#read-8-5}

[回看原文 · 隔离性](https://ddia.vonng.com/ch8/#sec_transactions_acid_isolation)
{.study-source}

34. *支撑* **[图 8-1](https://ddia.vonng.com/ch8/#fig_transactions_increment) · 共同起点**　两个客户端先后读到同一计数值。
35. *支撑* **各自计算**　每个客户端都把自己读到的数加一。
36. *支撑* **相互覆盖**　两次写回相同的结果，最终只增加了一次。
37. *核心* **判别标准**　如果逐个执行必然加二，现在的结果无法由任何串行次序解释。
38. *支撑* **实现自由**　只要对外效果相同，底层可以并行执行。
39. *支撑* **较弱选择**　一些产品为了性能选择较弱的默认隔离。

### 持久性 {#read-8-6}

[回看原文 · 持久性](https://ddia.vonng.com/ch8/#durability)
{.study-source}

40. *支撑* **单节点路径**　修改需要进入硬盘或 SSD 等非易失介质。
41. *支撑* **缓存层次**　写调用返回时数据可能还停在缓存，需要核实同步语义。
42. *支撑* **恢复依据**　数据页本身尚未写完时，可以依靠日志重新执行。
43. *支撑* **复制路径**　系统也可要求多个节点保存后才确认。
44. *支撑* **故障域**　单块设备损坏与一批机器同时损坏需要不同保护。
45. *核心* **承诺条件**　先明确成功响应要等哪些复制、哪些落盘，再讨论能承受何种故障。
46. *支撑* **残余风险**　备份、复制和持久介质各有失效条件，不能承诺绝无数据损失。

### 单对象与多对象操作 {#read-8-7}

[回看原文 · 单对象与多对象操作](https://ddia.vonng.com/ch8/#sec_transactions_multi_object)
{.study-source}

47. *支撑* **邮件方案**　可以每次按收件人和未读标记统计邮件数。
48. *支撑* **性能动机**　邮件多时反复计数昂贵，可单独维护计数器。
49. *支撑* **双写要求**　收到新邮件既要插入记录，还要更新数字。
50. *核心* **[图 8-2](https://ddia.vonng.com/ch8/#fig_transactions_read_uncommitted) · 读者插入**　两步之间读者看见一封未读邮件，计数却为零。
51. *支撑* **隔离要求**　其他人应在这两个动作一起完成后看到新状态。
52. *支撑* **[图 8-3](https://ddia.vonng.com/ch8/#fig_transactions_atomicity) · 第二步失败**　若更新计数出错，把已经插入的邮件一并撤销。
53. *支撑* **原子要求**　失败时不留下只完成第一步的记录。
54. *支撑* **连接边界**　关系库常在同一连接上用 BEGIN 与 COMMIT 确定范围。
55. *支撑* **批量区别**　multi-put 把多项写入一起发送，未必保证部分失败时全部回滚。

### 单对象写入 {#read-8-8}

[回看原文 · 单对象写入](https://ddia.vonng.com/ch8/#sec_transactions_single_object)
{.study-source}

56. *支撑* **20KB文档**　一项对象自身也可能需要分多次传输和写入。
57. *支撑* **网络断开**　只收到前 10 KB 时不能把 JSON 残片当成完整文档。
58. *支撑* **写盘中断**　覆盖旧内容时崩溃，要能恢复有效状态。
59. *支撑* **并发读取**　读者不应拿到新旧各半的拼接。
60. *支撑* **实现途径**　可通过日志恢复和对象锁等手段保证单次读写的完整性。
61. *支撑* **更强操作**　一些系统还能在服务器内部递增或按条件修改。
62. *核心* **名称边界**　原子递增涉及并发隔离，单对象保证不能推到任意多对象事务。

### 多对象事务的需求 {#read-8-9}

[回看原文 · 多对象事务的需求](https://ddia.vonng.com/ch8/#sec_transactions_need)
{.study-source}

63. *支撑* **单记录场景**　若一次业务只改一个键，单对象操作可能已经够用。
64. *支撑* **关系数据**　外键引用记录变化时可能需要同时修改关联行。
65. *支撑* **文档数据**　一起变化的字段可以收在同一份文档。
66. *支撑* **文档边界**　多对多关系和冗余副本仍可能跨越不同文档。
67. *支撑* **二级索引**　同一修改常同时影响主记录和若干索引项。
68. *核心* **替代成本**　没有多对象事务也可以编码处理，却需要额外应对中断与并发。

### 处理错误和中止 {#read-8-10}

[回看原文 · 处理错误和中止](https://ddia.vonng.com/ch8/#handling-errors-and-aborts)
{.study-source}

69. *核心* **中止价值**　明确中止后，应用可以把整笔事务从头再试。
70. *支撑* **实现差异**　部分系统尽力接收写入，出现错误后需应用自行协调。
71. *支撑* **框架边界**　Rails ActiveRecord 和 Django ORM 等不会替开发者决定所有失败策略。
72. *支撑* **不确定结果**　若提交回复丢失，第一次执行可能其实已经成功。
73. *支撑* **重复危险**　不加判断重试会重复产生效果。
74. *支撑* **过载放大**　服务器已经忙不过来时，密集重试会使压力更大。
75. *支撑* **节制办法**　可采用退避并限制尝试次数。
76. *支撑* **区分原因**　死锁等临时故障可能适合重试，违反约束的固定输入需要处理。
77. *支撑* **事务之外**　邮件一旦发出，回滚数据库不会把邮件收回来。
78. *支撑* **客户端故障**　重试进程自己也可能崩溃，重要的工作需要恢复途径。

### 弱隔离级别 {#read-8-11}

[回看原文 · 弱隔离级别](https://ddia.vonng.com/ch8/#sec_transactions_isolation_levels)
{.study-source}

79. *支撑* **独立访问**　两个事务访问不同数据通常容易并发。
80. *支撑* **只读情况**　同时读相同数据也不必争夺修改权。
81. *支撑* **冲突条件**　访问重叠且至少一方写入时需要关注时序。
82. *支撑* **复现难点**　测试中很少出现的执行交错，线上高并发时仍会出现。
83. *支撑* **抽象价值**　让数据库排除一批危险时序，应用不必逐一模拟。
84. *核心* **现实差异**　默认隔离通常只排除一部分错误，业务是否安全取决于实际读写模式。

### 读已提交 {#read-8-12}

[回看原文 · 读已提交](https://ddia.vonng.com/ch8/#sec_transactions_read_committed)
{.study-source}

85. *核心* **读取底线**　看到其他事务的值时，产生它的事务应已提交。
86. *支撑* **写入底线**　写同一项时应等先写的事务作出决定。
87. *支撑* **更弱选择**　部分系统可放开脏读，仍然防止脏写。
88. *支撑* **保证范围**　这两条没有要求一系列查询使用同一时刻。

### 没有脏读 {#read-8-13}

[回看原文 · 没有脏读](https://ddia.vonng.com/ch8/#no-dirty-reads)
{.study-source}

89. *支撑* **[图 8-4](https://ddia.vonng.com/ch8/#fig_transactions_read_committed) · 值的切换**　用户一已经写了 x，用户二在提交前仍只见旧值。
90. *支撑* **提交之后**　用户二接下来的读取才可以看见新的 x。
91. *支撑* **避免半成品**　多行更新中途的状态不会提前暴露。
92. *支撑* **避免连带回滚**　如果写入者中止，别人没有依赖后来消失的内容。

### 没有脏写 {#read-8-14}

[回看原文 · 没有脏写](https://ddia.vonng.com/ch8/#sec_transactions_dirty_write)
{.study-source}

93. *支撑* **[图 8-5](https://ddia.vonng.com/ch8/#fig_transactions_dirty_writes) · 同车两买家**　Aaliyah 和 Bryce 都在购买同一辆车。
94. *支撑* **两个对象**　车辆归属与应向谁开票要分别写入相关记录。
95. *支撑* **交错风险**　若两人可以覆盖对方未提交的值，车主和账单可能落到不同的人。
96. *核心* **防止办法**　先修改同一记录的事务结束前，后来者等待。
97. *支撑* **剩余问题**　两人先后覆盖已经提交的计数结果，仍可能丢失更新。

### 实现读已提交 {#read-8-15}

[回看原文 · 实现读已提交](https://ddia.vonng.com/ch8/#sec_transactions_read_committed_impl)
{.study-source}

98. *支撑* **常见默认**　Oracle、PostgreSQL、SQL Server 等提供读已提交。
99. *支撑* **防脏写**　写入行时先取行级锁。
100. *支撑* **释放点**　持有到事务提交或中止。
101. *支撑* **读也加锁**　一种做法是读者遇到未完成的写入便等待。
102. *支撑* **性能代价**　长写事务就可能挡住许多普通查询。
103. *支撑* **版本替代**　保留旧的已提交值以及新的待定值。
104. *核心* **读取选择**　写事务完成前别人读旧值，提交后接下来的查询改读新值。

### 快照隔离与可重复读 {#read-8-16}

[回看原文 · 快照隔离与可重复读](https://ddia.vonng.com/ch8/#sec_transactions_snapshot_isolation)
{.study-source}

105. *支撑* **[图 8-6](https://ddia.vonng.com/ch8/#fig_transactions_item_many_preceders) · 转账前**　两个账户各有 500 美元，合计 1,000。
106. *支撑* **第一次读取**　Aaliyah 先看收款账户，读到转入前的 500。
107. *支撑* **转账提交**　另一账户转出 100，两个真实余额变成 600 与 400。
108. *支撑* **第二次读取**　此时读付款账户得到 400。
109. *核心* **错觉**　合计只有 900，因为把转账前的 500 与转账后的 400 相加。
110. *支撑* **判别**　两次查询各自只看了已提交的钱数。
111. *支撑* **再看一次**　重读收款账户会得到 600，能观察到不可重复读。
112. *支撑* **与分片区别**　这里的偏差涉及时间，上一章的偏斜涉及负载。
113. *支撑* **备份影响**　拷贝整库需要时间，混合状态恢复后会成为持续错误。
114. *支撑* **分析影响**　报表或完整性检查可能错误地认定少了钱。
115. *核心* **快照做法**　同一事务始终看同一观察点，转账两侧一起出现。
116. *支撑* **并发好处**　即使读很久，其他事务还可以继续修改当前数据。

### 多版本并发控制（MVCC） {#read-8-17}

[回看原文 · 多版本并发控制（MVCC）](https://ddia.vonng.com/ch8/#sec_transactions_snapshot_impl)
{.study-source}

117. *支撑* **核心收益**　普通快照读不必阻挡写入，写入也不必挡住普通快照读。
118. *支撑* **写写冲突**　改同一行的不同事务仍可能需要写锁。
119. *支撑* **历史需求**　一个旧快照存在多久，相关旧版本就可能要保留多久。
120. *核心* **[图 8-7](https://ddia.vonng.com/ch8/#fig_transactions_mvcc) · 两行余额**　在 PostgreSQL 的示意中，事务 13 把账户二从 500 改成 400。
121. *支撑* **旧行**　为 500 所在行记下删除事务 13。
122. *支撑* **新行**　为 400 所在行记下插入事务 13。
123. *支撑* **标记字段**　`inserted_by` 记下谁创建了该版本，`deleted_by` 记下谁删除了它。
124. *支撑* **版本关系**　同一逻辑行的多个版本可通过链表相连。
125. *支撑* **版本转换**　一次更新在这个模型里表现为旧版删除和新版插入。
126. *支撑* **回收条件**　确认没有仍在使用旧版的事务后，才能清除它。

### 观察一致快照的可见性规则 {#read-8-18}

[回看原文 · 观察一致快照的可见性规则](https://ddia.vonng.com/ch8/#sec_transactions_mvcc_visibility)
{.study-source}

127. *核心* **建立清单**　快照开始时记下当时尚未完成的其他事务。
128. *支撑* **规则一**　清单里的事务即使随后提交，也不进入这个快照。
129. *支撑* **规则二**　在快照之后开始的事务产生的版本不应进入。
130. *支撑* **规则三**　其他已经中止的事务也不能贡献结果。
131. *支撑* **插入判断**　创建这一行的事务在观察点必须已经提交。
132. *支撑* **删除判断**　删除尚不可见时，旧行依然有效。
133. *支撑* **事务12**　看不到事务 13 对旧余额的删除，因此 500 仍在。
134. *支撑* **新行判断**　同样看不到事务 13 插入的 400。
135. *支撑* **一致结果**　同时检查创建和删除，恰好得到正确的那一版。
136. *支撑* **长事务代价**　长期持有旧快照会延缓旧版本回收。

### 索引与快照隔离 {#read-8-19}

[回看原文 · 索引与快照隔离](https://ddia.vonng.com/ch8/#indexes-and-snapshot-isolation)
{.study-source}

137. *支撑* **普通索引**　可以让索引指向多个版本，再过滤掉不可见的版本。
138. *支撑* **清理配合**　旧数据回收时对应的索引入口也要处理。
139. *支撑* **性能细节**　同一记录版本的存储距离等因素会影响查询。
140. *背景* **另一条路**　CouchDB、Datomic、LMDB 等利用不可变结构。
141. *支撑* **树路径更新**　修改叶子时复制通往它的必要节点。
142. *核心* **快照入口**　不同事务从各自对应的树根出发，就能遍历各自的历史状态。
143. *支撑* **后续工作**　旧树和共享页面仍需后台清理。

### 快照隔离、可重复读和命名混淆 {#read-8-20}

[回看原文 · 快照隔离、可重复读和命名混淆](https://ddia.vonng.com/ch8/#snapshot-isolation-repeatable-read-and-naming-confusion)
{.study-source}

144. *支撑* **机制与结果**　MVCC 能用于实现不同隔离级别。
145. *支撑* **语句边界**　读已提交可在每条语句开始时另取快照。
146. *支撑* **事务边界**　快照隔离通常让整笔事务共享一份快照。
147. *背景* **历史错位**　SQL 标准形成时对后来常见的快照行为描述有限。
148. *支撑* **产品差异**　PostgreSQL 的可重复读与 Oracle、MySQL 中相近名称不能只按字面比较。
149. *核心* **核实方法**　按产品版本和具体异常检查承诺。

### 防止丢失更新 {#read-8-21}

[回看原文 · 防止丢失更新](https://ddia.vonng.com/ch8/#sec_transactions_lost_update)
{.study-source}

150. *核心* **冲突路径**　两人读到同一版，各自修改，再把各自的完整结果写回。
151. *支撑* **计数器**　后写的客户端没有把前一次递增计入。
152. *支撑* **复杂对象**　两人改 JSON 的不同字段也可能互相覆盖。
153. *支撑* **协作编辑**　两人保存整页维基时可能只留下最后那一份。
154. *支撑* **风险判断**　关键在于写入是否用了已经过期的前提。

### 原子写操作 {#read-8-22}

[回看原文 · 原子写操作](https://ddia.vonng.com/ch8/#atomic-write-operations)
{.study-source}

155. *支撑* **计数语句**　让数据库执行 value = value + 1，在真正修改时取当前值。
156. *支撑* **嵌套数据**　MongoDB 可修改文档中的部分字段。
157. *支撑* **集合操作**　Redis 等支持在服务器端直接改变数据结构。
158. *支撑* **实现方式**　读改写期间持有独占权，或者交由单线程排队执行。
159. *支撑* **能力边界**　任意维基编辑不容易表达为一个内置原子操作。
160. *支撑* **框架风险**　ORM 可能把本来一步可做的事情拆回读取和覆盖。

### 显式锁定 {#read-8-23}

[回看原文 · 显式锁定](https://ddia.vonng.com/ch8/#explicit-locking)
{.study-source}

161. *核心* **[示例 8-1](https://ddia.vonng.com/ch8/#fig_transactions_select_for_update) · 锁住棋子**　查找对局 222 里名为 robot 的棋子并要求 FOR UPDATE。
162. *支撑* **先后顺序**　锁定后才根据当前局面判断这一步是否合法。
163. *支撑* **动作**　执行示例中对编号 1234 的位置更新，把它移动到 c4。
164. *支撑* **结束**　提交后其他等待者才能继续相冲突的修改。
165. *支撑* **覆盖要求**　所有会发生冲突的修改路径都要配合。
166. *支撑* **新风险**　一次锁多个对象时可能形成循环等待。

### 自动检测丢失更新 {#read-8-24}

[回看原文 · 自动检测丢失更新](https://ddia.vonng.com/ch8/#automatically-detecting-lost-updates)
{.study-source}

167. *支撑* **自动路线**　数据库可允许先并行执行，检测到更新冲突时中止一方。
168. *支撑* **实现差异**　PostgreSQL 可重复读、Oracle 可串行化和 SQL Server 快照隔离有相应检测，MySQL InnoDB 的可重复读并不等同。
169. *支撑* **优势**　不必要求开发者在每个入口都写出显式锁。
170. *核心* **应用责任**　捕获中止并从头重试，不能只重新发送旧结果。

### 条件写入（比较并设置） {#read-8-25}

[回看原文 · 条件写入（比较并设置）](https://ddia.vonng.com/ch8/#sec_transactions_compare_and_set)
{.study-source}

171. *支撑* **维基例子**　更新页面 1234 时同时要求内容仍等于自己曾读到的旧内容。
172. *支撑* **通过检查**　没有别人改动时替换为新内容。
173. *支撑* **检查失败**　没有改到目标行，应用需要合并或重试。
174. *核心* **版本陷阱**　验证条件必须针对需要替换的当前版本，不能只对旧快照验证。
175. *支撑* **实现核对**　数据库对 UPDATE 和 DELETE 条件采用何种可见性规则会影响正确性。

### 冲突解决与复制 {#read-8-26}

[回看原文 · 冲突解决与复制](https://ddia.vonng.com/ch8/#conflict-resolution-and-replication)
{.study-source}

176. *支撑* **单一裁决**　依赖锁或比较并设置时需要一个能代表当前状态的决定。
177. *支撑* **多处写入**　多主或无主复制可能在不同地方分别通过本地判断。
178. *支撑* **并发保留**　保存多个兄弟值，随后由应用或规则合并。
179. *支撑* **相对更新**　可交换的增量更容易把双方变化都保留下来。
180. *支撑* **LWW风险**　直接选一个时间戳最大的结果可能丢掉另一次已确认更新。

### 写偏差与幻读 {#read-8-27}

[回看原文 · 写偏差与幻读](https://ddia.vonng.com/ch8/#sec_transactions_write_skew)
{.study-source}

181. *支撑* **[图 8-8](https://ddia.vonng.com/ch8/#fig_transactions_write_skew) · 起始班次**　当前只有两位医生值班。
182. *支撑* **退出条件**　自己请假前至少应当看到两个人在岗。
183. *支撑* **第一份观察**　Aaliyah 看见两人，决定请假。
184. *支撑* **第二份观察**　Bryce 也看见两人，同样决定请假。
185. *支撑* **不同写入**　两人分别修改自己的值班行。
186. *核心* **最终状态**　两笔都提交就只剩零人。
187. *支撑* **串行检验**　若任何一人先完成，后一人只能看到一人，必须留下。

### 写偏差的特征 {#read-8-28}

[回看原文 · 写偏差的特征](https://ddia.vonng.com/ch8/#characterizing-write-skew)
{.study-source}

188. *支撑* **共同模式**　两笔事务读到交叠的数据，再各自更新其中一部分。
189. *支撑* **同一行**　若最后争写同一个对象，可能表现为丢失更新。
190. *支撑* **不同行**　即使写集合没有交集，仍可能使彼此的读前提失效。
191. *支撑* **单行操作局限**　原子修改本人状态不能保证另一位继续值班。
192. *支撑* **检测局限**　防止丢失更新的机制未必检查跨行依赖。
193. *支撑* **约束局限**　最少留一人的条件比单行字段检查复杂。
194. *核心* **显式保护**　查询时锁定该班次所有相关值班行。
195. *支撑* **重新判断**　等待结束后，用受到保护的结果决定能否退出。
196. *支撑* **一般办法**　若可用，可采用真正的可串行化隔离。

### 写偏差的更多例子 {#read-8-29}

[回看原文 · 写偏差的更多例子](https://ddia.vonng.com/ch8/#more-examples-of-write-skew)
{.study-source}

197. *支撑* **会议室规则**　同一间房的使用时段不能重叠。
198. *支撑* **[示例 8-2](https://ddia.vonng.com/ch8/#fig_transactions_meeting_rooms) · 先查后订**　房间 123、用户 666 这笔预订，先数重叠记录再决定是否插入。
199. *支撑* **相交判定**　要找结束晚于 12 点且开始早于 13 点的已有预订。
200. *支撑* **边界**　相邻预订刚好在 12 点结束就不占用 12 点后的时段。
201. *支撑* **并发插入**　两人都查出 123 号房空闲，即可分别新增一笔冲突预订。
202. *支撑* **棋盘例子**　锁住要移动的棋子并不能保证目标位置没有其他棋子进入。
203. *支撑* **用户名例子**　两位用户都发现某个名字尚未注册。
204. *支撑* **资金例子**　两笔消费各自检查可用金额都没超限，合起来可能为负。
205. *支撑* **顺序变体**　可以先插入暂定支出再汇总检查，仍可能见不到另一笔未提交支出。

### 导致写偏差的幻读 {#read-8-30}

[回看原文 · 导致写偏差的幻读](https://ddia.vonng.com/ch8/#sec_transactions_phantom)
{.study-source}

206. *支撑* **共同第一步**　搜索满足条件的行，例如冲突预订。
207. *支撑* **第二步**　根据返回的行数或金额决定能否继续。
208. *支撑* **第三步**　执行插入、更新或删除。
209. *核心* **危险联系**　自己的写入改变了另一笔事务作决定时所查的条件。
210. *支撑* **值班例子**　先前返回的医生行实际存在，可以锁定。
211. *支撑* **预订例子**　查无冲突时没有现有的预订行可供锁定。
212. *支撑* **快照局限**　稳定快照能让同一只读事务重复查询时保持结果，却可能掩盖并发新增。
213. *支撑* **后果**　两笔基于旧条件的写入都成功，便出现写偏差。

### 物化冲突 {#read-8-31}

[回看原文 · 物化冲突](https://ddia.vonng.com/ch8/#materializing-conflicts)
{.study-source}

214. *支撑* **建表**　按每个房间每 15 分钟一行，预先创建未来六个月的时段。
215. *支撑* **定位**　预订一小时，要找出覆盖这一小时的时段。
216. *支撑* **锁定**　在这些已有行上执行 FOR UPDATE。
217. *支撑* **重新检查**　拿到锁后检查已有预订，再决定是否插入。
218. *核心* **效果**　即使原本没有预订，潜在冲突者也会争用同一批时段行。
219. *支撑* **代价**　数据模型要专门容纳并发控制所需的对象，可串行化往往更直接。

### 可串行化 {#read-8-32}

[回看原文 · 可串行化](https://ddia.vonng.com/ch8/#sec_transactions_serializability)
{.study-source}

220. *支撑* **选择困难**　弱隔离的名称不足以准确描述所有异常。
221. *支撑* **代码困难**　单看一笔事务很难判断它与其他入口交错后会怎样。
222. *支撑* **测试困难**　普通测试很难穷尽不同的时序。
223. *核心* **可串行化要求**　成功提交的并发历史应能解释为某种串行顺序。
224. *支撑* **路径一**　真的每次只运行一个事务。
225. *支撑* **路径二**　用两阶段锁定排除不安全交错。
226. *支撑* **路径三**　先在快照上并发执行，再检查潜在冲突。

### 实际串行执行 {#read-8-33}

[回看原文 · 实际串行执行](https://ddia.vonng.com/ch8/#sec_transactions_serial)
{.study-source}

227. *支撑* **直接思路**　在一个执行线程上一次处理一笔事务。
228. *支撑* **历史取舍**　早年磁盘等待很长，需要并发去利用 CPU。
229. *支撑* **条件变化**　内存价格下降，许多活跃数据可以常驻内存。
230. *支撑* **负载分化**　在线事务通常短，长时间分析可分开考虑。
231. *背景* **实例**　VoltDB、H-Store、Redis、Datomic 等采用过串行执行思想。
232. *核心* **性能来源**　避免并发控制开销有时比增加线程更有利。
233. *支撑* **上限**　单线程能用的计算能力有限。

### 将事务封装在存储过程中 {#read-8-34}

[回看原文 · 将事务封装在存储过程中](https://ddia.vonng.com/ch8/#encapsulating-transactions-in-stored-procedures)
{.study-source}

234. *支撑* **人类等待**　用户作决定可能需要很久，事务不能长时间占住执行位置。
235. *支撑* **请求范围**　常见 Web 程序会在单个请求内部完成数据库事务。
236. *支撑* **机器等待**　即使没有人参与，逐条调用也要反复跨网络。
237. *支撑* **[图 8-9](https://ddia.vonng.com/ch8/#fig_transactions_stored_proc) · 左侧**　应用先查值班人数，等结果传回才发下一步。
238. *支撑* **右侧**　应用把参数和完整逻辑一次交给数据库。
239. *核心* **串行收益**　单线程不再在每一步等远端应用答复。

### 存储过程的利弊 {#read-8-35}

[回看原文 · 存储过程的利弊](https://ddia.vonng.com/ch8/#sec_transactions_stored_proc_tradeoffs)
{.study-source}

240. *背景* **语言分歧**　Oracle 的 PL/SQL、SQL Server 的 T-SQL 与 PostgreSQL 的 PL/pgSQL 各有差异。
241. *支撑* **工程负担**　数据库内的逻辑也要进行版本管理、测试和部署。
242. *支撑* **资源争用**　一段耗尽 CPU 或内存的过程会拖累共享数据库的许多应用。
243. *支撑* **隔离需求**　多租户运行自定义过程时还涉及执行环境隔离。
244. *支撑* **语言选择**　新一些的系统允许 Java、Groovy、Clojure 或 Lua 等语言。
245. *核心* **运行优势**　内存配合存储过程使短事务可以快速跑完。
246. *支撑* **副本应用**　VoltDB 可在各副本按同一顺序调用过程。
247. *支撑* **前提**　随机和时间等不确定输入必须得到一致处理。

### 分片 {#read-8-36}

[回看原文 · 分片](https://ddia.vonng.com/ch8/#sharding)
{.study-source}

248. *支撑* **扩展办法**　每片拥有自己的执行线程，互不涉及的事务可以并行。
249. *支撑* **键选择**　分区键决定哪些读写能留在同一片。
250. *支撑* **多片协调**　涉及几片时必须让有关执行线程协调。
251. *背景* **性能实例**　原文引用 VoltDB 跨片写入约每秒 1,000 次的报告。
252. *支撑* **数字条件**　这一历史测量不能直接套到其他实现或今天的工作负载。
253. *核心* **应用影响**　能否把相关数据放一起决定串行方案的可扩展性。

### 串行执行总结 {#read-8-37}

[回看原文 · 串行执行总结](https://ddia.vonng.com/ch8/#summary-of-serial-execution)
{.study-source}

254. *支撑* **短小条件**　单个慢事务会推迟队列里后面所有工作。
255. *支撑* **驻留条件**　常用数据最好能放在内存中，避免长时间磁盘等待。
256. *支撑* **吞吐条件**　单核足够或能把工作分到彼此独立的片。
257. *支撑* **跨片条件**　需要协调的交易必须少到系统能够承受。

### 两阶段锁定（2PL） {#read-8-38}

[回看原文 · 两阶段锁定（2PL）](https://ddia.vonng.com/ch8/#sec_transactions_2pl)
{.study-source}

258. *背景* **历史**　两阶段锁定长期是实现可串行化的主要做法。
259. *核心* **读限制写**　事务读过的数据在它结束前不能被别人随意改写。
260. *支撑* **写限制读**　写入者结束前，冲突读者不能直接访问修改中的数据。
261. *支撑* **写限制写**　同一对象不能同时由两位持有者独占修改。
262. *支撑* **与快照对照**　这里读写互相等待，普通快照读则可利用旧版本。
263. *支撑* **名称辨别**　2PL 讨论隔离，2PC 讨论跨节点提交。

### 两阶段锁定的实现 {#read-8-39}

[回看原文 · 两阶段锁定的实现](https://ddia.vonng.com/ch8/#implementation-of-two-phase-locking)
{.study-source}

264. *支撑* **读入场**　读前请求共享锁。
265. *支撑* **读读相容**　其他共享锁不阻止继续读。
266. *支撑* **写入场**　写前请求独占锁。
267. *支撑* **写入等待**　已有读取者或写入者时需要等待。
268. *支撑* **升级过程**　先读后改时，要等其他共享持有者退出。
269. *支撑* **第一阶段**　执行中逐步取得所需锁。
270. *支撑* **第二阶段**　这里讨论的严格实现到事务结束集中释放。
271. *核心* **死锁检测**　若相互等待形成环，数据库选一笔中止。
272. *支撑* **调用者责任**　收到死锁中止后从头重试。

### 两阶段锁定的性能 {#read-8-40}

[回看原文 · 两阶段锁定的性能](https://ddia.vonng.com/ch8/#performance-of-two-phase-locking)
{.study-source}

273. *支撑* **加锁开销**　每次查找、取得和释放锁都要额外工作。
274. *核心* **等待放大**　长事务占用热点对象时许多后续事务都会排队。
275. *支撑* **大扫描**　扫描一张大表可能挡住大量更新。
276. *支撑* **尾部延迟**　等一笔慢事务结束会让延迟分布更难预测。
277. *支撑* **死锁代价**　中止和重做会消耗已经投入的工作。
278. *支撑* **较弱级别**　仅用锁防脏写时也可能死锁。

### 谓词锁 {#read-8-41}

[回看原文 · 谓词锁](https://ddia.vonng.com/ch8/#predicate-locks)
{.study-source}

279. *支撑* **预订条件**　关注 123 号房在指定小时内的一切冲突记录。
280. *支撑* **读取时**　请求覆盖整个条件的共享保护。
281. *支撑* **写入时**　检查新增、修改或删除是否触及其他事务保护的条件。
282. *支撑* **更新两端**　更新前或更新后的值都可能与受保护范围相交。
283. *核心* **空集也能保护**　即使目前没有一条预订，未来插入仍须遵守该条件。
284. *支撑* **意义**　把两阶段锁定扩展到防止幻读。

### 索引范围锁 {#read-8-42}

[回看原文 · 索引范围锁](https://ddia.vonng.com/ch8/#sec_transactions_2pl_range)
{.study-source}

285. *支撑* **性能原因**　每次修改都检查大量复杂谓词代价很高。
286. *支撑* **放宽条件**　可以锁住一个更大、但更容易判断的集合。
287. *支撑* **房号索引**　直接保护 123 号房对应的范围，可能连其他时段也被挡。
288. *支撑* **时间索引**　保护与 2025 年 1 月 1 日 12 至 13 点有关的时间范围，可能连其他房间也受限。
289. *核心* **取舍**　覆盖所有真正冲突，同时接受一些额外等待。
290. *支撑* **退路**　缺少合适索引时可锁整张表，代价是更少的并行机会。

### 可串行化快照隔离（SSI） {#read-8-43}

[回看原文 · 可串行化快照隔离（SSI）](https://ddia.vonng.com/ch8/#sec_transactions_ssi)
{.study-source}

291. *支撑* **出发点**　串行执行限制并发，两阶段锁定又可能引入大量等待。
292. *核心* **SSI路径**　在快照的基础上跟踪事务之间的依赖，必要时拒绝提交。
293. *背景* **历史**　书中所述的 SSI 研究在 2008 年发表。
294. *背景* **实践**　PostgreSQL 等采用 SSI，其他系统也使用相关的乐观检测思想。

### 悲观并发控制与乐观并发控制 {#read-8-44}

[回看原文 · 悲观并发控制与乐观并发控制](https://ddia.vonng.com/ch8/#pessimistic-versus-optimistic-concurrency-control)
{.study-source}

295. *支撑* **锁的选择**　可能冲突就先等候，属于悲观路线。
296. *支撑* **串行极端**　无论会不会冲突都轮流执行。
297. *支撑* **乐观路线**　允许并行运行，发现不安全时中止并重试。
298. *支撑* **过载缺点**　大量中止会产生更多工作，进一步加剧冲突。
299. *支撑* **资源条件**　负载有余量且冲突少时，避免阻塞很有吸引力。
300. *核心* **关键增量**　在快照隔离之上辨认可能破坏串行等价的事务组合。

### 基于过时前提的决策 {#read-8-45}

[回看原文 · 基于过时前提的决策](https://ddia.vonng.com/ch8/#decisions-based-on-an-outdated-premise)
{.study-source}

301. *支撑* **应用所知**　医生程序明白自己退出取决于还有谁值班。
302. *支撑* **数据库所知**　数据库看得见查询和修改，却不知道应用为何这样决定。
303. *支撑* **检测方向一**　读的时候已有尚未提交、被快照忽略的修改。
304. *支撑* **检测方向二**　读完以后，另一个事务才发出会改变该读结果的写入。
305. *核心* **共同目标**　跟踪读和写之间的联系，判断哪些事务不能一起提交。

### 检测陈旧的 MVCC 读取 {#read-8-46}

[回看原文 · 检测陈旧的 MVCC 读取](https://ddia.vonng.com/ch8/#detecting-stale-mvcc-reads)
{.study-source}

306. *支撑* **[图 8-10](https://ddia.vonng.com/ch8/#fig_transactions_detect_mvcc) · 先写后读**　事务 42 已修改 Aaliyah 的值班状态，暂未提交。
307. *支撑* **读者43**　快照规则让 43 忽略该修改，仍将她算为在岗。
308. *支撑* **变化点**　43 准备提交前，42 已经提交。
309. *核心* **检测线索**　记录读取时由于其他事务仍活跃而忽略了哪些变化。
310. *支撑* **推迟判断**　写入者有可能最终回滚，届时旧前提并没有失效。
311. *支撑* **只读可能**　读取者可能根本不根据前提写入，不能仅因看见旧版就认定本例写偏差会发生。
312. *支撑* **权衡**　到提交时检查更多信息能减少无谓中止。

### 检测影响先前读取的写入 {#read-8-47}

[回看原文 · 检测影响先前读取的写入](https://ddia.vonng.com/ch8/#sec_detecting_writes_affect_reads)
{.study-source}

313. *支撑* **[图 8-11](https://ddia.vonng.com/ch8/#fig_transactions_detect_index_range) · 先读后写**　事务 42 和 43 先查询班次 1234 的在岗医生。
314. *支撑* **标记位置**　可以在班次索引的 1234 项上登记两笔读取。
315. *支撑* **无索引时**　可以退到较粗的范围记录读取。
316. *支撑* **写时检查**　修改值班记录时查看哪些事务读过受影响的数据。
317. *支撑* **双向影响**　42 的修改推翻 43 的前提，43 的修改也影响 42。
318. *支撑* **先提交者**　图中 42 先获得提交许可。
319. *核心* **后提交者**　43 再尝试提交就会使两笔请假同时成立，因此在示例中被中止。
320. *支撑* **重试结果**　重新查询时 43 能看见只剩一人在岗。

### 可串行化快照隔离的性能 {#read-8-48}

[回看原文 · 可串行化快照隔离的性能](https://ddia.vonng.com/ch8/#performance-of-serializable-snapshot-isolation)
{.study-source}

321. *支撑* **精细记录**　更精确地跟踪读写关系可减少不必要的中止。
322. *支撑* **资源成本**　细粒度记录会占用更多内存和处理时间。
323. *支撑* **粗粒度记录**　过于宽泛的标记可能把无关操作也算作冲突。
324. *支撑* **依赖判断**　有冲突的两个操作有时仍能安排安全次序。
325. *支撑* **相比锁定**　普通读写间减少了等待，对长时间只读分析有帮助。
326. *支撑* **相比单线程**　多个核心可同时处理独立事务。
327. *核心* **性能关口**　冲突频繁或写事务很长时，反复中止会吞掉并发收益。

### 分布式事务 {#read-8-49}

[回看原文 · 分布式事务](https://ddia.vonng.com/ch8/#sec_transactions_distributed)
{.study-source}

328. *支撑* **转向原子性**　之前解决了事务可观察到什么，现在关心各处分开失败怎么办。
329. *支撑* **单节点决定**　在一台机器上可以用提交记录是否已写入持久存储界定结果。
330. *支撑* **恢复依据**　崩溃后按本地日志判定事务是否提交。
331. *核心* **[图 8-12](https://ddia.vonng.com/ch8/#fig_transactions_non_atomic) · 独立提交**　把 COMMIT 分别送到两个节点，一台可能完成，另一台失败。
332. *支撑* **约束原因**　某个参与者单独发现约束不满足。
333. *支撑* **网络原因**　一条提交消息可能没有送到。
334. *支撑* **机器原因**　一台机器在写完提交记录前失效。
335. *支撑* **不可简单撤回**　已提交结果可能已被其他事务看到和使用。
336. *支撑* **共同要求**　提交前先确保所有参与者都能接受同一个决定。

### 两阶段提交（2PC） {#read-8-50}

[回看原文 · 两阶段提交（2PC）](https://ddia.vonng.com/ch8/#sec_transactions_2pc)
{.study-source}

337. *支撑* **[图 8-13](https://ddia.vonng.com/ch8/#fig_transactions_two_phase_commit) · 成功路线**　应用先在参与的各个数据库内执行本地读写。
338. *支撑* **协调来源**　协调者可能是应用库，也可能是独立服务。
339. *支撑* **第一阶段**　协调者向每个参与者发送 prepare 请求。
340. *支撑* **投票**　每一方需要明确回答能否保证将来提交。
341. *核心* **通过条件**　全部答应后才允许决定提交。
342. *支撑* **否决条件**　任何一方拒绝，协调者就不能决定提交。
343. *支撑* **第二阶段**　协调者把最终决定通知每个参与者。
344. *背景* **婚礼类比**　分开理解个人承诺和主持人作出的共同宣告。

### 系统承诺 {#read-8-51}

[回看原文 · 系统承诺](https://ddia.vonng.com/ch8/#a-system-of-promises)
{.study-source}

345. *支撑* **启动**　协调者先向应用分配全局编号。
346. *支撑* **关联**　应用在各参与者执行带相同编号的本地工作。
347. *支撑* **准备失败**　若必要响应缺失，尚未决定提交的协调者可选择中止。
348. *支撑* **先排除风险**　参与者在答应前完成约束检查并准备好后续提交需要的资源。
349. *支撑* **落盘准备**　必要记录应当能经受该参与者随后的崩溃。
350. *核心* **第一层承诺**　投票同意之后，参与者不能再因本地超时随意反悔。
351. *核心* **第二层承诺**　协调者先持久保存最终决定，再向外分发。
352. *支撑* **丢失回复**　决定后通知未送达，就不断重试同一个决定。
353. *支撑* **失败边界**　决定前可以选择中止，决定提交后必须把它完成。

### 协调者失效 {#read-8-52}

[回看原文 · 协调者失效](https://ddia.vonng.com/ch8/#coordinator-failure)
{.study-source}

354. *支撑* **准备之前**　若协调者在征询之前失效，尚未承诺的参与者可中止本地工作。
355. *核心* **[图 8-14](https://ddia.vonng.com/ch8/#fig_transactions_2pc_crash) · 无法判断**　数据库一已经投同意票，却收不到最后通知。
356. *支撑* **可能历史一**　另一位参与者拒绝，协调者决定中止。
357. *支撑* **可能历史二**　所有人同意，协调者已通知另一方提交。
358. *支撑* **局部视角**　两种情况在数据库一看来都是收不到回答。
359. *支撑* **超时限制**　等再久也不能凭超时判断是哪一种。
360. *支撑* **恢复步骤**　查协调者的持久记录，对已作出的决定继续分发。
361. *支撑* **未定结果**　协调者恢复后如果尚未形成提交决定，可以按协议中止。

### 三阶段提交 {#read-8-53}

[回看原文 · 三阶段提交](https://ddia.vonng.com/ch8/#three-phase-commit)
{.study-source}

362. *支撑* **改进目标**　传统 2PC 有等待协调者的阻塞窗口。
363. *核心* **隐藏假设**　3PC 需要对网络延迟和节点响应时间作上界假设。
364. *支撑* **现实困难**　长时间暂停和不可预测的网络延迟可能破坏条件。
365. *支撑* **另一方向**　让协调者的状态可以容错复制，在故障后接管。

### 跨不同系统的分布式事务 {#read-8-54}

[回看原文 · 跨不同系统的分布式事务](https://ddia.vonng.com/ch8/#sec_transactions_xa)
{.study-source}

366. *支撑* **成本来源**　额外的持久写入、网络轮次和锁等待都会影响性能。
367. *核心* **内部分布**　同一产品能共同设计复制、隔离与提交。
368. *支撑* **外部组合**　数据库和消息队列若来自不同厂商，就需要通用接口。
369. *支撑* **能力边界**　通用协议常受各参与者都能支持的功能限制。
370. *支撑* **评价方法**　某个异构实现的性能问题不能代表所有分布式事务。

### 恰好一次消息处理 {#read-8-55}

[回看原文 · 恰好一次消息处理](https://ddia.vonng.com/ch8/#sec_transactions_exactly_once)
{.study-source}

371. *支撑* **组合目标**　处理一条消息后既要写入数据库，也要向代理确认。
372. *支撑* **一起提交**　确认与数据库修改加入同一事务。
373. *支撑* **一起中止**　任一方失败就撤回修改，代理之后仍能重投。
374. *核心* **覆盖边界**　能纳入同一原子提交的资源才获得这层保证。
375. *支撑* **外部例子**　发送一封邮件等非参与操作可能已经发生，无法随决策撤回。

### XA 事务 {#read-8-56}

[回看原文 · XA 事务](https://ddia.vonng.com/ch8/#xa-transactions)
{.study-source}

376. *背景* **适用对象**　PostgreSQL、MySQL、Db2 等数据库和一些消息代理支持 XA。
377. *核心* **位置**　XA 规定协调者调用资源管理器的接口，各驱动仍可使用自己的网络协议。
378. *支撑* **驱动作用**　把应用通过接口发出的操作送往各自服务。
379. *支撑* **编号关联**　协调者跟踪哪些资源参与了同一笔事务。
380. *支撑* **提交协调**　调用驱动准备，再按投票通知结果。
381. *支撑* **本地日志**　协调者通常需要保存事务结果以应对进程崩溃。
382. *支撑* **恢复责任**　重启时必须能取回相关记录并解决存疑分支。

### 存疑时持有锁 {#read-8-57}

[回看原文 · 存疑时持有锁](https://ddia.vonng.com/ch8/#holding-locks-while-in-doubt)
{.study-source}

383. *支撑* **锁的来源**　数据库用写锁防止脏写，有些隔离实现还持有读锁。
384. *核心* **不可早放**　还没决定是否提交时就允许别人改写会破坏承诺。
385. *支撑* **时间案例**　如果协调者重启花 20 分钟，相关数据也可能一直被锁住。
386. *支撑* **传播影响**　即使其他节点运行良好，依赖相同数据的后续事务也会堵住。

### 从协调者失效中恢复 {#read-8-58}

[回看原文 · 从协调者失效中恢复](https://ddia.vonng.com/ch8/#recovering-from-coordinator-failure)
{.study-source}

387. *支撑* **正常恢复**　重启后的协调者从日志中找到并重发最终决定。
388. *支撑* **失去记录**　日志丢失或恢复过程出错可能使事务长期孤立。
389. *支撑* **重启无效**　参与者恢复后仍须遵守此前已经落盘的准备承诺。
390. *支撑* **人工检查**　管理员需要查找各系统中同一事务的状态。
391. *核心* **最后风险**　强行提交或中止虽然能放开锁，却可能让各方结果不一致。

### XA 事务的问题 {#read-8-59}

[回看原文 · XA 事务的问题](https://ddia.vonng.com/ch8/#problems-with-xa-transactions)
{.study-source}

392. *支撑* **协调瓶颈**　单节点协调者的失效会连带影响各资源。
393. *支撑* **状态迁移**　若协调者嵌在应用里，原本方便替换的进程要保留日志。
394. *支撑* **流程问题**　即使复制协调状态，驱动事务的应用如果崩溃也可能失去执行进度。
395. *支撑* **恢复思路**　让流程可重启或复制，联系第 5 章的持久工作流。
396. *核心* **互操作代价**　为兼容不同资源，很难统一采用专用并发控制与恢复优化。

### 数据库内部的分布式事务 {#read-8-60}

[回看原文 · 数据库内部的分布式事务](https://ddia.vonng.com/ch8/#sec_transactions_internal)
{.study-source}

397. *支撑* **统一设计**　同一产品可以改变参与者与协调者之间的协作方式。
398. *支撑* **接管能力**　主协调者故障时由另一台接替。
399. *支撑* **减少中间环节**　允许协调者和分片直接通信。
400. *支撑* **分片复制**　单台数据节点故障不必立即导致整笔事务失败。
401. *支撑* **隔离配合**　提交过程可与分布式并发控制一并优化。
402. *支撑* **共识作用**　协调状态和数据分片都可通过共识保留可恢复的历史。
403. *核心* **检查两项**　即使多片一起提交，仍要另问提供何种隔离级别。

### 再谈恰好一次消息处理 {#read-8-61}

[回看原文 · 再谈恰好一次消息处理](https://ddia.vonng.com/ch8/#exactly-once-message-processing-revisited)
{.study-source}

404. *核心* **替代路线**　给每条消息一个稳定 ID，利用数据库事务让重复处理没有额外效果。
405. *支撑* **检查**　事务中查看这个编号是否已经生效。
406. *支撑* **首次处理**　若未处理，将唯一编号和业务结果放进同一事务，避免并发重复登记。
407. *支撑* **已处理**　发现编号已有记录就跳过实际业务修改。
408. *支撑* **确认顺序**　先等数据库提交成功，再向消息代理确认。
409. *支撑* **清理条件**　书中在代理确认后保证不再重投的前提下，允许另开事务删除旧 ID。
410. *支撑* **崩溃点一**　提交前崩溃，数据库撤回工作，代理重新投递时可正常处理。
411. *核心* **崩溃点二**　提交后确认前崩溃，重投时利用已有编号跳过。
412. *支撑* **崩溃点三**　确认后清理前崩溃，只留下多余的旧标记。
413. *支撑* **限制**　业务修改与去重记录必须能共同提交，外部动作仍需另外考虑。

### 总结 {#read-8-62}

[回看原文 · 总结](https://ddia.vonng.com/ch8/#summary)
{.study-source}

414. *核心* **[表 8-1](https://ddia.vonng.com/ch8/#ch_transactions_isolation_levels) · 先看列**　逐列检查脏读、读偏差、幻读、丢失更新和写偏差。
415. *支撑* **读未提交**　表中五类问题都可能出现。
416. *支撑* **读已提交**　排除表中的脏读，仍允许跨语句读偏差等问题。
417. *支撑* **快照隔离**　读者看到稳定集合，是否检测丢失更新要看实现，写偏差依然可能发生。
418. *支撑* **可串行化**　表中列出的五类异常都应被排除。
419. *支撑* **脏写补读**　该表没有单列脏写，需回到读已提交小节看。
420. *核心* **适用范围**　关系库的例子也能用来检查文档、键值和其他存储系统相似的并发行为。

## 四、逻辑关系 {#relations}

**事务边界与 ACID**

- 操作可能在任一步失败 `--因果-->` 应用需要明确能否整体撤回
- 弱化数据库保证 `--因果-->` 部分错误处理责任回到调用方
- 写入中途失败 `--因果-->` 中止本次事务 `--因果-->` 撤销本次已做的修改
- 业务定义不变式 `--递进-->` 把可表达的部分声明为约束 `--递进-->` 事务代码维护其余规则
- 读到同一旧值 `--因果-->` 各自加一 `--因果-->` 第二次写回抹掉第一次效果
- 中止时撤回 `--对比-->` 提交后保留

**单对象、跨对象与中止**

- 别人读到半套结果 `--对比-->` 故障后永久留下半套结果
- 传到一半断线 `--并列-->` 写盘期间断电 `--并列-->` 读写同时发生
- 明确中止后可以重算 `--对比-->` 提交回执丢失后先判别是否已生效

**读已提交与快照**

- 共享数据且有人修改 `--因果-->` 结果可能依赖调度 `--因果-->` 需要并发控制
- 读取未提交值 `--因果-->` 原写入者回滚 `--因果-->` 依赖这笔数据的操作也要撤回
- 覆盖未提交修改是脏写 `--对比-->` 用旧计算结果覆盖已提交更新也可能出错
- 读者等写者释放锁 `--对比-->` 读者先读取旧的已提交版本
- 读取转入前500 `--递进-->` 转账提交 `--递进-->` 读取转出后400 `--递进-->` 错误相加只剩900

**多版本与可见性**

- 保留多个版本 `--因果-->` 读者各选自己可见的一版 `--因果-->` 读写减少相互等待
- 创建对快照可见 `--并列-->` 删除对快照不可见 `--因果-->` 该行可读
- 索引指向多版后逐一判断 `--对比-->` 不同树根直接代表不同快照
- 每条语句一份视图 `--对比-->` 整笔事务共用一份视图

**丢失更新与条件写入**

- 先读再由客户端计算 `--对比-->` 由数据库直接执行相对修改
- 先取得行锁 `--递进-->` 核对游戏状态 `--递进-->` 移动棋子 `--递进-->` 提交
- 检测到同一对象被并发改写 `--因果-->` 撤销其中一笔 `--因果-->` 重新读取计算
- 多地分别允许写入 `--因果-->` 本地检查无法覆盖全局 `--因果-->` 要合并并发版本

**写偏差、幻读与约束**

- 两人都读到两人在岗 `--因果-->` 各改自己的记录 `--因果-->` 无人值班
- 锁住自己准备写的行 `--对比-->` 保护整项决策所依赖的行
- 预订时段冲突 `--并列-->` 棋子目标重合 `--并列-->` 同名注册 `--并列-->` 支出总额超限
- 查询为空 `--因果-->` 无匹配行可加普通行锁 `--因果-->` 两边都插入
- 不存在的冲突预订 `--递进-->` 预先存在的时段行 `--递进-->` 可争用的锁

**串行执行与存储过程**

- 实际排队 `--并列-->` 提前用锁拦住 `--并列-->` 提交时检查冲突
- 数据常驻内存 `--并列-->` 事务短小 `--因果-->` 逐笔执行也可能有高吞吐
- 多次交互累积等待 `--对比-->` 一次调用在库内完成判断
- 相同初态 `--并列-->` 相同调用次序 `--并列-->` 确定性逻辑 `--因果-->` 副本结果相同
- 事务限制在单片 `--因果-->` 各片独立排队 `--因果-->` 不同片可以并行

**两阶段锁定**

- 两阶段锁定协调访问 `--对比-->` 两阶段提交协调最终决定
- 持有甲等待乙 `--并列-->` 持有乙等待甲 `--因果-->` 死锁 `--因果-->` 中止一方
- 长事务持有锁 `--因果-->` 大量请求排队 `--因果-->` 尾延迟上升
- 保护一条现有记录 `--对比-->` 保护符合条件的当前及未来记录
- 放大受保护范围 `--因果-->` 冲突判断变简单 `--因果-->` 无关事务也可能等待

**SSI 与冲突检测**

- 稳定快照 `--并列-->` 读写冲突检测 `--因果-->` 排除部分普通快照允许的危险交错
- 悲观方法先等待 `--对比-->` 乐观方法先工作再验证
- 读取时已经忽略新版本 `--并列-->` 读取后才出现新写入
- 42 的修改未提交 `--递进-->` 43 按快照读到旧状态 `--递进-->` 42 提交 `--递进-->` 43 的原判断面临检查
- 两笔事务读同一班次 `--递进-->` 各改一人 `--递进-->` 检测相互依赖 `--递进-->` 一笔重试
- 读写记录越精细 `--因果-->` 存储与计算开销增加

**分布式原子提交**

- 一处分片决定提交 `--并列-->` 另一处决定中止 `--因果-->` 出现部分提交
- 征询能否提交 `--递进-->` 收集全部承诺 `--递进-->` 确定并分发最终决定
- 参与者承诺能执行 `--递进-->` 协调者持久记录决定 `--递进-->` 重试发送直到完成
- 同意准备后失联 `--因果-->` 无法排除他处已提交 `--因果-->` 不能自行回滚
- 依赖可靠时间上界 `--对比-->` 通过复制保留可接管的决定

**XA 与消息处理**

- 同一数据库可统一优化 `--对比-->` 跨产品事务要满足共同接口
- 数据库修改与确认共同提交 `--因果-->` 避免只确认没写入或只写入没确认
- 共同协调接口 `--并列-->` 资源各自的通信协议
- 协调者长时间不可用 `--因果-->` 存疑事务继续持锁 `--因果-->` 相关业务停止推进
- 重启参与者会恢复准备状态 `--对比-->` 恢复协调决定才知道怎样结束
- 提交决定可复制 `--并列-->` 参与分片可接管 `--因果-->` 降低单机故障造成的停顿
- 同一事务写入编号与结果 `--递进-->` 数据库提交 `--递进-->` 确认消息 `--递进-->` 在不会重投后清理
- 列出不允许的结果 `--递进-->` 核实隔离与提交范围 `--递进-->` 为中止和重复执行安排恢复

## 五、易混淆点 {#mixups}

**事务边界与 ACID**

1. **已经用了数据库，事务还帮忙做什么？**　它规定多项操作遇到故障或并发时可以观察到哪些结果。 [回看](#read-8-0)
2. **ACID 标签能推出可串行化吗？**　隔离级别需要单独核实，支持事务的产品也可能默认读已提交。 [回看](#read-8-2)
3. **其他人能否看见中间状态也由 A 决定吗？**　那是隔离性的问题，A 说明失败后能否撤回。 [回看](#read-8-3)
4. **数据库提交了一笔写错金额的转账，违反了哪个假设？**　数据库未必知道正确金额，先检查业务规则是否得到表达和执行。 [回看](#read-8-4)
5. **可串行化要求数据库只开一个线程吗？**　只约束可见效果，具体执行可以并发。 [回看](#read-8-5)
6. **写到内存后告诉用户成功，断电还能保证吗？**　要核实有没有其他能覆盖这次断电的持久副本或日志。 [回看](#read-8-6)

**单对象、跨对象与中止**

7. **一批记录一次发给数据库，就自动属于同一个事务吗？**　批量描述如何发送，原子提交需要接口另行保证。 [回看](#read-8-7)
8. **单键 CAS 能直接让两个账户共同提交吗？**　它只比较和替换指定对象，两个独立对象还需要共同的机制。 [回看](#read-8-8)
9. **改成文档数据库就不需要事务了吗？**　涉及多份文档或独立索引时仍要检查共同更新的要求。 [回看](#read-8-9)
10. **遇到任何异常都直接重跑可以吗？**　需要区分暂时冲突、固定错误和提交结果未知，还要检查外部副作用。 [回看](#read-8-10)

**读已提交与快照**

11. **两次读取结果不同就算脏读吗？**　两个版本都已提交时仍能不同，要看读到的那个值当时是否已提交。 [回看](#read-8-12)
12. **禁止脏写能让图 8-1 加两次吗？**　第二人可以等第一人提交后再写入之前算好的同一个值。 [回看](#read-8-14)
13. **读已提交必须让所有读等待写吗？**　可暂时保留旧版本，让读者继续读取。 [回看](#read-8-15)
14. **那消失的 100 美元去了哪里？**　两份完整状态的总额都是 1,000，900 只存在于混用了两个时点的观察中。 [回看](#read-8-16)

**多版本与可见性**

15. **MVCC 让写者之间也完全不用等吗？**　它主要解决读取哪个版本，写同一对象仍要处理写冲突。 [回看](#read-8-17)
16. **只要事务号比我小就能读吗？**　小编号事务在快照建立时可能还没提交，必须结合当时的活动清单判断。 [回看](#read-8-18)
17. **只要数据库使用 MVCC 就有快照隔离吗？**　还要看视图在哪一层建立，语句之间可能重新选版本。 [回看](#read-8-20)

**丢失更新与条件写入**

18. **加一之前已经开了事务，为什么还建议写相对更新？**　弱隔离下两个应用仍能分别读到旧值，一条数据库内的递增可避免这一窗口。 [回看](#read-8-22)
19. **读完算好新位置再锁是否等价？**　锁住之前计算所用的局面可能已经失效，需要在保护范围内重新核对。 [回看](#read-8-23)
20. **用 WHERE 写了旧值比较就肯定安全吗？**　还要看数据库检查的版本以及应用有没有检查实际修改的行数。 [回看](#read-8-25)
21. **每个副本都加了本地锁，怎么还会丢更新？**　两笔请求可能拿到不同机器上的本地锁，彼此根本没有等待。 [回看](#read-8-26)

**写偏差、幻读与约束**

22. **这算丢失更新吗？**　两次请假都保存成功了，问题在于两次修改合在一起破坏了值班约束。 [回看](#read-8-27)
23. **为什么只锁自己的值班记录没用？**　另一个人改的是另一行，两人都能同时取得自己的锁。 [回看](#read-8-28)
24. **先插入再查询就一定避开写偏差吗？**　写入尚未向对方可见时，两边的汇总判断仍可能都通过。 [回看](#read-8-29)
25. **快照下没看到第二次查询多出行，怎么还会出现相关问题？**　快照让读取保持原样，另一笔写入依然可能改变这次决策赖以成立的条件。 [回看](#read-8-30)
26. **时段表中已有四行，代表一小时已经被订走了吗？**　那些行提供锁定位置，实际预订还要查业务记录。 [回看](#read-8-31)

**串行执行与存储过程**

27. **一个线程怎么会快过并发？**　短事务省下的锁和线程协调开销有时超过了并发带来的收益，前提是事务本身很快。 [回看](#read-8-33)
28. **把逻辑写进存储过程就保证可串行化吗？**　它只是减少交互的封装方式，执行器还要提供隔离保证。 [回看](#read-8-35)
29. **混入一个分钟级查询会怎样？**　后续短事务在同一串行队列里也会被它拖住。 [回看](#read-8-37)

**两阶段锁定**

30. **为什么已经拿到共享锁还可能卡住？**　改写前要升级，其他共享锁仍然与独占请求冲突。 [回看](#read-8-39)
31. **查不到行，谓词锁锁在哪里？**　逻辑上保护的是搜索条件，新记录满足它就会遇到冲突。 [回看](#read-8-41)
32. **给预订表加索引为什么会影响并发？**　索引能提供更精确的锁定范围，减少误挡其他事务。 [回看](#read-8-42)

**SSI 与冲突检测**

33. **乐观并发控制一定更快吗？**　高冲突时，已经完成的计算可能一再被撤销和重做。 [回看](#read-8-44)
34. **为什么读到旧版时不立即报错？**　那时修改者可能仍会中止，读者也可能不做任何依赖该值的写入。 [回看](#read-8-46)
35. **登记读痕迹与拿共享锁一样吗？**　这里主要为之后的冲突检查留证据，写入不因出现读标记就必然等待。 [回看](#read-8-47)
36. **检测到一次依赖就必然中止吗？**　存在依赖仍可能找到合法串行顺序，具体实现会检查更完整的关系。 [回看](#read-8-48)

**分布式原子提交**

37. **让已提交的一方再做一次反向更新就等于没发生吗？**　其他客户端可能已经读走并使用了第一次提交的值。 [回看](#read-8-49)
38. **三台参与者两票同意就能提交吗？**　这三台各自负责事务的一部分，需要每个参与者都能履行提交。 [回看](#read-8-50)
39. **为什么不能先发提交再写协调日志？**　一部分人收到提交后协调者若立刻崩溃，恢复时必须知道自己已经作过什么决定。 [回看](#read-8-51)
40. **协调者和参与者都能在等待超时后中止吗？**　要看是否已经承诺准备成功、是否已经持久决定提交，两个时点之后的权限不同。 [回看](#read-8-52)
41. **多加一个阶段就能解决所有协调故障吗？**　阶段数量之外还要验证运行环境能否兑现时间假设。 [回看](#read-8-53)

**XA 与消息处理**

42. **恰好一次意味着消费者代码只运行一次吗？**　代码可能执行多遍，重点看确认及业务修改最后生效几次。 [回看](#read-8-55)
43. **XA 是一套所有数据库通用的网络报文吗？**　它规定协调接口，不同资源的驱动仍能使用各自的通信方式。 [回看](#read-8-56)
44. **手工强制回滚有什么危险？**　别的参与者可能早已收到并执行提交，强制回滚就把事务分成了两个结局。 [回看](#read-8-58)
45. **只把协调者多部署两台就解决 XA 的全部问题了吗？**　还要处理协调状态的复制、应用进度和各资源支持的能力。 [回看](#read-8-59)
46. **有原子提交就没有写偏差了吗？**　多处共同提交与并发决策能否同时成立是不同问题。 [回看](#read-8-60)
47. **为什么不能先标记已处理，再单独更新业务表？**　两步之间崩溃会留下没有业务结果的标记，下一次重试会误以为已办完。 [回看](#read-8-61)
48. **什么时候能删除去重记录？**　要有代理不会再投递这条消息的保证，否则旧消息回来时会被当成新消息。 [回看](#read-8-61)
49. **怎样用这张表检查自己的项目？**　先从业务里找一对相互影响的事务，再看所用隔离是否明确排除了那种结果。 [回看](#read-8-62)

## 六、一句话总结 {#takeaway}

事务把失败后的撤回、并发时的可见性和提交后的保留分开承诺。

## 【补充】项目练习 · 事务与幂等 {#practice}

服务已成功写入工单，但响应在网络中丢失。用户再次提交时，服务端无法从请求内容本身判断这是重试还是第二张内容相同的工单。

### 给业务动作一个身份

客户端在首次提交时生成 request_id，重试复用它。数据库添加联合唯一约束，防止两个并发请求同时通过“先查再写”的检查。

```sql
CREATE UNIQUE INDEX ticket_request
ON tickets (user_id, request_id);
```

两个字段设为非空。保存请求内容摘要，遇到同一 ID 携带不同参数时明确拒绝。

### 数据库外的动作怎么办

创建工单和写入待通知事件可以在同一事务提交。独立任务轮询事件表并发送通知，这就是 Outbox。发送成功后若进程来不及标记，事件可能再次送达，消费者仍需按事件 ID 去重。

### 再想一步

依次测试正常提交、并发双击、提交成功但响应丢失、通知发送后进程退出。核对业务记录和通知副作用。

---

**关联阅读**　[消息队列中的生产者与消费者](/design-notes/cases/ch1/#message-queue)　·　[DDIA 中文版阅读入口](https://ddia.vonng.com/part-i/)
