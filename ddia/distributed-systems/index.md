# 第 9 章 · 分布式系统的麻烦

> 一台机器半分钟没回消息，能据此认定它已经宕机吗？
---

[阅读第 9 章全文 ↗](https://ddia.vonng.com/ch9/)　[原文 Markdown](https://ddia.vonng.com/ch9/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 38 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch9/#sec_distributed_partial_failure">故障与部分失效</a></strong></p>
<p><strong><a href="https://ddia.vonng.com/ch9/#sec_distributed_networks">不可靠的网络</a></strong></p>
<p><a href="https://ddia.vonng.com/ch9/#sec_distributed_tcp">TCP 的局限性</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_network_faults">实践中的网络故障</a>　·　<a href="https://ddia.vonng.com/ch9/#id307">故障检测</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_queueing">超时和无界延迟</a>　·　<a href="https://ddia.vonng.com/ch9/#network-congestion-and-queueing">网络拥塞与排队</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_sync_networks">同步网络与异步网络</a>　·　<a href="https://ddia.vonng.com/ch9/#can-we-not-simply-make-network-delays-predictable">我们不能简单地让网络延迟可预测吗？</a></p>
<p><strong><a href="https://ddia.vonng.com/ch9/#sec_distributed_clocks">不可靠的时钟</a></strong></p>
<p><a href="https://ddia.vonng.com/ch9/#sec_distributed_monotonic_timeofday">单调时钟与日历时钟</a>　·　<a href="https://ddia.vonng.com/ch9/#time-of-day-clocks">日历时钟</a>　·　<a href="https://ddia.vonng.com/ch9/#monotonic-clocks">单调时钟</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_clock_accuracy">时钟同步和准确性</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_clocks_relying">对同步时钟的依赖</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_lww">用于事件排序的时间戳</a>　·　<a href="https://ddia.vonng.com/ch9/#clock-readings-with-a-confidence-interval">带置信区间的时钟读数</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_spanner">用于全局快照的同步时钟</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_clocks_pauses">进程暂停</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_clocks_realtime">响应时间保证</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_gc_impact">限制垃圾回收的影响</a></p>
<p><strong><a href="https://ddia.vonng.com/ch9/#sec_distributed_truth">知识、真相和谎言</a></strong></p>
<p><a href="https://ddia.vonng.com/ch9/#sec_distributed_majority">多数派原则</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_lock_fencing">分布式锁和租约</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_fencing_tokens">用栅栏机制隔离僵尸与延迟请求</a>　·　<a href="https://ddia.vonng.com/ch9/#fencing-with-multiple-replicas">多副本隔离</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_byzantine">拜占庭故障</a>　·　<a href="https://ddia.vonng.com/ch9/#weak-forms-of-lying">弱形式的谎言</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_system_model">系统模型与现实</a>　·　<a href="https://ddia.vonng.com/ch9/#defining-the-correctness-of-an-algorithm">定义算法的正确性</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_safety_liveness">安全性与活性</a>　·　<a href="https://ddia.vonng.com/ch9/#mapping-system-models-to-the-real-world">将系统模型映射到现实世界</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_distributed_formal">形式化方法和随机测试</a>　·　<a href="https://ddia.vonng.com/ch9/#model-checking-and-specification-languages">模型检查与规范语言</a>　·　<a href="https://ddia.vonng.com/ch9/#sec_fault_injection">故障注入</a>　·　<a href="https://ddia.vonng.com/ch9/#deterministic-simulation-testing">确定性模拟测试</a></p>
<p><strong><a href="https://ddia.vonng.com/ch9/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch9/#%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 7 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch9/#fig_distributed_network">图 9-1</a>　<a href="https://ddia.vonng.com/ch9/#fig_distributed_switch_queueing">图 9-2</a>　<a href="https://ddia.vonng.com/ch9/#fig_distributed_timestamps">图 9-3</a>　<a href="https://ddia.vonng.com/ch9/#fig_distributed_lease_pause">图 9-4</a>　<a href="https://ddia.vonng.com/ch9/#fig_distributed_lease_delay">图 9-5</a>　<a href="https://ddia.vonng.com/ch9/#fig_distributed_fencing">图 9-6</a>　<a href="https://ddia.vonng.com/ch9/#fig_distributed_fencing_leaderless">图 9-7</a></p>
</div>
</details>


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>部分失效</strong>　系统的一部分停止工作，其他部分仍在运行。</li>
<li><strong>故障检测器</strong>　根据超时、心跳等现象推测哪些节点可能失去响应。</li>
<li><strong>单调时钟</strong>　在一台机器上测量经过的时间，适合计算超时。</li>
<li><strong>日历时钟</strong>　给出某个日期和时间，校时时可能发生跳变。</li>
<li><strong>租约</strong>　在有限期限内赋予持有者一项权利。</li>
<li><strong>栅栏令牌</strong>　随授权递增的编号，资源端可以据此识别迟到的旧操作。</li>
<li><strong>拜占庭故障</strong>　节点行为可能任意偏离协议，甚至向不同参与者报告矛盾的信息。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

远端没有回复，可能是机器停了，也可能只是消息还在排队。一个暂停的进程醒来后，甚至可能继续执行已经失效的任务。设计容错机制时，要考虑判断失误后系统仍然必须守住哪些规则。

## 三、按原文顺序梳理的 19 个知识点 {#study-points}

### 远端出了什么事

[回看原文 · 故障与部分失效](https://ddia.vonng.com/ch9/#sec_distributed_partial_failure)
{.study-source}

1. *核心* **故障不统一**　仍然工作的节点需要在信息不完整时作决定。
2. *支撑* **独立观察**　一台机器联系不上另一台机器，其他节点却可能仍能访问它。

### 不可靠的网络

[回看原文 · 不可靠的网络](https://ddia.vonng.com/ch9/#sec_distributed_networks)
{.study-source}

3. *核心* **请求与响应**　消息去程丢失、回复丢失和对端处理缓慢，在调用者看来都可能只表现为超时。
4. *支撑* **TCP 的边界**　传输层的确认不能证明应用已完成业务处理。
5. *支撑* **队列的来源**　交换机、操作系统和繁忙的接收程序都能让消息等待。
6. *支撑* **超时值取舍**　等太久会拖慢恢复，等太短又会把暂时变慢的机器误判为故障。
7. *支撑* **同步假设**　若无法给传输和处理时间设可靠上界，就很难把缓慢和失效完全区分开。

### 时钟和进程都可能出乎意料

[回看原文 · 不可靠的时钟](https://ddia.vonng.com/ch9/#sec_distributed_clocks)
{.study-source}

8. *核心* **测量耗时**　本机的持续时长适合用单调时钟计算，不能直接拿两台机器的单调时钟作差。
9. *支撑* **时钟同步**　校时可以缩小误差，不能让所有节点在每个时刻都读出相同的时间。
10. *支撑* **按时间戳覆盖**　快钟上的旧操作可能压过慢钟上的新操作。
11. *支撑* **不确定区间**　时间读数附带误差界限时，重叠区间不足以确定事件顺序。
12. *支撑* **进程暂停**　运行时回收内存、虚拟机调度或缺页都可能让程序长时间得不到执行。

### 让共享资源拒绝过期操作

[回看原文 · 知识、真相和谎言](https://ddia.vonng.com/ch9/#sec_distributed_truth)
{.study-source}

13. *核心* **多数派**　规定哪些节点集合有权作出决定，可以避免各自为政。
14. *支撑* **过期持有者**　拿锁后检查一次时间仍不够，程序可能在检查之后、实际写入之前暂停。
15. *核心* **资源端校验**　接收端记住已接受的最高令牌，拒绝编号更小的延迟写入。
16. *支撑* **副本协作**　资源本身有多个副本时，旧请求也不能借助落后副本绕过保护。
17. *支撑* **故障模型**　只能崩溃、能重启恢复和可能任意行为，需要不同的假设与协议。
18. *支撑* **安全性与活性**　一个要求错误永远不会发生，另一个要求满足条件后系统最终取得进展。
19. *背景* **检验假设**　模型检查、故障注入和可重复的模拟测试可以暴露罕见的事件交错。

## 四、逻辑关系 {#relations}

- 响应消息延迟 `--因果-->` 健康节点可能被怀疑失效
- 租约已交给新人而旧进程恢复 `--因果-->` 资源端还要检查写入资格
- 单调时钟测时长 `--对比-->` 日历时钟给出日期和时刻

## 五、易混淆点 {#mixups}

**心跳中断就代表机器宕机吗？**　只能说明这段时间没收到心跳，还要考虑链路和调度。

**单调时钟能给全世界的事件排序吗？**　它主要解决本机测量时长的问题，各节点没有统一起点。

**加锁之后为什么还要令牌？**　锁决定谁应该工作，令牌帮助实际接收请求的资源拒绝已经失效的工作。

## 六、一句话总结 {#takeaway}

把超时当作怀疑，并让资源端有办法拒绝迟到的旧写入。
