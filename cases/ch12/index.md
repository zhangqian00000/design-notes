# 第 12 章 · 设计聊天系统
# 第 12 章 · 设计聊天系统
[ByteByteGo · Design A Chat System](https://bytebytego.com/courses/system-design-interview/design-a-chat-system)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，我们探讨聊天系统的设计。几乎每个人都用聊天应用。<a href="/design-notes/cases/ch12/#fig-12-1">图 12-1</a> 展示了市场上一些最受欢迎的应用。</p>
<figure id="fig-12-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-1">
  <img src="/design-notes/cases/ch12/fig-12-1.svg" alt="常见聊天产品与不同使用场景" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-1</span> <span class="td-fig-caption">常见聊天产品与不同使用场景</span></figcaption>
</figure><p>聊天应用为不同的人执行不同功能。明确具体要求极为重要。例如，当面试官考虑的是一对一聊天时，你不希望设计一个只专注于群聊的系统。了解功能需求非常重要。</p>
<h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>就要设计哪种聊天应用类型达成一致至关重要。在市场上，有像 Facebook Messenger、微信和 WhatsApp 这样的一对一聊天应用，还有像 Slack 这样专注于群聊的办公室聊天应用，或者像 Discord 这样的游戏聊天应用，专注于大型群组互动和低语音聊天延迟。</p>
<p>第一组澄清问题应明确面试官在要求你设计聊天系统时具体想表达什么。至少，先弄清楚你应该专注于一对一聊天还是群聊应用。你可能会问的一些问题如下：</p>
<blockquote>
<p>候选人 ：我们应该设计什么样的聊天应用？一对一还是团体？<br>
面试官 ：它应该支持一对一和群聊。</p>
</blockquote>
<blockquote>
<p>候选人：这是移动应用吗？或者网页应用？还是两者都有？<br>
面试官 ：两者都有。</p>
</blockquote>
<blockquote>
<p>候选人 ：这个应用的规模有多大？是初创应用还是大规模？<br>
面试官 ：它应支持每日活跃用户（DAU）达 5000 万。</p>
</blockquote>
<blockquote>
<p>候选人 ：群聊的成员人数限制是多少？<br>
面试官 ：最多 100 人</p>
</blockquote>
<blockquote>
<p>候选人：聊天应用需要哪些功能？它能支持依恋吗？<br>
面试官 ：一对一聊天、群聊、线上指标。系统只支持短信。</p>
</blockquote>
<blockquote>
<p>候选人 ：有消息大小限制吗？<br>
面试官 ：是的，文本长度应小于 100,000 个字符。</p>
</blockquote>
<blockquote>
<p>候选人：是否需要端到端加密？<br>
面试官 ：目前还不是必须的，但如果时间允许，我们会讨论这个问题。</p>
</blockquote>
<blockquote>
<p>候选人 ：我们应该保存聊天记录多久？<br>
面试官 ：永远。</p>
</blockquote>
<p>在本章中，我们重点介绍了如何设计一款类似 Facebook Messenger 的聊天应用，重点关注以下功能：</p>
<ul>
<li>
<p>一对一聊天，延迟极低</p>
</li>
<li>
<p>小型群聊（最多100人）</p>
</li>
<li>
<p>Online presence 在线存在</p>
</li>
<li>
<p>支持多设备。同一个账户可以同时登录多个账户。</p>
</li>
<li>
<p>Push notifications 推送通知</p>
</li>
</ul>
<p>在设计尺度上达成一致也很重要。我们将设计一个支持 5000 万 DAU 的系统。</p>
<p>第二步　提出总体设计并达成共识。</p>
<p>为了开发高质量的设计，我们应当对客户端和服务器之间的通信有基本了解。在聊天系统中，客户端可以是移动应用或网页应用。客户之间并不直接沟通。相反，每个客户端连接到一个支持上述所有功能的聊天服务。让我们专注于根本性的操作。聊天服务必须支持以下功能：</p>
<ul>
<li>
<p>接收来自其他客户端的消息。</p>
</li>
<li>
<p>为每条消息找到合适的收件人，并将消息转发给收件人。</p>
</li>
<li>
<p>如果收件人未在线，请将该收件人的消息保留在服务器上，直到她在线。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch12/#fig-12-2">图 12-2</a> 显示了客户端（发送方和接收方）与聊天服务之间的关系。</p>
<figure id="fig-12-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-2">
  <img src="/design-notes/cases/ch12/fig-12-2.svg" alt="聊天服务负责存储和转发，双方各自连接服务器" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-2</span> <span class="td-fig-caption">聊天服务负责存储和转发，双方各自连接服务器</span></figcaption>
</figure><p>当客户端打算启动聊天时，它会通过一个或多个网络协议连接聊天服务。对于聊天服务来说，网络协议的选择非常重要。让我们和面试官讨论这个问题。</p>
<p>对于大多数客户端/服务器应用程序，请求由客户端发起。这对聊天应用的发送方也同样适用。在<a href="/design-notes/cases/ch12/#fig-12-2">图 12-2</a> 中，当发送方通过聊天服务向接收方发送消息时，它使用的是经过时间考验的 HTTP 协议，这是最常见的网络协议。在这种情况下，客户端与聊天服务建立 HTTP 连接并发送消息，通知服务将消息发送给接收方。keep-alive 对此很有效，因为 keep-alive 头允许客户端与聊天服务保持持久连接。它还减少了 TCP 握手次数。HTTP 在发送方方面是一个不错的选择，许多流行的聊天应用如 Facebook <a href="/design-notes/cases/ch12/#ref-1">[1]</a> 最初也使用 HTTP 发送消息。</p>
<p>不过，接收端则要复杂一些。由于 HTTP 由客户端发起，从服务器发送消息并不容易。多年来，人们使用了多种技术来模拟服务器发起的连接：轮询、长轮询和 WebSocket。这些都是系统设计访谈中广泛使用的重要技巧，让我们逐一来探讨。</p>
<h3 id="part-4">Polling 轮询<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<p>如<a href="/design-notes/cases/ch12/#fig-12-3">图 12-3</a>所示，轮询是一种技术，客户端定期询问服务器是否有可用消息。根据投票频率，投票可能成本较高。回答一个大多数时候答案是否定的问题，可能会消耗宝贵的服务器资源。</p>
<figure id="fig-12-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-3">
  <img src="/design-notes/cases/ch12/fig-12-3.svg" alt="客户端定期查询，即使没有消息也会收到回复" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-3</span> <span class="td-fig-caption">客户端定期查询，即使没有消息也会收到回复</span></figcaption>
</figure><h3 id="part-5">Long polling 长轮询<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>由于轮询可能效率低下，下一步进程是长轮询（见<a href="/design-notes/cases/ch12/#fig-12-4">图 12-4</a>）。</p>
<figure id="fig-12-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-4">
  <img src="/design-notes/cases/ch12/fig-12-4.svg" alt="有消息就返回，没有消息则等到超时再发起下一轮" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-4</span> <span class="td-fig-caption">有消息就返回，没有消息则等到超时再发起下一轮</span></figcaption>
</figure><p>在长轮询中，客户端会保持连接开启，直到真的有新消息可用或达到超时阈值。一旦客户端收到新消息，就会立即向服务器发送另一个请求，重新启动该过程。长期轮询存在一些缺点：</p>
<ul>
<li>
<p>发送者和接收者可能无法连接到同一个聊天服务器。基于 HTTP 的服务器通常是无状态的。如果你使用轮询进行负载均衡，接收消息的服务器可能没有与接收消息的客户端之间的长轮询连接。</p>
</li>
<li>
<p>服务器没有好方法判断客户端是否已断开连接。</p>
</li>
<li>
<p>它效率低下。如果用户聊天不多，长时间轮询在超时后仍会定期建立连接。</p>
</li>
</ul>
<p>WebSocket 是从服务器向客户端发送异步更新的最常用解决方案。<a href="/design-notes/cases/ch12/#fig-12-5">图 12-5</a> 展示了其工作原理。</p>
<figure id="fig-12-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-5">
  <img src="/design-notes/cases/ch12/fig-12-5.svg" alt="通过 HTTP 握手升级连接，此后双方都可以发送消息" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-5</span> <span class="td-fig-caption">通过 HTTP 握手升级连接，此后双方都可以发送消息</span></figcaption>
</figure><p>WebSocket 连接由客户端发起。它是双向且持续存在的。它最初作为 HTTP 连接开始，可以通过某种明确定义的握手方式“升级”为 WebSocket 连接。通过这种持久连接，服务器可以向客户端发送更新。即使有防火墙，WebSocket 连接通常也能正常工作。这是因为它们使用的端口 80 或 443，这些端口也用于 HTTP/HTTPS 连接。</p>
<p>之前我们说过，在发送端使用 HTTP 是一种不错的协议，但由于 WebSocket 是双向的，没有强烈的技术理由不将其用于发送。<a href="/design-notes/cases/ch12/#fig-12-6">图 12-6</a> 展示了 WebSockets（ws）在发送端和接收端的使用方式。</p>
<figure id="fig-12-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-6">
  <img src="/design-notes/cases/ch12/fig-12-6.svg" alt="发送方和接收方分别与聊天服务建立 WebSocket 连接" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-6</span> <span class="td-fig-caption">发送方和接收方分别与聊天服务建立 WebSocket 连接</span></figcaption>
</figure><p>通过同时使用 WebSocket 进行发送和接收，它简化了设计，使客户端和服务器上的实现更加简单。由于 WebSocket 连接是持久性的，在服务器端高效管理连接至关重要。</p>
<p>High-level design 高层次设计</p>
<p>刚才我们提到，WebSocket 被选为客户端和服务器之间双向通信的主要协议，需要注意的是，其他所有协议并不一定非得是 WebSocket。事实上，聊天应用的大多数功能（注册、登录、用户资料等）都可以使用传统的 HTTP 请求/响应方式。让我们深入探讨一下系统的高层组成部分。</p>
<p>如<a href="/design-notes/cases/ch12/#fig-12-7">图 12-7</a>所示，聊天系统分为三大类：无状态服务、有状态服务和第三方集成。</p>
<figure id="fig-12-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-7">
  <img src="/design-notes/cases/ch12/fig-12-7.svg" alt="无状态服务、有状态的聊天服务和第三方推送" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-7</span> <span class="td-fig-caption">无状态服务、有状态的聊天服务和第三方推送</span></figcaption>
</figure><p>Stateless Services 无状态服务</p>
<p>无状态服务是传统的面向公众的请求/响应服务，用于管理登录、注册、用户资料等。这些都是许多网站和应用中常见的功能。</p>
<p>无状态服务位于负载均衡器后面，其任务是根据请求路径将请求路由到正确的服务。这些服务可以是单体或单独的微服务。我们无需自行建设大量此类无状态服务，因为市场上已有易于整合的服务。我们将在深入探讨中更深入讨论的一项服务是服务发现。它的主要任务是向客户端提供一份聊天服务器的 DNS 主机名列表，供客户端连接到这些服务器。</p>
<p>Stateful Service 状态服务</p>
<p>唯一的有状态服务是聊天服务。该服务具有状态性，因为每个客户端都保持与聊天服务器的持久网络连接。在此服务中，只要服务器仍然可用，客户端通常不会切换到另一台聊天服务器。服务发现与聊天服务紧密协调，以避免服务器过载。我们将深入探讨。</p>
<p>Third-party integration 第三方集成</p>
<p>对于聊天应用来说，推送通知是最重要的第三方集成。这是一种即使应用未运行时，也能通知用户新消息到达的方法。推送通知的正确集成至关重要。有关更多信息，请参阅“设计通知系统”章节。</p>
<p>Scalability 可扩展性</p>
<p>在小规模上，上述所有服务都可以装在一台服务器上。即使在我们设计的规模下，理论上也完全可以将所有用户连接塞进一个现代云服务器中。服务器能处理的并发连接数量很可能是限制因素。在我们的情景中，100 万用户同时使用，假设每个用户连接服务器需要 1 万内存（这是一个非常粗略的数字，很大程度上取决于语言选择），那么将所有连接容纳在一台机器上大约需要 10GB 内存。</p>
<p>如果我们提出一个所有内容都塞进一个服务器的方案，这可能会在面试官心中引发一个很大的警示信号。没有技术人员会在单台服务器上设计出如此规模的规模。单服务器设计是个致命因素，原因有很多。其中最大的是单点故障。</p>
<p>不过，从单一服务器设计开始完全没问题。只要确保面试官知道这是一个起点就行。将我们提到的一切结合起来，<a href="/design-notes/cases/ch12/#fig-12-8">图 12-8</a>显示了调整后的高层设计。</p>
<figure id="fig-12-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-8">
  <img src="/design-notes/cases/ch12/fig-12-8.svg" alt="由聊天、在线状态、API 和通知服务分担请求，键值存储保存历史" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-8</span> <span class="td-fig-caption">由聊天、在线状态、API 和通知服务分担请求，键值存储保存历史</span></figcaption>
</figure><p>在<a href="/design-notes/cases/ch12/#fig-12-8">图 12-8</a> 中，客户端与聊天服务器保持持久的 WebSocket 连接，用于实时消息传递。</p>
<ul>
<li>
<p>聊天服务器负责促进消息的发送和接收。</p>
</li>
<li>
<p>在线服务器管理在线/离线状态。</p>
</li>
<li>
<p>API 服务器负责所有事务，包括用户登录、注册、更改资料等。</p>
</li>
<li>
<p>通知服务器发送推送通知。</p>
</li>
<li>
<p>最后，键值存储用于存储聊天历史。当离线用户上线时，她会看到自己之前的所有聊天记录。</p>
</li>
</ul>
<p>Storage 存储</p>
<p>目前，我们的服务器已就绪，服务已投入运行，第三方集成也已完成。技术栈深处是数据层。数据层通常需要一些努力才能做到正确。我们必须做出的一个重要决定是决定使用哪种数据库类型：关系型数据库还是 NoSQL 数据库？为了做出明智的决定，我们将审查数据类型和读写模式。</p>
<p>典型聊天系统中存在两种类型的数据。第一种是通用数据，比如用户资料、设置、用户好友列表。这些数据存储在稳健且可靠的关系型数据库中。复制和分片是满足可用性和可扩展性需求的常用技术。</p>
<p>第二种是聊天系统独有的：聊天历史数据。理解读写模式非常重要。</p>
<ul>
<li>
<p>聊天系统的数据量极其庞大。一项先前的研究<a href="/design-notes/cases/ch12/#ref-2">[2]</a>显示，Facebook Messenger 和 Whatsapp 每天处理 600 亿条消息。</p>
</li>
<li>
<p>只有最近的聊天记录会被频繁访问。用户通常不会去查找旧聊天记录。</p>
</li>
<li>
<p>虽然大多数情况下会查看非常近期的聊天记录，但用户可能会使用需要随机访问数据的功能，比如搜索、查看你的提及、跳转到特定消息等。这些情况应由数据访问层支持。</p>
</li>
<li>
<p>一对一聊天应用的读写比例大约是1：1。</p>
</li>
</ul>
<p>选择能够支持所有使用场景的正确存储系统至关重要。我们推荐关键值存储，原因如下：</p>
<ul>
<li>
<p>键值存储便于实现横向缩放。</p>
</li>
<li>
<p>键值存储为访问数据提供了极低的延迟。</p>
</li>
<li>
<p>关系型数据库不擅长处理长尾数据<a href="/design-notes/cases/ch12/#ref-3">[3]</a>。当指数变得很大时，随机访问成本会很高。</p>
</li>
<li>
<p>键值存储已被其他经过验证且可靠的聊天应用采用。例如，Facebook Messenger 和 Discord 都使用键值存储。Facebook Messenger 使用 HBase <a href="/design-notes/cases/ch12/#ref-4">[4]</a>，Discord 使用 Cassandra <a href="/design-notes/cases/ch12/#ref-5">[5]</a>。</p>
</li>
</ul>
<p>Data models 数据模型</p>
<p>刚才我们谈到了使用键值存储作为存储层。最重要的数据是消息数据。让我们仔细看看。</p>
<h3 id="part-14">一对一聊天的消息表<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch12/#fig-12-9">图 12-9</a> 显示了 1 对 1 聊天的消息表。主键为 message_id，有助于确定消息顺序。我们不能指望 created_at 来决定消息顺序，因为两条消息可以同时生成。</p>
<figure id="fig-12-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-9">
  <img src="/design-notes/cases/ch12/fig-12-9.svg" alt="私聊消息以 message\_id 为主键" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-9</span> <span class="td-fig-caption">私聊消息以 message_id 为主键</span></figcaption>
</figure><p>群聊用消息表</p>
<p><a href="/design-notes/cases/ch12/#fig-12-10">图 12-10</a> 显示了群聊的消息表。复合主键为 （channel_id， message_id）。 这里的“通道”和“组”代表的是同一个意思。channel_id 是分区键，因为群聊中的所有查询都在一个频道中进行。</p>
<figure id="fig-12-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-10">
  <img src="/design-notes/cases/ch12/fig-12-10.svg" alt="群聊消息按 channel\_id 分区，用复合主键标识记录" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-10</span> <span class="td-fig-caption">群聊消息按 channel_id 分区，用复合主键标识记录</span></figcaption>
</figure><p>Message ID 消息 ID</p>
<p>如何生成 message_id 是一个值得深入探讨的有趣话题。Message_id 负责确保消息的顺序。为了确定消息的顺序，message_id 必须满足以下两个要求：</p>
<ul>
<li>
<p>ID 必须是唯一的。</p>
</li>
<li>
<p>ID 应按时间排序，这意味着新行的 ID 比旧行高。</p>
</li>
</ul>
<p>我们如何实现这两项保障？我首先想到的是 MySQL 中的“auto_increment”关键词。然而，NoSQL 数据库通常不提供此类功能。</p>
<p>第二种方法是使用像 Snowflake <a href="/design-notes/cases/ch12/#ref-6">[6]</a> 这样的全局 64 位序列号生成器。这在“在分布式系统中设计唯一 ID 生成器”章节中进行了讨论。</p>
<p>最后一种方法是使用本地序列号生成器。本地意味着 ID 只在某个组内是唯一的。本地 ID 之所以有效，是因为在一对一通道或群组通道内保持消息顺序就足够了。与全局 ID 实现相比，这种方法更容易实现。</p>
<h2 id="part-12">第三步　深入设计<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h2>
<p>在系统设计面试中，通常你会被要求深入探讨高层设计中的某些组成部分。对于聊天系统、服务发现、消息流以及线上/线下指标，值得深入探讨。</p>
<h3 id="part-13">Service discovery 服务发现<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>服务发现的主要作用是根据地理位置、服务器容量等条件，为客户端推荐最佳聊天服务器。Apache Zookeeper <a href="/design-notes/cases/ch12/#ref-7">[7]</a> 是一款流行的开源服务发现解决方案。它会注册所有可用的聊天服务器，并根据预定义的标准为客户端挑选最佳聊天服务器。</p>
<p><a href="/design-notes/cases/ch12/#fig-12-11">图 12-11</a> 展示了服务发现（Zookeeper）的工作原理。</p>
<figure id="fig-12-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-11">
  <img src="/design-notes/cases/ch12/fig-12-11.svg" alt="用户 A 登录，完成认证后连接聊天服务器 2" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-11</span> <span class="td-fig-caption">用户 A 登录，完成认证后连接聊天服务器 2</span></figcaption>
</figure><p>用户 A 尝试登录应用。</p>
<p>负载均衡器将登录请求发送到 API 服务器。</p>
<p>后端认证用户后，服务发现会为用户 A 找到最佳聊天服务器。在此示例中，选择服务器 2，服务器信息返回给用户 A。</p>
<p>用户 A 通过 WebSocket 连接到聊天服务器 2。</p>
<p>Message flows 消息流</p>
<p>理解聊天系统的端到端流程很有趣。在本节中，我们将探讨一对一聊天流程、跨多设备的信息同步以及群聊流程。</p>
<p>一对一聊天流程</p>
<p><a href="/design-notes/cases/ch12/#fig-12-12">图 12-12</a> 解释了当用户 A 向用户 B 发送消息时会发生什么。</p>
<figure id="fig-12-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-12">
  <img src="/design-notes/cases/ch12/fig-12-12.svg" alt="A 的消息写入同步队列，B 在线或离线时走不同的投递路径" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-12</span> <span class="td-fig-caption">A 的消息写入同步队列，B 在线或离线时走不同的投递路径</span></figcaption>
</figure><p>用户 A 向聊天服务器发送聊天消息 1.</p>
<p>聊天服务器 1 从 ID 生成器获取消息 ID。</p>
<p>聊天服务器 1 将消息发送到消息同步队列。</p>
<p>消息存储在键值存储中。</p>
<p>如果用户 B 在线，消息会转发到连接用户 B 的聊天服务器 2。</p>
<p>如果用户 B 处于离线状态，则会从推送通知（PN）服务器发送推送通知。</p>
<p>聊天服务器 2 将消息转发给用户 B。用户 B 与聊天服务器 2 之间存在持久的 WebSocket 连接。</p>
<p>跨多设备进行消息同步</p>
<p>许多用户拥有多台设备。我们将解释如何在多台设备上同步消息。<a href="/design-notes/cases/ch12/#fig-12-13">图 12-13</a> 展示了消息同步的一个示例。</p>
<figure id="fig-12-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-13">
  <img src="/design-notes/cases/ch12/fig-12-13.svg" alt="同一账号在手机和笔记本上分别维护同步进度" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-13</span> <span class="td-fig-caption">同一账号在手机和笔记本上分别维护同步进度</span></figcaption>
</figure><p>在<a href="/design-notes/cases/ch12/#fig-12-13">图 12-13</a> 中，用户 A 有两个设备：一部手机和一台笔记本电脑。当用户 A 用手机登录聊天应用时，它会与聊天服务器 1 建立 WebSocket 连接。同样，笔记本和聊天服务器 1 之间也有连接。</p>
<p>每个设备都维护一个名为 cur_max_message_id 的变量，用于跟踪设备上最新的消息 ID。满足以下两个条件的消息被视为新闻消息：</p>
<ul>
<li>
<p>收件人 ID 等于当前登录的用户 ID。</p>
</li>
<li>
<p>键值存储中的消息 ID 大于 cur_max_message_id。</p>
</li>
</ul>
<p>由于每个设备都有不同的 cur_max_message_id，消息同步非常简单，因为每个设备都能从 KV 存储库获取新的消息。</p>
<h3 id="part-16">小型群聊流程<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<p>与一对一聊天相比，群聊的逻辑更为复杂。<a href="/design-notes/cases/ch12/#fig-12-14">图 12-14</a>和<a href="/design-notes/cases/ch12/#fig-12-15">图 12-15</a>解释了流动过程。</p>
<figure id="fig-12-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-14">
  <img src="/design-notes/cases/ch12/fig-12-14.svg" alt="群成员 A 发出一条消息，分别进入 B 和 C 的收件箱" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-14</span> <span class="td-fig-caption">群成员 A 发出一条消息，分别进入 B 和 C 的收件箱</span></figcaption>
</figure><p><a href="/design-notes/cases/ch12/#fig-12-14">图 12-14</a> 解释了当用户 A 在群聊中发送消息时会发生什么。假设组中有 3 名成员（用户 A、用户 B 和用户 C）。首先，用户 A 的消息会被复制到每个组成员的消息同步队列：一个给用户 B，另一个给用户 C。你可以把消息同步队列想象成收件人的收件箱。这种设计选择适合小型群聊，因为：</p>
<ul>
<li>
<p>它简化了消息同步流程，因为每个客户端只需检查自己的收件箱即可接收新消息。</p>
</li>
<li>
<p>当组数较少时，在每个收件人的收件箱中存储一份副本并不会太昂贵。</p>
</li>
</ul>
<p>微信采用类似的方法，它将一个群组限制在500人以内<a href="/design-notes/cases/ch12/#ref-8">[8]</a>。然而，对于用户众多的群组，为每个成员存储一份消息副本是不可接受的。</p>
<p>在收件人端，收件人可以接收来自多个用户的消息。每个收件人都有一个收件箱（消息同步队列），其中包含来自不同发件人的消息。<a href="/design-notes/cases/ch12/#fig-12-15">图 12-15</a>展示了该设计。</p>
<figure id="fig-12-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-15">
  <img src="/design-notes/cases/ch12/fig-12-15.svg" alt="A、B 发给 C 的消息汇入 C 的同步队列" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-15</span> <span class="td-fig-caption">A、B 发给 C 的消息汇入 C 的同步队列</span></figcaption>
</figure><p>Online presence 在线存在</p>
<p>在线存在状态指示器是许多聊天应用的重要功能。通常，你可以看到用户头像或用户名旁边有一个绿色点。本节将解释幕后发生的事情。</p>
<p>在高层设计中，在线服务器负责管理在线状态并通过 WebSocket 与客户端通信。有几种流程会触发在线状态变更。让我们逐一审视。</p>
<p>User login 用户登录</p>
<p>用户登录流程在“服务发现”部分中有说明。在客户端与实时服务之间建立 WebSocket 连接后，用户 A 的在线状态和 last_active_at 时间戳会被保存在 KV 存储中。在线状态指示显示用户登录后处于在线状态。</p>
<figure id="fig-12-16" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-16">
  <img src="/design-notes/cases/ch12/fig-12-16.svg" alt="建立连接后记录在线状态和最后活跃时间" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-16</span> <span class="td-fig-caption">建立连接后记录在线状态和最后活跃时间</span></figcaption>
</figure><p>User logout 用户注销</p>
<p>当用户注销时，会按照用户注销流程进行，如<a href="/design-notes/cases/ch12/#fig-12-17">图 12-17</a> 所示。KV 商店中的联机状态会被更改为离线。在线状态指示显示用户处于离线状态。</p>
<figure id="fig-12-17" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-17">
  <img src="/design-notes/cases/ch12/fig-12-17.svg" alt="主动退出后把状态改为离线" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-17</span> <span class="td-fig-caption">主动退出后把状态改为离线</span></figcaption>
</figure><p>User disconnection 用户断开连接</p>
<p>我们都希望自己的网络连接能稳定可靠。然而，情况并非总是如此;因此，我们必须在设计中正视这一问题。当用户断开互联网连接时，客户端与服务器之间的持久连接会丢失。处理用户断线的一个简单方法是将用户令牌为离线，并在连接重新建立时将状态更改为在线。然而，这种方法存在一个重大缺陷。用户在短时间内频繁断网又重新连接是很常见的。例如，用户通过隧道时网络连接可以开启或关闭。每次断开/重连更新在线状态会让在线指示器变动过频繁，导致用户体验变差。</p>
<p>我们引入了心跳机制来解决这个问题。在线客户端会定期向在线状态服务器发送心跳事件。如果在线服务器在客户端发出的某一特定时间内（比如 x 秒）收到心跳事件，则该用户被视为在线。否则，它就是离线状态。</p>
<p>在<a href="/design-notes/cases/ch12/#fig-12-18">图 12-18</a> 中，客户端每 5 秒向服务器发送一次心跳事件。发送 3 次心跳事件后，客户端会被断开连接，并且在 x = 30 秒内不会重新连接（这个数字是为演示逻辑而任意选择的）。在线状态被更改为离线。</p>
<figure id="fig-12-18" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-18">
  <img src="/design-notes/cases/ch12/fig-12-18.svg" alt="心跳间隔为 5 秒，最后一次心跳之后等待 30 秒" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-18</span> <span class="td-fig-caption">心跳间隔为 5 秒，最后一次心跳之后等待 30 秒</span></figcaption>
</figure><p>在线状态</p>
<p>用户 A 的朋友怎么知道状态变化？<a href="/design-notes/cases/ch12/#fig-12-19">图 12-19</a> 解释了其工作原理。在线状态服务器采用发布-订阅模式，每对好友维护一个频道。当用户 A 的在线状态发生变化时，它会将事件发布到三个频道：频道 A-B、A-C 和 A-D。这三个频道分别由用户 B、C 和 D 订阅。因此，朋友们可以轻松获得在线状态更新。客户端与服务器之间的通信通过实时 WebSocket 进行。</p>
<figure id="fig-12-19" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="12-19">
  <img src="/design-notes/cases/ch12/fig-12-19.svg" alt="好友订阅各自的状态频道" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 12-19</span> <span class="td-fig-caption">好友订阅各自的状态频道</span></figcaption>
</figure><p>上述设计对于小用户群来说是有效的。例如，微信采用类似方法，其用户群被限制在500人。对于较大的团体来说，告知所有成员在线状态既昂贵又耗时。假设一个小组有 100,000 名成员。每次状态变化都会产生10万次事件。为解决性能瓶颈，一种可能的解决方案是仅在用户进入群组或手动刷新好友列表时获取在线状态。</p>
<p>第四步　收尾</p>
<p>在本章中，我们介绍了一种既支持一对一聊天又支持小型群聊的聊天系统架构。WebSocket 用于客户端与服务器之间的实时通信。聊天系统包含以下组件：用于实时消息发送的聊天服务器、用于管理在线状态的在线状态服务器、用于发送推送通知的推送通知服务器、用于聊天历史持久化的键值存储以及用于其他功能的 API 服务器。</p>
<p>如果你在面试结束时有空，以下是额外的谈话要点：</p>
<ul>
<li>
<p>扩展聊天应用以支持照片和视频等媒体文件。媒体文件在大小上明显大于文本。压缩、云存储和缩略图都是值得讨论的有趣话题。</p>
</li>
<li>
<p>端到端加密。WhatsApp 支持消息的端到端加密。只有发送者和接收方可以读取邮件。感兴趣的读者应参考参考资料中的文章<a href="/design-notes/cases/ch12/#ref-9">[9]</a>。</p>
</li>
<li>
<p>在客户端缓存消息有效减少客户端与服务器之间的数据传输。</p>
</li>
<li>
<p>提升加载时间。Slack 构建了一个地理分布式网络，用于缓存用户的数据、通道等，以提升加载速度<a href="/design-notes/cases/ch12/#ref-10">[10]</a>。</p>
</li>
<li>
<p>Error handling. 处理错误。</p>
</li>
<li>
<p>聊天服务器错误。可能有数十万，甚至更持久的聊天服务器连接。如果聊天服务器离线，服务发现（Zookeeper）将为客户端提供一个新的聊天服务器以建立新连接。</p>
</li>
<li>
<p>消息重发机制。重试和排队是重发消息的常用技术。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-20">参考材料<a class="td-heading-self-link" href="#part-20" aria-label="链接到此标题"></a>
</h2>
<p>在 Facebook 上的页面：</p>
<p>和 WhatsApp 每天处理 600 亿条消息：</p>
<p>长尾：https://en.wikipedia.org/wiki/Long_tail</p>
<p>消息的基础技术：</p>
<p>如何存储数十亿条消息：</p>
<p>宣布雪花：https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html</p>
<p>从无到有：微信背景系统的演变（中文文章）：</p>
<p>端到端加密：https://faq.whatsapp.com/en/android/28030015/</p>
<p>一个应用级边缘缓存，用于让 Slack 扩展：</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>连接协议 · 5 组</summary>
  <div><ul>
<li><strong>轮询</strong>　周期性询问服务器是否有消息。</li>
<li><strong>长轮询</strong>　服务器等消息到达或超时才响应。</li>
<li><strong>WebSocket</strong>　支持持续双向通信的协议。</li>
<li><strong>握手</strong>　双方在开始通信时确认连接参数的过程。</li>
<li><strong>长连接</strong>　多次通信复用同一条连接。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>服务与数据 · 6 组</summary>
  <div><ul>
<li><strong>有状态服务</strong>　需要记住具体连接或会话的服务。</li>
<li><strong>服务发现</strong>　帮助客户端找到可用服务实例的机制。</li>
<li><strong>分区键</strong>　决定一条记录存放到哪个分区的字段。</li>
<li><strong>复合主键</strong>　由多个字段共同标识一条记录。</li>
<li><strong>长尾</strong>　大量各自很少被访问的历史记录。</li>
<li><strong>游标</strong>　记录某个设备已经同步到的位置。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>即时消息 · 5 组</summary>
  <div><ul>
<li><strong>同步队列</strong>　暂存需要传给接收者的消息。</li>
<li><strong>心跳</strong>　周期发送的存活信号。</li>
<li><strong>在线状态</strong>　表示用户当前是否可达的信息。</li>
<li><strong>发布订阅</strong>　发布者向频道写入事件，订阅者接收更新。</li>
<li><strong>推送</strong>　应用未运行时也能触达设备的提醒。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

聊天应用同时需要低延迟的双向通信和长期可靠的历史记录。WebSocket 维持实时连接，服务发现帮助客户端找到合适的聊天服务器。消息 ID 决定顺序，也让不同设备能独立追赶进度。小群可以为成员分别维护收件箱，在线状态则通过心跳和发布订阅传播。

## 三、按原文顺序梳理的 51 个知识点 {#study-points}

### 要设计哪一种聊天应用 {#study-part-1}

[回看译文](#part-1) · [图 12-1](#fig-12-1)
{.study-source}

1. *核心* **产品差异**　私聊、小群、大型社区和实时语音对系统的要求不同。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **容量目标**　五千万日活跃用户。
3. *核心* **消息边界**　只收发少于十万个字符的文本。
4. *核心* **历史记录**　消息永久保存。
5. *支撑* **会话规模**　群聊最多 100 人。
6. *支撑* **多设备**　一个账号可同时保持多个会话。

### 第二步　提出总体设计并达成共识 {#study-part-3}

[回看译文](#part-3) · [图 12-2](#fig-12-2)
{.study-source}

7. *核心* **中转职责**　接收、定位接收者、转发和保留离线消息。
8. *支撑* **连接复用**　减少反复建立 TCP 连接的成本。

### 轮询 {#study-part-4}

[回看译文](#part-4) · [图 12-3](#fig-12-3)
{.study-source}

9. *核心* **空查询**　无新消息时仍反复请求会浪费资源。

### 长轮询 {#study-part-5}

[回看译文](#part-5) · [图 12-4](#fig-12-4)
{.study-source}

10. *核心* **等待条件**　新消息或超时结束本次等待。
11. *支撑* **路由问题**　接收消息的机器未必持有目标用户连接。
12. *支撑* **空闲开销**　没有新消息也要定期续发请求。

### WebSocket {#study-part-6}

[回看译文](#part-6) · [图 12-5](#fig-12-5) · [图 12-6](#fig-12-6)
{.study-source}

13. *核心* **双向通信**　升级后的同一连接允许两端主动发送数据。
14. *支撑* **发起方**　由客户端发起握手。
15. *支撑* **连接管理**　长期占用的连接需要由服务端维护。

### 系统由哪些服务组成 {#study-part-7}

[回看译文](#part-7) · [图 12-7](#fig-12-7)
{.study-source}

16. *核心* **状态来源**　活跃连接固定在具体聊天服务器上。
17. *核心* **常规**　API 登录与资料管理可以使用无状态服务。
18. *支撑* **第三方推送**　应用没有运行时也能提醒用户。

### 一台服务器能放下吗 {#study-part-8}

[回看译文](#part-8) · [图 12-8](#fig-12-8)
{.study-source}

19. *背景* **内存示例**　一百万个连接每个 10 KB，合计约 10 GB。
20. *核心* **单机风险**　仅凭内存够用无法消除单点故障。
21. *支撑* **职责拆分**　在线状态、实时聊天、通用 API 和通知分别处理。

### 按访问模式选择存储 {#study-part-9}

[回看译文](#part-9)
{.study-source}

22. *核心* **通用数据**　资料与设置可交给关系型数据库。
23. *核心* **历史数据**　大量消息以近期读取为主，同时存在旧消息随机访问。
24. *支撑* **长尾查询**　搜索、提及和跳转要求支持按需定位。
25. *支撑* **读写比**　私聊读写量大致相当。
26. *背景* **实践案例**　原文列举 HBase 与 Cassandra。

### 私聊与群聊的消息表 {#study-part-10}

[回看译文](#part-10) · [图 12-9](#fig-12-9) · [图 12-10](#fig-12-10)
{.study-source}

27. *核心* **主键选择**　私聊使用消息 ID，群聊组合频道和消息 ID。
28. *支撑* **分区依据**　群查询范围限定在一个频道内。

### 怎样生成消息 ID {#study-part-11}

[回看译文](#part-11)
{.study-source}

29. *核心* **排序条件**　同一会话里用可排序的唯一标识决定先后。
30. *支撑* **全局方案**　使用 Snowflake 生成 64 位 ID。
31. *支撑* **局部方案**　仅在会话内维护序列。

### 服务发现 {#study-part-13}

[回看译文](#part-13) · [图 12-11](#fig-12-11)
{.study-source}

32. *核心* **选择标准**　地理位置和可用容量影响连接分配。
33. *支撑* **建立顺序**　登录认证后取得服务器地址，再建立长连接。

### 一对一聊天 {#study-part-14}

[回看译文](#part-14) · [图 12-12](#fig-12-12)
{.study-source}

34. *核心* **在线路径**　路由到接收者已连接的服务器。
35. *核心* **离线路径**　保存消息并发出推送提醒。
36. *支撑* **入队之前**　分配用于排序和同步的 ID。

### 跨设备同步 {#study-part-15}

[回看译文](#part-15) · [图 12-13](#fig-12-13)
{.study-source}

37. *核心* **设备游标**　各设备独立记录已收到的最大消息 ID。
38. *核心* **增量条件**　先匹配接收者，再比较消息编号。
39. *背景* **进度差异**　手机和电脑可从不同位置开始同步。

### 小型群聊 {#study-part-16}

[回看译文](#part-16) · [图 12-14](#fig-12-14) · [图 12-15](#fig-12-15)
{.study-source}

40. *核心* **按收件人复制**　小群用更多写入简化客户端同步。
41. *支撑* **规模限制**　群人数增长会放大消息副本数量。
42. *支撑* **接收者视角**　一个收件箱可聚合多个发送者的消息。

### 登录与退出 {#study-part-17}

[回看译文](#part-17) · [图 12-16](#fig-12-16) · [图 12-17](#fig-12-17)
{.study-source}

43. *支撑* **登录**　建立连接后写入在线状态与活跃时间。
44. *支撑* **退出**　主动退出会触发明确的离线更新。

### 断线与心跳 {#study-part-18}

[回看译文](#part-18) · [图 12-18](#fig-12-18)
{.study-source}

45. *核心* **心跳窗口**　为短时网络抖动留出恢复时间。
46. *背景* **时间参数**　发送间隔 5 秒，超时阈值 30 秒。

### 把状态变化告诉好友 {#study-part-19}

[回看译文](#part-19) · [图 12-19](#fig-12-19)
{.study-source}

47. *核心* **状态分发**　按好友关系发布在线变化。
48. *核心* **大群优化**　在进入或刷新时按需查询。

### 第四步　总结 {#study-part-20}

[回看译文](#part-20)
{.study-source}

49. *支撑* **媒体扩展**　大文件需考虑压缩与缩略图。
50. *支撑* **缓存**　减少重复传输并改善加载速度。
51. *支撑* **故障恢复**　重新选择服务器、建立连接并重试消息。

## 四、逻辑关系 {#relations}

- 空轮询过多 `--因果-->` 长轮询等待 `--递进-->` 双向长连接
- 连接绑定具体服务器 `--因果-->` 需要发现与路由
- 消息 ID `--并列-->` 本机进度 `--递进-->` 增量同步
- 短暂断线 `--因果-->` 等待心跳超时 `--递进-->` 更新在线状态
- 小群逐人分发 `--对比-->` 大群按需查询状态

## 五、易混淆点 {#mixups}

1. **五千万日活就是五千万并发连接吗？** 日活统计一天，连接数关注某个时刻，原文另用一百万并发举例。
2. **为什么不能只按创建时间排序？** 同一时刻可能产生多条消息。
3. **手机收到了，电脑是否也一定收到了？** 设备连接和同步进度独立，电脑还可能需要补取。
4. **5 秒没有心跳就离线吗？** 5 秒是发送周期，本例到 30 秒才判离线。
5. **推送通知可以取代历史存储吗？** 推送提醒用户，消息正文仍需可持久读取。
6. **本章群聊上限是 100 还是 500？** 题设为 100，500 是原文举出的微信案例。

## 六、一句话总结 {#takeaway}

用长连接收发消息，用消息 ID 补齐历史，用心跳维护在线状态。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
