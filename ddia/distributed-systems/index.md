# 第 9 章 · 分布式系统的麻烦

> 一台机器半分钟没回消息，能据此认定它已经宕机吗？
---

[中文原文](https://ddia.vonng.com/ch9/) [章节主旨](#main-idea) [易混点](#mixups)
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


**阅读说明**　每组知识点上方可回到对应原文，点击正文中的图表编号可对照原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 183 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>部分故障与通信 · 17 组</summary>
  <div><ul>
<li><strong>米尔恩</strong>　章首借他 1928 年《小熊维尼和老灰驴的家》中的话引出意外。 <a href="/design-notes/ddia/distributed-systems/#read-9-0">详解</a></li>
<li><strong>分布式系统</strong>　多个独立计算节点经网络配合完成工作。 <a href="/design-notes/ddia/distributed-systems/#read-9-0">详解</a></li>
<li><strong>系统假设</strong>　讨论算法时约定哪些事件可能发生、哪些条件始终成立。 <a href="/design-notes/ddia/distributed-systems/#read-9-0">详解</a></li>
<li><strong>确定性</strong>　相同初态与输入产生可预期的同一结果。 <a href="/design-notes/ddia/distributed-systems/#read-9-1">详解</a></li>
<li><strong>非确定性</strong>　相同输入也可能因调度和故障出现不同结果。 <a href="/design-notes/ddia/distributed-systems/#read-9-1">详解</a></li>
<li><strong>故障</strong>　某个组件出现问题。 <a href="/design-notes/ddia/distributed-systems/#read-9-1">详解</a></li>
<li><strong>部分失效</strong>　一些部分已经不能正常工作，其他部分却仍在运行。 <a href="/design-notes/ddia/distributed-systems/#read-9-1">详解</a></li>
<li><strong>数据中心</strong>　容纳计算、存储、网络与供电等设施的场所。 <a href="/design-notes/ddia/distributed-systems/#read-9-1">详解</a></li>
<li><strong>PDU</strong>　为机架设备分配电力的装置。 <a href="/design-notes/ddia/distributed-systems/#read-9-1">详解</a></li>
<li><strong>HVAC</strong>　维持机房温度与通风等环境的设施。 <a href="/design-notes/ddia/distributed-systems/#read-9-1">详解</a></li>
<li><strong>无共享架构</strong>　每台机器拥有自己的内存和磁盘，通过消息获取别处信息。 <a href="/design-notes/ddia/distributed-systems/#read-9-2">详解</a></li>
<li><strong>异步分组网络</strong>　把消息拆成包传送，没有承诺固定到达期限。 <a href="/design-notes/ddia/distributed-systems/#read-9-2">详解</a></li>
<li><strong>数据包</strong>　网络传递信息的单位。 <a href="/design-notes/ddia/distributed-systems/#read-9-2">详解</a></li>
<li><strong>请求</strong>　让另一节点执行工作的消息。 <a href="/design-notes/ddia/distributed-systems/#read-9-2">详解</a></li>
<li><strong>响应</strong>　返回处理结果的消息。 <a href="/design-notes/ddia/distributed-systems/#read-9-2">详解</a></li>
<li><strong>超时</strong>　等待达到预设期限仍无预期回复。 <a href="/design-notes/ddia/distributed-systems/#read-9-2">详解</a></li>
<li><strong>在途消息</strong>　已经发出、还没被接收方处理的消息。 <a href="/design-notes/ddia/distributed-systems/#read-9-2">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>传输、故障与检测 · 20 组</summary>
  <div><ul>
<li><strong>TCP</strong>　在连接内提供有序字节流和重传等机制。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>连接</strong>　两端为持续交换信息而保持的通信状态。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>确认报文</strong>　对端协议实现表示收到了相应数据的消息。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>重传</strong>　未能及时收到确认时再次发送。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>UDP</strong>　面向数据报的传输服务，应用自行决定是否补发。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>QUIC</strong>　在 UDP 上实现可靠传输等功能的协议。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>拥塞控制</strong>　避免发送速度持续超过网络能承受的程度。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>流量控制</strong>　限制发给接收方的数据量，免得接收方来不及处理。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>背压</strong>　下游处理不过来时让上游减速。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>发送缓冲区</strong>　暂存应用交给网络栈的字节。 <a href="/design-notes/ddia/distributed-systems/#read-9-3">详解</a></li>
<li><strong>网络分区</strong>　部分正常节点之间无法相互通信。 <a href="/design-notes/ddia/distributed-systems/#read-9-4">详解</a></li>
<li><strong>单向故障</strong>　消息从一边到另一边可达，反过来却不行。 <a href="/design-notes/ddia/distributed-systems/#read-9-4">详解</a></li>
<li><strong>机架</strong>　一批可能共享交换设备和电源的机器。 <a href="/design-notes/ddia/distributed-systems/#read-9-4">详解</a></li>
<li><strong>广域链路</strong>　连接相距较远的地点的通信路径。 <a href="/design-notes/ddia/distributed-systems/#read-9-4">详解</a></li>
<li><strong>故障注入</strong>　主动制造受控的异常以观察系统表现。 <a href="/design-notes/ddia/distributed-systems/#read-9-4">详解</a></li>
<li><strong>故障检测</strong>　根据观测推断其他节点能否正常服务。 <a href="/design-notes/ddia/distributed-systems/#read-9-5">详解</a></li>
<li><strong>轮询池</strong>　分发请求时轮流选择的一组后端。 <a href="/design-notes/ddia/distributed-systems/#read-9-5">详解</a></li>
<li><strong>FIN</strong>　TCP 中表示一方结束发送的信号。 <a href="/design-notes/ddia/distributed-systems/#read-9-5">详解</a></li>
<li><strong>RST</strong>　表示连接被重置的信号。 <a href="/design-notes/ddia/distributed-systems/#read-9-5">详解</a></li>
<li><strong>ICMP</strong>　网络层传递部分差错和控制消息的协议。 <a href="/design-notes/ddia/distributed-systems/#read-9-5">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>等待、排队与网络资源 · 24 组</summary>
  <div><ul>
<li><strong>无界延迟</strong>　不掌握一个从不被超过的时间上限。 <a href="/design-notes/ddia/distributed-systems/#read-9-6">详解</a></li>
<li><strong>误判</strong>　活节点因为答复过慢而被判为失效。 <a href="/design-notes/ddia/distributed-systems/#read-9-6">详解</a></li>
<li><strong>检测时间</strong>　从实际故障到系统决定采取行动的等待。 <a href="/design-notes/ddia/distributed-systems/#read-9-6">详解</a></li>
<li><strong>延迟上界</strong>　在假定模型内保证不会超过的最长耗时。 <a href="/design-notes/ddia/distributed-systems/#read-9-6">详解</a></li>
<li><strong>排队等待</strong>　资源正在服务其他请求时必须等待的时间。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>网络拥塞</strong>　某段路径收到的流量超过了它即时能发出的流量。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>缓冲队列</strong>　暂存一时发不出去的数据包。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>饱和</strong>　资源接近或达到其处理能力。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>吵闹的邻居</strong>　同一宿主或网络上的其他租户占用共享资源，影响本方表现。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>抖动</strong>　响应延迟在不同请求间的波动。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>Phi累积检测器</strong>　结合既往响应分布判断沉默异常程度的故障检测方法。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>VoIP</strong>　通过互联网传送语音的方式。 <a href="/design-notes/ddia/distributed-systems/#read-9-7">详解</a></li>
<li><strong>电路交换</strong>　建立通话时为整条路径预留固定传输份额。 <a href="/design-notes/ddia/distributed-systems/#read-9-8">详解</a></li>
<li><strong>ISDN</strong>　书中用来解释固定传输节拍的数字电话网络。 <a href="/design-notes/ddia/distributed-systems/#read-9-8">详解</a></li>
<li><strong>同步网络</strong>　在约定条件下提供有界通信延迟的网络。 <a href="/design-notes/ddia/distributed-systems/#read-9-8">详解</a></li>
<li><strong>有界延迟</strong>　能给出保证成立的延迟上限。 <a href="/design-notes/ddia/distributed-systems/#read-9-8">详解</a></li>
<li><strong>带宽</strong>　单位时间内链路能传送多少数据。 <a href="/design-notes/ddia/distributed-systems/#read-9-8">详解</a></li>
<li><strong>突发流量</strong>　短时间数据很多、随后又可能长时间空闲。 <a href="/design-notes/ddia/distributed-systems/#read-9-9">详解</a></li>
<li><strong>静态分配</strong>　提前给各参与者划定固定资源份额。 <a href="/design-notes/ddia/distributed-systems/#read-9-9">详解</a></li>
<li><strong>动态共享</strong>　谁当前有工作谁就竞争使用剩余容量。 <a href="/design-notes/ddia/distributed-systems/#read-9-9">详解</a></li>
<li><strong>QoS</strong>　网络对不同业务提供不同服务质量的机制。 <a href="/design-notes/ddia/distributed-systems/#read-9-9">详解</a></li>
<li><strong>准入控制</strong>　资源不足时限制新请求进入。 <a href="/design-notes/ddia/distributed-systems/#read-9-9">详解</a></li>
<li><strong>ATM</strong>　试图结合不同流量服务需要的异步传输模式。 <a href="/design-notes/ddia/distributed-systems/#read-9-9">详解</a></li>
<li><strong>流量整形</strong>　控制不同流量怎样使用可用带宽。 <a href="/design-notes/ddia/distributed-systems/#read-9-9">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>日历时间与耗时 · 14 组</summary>
  <div><ul>
<li><strong>持续时间</strong>　两次读数之间经过多久。 <a href="/design-notes/ddia/distributed-systems/#read-9-10">详解</a></li>
<li><strong>时间点</strong>　事件发生在日历上的哪个位置。 <a href="/design-notes/ddia/distributed-systems/#read-9-10">详解</a></li>
<li><strong>NTP</strong>　通过网络校准机器时钟的协议。 <a href="/design-notes/ddia/distributed-systems/#read-9-10">详解</a></li>
<li><strong>GPS</strong>　可为机器提供时间参考的卫星系统。 <a href="/design-notes/ddia/distributed-systems/#read-9-10">详解</a></li>
<li><strong>日历时钟</strong>　给出与日期对应的当前时间。 <a href="/design-notes/ddia/distributed-systems/#read-9-11">详解</a></li>
<li><strong>单调时钟</strong>　提供适合在本机计算经过时长的非倒退读数。 <a href="/design-notes/ddia/distributed-systems/#read-9-11">详解</a></li>
<li><strong>纪元</strong>　给时间戳计数选定的起点。 <a href="/design-notes/ddia/distributed-systems/#read-9-12">详解</a></li>
<li><strong>UTC</strong>　多地机器用于表示日历时间的共同时间基准。 <a href="/design-notes/ddia/distributed-systems/#read-9-12">详解</a></li>
<li><strong>墙上时钟</strong>　与人看的日历钟相对应的系统时间。 <a href="/design-notes/ddia/distributed-systems/#read-9-12">详解</a></li>
<li><strong>分辨率</strong>　能从连续读数中区分的最小时间变化。 <a href="/design-notes/ddia/distributed-systems/#read-9-12">详解</a></li>
<li><strong>单调性</strong>　后一次读取不会比前一次更小。 <a href="/design-notes/ddia/distributed-systems/#read-9-13">详解</a></li>
<li><strong>渐进校准</strong>　用暂时调整走速的方式逐步减小时差。 <a href="/design-notes/ddia/distributed-systems/#read-9-13">详解</a></li>
<li><strong>单调计时接口</strong>　Linux 用于测量本机经过时间的时钟之一。 <a href="/design-notes/ddia/distributed-systems/#read-9-13">详解</a></li>
<li><strong>含挂起时间的时钟</strong>　Linux 的 <code>CLOCK_BOOTTIME</code> 会计入系统挂起时长的单调计时选择。 <a href="/design-notes/ddia/distributed-systems/#read-9-13">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>同步误差与事件顺序 · 20 组</summary>
  <div><ul>
<li><strong>时钟漂移</strong>　计时速度偏快或偏慢，误差会随时间累积。 <a href="/design-notes/ddia/distributed-systems/#read-9-14">详解</a></li>
<li><strong>时钟偏差</strong>　两台机器当前读数之间的差。 <a href="/design-notes/ddia/distributed-systems/#read-9-14">详解</a></li>
<li><strong>ppm</strong>　百万分之一，用来表示走速可能偏离多少。 <a href="/design-notes/ddia/distributed-systems/#read-9-14">详解</a></li>
<li><strong>闰秒</strong>　为调整时间基准额外处理的一秒。 <a href="/design-notes/ddia/distributed-systems/#read-9-14">详解</a></li>
<li><strong>平滑处理</strong>　把闰秒调整分散到较长时段内。 <a href="/design-notes/ddia/distributed-systems/#read-9-14">详解</a></li>
<li><strong>PTP</strong>　结合网络与硬件能力提高同步精度的精确时间协议。 <a href="/design-notes/ddia/distributed-systems/#read-9-14">详解</a></li>
<li><strong>MiFID·II</strong>　书中用来说明部分金融场合需要精确时间记录的法规。 <a href="/design-notes/ddia/distributed-systems/#read-9-14">详解</a></li>
<li><strong>时钟监测</strong>　持续比较节点和参考时间，发现异常偏差。 <a href="/design-notes/ddia/distributed-systems/#read-9-15">详解</a></li>
<li><strong>时间假设</strong>　正确运行所要求的时钟误差范围。 <a href="/design-notes/ddia/distributed-systems/#read-9-15">详解</a></li>
<li><strong>物理时钟</strong>　试图给出真实时间的时钟。 <a href="/design-notes/ddia/distributed-systems/#read-9-16">详解</a></li>
<li><strong>逻辑时钟</strong>　用事件之间的依赖关系决定编号而不追求日历准确度。 <a href="/design-notes/ddia/distributed-systems/#read-9-16">详解</a></li>
<li><strong>LWW</strong>　用排序靠后的写入覆盖其他候选的冲突处理办法。 <a href="/design-notes/ddia/distributed-systems/#read-9-16">详解</a></li>
<li><strong>因果顺序</strong>　先产生被使用的信息，再发生依赖它的操作。 <a href="/design-notes/ddia/distributed-systems/#read-9-16">详解</a></li>
<li><strong>不确定区间</strong>　用可能的最早和最晚时刻表达时间误差。 <a href="/design-notes/ddia/distributed-systems/#read-9-17">详解</a></li>
<li><strong>置信水平</strong>　表示一个误差区间在所用统计假设下的可信程度。 <a href="/design-notes/ddia/distributed-systems/#read-9-17">详解</a></li>
<li><strong>TrueTime</strong>　Google 提供带误差范围的时间接口。 <a href="/design-notes/ddia/distributed-systems/#read-9-17">详解</a></li>
<li><strong>ClockBound</strong>　亚马逊提供时间误差边界的一种工具。 <a href="/design-notes/ddia/distributed-systems/#read-9-17">详解</a></li>
<li><strong>全局快照</strong>　用同一观察位置读取分布在多个节点上的版本。 <a href="/design-notes/ddia/distributed-systems/#read-9-18">详解</a></li>
<li><strong>提交等待</strong>　等时钟不确定窗口过去后再让事务结果对外可见。 <a href="/design-notes/ddia/distributed-systems/#read-9-18">详解</a></li>
<li><strong>Spanner</strong>　使用 TrueTime 和分布式事务的数据库。 <a href="/design-notes/ddia/distributed-systems/#read-9-18">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>进程暂停与实时要求 · 19 组</summary>
  <div><ul>
<li><strong>租约</strong>　有到期时间的暂时权限。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>续租</strong>　到期前向授予者申请延长有效期。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>进程暂停</strong>　进程没有退出，却在一段时间里不再执行指令。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>GC</strong>　运行时自动回收不再使用的内存。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>STW</strong>　为某些运行时工作暂停应用线程。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>实时迁移</strong>　虚拟机运行期间改变所在的物理机器。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>窃取时间</strong>　虚拟机本来可执行、宿主却把处理器给了其他任务的时段。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>缺页</strong>　要访问的内存页暂时不在当前可访问位置，需要调入。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>换页</strong>　把一部分内存内容移到磁盘并在需要时调回。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>颠簸</strong>　大量时间用于把页面换入换出，正常工作很难推进。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>抢占</strong>　运行中的线程被调度器暂停，处理器转去做其他工作。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>SIGSTOP与SIGCONT</strong>　Unix 中可分别让进程暂停和继续的信号。 <a href="/design-notes/ddia/distributed-systems/#read-9-19">详解</a></li>
<li><strong>截止时间</strong>　一项操作必须完成的最迟时刻。 <a href="/design-notes/ddia/distributed-systems/#read-9-20">详解</a></li>
<li><strong>硬实时</strong>　错过时限就构成系统失败的要求。 <a href="/design-notes/ddia/distributed-systems/#read-9-20">详解</a></li>
<li><strong>实时操作系统</strong>　对调度和资源分配给出特定时间保证的系统。 <a href="/design-notes/ddia/distributed-systems/#read-9-20">详解</a></li>
<li><strong>最坏执行时间</strong>　在约定条件下完成计算所需时间的上界。 <a href="/design-notes/ddia/distributed-systems/#read-9-20">详解</a></li>
<li><strong>并发回收</strong>　让回收器的一部分工作与应用执行重叠。 <a href="/design-notes/ddia/distributed-systems/#read-9-21">详解</a></li>
<li><strong>低暂停回收器</strong>　着重缩短应用停止时间的内存管理实现。 <a href="/design-notes/ddia/distributed-systems/#read-9-21">详解</a></li>
<li><strong>摘流</strong>　暂时不把新请求分给某台机器。 <a href="/design-notes/ddia/distributed-systems/#read-9-21">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>租约与栅栏 · 22 组</summary>
  <div><ul>
<li><strong>局部知识</strong>　节点根据自己的状态和收到的消息所能判断的事情。 <a href="/design-notes/ddia/distributed-systems/#read-9-22">详解</a></li>
<li><strong>系统模型</strong>　对通信、进程、时钟和允许故障所作的明确假设。 <a href="/design-notes/ddia/distributed-systems/#read-9-22">详解</a></li>
<li><strong>多数派</strong>　所有参与者中超过半数的一组。 <a href="/design-notes/ddia/distributed-systems/#read-9-23">详解</a></li>
<li><strong>法定人数</strong>　能够使某类决定成立的最小参与集合要求。 <a href="/design-notes/ddia/distributed-systems/#read-9-23">详解</a></li>
<li><strong>共识算法</strong>　让不同节点就某个决定取得一致的协议。 <a href="/design-notes/ddia/distributed-systems/#read-9-23">详解</a></li>
<li><strong>分布式锁</strong>　让多台机器协调谁可以访问某个共享资源的机制。 <a href="/design-notes/ddia/distributed-systems/#read-9-24">详解</a></li>
<li><strong>锁服务</strong>　管理并授予锁或租约的组件。 <a href="/design-notes/ddia/distributed-systems/#read-9-24">详解</a></li>
<li><strong>过期持有者</strong>　曾取得权限、现在期限已过但可能仍在工作的客户端。 <a href="/design-notes/ddia/distributed-systems/#read-9-24">详解</a></li>
<li><strong>脑裂</strong>　两方都继续以为自己有权执行互斥的工作。 <a href="/design-notes/ddia/distributed-systems/#read-9-24">详解</a></li>
<li><strong>僵尸</strong>　已失去工作资格却仍在执行旧任务的进程。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>栅栏机制</strong>　让过期权限无法继续改变受保护资源的机制。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>栅栏令牌</strong>　每次重新授予权限都增大的编号。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>序列器</strong>　Chubby 中用来识别授权顺序的标记。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>纪元编号</strong>　Kafka 等系统区分先后任期的编号。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>投票编号</strong>　Paxos 等协议使用的有序轮次标识。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>任期编号</strong>　Raft 中区分领导时期的编号。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>条件写入</strong>　只有资源当前状态满足请求中给定的前提才执行。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>请求前置条件</strong>　把必须仍然成立的版本或条件附在请求里。 <a href="/design-notes/ddia/distributed-systems/#read-9-25">详解</a></li>
<li><strong>多副本隔离</strong>　把过期写入的保护扩展到存在多份副本的存储。 <a href="/design-notes/ddia/distributed-systems/#read-9-26">详解</a></li>
<li><strong>仲裁写</strong>　达到规定数量的副本确认后才承认写入。 <a href="/design-notes/ddia/distributed-systems/#read-9-26">详解</a></li>
<li><strong>仲裁读</strong>　比较规定数量副本返回的版本。 <a href="/design-notes/ddia/distributed-systems/#read-9-26">详解</a></li>
<li><strong>复合时间戳</strong>　先以授权代次排序，再区分同一代之内的修改。 <a href="/design-notes/ddia/distributed-systems/#read-9-26">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>信任边界与系统模型 · 19 组</summary>
  <div><ul>
<li><strong>拜占庭故障</strong>　节点可能任意偏离协议，包括对不同对象提供互相矛盾的信息。 <a href="/design-notes/ddia/distributed-systems/#read-9-27">详解</a></li>
<li><strong>拜占庭容错</strong>　在限定数量参与者出现任意行为时仍维护协议目标，简称 BFT。 <a href="/design-notes/ddia/distributed-systems/#read-9-27">详解</a></li>
<li><strong>两将军问题</strong>　双方只靠可能丢失的信使通信时，怎样共同决定行动。 <a href="/design-notes/ddia/distributed-systems/#read-9-27">详解</a></li>
<li><strong>拜占庭将军问题</strong>　在部分参与者可能提供相互矛盾的指令时协调共同决定。 <a href="/design-notes/ddia/distributed-systems/#read-9-27">详解</a></li>
<li><strong>兰伯特</strong>　参与提出拜占庭将军问题表述的研究者。 <a href="/design-notes/ddia/distributed-systems/#read-9-27">详解</a></li>
<li><strong>独立实现</strong>　由不同实现承担同一协议，减少共享缺陷的影响。 <a href="/design-notes/ddia/distributed-systems/#read-9-27">详解</a></li>
<li><strong>数据损坏</strong>　内容在存储或传输中意外改变。 <a href="/design-notes/ddia/distributed-systems/#read-9-28">详解</a></li>
<li><strong>完整性检查</strong>　检查收到的数据有没有遭到非预期改动。 <a href="/design-notes/ddia/distributed-systems/#read-9-28">详解</a></li>
<li><strong>输入校验</strong>　在接受外部数据前检查它是否符合规定。 <a href="/design-notes/ddia/distributed-systems/#read-9-28">详解</a></li>
<li><strong>多源授时</strong>　从多个参考时钟取得信息再进行比较。 <a href="/design-notes/ddia/distributed-systems/#read-9-28">详解</a></li>
<li><strong>同步模型</strong>　对消息延迟、进程暂停和时钟误差都给出已知上限。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>部分同步模型</strong>　通常有较好时间界限，某些时期却可能超出。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>异步模型</strong>　不依赖节点速度或消息到达时间的固定保证。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>崩溃停止</strong>　节点一旦失效就永久停止。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>崩溃恢复</strong>　假设节点可能重启，保留稳定存储却失去内存状态。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>稳定存储</strong>　重启后还能取回的持久状态。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>跛行节点</strong>　部分功能还在，但已经慢到难以完成实际工作。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>灰色失效</strong>　不同观察者对组件是否正常得出不同结论。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
<li><strong>慢失效</strong>　以性能极度下降呈现的故障。 <a href="/design-notes/ddia/distributed-systems/#read-9-29">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>安全性与活性 · 10 组</summary>
  <div><ul>
<li><strong>正确性</strong>　在指定模型允许的全部执行中满足事先列出的性质。 <a href="/design-notes/ddia/distributed-systems/#read-9-30">详解</a></li>
<li><strong>唯一性</strong>　两个不同请求不能获得同一个令牌。 <a href="/design-notes/ddia/distributed-systems/#read-9-30">详解</a></li>
<li><strong>单调序列</strong>　若前一请求已结束、后一次才开始，后者必须拿到更大值。 <a href="/design-notes/ddia/distributed-systems/#read-9-30">详解</a></li>
<li><strong>可用性</strong>　在约定条件下，正确请求者最终能收到结果。 <a href="/design-notes/ddia/distributed-systems/#read-9-30">详解</a></li>
<li><strong>安全性</strong>　规定某种坏结果永远不应出现。 <a href="/design-notes/ddia/distributed-systems/#read-9-31">详解</a></li>
<li><strong>活性</strong>　规定某种期望的好结果最终会出现。 <a href="/design-notes/ddia/distributed-systems/#read-9-31">详解</a></li>
<li><strong>反例</strong>　一段实际或构造的执行，足以说明某项主张不成立。 <a href="/design-notes/ddia/distributed-systems/#read-9-31">详解</a></li>
<li><strong>最终一致性</strong>　在停止新增修改等条件下，各个副本最终会收敛。 <a href="/design-notes/ddia/distributed-systems/#read-9-31">详解</a></li>
<li><strong>模型边界</strong>　算法所依赖、但具体部署可能违反的条件。 <a href="/design-notes/ddia/distributed-systems/#read-9-32">详解</a></li>
<li><strong>灾难恢复</strong>　超出正常容错范围后重新建立可用状态的工作。 <a href="/design-notes/ddia/distributed-systems/#read-9-32">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>设计与实现的验证 · 18 组</summary>
  <div><ul>
<li><strong>形式化验证</strong>　用精确定义的规则和推理检查算法是否满足性质。 <a href="/design-notes/ddia/distributed-systems/#read-9-33">详解</a></li>
<li><strong>基于性质的测试</strong>　生成很多输入或操作，检查普遍应成立的条件。 <a href="/design-notes/ddia/distributed-systems/#read-9-33">详解</a></li>
<li><strong>随机测试</strong>　用程序生成多种执行情况寻找错误。 <a href="/design-notes/ddia/distributed-systems/#read-9-33">详解</a></li>
<li><strong>确定性模拟测试</strong>　控制随机执行中的时间与调度，让失败可按原样重现，简称 DST。 <a href="/design-notes/ddia/distributed-systems/#read-9-33">详解</a></li>
<li><strong>模型检查器</strong>　枚举模型中的状态与变化并寻找违反性质的执行。 <a href="/design-notes/ddia/distributed-systems/#read-9-34">详解</a></li>
<li><strong>规范语言</strong>　描述系统允许怎样变化以及必须满足什么的语言。 <a href="/design-notes/ddia/distributed-systems/#read-9-34">详解</a></li>
<li><strong>TLA+</strong>　书中列出的分布式系统规范工具。 <a href="/design-notes/ddia/distributed-systems/#read-9-34">详解</a></li>
<li><strong>状态空间</strong>　模型可能达到的各种状态及其联系。 <a href="/design-notes/ddia/distributed-systems/#read-9-34">详解</a></li>
<li><strong>FizzBee</strong>　用于编写并检查系统模型的工具。 <a href="/design-notes/ddia/distributed-systems/#read-9-34">详解</a></li>
<li><strong>混沌工程</strong>　在受控条件下让运行系统经受故障，观察预期是否成立。 <a href="/design-notes/ddia/distributed-systems/#read-9-35">详解</a></li>
<li><strong>Chaos·Monkey</strong>　Netflix 推广的一种故障注入工具。 <a href="/design-notes/ddia/distributed-systems/#read-9-35">详解</a></li>
<li><strong>Jepsen</strong>　通过运行负载、引入故障并检查历史来检验分布式系统行为的工具。 <a href="/design-notes/ddia/distributed-systems/#read-9-35">详解</a></li>
<li><strong>模拟时钟</strong>　测试程序可以主动推进的时间来源。 <a href="/design-notes/ddia/distributed-systems/#read-9-36">详解</a></li>
<li><strong>确定性调度</strong>　由测试框架决定可运行工作按什么顺序发生。 <a href="/design-notes/ddia/distributed-systems/#read-9-36">详解</a></li>
<li><strong>重放</strong>　按已知的输入、时间和调度重复一次执行。 <a href="/design-notes/ddia/distributed-systems/#read-9-36">详解</a></li>
<li><strong>FoundationDB</strong>　使用确定性模拟测试的数据库项目。 <a href="/design-notes/ddia/distributed-systems/#read-9-36">详解</a></li>
<li><strong>TigerBeetle</strong>　通过时间等抽象控制测试执行的事务处理系统。 <a href="/design-notes/ddia/distributed-systems/#read-9-36">详解</a></li>
<li><strong>Antithesis</strong>　提供受控模拟与探索能力的工具。 <a href="/design-notes/ddia/distributed-systems/#read-9-36">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:1">文献 1</a></strong>　Mark Cavage · There’s Just No Getting Around It: You’re Building a Distributed System</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:2">文献 2</a></strong>　Jay Kreps · Getting Real About Distributed System Reliability</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:3">文献 3</a></strong>　Coda Hale · You Can’t Sacrifice Partition Tolerance</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:4">文献 4</a></strong>　Jeff Hodges · Notes on Distributed Systems for Young Bloods</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:5">文献 5</a></strong>　Van Jacobson · Congestion Avoidance and Control</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:6">文献 6</a></strong>　Bert Hubert · The Ultimate SO_LINGER Page, or: Why Is My TCP Not Reliable</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:7">文献 7</a></strong>　Jerome H. Saltzer, David P. Reed, and David D. Clark · End-To-End Arguments in System Design</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:8">文献 8</a></strong>　Peter Bailis and Kyle Kingsbury · The Network Is Reliable</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:9">文献 9</a></strong>　Joshua B. Leners, Trinabh Gupta, Marcos K. Aguilera, and Michael Walfish · Taming Uncertainty in Distributed Systems with Help from the Network</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:10">文献 10</a></strong>　Phillipa Gill, Navendu Jain, and Nachiappan Nagappan · Understanding Network Failures in Data Centers: Measurement, Analysis, and Implications</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:11">文献 11</a></strong>　Urs Hölzle · But recently a farmer had started grazing a herd of cows nearby. And whenever they stepped on the fiber link, they bent it enough to cause a blip</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:12">文献 12</a></strong>　CBC News · Hundreds lose internet service in northern B.C. after beaver chews through cable</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:13">文献 13</a></strong>　Will Oremus · The Global Internet Is Being Attacked by Sharks, Google Confirms</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:14">文献 14</a></strong>　Jess Auerbach Jahajeeah · Down to the wire: The ship fixing our internet</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:15">文献 15</a></strong>　Santosh Janardhan · More details about the October 4 outage</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:16">文献 16</a></strong>　Tom Parfitt · Georgian woman cuts off web access to whole of Armenia</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:17">文献 17</a></strong>　Antonio Voce, Tural Ahmedzade and Ashley Kirk · ‘Shadow fleets’ and subaquatic sabotage: are Europe’s undersea internet cables under attack?</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:18">文献 18</a></strong>　Shengyun Liu, Paolo Viotti, Christian Cachin, Vivien Quéma, and Marko Vukolić · XFT: Practical Fault Tolerance beyond Crashes</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:19">文献 19</a></strong>　Mark Imbriaco · Downtime last Saturday</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:20">文献 20</a></strong>　Tom Lianza and Chris Snook · A Byzantine failure in the real world</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:21">文献 21</a></strong>　Mohammed Alfatafta, Basil Alkhatib, Ahmed Alquraan, and Samer Al-Kiswany · Toward a Generic Fault Tolerance Technique for Partial Network Partitioning</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:22">文献 22</a></strong>　Marc A. Donges · Re: bnx2 cards Intermittantly Going Offline</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:23">文献 23</a></strong>　Troy Toman · Inside a CODE RED: Network Edition</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:24">文献 24</a></strong>　Kyle Kingsbury · Call Me Maybe: Elasticsearch</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:25">文献 25</a></strong>　Salvatore Sanfilippo · A Few Arguments About Redis Sentinel Properties and Fail Scenarios</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:26">文献 26</a></strong>　Nicolas Liochon · CAP: If All You Have Is a Timeout, Everything Looks Like a Partition</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:27">文献 27</a></strong>　Matthew P. Grosvenor, Malte Schwarzkopf, Ionel Gog, Robert N. M. Watson, Andrew W. Moore, Steven Hand, and Jon Crowcroft · Queues Don’t Matter When You Can JUMP Them!</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:28">文献 28</a></strong>　Theo Julienne · Debugging network stalls on Kubernetes</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:29">文献 29</a></strong>　Guohui Wang and T. S. Eugene Ng · The Impact of Virtualization on Network Performance of Amazon EC2 Data Center</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:30">文献 30</a></strong>　Brandon Philips · etcd: Distributed Locking and Service Discovery</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–60</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:31">文献 31</a></strong>　Steve Newman · A Systematic Look at EC2 I/O</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:32">文献 32</a></strong>　Naohiro Hayashibara, Xavier Défago, Rami Yared, and Takuya Katayama · The ϕ Accrual Failure Detector</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:33">文献 33</a></strong>　Jeffrey Wang · Phi Accrual Failure Detector</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:34">文献 34</a></strong>　Srinivasan Keshav. An Engineering Approach to Computer Networking: ATM Networks, the Internet, and the Telephone Network. Addison-Wesley Professional, May 1997.</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:35">文献 35</a></strong>　Othmar Kyas. ATM Networks. International Thomson Publishing, 1995.</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:36">文献 36</a></strong>　Mellanox Technologies · InfiniBand FAQ, Rev 1.3</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:37">文献 37</a></strong>　Jose Renato Santos, Yoshio Turner, and G. (John) Janakiraman · End-to-End Congestion Control for InfiniBand</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:38">文献 38</a></strong>　Jialin Li, Naveen Kr. Sharma, Dan R. K. Ports, and Steven D. Gribble · Tales of the Tail: Hardware, OS, and Application-level Sources of Tail Latency</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:39">文献 39</a></strong>　Ulrich Windl, David Dalton, Marc Martinec, and Dale R. Worley · The NTP FAQ and HOWTO</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:40">文献 40</a></strong>　John Graham-Cumming · How and why the leap second affected Cloudflare DNS</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:41">文献 41</a></strong>　David Holmes · Inside the Hotspot VM: Clocks, Timers and Scheduling Events – Part I – Windows</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:42">文献 42</a></strong>　Joran Dirk Greef · Three Clocks are Better than One</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:43">文献 43</a></strong>　Oliver Yang · Pitfalls of TSC usage</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:44">文献 44</a></strong>　Steve Loughran · Time on Multi-Core, Multi-Socket Servers</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:45">文献 45</a></strong>　James C. Corbett et al. · Spanner: Google’s Globally-Distributed Database</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:46">文献 46</a></strong>　M. Caporaloni and R. Ambrosini · How Closely Can a Personal Computer Clock Track the UTC Timescale Via the Internet?</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:47">文献 47</a></strong>　Nelson Minar · A Survey of the NTP Network</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:48">文献 48</a></strong>　Viliam Holub · Synchronizing Clocks in a Cassandra Cluster Pt. 1 – The Problem</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:49">文献 49</a></strong>　Poul-Henning Kamp · The One-Second War (What Time Will You Die?)</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:50">文献 50</a></strong>　Nelson Minar · Leap Second Crashes Half the Internet</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:51">文献 51</a></strong>　Christopher Pascoe · Time, Technology and Leaping Seconds</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:52">文献 52</a></strong>　Mingxue Zhao and Jeff Barr · Look Before You Leap – The Coming Leap Second and AWS</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:53">文献 53</a></strong>　Darryl Veitch and Kanthaiah Vijayalayan · Network Timing and the 2015 Leap Second</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:54">文献 54</a></strong>　VMware, Inc · Timekeeping in VMware Virtual Machines</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:55">文献 55</a></strong>　Victor Yodaiken · Clock Synchronization in Finance and Beyond</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:56">文献 56</a></strong>　Mustafa Emre Acer, Emily Stark, Adrienne Porter Felt, Sascha Fahl, Radhika Bhargava, Bhanu Dev, Matt Braithwaite, Ryan Sleevi, and Parisa Tabriz · Where the Wild Warnings Are: Root Causes of Chrome HTTPS Certificate Errors</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:57">文献 57</a></strong>　European Securities and Markets Authority · MiFID II / MiFIR: Regulatory Technical and Implementing Standards – Annex I</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:58">文献 58</a></strong>　Luke Bigum · Solving MiFID II Clock Synchronisation With Minimum Spend (Part 1)</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:59">文献 59</a></strong>　Oleg Obleukhov and Ahmad Byagowi · How Precision Time Protocol is being deployed at Meta</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:60">文献 60</a></strong>　John Wiseman · gpsjam.org</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 61–90</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:61">文献 61</a></strong>　Josh Levinson, Julien Ridoux, and Chris Munns · It’s About Time: Microsecond-Accurate Clocks on Amazon EC2 Instances</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:62">文献 62</a></strong>　Kyle Kingsbury · Call Me Maybe: Cassandra</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:63">文献 63</a></strong>　John Daily · Clocks Are Bad, or, Welcome to the Wonderful World of Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:64">文献 64</a></strong>　Marc Brooker · It’s About Time!</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:65">文献 65</a></strong>　Kyle Kingsbury · The Trouble with Timestamps</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:66">文献 66</a></strong>　Leslie Lamport · Time, Clocks, and the Ordering of Events in a Distributed System</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:67">文献 67</a></strong>　Justin Sheehy · There Is No Now: Problems With Simultaneity in Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:68">文献 68</a></strong>　Murat Demirbas · Spanner: Google’s Globally-Distributed Database</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:69">文献 69</a></strong>　Dahlia Malkhi and Jean-Philippe Martin · Spanner’s Concurrency Control</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:70">文献 70</a></strong>　Franck Pachot · Achieving Precise Clock Synchronization on AWS</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:71">文献 71</a></strong>　Spencer Kimball · Living Without Atomic Clocks: Where CockroachDB and Spanner diverge</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:72">文献 72</a></strong>　Murat Demirbas · Use of Time in Distributed Databases (part 4): Synchronized clocks in production databases</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:73">文献 73</a></strong>　Cary G. Gray and David R. Cheriton · Leases: An Efficient Fault-Tolerant Mechanism for Distributed File Cache Consistency</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:74">文献 74</a></strong>　Daniel Sturman, Scott Delap, Max Ross, et al · Roblox Return to Service</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:75">文献 75</a></strong>　Todd Lipcon · Avoiding Full GCs with MemStore-Local Allocation Buffers</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:76">文献 76</a></strong>　Christopher Clark, Keir Fraser, Steven Hand, Jacob Gorm Hansen, Eric Jul, Christian Limpach, Ian Pratt, and Andrew Warfield · Live Migration of Virtual Machines</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:77">文献 77</a></strong>　Mike Shaver · fsyncers and Curveballs</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:78">文献 78</a></strong>　Zhenyun Zhuang and Cuong Tran · Eliminating Large JVM GC Pauses Caused by Background IO Traffic</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:79">文献 79</a></strong>　Martin Thompson · Java Garbage Collection Distilled</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:80">文献 80</a></strong>　David Terei and Amit Levy · Blade: A Data Center Garbage Collector</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:81">文献 81</a></strong>　Martin Maas, Tim Harris, Krste Asanović, and John Kubiatowicz · Trash Day: Coordinating Garbage Collection in Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:82">文献 82</a></strong>　Martin Fowler · The LMAX Architecture</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:83">文献 83</a></strong>　Joseph Y. Halpern and Yoram Moses · Knowledge and common knowledge in a distributed environment</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:84">文献 84</a></strong>　Chuzhe Tang, Zhaoguo Wang, Xiaodong Zhang, Qianmian Yu, Binyu Zang, Haibing Guan, and Haibo Chen · Ad Hoc Transactions in Web Applications: The Good, the Bad, and the Ugly</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:85">文献 85</a></strong>　Flavio P. Junqueira and Benjamin Reed · ZooKeeper: Distributed Process Coordination</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:86">文献 86</a></strong>　Enis Söztutar · HBase and HDFS: Understanding Filesystem Usage in HBase</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:87">文献 87</a></strong>　SUSE LLC · SUSE Linux Enterprise High Availability 15 SP6 Administration Guide, Section 12: Fencing and STONITH</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:88">文献 88</a></strong>　Mike Burrows · The Chubby Lock Service for Loosely-Coupled Distributed Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:89">文献 89</a></strong>　Kyle Kingsbury · etcd 3.4.3</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:90">文献 90</a></strong>　Ensar Basri Kahveci · Distributed Locks are Dead; Long Live Distributed Locks!</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 91–120</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:91">文献 91</a></strong>　Martin Kleppmann · How to do distributed locking</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:92">文献 92</a></strong>　Salvatore Sanfilippo · Is Redlock safe?</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:93">文献 93</a></strong>　Gunnar Morling · Leader Election With S3 Conditional Writes</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:94">文献 94</a></strong>　Leslie Lamport, Robert Shostak, and Marshall Pease · The Byzantine Generals Problem</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:95">文献 95</a></strong>　Jim N. Gray · Notes on Data Base Operating Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:96">文献 96</a></strong>　Brian Palmer · How Complicated Was the Byzantine Empire?</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:97">文献 97</a></strong>　Leslie Lamport · My Writings</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:98">文献 98</a></strong>　John Rushby · Bus Architectures for Safety-Critical Embedded Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:99">文献 99</a></strong>　Jake Edge · ELC: SpaceX Lessons Learned</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:100">文献 100</a></strong>　Shehar Bano, Alberto Sonnino, Mustafa Al-Bassam, Sarah Azouvi, Patrick McCorry, Sarah Meiklejohn, and George Danezis · SoK: Consensus in the Age of Blockchains</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:101">文献 101</a></strong>　Ezra Feilden, Adi Oltean, and Philip Johnston · Why we should train AI in space</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:102">文献 102</a></strong>　James Mickens · The Saddest Moment</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:103">文献 103</a></strong>　Martin Kleppmann and Heidi Howard · Byzantine Eventual Consistency and the Fundamental Limits of Peer-to-Peer Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:104">文献 104</a></strong>　Martin Kleppmann · Making CRDTs Byzantine Fault Tolerant</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:105">文献 105</a></strong>　Evan Gilman · The Discovery of Apache ZooKeeper’s Poison Packet</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:106">文献 106</a></strong>　Jonathan Stone and Craig Partridge · When the CRC and TCP Checksum Disagree</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:107">文献 107</a></strong>　Evan Jones · How Both TCP and Ethernet Checksums Fail</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:108">文献 108</a></strong>　Cynthia Dwork, Nancy Lynch, and Larry Stockmeyer · Consensus in the Presence of Partial Synchrony</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:109">文献 109</a></strong>　Richard D. Schlichting and Fred B. Schneider · Fail-stop processors: an approach to designing fault-tolerant computing systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:110">文献 110</a></strong>　Thanh Do, Mingzhe Hao, Tanakorn Leesatapornwongsa, Tiratat Patana-anake, and Haryadi S. Gunawi · Limplock: Understanding the Impact of Limpware on Scale-out Cloud Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:111">文献 111</a></strong>　Josh Snyder and Joseph Lynch · Garbage collecting unhealthy JVMs, a proactive approach</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:112">文献 112</a></strong>　Haryadi S. Gunawi et al. · Fail-Slow at Scale: Evidence of Hardware Performance Faults in Large Production Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:113">文献 113</a></strong>　Peng Huang, Chuanxiong Guo, Lidong Zhou, Jacob R. Lorch, Yingnong Dang, Murali Chintalapati, and Randolph Yao · Gray Failure: The Achilles’ Heel of Cloud-Scale Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:114">文献 114</a></strong>　Chang Lou, Peng Huang, and Scott Smith · Understanding, Detecting and Localizing Partial Failures in Large System Software</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:115">文献 115</a></strong>　Peter Bailis and Ali Ghodsi · Eventual Consistency Today: Limitations, Extensions, and Beyond</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:116">文献 116</a></strong>　Bowen Alpern and Fred B. Schneider · Defining Liveness</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:117">文献 117</a></strong>　Flavio P. Junqueira · Dude, Where’s My Metadata?</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:118">文献 118</a></strong>　Scott Sanders · January 28th Incident Report</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:119">文献 119</a></strong>　Jay Kreps · A Few Notes on Kafka and Jepsen</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:120">文献 120</a></strong>　Marc Brooker and Ankush Desai · Systems Correctness Practices at AWS</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 121–134</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:121">文献 121</a></strong>　Andrey Satarin · Testing Distributed Systems: Curated list of resources on testing distributed systems</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:122">文献 122</a></strong>　Jack Vanlightly · Verifying Kafka transactions - Diary entry 2 - Writing an initial TLA+ spec</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:123">文献 123</a></strong>　Siddon Tang · From Chaos to Order — Tools and Techniques for Testing TiDB, A Distributed NewSQL Database</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:124">文献 124</a></strong>　Nathan VanBenschoten · Parallel Commits: An atomic commit protocol for globally distributed transactions</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:125">文献 125</a></strong>　Jack Vanlightly · Paper: VR Revisited - State Transfer (part 3)</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:126">文献 126</a></strong>　Hillel Wayne · What if the spec doesn’t match the code?</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:127">文献 127</a></strong>　Lingzhi Ouyang, Xudong Sun, Ruize Tang, Yu Huang, Madhav Jivrajani, Xiaoxing Ma, Tianyin Xu · Multi-Grained Specifications for Distributed System Model Checking and Verification</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:128">文献 128</a></strong>　Yury Izrailevsky and Ariel Tseitlin · The Netflix Simian Army</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:129">文献 129</a></strong>　Kyle Kingsbury · Jepsen: On the perils of network partitions</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:130">文献 130</a></strong>　Kyle Kingsbury · Jepsen Analyses</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:131">文献 131</a></strong>　Rupak Majumdar and Filip Niksic · Why is random testing effective for partition tolerance bugs?</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:132">文献 132</a></strong>　FoundationDB project authors · Simulation and Testing</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:133">文献 133</a></strong>　Alex Kladov · Simulation Testing For Liveness</li>
<li><strong><a href="https://ddia.vonng.com/ch9/#fn:134">文献 134</a></strong>　Alfonso Subiotto Marqués · (Mostly) Deterministic Simulation Testing in Go</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

一台机器迟迟没有回话，外面的人无法判断它已经坏了、暂时停住了，还是只有回程消息被耽搁。即使大家都同意换一个领导者，旧机器恢复后仍可能执行早已失效的工作。要让交接安全，资源本身必须能识别过期请求。最后把这些故障写成明确假设，再分别检验系统有没有做错事、还能不能继续工作。

**面对一条迟到的写请求，分别能知道什么**

| 观察位置 | 看到的事实 | 不能据此断言 |
| --- | --- | --- |
| 调用者 | 截止时刻仍无响应 | 对方从未执行 |
| 旧领导者 | 上次检查时租约有效 | 发出的写请求到达时仍有效 |
| 已经接纳令牌 34 的存储端 | 新到请求的令牌只有 33 | 发送时租约仍然有效就允许改写 |

## 三、按原文顺序梳理的 309 个知识点 {#study-points}

### 导言 {#read-9-0}

[回看原文 · 导言](https://ddia.vonng.com/ch9/)
{.study-source}

1. *背景* **章首提醒**　人在遇上意外前很容易低估它发生的可能。
2. *支撑* **故障视角**　机器数量和运行时间增加后，少见的意外也要纳入设计。
3. *核心* **本章范围**　先找出通信、时间和执行所能依赖的边界。
4. *支撑* **后续问题**　第 10 章再考察怎样在这些条件下取得共同决定。

### 故障与部分失效 {#read-9-1}

[回看原文 · 故障与部分失效](https://ddia.vonng.com/ch9/#sec_distributed_partial_failure)
{.study-source}

5. *支撑* **单机直觉**　程序员通常期望同一条指令在给定输入下产生确定结果。
6. *支撑* **硬件异常**　一台机器遇到内部错误时可能整体停止，避免继续交出坏结果。
7. *支撑* **多机差异**　网络断开后各机器仍有自己的处理器，可以分别继续执行。
8. *背景* **机房案例**　书中运维经历包括供电、交换设备与温控等多种问题。
9. *核心* **局部视角**　某一部分出了问题，其他参与者未必知道坏在哪里。
10. *支撑* **时序影响**　同样的故障发生在不同操作之间，结果可能不同。
11. *支撑* **工程要求**　故障处理本身也是分布式协议的一部分。
12. *支撑* **设计目标**　即便不能完全消除故障，也要限定哪些结果绝不允许出现。

### 不可靠的网络 {#read-9-2}

[回看原文 · 不可靠的网络](https://ddia.vonng.com/ch9/#sec_distributed_networks)
{.study-source}

13. *支撑* **通信边界**　一个节点不能直接查看另一节点此刻的内存。
14. *支撑* **共享服务**　即使应用向同一存储服务取数据，也要经过网络。
15. *支撑* **去程丢失**　请求可能根本没有到达。
16. *支撑* **去程等待**　请求也许仍在队列中。
17. *支撑* **节点停止**　远端机器可能已经崩溃或断电。
18. *支撑* **进程停顿**　远程进程可能稍后才有机会运行。
19. *支撑* **回程丢失**　对方已经执行，结果却没能返回。
20. *支撑* **回程等待**　对方已发出答复，网络仍在排队。
21. *核心* **[图 9-1](https://ddia.vonng.com/ch9/#fig_distributed_network) · 看发送端**　去程丢、远端宕机和回程丢，在用户一侧都只表现为没有回答。
22. *支撑* **观察限制**　发起方难以从沉默判定哪一种经过为真。
23. *支撑* **工程办法**　通常设一个期限，到期再决定是否重试或切换。
24. *核心* **结果不确定**　超时并不撤销已经产生的远程效果。

### TCP 的局限性 {#read-9-3}

[回看原文 · TCP 的局限性](https://ddia.vonng.com/ch9/#sec_distributed_tcp)
{.study-source}

25. *支撑* **连接抽象**　应用可把相互关联的数据当作连续流来使用。
26. *背景* **替代方案**　QUIC、WebRTC 等也需要应对丢失和流量变化。
27. *支撑* **发送调节**　网络拥挤时要降低在途流量。
28. *支撑* **接收调节**　对方来不及读取时也要放慢。
29. *核心* **本地完成**　写入套接字成功可能只说明数据进了本机缓冲区。
30. *支撑* **传输层确认**　对端机器确认收到字节，不表示应用已把交易提交。
31. *支撑* **丢失歧义**　没等到确认既可能是数据丢失，也可能是确认丢失。
32. *支撑* **恢复尝试**　TCP 可以重传，但持续断线时重传也不会成功。
33. *支撑* **最终放弃**　等待和重试超过协议配置后，连接仍可能报错。
34. *核心* **上层影响**　HTTP、RPC 等即使依赖可靠传输，也要面对远端执行结果未知。

### 实践中的网络故障 {#read-9-4}

[回看原文 · 实践中的网络故障](https://ddia.vonng.com/ch9/#sec_distributed_network_faults)
{.study-source}

35. *背景* **研究样本**　一项中型数据中心研究平均每月观察到约 12 次网络故障。
36. *支撑* **影响范围**　该样本约一半影响单机，另一半会隔离整个机架。
37. *支撑* **地域风险**　长距离光纤同样可能因物理原因中断。
38. *支撑* **短时影响**　即使几分钟后自行恢复，也足以触发故障切换。
39. *支撑* **方向差异**　收到请求不保证响应可以沿反向路径回来。
40. *核心* **术语区分**　通信断开造成的分区与第 7 章主动划分数据无关。
41. *支撑* **处理原则**　如果不能容忍分区，至少要知道如何安全停下并恢复。
42. *支撑* **验证方式**　可以模拟故障，检查此前设想的保护是否真的发生。

### 故障检测 {#read-9-5}

[回看原文 · 故障检测](https://ddia.vonng.com/ch9/#id307)
{.study-source}

43. *支撑* **流量调度**　负载均衡器希望把异常实例移出候选池。
44. *支撑* **复制切换**　单主数据库要决定何时让其他副本接替。
45. *支撑* **进程故障**　若机器仍运行，操作系统可能拒绝到已关闭端口的请求。
46. *支撑* **连接信号**　已有连接有时会收到 FIN 或 RST。
47. *支撑* **本机协助**　其他还活着的组件可能主动通报进程退出。
48. *支撑* **设备线索**　知道交换设备状态时有时能识别物理链路故障。
49. *支撑* **路由信号**　路由设备也可能返回目的地不可达的消息。
50. *核心* **缺少证据**　上述通知本身也经过不可靠网络，没收到不能说明健康。
51. *支撑* **兜底办法**　仍需要等待期限或其他怀疑机制。

### 超时和无界延迟 {#read-9-6}

[回看原文 · 超时和无界延迟](https://ddia.vonng.com/ch9/#sec_distributed_queueing)
{.study-source}

52. *支撑* **长超时**　优点是暂时性慢响应较少引起误报。
53. *支撑* **长超时代价**　真正宕机后会更迟安排接替。
54. *支撑* **短超时**　能更快发现沉默。
55. *支撑* **短超时代价**　仍在工作的节点可能被宣布死亡。
56. *支撑* **重复结果**　原节点继续处理时，接替者又执行同一任务。
57. *支撑* **额外负担**　重新分发工作会增加其他节点的压力。
58. *支撑* **假设一**　每条成功送达的消息最多用 d，超过则视作丢失。
59. *支撑* **假设二**　健康节点处理最多用 r。
60. *核心* **算式**　去程 d 加处理 r 加回程 d，总界为 2d + r。
61. *支撑* **能推断什么**　过界说明这条正常路径的假定有一处没有满足。
62. *支撑* **现实差距**　常见的分组网络没有这种严格时限，进程也可能任意暂停。
63. *核心* **高分位局限**　平时再快也不能把一次罕见的长尾判成绝对不可能。

### 网络拥塞与排队 {#read-9-7}

[回看原文 · 网络拥塞与排队](https://ddia.vonng.com/ch9/#network-congestion-and-queueing)
{.study-source}

64. *支撑* **排队直觉**　同一路程在空闲和拥挤时所花时间差别很大。
65. *支撑* **[图 9-2](https://ddia.vonng.com/ch9/#fig_distributed_switch_queueing) · 交换机**　来自端口 1、2、4 的流量争用同一个出口。
66. *支撑* **出口受限**　出口不能同时把全部包发走，剩余包先排队。
67. *支撑* **队满后果**　缓冲耗尽会丢包，可靠传输随后可能重发。
68. *支撑* **目标机器**　即使包到了网卡，忙碌的 CPU 也可能没有及时处理。
69. *支撑* **虚拟机**　同一宿主上别的客户运行时，来包可能等待虚拟机重新获调度。
70. *支撑* **发送端**　TCP 也会限制未确认数据量，后续字节因此等待。
71. *核心* **时延构成**　观察到的往返时间同时包含传输、排队与处理。
72. *支撑* **语音选择**　迟到的音频片段可能已经没有播放价值。
73. *支撑* **传输选择**　部分实时语音宁可跳过丢失的数据，也不等重发。
74. *支撑* **共享影响**　别人的大批量工作能突然改变自己的网络时延。
75. *支撑* **现场测量**　应观察较长时间、不同负载下的响应分布。
76. *支撑* **动态阈值**　根据延迟和抖动调整超时，比一成不变的常数更能反映环境。
77. *背景* **实际系统**　Akka 和 Cassandra 使用过 Phi 累积故障检测器。
78. *背景* **协议类比**　TCP 重传计时也会根据观测延迟调整。

### 同步网络与异步网络 {#read-9-8}

[回看原文 · 同步网络与异步网络](https://ddia.vonng.com/ch9/#sec_distributed_sync_networks)
{.study-source}

79. *支撑* **通话需求**　实时通话要持续传送声音，太迟到达就失去了意义。
80. *支撑* **预留电路**　建立连接时为路径两端预留固定份额直到通话结束。
81. *支撑* **节拍例子**　ISDN 每秒固定运行 4,000 帧。
82. *支撑* **每帧分配**　每路通话在两个方向每帧各有 16 位。
83. *核心* **换算**　一秒除以 4,000 等于 250 微秒，因此每 250 微秒有一次固定发送机会。
84. *支撑* **结果**　及时送出语音无需和其他通话逐包争抢份额。

### 我们不能简单地让网络延迟可预测吗？ {#read-9-9}

[回看原文 · 我们不能简单地让网络延迟可预测吗？](https://ddia.vonng.com/ch9/#can-we-not-simply-make-network-delays-predictable)
{.study-source}

85. *支撑* **计算机流量**　下载对象或发送网页常出现短促的大流量。
86. *支撑* **闲置问题**　静态给每条连接留份额，连接空闲时其他人可能用不上。
87. *支撑* **高峰收益**　动态共享能让当前忙碌的连接使用更多空闲容量。
88. *核心* **成本**　忙碌期需要排队，因此延迟难以事先承诺。
89. *背景* **机制尝试**　ATM、InfiniBand 的服务质量机制和流量控制工具体现了不同选择。
90. *支撑* **准入条件**　想严格保证某项服务，常要限制其他流量。
91. *支撑* **CPU类比**　一颗核在多个线程间动态共享也有类似的等待问题。
92. *支撑* **部署条件**　受控专用环境比多租户网络更容易控制最坏情形。
93. *支撑* **外部路径**　公网路由变化也是单个应用难以控制的变量。
94. *核心* **工程定位**　即使优化了常态延迟，协议仍需处理意外延迟。

### 不可靠的时钟 {#read-9-10}

[回看原文 · 不可靠的时钟](https://ddia.vonng.com/ch9/#sec_distributed_clocks)
{.study-source}

95. *支撑* **持续时间问题**　请求已经等了多久、某个请求分位数是多少，都要测量时长。
96. *支撑* **区间统计**　最近五分钟有多少请求也需要明确时间窗口。
97. *支撑* **日历问题**　文章发布时间、提醒发送时间要与真实世界的日期对齐。
98. *支撑* **日志对照**　比较不同机器的日志还要关心两台钟的偏差。
99. *核心* **分类在先**　先区分是要测时长还是给事件标日期。
100. *支撑* **跨机困难**　各节点使用各自的物理时钟，网络同步仍有误差。

### 单调时钟与日历时钟 {#read-9-11}

[回看原文 · 单调时钟与日历时钟](https://ddia.vonng.com/ch9/#sec_distributed_monotonic_timeofday)
{.study-source}

101. *支撑* **两套接口**　操作系统常向程序同时提供这两种读数。
102. *支撑* **选择原则**　根据计算目的选择，即使它们底层可能共用硬件计时来源。

### 日历时钟 {#read-9-12}

[回看原文 · 日历时钟](https://ddia.vonng.com/ch9/#time-of-day-clocks)
{.study-source}

103. *支撑* **纪元例子**　常用时间戳从 1970 年 1 月 1 日 UTC 起计数。
104. *背景* **Linux接口**　`CLOCK_REALTIME` 用于读取日历时间。
105. *背景* **Java接口**　System.currentTimeMillis 提供毫秒表示的日历时间。
106. *支撑* **跨机意图**　同步后可以大致比较不同节点的时间。
107. *核心* **回拨**　NTP 等校准可能使后一次读数反而更小。
108. *支撑* **精度局限**　接口单位写成毫秒不代表每一毫秒都能获得不同值。
109. *支撑* **时区区分**　夏令时与本地显示变化还要和 UTC 表示区分。

### 单调时钟 {#read-9-13}

[回看原文 · 单调时钟](https://ddia.vonng.com/ch9/#monotonic-clocks)
{.study-source}

110. *核心* **计算方法**　在一个节点记录开始和结束读数，用差值算耗时。
111. *支撑* **任意起点**　绝对数字本身不必代表日历时间。
112. *背景* **Java选择**　System.nanoTime 适合在同一运行环境中取差。
113. *支撑* **跨核细节**　操作系统需要处理底层不同 CPU 计时来源之间的差别。
114. *支撑* **速率变化**　单调计时在渐进校准中仍可能略为变快或变慢。
115. *背景* **调整幅度**　书中提到的 NTP 渐进调整上限例子为 0.05%。
116. *支撑* **跨机限制**　A 机的起点与 B 机不同，不能拿绝对读数当统一时间轴。

### 时钟同步和准确性 {#read-9-14}

[回看原文 · 时钟同步和准确性](https://ddia.vonng.com/ch9/#sec_distributed_clock_accuracy)
{.study-source}

117. *支撑* **晶体差异**　石英振荡器走速会随机器和温度改变。
118. *支撑* **漂移假设**　Google 的例子采用最高 200 ppm。
119. *核心* **换算**　三十秒乘以百万分之二百，可能积累约 6 毫秒偏差。
120. *支撑* **长期后果**　连续一天未校准就可能相差约 17 秒。
121. *支撑* **配置错误**　机器可能没有及时获得校准或使用不可靠的时间源。
122. *支撑* **故障传播**　上游授时服务器自身走错会影响许多下游。
123. *支撑* **链路差异**　校准需要估计网络传输耗时，两个方向的延迟可能不同。
124. *背景* **测量实例**　书中一项互联网同步实验最小误差为 35 毫秒，延迟尖峰时可接近一秒。
125. *支撑* **闰秒差异**　不同机器对额外一秒的处理办法可能不同。
126. *支撑* **虚拟化**　宿主调度和暂停也会影响客户机计时。
127. *支撑* **终端限制**　不能假设用户设备都由可靠的管理员校准。
128. *背景* **严格需要**　部分金融业务要求相对 UTC 的偏差不超过 100 微秒。
129. *支撑* **高精度方案**　GPS、PTP 和相应硬件可以降低误差，仍需说明环境条件。

### 对同步时钟的依赖 {#read-9-15}

[回看原文 · 对同步时钟的依赖](https://ddia.vonng.com/ch9/#sec_distributed_clocks_relying)
{.study-source}

130. *支撑* **隐含前提**　许多程序默认一天有固定秒数、时钟持续向前。
131. *支撑* **静默错误**　错钟未必让服务器报错，却可能悄悄改变数据顺序。
132. *核心* **运维要求**　若正确性依赖同步，就应主动测量各节点偏差。
133. *支撑* **处理措施**　大幅偏离允许范围的节点不应继续参与依赖这一假设的决定。

### 用于事件排序的时间戳 {#read-9-16}

[回看原文 · 用于事件排序的时间戳](https://ddia.vonng.com/ch9/#sec_distributed_lww)
{.study-source}

134. *支撑* **[图 9-3](https://ddia.vonng.com/ch9/#fig_distributed_timestamps) · 第一步**　A 在节点 1 写下 x = 1。
135. *支撑* **第二步**　该值复制到节点 3。
136. *支撑* **第三步**　B 看到 1 才能把它递增为 2。
137. *核心* **两个时间**　A 的时间戳为 42.004 秒，B 的时间戳却是 42.003 秒。
138. *支撑* **误差规模**　节点的时钟只差不到 3 毫秒就能造成这次颠倒。
139. *支撑* **错误裁决**　按更大时间戳保留写入，会把 B 的递增丢掉。
140. *支撑* **可见后果**　用户可能收到成功，写入却从结果中消失。
141. *支撑* **依赖倒置**　两笔操作并不并发，B 明确读过 A 的值。
142. *支撑* **相等时间**　另一风险是多个写入获得相同时间戳。
143. *支撑* **等待成本**　即使保证偏差有界，发生间隔短于误差时也要额外处理。
144. *支撑* **方向**　要表达因果先后时可以使用逻辑时钟。

### 带置信区间的时钟读数 {#read-9-17}

[回看原文 · 带置信区间的时钟读数](https://ddia.vonng.com/ch9/#clock-readings-with-a-confidence-interval)
{.study-source}

145. *支撑* **误差来源**　校准时的往返时间以及后续漂移都会影响可信范围。
146. *支撑* **区间表示**　读数可能落在 10.3 到 10.5 秒之间，中心值为 10.4 秒。
147. *支撑* **半宽换算**　中心到任一端为 100 毫秒。
148. *核心* **含义差异**　有给定置信水平的估计和始终成立的硬上界需要区分。
149. *支撑* **常见缺失**　许多系统接口只给单个读数，隐藏了误差范围。
150. *支撑* **接口用途**　显露范围才能知道两个时间读数是否足以判序。

### 用于全局快照的同步时钟 {#read-9-18}

[回看原文 · 用于全局快照的同步时钟](https://ddia.vonng.com/ch9/#sec_distributed_spanner)
{.study-source}

151. *支撑* **单机线索**　MVCC 可以根据事务编号决定哪些修改属于快照。
152. *支撑* **跨机难题**　多节点需要能比较的进度，统一分配每个编号可能成为瓶颈。
153. *支撑* **时间办法**　可以尝试用带边界的物理时间作为跨节点顺序的依据。
154. *核心* **严格判据**　如果 A 最晚可能时刻早于 B 最早可能时刻，就能确认 A 在前。
155. *支撑* **重叠情况**　两个区间重叠时仅凭读数不足以断言先后。
156. *支撑* **等待动作**　Spanner 在读写事务提交路径上等待，让不确定窗口过去。
157. *支撑* **因果目标**　后来读到这次修改的事务能够排在它之后。
158. *背景* **设施**　Google 在数据中心布置 GPS 接收器或原子钟，书中给出约 7 毫秒的同步误差量级。
159. *支撑* **性能联系**　误差越小，为确定顺序所需等待就越短。

### 进程暂停 {#read-9-19}

[回看原文 · 进程暂停](https://ddia.vonng.com/ch9/#sec_distributed_clocks_pauses)
{.study-source}

160. *支撑* **领导权安排**　只有持有有效租约的节点才能以领导者身份处理请求。
161. *支撑* **失效接管**　一个节点不再续租，等到期限后另一个节点可以接任。
162. *支撑* **循环直觉**　在每次处理请求之前检查剩余时间，不足时先续租。
163. *支撑* **第一处风险**　到期时间由一台机器确定，检查却在另一台机器进行。
164. *支撑* **租期例子**　若远端给出当前时间加 30 秒，时差会影响本地计算的剩余时间。
165. *核心* **第二处风险**　即使检查时准确，检查完到执行之间仍可发生暂停。
166. *支撑* **十五秒例子**　在线程确认权限附近暂停 15 秒，继续执行时授权可能已经改变。
167. *支撑* **未知经历**　程序从下一条指令恢复，不会自动重跑前面的判断。
168. *支撑* **垃圾回收**　某些 GC 工作会让全部应用线程暂停。
169. *支撑* **虚拟化**　宿主可以暂停某台虚拟机迁移它。
170. *支撑* **设备休眠**　合上笔记本再打开，设备继续执行以前的工作。
171. *支撑* **处理器争用**　同机其他虚拟机也能占走处理时间。
172. *支撑* **磁盘等待**　看似普通的调用可能因文件访问或网络存储而卡住。
173. *支撑* **内存压力**　访问已被换出的页可能等待磁盘。
174. *支撑* **人为控制**　操作系统信号也可使应用暂停和继续。
175. *核心* **最后一次检查问题**　在任何一次检查之后，线程都可能再次暂停。
176. *支撑* **设计后果**　不能只依赖请求发起者记得自己仍有权限。

### 响应时间保证 {#read-9-20}

[回看原文 · 响应时间保证](https://ddia.vonng.com/ch9/#sec_distributed_clocks_realtime)
{.study-source}

177. *支撑* **需求区分**　交互网页希望反应快，硬实时控制则把截止时间写进正确性。
178. *支撑* **调度要求**　操作系统要能限定何时给关键任务分配 CPU。
179. *支撑* **程序要求**　运行时、库和应用自身的停顿也要受到限制。
180. *支撑* **资源要求**　磁盘、内存回收等隐式等待都可能破坏上界。
181. *核心* **成本**　满足严格期限需要专门的软硬件和验证，许多服务器不具备这些条件。

### 限制垃圾回收的影响 {#read-9-21}

[回看原文 · 限制垃圾回收的影响](https://ddia.vonng.com/ch9/#sec_distributed_gc_impact)
{.study-source}

182. *支撑* **实现取舍**　不同垃圾回收器对吞吐、内存与暂停时间的偏好不同。
183. *背景* **工具线索**　Java 的 G1、ZGC、Shenandoah 和 Go 运行时都涉及暂停控制。
184. *支撑* **另一选择**　部分语言的内存管理方式不需要同类追踪式 GC。
185. *支撑* **主动调度**　可在较大回收开始前把流量交给其他节点。
186. *支撑* **进程轮换**　某些工作负载可在积累过多垃圾前轮换进程。
187. *核心* **剩余问题**　限制了垃圾回收也没消除调度、换页和网络等其他延迟。

### 知识、真相和谎言 {#read-9-22}

[回看原文 · 知识、真相和谎言](https://ddia.vonng.com/ch9/#sec_distributed_truth)
{.study-source}

188. *支撑* **视角转换**　一个节点只知道自己经历过的事，不能立刻掌握整个系统。
189. *支撑* **消息局限**　所有外部信息都可能在到达前过时。
190. *核心* **分析起点**　先约定什么可能出错，再说明在这些条件下算法能保护什么。

### 多数派原则 {#read-9-23}

[回看原文 · 多数派原则](https://ddia.vonng.com/ch9/#sec_distributed_majority)
{.study-source}

191. *支撑* **单向失联**　一台机器能收到别人的消息，却发不出回复，自己感觉仍然活着。
192. *支撑* **隔离场景**　一台与外界失联的机器可能照常运行本地代码。
193. *支撑* **暂停恢复**　长暂停期间其余节点已把任务重新分配。
194. *核心* **谁算在任**　原节点相信自己仍在任，并不能使集群承认它的决定。
195. *支撑* **多数作用**　让足够多个节点参与关键决定能避免完全分离的小组各自决定。
196. *支撑* **交集性质**　两个严格多数必有共同成员。
197. *支撑* **边界**　共同成员还要遵守协议，才能避免互相矛盾的决定。
198. *支撑* **实际含义**　被多数宣布失效的旧机器可能确实仍在执行。

### 分布式锁和租约 {#read-9-24}

[回看原文 · 分布式锁和租约](https://ddia.vonng.com/ch9/#sec_distributed_lock_fencing)
{.study-source}

199. *支撑* **典型用途**　同一个分片只允许一个领导者接受相关修改。
200. *支撑* **文件用途**　多个客户端直接改同一文件可能损坏内容。
201. *支撑* **任务用途**　昂贵工作不希望多台机器重复执行。
202. *核心* **需求分层**　重复执行只是浪费资源，和重复执行会破坏数据，需要的保护强度不同。
203. *支撑* **[图 9-4](https://ddia.vonng.com/ch9/#fig_distributed_lease_pause) · 旧客户端暂停**　客户端一拿到租约，随后停止执行。
204. *支撑* **接替者**　原租约到期，客户端二取得有效授权并开始写入。
205. *支撑* **恢复冲突**　客户端一从停顿处继续，仍按先前的判断修改同一文件。
206. *背景* **实践联系**　HBase 曾经出现过这类问题。
207. *核心* **[图 9-5](https://ddia.vonng.com/ch9/#fig_distributed_lease_delay) · 请求本身迟到**　客户端一完全没有暂停，过期前已发出写请求。
208. *支撑* **网络越过交接**　该消息滞留在网络中，等客户端二接管以后才抵达。
209. *支撑* **共同后果**　只在客户端检查时间，两条路径都可能让旧写影响新状态。

### 用栅栏机制隔离僵尸与延迟请求 {#read-9-25}

[回看原文 · 用栅栏机制隔离僵尸与延迟请求](https://ddia.vonng.com/ch9/#sec_distributed_fencing_tokens)
{.study-source}

210. *支撑* **物理隔离**　可以尝试关闭旧机器，但无法追回已经发出去的消息。
211. *核心* **授予编号**　锁服务每次授予新租约时返回更大的令牌。
212. *支撑* **携带要求**　每次对受保护存储执行修改时都带上本次令牌。
213. *支撑* **存储责任**　存储端保留自己已接受的最大授权编号。
214. *支撑* **[图 9-6](https://ddia.vonng.com/ch9/#fig_distributed_fencing) · 第一次授权**　客户端一取得 33，随后长时间停顿。
215. *支撑* **第二次授权**　客户端二取得 34，并用它访问存储。
216. *支撑* **存储推进**　接受新的写入后，存储端已知道 34。
217. *核心* **拒绝迟到请求**　后到的 33 小于已知的 34，因此旧修改不能生效。
218. *支撑* **交接细节**　新持有者拿到令牌后应立即在存储端执行一次写入，完成后才建立这道保护。
219. *支撑* **命名联系**　Chubby 的序列器与若干协议的纪元、投票或任期编号都表达代次。
220. *背景* **实现例子**　ZooKeeper 的事务顺序和 Hazelcast 的 FencedLock 可用于相关场景。
221. *支撑* **接口限制**　如果资源完全不检查请求的代次，单独发令牌没有保护效果。
222. *支撑* **存储接口**　S3、Azure Blob Storage 等的条件写接口可用资源版本限定操作。

### 多副本隔离 {#read-9-26}

[回看原文 · 多副本隔离](https://ddia.vonng.com/ch9/#fencing-with-multiple-replicas)
{.study-source}

223. *支撑* **单机条件**　一台存储只要保存已见最大令牌，就能识别更早授权。
224. *支撑* **无主难题**　不同副本可能看到不同的最大令牌。
225. *核心* **版本安排**　把令牌放在排序靠前的位置，先比较代次。
226. *支撑* **[图 9-7](https://ddia.vonng.com/ch9/#fig_distributed_fencing_leaderless) · 新写入**　客户端二以 34 开头的版本写到副本一和二，达到法定人数。
227. *支撑* **落后副本**　它没能联系到副本三。
228. *支撑* **旧写到达**　客户端一的 33 在前两份不生效，在第三份却可能暂时成功。
229. *核心* **读取依据**　之后的相交仲裁读至少能遇到一个 34 开头的值。
230. *支撑* **胜出条件**　不管同一代内的后续编号多大，33 代仍排在 34 代前面。
231. *支撑* **范围限定**　这一解释依赖书中约定的版本比较和仲裁集合。

### 拜占庭故障 {#read-9-27}

[回看原文 · 拜占庭故障](https://ddia.vonng.com/ch9/#sec_distributed_byzantine)
{.study-source}

232. *支撑* **前提变化**　前面令牌例子假定客户端会按协议携带自己得到的编号。
233. *支撑* **错误类别**　无意暂停与主动报告错误信息需要不同的系统模型。
234. *支撑* **问题来源**　两将军例子强调消息不可靠，拜占庭问题还要考虑参与者行为。
235. *支撑* **目标**　在允许数量的异常参与者存在时，正常参与者仍能得出一致结果。
236. *支撑* **应用范围**　某些高风险硬件环境或参与方彼此不完全信任的环境需要考虑此类问题。
237. *支撑* **常见部署**　同一机构控制的数据中心通常更关注崩溃、网络和暂停。
238. *核心* **故障比例**　书中讨论的大多数 BFT 算法要求正常节点超过三分之二。
239. *支撑* **四节点例子**　四份中最多一份异常才符合这个条件。
240. *支撑* **共同缺陷**　若所有副本运行同一个有缺陷的程序，增加相同副本并不能保证错误彼此独立。
241. *支撑* **实施代价**　用不同实现降低共同缺陷需要额外开发与验证工作。

### 弱形式的谎言 {#read-9-28}

[回看原文 · 弱形式的谎言](https://ddia.vonng.com/ch9/#weak-forms-of-lying)
{.study-source}

242. *支撑* **较弱防护**　不采用完整 BFT 仍可针对常见意外错误做检查。
243. *支撑* **传输内容**　应用需要判断底层传输能否提供所需的数据完整性。
244. *支撑* **公开服务**　收到请求时应验证输入，不能把任意外部值都当作可信。
245. *支撑* **时间来源**　NTP 可用多个来源减少单个错误时间源的影响。
246. *支撑* **能力边界**　针对特定异常的检查不能代替完整的任意故障模型。

### 系统模型与现实 {#read-9-29}

[回看原文 · 系统模型与现实](https://ddia.vonng.com/ch9/#sec_distributed_system_model)
{.study-source}

247. *核心* **两个维度**　先选时间假设，再选允许哪些节点故障。
248. *支撑* **同步模型**　延迟上限已知不表示消息瞬间到达。
249. *支撑* **时钟条件**　有偏差上界也不表示所有钟完全相等。
250. *支撑* **部分同步**　平时的时间界限可以在故障阶段暂时失效。
251. *支撑* **纯异步**　不凭等待多久认定某个事件一定已经发生。
252. *支撑* **停止模型**　假设进程一旦崩溃就永远不再响应。
253. *支撑* **恢复模型**　节点可以在未知时刻回来，通常只恢复已持久写入的状态。
254. *核心* **慢节点**　健康检查有回复仍可能无法在合理时间内完成业务。
255. *背景* **网卡例子**　千兆接口出现驱动问题时吞吐可能跌到每秒 1 Kb。
256. *支撑* **资源例子**　进程持续做垃圾回收或 SSD 性能严重波动，也会表现为慢失效。
257. *支撑* **功能局部失效**　后台线程退出，主进程还可以处理其他接口。
258. *支撑* **任意故障**　放宽到拜占庭模型时允许参与者做出任意行为。
259. *支撑* **组合**　常见环境可用部分同步与崩溃恢复近似，仍需检查假设。

### 定义算法的正确性 {#read-9-30}

[回看原文 · 定义算法的正确性](https://ddia.vonng.com/ch9/#defining-the-correctness-of-an-algorithm)
{.study-source}

260. *核心* **定义顺序**　先写出算法对外要保证的属性，再谈实现正确与否。
261. *支撑* **令牌一**　不允许两次不同请求拿到相同数字。
262. *支撑* **令牌二**　若 x 完成后 y 才开始，应有 x 的令牌小于 y 的令牌。
263. *支撑* **并发边界**　上一条明确约束的是有先后关系的请求。
264. *支撑* **令牌三**　没有崩溃的请求者最终应得到响应。
265. *支撑* **量词**　只在一次顺利执行中满足要求还不能说明所有允许执行都正确。

### 安全性与活性 {#read-9-31}

[回看原文 · 安全性与活性](https://ddia.vonng.com/ch9/#sec_distributed_safety_liveness)
{.study-source}

266. *支撑* **分类**　唯一性和顺序属于安全要求，最终得到回答属于活性要求。
267. *核心* **安全反例**　两次返回同一个令牌时，第二次返回已经构成可指出的违规。
268. *支撑* **无法抹去**　以后发再多正确的令牌也不能改变曾经重复的历史。
269. *支撑* **活性特点**　等待再长一段有限时间，也可能下一步就收到回答。
270. *支撑* **收敛例子**　最终会一致没有规定必须在几秒内完成。
271. *支撑* **设计侧重**　在不利时序中仍应保住安全性。
272. *支撑* **恢复条件**　活性往往需要网络最终恢复或足够多节点可以工作。
273. *核心* **解释承诺**　应写清何时允许暂停、何时要求继续推进。

### 将系统模型映射到现实世界 {#read-9-32}

[回看原文 · 将系统模型映射到现实世界](https://ddia.vonng.com/ch9/#mapping-system-models-to-the-real-world)
{.study-source}

274. *支撑* **持久假设**　崩溃恢复模型通常把落盘记录当成重启后可恢复。
275. *支撑* **现实偏差**　磁盘损坏或数据丢失可能使这个前提失效。
276. *支撑* **法定人数边界**　原来参与决定的节点若忘记已承诺的内容，仅数人数不足以保护历史。
277. *核心* **实现责任**　对模型外问题也要决定如何停止、告警或交由运维处理。
278. *支撑* **理论价值**　清楚的假设有助于识别故障为什么越过保证边界。

### 形式化方法和随机测试 {#read-9-33}

[回看原文 · 形式化方法和随机测试](https://ddia.vonng.com/ch9/#sec_distributed_formal)
{.study-source}

279. *支撑* **验证对象**　既要问设计是否正确，也要问实现有没有偏离设计。
280. *支撑* **证明路线**　根据模型和规范检查性质。
281. *支撑* **测试路线**　生成许多执行并检查不变式，尝试找出反例。
282. *支撑* **互补**　模型能清楚刻画设计，运行实现能暴露代码和环境细节。

### 模型检查与规范语言 {#read-9-34}

[回看原文 · 模型检查与规范语言](https://ddia.vonng.com/ch9/#model-checking-and-specification-languages)
{.study-source}

283. *支撑* **建模过程**　把协议写成允许发生的状态变化，列出要维持的性质。
284. *核心* **枚举范围**　工具可在设定的有限规模内探索许多交错和异常。
285. *支撑* **发现问题**　给出的反例能显示系统怎样一步步走到违规状态。
286. *支撑* **规模限制**　节点和事件增加会迅速扩大状态空间。
287. *背景* **实践线索**　书中提及 CockroachDB、TiDB、Kafka 等项目对规范与验证的应用。
288. *支撑* **实现落差**　规范正确仍需要核对实际代码是否遵循规范。

### 故障注入 {#read-9-35}

[回看原文 · 故障注入](https://ddia.vonng.com/ch9/#sec_fault_injection)
{.study-source}

289. *支撑* **测试对象**　直接运行接近实际部署的软件。
290. *支撑* **环境选择**　可以在模拟生产的环境中观察，也有团队在生产环境做受控实验。
291. *支撑* **检查重点**　故障期间和恢复后都要检查数据和服务行为。
292. *支撑* **操作历史**　记录调用与结果，确认它们符合系统宣称的保证。
293. *支撑* **局限**　现实调度难以完全控制，偶发问题可能很难再次出现。

### 确定性模拟测试 {#read-9-36}

[回看原文 · 确定性模拟测试](https://ddia.vonng.com/ch9/#deterministic-simulation-testing)
{.study-source}

294. *核心* **替换边界**　把网络、时钟和输入输出接到模拟组件。
295. *支撑* **控制顺序**　模拟器决定哪条消息先到、何时触发暂停或失败。
296. *支撑* **随机探索**　大量运行不同场景，比逐个手写交错覆盖更多组合。
297. *支撑* **确定重现**　发现错误后把同一组选择重新执行。
298. *支撑* **应用内方案**　FoundationDB 使用 Flow 等方式让应用适合模拟运行。
299. *支撑* **运行时方案**　也可在库或运行时层提供替代接口，如 Rust 中的 Madsim。
300. *支撑* **环境方案**　在更底层控制执行环境可以减少对应用内部的修改。
301. *支撑* **分叉探索**　Antithesis 可从少见状态继续尝试多条后续路径。
302. *支撑* **虚拟时间**　TigerBeetle 等可以直接推进到超时点，无须真的等过同样时长。
303. *核心* **前提**　要让失败稳定重现，必须尽量控制所有会影响结果的非确定性来源。
304. *支撑* **成本**　真实代码与模拟器之间需要预留可替换的边界。

### 总结 {#read-9-37}

[回看原文 · 总结](https://ddia.vonng.com/ch9/#summary)
{.study-source}

305. *核心* **网络边界**　没有回应不能证明请求是否到达。
306. *支撑* **时钟边界**　有日期时间戳不代表已知事件的因果顺序。
307. *支撑* **进程边界**　任意两步之间都可能出现长时间停顿。
308. *支撑* **决策边界**　单个节点的看法需要协议和其他参与者的证据支持。
309. *支撑* **验证边界**　分别说明如何维护安全、何时恢复进展、用什么办法查找反例。

## 四、逻辑关系 {#relations}

**部分故障与通信**

- 一部分组件不能工作 `--并列-->` 其余组件继续运行 `--因果-->` 不同参与者看到不同情况
- 没有收到答复 `--对比-->` 可以证明远端从未执行

**传输、故障与检测**

- 进入本地缓冲区 `--递进-->` 对端收到字节 `--递进-->` 应用处理 `--递进-->` 业务提交
- 链路拥挤触发拥塞控制 `--对比-->` 接收者来不及处理触发流量控制
- 共享设备故障 `--因果-->` 整架节点同时不可达
- 可能收到明确差错 `--对比-->` 也可能只能观察到沉默

**等待、排队与网络资源**

- 缩短超时 `--因果-->` 较快切换 `--因果-->` 也更容易错判慢节点
- 已知每段上界才能推出总上界 `--对比-->` 实际测量只能说明曾经多快
- 多个输入争用一个出口 `--因果-->` 排队 `--因果-->` 缓冲用尽 `--因果-->` 丢包和重传
- 拥塞程度变化 `--因果-->` 响应分布变化 `--因果-->` 故障检测阈值也需要调整
- 预留传输份额 `--因果-->` 每帧固定机会 `--因果-->` 可以限定等待
- 固定预留换来可预测性 `--对比-->` 动态共享提高闲时资源利用率

**日历时间与耗时**

- 测量一段耗时 `--对比-->` 标记某个日历时刻
- 实际时间校正发生回拨 `--因果-->` 两次日历读数相减可能为负
- 同机取差可测时长 `--对比-->` 不同机器绝对读数不可直接相减

**同步误差与事件顺序**

- 走速误差乘以未校准时长 `--因果-->` 累计偏差
- 错误时间戳看似正常 `--因果-->` 故障容易被隐藏 `--因果-->` 需主动核对时钟
- 节点3的钟略慢 `--因果-->` B 的时间戳更小 `--因果-->` 按最大时间戳合并丢掉递增
- 一个精确外观的数字 `--对比-->` 包含误差信息的一段区间
- 知道误差边界 `--递进-->` 等待区间分开 `--递进-->` 为跨机读写建立可比较的顺序

**进程暂停与实时要求**

- 检查租约仍有效 `--递进-->` 线程停顿 `--递进-->` 另一节点接管 `--递进-->` 原线程按旧结论继续
- 垃圾回收 `--并列-->` 虚拟机迁移 `--并列-->` 磁盘等待 `--并列-->` 操作系统调度
- 大多数请求很快 `--对比-->` 每一次都必须赶上期限
- 减少一种暂停来源 `--对比-->` 证明所有操作都有上界

**租约与栅栏**

- 只能接触本地信息 `--因果-->` 全局决定需要多个参与者交换证据
- 节点自认正常 `--对比-->` 其他节点已经决定由别人接管
- 旧客户端暂停后才发送 `--对比-->` 客户端按时发送但消息很晚才到
- 锁服务先后授权正确 `--并列-->` 资源不检查授权代次 `--因果-->` 旧写仍可能污染结果
- 取得34 `--递进-->` 让存储端接纳34 `--递进-->` 拒绝晚到的33
- 34 写到多数 `--因果-->` 后续相交仲裁看得见34 `--因果-->` 33 无法在比较中胜出

**信任边界与系统模型**

- 进程没有回复 `--对比-->` 进程仍回复却给出彼此矛盾的信息
- 消息能迟多久 `--并列-->` 节点出错后能做什么 `--递进-->` 明确算法适用环境

**安全性与活性**

- 令牌不重复 `--并列-->` 按完成先后递增 `--并列-->` 正确请求最终有回复
- 不能发出重复编号是安全性 `--对比-->` 最终发出编号是活性
- 持久记录丢失 `--因果-->` 恢复假设失效 `--因果-->` 原来的证明不再覆盖现实

**设计与实现的验证**

- 协议本身是否正确 `--并列-->` 代码是否真正实现了协议
- 编写规范 `--递进-->` 限定模型规模 `--递进-->` 探索交错 `--递进-->` 追查反例
- 实际运行更接近部署环境 `--对比-->` 精确交错较难复现
- 随机探索不同调度 `--递进-->` 保存一次失败的选择 `--递进-->` 按相同顺序重现
- 明确允许故障 `--递进-->` 定义安全性和活性 `--递进-->` 验证协议与实现

## 五、易混淆点 {#mixups}

**部分故障与通信**

1. **程序在同一台机器上运行一直正确，分布式运行还多出什么风险？**　一次远程操作可以已经完成，而发起者仍不知道它完成了。 [回看](#read-9-1)
2. **超时以后对方还能完成请求吗？**　已经发出的包可能还在排队，远端也可能已经完成只差答复。 [回看](#read-9-2)

**传输、故障与检测**

3. **TCP 已确认，数据库一定提交了吗？**　确认停留在传输层，应用可能还没有读取请求。 [回看](#read-9-3)
4. **每个机房都固定每月断网 12 次吗？**　这是特定研究样本的观测，只用于说明故障真实存在和影响范围。 [回看](#read-9-4)
5. **只监听连接断开事件够吗？**　整机掉电或线路中断时可能根本没有人把事件送过来。 [回看](#read-9-5)

**等待、排队与网络资源**

6. **超过 2d + r 一定是服务器坏了吗？**　即使模型假设成立，消息丢失也能导致没有答复，更不能据此定位故障机器。 [回看](#read-9-6)
7. **CPU 不忙，远程请求还会慢在哪里？**　交换机出口、发送方队列、对端调度和共享链路都可能增加等待。 [回看](#read-9-7)
8. **网络越忙越该缩短超时吗？**　短超时可能触发更多重试，反过来让拥塞更严重。 [回看](#read-9-7)
9. **使用互联网打语音电话也等于预留电路吗？**　VoIP 仍可能通过共享分组网络，能播放语音不表示传输时间有上界。 [回看](#read-9-8)
10. **为什么不让每个连接都固定分一小块带宽？**　计算机连接往往很突发，固定份额会让活跃连接用不上其他连接闲置的容量。 [回看](#read-9-9)

**日历时间与耗时**

11. **机器只有一台，为何还要选时钟？**　系统校时可能让日历时间突然移动，持续时间计算需要不同的性质。 [回看](#read-9-11)
12. **用毫秒时间戳做唯一编号可靠吗？**　同一时间单位内可能有多次调用，校时也可能重复先前的数值。 [回看](#read-9-12)
13. **单调是否等于每次读都一定变大？**　读数可以相同，核心是不能向后跳。 [回看](#read-9-13)

**同步误差与事件顺序**

14. **同步过了为什么还要知道上次校时是何时？**　脱离参考时钟的时间越长，漂移能积累的误差就越大。 [回看](#read-9-14)
15. **把毫秒换成纳秒能解决错序吗？**　减小计数单位没有校正两个时钟之间的偏差。 [回看](#read-9-16)
16. **时间戳小数点后很多位，为什么还可能差一百毫秒？**　显示位数是分辨率问题，距离真实时间有多远是准确性问题。 [回看](#read-9-17)
17. **两个时间区间重叠就能证明两个操作并发吗？**　只能说明这些时间读数不够判定先后，操作之间可能仍有因果依赖。 [回看](#read-9-18)

**进程暂停与实时要求**

18. **把检查写在写文件的上一行还不够吗？**　两行之间也可能被暂停，检查成立的时刻和真正改变资源的时刻可以相隔很久。 [回看](#read-9-19)
19. **用单调钟能完全修好这段代码吗？**　它能帮助量本机耗时，不能阻止检查之后的进程停顿。 [回看](#read-9-19)
20. **P99 很低等于硬实时吗？**　P99 仍给其余请求留出了很长的可能时间，硬实时约束的是截止期限。 [回看](#read-9-20)
21. **换成不使用追踪式 GC 的语言，租约逻辑就可靠了吗？**　宿主暂停、进程调度、内存和网络问题依然存在。 [回看](#read-9-21)

**租约与栅栏**

22. **多数人判定机器已死，机器会真的停下吗？**　这个决定能改变被认可的权限，却不会让那台处理器停止运行。 [回看](#read-9-23)
23. **锁服务从没有同时把租约授给两个人，文件为什么还会损坏？**　授权时段可以没有重叠，旧请求实际到达却可能落入新时段。 [回看](#read-9-24)
24. **新客户端刚在锁服务拿到 34，存储端立刻就知道了吗？**　还要把新代次传给存储并让它成功接受，两个服务的状态不会瞬时同步。 [回看](#read-9-25)
25. **为什么不只给锁一个互不相同的随机名字？**　存储端还需要判断哪个授权更晚，单纯不同不能表示先后。 [回看](#read-9-25)
26. **副本三接受了 33，为什么没有推翻例子的保证？**　它单独保存旧值，按图中的仲裁读与排序规则仍会选到更高代次。 [回看](#read-9-26)

**信任边界与系统模型**

27. **普通租约算法也自动具备拜占庭容错吗？**　前面的证明假设各节点遵守令牌规则，任意行为超出了那套假设。 [回看](#read-9-27)
28. **检查几个输入就能说系统通过了拜占庭容错证明吗？**　局部校验只覆盖规定的错误，BFT 要对整个协议及故障数量说明保证。 [回看](#read-9-28)
29. **同步模型里的同步，和同步复制是同一个承诺吗？**　前者限制各种时间误差，后者规定成功响应前要等谁确认。 [回看](#read-9-29)
30. **服务健康检查通过，为什么还可能不可用？**　检查接口能答复不等于后台任务、磁盘和业务线程都正常。 [回看](#read-9-29)

**安全性与活性**

31. **随机生成互不相同的编号就满足全部要求了吗？**　还要检查先完成的请求是否一定得到较小编号，以及请求最终能否完成。 [回看](#read-9-30)
32. **一个从来不回答的令牌服务有重复编号吗？**　它可以从不重复，却违反最终要回答的活性要求。 [回看](#read-9-31)
33. **代码遇到理论上不可能的状态可以不用管吗？**　实现仍应有明确的处置路径，避免在前提已经失效后盲目继续。 [回看](#read-9-32)

**设计与实现的验证**

34. **检查了三台机器的模型，能直接证明任意规模的程序都正确吗？**　需要额外论证规模与实现的对应关系，检查结论只直接覆盖给定模型。 [回看](#read-9-34)
35. **节点故障后服务很快恢复就算验证通过了吗？**　还要检查期间已经确认的操作有没有丢失，恢复后的结果有没有破坏承诺。 [回看](#read-9-35)
36. **既是随机测试为什么又叫确定性？**　不同轮次探索不同选择，选定其中一轮后可以把它的全部选择原样执行。 [回看](#read-9-36)
37. **回到最初的超时问题，应该先问什么？**　先问请求可能已经在哪一步生效，再确定重复执行或转交给别人会产生什么结果。 [回看](#read-9-37)

## 六、一句话总结 {#takeaway}

超时只能提示异常，权限交接还要能拒绝迟到的旧请求。
