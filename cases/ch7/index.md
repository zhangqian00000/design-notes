# 第 7 章 · 设计分布式唯一 ID 生成器
[ByteByteGo · Design A Unique ID Generator In Distributed Systems](https://bytebytego.com/courses/system-design-interview/design-a-unique-id-generator-in-distributed-systems)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A Unique ID Generator In Distributed Systems<br>
在分布式系统中设计唯一 ID 生成器</p>
<p data-word-paragraph="2">In this chapter, you are asked to design a unique ID generator in distributed systems. Your first thought might be to use a primary key with the auto_increment attribute in a traditional database. However, auto_increment does not work in a distributed environment because a single database server is not large enough and generating unique IDs across multiple databases with minimal delay is challenging.<br>
在本章中，你被要求在分布式系统中设计一个唯一的 ID 生成器。你可能首先想到的是，在传统数据库中使用带有 auto_increment 属性的主键。然而，auto_increment 在分布式环境中无法运行，因为单个数据库服务器规模不足，且在多个数据库中以最小延迟生成唯一 ID 具有挑战性。</p>
<p data-word-paragraph="3">Here are a few examples of unique IDs:<br>
以下是一些唯一 ID 的示例：</p>
<p data-word-paragraph="4">Figure 1  图1</p>
<p data-word-paragraph="5">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="6">Asking clarification questions is the first step to tackle any system design interview question. Here is an example of candidate-interviewer interaction:<br>
提出澄清性问题是应对任何系统设计面试问题的第一步。以下是候选人与面试官互动的一个示例：</p>
<p data-word-paragraph="7">Candidate: What are the characteristics of unique IDs?<br>
候选人 ：唯一身份识别的特征有哪些？<br>
Interviewer: IDs must be unique and sortable.<br>
面试者 ：身份证必须唯一且可排序。</p>
<p data-word-paragraph="8">Candidate: For each new record, does ID increment by 1?<br>
候选人 ：每新增一条记录，ID 会增加 1 吗？<br>
Interviewer: The ID increments by time but not necessarily only increments by 1. IDs created in the evening are larger than those created in the morning on the same day.<br>
面试者 ：ID 会随时间递增，但不一定只是递增 1。晚上创建的 ID 比当天早上创建的 ID 要大。</p>
<p data-word-paragraph="9">Candidate: Do IDs only contain numerical values?<br>
候选人 ：ID 只包含数值吗？<br>
Interviewer: Yes, that is correct.<br>
采访者 ：是的，没错。</p>
<p data-word-paragraph="10">Candidate: What is the ID length requirement?<br>
候选人 ：ID 长度要求是什么？<br>
Interviewer: IDs should fit into 64-bit.<br>
采访者 ：身份证应该能容纳在 64 位格式中。</p>
<p data-word-paragraph="11">Candidate: What is the scale of the system?<br>
候选人 ：系统的规模如何？<br>
Interviewer: The system should be able to generate 10,000 IDs per second.<br>
采访者 ：系统应能每秒生成 10,000 个 ID。</p>
<p data-word-paragraph="12">Above are some of the sample questions that you can ask your interviewer. It is important to understand the requirements and clarify ambiguities. For this interview question, the requirements are listed as follows:<br>
上面是你可以向面试官提问的一些示例问题。理解这些要求并澄清歧义非常重要。对于这道面试问题，要求如下：</p>
<p data-word-paragraph="13">IDs must be unique.<br>
ID 必须是唯一的。</p>
<p data-word-paragraph="14">IDs are numerical values only.<br>
ID 仅为数值。</p>
<p data-word-paragraph="15">IDs fit into 64-bit.<br>
ID 可以支持 64 位。</p>
<p data-word-paragraph="16">IDs are ordered by date.<br>
身份证按日期排序。</p>
<p data-word-paragraph="17">Ability to generate over 10,000 unique IDs per second.<br>
能够每秒生成超过 10,000 个独立 ID。</p>
<p data-word-paragraph="18">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="19">Multiple options can be used to generate unique IDs in distributed systems. The options we considered are:<br>
在分布式系统中，可以使用多种选项生成唯一的 ID。我们考虑的选项包括：</p>
<p data-word-paragraph="20">Multi-master replication<br>
多主复制</p>
<p data-word-paragraph="21">Universally unique identifier (UUID)<br>
通用唯一标识符（UUID）</p>
<p data-word-paragraph="22">Ticket server  工单服务器</p>
<p data-word-paragraph="23">Twitter snowflake approach<br>
推特的“雪花式”做法</p>
<p data-word-paragraph="24">Let us look at each of them, how they work, and the pros/cons of each option.<br>
让我们来看看它们各自的运作方式，以及每种选项的优缺点。</p>
<p data-word-paragraph="25">Multi-master replication<br>
多主复制</p>
<p data-word-paragraph="26">As shown in Figure 2, the first approach is multi-master replication.<br>
如图2所示，第一种方法是多主复制。</p>
<p data-word-paragraph="27">Figure 2  图2</p>
<p data-word-paragraph="28">This approach uses the databases’ auto_increment feature. Instead of increasing the next ID by 1, we increase it by k, where k is the number of database servers in use. As illustrated in Figure 2, next ID to be generated is equal to the previous ID in the same server plus 2. This solves some scalability issues because IDs can scale with the number of database servers. However, this strategy has some major drawbacks:<br>
这种方法利用了数据库的 auto_increment 功能。我们不是将下一个 ID 增加 1，而是增加 k，其中 k 是正在使用的数据库服务器数量。如图 2 所示，下一个要生成的 ID 等于同一服务器上一个 ID 加 2。这解决了一些可扩展性问题，因为 ID 可以随数据库服务器数量扩展。然而，这种策略存在一些主要缺点：</p>
<p data-word-paragraph="29">Hard to scale with multiple data centers<br>
多个数据中心难以扩展</p>
<p data-word-paragraph="30">IDs do not go up with time across multiple servers.<br>
ID 不会随着时间推移在多个服务器上增加。</p>
<p data-word-paragraph="31">It does not scale well when a server is added or removed.<br>
添加或移除服务器时，扩展性不佳。</p>
<p data-word-paragraph="32">UUID</p>
<p data-word-paragraph="33">A UUID is another easy way to obtain unique IDs. UUID is a 128-bit number used to identify information in computer systems. UUID has a very low probability of getting collusion. Quoted from Wikipedia, “after generating 1 billion UUIDs every second for approximately 100 years would the probability of creating a single duplicate reach 50%” [1].<br>
UUID 是获取唯一 ID 的另一种简单方式。UUID 是一个 128 位的数字，用于识别计算机系统中的信息。UUID 被串通的可能性非常低。引用维基百科的话：“在每秒产生 10 亿个 UUID 持续约 100 年后，产生单一重复的概率会达到 50%”[1]。</p>
<p data-word-paragraph="34">Here is an example of UUID: 09c93e62-50b4-468d-bf8a-c07e1040bfb2. UUIDs can be generated independently without coordination between servers. Figure 3 presents the UUIDs design.<br>
这里有一个 UUID 的示例：09c93e62-50b4-468d-bf8a-c07e1040bfb2。UUID 可以在服务器之间无需协调的情况下独立生成。图 3 展示了 UUID 的设计。</p>
<p data-word-paragraph="35">Figure 3  图3</p>
<p data-word-paragraph="36">In this design, each web server contains an ID generator, and a web server is responsible for generating IDs independently.<br>
在这种设计中，每个 Web 服务器都包含一个 ID 生成器，而 Web 服务器负责独立生成 ID。</p>
<p data-word-paragraph="37">Pros:  优点：</p>
<p data-word-paragraph="38">Generating UUID is simple. No coordination between servers is needed so there will not be any synchronization issues.<br>
生成 UUID 很简单。无需服务器间的协调，因此不会出现同步问题。</p>
<p data-word-paragraph="39">The system is easy to scale because each web server is responsible for generating IDs they consume. ID generator can easily scale with web servers.<br>
该系统易于扩展，因为每个 Web 服务器都负责生成它们消耗的 ID。ID 生成器可以轻松地与 Web 服务器同步扩展。</p>
<p data-word-paragraph="40">Cons:  缺点：</p>
<p data-word-paragraph="41">IDs are 128 bits long, but our requirement is 64 bits.<br>
ID 长度为 128 位，但我们要求是 64 位。</p>
<p data-word-paragraph="42">IDs do not go up with time.<br>
身份证不会随着时间增加。</p>
<p data-word-paragraph="43">IDs could be non-numeric.<br>
ID 可以是非数字的。</p>
<p data-word-paragraph="44">Ticket Server  工单服务器</p>
<p data-word-paragraph="45">Ticket servers are another interesting way to generate unique IDs. Flicker developed ticket servers to generate distributed primary keys [2]. It is worth mentioning how the system works.<br>
工单服务器是生成唯一 ID 的另一种有趣方式。Flicker 开发了用于生成分布式主键的工单服务器[2]。值得一提的是该系统的运作方式。</p>
<p data-word-paragraph="46">Figure 4  图4</p>
<p data-word-paragraph="47">The idea is to use a centralized auto_increment feature in a single database server (Ticket Server). To learn more about this, refer to flicker’s engineering blog article [2].<br>
其理念是在单一数据库服务器（工单服务器）中使用集中式 auto_increment 功能。想了解更多相关内容，请参阅 fllicker 的工程博客文章 [2]。</p>
<p data-word-paragraph="48">Pros:  优点：</p>
<p data-word-paragraph="49">Numeric IDs.  数字 ID。</p>
<p data-word-paragraph="50">It is easy to implement, and it works for small to medium-scale applications.<br>
它易于实施，适用于中小型应用。</p>
<p data-word-paragraph="51">Cons:  缺点：</p>
<p data-word-paragraph="52">Single point of failure. Single ticket server means if the ticket server goes down, all systems that depend on it will face issues. To avoid a single point of failure, we can set up multiple ticket servers. However, this will introduce new challenges such as data synchronization.<br>
单点故障。单一工单服务器意味着如果工单服务器宕机，所有依赖它的系统都会遇到问题。为了避免单点故障，我们可以设置多个工单服务器。然而，这将带来诸如数据同步等新挑战。</p>
<p data-word-paragraph="53">Twitter snowflake approach<br>
推特的“雪花式”做法</p>
<p data-word-paragraph="54">Approaches mentioned above give us some ideas about how different ID generation systems work. However, none of them meet our specific requirements; thus, we need another approach. Twitter’s unique ID generation system called “snowflake” [3] is inspiring and can satisfy our requirements.<br>
上述方法为我们提供了一些关于不同 ID 生成系统如何工作的概念。然而，没有一个符合我们的具体要求;因此，我们需要另一种方法。Twitter 独特的 ID 生成系统“snowflake”[3] 令人鼓舞，能够满足我们的需求。</p>
<p data-word-paragraph="55">Divide and conquer is our friend. Instead of generating an ID directly, we divide an ID into different sections. Figure 5 shows the layout of a 64-bit ID.<br>
分而治之，是我们的好朋友。我们不是直接生成一个 ID，而是将 ID 划分为不同的部分。图 5 显示了 64 位 ID 的布局。</p>
<p data-word-paragraph="56">Figure 5  图 5</p>
<p data-word-paragraph="57">Each section is explained below.<br>
每个部分将在下面进行说明。</p>
<p data-word-paragraph="58">Sign bit: 1 bit. It will always be 0. This is reserved for future uses. It can potentially be used to distinguish between signed and unsigned numbers.<br>
符号位：1位。它永远都是 0。这保留给未来用途。它有可能用于区分带符号和无符号数字。</p>
<p data-word-paragraph="59">Timestamp: 41 bits. Milliseconds since the epoch or custom epoch. We use Twitter snowflake default epoch 1288834974657, equivalent to Nov 04, 2010, 01:42:54 UTC.<br>
时间戳：41 位。从纪元或自定义纪元起的毫秒。我们使用的是 Twitter 雪花默认的纪元 1288834974657，相当于 2010 年 11 月 4 日 01：42：54 UTC。</p>
<p data-word-paragraph="60">Datacenter ID: 5 bits, which gives us 2 ^ 5 = 32 datacenters.<br>
数据中心 ID：5 位，这意味着 2 ^ 5 = 32 个数据中心。</p>
<p data-word-paragraph="61">Machine ID: 5 bits, which gives us 2 ^ 5 = 32 machines per datacenter.<br>
机器 ID：5 位，这意味着每个数据中心有 2 ^ 5 = 32 台机器。</p>
<p data-word-paragraph="62">Sequence number: 12 bits. For every ID generated on that machine/process, the sequence number is incremented by 1. The number is reset to 0 every millisecond.<br>
序列号：12 位。对于该机器/进程生成的每一个 ID，序列号都会增加 1。该数字每毫秒被重置为 0。</p>
<p data-word-paragraph="63">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="64">In the high-level design, we discussed various options to design a unique ID generator in distributed systems. We settle on an approach that is based on the Twitter snowflake ID generator. Let us dive deep into the design. To refresh our memory, the design diagram is relisted below.<br>
在高层设计中，我们讨论了在分布式系统中设计唯一 ID 生成器的多种方案。我们最终采用了基于 Twitter 雪花 ID 生成器的方法。让我们深入探讨设计。为了让我们回忆一下，下面重新列出了设计图。</p>
<p data-word-paragraph="65">Figure 6  图6</p>
<p data-word-paragraph="66">Datacenter IDs and machine IDs are chosen at the startup time, generally fixed once the system is up running. Any changes in datacenter IDs and machine IDs require careful review since an accidental change in those values can lead to ID conflicts. Timestamp and sequence numbers are generated when the ID generator is running.<br>
数据中心 ID 和机器 ID 在启动时选择，通常在系统运行后固定。数据中心 ID 和机器 ID 的任何更改都需要仔细审查，因为这些值的意外更改可能导致 ID 冲突。时间戳和序列号在 ID 生成器运行时生成。</p>
<p data-word-paragraph="67">Timestamp  时间戳</p>
<p data-word-paragraph="68">The most important 41 bits make up the timestamp section. As timestamps grow with time, IDs are sortable by time. Figure 7 shows an example of how binary representation is converted to UTC. You can also convert UTC back to binary representation using a similar method.<br>
最重要的 41 位组成了时间戳部分。随着时间戳的增长，ID 可以按时间排序。图 7 展示了二进制表示如何转换为 UTC 的示例。你也可以用类似的方法将 UTC 转换回二进制表示。</p>
<p data-word-paragraph="69">Figure 7  图7</p>
<p data-word-paragraph="70">The maximum timestamp that can be represented in 41 bits is<br>
可用41位表示的最大时间戳为</p>
<p data-word-paragraph="71">2 ^ 41 - 1 = 2199023255551 milliseconds (ms), which gives us: ~ 69 years = 2199023255551 ms / 1000 / 365 days / 24 hours/ 3600 seconds. This means the ID generator will work for 69 years and having a custom epoch time close to today’s date delays the overflow time. After 69 years, we will need a new epoch time or adopt other techniques to migrate IDs.<br>
2 ^ 41 - 1 = 2199023255551 毫秒（ms），这样我们得到： ~ 69 年 = 2199023255551 毫秒 / 1000 / 365 天 / 24 小时 / 3600 秒 。这意味着 ID 生成器可以使用 69 年，而将自定义的纪元时间设在接近今天日期，可以延迟溢出时间。经过 69 年，我们将需要一个新的纪元时间，或者采用其他技术来迁移身份证。</p>
<p data-word-paragraph="72">Sequence number  序列号</p>
<p data-word-paragraph="73">Sequence number is 12 bits, which give us 2 ^ 12 = 4096 combinations. This field is 0 unless more than one ID is generated in a millisecond on the same server. In theory, a machine can support a maximum of 4096 new IDs per millisecond.<br>
序列号为 12 位，这意味着 2 ^ 12 = 4096 种组合。除非在同一服务器上每毫秒生成多个 ID，否则该字段为 0。理论上，一台机器每毫秒最多可支持 4096 个新 ID。</p>
<p data-word-paragraph="74">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="75">In this chapter, we discussed different approaches to design a unique ID generator: multi-master replication, UUID, ticket server, and Twitter snowflake-like unique ID generator. We settle on snowflake as it supports all our use cases and is scalable in a distributed environment.<br>
在本章中，我们讨论了设计唯一 ID 生成器的不同方法：多主复制、UUID、工单服务器，以及类似 Twitter 的“雪花”式唯一 ID 生成器。我们选择 snowflake，因为它支持我们所有的使用场景，并且在分布式环境中具有可扩展性。</p>
<p data-word-paragraph="76">If there is extra time at the end of the interview, here are a few additional talking points:<br>
如果面试结束时有额外时间，以下是一些额外的谈话要点：</p>
<p data-word-paragraph="77">Clock synchronization. In our design, we assume ID generation servers have the same clock. This assumption might not be true when a server is running on multiple cores. The same challenge exists in multi-machine scenarios. Solutions to clock synchronization are out of the scope of this course; however, it is important to understand the problem exists. Network Time Protocol is the most popular solution to this problem. For interested readers, refer to the reference material [4].<br>
时钟同步。在我们的设计中，我们假设 ID 生成服务器的时钟相同。当服务器运行在多个核心上时，这一假设可能不成立。在多机场景中同样存在同样的挑战。时钟同步的解决方案不在本课程范围内;然而，重要的是要理解问题的存在。网络时间协议是解决这一问题的最流行的方案。对感兴趣的读者，请参阅参考资料[4]。</p>
<p data-word-paragraph="78">Section length tuning. For example, fewer sequence numbers but more timestamp bits are effective for low concurrency and long-term applications.<br>
节长调校。例如，更少的序列号但更多的时间戳位对于低并发和长期应用来说更为有效。</p>
<p data-word-paragraph="79">High availability. Since an ID generator is a mission-critical system, it must be highly available.<br>
高可用性。由于 ID 生成器是一个关键任务系统，必须保持高度可用。</p>
<p data-word-paragraph="80">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="81">Reference materials  参考材料</p>
<p data-word-paragraph="82">[1] Universally unique identifier:<br>
[1] 通用唯一标识符：<br>
https://en.wikipedia.org/wiki/Universally_unique_identifier</p>
<p data-word-paragraph="83">[2] Ticket Servers: Distributed Unique Primary Keys on the Cheap:<br>
[2] 工单服务器：分布式唯一主键，价格低廉：<br>
https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/</p>
<p data-word-paragraph="84">[3] Announcing Snowflake:<br>
[3] 宣布《Snowflake》：<br>
https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html</p>
<p data-word-paragraph="85">[4] Network time protocol:<br>
[4] 网络时间协议：<br>
https://en.wikipedia.org/wiki/Network_Time_Protocol</p>
</div>

## 从数据库自增主键说起 {#part-1}

在分布式系统中设计唯一 ID 生成器，你首先想到的也许是传统数据库带有 `auto_increment` 属性的主键。单台数据库的扩展能力有限。分散到多个数据库之后，又很难以很低的延迟生成全局唯一的 ID。下面是一些 ID 的例子。

**图 7-1.** 用户表中的五个唯一标识符

![用户表中的五个唯一标识符](/design-notes/cases/ch7/fig-7-1.svg)

## 第一步　理解问题并确定设计范围 {#part-2}

先提问，把容易产生歧义的要求弄清楚。

**候选人**　这些 ID 要具备哪些特征？  
**面试官**　必须唯一，也要能排序。

**候选人**　每新增一条记录，ID 都只加 1 吗？  
**面试官**　ID 随时间增长，不必每次只加 1。同一天晚上生成的 ID 要比早上生成的大。

**候选人**　只允许数字吗？  
**面试官**　对。

**候选人**　长度有什么限制？  
**面试官**　能放进 64 位。

**候选人**　规模有多大？  
**面试官**　每秒要能生成 10,000 个 ID。

归纳起来，ID 必须唯一、为数值、能放进 64 位，并可按时间排序。生成能力要超过每秒一万个。

## 第二步　提出总体设计并达成共识 {#part-3}

有四种常见方案值得比较，分别是多主复制、通用唯一标识符（UUID）、发号服务器和 Twitter 的 Snowflake。逐个看看它们怎样工作，有什么取舍。

### 多主复制 {#part-4}

**图 7-2.** 两台 MySQL 服务器分别生成奇数和偶数

![两台 MySQL 服务器分别生成奇数和偶数](/design-notes/cases/ch7/fig-7-2.svg)

仍使用数据库的自增功能，把步长从 1 改为 k，k 是数据库服务器的数量。图中每台机器生成的新 ID 都比上次大 2。这样发号能力可以随数据库数量增加而提高，但也有三个明显的缺点。

- 跨多个数据中心扩展比较困难。
- 把各服务器生成的 ID 合在一起看，数值未必随时间增长。
- 增减机器会影响原先的分配方式。

### UUID {#part-5}

UUID 是标识计算机系统中信息的 128 位数。随机 UUID 重复的概率很低。按原文引用的估算 [\[1\]](#ref-1)，每秒生成十亿个，持续约一百年，至少出现一次重复的概率才接近 50%。

例如 `09c93e62-50b4-468d-bf8a-c07e1040bfb2`。服务器之间无须协调就可以独立生成 UUID。

**图 7-3.** 每台 Web 服务器都有自己的 ID 生成器

![每台 Web 服务器都有自己的 ID 生成器](/design-notes/cases/ch7/fig-7-3.svg)

**优点**　生成方式简单，无须同步。每台 Web 服务器自行生成所需的 ID，生成能力可以随 Web 层一起扩展。

**缺点**　UUID 占 128 位，超过本题的 64 位限制。这里讨论的随机 UUID 不随时间递增，常见的文本表示中还有字母和连字符。

### 发号服务器 {#part-6}

Flickr 曾用发号服务器（ticket server）生成分布式主键 [\[2\]](#ref-2)。让一台专门的数据库服务器集中执行自增，各 Web 服务器都向它申请号码。

**图 7-4.** 四台 Web 服务器向同一个发号服务申请 ID

![四台 Web 服务器向同一个发号服务申请 ID](/design-notes/cases/ch7/fig-7-4.svg)

它生成数字 ID，容易实现，适用于中小型应用。问题是单点故障，一旦发号服务器宕机，所有依赖它的系统都会受影响。部署多台发号服务器可以缓解单点问题，又会引入数据同步等新挑战。具体实现可参阅 Flickr 工程博客 [\[2\]](#ref-2)。

### Twitter 的 Snowflake 方案 {#part-7}

前面的方法都不能完全满足本题要求。借鉴 Twitter 的 Snowflake [\[3\]](#ref-3)，可以把一个 ID 拆成多个部分，分别解决排序和唯一性问题。

**图 7-5.** 64 位 ID 从高位到低位的五个字段

![64 位 ID 从高位到低位的五个字段](/design-notes/cases/ch7/fig-7-5.svg)

- **符号位**占 1 位，始终为 0，留待将来使用，例如区分有符号和无符号数。
- **时间戳**占 41 位，记录自选定纪元以来经过的毫秒数。这里使用 Twitter 的起点 `1288834974657`，对应 UTC 2010 年 11 月 4 日 01:42:54。
- **数据中心 ID** 占 5 位，支持 2⁵ 即 32 个数据中心。
- **机器 ID** 占 5 位，每个数据中心可以有 32 台机器。
- **序列号**占 12 位。同一台机器或同一进程每生成一个 ID 就加一，每毫秒重置为 0。

## 第三步　深入设计 {#part-8}

再看一次位布局。这次把注意力放在生成器何时设置各个字段上。

**图 7-6.** 启动时配置位置字段，运行时更新时间和序列

![启动时配置位置字段，运行时更新时间和序列](/design-notes/cases/ch7/fig-7-6.svg)

数据中心 ID 和机器 ID 一般在启动时选定，运行期间保持不变。任何改动都需要仔细核查，错误配置可能导致 ID 冲突。时间戳和序列号则在运行时生成。

### 时间戳 {#part-9}

除符号位外，最高的 41 位存放时间戳。时间戳随时间增大，ID 也就可以按时间排序。[图 7-7](#fig-7-7) 演示从二进制换算到 UTC 的步骤。反过来，也能由 UTC 时间得到相应的二进制表示。

**图 7-7.** 提取时间字段，转成十进制后加上纪元，得到 UTC 时间

![提取时间字段，转成十进制后加上纪元，得到 UTC 时间](/design-notes/cases/ch7/fig-7-7.svg)

41 位能表示的最大时间偏移为 `2⁴¹ − 1 = 2,199,023,255,551` 毫秒。换成年数，`2,199,023,255,551 ÷ 1,000 ÷ 3,600 ÷ 24 ÷ 365 ≈ 69.7` 年。

原文按约 69 年估算。把自定义纪元选在接近上线的日期，就能把溢出的时间推后。时间字段用尽之前，需要选取新纪元或采用其他办法迁移 ID。

### 序列号 {#part-10}

12 位有 `2¹² = 4,096` 种组合。同一台服务器在一个毫秒里只生成一个 ID 时，序列号为 0。只有这个毫秒里继续生成 ID，才需要递增。理论上单台机器每毫秒最多可发 4,096 个 ID。

## 第四步　总结 {#part-11}

比较多主复制、UUID、发号服务器和 Snowflake 后，本题选择最后一种方案。它满足上述要求，也能在分布式环境中扩展。如果面试还有时间，可以继续讨论以下问题。

- **时钟同步**　上述设计假设各生成器的时钟一致。多核和多机环境都可能不满足这个假设。同步的具体实现超出本章范围，可以进一步了解网络时间协议 NTP [\[4\]](#ref-4)。
- **字段长度**　对于并发较低、需要长期运行的应用，可以减少序列号位数，把更多位分给时间戳。
- **高可用性**　发号服务是关键依赖，需要保持高可用。

## 参考资料 {#references}

**[1]** [Universally unique identifier](https://en.wikipedia.org/wiki/Universally_unique_identifier)
{#ref-1 .case-source}

**[2]** [Ticket Servers: Distributed Unique Primary Keys on the Cheap](https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/)
{#ref-2 .case-source}

**[3]** [Announcing Snowflake](https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html)
{#ref-3 .case-source}

**[4]** [Network time protocol](https://en.wikipedia.org/wiki/Network_Time_Protocol)
{#ref-4 .case-source}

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
