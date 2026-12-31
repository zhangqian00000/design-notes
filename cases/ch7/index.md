# 第 7 章 · 设计分布式唯一 ID 生成器
# 第 7 章 · 设计分布式唯一 ID 生成器
[ByteByteGo · Design A Unique ID Generator In Distributed Systems](https://bytebytego.com/courses/system-design-interview/design-a-unique-id-generator-in-distributed-systems)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h2 id="part-1">为什么不直接用数据库自增主键？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，你被要求在分布式系统中设计一个唯一的 ID 生成器。你可能首先想到的是，在传统数据库中使用带有 auto_increment 属性的主键。然而，auto_increment 在分布式环境中无法运行，因为单个数据库服务器规模不足，且在多个数据库中以最小延迟生成唯一 ID 具有挑战性。</p>
<p>以下是一些唯一 ID 的示例：</p>
<figure id="fig-7-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-1">
  <img src="/design-notes/cases/ch7/fig-7-1.svg" style="aspect-ratio:auto 420 / 320" alt="用户表中的五个唯一标识符" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-1</span> <span class="td-fig-caption">用户表中的五个唯一标识符</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>拿到“生成唯一 ID”这道题，先确认“有序”的含义。连续编号和按时间排序看起来很像，对多台机器之间的协调要求却相差很大。</p>
<h4 id="编号必须连续吗">编号必须连续吗？<a class="td-heading-self-link" href="#%e7%bc%96%e5%8f%b7%e5%bf%85%e9%a1%bb%e8%bf%9e%e7%bb%ad%e5%90%97" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　生成的 ID 必须具备哪些特性？</p>
<p><strong>面试官</strong>　每个 ID 都必须唯一，而且能够排序。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　是不是每新增一条记录，ID 都要恰好加 1？</p>
<p><strong>面试官</strong>　只要求 ID 随时间增大，允许中间有空缺。比如，同一天晚上生成的 ID 应该大于早上生成的 ID。</p>
</blockquote>
<p>既然允许跳号，不同服务器就有机会独立生成编号。接下来还得确认一条记录能给 ID 留多少空间。</p>
<h4 id="一个-id-能用多少位">一个 ID 能用多少位？<a class="td-heading-self-link" href="#%e4%b8%80%e4%b8%aa-id-%e8%83%bd%e7%94%a8%e5%a4%9a%e5%b0%91%e4%bd%8d" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　ID 只能是数字吗？</p>
<p><strong>面试官</strong>　对，只使用数值。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　长度有什么限制？</p>
<p><strong>面试官</strong>　一个 ID 必须能放进 64 位整数里。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　系统每秒要生成多少个 ID？</p>
<p><strong>面试官</strong>　至少要能做到每秒 10,000 个。</p>
</blockquote>
<p>把这些条件放在一起，就能列出下面的筛选标准。比较方案时，既要看能否生成足够多的编号，也要看编号能否按要求存储和排序。</p>
<ul>
<li><strong>标识和格式。</strong> 每个 ID 必须唯一，只包含数值，并且能用 64 位整数表示。</li>
<li><strong>排序和吞吐量。</strong> ID 应大体按生成时间递增，发号能力要能超过每秒 10,000 个。</li>
</ul>
<h2 id="part-3">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h2>
<p>分布式系统里常见的办法有四种。先看怎样让多个数据库各自递增，再看完全由应用独立生成的 UUID。如果仍想使用数字主键，可以集中到发号服务器，或者像 Twitter 的 Snowflake 一样，把时间、机器和序列号组合起来。下面逐个对照前面的要求。</p>
<h3 id="part-4">多主复制<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<p>如<a href="/design-notes/cases/ch7/#fig-7-2">图 7-2</a>所示，第一种方法是多主复制。</p>
<figure id="fig-7-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-2">
  <img src="/design-notes/cases/ch7/fig-7-2.svg" style="aspect-ratio:auto 594 / 336" alt="两台 MySQL 服务器分别生成奇数和偶数" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-2</span> <span class="td-fig-caption">两台 MySQL 服务器分别生成奇数和偶数</span></figcaption>
</figure><p>这种方法利用了数据库的 auto_increment 功能。我们不是将下一个 ID 增加 1，而是增加 k，其中 k 是正在使用的数据库服务器数量。如<a href="/design-notes/cases/ch7/#fig-7-2">图 7-2</a> 所示，下一个要生成的 ID 等于同一服务器上一个 ID 加 2。这解决了一些可扩展性问题，因为 ID 可以随数据库服务器数量扩展。然而，这种策略存在一些主要缺点：</p>
<p>例如，两台机器可以分别产生奇数和偶数。它们不会发出相同的号码，可是忙碌的机器可能已经发到 101，另一台稍后才发出 20。跨服务器的编号就无法保证随时间增长。此外，增减服务器时还要重新安排步长和起点，扩展到多个数据中心也很困难。</p>
<h3 id="part-5">能满足这道题吗？<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>通用唯一标识符（UUID）用 128 位数值标识计算机系统中的信息。随机 UUID 发生碰撞的概率很低。维基百科 <a href="/design-notes/cases/ch7/#ref-1">[1]</a> 举例说，按每秒生成 10 亿个的速度持续约 100 年，至少出现一次重复的概率才达到约 50%。</p>
<p>这里有一个 UUID 的示例：09c93e62-50b4-468d-bf8a-c07e1040bfb2。UUID 可以在服务器之间无需协调的情况下独立生成。<a href="/design-notes/cases/ch7/#fig-7-3">图 7-3</a> 展示了 UUID 的设计。</p>
<figure id="fig-7-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-3">
  <img src="/design-notes/cases/ch7/fig-7-3.svg" style="aspect-ratio:auto 792 / 224" alt="每台 Web 服务器都有自己的 ID 生成器" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-3</span> <span class="td-fig-caption">每台 Web 服务器都有自己的 ID 生成器</span></figcaption>
</figure><p>在这种设计中，每个 Web 服务器都包含一个 ID 生成器，而 Web 服务器负责独立生成 ID。</p>
<p><strong>优点</strong>在于每台 Web 服务器都可以独立生成 UUID，彼此无须协调。因此系统易于实现，也容易随 Web 服务器的增加而扩展。</p>
<p>不过，本例中的随机 UUID 占 128 位，超过题目要求的 64 位。常用的文本表示还会包含数字以外的字符，而且这种随机编号不会随时间递增。碰撞概率很低，依然不足以让它满足本题的全部要求。</p>
<h3 id="part-6">把编号交给专门的发号服务器<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>如果应用都需要数字主键，可不可以让它们向同一个地方取号？Flickr 为生成分布式唯一主键开发了发号服务器（Ticket Server）<a href="/design-notes/cases/ch7/#ref-2">[2]</a>。先看各个应用怎样向它申请编号。</p>
<figure id="fig-7-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-4">
  <img src="/design-notes/cases/ch7/fig-7-4.svg" style="aspect-ratio:auto 816 / 258" alt="四台 Web 服务器向同一个发号服务申请 ID" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-4</span> <span class="td-fig-caption">四台 Web 服务器向同一个发号服务申请 ID</span></figcaption>
</figure><p>发号服务器把数据库的 <code>auto_increment</code> 功能集中到一处。各个应用都来这里申请下一个数字 ID，具体做法见 Flickr 工程博客 <a href="/design-notes/cases/ch7/#ref-2">[2]</a>。这种方案实现简单，适合中小型应用。</p>
<p>代价是多了一个单点故障。一旦唯一的发号服务器停机，所有依赖它的应用都会受到影响。如果再部署多台发号服务器，又得解决它们之间的数据同步问题。</p>
<h3 id="part-7">的 Snowflake 怎样分配 64 位？<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>上述方法为我们提供了一些关于不同 ID 生成系统如何工作的概念。然而，没有一个符合我们的具体要求;因此，我们需要另一种方法。Twitter 独特的 ID 生成系统“snowflake”<a href="/design-notes/cases/ch7/#ref-3">[3]</a> 令人鼓舞，能够满足我们的需求。</p>
<p>一个 64 位整数怎样同时体现生成时间、机器来源和同一毫秒内的先后次序？可以把它拆成几段，每段承担一项职责。<a href="/design-notes/cases/ch7/#fig-7-5">图 7-5</a> 展示了这些字段从高位到低位的排列方式。</p>
<figure id="fig-7-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-5">
  <img src="/design-notes/cases/ch7/fig-7-5.svg" style="aspect-ratio:auto 870 / 166" alt="64 位 ID 从高位到低位的五个字段" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-5</span> <span class="td-fig-caption">64 位 ID 从高位到低位的五个字段</span></figcaption>
</figure><p>每个部分将在下面进行说明。</p>
<ul>
<li>
<p>符号位：1位。它永远都是 0。这保留给未来用途。它有可能用于区分带符号和无符号数字。</p>
</li>
<li>
<p><strong>时间戳占 41 位。</strong> 存储从选定起点到生成 ID 时经过的毫秒数。这个起点称为纪元，可以自行指定。Twitter Snowflake 的默认起点为 <code>1288834974657</code>，对应 2010 年 11 月 4 日 01:42:54.657 UTC。</p>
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
  <img src="/design-notes/cases/ch7/fig-7-6.svg" style="aspect-ratio:auto 870 / 166" alt="启动时配置位置字段，运行时更新时间和序列" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-6</span> <span class="td-fig-caption">启动时配置位置字段，运行时更新时间和序列</span></figcaption>
</figure><p>数据中心 ID 和机器 ID 在启动时选择，通常在系统运行后固定。数据中心 ID 和机器 ID 的任何更改都需要仔细审查，因为这些值的意外更改可能导致 ID 冲突。时间戳和序列号在 ID 生成器运行时生成。</p>
<h3 id="part-9">时间戳<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>最重要的 41 位组成了时间戳部分。随着时间戳的增长，ID 可以按时间排序。<a href="/design-notes/cases/ch7/#fig-7-7">图 7-7</a> 展示了二进制表示如何转换为 UTC 的示例。你也可以用类似的方法将 UTC 转换回二进制表示。</p>
<figure id="fig-7-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="7-7">
  <img src="/design-notes/cases/ch7/fig-7-7.svg" style="aspect-ratio:auto 771 / 374" alt="提取时间字段，转成十进制后加上纪元，得到 UTC 时间" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 7-7</span> <span class="td-fig-caption">提取时间字段，转成十进制后加上纪元，得到 UTC 时间</span></figcaption>
</figure><p>41 位能表示的最大时间差为 <strong>2⁴¹ − 1 = 2,199,023,255,551 毫秒</strong>。依次除以 1,000、3,600、24 和 365，就能把毫秒换成大约 69 年。</p>
<p>这段时间从选定的纪元开始算。把自定义纪元设在接近系统启用的日期，就能尽量用足这段范围。时间戳耗尽之前，需要规划新的纪元或其他 ID 迁移办法，并避免与旧编号重复。</p>
<h3 id="part-10">序列号<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>同一台机器在同一毫秒内生成多个 ID 时，时间戳、数据中心和机器编号完全相同，最后的 12 位序列号就用来区分它们。第一个取 0，后面依次加 1，直到 4,095。因此每台机器每毫秒理论上有 <strong>2¹² = 4,096</strong> 个可用编号。进入下一毫秒，序列号又可以从 0 开始。</p>
<h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们讨论了设计唯一 ID 生成器的不同方法：多主复制、UUID、发号服务器，以及类似 Twitter 的“雪花”式唯一 ID 生成器。我们选择 snowflake，因为它支持我们所有的使用场景，并且在分布式环境中具有可扩展性。</p>
<p>如果面试还有时间，可以从机器之间的时钟误差谈起，再说明当系统规模和预期寿命发生变化时，各字段的位数应该怎样调整。</p>
<ul>
<li>
<p>时钟同步。在我们的设计中，我们假设 ID 生成服务器的时钟相同。当服务器运行在多个核心上时，这一假设可能不成立。在多机场景中同样存在同样的挑战。时钟同步的解决方案不在本课程范围内;然而，重要的是要理解问题的存在。网络时间协议是解决这一问题的最流行的方案。对感兴趣的读者，请参阅参考资料<a href="/design-notes/cases/ch7/#ref-4">[4]</a>。</p>
</li>
<li>
<p>调整各字段的位数。例如，更少的序列号但更多的时间戳位对于低并发和长期应用来说更为有效。</p>
</li>
<li>
<p>高可用性。由于 ID 生成器是一个关键任务系统，必须保持高度可用。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-11">参考资料<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>通用唯一标识符 UUID<a href="https://en.wikipedia.org/wiki/Universally_unique_identifier" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Universally_unique_identifier</a></div></li>
<li id="ref-2"><span>[2]</span><div>Flickr 用发号服务器生成分布式主键<a href="https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/" target="_blank" rel="noopener noreferrer">https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/</a></div></li>
<li id="ref-3"><span>[3]</span><div>Twitter 发布 Snowflake ID 生成器<a href="https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html" target="_blank" rel="noopener noreferrer">https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html</a></div></li>
<li id="ref-4"><span>[4]</span><div>网络时间协议 NTP<a href="https://en.wikipedia.org/wiki/Network_Time_Protocol" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Network_Time_Protocol</a></div></li>
</ol>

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
