# 第 2 章 · 粗略估算
[ByteByteGo · Back-of-the-envelope Estimation](https://bytebytego.com/courses/system-design-interview/back-of-the-envelope-estimation)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Back-of-the-envelope Estimation<br>
粗略估算</p>
<p data-word-paragraph="2">In a system design interview, sometimes you are asked to estimate system capacity or performance requirements using a back-of-the-envelope estimation. According to Jeff Dean, Google Senior Fellow, “back-of-the-envelope calculations are estimates you create using a combination of thought experiments and common performance numbers to get a good feel for which designs will meet your requirements” [1].<br>
在系统设计面试中，有时你会被要求用粗略估算来估算系统容量或性能需求。据谷歌高级研究员 Jeff Dean 介绍，“粗略计算是你结合思想实验和常见性能数据来估算出的，以大致判断哪些设计能满足你的需求”[1]。</p>
<p data-word-paragraph="3">You need to have a good sense of scalability basics to effectively carry out back-of-the-envelope estimation. The following concepts should be well understood: power of two [2], latency numbers every programmer should know, and availability numbers.<br>
你需要对可扩展性的基本概念有很好的理解，才能有效进行“最低限度”的估算。以下概念应当充分理解：二的幂[2]、每个程序员都应了解的延迟数值，以及可用性数值。</p>
<p data-word-paragraph="4">Power of two  二的幂</p>
<p data-word-paragraph="5">Although data volume can become enormous when dealing with distributed systems, calculation all boils down to the basics. To obtain correct calculations, it is critical to know the data volume unit using the power of 2. A byte is a sequence of 8 bits. An ASCII character uses one byte of memory (8 bits). Below is a table explaining the data volume unit (Table 1).<br>
虽然在处理分布式系统时数据量可能变得庞大，但计算归根结底还是从基础开始。为了获得正确的计算，关键在于了解使用 2 的幂次方计算的数据体积单位。字节是 8 位的序列。ASCII 字符使用一字节内存（8 位）。下表说明了数据体积单位（见表 1）。</p>
<table class="word-original-table">
<tr>
<td>Power  动力</td>
<td>Approximate value  近似值</td>
<td>Full name  全名</td>
<td>Short name  简称</td>
</tr>
<tr>
<td>10</td>
<td>1 Thousand  一千</td>
<td>1 Kilobyte  1 千字节</td>
<td>1 KB</td>
</tr>
<tr>
<td>20</td>
<td>1 Million  100万</td>
<td>1 Megabyte  1兆字节</td>
<td>1 MB</td>
</tr>
<tr>
<td>30</td>
<td>1 Billion  10亿</td>
<td>1 Gigabyte  1 吉字节</td>
<td>1 GB</td>
</tr>
<tr>
<td>40</td>
<td>1 Trillion  1万亿</td>
<td>1 Terabyte</td>
<td>1 TB</td>
</tr>
<tr>
<td>50</td>
<td>1 Quadrillion  1万亿</td>
<td>1 Petabyte</td>
<td>1 PB</td>
</tr>
</table>
<p data-word-paragraph="6">Table 1  表1</p>
<p data-word-paragraph="7">Latency numbers every programmer should know<br>
每个程序员都应该了解的延迟数据</p>
<p data-word-paragraph="8">Dr. Dean from Google reveals the length of typical computer operations in 2010 [1]. Some numbers are outdated as computers become faster and more powerful. However, those numbers should still be able to give us an idea of the fastness and slowness of different computer operations.<br>
谷歌的迪恩博士揭示了2010年典型计算机操作的时长[1]。随着计算机变得更快、更强大，有些数字已经过时了。不过，这些数字仍应能帮助我们了解不同计算机操作的速度和速度。</p>
<table class="word-original-table">
<tr>
<td>Operation name  行动名称</td>
<td>Time  时间</td>
</tr>
<tr>
<td>L1 cache reference  L1 缓存引用</td>
<td>0.5 ns  0.5 纳秒</td>
</tr>
<tr>
<td>Branch mispredict  分支预测失误</td>
<td>5 ns</td>
</tr>
<tr>
<td>L2 cache reference  L2 缓存引用</td>
<td>7 ns</td>
</tr>
<tr>
<td>Mutex lock/unlock  Mutex 锁定/解锁</td>
<td>100 ns</td>
</tr>
<tr>
<td>Main memory reference  主存参考</td>
<td>100 ns</td>
</tr>
<tr>
<td>Compress 1K bytes with Zippy
使用 Zippy 压缩 1K 字节</td>
<td>10,000 ns = 10 µs
10,000 纳秒 = 10 微秒</td>
</tr>
<tr>
<td>Send 2K bytes over 1 Gbps network
通过 1 Gbps 网络发送 2K 字节</td>
<td>20,000 ns = 20 µs
20,000纳秒 = 20微秒</td>
</tr>
<tr>
<td>Read 1 MB sequentially from memory
从内存中顺序读取 1 MB</td>
<td>250,000 ns = 250 µs
250,000 纳秒 = 250 微秒</td>
</tr>
<tr>
<td>Round trip within the same datacenter
在同一数据中心内往返</td>
<td>500,000 ns = 500 µs
500,000 纳秒 = 500 微秒</td>
</tr>
<tr>
<td>Disk seek  磁盘寻址</td>
<td>10,000,000 ns = 10 ms</td>
</tr>
<tr>
<td>Read 1 MB sequentially from the network
从网络中依次读取 1 MB 数据</td>
<td>10,000,000 ns = 10 ms</td>
</tr>
<tr>
<td>Read 1 MB sequentially from disk
从磁盘顺序读取 1 MB</td>
<td>30,000,000 ns = 30 ms</td>
</tr>
<tr>
<td>Send packet CA (California) -&gt;Netherlands-&gt;CA
发送数据包 CA（加利福尼亚）-&gt;荷兰-&gt;CA</td>
<td>150,000,000 ns = 150 ms</td>
</tr>
</table>
<p data-word-paragraph="9">Table 2  表2</p>
<p data-word-paragraph="10">Notes  注释</p>
<p data-word-paragraph="11">ns = nanosecond, µs = microsecond, ms = millisecond<br>
NS = 纳秒，μs = 微秒，ms = 毫秒</p>
<p data-word-paragraph="12">1 ns = 10^-9 seconds<br>
1 ns = 10^-9 秒</p>
<p data-word-paragraph="13">1 µs= 10^-6 seconds = 1,000 ns<br>
1 μs = 10^-6 秒 = 1,000 纳秒</p>
<p data-word-paragraph="14">1 ms = 10^-3 seconds = 1,000 µs = 1,000,000 ns<br>
1 ms = 10^-3 秒 = 1,000 μs = 1,000,000 ns</p>
<p data-word-paragraph="15">A Google software engineer built a tool to visualize Dr. Dean’s numbers. The tool also takes the time factor into consideration. Figures 2-1 shows the visualized latency numbers as of 2020 (source of figures: reference material [3]).<br>
一位谷歌软件工程师开发了一个工具，用来可视化迪恩博士的数据。该工具还会考虑时间因素。图2-1显示了截至2020年的可视化延迟数据（数据来源：参考资料[3]）。</p>
<p data-word-paragraph="16">Figure 1  图1</p>
<p data-word-paragraph="17">By analyzing the numbers in Figure 1, we get the following conclusions:<br>
通过分析图1中的数字，我们得出以下结论：</p>
<p data-word-paragraph="18">Memory is fast but the disk is slow.<br>
内存很快，但磁盘很慢。</p>
<p data-word-paragraph="19">Avoid disk seeks if possible.<br>
如果可能的话，尽量避免磁盘寻道。</p>
<p data-word-paragraph="20">Simple compression algorithms are fast.<br>
简单的压缩算法速度很快。</p>
<p data-word-paragraph="21">Compress data before sending it over the internet if possible.<br>
如果可能，在通过互联网传输数据前先压缩数据。</p>
<p data-word-paragraph="22">Data centers are usually in different regions, and it takes time to send data between them.<br>
数据中心通常分布在不同地区，传输数据需要时间。</p>
<p data-word-paragraph="23">Availability numbers  可用性编号</p>
<p data-word-paragraph="24">High availability is the ability of a system to be continuously operational for a desirably long period of time. High availability is measured as a percentage, with 100% means a service that has 0 downtime. Most services fall between 99% and 100%.<br>
高可用性是指系统能够在理想时间内持续运行的能力。高可用性以百分比衡量，100% 意味着服务停机时间为零。大多数服务的比例介于99%到100%之间。</p>
<p data-word-paragraph="25">A service level agreement (SLA) is a commonly used term for service providers. This is an agreement between you (the service provider) and your customer, and this agreement formally defines the level of uptime your service will deliver. Cloud providers Amazon [4], Google [5] and Microsoft [6] set their SLAs at 99.9% or above. Uptime is traditionally measured in nines. The more the nines, the better. As shown in Table 3, the number of nines correlate to the expected system downtime.<br>
服务水平协议（SLA）是服务提供者常用的术语。这是您（服务提供商）与客户之间的协议，该协议正式定义了您的服务将提供的正常运行时间水平。云服务提供商亚马逊[4]、谷歌[5]和 Microsoft[6]将 SLA 设定在 99.9%或更高。正常运行时间传统上以九秒计。九越多越好。如表 3 所示，九的数量与预期系统停机时间相关。</p>
<table class="word-original-table">
<tr>
<td>Availability %  可用性百分比</td>
<td>Downtime per day  每日停机时间</td>
<td>Downtime per week  每周停机时间</td>
<td>Downtime per month  每月停机时间</td>
<td>Downtime per year  每年停机时间</td>
</tr>
<tr>
<td>99%</td>
<td>14.40 minutes  14.40分钟</td>
<td>1.68 hours  1.68小时</td>
<td>7.31 hours  7.31小时</td>
<td>3.65 days  3.65天</td>
</tr>
<tr>
<td>99.99%</td>
<td>8.64 seconds  8.64秒</td>
<td>1.01 minutes  1.01分钟</td>
<td>4.38 minutes  4.38分钟</td>
<td>52.60 minutes  52.60分钟</td>
</tr>
<tr>
<td>99.999%</td>
<td>864.00 milliseconds  864.00毫秒</td>
<td>6.05 seconds  6.05秒</td>
<td>26.30 seconds  26.30秒</td>
<td>5.26 minutes  5.26分钟</td>
</tr>
<tr>
<td>99.9999%</td>
<td>86.40 milliseconds  86.40毫秒</td>
<td>604.80</td>
<td>2.63 seconds  2.63秒</td>
<td>31.56 seconds  31.56秒</td>
</tr>
</table>
<p data-word-paragraph="26">Table 3  表3</p>
<p data-word-paragraph="27">Example: Estimate Twitter QPS and storage requirements<br>
示例：估算 Twitter QPS 和存储需求</p>
<p data-word-paragraph="28">Please note the following numbers are for this exercise only as they are not real numbers from Twitter.<br>
请注意，以下数字仅用于本次演习，并非来自 Twitter 的真实数字。</p>
<p data-word-paragraph="29">Assumptions:  假设：</p>
<p data-word-paragraph="30">300 million monthly active users.<br>
每月活跃用户达3亿。</p>
<p data-word-paragraph="31">50% of users use Twitter daily.<br>
50%的用户每天使用 Twitter。</p>
<p data-word-paragraph="32">Users post 2 tweets per day on average.<br>
用户平均每天发布2条推文。</p>
<p data-word-paragraph="33">10% of tweets contain media.<br>
10%的推文包含媒体内容。</p>
<p data-word-paragraph="34">Data is stored for 5 years.<br>
数据保存5年。</p>
<p data-word-paragraph="35">Estimations:  估算：</p>
<p data-word-paragraph="36">Query per second (QPS) estimate:<br>
每秒查询量（QPS）估计值：</p>
<p data-word-paragraph="37">Daily active users (DAU) = 300 million * 50% = 150 million<br>
每日活跃用户（DAU）= 3 亿 * 50% = 1.5 亿</p>
<p data-word-paragraph="38">Tweets QPS = 150 million * 2 tweets / 24 hour / 3600 seconds = ~3500<br>
推文 QPS = 1.5 亿 * 2 条推文 / 24 小时 / 3600 秒 = ~3500</p>
<p data-word-paragraph="39">Peek QPS = 2 * QPS = ~7000</p>
<p data-word-paragraph="40">We will only estimate media storage here.<br>
这里我们只会估算媒体存储量。</p>
<p data-word-paragraph="41">Average tweet size:  平均推文长度：</p>
<p data-word-paragraph="42">tweet_id 64 bytes  tweet_id 64 字节</p>
<p data-word-paragraph="43">text 140 bytes  文本 140 字节</p>
<p data-word-paragraph="44">media 1 MB  媒体 1 MB</p>
<p data-word-paragraph="45">Media storage: 150 million * 2 * 10% * 1 MB = 30 TB per day<br>
媒体存储：1.5 亿 * 2 * 10% * 1 MB = 每天 30 TB</p>
<p data-word-paragraph="46">5-year media storage: 30 TB * 365 * 5 = ~55 PB<br>
5 年媒体存储：30 TB * 365 * 5 = ~55 PB</p>
<p data-word-paragraph="47">Tips  提示</p>
<p data-word-paragraph="48">Back-of-the-envelope estimation is all about the process. Solving the problem is more important than obtaining results. Interviewers may test your problem-solving skills. Here are a few tips to follow:<br>
粗略估算完全关乎过程。解决问题比获得结果更重要。面试官可能会考验你的解决问题能力。以下是一些建议：</p>
<p data-word-paragraph="49">Rounding and Approximation. It is difficult to perform complicated math operations during the interview. For example, what is the result of “99987 / 9.1”? There is no need to spend valuable time to solve complicated math problems. Precision is not expected. Use round numbers and approximation to your advantage. The division question can be simplified as follows: “100,000 / 10”.<br>
四舍五入与近似。在面试中执行复杂的数学运算是很困难的。例如，“99987 / 9.1”的结果是什么？解决复杂的数学问题无需花费宝贵时间。并不期待精确。善用整数和近似值为你带来优势。除法问题可以简化为：“100,000 / 10”。</p>
<p data-word-paragraph="50">Write down your assumptions. It is a good idea to write down your assumptions to be referenced later.<br>
把你的假设写下来。把你的假设写下来以便日后参考是个好主意。</p>
<p data-word-paragraph="51">Label your units. When you write down “5”, does it mean 5 KB or 5 MB? You might confuse yourself with this. Write down the units because “5 MB” helps to remove ambiguity.<br>
给你的单位贴标签。写下“5”时，是指 5KB 还是 5MB？你可能会对这个感到困惑。记下单位，因为“5 MB”有助于消除歧义。</p>
<p data-word-paragraph="52">Commonly asked back-of-the-envelope estimations: QPS, peak QPS, storage, cache, number of servers, etc. You can practice these calculations when preparing for an interview. Practice makes perfect.<br>
常见的粗略估计值：QPS、峰值 QPS、存储、缓存、服务器数量等。你可以在准备面试时练习这些计算。熟能生巧。</p>
<p data-word-paragraph="53">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="54">Reference materials  参考材料</p>
<p data-word-paragraph="55">[1] J. Dean.Google Pro Tip: Use Back-Of-The-Envelope-Calculations To Choose The Best Design:<br>
[1] J. Dean.Google 专业提示：使用背包计算来选择最佳设计：<br>
http://highscalability.com/blog/2011/1/26/google-pro-tip-use-back-of-the-envelope-calculations-to-choo.html</p>
<p data-word-paragraph="56">[2] System design primer:<br>
[2] 系统设计入门：<br>
https://github.com/donnemartin/system-design-primer</p>
<p data-word-paragraph="57">[3] Latency Numbers Every Programmer Should Know:<br>
[3] 每位程序员都应了解的延迟数值：<br>
https://colin-scott.github.io/personal_website/research/interactive_latency.html</p>
<p data-word-paragraph="58">[4] Amazon Compute Service Level Agreement:<br>
[4] 亚马逊计算服务级别协议：<br>
https://aws.amazon.com/compute/sla/</p>
<p data-word-paragraph="59">[5] Compute Engine Service Level Agreement (SLA):<br>
[5] 计算引擎服务等级协议（SLA）：<br>
https://cloud.google.com/compute/sla</p>
<p data-word-paragraph="60">[6] SLA summary for Azure services:<br>
[6] Azure 服务的 SLA 摘要：<br>
https://azure.microsoft.com/en-us/support/legal/sla/summary/</p>
</div>

在系统设计面试中，面试官有时会请你粗略估算系统需要多大容量，或者性能要达到什么水平。谷歌高级研究员杰夫·迪恩（Jeff Dean）这样解释粗略估算：“把思想实验和一些常见的性能数据结合起来，算一算，心里就大致有了数，知道哪些设计能满足你的要求。” [\[1\]](#ref-1)
{#estimation}

要做好这样的估算，得先掌握一些关于可扩展性的基础知识。尤其要熟悉三样东西，分别是 **2 的幂** [\[2\]](#ref-2)、**常见操作的延迟** 和 **可用性指标**。

## 2 的幂 {#powers-of-two}

分布式系统处理的数据量可能大得惊人，算起来却还是要从最基本的单位入手。要算对，关键是弄清楚数据量的单位和 2 的幂之间的关系。一个字节（byte）由 8 个比特（bit，位）组成。一个 ASCII 字符在内存中占一个字节，也就是 8 位。[表 2-1](#tbl-2-1)列出了常用的数据量单位。

**表 2-1.** 以 2 的幂表示常用的数据量单位。

| 2 的幂 | 近似值 | 单位全称 | 简写 |
|:---|---:|:---|:---|
| 2¹⁰ | 1 千 | **千字节** （Kilobyte） | 1 KB |
| 2²⁰ | 100 万 | **兆字节** （Megabyte） | 1 MB |
| 2³⁰ | 10 亿 | **吉字节** （Gigabyte） | 1 GB |
| 2⁴⁰ | 1 万亿 | **太字节** （Terabyte） | 1 TB |
| 2⁵⁰ | 1 千万亿 | **拍字节** （Petabyte） | 1 PB |

> **译注**　上表沿用原书的习惯写法。严格区分单位时，2¹⁰ 字节写作 1 KiB，等于 1,024 字节，十进制的 1 KB 等于 1,000 字节。下文估算 Twitter 的存储量时按十进制换算。

## 每个程序员都该知道的延迟数据 {#latency}

谷歌的迪恩博士在 2010 年列出了一些典型计算机操作的耗时 [\[1\]](#ref-1)，见[表 2-2](#tbl-2-2)。随着计算机性能不断提高，其中有些数字已经过时。不过，拿它们来比较各种操作的快慢，还是很有用的。

**表 2-2.** 常见计算机操作的耗时（2010 年）。

| 操作 | 耗时 |
|:---|---:|
| 访问一级缓存（L1） | 0.5 ns |
| 分支预测错误 | 5 ns |
| 访问二级缓存（L2） | 7 ns |
| 对互斥锁加锁、解锁 | 100 ns |
| 访问主存 | 100 ns |
| 用 Zippy 压缩 1 KB 数据 | 10,000 ns = 10 µs |
| 通过 1 Gbps 的网络发送 2 KB 数据 | 20,000 ns = 20 µs |
| 从内存顺序读取 1 MB 数据 | 250,000 ns = 250 µs |
| 在同一数据中心内往返一次 | 500,000 ns = 500 µs |
| 磁盘寻道 | 10,000,000 ns = 10 ms |
| 从网络顺序读取 1 MB 数据 | 10,000,000 ns = 10 ms |
| 从磁盘顺序读取 1 MB 数据 | 30,000,000 ns = 30 ms |
| 发送一个数据包，从加州到荷兰再回到加州 | 150,000,000 ns = 150 ms |

表中的 ns、µs 和 ms 分别表示纳秒、微秒和毫秒。

- 1 ns = 10⁻⁹ 秒。
- 1 µs = 10⁻⁶ 秒 = 1,000 ns。
- 1 ms = 10⁻³ 秒 = 1,000 µs = 1,000,000 ns。

谷歌的一位软件工程师做了一个工具，把迪恩博士列出的延迟数据画了出来。这个工具还考虑了各项操作的耗时如何随年份变化。[图 2-1](#fig-2-1)展示的是 2020 年的情况 [\[3\]](#ref-3)。

**图 2-1.** 常见操作的延迟（2020 年）。从左上到右下，黑、蓝、绿、红四组中，每个小方格分别代表 1 ns、100 ns、10 µs 和 1 ms。

![常见操作的延迟（2020 年）。从左上到右下，黑、蓝、绿、红四组中，每个小方格分别代表 1 ns、100 ns、10 µs 和 1 ms。](/design-notes/cases/ch2/fig-2-1.svg)

从[图 2-1](#fig-2-1)可以得出几点结论。

- 内存快，磁盘慢。
- 尽量避免磁盘寻道。
- 简单的压缩算法运行得很快。
- 条件允许时，先压缩数据，再通过互联网发送。
- 数据中心通常分布在不同地区，数据在它们之间传输需要时间。

## 可用性指标 {#availability}

**高可用性** 是指系统能在预期的很长一段时间里持续运行的能力。可用性用百分比表示，100% 意味着服务一次也没有停过。大多数服务的可用性介于 99% 和 100% 之间。

服务提供商常用到一个术语，叫作 **服务等级协议**（Service Level Agreement，SLA）。这是你作为服务提供商与客户签订的协议，里面正式约定了你所提供的服务在多大比例的时间里能正常运行。亚马逊 [\[4\]](#ref-4)、谷歌 [\[5\]](#ref-5) 和微软 [\[6\]](#ref-6) 等云服务商在协议中承诺的可用性达到了 99.9% 或更高。

人们习惯用“几个 9”来描述服务的可用性。9 越多，可用性越高。[表 2-3](#tbl-2-3)列出了不同可用性水平对应的预计停机时间。

**表 2-3.** 不同可用性水平对应的停机时间。

| 可用性 | 每天 | 每周 | 每月 | 每年 |
|:---|---:|---:|---:|---:|
| 99% | **14.40** 分钟 | **1.68** 小时 | **7.31** 小时 | **3.65** 天 |
| 99.99% | **8.64** 秒 | **1.01** 分钟 | **4.38** 分钟 | **52.60** 分钟 |
| 99.999% | **864.00** 毫秒 | **6.05** 秒 | **26.30** 秒 | **5.26** 分钟 |
| 99.9999% | **86.40** 毫秒 | **604.80** 毫秒 | **2.63** 秒 | **31.56** 秒 |

> **译注**　原表最后一行的每周停机时间只写了 604.80，漏了单位。按一周 604,800 秒计算，604,800 秒 × 0.000001 = 0.6048 秒，即 604.80 毫秒。表中其余数值保留原书的近似值。

## 估算 Twitter 的 QPS 和存储需求 {#twitter}

以下数字仅供这道练习使用，**并非 Twitter 的真实数据**。

### 先列出假设 {#assumptions}

- 每月有 3 亿活跃用户。
- 其中 50% 每天都会使用 Twitter。
- 每位日活跃用户平均每天发 2 条推文。
- 10% 的推文含有媒体内容。
- 数据保存 5 年。

### 每秒要处理多少次发推请求？ {#qps}

先算出日活跃用户数（DAU），再估算每秒请求数（QPS）的平均值和峰值。

- **日活跃用户数** = 3 亿 × 50% = 1.5 亿。
- **平均发推 QPS** = 1.5 亿 × 2 ÷ 24 ÷ 3,600 ≈ 3,500 次/秒。
- **峰值发推 QPS** = 2 × 平均发推 QPS ≈ 7,000 次/秒。

### 媒体文件需要多少存储空间？ {#storage}

这里只估算媒体文件占用的空间。先看一条推文各部分的平均大小。

- 推文标识符（`tweet_id`）占 64 字节。
- 正文占 140 字节。
- 若附有媒体文件，媒体文件平均占 1 MB。

据此可以估算出每天新增的媒体文件有多大，以及保留 5 年需要多少空间。

- **每天新增的媒体数据量** = 1.5 亿 × 2 × 10% × 1 MB = 30 TB。
- **5 年的媒体存储量** = 30 TB × 365 × 5 ≈ 55 PB。

## 面试时的估算技巧 {#tips}

粗略估算最看重的是过程。你是怎么解题的，比最后算出了什么数更重要。面试官很可能想借此考察你解决问题的能力。下面有几条建议。

- **凑整，取近似值。** 面试时很难做复杂的心算。比方说，99,987 ÷ 9.1 等于多少？面试官并不指望你算得很精确，没必要把宝贵的时间花在这里。把数字凑个整，算 100,000 ÷ 10 就容易多了。
- **写下假设。** 把估算用到的假设记下来，后面随时可以回头查。
- **标明单位。** 只写一个“5”，是 5 KB 还是 5 MB？过一会儿，你自己也可能弄混。直接写成“5 MB”，意思就很清楚了。
- **多练常见的估算题。** 面试时经常要估算 QPS、峰值 QPS、存储空间、缓存容量和服务器台数等。准备面试时可以多练几遍，熟能生巧。

恭喜你读到这里！给自己鼓鼓掌吧，干得好！

## 参考资料 {#references}

**[1]** [J. Dean. Google Pro Tip: Use Back-Of-The-Envelope-Calculations To Choose The Best Design](http://highscalability.com/blog/2011/1/26/google-pro-tip-use-back-of-the-envelope-calculations-to-choo.html)
{#ref-1 .case-source}

**[2]** [System Design Primer](https://github.com/donnemartin/system-design-primer)
{#ref-2 .case-source}

**[3]** [Latency Numbers Every Programmer Should Know](https://colin-scott.github.io/personal_website/research/interactive_latency.html)
{#ref-3 .case-source}

**[4]** [Amazon Compute Service Level Agreement](https://aws.amazon.com/compute/sla/)
{#ref-4 .case-source}

**[5]** [Compute Engine Service Level Agreement (SLA)](https://cloud.google.com/compute/sla)
{#ref-5 .case-source}

**[6]** [SLA Summary for Azure Services](https://azure.microsoft.com/en-us/support/legal/sla/summary/)
{#ref-6 .case-source}

## 一、术语、人物与事件 {#review}

共 51 组词条。展开主题可以查阅术语，标有【补充】的条目解释原文没有展开的基础概念。

<details class="recall">
  <summary>估算方法与人物 · 9 组</summary>
  <div><ul>
<li><strong>粗略估算（Back-of-the-envelope Estimation）</strong>　像在信封背面随手算一算，用少量已知条件和近似值，判断一个设计大致能否满足需求。</li>
<li><strong>杰夫·迪恩（Jeff Dean）</strong>　本章引用的谷歌高级研究员。他介绍了如何用常见的性能数据比较方案，也列出过一批计算机操作的耗时。</li>
<li><strong>思想实验</strong>　先在脑中设想系统怎样工作，再用数字推一推结果。例如，假设每个活跃用户每天发两条推文，系统每秒要处理多少条？</li>
<li><strong>容量</strong>　系统能装下或承受多少。本章用五年需要存多少媒体文件来说明存储容量。</li>
<li><strong>性能需求</strong>　系统完成工作要多快、每秒要处理多少请求等要求。</li>
<li><strong>可扩展性（Scalability）</strong>　【补充】用户或数据变多时，系统能通过增加资源等办法继续满足需求的能力。</li>
<li><strong>分布式系统</strong>　【补充】由多台联网的计算机协同完成工作的系统。</li>
<li><strong>数量级</strong>　【补充】看一个数大致处在哪个规模，例如每秒几千次、几万次还是几百万次。</li>
<li><strong>取近似值</strong>　用好算且接近原数的数字代替它，先判断结果大致有多大。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>数据量与计量单位 · 8 组</summary>
  <div><ul>
<li><strong>2 的幂</strong>　把若干个 2 乘起来得到的数。2¹⁰ 就是 10 个 2 相乘，结果为 1,024。</li>
<li><strong>比特（bit，位）</strong>　【补充】一个二进制位，只能取 0 或 1，常用小写 b 表示。</li>
<li><strong>字节（byte）</strong>　8 个比特组成一个字节，常用大写 B 表示。</li>
<li><strong>ASCII 字符</strong>　【补充】ASCII 是一套给英文字母、数字、标点等分配编号的编码标准。本章按每个 ASCII 字符占一个字节计算。</li>
<li><strong>KB、MB、GB、TB、PB</strong>　从千字节到拍字节，按十进制每升一级，单位就大 1,000 倍。</li>
<li><strong>KiB、MiB、GiB、TiB、PiB</strong>　【补充】这组写法明确表示二进制容量单位，相邻两级相差 1,024 倍。</li>
<li><strong>Billion、Trillion、Quadrillion</strong>　本章英文表格中的三个大数，依次是十亿、万亿、千万亿。</li>
<li><strong>Gbps</strong>　【补充】每秒传输十亿个比特。这里的小写 b 是比特，计算字节数时要除以 8。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>从处理器到跨地区网络 · 17 组</summary>
  <div><ul>
<li><strong>延迟（Latency）</strong>　完成一次操作要等多久，例如访问一次内存所需的时间。</li>
<li><strong>纳秒、微秒、毫秒</strong>　分别写作 ns、µs、ms，1 毫秒等于 1,000 微秒，1 微秒等于 1,000 纳秒。</li>
<li><strong>一级、二级缓存（L1、L2）</strong>　【补充】处理器用来暂存常用数据的两级高速存储。图表中的 L1 和 L2 都指硬件缓存。</li>
<li><strong>分支预测错误（Branch mispredict）</strong>　【补充】处理器猜错了程序接下来会走哪条分支，得放弃沿错误分支做的工作。</li>
<li><strong>互斥锁（Mutex）</strong>　【补充】让同一时刻只有一个执行者进入受保护区域的机制。加锁取得使用权，解锁交还使用权。</li>
<li><strong>主存（Main memory）</strong>　【补充】运行中的程序和数据通常放在这里，本章也称它为内存。</li>
<li><strong>数据压缩</strong>　【补充】换一种更紧凑的表示方式，让同样的内容占用更少空间。</li>
<li><strong>Zippy</strong>　本章用来举例的压缩算法，表中给出了它压缩 1 KB 数据的耗时。</li>
<li><strong>顺序读取</strong>　【补充】按数据存放的先后顺序连续读取。本章比较了顺序读取相同数据量所需的时间。</li>
<li><strong>随机读取</strong>　【补充】从指定位置读取数据，前后两次读取的位置不一定相邻。</li>
<li><strong>SSD</strong>　【补充】固态硬盘，使用电子存储器保存数据。图中分别列出了随机读和顺序读的耗时。</li>
<li><strong>磁盘寻道（Disk seek）</strong>　【补充】机械硬盘把磁头移到目标磁道的过程，数据还没开始传输就可能要先花时间定位。</li>
<li><strong>数据包（Packet）</strong>　【补充】网络传输数据时发送的一个个小单元。</li>
<li><strong>数据中心</strong>　【补充】集中部署服务器、存储和网络设备的场所，常简称机房。</li>
<li><strong>往返时间（Round trip time）</strong>　【补充】从一端发出信息，直到收到另一端回应所用的时间。图中的 CA 指美国加利福尼亚州。</li>
<li><strong>2010 年的延迟表</strong>　迪恩列出的一组典型耗时，用于比较操作之间的快慢。</li>
<li><strong>2020 年的延迟图</strong>　按年份展示操作延迟的可视化工具在 2020 年这一档给出的数据，出处是参考资料第 3 项。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>可用性与服务承诺 · 6 组</summary>
  <div><ul>
<li><strong>高可用性（High availability）</strong>　系统在预期的较长时间内保持正常服务的能力。</li>
<li><strong>正常运行时间（Uptime）</strong>　统计周期内，服务可以正常使用的时间。</li>
<li><strong>停机时间（Downtime）</strong>　统计周期内，服务无法正常使用的时间，可以累计多次中断的时长。</li>
<li><strong>服务等级协议（SLA）</strong>　提供商和客户正式约定的服务水平，本章关注其中的可用性承诺。</li>
<li><strong>几个 9</strong>　描述可用性的简便说法。99% 叫两个 9，99.99% 叫四个 9。</li>
<li><strong>亚马逊、谷歌与微软</strong>　本章列举的三家云服务商，参考资料分别链接到亚马逊计算服务、谷歌 Compute Engine 和微软 Azure 的服务等级协议或摘要。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>Twitter 算例与面试题 · 11 组</summary>
  <div><ul>
<li><strong>Twitter 与推文（Tweet）</strong>　本章借 Twitter 这个平台做估算练习，用户发布的一条消息叫一条推文。</li>
<li><strong>月活跃用户数（MAU）</strong>　一个月内活跃过的用户数。本例假设有 3 亿人。</li>
<li><strong>日活跃用户数（DAU）</strong>　一天内活跃过的用户数。本例按月活用户的一半估算。</li>
<li><strong>QPS（Queries per second）</strong>　每秒处理的查询或请求数。这里的一次请求特指发一条推文。</li>
<li><strong>平均 QPS</strong>　一个时段内的请求总数除以这个时段的秒数。</li>
<li><strong>峰值 QPS</strong>　流量最繁忙时每秒要处理的请求数，本例取平均值的两倍。</li>
<li><strong>推文标识符（<code>tweet_id</code>）</strong>　用于区分不同推文的编号，例题按每条占 64 字节计算。</li>
<li><strong>媒体文件（Media）</strong>　【补充】附在推文里的图片、视频等内容。本题假设带媒体的每条推文平均附有 1 MB 的媒体数据。</li>
<li><strong>数据保留期</strong>　数据需要保存多久，决定要把多少天的新增量累加起来。</li>
<li><strong>缓存容量</strong>　【补充】为暂存常用数据预留的空间，是面试中另一类常见估算题。</li>
<li><strong>服务器台数</strong>　【补充】承接给定负载大致要多少台机器，通常还得知道一台机器能承担多少工作。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

粗略估算能帮你在设计系统之前，先判断它要承受多大的负载。掌握数据量的单位、常见操作的延迟和可用性指标，才能比较不同设计的代价。以 Twitter 为例，同样从每天的推文数出发，除以一天的秒数就能估算发推 QPS，乘以媒体占比、文件大小和保留天数就能估算存储空间。面试时，把假设、单位和计算过程讲清楚，面试官就能看懂你是怎样得出结论的。

### 每天 3 亿条推文，怎样推算出两个答案？ {#worked-example}

日活用户有 1.5 亿人，平均每人每天发 2 条推文，所以两道题的起点都是 **每天 3 亿条推文**。

- **问速度，就除以时间。** 300,000,000 ÷ 86,400 ≈ 3,472.22 次/秒。算峰值时先乘 2，得到约 6,944.44 次/秒。粗略估算分别记作 **3,500** 和 **7,000** 次/秒。
- **问空间，就累加数据。** 每天有 3,000 万条带媒体的推文，合计 3,000 万 MB，也就是 30 TB。五年共 1,825 天，30 × 1,825 = 54,750 TB = **54.75 PB**，取整约为 **55 PB**。

## 三、按原文顺序梳理的 83 个知识点 {#study-points}

「核心」标出估算方法与设计取舍，「支撑」解释推算步骤，「背景」保留案例假设与历史数据。点击每组的「回看译文」可以跳回对应段落。

### 怎样判断一个设计是否可行 {#study-estimation}

[回看译文 · 粗略估算的用途](#estimation)
{.study-source}

1. *核心* **估算的目标**　面试中可能要先估算系统容量或性能需求，再判断哪些设计有希望达标。
2. *支撑* **迪恩的方法**　先设想系统将做哪些工作，再用常见的操作耗时或处理能力给出估计。
3. *支撑* **三类基础知识**　数据量用 2 的幂来估，操作的快慢看延迟，服务能停多久看可用性。

### 把数据量换成好算的单位 {#study-powers-of-two}

[回看译文 · 2 的幂](#powers-of-two)
{.study-source}

4. *核心* **容量计算的起点**　分布式系统的数据再多，也要先把数据量和计量单位对应起来。
5. *支撑* **位与字节**　1 字节由 8 位组成。
6. *支撑* **字符占用的空间**　本章按一个 ASCII 字符占 1 字节计算。
7. *支撑* **千字节**　2¹⁰ 字节约为 1 千字节。
8. *支撑* **兆字节**　2²⁰ 字节约为 100 万字节。
9. *支撑* **吉字节**　2³⁰ 字节约为 10 亿字节。
10. *支撑* **太字节**　2⁴⁰ 字节约为 1 万亿字节。
11. *支撑* **拍字节**　2⁵⁰ 字节约为 1 千万亿字节。

### 用同一把尺子比较耗时 {#study-latency}

[回看译文 · 常见操作的延迟](#latency)
{.study-source}

12. *背景* **数据的年代**　迪恩给出的第一组典型操作耗时来自 2010 年。
13. *核心* **数据的用途**　硬件会进步，旧数据仍能帮助比较不同操作的耗时量级。
14. *背景* **L1 缓存**　2010 年表中访问一次 L1 缓存约需 0.5 ns。
15. *背景* **分支预测错误**　一次预测失误的代价约为 5 ns。
16. *背景* **L2 缓存**　访问一次 L2 缓存约需 7 ns。
17. *背景* **互斥锁**　互斥锁加锁、解锁约需 100 ns。
18. *背景* **主存**　访问一次主存约需 100 ns。
19. *背景* **压缩数据**　用 Zippy 压缩 1 KB 数据约需 10 µs。
20. *背景* **发送数据**　通过 1 Gbps 的网络发送 2 KB 数据约需 20 µs。
21. *背景* **从内存顺序读**　读取 1 MB 数据约需 250 µs。
22. *背景* **数据中心内往返**　同一数据中心内往返一次约需 500 µs。
23. *背景* **磁盘寻道**　一次寻道约需 10 ms。
24. *背景* **从网络顺序读**　读取 1 MB 数据约需 10 ms。
25. *背景* **从磁盘顺序读**　读取 1 MB 数据约需 30 ms。
26. *背景* **跨地区往返**　数据包从加州到荷兰再回到加州约需 150 ms。
27. *支撑* **纳秒**　1 ns 为十亿分之一秒。
28. *支撑* **微秒**　1 µs 为百万分之一秒，等于 1,000 ns。
29. *支撑* **毫秒**　1 ms 为千分之一秒，等于 1,000 µs 或 1,000,000 ns。

### 从图中读出设计取舍 {#study-fig-2-1}

[回看译文 · 图 2-1 的四种时间尺度](#fig-2-1)
{.study-source}

30. *背景* **图表的时间差**　可视化工具考虑了年份变化，本章插图选取的是 2020 年。
31. *支撑* **读图方法**　黑、蓝、绿、红四种方格每换一色，单格代表的时间就扩大 100 倍。
32. *背景* **访问 L1**　图中一次 L1 缓存访问耗时 1 ns，正好是一个黑格。
33. *背景* **分支预测错误**　图中一次预测失误耗时 3 ns。
34. *背景* **访问 L2**　图中一次 L2 缓存访问耗时 4 ns。
35. *背景* **互斥锁操作**　图中互斥锁加锁、解锁耗时 17 ns。
36. *背景* **访问主存**　图中一次主存访问耗时 100 ns，正好是一个蓝格。
37. *背景* **压缩 1 KB 数据**　图中使用 Zippy 压缩 1 KB 数据耗时 2 µs。
38. *背景* **网络发送**　图中通过普通网络发送 2,000 字节耗时 44 ns。
39. *背景* **固态硬盘随机读**　图中一次 SSD 随机读耗时 16 µs。
40. *背景* **内存顺序读**　从内存连续读取 100 万字节耗时 3 µs。
41. *背景* **机房内往返**　同一数据中心内往返一次耗时 500 µs，相当于半毫秒。
42. *背景* **固态硬盘顺序读**　从 SSD 连续读取 100 万字节耗时 49 µs。
43. *背景* **机械定位**　图中磁盘寻道耗时 2 ms。
44. *背景* **磁盘顺序读**　从磁盘连续读取 100 万字节耗时约 825 µs。
45. *背景* **跨地区往返**　加州与荷兰之间往返一次耗时 150 ms。
46. *核心* **存储介质的差距**　内存访问快，磁盘访问慢。
47. *核心* **减少寻道**　设计时应尽可能减少磁盘寻道。
48. *支撑* **压缩的开销**　简单的压缩算法执行得很快。
49. *核心* **传输前压缩**　条件允许时，可以先压缩数据再通过互联网发送。
50. *核心* **地理距离**　数据中心常分处不同地区，设计时要给跨地区传输留出时间。

### 把可用性换算为停机时间 {#study-availability}

[回看译文 · 可用性指标](#availability)
{.study-source}

51. *核心* **高可用性的含义**　系统要能够在预期的一段长时间内持续运行。
52. *支撑* **百分比的上限**　按本章的时间口径，可用性达到 100% 意味着统计期内停机时间为零。
53. *背景* **常见范围**　作者指出，多数服务的可用性介于 99% 和 100% 之间。
54. *核心* **协议的双方**　服务商与客户用 SLA 正式约定服务的正常运行水平。
55. *背景* **云服务案例**　作者列举的三家云服务商给出了 99.9% 或更高的可用性承诺。
56. *核心* **9 的个数**　统计周期相同，9 越多，对应的停机时间就越短。
57. *支撑* **两个 9**　99% 对应每天约停机 14.40 分钟，每年约 3.65 天。
58. *支撑* **四个 9**　99.99% 对应每天约停机 8.64 秒，每年约 52.60 分钟。
59. *支撑* **五个 9**　99.999% 对应每天约停机 864 毫秒，每年约 5.26 分钟。
60. *支撑* **六个 9**　99.9999% 对应每天约停机 86.40 毫秒，每年约 31.56 秒。

### 列出 Twitter 算例的已知条件 {#study-assumptions}

[回看译文 · 五项练习假设](#assumptions)
{.study-source}

61. *核心* **数字的性质**　算例里的参数都是为了练习而设定的假设，不能拿来描述 Twitter 的真实业务。
62. *背景* **月活规模**　假设每月有 3 亿活跃用户。
63. *背景* **日活比例**　假设月活用户中有 50% 每天使用 Twitter。
64. *背景* **发推频率**　假设每位日活用户平均每天发 2 条推文。
65. *背景* **媒体占比**　假设每 100 条推文中有 10 条附带媒体文件。
66. *背景* **保存期限**　假设数据保留 5 年。

### 估算每秒发推量 {#study-qps}

[回看译文 · 平均和峰值 QPS](#qps)
{.study-source}

67. *核心* **确定日活人数**　3 亿月活乘以 50%，得到 1.5 亿日活。
68. *支撑* **换算为每日总量**　1.5 亿人每天各发 2 条，合计每天 3 亿条。
69. *支撑* **把天换成秒**　1 天有 24 × 3,600 = 86,400 秒。
70. *核心* **平均发推 QPS**　把每天 3 亿次发推均摊到 86,400 秒，约为每秒 3,500 次。
71. *核心* **峰值发推 QPS**　假设高峰时达到平均值的两倍，约为每秒 7,000 次。

### 估算媒体文件占用的空间 {#study-storage}

[回看译文 · 媒体存储量](#storage)
{.study-source}

72. *核心* **先划定范围**　本例只计算媒体文件所需的空间。
73. *背景* **标识符大小**　推文标识符按 64 字节估计。
74. *背景* **正文大小**　正文按 140 字节估计。
75. *背景* **媒体大小**　每条含媒体的推文按 1 MB 的媒体数据估计。
76. *支撑* **每日含媒体的推文数**　每天 3 亿条推文中，约有 3,000 万条附带媒体文件。
77. *核心* **每日媒体增量**　3,000 万条各含 1 MB 的媒体数据，每天共新增 30 TB。
78. *核心* **五年累计量**　按每年 365 天累加，五年约需 55 PB 的媒体存储空间。

### 面试时怎样把推算过程讲清楚 {#study-tips}

[回看译文 · 面试时的估算技巧](#tips)
{.study-source}

79. *核心* **展示解题过程**　面试官重视你怎样解决问题，算出最后一个数字只是其中一步。
80. *支撑* **简化心算**　把 99,987 ÷ 9.1 近似成 100,000 ÷ 10，便能迅速判断结果约为一万。
81. *支撑* **记录假设**　把每个假设写下来，后续计算时就有据可查。
82. *支撑* **写清单位**　把“5”写成“5 MB”，避免后面误当成 5 KB。
83. *支撑* **常练的题型**　准备面试时，可以分别练习平均 QPS、峰值 QPS、存储空间、缓存容量和服务器台数的估算。

## 四、逻辑关系 {#relations}

### 估算设计的代价

- 思想实验 `--并列-->` 常见性能数据，两者结合 `--递进-->` 初步判断设计能否满足需求
- 数据量单位 `--并列-->` 操作延迟 `--并列-->` 服务可用性
- 同样顺序读取 100 万字节，内存约 3 µs `--对比-->` SSD 约 49 µs `--对比-->` 磁盘约 825 µs
- 磁盘定位也要耗时 `--因果-->` 尽量减少寻道
- 简单压缩算法开销小 `--因果-->` 条件合适时可以先压缩再传输
- 机房内往返约 0.5 ms `--对比-->` 加州与荷兰之间往返约 150 ms
- 可用性从四个 9 提高到五个 9 `--因果-->` 同一周期内对应的停机时间缩短到原来的十分之一

### 从用户数推到系统需求

- 3 亿月活 × 50% `--递进-->` 1.5 亿日活 × 每人每天 2 条 `--递进-->` 每天 3 亿条推文
- 每天 3 亿条 ÷ 86,400 秒 `--递进-->` 平均每秒约 3,500 条 `--递进-->` 按两倍估算峰值约 7,000 条
- 每天 3 亿条 × 10% `--递进-->` 每天 3,000 万条带媒体的推文 `--递进-->` 每天新增 30 TB 媒体数据
- 每天新增 30 TB × 1,825 天 `--递进-->` 五年累计约 55 PB
- 发推量除以秒数，得到请求速率 `--对比-->` 媒体增量乘以天数，得到累计容量
- 写下假设 `--并列-->` 标明单位 `--并列-->` 用近似数简化运算

## 五、易混淆点 {#mixups}

1. **2¹⁰ 是 1,000 吗？** 精确值为 1,024，表中取近似值是为了方便心算。算到 2⁵⁰ 时也要注意，英文的 quadrillion 是千万亿，和 trillion（万亿）相差 1,000 倍。
2. **1 Gbps 能每秒传 1 GB 吗？** 【补充】小写 b 表示位，大写 B 表示字节。按十进制换算，1 Gbps 相当于每秒 125 MB，尚未扣除协议开销。
3. **访问一次主存和从内存读 1 MB 是同一种计时吗？** 前者看一次访问需要等多久，后者要连续读完指定数量的数据，不能直接互换。
4. **为什么查一次 L1 缓存，表里写 0.5 ns，图里写 1 ns？** 表中是 2010 年的参考值，图中是工具给出的 2020 年数据。不能据此断定每台机器的 L1 都变慢了。
5. **为什么不能直接数方格来比较快慢？** 每组的时间尺度不同。一个蓝格等于 100 个黑格，一个绿格等于 100 个蓝格，一个红格等于 100 个绿格。耗时不满一格时，只填相应的比例。
6. **图里发 2,000 字节只用 44 ns，为什么跨地区要 150 ms？** 前者描述特定网络下的发送操作，后者计入了数据包到达远端再返回的整趟时间。
7. **“几个 9”表示允许停机几秒吗？** 它数的是可用性百分数里有几个 9。按本章的时间口径，停机时间 = 统计时长 ×（1 − 可用性）。
8. **正文提到 99.9%，表格为什么跳到了 99.99%？** 原表省略了三个 9 这一档。【补充】按 365 天算，99.9% 对应全年停机 8.76 小时，99.99% 对应约 52.56 分钟，后者与书中的近似值略有差别。
9. **协议写五个 9，服务就会停机 5.26 分钟吗？** 这是把约定的可用性按年折算得到的时长，实际停机时间还要看服务运行记录。
10. **3 亿月活和每天 3 亿条推文是同一个数字吗？** 一个数人，一个数消息。先乘日活比例 50%，再乘每天 2 条，恰好又得到 3 亿。
11. **峰值一定是平均值的两倍吗？** 两倍是这道题采用的假设。仅知道一天的总请求数，只能算出全天平均值。
12. **3,500 QPS 能代表 Twitter 的全部流量吗？** 本章只数发推请求，浏览推文等其他操作不在计算范围内。
13. **为什么算 QPS 没乘 10%，算存储却乘了？** 每条推文都要发出一次请求，其中只有 10% 附有媒体文件。换了统计对象，乘数也跟着改变。
14. **55 PB 包括正文和推文编号吗？** 这里仅累计媒体数据，题目给出的 64 字节标识符和 140 字节正文没有计入。
15. **30 TB 乘 5 年，为什么要再乘 365？** 30 TB 是每天的新增量，先把五年换成天，天数和“每天”才可以相消。

## 六、一句话总结 {#takeaway}

写清假设和单位，用日请求量估算峰值流量与长期存储需求。
