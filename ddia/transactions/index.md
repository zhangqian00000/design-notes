# 第 8 章 · 事务

> 两名医生都确认还有同事值班，为什么最后一个人也没留下？
---

[阅读第 8 章全文 ↗](https://ddia.vonng.com/ch8/)　[原文 Markdown](https://ddia.vonng.com/ch8/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)　[项目练习](#practice)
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


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>原子性</strong>　一组修改整体提交或整体撤销。</li>
<li><strong>一致性</strong>　事务前后，应用要求的数据约束仍然成立。</li>
<li><strong>隔离性</strong>　并发事务能在多大程度上观察和影响彼此。</li>
<li><strong>持久性</strong>　在声明的故障范围内，系统能保住已经确认的提交。</li>
<li><strong>快照</strong>　按确定的可见性规则读取同一个逻辑时点的数据。</li>
<li><strong>写偏差</strong>　事务依据重叠的读取结果修改不同对象，合起来破坏约束。</li>
<li><strong>可串行化</strong>　并发执行的效果与某种逐个执行的顺序一致。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

事务要保护一组修改，也要保护做决定时依赖的前提。两位医生都看见两人值班，各自只修改自己的记录，结果却破坏了至少一人值班的规则。判断隔离级别够不够，先写出业务必须始终满足的条件。

## 三、按原文顺序梳理的 20 个知识点 {#study-points}

### 事务提供哪些保证

[回看原文 · 事务到底是什么？](https://ddia.vonng.com/ch8/#sec_transactions_overview)
{.study-source}

1. *核心* **中止的价值**　某一步失败后，数据库撤销之前的修改，应用才有机会从明确状态重试。
2. *支撑* **单行原子操作**　一条记录不会只写了一半，仍不能据此断定多行约束受到保护。
3. *支撑* **业务约束**　数据库能执行声明出来的约束，其余规则仍需要应用正确表达。
4. *支撑* **错误分类**　临时冲突可以重试，输入本身无效时重复提交也无法修正。

### 弱隔离下的异常

[回看原文 · 弱隔离级别](https://ddia.vonng.com/ch8/#sec_transactions_isolation_levels)
{.study-source}

5. *核心* **读已提交**　阻止读取其他事务未提交的值，连续两次查询仍可能看到不同快照。
6. *支撑* **脏写**　覆盖另一事务尚未提交的写入，会让回滚时的恢复顺序难以确定。
7. *支撑* **多版本并发控制**　保留多个版本并按快照筛选，让长查询读旧版本时写入仍可进行。
8. *核心* **读偏差**　转账中分别读到一边的旧余额和另一边的新余额，合计就可能出错。
9. *核心* **丢失更新**　两个客户端都用旧值计算新值，后写入的结果可能覆盖先前修改。
10. *核心* **条件写入**　先验证版本仍等于读取时的值，再决定是否接受修改。
11. *支撑* **幻读**　另一笔事务改变了符合筛选条件的记录集合，先前的判断可能失效。
12. *背景* **物化冲突**　将跨记录条件落实到双方都要争用的同一行，可以让冲突可见。

### 可串行化的三条路径

[回看原文 · 可串行化](https://ddia.vonng.com/ch8/#sec_transactions_serializability)
{.study-source}

13. *核心* **实际串行执行**　短事务按顺序执行，省去协调并发的开销，长事务会拖住后面所有工作。
14. *支撑* **两阶段锁**　读写之间发生冲突时需要等待，循环等待会形成死锁。
15. *支撑* **谓词与范围**　没有查到记录也可能需要保护查询范围，防止并发插入改变判断。
16. *支撑* **可串行化快照隔离**　允许先并发运行，跟踪危险的读写依赖，必要时中止并重试。

### 多个参与者怎样共同提交

[回看原文 · 分布式事务](https://ddia.vonng.com/ch8/#sec_transactions_distributed)
{.study-source}

17. *核心* **准备阶段**　参与者投赞成票前必须保证即使重启也能兑现承诺。
18. *支撑* **决定阶段**　协调者在获得必要的同意后持久记录决定，再通知所有参与者。
19. *支撑* **不确定窗口**　已经准备好的参与者若收不到决定，可能长时间保留锁和资源。
20. *支撑* **跨系统边界**　只有纳入同一协议的参与者才受共同提交保证，外部动作要另行处理。

## 四、逻辑关系 {#relations}

- 各自读取同一个旧快照并修改不同行 `--因果-->` 写偏差可能绕过单行写冲突检查
- 参与者承诺提交后失去协调者的消息 `--因果-->` 可能阻塞等待最终决定
- 两阶段锁控制并发 `--对比-->` 两阶段提交协调共同决定

## 五、易混淆点 {#mixups}

**两阶段锁和两阶段提交有什么关系？**　前者控制并发访问，后者让多个参与者统一提交或撤销。

**有快照为什么还会出错？**　快照保证看到一组相互一致的旧值，未必阻止基于旧值作出的并发决策。

**事务失败都能安全重试吗？**　要区分已确定中止和提交结果未知，还要检查外部动作是否已经生效。

## 六、一句话总结 {#takeaway}

先写出必须守住的业务条件，再选择能挡住相应异常的隔离机制。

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
