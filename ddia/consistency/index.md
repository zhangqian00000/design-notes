# 第 10 章 · 一致性与共识

> 两个用户同时抢同一个名字，给请求发两个不同的编号够吗？
---

[阅读第 10 章全文 ↗](https://ddia.vonng.com/ch10/)　[原文 Markdown](https://ddia.vonng.com/ch10/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)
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


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>线性一致性</strong>　每个操作像是在发起和返回之间的某一点瞬间生效，并尊重不重叠操作的实际先后。</li>
<li><strong>因果关系</strong>　一个操作观察或依赖另一个操作，后者在逻辑上必须在前。</li>
<li><strong>逻辑时钟</strong>　用协议更新的标记记录事件之间的顺序关系。</li>
<li><strong>比较并设置</strong>　仅在当前值符合预期时才写入新值，并报告这次操作是否成功。</li>
<li><strong>共识</strong>　让参与节点对提议中的一个结果达成不可反悔的一致决定。</li>
<li><strong>复制状态机</strong>　不同副本以相同顺序执行同样的确定性命令，从而得到相同状态。</li>
<li><strong>任期</strong>　区分不同轮次领导权的编号，用来辨别过期的决策者。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

不同编号能区分两次申请，仍需决定哪一次真正获得名字。线性一致性说明一次读写从外部看应当在何时生效，共识说明多个节点如何选定同一个结果。网络分区时，维持这些保证会限制哪些请求还能继续完成。

## 三、按原文顺序梳理的 16 个知识点 {#study-points}

### 像访问单一副本一样

[回看原文 · 线性一致性](https://ddia.vonng.com/ch10/#sec_consistency_linearizability)
{.study-source}

1. *核心* **真实时间**　一次写入成功返回后，如果没有其他写入，随后发起的读取必须看到这个值。
2. *支撑* **操作重叠**　读和写有时间交叠时，可以有不同合法顺序，但所有结果必须能放进同一条合法历史。
3. *支撑* **跨通道依赖**　通知已经送达而文件仍从落后副本读取时，接收者可能拿不到通知对应的内容。
4. *支撑* **唯一性**　并发申请者必须对同一个未占用状态进行有条件的争用。
5. *支撑* **仲裁边界**　读集合与写集合相交，仍不能自动排除两次连续读取先新后旧的情况。
6. *核心* **网络分区**　通信中断时，要保留线性一致性，就可能不得不让某些节点拒绝或推迟操作。

### 编号能证明什么

[回看原文 · ID 生成器和逻辑时钟](https://ddia.vonng.com/ch10/#sec_consistency_logical)
{.study-source}

7. *核心* **唯一性与顺序**　随机编号可以区分请求，却不能证明请求实际完成的顺序。
8. *支撑* **Lamport 时钟**　因果在前的事件具有较小的逻辑时间，反过来仅凭数值大小不能证明因果。
9. *支撑* **混合逻辑时钟**　把物理时间信息与逻辑计数结合起来，让时间标记兼顾因果顺序和近似时刻。
10. *支撑* **向量时钟**　保留多个来源的进度，能表达两个事件彼此并发的情况。
11. *支撑* **做决定的时点**　即使能事后把所有候选值排序，也需要知道何时可以向申请者宣布最终结果。

### 共识解决哪些决定

[回看原文 · 共识](https://ddia.vonng.com/ch10/#sec_consistency_consensus)
{.study-source}

12. *核心* **单值决定**　参与者最终选择同一个合法提议，已经决定的值不能随意撤回。
13. *支撑* **共享日志**　把一次决定推广到连续的日志位置，副本便能按共同顺序处理命令。
14. *支撑* **领导者选举**　旧领导者可能仍在工作，新领导者需要获得足够多节点对当前任期的认可。
15. *支撑* **多数派的代价**　失去足够多的投票节点时，系统可能保留已提交数据，却无法确认新进展。
16. *背景* **协调服务**　工作分配、服务发现与成员管理常需要一小部分权威状态来协调其他组件。

## 四、逻辑关系 {#relations}

- 需要唯一的最终决定 `--因果-->` 单靠事后可排序的编号还不够
- 分区两侧都不能确认对方的状态 `--因果-->` 部分操作必须等待才能维持单一历史
- 逻辑时钟记录次序 `--对比-->` 共识让参与者选定同一结果

## 五、易混淆点 {#mixups}

**可串行化等于线性一致性吗？**　前者讨论多笔事务是否等价于某种串行顺序，后者强调外部可见的真实先后。

**CAP 是日常随便选两个吗？**　它关心发生网络分区时，能否同时维持线性一致性和每个非故障节点的请求可用性。

**共识要求所有节点都在线吗？**　许多协议能在多数派可通信时继续推进，其余副本恢复后再追赶。

## 六、一句话总结 {#takeaway}

区分能排序、能看见和能作出唯一决定这三种保证。
