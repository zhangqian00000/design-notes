# 第 7 章 · 设计分布式唯一 ID 生成器
# 第 7 章 · 设计分布式唯一 ID 生成器
[ByteByteGo · Design A Unique ID Generator In Distributed Systems](https://bytebytego.com/courses/system-design-interview/design-a-unique-id-generator-in-distributed-systems)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，你被要求在分布式系统中设计一个唯一的 ID 生成器。你可能首先想到的是，在传统数据库中使用带有 auto_increment 属性的主键。然而，auto_increment 在分布式环境中无法运行，因为单个数据库服务器规模不足，且在多个数据库中以最小延迟生成唯一 ID 具有挑战性。</p>
<p>以下是一些唯一 ID 的示例：</p>
<figure id="fig-7-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-1">
  <img src="/design-notes/cases/ch7/fig-7-1.svg" alt="用户表中的五个唯一标识符" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-1</span> <span class="td-fig-caption">用户表中的五个唯一标识符</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>提出澄清性问题是应对任何系统设计面试问题的第一步。以下是候选人与面试官互动的一个示例：</p>
<blockquote>
<p>候选人 ：唯一身份识别的特征有哪些？<br>
面试官 ：ID 必须唯一且可排序。</p>
</blockquote>
<blockquote>
<p>候选人 ：每新增一条记录，ID 会增加 1 吗？<br>
面试官 ：ID 会随时间递增，但不一定只是递增 1。晚上创建的 ID 比当天早上创建的 ID 要大。</p>
</blockquote>
<blockquote>
<p>候选人 ：ID 只包含数值吗？<br>
面试官 ：是的，没错。</p>
</blockquote>
<blockquote>
<p>候选人 ：ID 长度要求是什么？<br>
面试官 ：ID 应该能容纳在 64 位格式中。</p>
</blockquote>
<blockquote>
<p>候选人 ：系统的规模如何？<br>
面试官 ：系统应能每秒生成 10,000 个 ID。</p>
</blockquote>
<p>上面是你可以向面试官提问的一些示例问题。理解这些要求并澄清歧义非常重要。对于这道面试问题，要求如下：</p>
<ul>
<li>
<p>ID 必须是唯一的。</p>
</li>
<li>
<p>ID 仅为数值。</p>
</li>
<li>
<p>ID 可以支持 64 位。</p>
</li>
<li>
<p>身份证按日期排序。</p>
</li>
<li>
<p>能够每秒生成超过 10,000 个独立 ID。</p>
</li>
</ul>
<p>第二步　提出总体设计并达成共识。</p>
<p>在分布式系统中，可以使用多种选项生成唯一的 ID。我们考虑的选项包括：</p>
<ul>
<li>
<p>多主复制</p>
</li>
<li>
<p>通用唯一标识符（UUID）</p>
</li>
<li>
<p>Ticket server 工单服务器</p>
</li>
<li>
<p>推特的“雪花式”做法</p>
</li>
</ul>
<p>让我们来看看它们各自的运作方式，以及每种选项的优缺点。</p>
<h3 id="part-4">多主复制<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<p>如<a href="/design-notes/cases/ch7/#fig-7-2">图 7-2</a>所示，第一种方法是多主复制。</p>
<figure id="fig-7-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-2">
  <img src="/design-notes/cases/ch7/fig-7-2.svg" alt="两台 MySQL 服务器分别生成奇数和偶数" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-2</span> <span class="td-fig-caption">两台 MySQL 服务器分别生成奇数和偶数</span></figcaption>
</figure><p>这种方法利用了数据库的 auto_increment 功能。我们不是将下一个 ID 增加 1，而是增加 k，其中 k 是正在使用的数据库服务器数量。如<a href="/design-notes/cases/ch7/#fig-7-2">图 7-2</a> 所示，下一个要生成的 ID 等于同一服务器上一个 ID 加 2。这解决了一些可扩展性问题，因为 ID 可以随数据库服务器数量扩展。然而，这种策略存在一些主要缺点：</p>
<ul>
<li>
<p>多个数据中心难以扩展</p>
</li>
<li>
<p>ID 不会随着时间推移在多个服务器上增加。</p>
</li>
<li>
<p>添加或移除服务器时，扩展性不佳。</p>
</li>
</ul>
<p>UUID 是获取唯一 ID 的另一种简单方式。UUID 是一个 128 位的数字，用于识别计算机系统中的信息。UUID 被串通的可能性非常低。引用维基百科的话：“在每秒产生 10 亿个 UUID 持续约 100 年后，产生单一重复的概率会达到 50%”<a href="/design-notes/cases/ch7/#ref-1">[1]</a>。</p>
<p>这里有一个 UUID 的示例：09c93e62-50b4-468d-bf8a-c07e1040bfb2。UUID 可以在服务器之间无需协调的情况下独立生成。<a href="/design-notes/cases/ch7/#fig-7-3">图 7-3</a> 展示了 UUID 的设计。</p>
<figure id="fig-7-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-3">
  <img src="/design-notes/cases/ch7/fig-7-3.svg" alt="每台 Web 服务器都有自己的 ID 生成器" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-3</span> <span class="td-fig-caption">每台 Web 服务器都有自己的 ID 生成器</span></figcaption>
</figure><p>在这种设计中，每个 Web 服务器都包含一个 ID 生成器，而 Web 服务器负责独立生成 ID。</p>
<p>优点：</p>
<ul>
<li>
<p>生成 UUID 很简单。无需服务器间的协调，因此不会出现同步问题。</p>
</li>
<li>
<p>该系统易于扩展，因为每个 Web 服务器都负责生成它们消耗的 ID。ID 生成器可以轻松地与 Web 服务器同步扩展。</p>
</li>
</ul>
<p>缺点：</p>
<ul>
<li>
<p>ID 长度为 128 位，但我们要求是 64 位。</p>
</li>
<li>
<p>身份证不会随着时间增加。</p>
</li>
<li>
<p>ID 可以是非数字的。</p>
</li>
</ul>
<p>Ticket Server 工单服务器</p>
<p>工单服务器是生成唯一 ID 的另一种有趣方式。Flicker 开发了用于生成分布式主键的工单服务器<a href="/design-notes/cases/ch7/#ref-2">[2]</a>。值得一提的是该系统的运作方式。</p>
<figure id="fig-7-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-4">
  <img src="/design-notes/cases/ch7/fig-7-4.svg" alt="四台 Web 服务器向同一个发号服务申请 ID" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-4</span> <span class="td-fig-caption">四台 Web 服务器向同一个发号服务申请 ID</span></figcaption>
</figure><p>其理念是在单一数据库服务器（工单服务器）中使用集中式 auto_increment 功能。想了解更多相关内容，请参阅 fllicker 的工程博客文章 <a href="/design-notes/cases/ch7/#ref-2">[2]</a>。</p>
<p>优点：</p>
<ul>
<li>
<p>Numeric IDs. 数字 ID。</p>
</li>
<li>
<p>它易于实施，适用于中小型应用。</p>
</li>
</ul>
<p>缺点：</p>
<ul>
<li>单点故障。单一工单服务器意味着如果工单服务器宕机，所有依赖它的系统都会遇到问题。为了避免单点故障，我们可以设置多个工单服务器。然而，这将带来诸如数据同步等新挑战。</li>
</ul>
<p>推特的“雪花式”做法</p>
<p>上述方法为我们提供了一些关于不同 ID 生成系统如何工作的概念。然而，没有一个符合我们的具体要求;因此，我们需要另一种方法。Twitter 独特的 ID 生成系统“snowflake”<a href="/design-notes/cases/ch7/#ref-3">[3]</a> 令人鼓舞，能够满足我们的需求。</p>
<p>分而治之，是我们的好朋友。我们不是直接生成一个 ID，而是将 ID 划分为不同的部分。<a href="/design-notes/cases/ch7/#fig-7-5">图 7-5</a> 显示了 64 位 ID 的布局。</p>
<figure id="fig-7-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-5">
  <img src="/design-notes/cases/ch7/fig-7-5.svg" alt="64 位 ID 从高位到低位的五个字段" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-5</span> <span class="td-fig-caption">64 位 ID 从高位到低位的五个字段</span></figcaption>
</figure><p>每个部分将在下面进行说明。</p>
<ul>
<li>
<p>符号位：1位。它永远都是 0。这保留给未来用途。它有可能用于区分带符号和无符号数字。</p>
</li>
<li>
<p>时间戳：41 位。从纪元或自定义纪元起的毫秒。我们使用的是 Twitter 雪花默认的纪元 1288834974657，相当于 2010 年 11 月 4 日 01：42：54 UTC。</p>
</li>
<li>
<p>数据中心 ID：5 位，这意味着 2 ^ 5 = 32 个数据中心。</p>
</li>
<li>
<p>机器 ID：5 位，这意味着每个数据中心有 2 ^ 5 = 32 台机器。</p>
</li>
<li>
<p>序列号：12 位。对于该机器/进程生成的每一个 ID，序列号都会增加 1。该数字每毫秒被重置为 0。</p>
</li>
</ul>
<h2 id="part-8">第三步　深入设计<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h2>
<p>在高层设计中，我们讨论了在分布式系统中设计唯一 ID 生成器的多种方案。我们最终采用了基于 Twitter 雪花 ID 生成器的方法。让我们深入探讨设计。为了让我们回忆一下，下面重新列出了设计图。</p>
<figure id="fig-7-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-6">
  <img src="/design-notes/cases/ch7/fig-7-6.svg" alt="启动时配置位置字段，运行时更新时间和序列" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-6</span> <span class="td-fig-caption">启动时配置位置字段，运行时更新时间和序列</span></figcaption>
</figure><p>数据中心 ID 和机器 ID 在启动时选择，通常在系统运行后固定。数据中心 ID 和机器 ID 的任何更改都需要仔细审查，因为这些值的意外更改可能导致 ID 冲突。时间戳和序列号在 ID 生成器运行时生成。</p>
<h3 id="part-9">Timestamp 时间戳<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>最重要的 41 位组成了时间戳部分。随着时间戳的增长，ID 可以按时间排序。<a href="/design-notes/cases/ch7/#fig-7-7">图 7-7</a> 展示了二进制表示如何转换为 UTC 的示例。你也可以用类似的方法将 UTC 转换回二进制表示。</p>
<figure id="fig-7-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-7">
  <img src="/design-notes/cases/ch7/fig-7-7.svg" alt="提取时间字段，转成十进制后加上纪元，得到 UTC 时间" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-7</span> <span class="td-fig-caption">提取时间字段，转成十进制后加上纪元，得到 UTC 时间</span></figcaption>
</figure><p>可用41位表示的最大时间戳为</p>
<p>毫秒（ms），这样我们得到： ~ 69 年 = 2199023255551 毫秒 / 1000 / 365 天 / 24 小时 / 3600 秒 。这意味着 ID 生成器可以使用 69 年，而将自定义的纪元时间设在接近今天日期，可以延迟溢出时间。经过 69 年，我们将需要一个新的纪元时间，或者采用其他技术来迁移身份证。</p>
<h3 id="part-10">Sequence number 序列号<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>序列号为 12 位，这意味着 2 ^ 12 = 4096 种组合。除非在同一服务器上每毫秒生成多个 ID，否则该字段为 0。理论上，一台机器每毫秒最多可支持 4096 个新 ID。</p>
<p>第四步　收尾</p>
<p>在本章中，我们讨论了设计唯一 ID 生成器的不同方法：多主复制、UUID、工单服务器，以及类似 Twitter 的“雪花”式唯一 ID 生成器。我们选择 snowflake，因为它支持我们所有的使用场景，并且在分布式环境中具有可扩展性。</p>
<p>如果面试结束时有额外时间，以下是一些额外的谈话要点：</p>
<ul>
<li>
<p>时钟同步。在我们的设计中，我们假设 ID 生成服务器的时钟相同。当服务器运行在多个核心上时，这一假设可能不成立。在多机场景中同样存在同样的挑战。时钟同步的解决方案不在本课程范围内;然而，重要的是要理解问题的存在。网络时间协议是解决这一问题的最流行的方案。对感兴趣的读者，请参阅参考资料<a href="/design-notes/cases/ch7/#ref-4">[4]</a>。</p>
</li>
<li>
<p>节长调校。例如，更少的序列号但更多的时间戳位对于低并发和长期应用来说更为有效。</p>
</li>
<li>
<p>高可用性。由于 ID 生成器是一个关键任务系统，必须保持高度可用。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-11">参考材料<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h2>
<p>通用唯一标识符：</p>
<p>工单服务器：分布式唯一主键，价格低廉：</p>
<p>宣布《Snowflake》：</p>
<p>网络时间协议：</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>几种发号方法 · 5 组</summary>
  <div><ul>
<li><strong>自增主键</strong>　数据库为新记录自动分配的数字。</li>
<li><strong>步长</strong>　同一计数器相邻两个数的差。</li>
<li><strong>UUID</strong>　通用唯一标识符，占 128 位。</li>
<li><strong>发号服务器</strong>　集中接受申请并分配数字的服务。</li>
<li><strong>Snowflake</strong>　用时间、节点和序列组合 ID 的方案。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>读懂位布局 · 5 组</summary>
  <div><ul>
<li><strong>纪元</strong>　计算相对时间的起点。</li>
<li><strong>UTC</strong>　用于表示统一时刻的协调世界时。</li>
<li><strong>序列号</strong>　同一台机器在一毫秒内使用的局部计数。</li>
<li><strong>溢出</strong>　数值超过字段可以表示的最大范围。</li>
<li><strong>NTP</strong>　用来同步计算机时钟的网络协议。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

先确定 ID 是否需要连续、能占多少位、每秒要生成多少个。多主复制、UUID 和集中发号各有适合的场景，却无法同时满足本题的约束。Snowflake 将时间、位置和序列编码到同一个整数，让各机器可以独立发号。位数分配同时限定了系统的使用年限、机器数量与瞬时吞吐量。

## 三、按原文顺序梳理的 32 个知识点 {#study-points}

### 从数据库自增主键说起 {#study-part-1}

[回看译文](#part-1) · [图 7-1](#fig-7-1)
{.study-source}

1. *核心* **单机局限**　单个数据库的吞吐能力有限。
2. *核心* **跨库难点**　多个独立计数器可能分配出相同的数字。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

3. *核心* **唯一性**　不同记录不能重用同一标识。
4. *核心* **时间排序**　早上和晚上生成的 ID 应体现先后关系。
5. *支撑* **取值限制**　使用 64 位以内的数值。
6. *支撑* **吞吐目标**　每秒生成一万个以上。
7. *背景* **连续性**　题目允许跳号。

### 多主复制 {#study-part-4}

[回看译文](#part-4) · [图 7-2](#fig-7-2)
{.study-source}

8. *核心* **错开发号**　为各库设置不同起点，步长等于服务器数。
9. *核心* **全局次序**　单库递增无法保证跨库按时间递增。
10. *支撑* **拓扑变化**　机器数改变时需要重新考虑步长和起点。
11. *背景* **双主例子**　一台生成 1、3、5，另一台生成 2、4、6。

### UUID {#study-part-5}

[回看译文](#part-5) · [图 7-3](#fig-7-3)
{.study-source}

12. *核心* **独立生成**　每台服务器都能本地发号。
13. *核心* **长度约束**　128 位超出本题预算。
14. *支撑* **随机次序**　随机生成的值没有时间排序保证。
15. *背景* **概率估算**　极低的重复概率仍有别于绝对不会重复。

### 发号服务器 {#study-part-6}

[回看译文](#part-6) · [图 7-4](#fig-7-4)
{.study-source}

16. *核心* **集中协调**　让同一计数器分配主键。
17. *核心* **可用性风险**　统一入口失效会影响全部调用方。
18. *支撑* **多机代价**　增加发号服务器需要处理同步。

### Twitter 的 Snowflake 方案 {#study-part-7}

[回看译文](#part-7) · [图 7-5](#fig-7-5)
{.study-source}

19. *核心* **高位时间**　41 位表示相对纪元的毫秒数。
20. *核心* **位置标识**　两个 5 位字段共同定位生成者。
21. *核心* **同毫秒区分**　12 位序列区分同一机器同一毫秒内的多个请求。
22. *支撑* **位数预算**　1、41、5、5、12 五项相加恰为 64。

### 第三步　深入设计 {#study-part-8}

[回看译文](#part-8) · [图 7-6](#fig-7-6)
{.study-source}

23. *核心* **静态字段**　数据中心号和机器号通常在启动时确定。
24. *核心* **动态字段**　时间戳和序列号随发号过程变化。

### 时间戳 {#study-part-9}

[回看译文](#part-9) · [图 7-7](#fig-7-7)
{.study-source}

25. *核心* **时间还原**　相对毫秒数加上纪元得到绝对时间。
26. *核心* **时间上限**　41 位毫秒计数覆盖约 69 年。
27. *支撑* **起点选择**　用接近上线的时间作起点能保留更多可用年限。

### 序列号 {#study-part-10}

[回看译文](#part-10)
{.study-source}

28. *核心* **容量**　单机单毫秒有 4,096 个不同序列值。
29. *支撑* **重置**　进入下一毫秒，序列号重新从 0 开始。

### 第四步　总结 {#study-part-11}

[回看译文](#part-11)
{.study-source}

30. *核心* **时间假设**　跨机器排序依赖时钟同步。
31. *核心* **空间取舍**　增加时间位会挤占其他字段的空间。
32. *支撑* **关键依赖**　发号中断会影响依赖新主键的业务。

## 四、逻辑关系 {#relations}

- 多库各自自增 `--因果-->` 可能重复 `--递进-->` 错开起点与步长
- UUID 本地生成 `--对比-->` 发号服务器集中协调
- 高位存时间 `--因果-->` 不同时刻的 ID 可以比较大小
- 同毫秒同机器 `--递进-->` 递增序列号
- 更多时间位 `--对比-->` 更少序列位

## 五、易混淆点 {#mixups}

1. **唯一是否等于连续？** 只要没有重号就能唯一，数字之间可以留空。
2. **为什么两台机器都能从序列 0 开始？** 完整 ID 中还包含数据中心和机器编号。
3. **4096 是最大序列值吗？** 序列值从 0 到 4095，一共 4096 个。
4. **同一毫秒不同机器的 ID 能精确还原请求顺序吗？** 此时比较的是机器位置和序列，无法直接还原跨机到达次序。
5. **更换纪元能扩大 41 位的范围吗？** 可表示的时长不变，变化的是时间区间的起点。

## 六、一句话总结 {#takeaway}

把时间、机器位置和毫秒内序列组合成一个可排序的 64 位 ID。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
