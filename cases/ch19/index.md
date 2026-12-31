# 第 19 章 · 设计分布式消息队列
# 第 19 章 · 设计分布式消息队列
[ByteByteGo · Distributed Message Queue](https://bytebytego.com/courses/system-design-interview/distributed-message-queue)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">为什么要使用消息队列？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>在本章中，我们将探讨系统设计访谈中一个常见的问题：设计分布式消息队列。在现代建筑中，系统被拆分为小而独立的构件，并由它们之间的明确界面连接。消息队列为这些构建模块提供通信和协调。消息队列带来了哪些好处？</p>
<ul>
<li>
<p><strong>解耦。</strong> 消息队列使组件可以彼此独立地更新。</p>
</li>
<li>
<p><strong>独立扩展。</strong> 生产者和消费者可以分别按负载扩容。例如，高峰期增加消费者就能处理更多消息。</p>
</li>
<li>
<p><strong>提高可用性。</strong> 系统某一部分离线时，其他组件仍能与队列交互。</p>
</li>
<li>
<p><strong>改善性能。</strong> 生产者把消息放进队列后，无须等待消费者的处理结果。消费者在有消息可用时再处理，双方可以异步工作。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch19/#fig-19-1">图 19-1</a> 展示了市场上一些最受欢迎的分布式消息队列。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-1" data-td-book-kind="fig" data-td-book-num="19-1"><img src="./fig-19-1.webp" alt="常见的消息队列与事件流平台" width="891" height="250" style="width:min(100%,891px);aspect-ratio:891/250" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-1</span> <span class="td-fig-caption">常见的消息队列与事件流平台</span></figcaption></figure>
<h3 id="part-2">消息队列和事件流平台有什么区别？<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h3>
<p>严格来说，Apache Kafka 和 Pulsar 并不是消息队列，因为它们是事件流平台。然而，功能趋于融合，开始模糊消息队列（RocketMQ、ActiveMQ、RabbitMQ、ZeroMQ 等）与事件流平台（Kafka、Pulsar）之间的界限。例如，RabbitMQ 作为典型的消息队列，增加了可选的流式传输功能，以支持重复消费和长时间的消息保留，其实现则使用仅追加日志，类似于事件流式平台。Apache Pulsar 主要是 Kafka 的竞争对手，但它也足够灵活且性能优异，可以作为典型的分布式消息队列使用。</p>
<p>本章设计的分布式消息队列还要支持长期保留消息、重复消费等常见于事件流平台的能力。它们会增加实现难度。接下来也会说明，如果面试只要求设计传统队列，哪些地方可以简化。</p>
<h2 id="part-3">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h2>
<p>简而言之，消息队列的基本功能非常简单：生产者向队列发送消息，消费者从队列中接收消息。除了这些基本功能之外，还有其他考虑因素，包括性能、消息传递语义、数据保留等。以下一组问题将有助于澄清要求并缩小适用范围。</p>
<h4 id="消息内容顺序和保留期限">消息内容、顺序和保留期限<a class="td-heading-self-link" href="#%e6%b6%88%e6%81%af%e5%86%85%e5%ae%b9%e9%a1%ba%e5%ba%8f%e5%92%8c%e4%bf%9d%e7%95%99%e6%9c%9f%e9%99%90" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　消息用什么格式，平均有多大？只有文本，还是也允许多媒体？</p>
<p><strong>面试官</strong>　只考虑文本消息，大小通常在 KB 量级。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　消息可以被多次读取吗？</p>
<p><strong>面试官</strong>　可以，不同的消费者可以反复读取。这是额外要求。按这里讨论的传统队列模型，消息成功交付并确认后就会移除，之后无法重读。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　消费顺序需要和消息产生的顺序一致吗？</p>
<p><strong>面试官</strong>　需要。这也是额外要求，传统分布式队列通常不能保证投递顺序。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　数据需要持久化吗？要保留多久？</p>
<p><strong>面试官</strong>　需要，假设保留两周。和成功交付后就移除消息的传统队列相比，这又多了一项要求。</p>
</blockquote>
<h4 id="客户端规模和投递保证">客户端规模和投递保证<a class="td-heading-self-link" href="#%e5%ae%a2%e6%88%b7%e7%ab%af%e8%a7%84%e6%a8%a1%e5%92%8c%e6%8a%95%e9%80%92%e4%bf%9d%e8%af%81" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　需要支持多少生产者和消费者？</p>
<p><strong>面试官</strong>　越多越好。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　需要支持哪些交付语义？例如至多一次、至少一次和恰好一次。</p>
<p><strong>面试官</strong>　必须支持“至少一次”。理想情况下，三种都可以由用户配置。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　吞吐量和端到端延迟的目标是什么？</p>
<p><strong>面试官</strong>　日志聚合需要高吞吐量，传统消息队列场景又希望尽快收到消息。设计应允许为不同场景做取舍。</p>
</blockquote>
<p>根据上面的对话，先把功能需求列出来。</p>
<ul>
<li>
<p>生产者向队列发送消息。</p>
</li>
<li>
<p>消费者从消息队列中接收消息。</p>
</li>
<li>
<p>消息既可以重复消费，也可以只消费一次。</p>
</li>
<li>
<p>历史数据可以被截断。</p>
</li>
<li>
<p>消息大小在千字节范围内。</p>
</li>
<li>
<p>能够按照消息添加到队列的顺序向消费者递送。</p>
</li>
<li>
<p>数据传输语义（至少一次、至多一次或恰好一次）可以由用户配置。</p>
</li>
</ul>
<h3 id="part-4">非功能性需求<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<ul>
<li>
<p>高吞吐量或低延迟，可根据使用场景进行配置。</p>
</li>
<li>
<p>可扩展。系统应当以分布式方式呈现。它应该能够应对消息量突然激增的情况。</p>
</li>
<li>
<p>持久性。数据应保存在磁盘上，并在多个节点间复制。</p>
</li>
</ul>
<h3 id="part-5">如果只设计传统队列，可以简化什么？<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>以 RabbitMQ 为例，传统队列对历史数据的保留要求通常低于事件流平台。按本章讨论的传统模型，消息在被消费前暂存在内存中，超出内存容量的部分可以落盘 <a href="/design-notes/cases/ch19/#ref-1">[1]</a>。需要的磁盘空间可能比事件流平台少几个数量级。消费顺序也可能和生产顺序不同。去掉长期保留和严格顺序等约束，可以大幅简化后面的设计。</p>
<h2 id="part-6">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h2>
<p>首先，我们来讨论消息队列的基本功能。</p>
<p><a href="/design-notes/cases/ch19/#fig-19-2">图 19-2</a> 展示了消息队列的关键组成部分以及这些组成部分之间的简化交互。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-2" data-td-book-kind="fig" data-td-book-num="19-2"><img src="./fig-19-2.webp" alt="生产者、消息队列和消费者的关系" width="1191" height="148" style="width:min(100%,1191px);aspect-ratio:1191/148" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-2</span> <span class="td-fig-caption">生产者、消息队列和消费者的关系</span></figcaption></figure>
<ul>
<li>
<p>生产者负责把消息发送到队列。</p>
</li>
<li>
<p>消费者订阅队列并处理已订阅的消息。</p>
</li>
<li>
<p>消息队列是一种中间服务，将生产者与消费者分离，使每个生产者能够独立运作和扩展。</p>
</li>
</ul>
<p>在客户端/服务器模型中，生产者和消费者都是客户端，而消息队列则是服务器。客户端和服务器通过网络进行通信。</p>
<h3 id="part-7">消息投递的两种模型<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>最受欢迎的消息模式是点对点和发布订阅。</p>
<h4 id="点对点">点对点<a class="td-heading-self-link" href="#%e7%82%b9%e5%af%b9%e7%82%b9" aria-label="链接到此标题"></a>
</h4>
<p>传统队列常见的模式是点对点。多个消费者可以同时等待消息，一条消息交给其中一个消费者处理。<a href="/design-notes/cases/ch19/#fig-19-3">图 19-3</a> 中，只有消费者 1 取得了消息 A。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-3" data-td-book-kind="fig" data-td-book-num="19-3"><img src="./fig-19-3.webp" alt="点对点模式中，两个消费者竞争同一条消息" width="1191" height="398" style="width:min(100%,1191px);aspect-ratio:1191/398" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-3</span> <span class="td-fig-caption">点对点模式中，两个消费者竞争同一条消息</span></figcaption></figure>
<p>一旦消费者确认消息已被消费，该消息就会从队列中移除。点对点模型中没有数据保留。相比之下，我们的设计包含了一个持久层，可以将消息保存两周，从而允许消息被重复消费。</p>
<p>虽然我们的设计可以模拟点对点模型，但它的功能更自然地映射到发布-订阅模型。</p>
<h4 id="发布订阅">发布订阅<a class="td-heading-self-link" href="#%e5%8f%91%e5%b8%83%e8%ae%a2%e9%98%85" aria-label="链接到此标题"></a>
</h4>
<p>首先，让我们介绍一个新概念——这个主题。主题是用于组织消息的类别。每个主题都有一个在整个消息队列服务中唯一的名称。消息发送到特定主题并读取。</p>
<p>在发布-订阅模式下，一条消息被发送到某个主题，并被订阅该主题的消费者接收。如<a href="/design-notes/cases/ch19/#fig-19-4">图 19-4</a> 所示，消息 A 同时被消费者 1 和消费者 2 消耗。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-4" data-td-book-kind="fig" data-td-book-num="19-4"><img src="./fig-19-4.webp" alt="发布订阅模式中，两个订阅者分别收到消息 A" width="1222" height="392" style="width:min(100%,1222px);aspect-ratio:1222/392" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-4</span> <span class="td-fig-caption">发布订阅模式中，两个订阅者分别收到消息 A</span></figcaption></figure>
<p>我们的分布式消息队列支持这两种模型。发布-订阅模型由主题实现，点对点模型则可以通过消费者组概念进行模拟，该概念将在消费者组部分介绍。</p>
<h3 id="part-8">主题、分区和 Broker<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>如前所述，消息会被主题持久化。如果某个主题中的数据量过大，单个服务器无法处理怎么办？</p>
<p>解决这一问题的一种方法是分区（分片）。如<a href="/design-notes/cases/ch19/#fig-19-5">图 19-5</a> 所示，我们将一个主题划分为多个分区，并在各个分区之间均匀传递消息。把分区想象成某个主题消息中的一小部分。分区均匀分布在消息队列集群中的各服务器上。这些承载分区的服务器称为 Broker。分区在 Broker 之间的分布是支持高可扩展性的关键要素。我们可以通过扩大分区数量来扩展主题容量。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-5" data-td-book-kind="fig" data-td-book-num="19-5"><img src="./fig-19-5.webp" alt="一个主题拆成多个分区，分散读写压力" width="934" height="157" style="width:min(100%,934px);aspect-ratio:934/157" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-5</span> <span class="td-fig-caption">一个主题拆成多个分区，分散读写压力</span></figcaption></figure>
<p>每个主题分区以队列的形式运作，采用先入先出（FIFO）机制。这意味着我们可以保持分区内消息的顺序。消息在分区中的位置称为偏移量。</p>
<p>当消息由生产者发送时，它实际上会被发送到该主题的某个分区。每条消息都有一个可选的消息键（例如用户 ID），并且所有针对同一消息键的消息都会发送到同一个分区。如果缺少消息键，消息会随机发送到某个分区。</p>
<p>当消费者订阅某个主题时，它会从一个或多个这些分区中提取数据。当有多个消费者订阅一个主题时，每个消费者负责该主题分区的子集。消费者为某个主题组成了一个消费者组。</p>
<p>包含 Broker 和分区的消息队列集群如<a href="/design-notes/cases/ch19/#fig-19-6">图 19-6</a> 所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-6" data-td-book-kind="fig" data-td-book-num="19-6"><img src="./fig-19-6.webp" alt="多个 Broker 组成消息队列集群" width="1195" height="228" style="width:min(100%,1195px);aspect-ratio:1195/228" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-6</span> <span class="td-fig-caption">多个 Broker 组成消息队列集群</span></figcaption></figure>
<h3 id="part-9">消费者组如何兼顾并行与顺序？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>如前所述，我们需要支持点对点和发布订阅两种模式。 消费者组是一组消费者，他们共同协作以接收来自主题的信息。</p>
<p>可以把消费者组织成多个组。每组都能订阅多个主题，并且独立维护消费偏移量。例如，计费和会计分别组成一组，就能各自按照自己的进度读取同一批消息。</p>
<p>同一组中的成员可以并行读取不同分区。<a href="/design-notes/cases/ch19/#fig-19-7">图 19-7</a> 给出了两组消费者的订阅示例。</p>
<ul>
<li>
<p>消费者组 1 关注主题 A。</p>
</li>
<li>
<p>消费者组 2 关注主题 A 和 B。</p>
</li>
</ul>
<p>组 1 和组 2 都订阅了主题 A，因此同一条消息可以被两组消费者分别读取，实现发布订阅。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-7" data-td-book-kind="fig" data-td-book-num="19-7"><img src="./fig-19-7.webp" alt="同一主题的分区如何分配给不同消费者组" width="943" height="407" style="width:min(100%,943px);aspect-ratio:943/407" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-7</span> <span class="td-fig-caption">同一主题的分区如何分配给不同消费者组</span></figcaption></figure>
<p>并行读取可以提高吞吐量，但如果消费者 1 和消费者 2 同时读取分区 1，就无法保证该分区内的消息按写入顺序被处理。怎样兼顾并行和顺序？</p>
<p>解决方法是增加一条约束。<strong>同一个消费者组内，一个分区在同一时刻只分配给一名消费者。</strong> 如果组内人数多于某个主题的分区数，部分成员就读不到这个主题的数据。<a href="/design-notes/cases/ch19/#fig-19-7">图 19-7</a> 中，组 2 的消费者 4 已经负责主题 B 唯一的分区，消费者 3 就不会再收到来自主题 B 的消息。</p>
<p>在此约束下，如果将所有消费者置于同一个消费者组，则同一分区中的消息只被一个消费者消费，这等价于点对点模型。由于分区是最小的存储单元，我们可以提前分配足够的分区数量，以避免动态增加分区数量的需求。要处理大规模，我们只需要增加消费者。</p>
<h3 id="part-10">总体架构<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch19/#fig-19-8">图 19-8</a> 展示了更新后的总体设计。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-8" data-td-book-kind="fig" data-td-book-num="19-8"><img src="./fig-19-8.webp" alt="客户端、Broker、三类存储与协调服务" width="1198" height="542" style="width:min(100%,1198px);aspect-ratio:1198/542" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-8</span> <span class="td-fig-caption">客户端、Broker、三类存储与协调服务</span></figcaption></figure>
<h4 id="客户端">客户端<a class="td-heading-self-link" href="#%e5%ae%a2%e6%88%b7%e7%ab%af" aria-label="链接到此标题"></a>
</h4>
<ul>
<li>
<p>生产者：向特定主题推送信息。</p>
</li>
<li>
<p>消费者组：订阅主题并接收信息。</p>
</li>
</ul>
<h4 id="核心服务与存储">核心服务与存储<a class="td-heading-self-link" href="#%e6%a0%b8%e5%bf%83%e6%9c%8d%e5%8a%a1%e4%b8%8e%e5%ad%98%e5%82%a8" aria-label="链接到此标题"></a>
</h4>
<p>Broker：保留多个分区。分区包含主题的一组消息。</p>
<p><strong>存储分三类。</strong></p>
<ul>
<li>
<p>数据存储：消息被保存在分区的数据存储中。</p>
</li>
<li>
<p>状态存储：消费者状态由状态存储管理。</p>
</li>
<li>
<p>元数据存储：主题的配置和属性会被保存在元数据存储中。</p>
</li>
</ul>
<h4 id="协调服务">协调服务<a class="td-heading-self-link" href="#%e5%8d%8f%e8%b0%83%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<ul>
<li>
<p>服务发现：哪些 Broker 处于活跃状态。</p>
</li>
<li>
<p>控制器选举。在所有 Broker 中选出一个活跃控制器，负责分配分区。集群在同一时刻只需要一个活跃控制器。</p>
</li>
</ul>
<p>可以借助 Apache ZooKeeper <a href="/design-notes/cases/ch19/#ref-2">[2]</a> 或 etcd <a href="/design-notes/cases/ch19/#ref-3">[3]</a> 选出控制器。</p>
<h2 id="part-11">第三步　深入设计<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h2>
<p>为了在满足高数据保留要求的同时实现高吞吐量，我们做出了三项重要的设计选择，下面将详细说明。</p>
<ul>
<li>
<p>利用机械硬盘的顺序访问性能和操作系统的磁盘缓存，选择适合顺序读写的文件结构。</p>
</li>
<li>
<p>让生产者、队列和消费者使用同一种消息结构，传递时无须反复转换格式。这能减少数据拷贝，在高流量、高吞吐量场景中尤其重要。</p>
</li>
<li>
<p>尽量使用批处理。大量小型 I/O 会限制吞吐量，因此生产者会成批发送，队列会把消息合成更大的批次写入，消费者也尽量一次获取多条。</p>
</li>
</ul>
<h3 id="part-12">消息数据如何持久化？<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>现在让我们更详细地探索持久化消息的选项。为了找到最佳选择，我们先考虑消息队列的流量模式。</p>
<ul>
<li>
<p>写入量大，读量大。</p>
</li>
<li>
<p>没有更新或删除操作。顺便说一句，传统消息队列不会持久化消息，除非队列落后，这种情况下队列会在追赶时进行“删除”操作。我们这里讨论的是数据流平台的持久性。</p>
</li>
<li>
<p>主要是顺序读写访问。</p>
</li>
</ul>
<h4 id="方案一数据库">方案一　数据库<a class="td-heading-self-link" href="#%e6%96%b9%e6%a1%88%e4%b8%80%e6%95%b0%e6%8d%ae%e5%ba%93" aria-label="链接到此标题"></a>
</h4>
<p>第一种选择是使用数据库。</p>
<ul>
<li>
<p>关系型数据库：创建一个主题表，并将消息写入该表的行。</p>
</li>
<li>
<p>NoSQL 数据库：创建一个集合作为主题，并将消息写作文档。</p>
</li>
</ul>
<p>数据库可以满足存储需求，但它们并不理想，因为设计一个同时支持写重和大量读取访问模式的大规模数据库非常困难。数据库解决方案并不完全符合我们的具体数据使用模式。</p>
<p>这意味着数据库并不是最佳选择，可能会成为系统的瓶颈。</p>
<h4 id="方案二预写日志wal">方案二　预写日志（WAL）<a class="td-heading-self-link" href="#%e6%96%b9%e6%a1%88%e4%ba%8c%e9%a2%84%e5%86%99%e6%97%a5%e5%bf%97wal" aria-label="链接到此标题"></a>
</h4>
<p>另一种选择是预写日志（WAL）。日志本身就是普通文件，新记录只追加到文件末尾。许多系统都采用这种机制，例如 MySQL 的重做日志和 ZooKeeper 的 WAL。</p>
<p>我们建议将消息作为磁盘上的 WAL 日志文件保存。WAL 采用纯顺序读写访问模式。顺序访问的磁盘性能非常出色<a href="/design-notes/cases/ch19/#ref-4">[4]</a>。另外，旋转盘容量很大，而且价格相当实惠。</p>
<p>如<a href="/design-notes/cases/ch19/#fig-19-9">图 19-9</a> 所示，一个新消息被附加在分区的尾部，偏移量呈单调递增。最简单的方法是使用日志文件的行号作为偏移量。然而，文件无法无限增长，因此将其划分为多个段是个好主意。</p>
<p>使用分段时，新消息只会附加到活动分段文件中。当活动细分达到一定大小时，会创建一个新的活动细分来接收新消息，而当前活跃细分会像其他非活动细分一样变成非活动分段。非活动段仅提供读取请求。如果旧的非活动段文件超过保留或容量限制，可以被截断。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-9" data-td-book-kind="fig" data-td-book-num="19-9"><img src="./fig-19-9.webp" alt="新消息依次追加到分区末尾的活动段" width="1230" height="316" style="width:min(100%,1230px);aspect-ratio:1230/316" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-9</span> <span class="td-fig-caption">新消息依次追加到分区末尾的活动段</span></figcaption></figure>
<p>同一个分区的日志段集中在名为 <code>Partition-{:partition_id}</code> 的文件夹中。<a href="/design-notes/cases/ch19/#fig-19-10">图 19-10</a> 展示了每个主题下的分区和文件层级。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-10" data-td-book-kind="fig" data-td-book-num="19-10"><img src="./fig-19-10.webp" alt="各主题分区分别维护自己的分段文件" width="894" height="300" style="width:min(100%,894px);aspect-ratio:894/300" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-10</span> <span class="td-fig-caption">各主题分区分别维护自己的分段文件</span></figcaption></figure>
<h4 id="为什么顺序读写能发挥磁盘性能">为什么顺序读写能发挥磁盘性能？<a class="td-heading-self-link" href="#%e4%b8%ba%e4%bb%80%e4%b9%88%e9%a1%ba%e5%ba%8f%e8%af%bb%e5%86%99%e8%83%bd%e5%8f%91%e6%8c%a5%e7%a3%81%e7%9b%98%e6%80%a7%e8%83%bd" aria-label="链接到此标题"></a>
</h4>
<p>为满足高数据保留需求，我们的设计高度依赖磁盘驱动器来存储大量数据。人们常误以为旋转盘速度慢，但这实际上只适用于随机访问。就我们的工作负载而言，只要我们设计磁盘上的数据结构来利用顺序访问模式，现代磁盘驱动器在 RAID 配置下（即磁盘条带排列以提高性能）完全可以轻松实现数百 MB/秒的读写速度。这对我们的需求来说绰绰有余，而且成本结构也很有利。</p>
<p>现代操作系统会用空闲内存缓存磁盘数据，因此 WAL 的读写也能从操作系统的页缓存中受益。</p>
<h3 id="part-13">消息的数据结构<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>消息的数据结构是高吞吐量的关键。它定义了生产者、消息队列和消费者之间的合同。我们的设计通过消除信息从生产者传递到队列，最终传递给消费者时的不必要数据复制，实现了高性能。如果系统中的任何部分对该合同存在分歧，消息就需要进行变异，这涉及昂贵的复制工作。这可能会严重影响系统的性能。</p>
<p>以下是消息数据结构的示例模式：</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">字段</th>
      <th scope="col" style="text-align: left">数据类型</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">key</td>
      <td style="text-align: left">byte[]</td>
    </tr>
    <tr>
      <td style="text-align: left">value</td>
      <td style="text-align: left">byte[]</td>
    </tr>
    <tr>
      <td style="text-align: left">topic</td>
      <td style="text-align: left">string</td>
    </tr>
    <tr>
      <td style="text-align: left">partition</td>
      <td style="text-align: left">integer</td>
    </tr>
    <tr>
      <td style="text-align: left">offset</td>
      <td style="text-align: left">long</td>
    </tr>
    <tr>
      <td style="text-align: left">timestamp</td>
      <td style="text-align: left">long</td>
    </tr>
    <tr>
      <td style="text-align: left">size</td>
      <td style="text-align: left">integer</td>
    </tr>
    <tr>
      <td style="text-align: left">crc <a href="/design-notes/cases/ch19/#ref-5">[5]</a></td>
      <td style="text-align: left">integer</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-19-1" class="guide-table-caption"><strong>表 19-1</strong>　消息字段与数据类型</p>
<h4 id="消息键">消息键<a class="td-heading-self-link" href="#%e6%b6%88%e6%81%af%e9%94%ae" aria-label="链接到此标题"></a>
</h4>
<p>消息键用于选择分区。未指定键时，随机选择一个分区。给定键时，可以按 <code>hash(key) % numPartitions</code> 计算，也可以由生产者自定义映射算法。消息键和分区编号是两个不同的概念。</p>
<p>键可以是字符串或数字。它通常会包含一些商业信息。分区号是消息队列中的一个概念，不应明确向客户端公开。</p>
<p>如果采用合适的映射算法，即使分区数量发生变化，消息仍然可以均匀地发送到所有分区。</p>
<h4 id="消息值">消息值<a class="td-heading-self-link" href="#%e6%b6%88%e6%81%af%e5%80%bc" aria-label="链接到此标题"></a>
</h4>
<p>消息值是消息的有效载荷。它可以是纯文本，也可以是压缩后的二进制块。</p>
<blockquote>
<p>键值存储中的键必须唯一，可以按键查找对应的值。消息里的键可以重复，甚至可以省略。队列也不要求按键查询消息内容。</p>
</blockquote>
<h4 id="描述消息的其他字段">描述消息的其他字段<a class="td-heading-self-link" href="#%e6%8f%8f%e8%bf%b0%e6%b6%88%e6%81%af%e7%9a%84%e5%85%b6%e4%bb%96%e5%ad%97%e6%ae%b5" aria-label="链接到此标题"></a>
</h4>
<ul>
<li>
<p>主题：消息所属主题的名称。</p>
</li>
<li>
<p>分区：消息所属分区的 ID。</p>
</li>
<li>
<p>偏移量：消息在分区中的位置。我们可以通过三个字段的组合找到一条消息：主题、分区、偏移。</p>
</li>
<li>
<p>时间戳：该消息存储的时间戳。</p>
</li>
<li>
<p>大小：此消息的大小。</p>
</li>
<li>
<p>CRC：循环冗余检查（CRC）用于确保原始数据的完整性。</p>
</li>
</ul>
<p>消息还可以按需增加可选字段。例如，加上标签后，就能按标签筛选消息。</p>
<h3 id="part-14">批处理如何提高吞吐量？<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>批量处理在这种设计中非常普遍。我们在生产者、消费者和消息队列本身中进行批量处理消息。批处理对系统性能至关重要。在本节中，我们主要关注消息队列中的批处理。我们稍后会更详细地讨论生产者和消费者的批量分配问题。</p>
<p>批量处理对于提升性能至关重要，因为：</p>
<ul>
<li>
<p>它允许操作系统将消息集中在单一网络请求中，并摊销昂贵的网络往返成本。</p>
</li>
<li>
<p>Broker 会将消息以大块形式写入附加日志，从而产生更大的顺序写入区块和更大的连续磁盘缓存区块，由操作系统维护。两者都能带来更高的顺序磁盘访问吞吐量。</p>
</li>
</ul>
<p>吞吐量和延迟之间存在权衡。如果系统作为传统消息队列部署，延迟可能更为重要，系统可以调整为使用更小批量大小。在这种情况下，磁盘性能会略微受损。如果针对吞吐量进行调校，可能需要每个主题拥有更多分区，以弥补顺序写入磁盘吞吐量较慢的不足。</p>
<p>现在已经了解了消息的存储方式和磁盘上的数据结构。接下来按一条消息的传递顺序，看看生产者怎样写入、消费者怎样读取，然后再回到队列的其他内部组件。</p>
<h3 id="part-15">生产者怎样找到目标分区？<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>要向某个分区发消息，生产者该连接哪台 Broker？第一种方案是引入独立的路由层，由它把消息转到目标节点。如果分区有多个副本，目标就是持有该分区主副本的 Broker。稍后会具体讨论复制。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-11" data-td-book-kind="fig" data-td-book-num="19-11"><img src="./fig-19-11.webp" alt="独立路由层将消息转交给分区的主副本" width="822" height="574" style="width:min(100%,822px);aspect-ratio:822/574" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-11</span> <span class="td-fig-caption">独立路由层将消息转交给分区的主副本</span></figcaption></figure>
<p>如<a href="/design-notes/cases/ch19/#fig-19-11">图 19-11</a> 所示，生产者尝试向主题 A 的分区 1 发送消息。</p>
<ol>
<li>
<p>生产者向路由层发送消息。</p>
</li>
<li>
<p>路由层从元数据存储中读出分区 1 的副本分布，缓存到本地。消息到达后，它会把消息转给位于 Broker 1 的主副本。</p>
</li>
<li>
<p>主副本接收消息，跟随副本再从主副本拉取。</p>
</li>
<li>
<p>足够多的副本完成同步后，主副本提交消息。这时消息已经落盘并可以被消费，主副本随后向生产者确认。</p>
</li>
</ol>
<p>为什么要区分主副本和跟随副本？这样安排是为了容错。后面的同步副本一节会深入讨论。</p>
<p>这种方法有效，但也有一些缺点：</p>
<ul>
<li>
<p>新的路由层意味着由于开销和更多网络跳数而产生的额外网络延迟。</p>
</li>
<li>
<p>请求批处理是提升效率的重要驱动力之一。但这个设计并没有考虑到这一点。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch19/#fig-19-12">图 19-12</a> 展示了改进后的设计。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-12" data-td-book-kind="fig" data-td-book-num="19-12"><img src="./fig-19-12.webp" alt="把缓冲区和分区路由放进生产者客户端" width="820" height="602" style="width:min(100%,820px);aspect-ratio:820/602" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-12</span> <span class="td-fig-caption">把缓冲区和分区路由放进生产者客户端</span></figcaption></figure>
<p><a href="/design-notes/cases/ch19/#fig-19-12">图 19-12</a> 把路由逻辑放进生产者，并在发送前增加缓冲区。这两个组件都可以随生产者客户端库一起安装，带来以下好处。</p>
<ul>
<li>
<p>网络跳数减少意味着延迟更低。</p>
</li>
<li>
<p>生产者可以有自己的逻辑来决定消息应发送到哪个分区。</p>
</li>
<li>
<p>批处理在内存中缓冲消息，并在单次请求中发送更大的批次。这提高了吞吐量。</p>
</li>
</ul>
<p>批量大小的选择是吞吐量与延迟之间的经典权衡（见<a href="/design-notes/cases/ch19/#fig-19-13">图 19-13</a>）。批量规模较大时，吞吐量会增加，但由于等待时间更长，延迟会更高。由于批次大小较小，请求发送速度更快，延迟较低，但吞吐量会下降。生产者可以根据实际使用场景调整批量大小。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-13" data-td-book-kind="fig" data-td-book-num="19-13"><img src="./fig-19-13.webp" alt="批次大小对吞吐量和延迟的影响" width="931" height="603" style="width:min(100%,931px);aspect-ratio:931/603" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-13</span> <span class="td-fig-caption">批次大小对吞吐量和延迟的影响</span></figcaption></figure>
<h3 id="part-16">消费者从哪里开始读取？<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<p>消费者在分区中指定其偏移量，并从该位置返回一组事件。<a href="/design-notes/cases/ch19/#fig-19-14">图 19-14</a> 展示了一个例子。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-14" data-td-book-kind="fig" data-td-book-num="19-14"><img src="./fig-19-14.webp" alt="两个消费者在同一分区上独立推进读取位置" width="1210" height="338" style="width:min(100%,1210px);aspect-ratio:1210/338" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-14</span> <span class="td-fig-caption">两个消费者在同一分区上独立推进读取位置</span></figcaption></figure>
<h3 id="part-17">由服务端推送，还是由消费者拉取？<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<p>一个需要回答的重要问题是，Broker 是否应该向消费者推送数据，还是由消费者从 Broker 那里提取数据。</p>
<h4 id="推送模式">推送模式<a class="td-heading-self-link" href="#%e6%8e%a8%e9%80%81%e6%a8%a1%e5%bc%8f" aria-label="链接到此标题"></a>
</h4>
<p><strong>优点。</strong> Broker 收到消息后可以立刻推送，延迟很低。</p>
<p><strong>局限。</strong> 如果生产速度超过消费速度，消费者可能不堪重负。传输速率由 Broker 控制，很难同时适应处理能力相差很大的消费者。</p>
<h4 id="拉取模式">拉取模式<a class="td-heading-self-link" href="#%e6%8b%89%e5%8f%96%e6%a8%a1%e5%bc%8f" aria-label="链接到此标题"></a>
</h4>
<p><strong>优点。</strong> 消费者可以控制读取速度。例如，一组消费者实时处理消息，另一组则分批处理。</p>
<ul>
<li>
<p>消费赶不上生产时，可以增加消费者，也可以在负载下降后逐步追上。</p>
</li>
<li>
<p>拉取也更适合批量处理。推送时，Broker 不知道消费者是否有空，一条条发过去容易让消息堆在缓冲区中。拉取时，消费者能一次取得当前日志位置之后的所有可用消息，或按配置的上限取一批。</p>
</li>
</ul>
<p><strong>局限。</strong> 没有消息时，消费者反复拉取会浪费资源。许多队列因此支持长轮询，让请求在一段时间内等待新消息 <a href="/design-notes/cases/ch19/#ref-6">[6]</a>。</p>
<p>综合权衡后，本章采用拉取模式。</p>
<p><a href="/design-notes/cases/ch19/#fig-19-15">图 19-15</a> 显示了消费者拉取模型的工作流程。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-15" data-td-book-kind="fig" data-td-book-num="19-15"><img src="./fig-19-15.webp" alt="从加入消费组到提交偏移量的四步拉取流程" width="868" height="471" style="width:min(100%,868px);aspect-ratio:868/471" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-15</span> <span class="td-fig-caption">从加入消费组到提交偏移量的四步拉取流程</span></figcaption></figure>
<ol>
<li>
<p>一名新消费者要加入组 1 并订阅主题 A。它对组名做哈希，找到负责该组的 Broker。同组成员会连接到同一个 Broker，它就是组协调器。<a href="/design-notes/cases/ch19/#fig-19-8">图 19-8</a> 中的协调服务负责整个 Broker 集群，组协调器只负责本组成员和分区分配。</p>
</li>
<li>
<p>协调器确认入组，分区 2 被分配给这名消费者。常见分配策略包括轮询和按范围分配 <a href="/design-notes/cases/ch19/#ref-7">[7]</a>。</p>
</li>
<li>
<p>消费者从状态存储中读取上次的消费进度，接着拉取后续消息。</p>
</li>
<li>
<p>消费者处理消息，向 Broker 提交偏移量。处理业务和提交进度的先后顺序会影响交付语义，后面会详细讨论。</p>
</li>
</ol>
<h3 id="part-18">消费者组怎样重新分配分区？<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p>再均衡决定组内每名消费者负责哪些分区。消费者加入、离组、崩溃或分区数量变化，都可能触发这个过程。</p>
<p>当消费者进行再均衡时，协调器发挥着重要作用。我们先来看看什么是协调器。协调器是负责与消费者沟通以实现消费者再均衡的 Broker 之一。协调器接收来自消费者的心跳信号，并管理他们在分区上的偏移量。</p>
<p>让我们用一个例子来理解协调器和消费者是如何协作的。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-16" data-td-book-kind="fig" data-td-book-num="19-16"><img src="./fig-19-16.webp" alt="不同消费者组可以由不同 Broker 协调" width="1198" height="426" style="width:min(100%,1198px);aspect-ratio:1198/426" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-16</span> <span class="td-fig-caption">不同消费者组可以由不同 Broker 协调</span></figcaption></figure>
<p>如<a href="/design-notes/cases/ch19/#fig-19-16">图 19-16</a> 所示，每位消费者都属于一个组。它通过对组名进行哈希来找到专用协调器。同一组的所有消费者都连接到同一个协调器。</p>
<p>协调器维护一个已加入的消费者名单。当名单发生变化时，协调器会选举新的组长。</p>
<p>组长生成新的分区分配方案并交给协调器。协调器把方案发给组内其他成员。</p>
<p>在分布式系统中，消费者可能会遇到各种问题，包括网络问题、崩溃、重启等。从协调器的角度来看，他们将不再有心跳。当发生这种情况时，协调器将触发再均衡过程，重新分配分区，如<a href="/design-notes/cases/ch19/#fig-19-17">图 19-17</a> 所示。</p>
<figure class="case-diagram word-group paired" id="fig-19-17" data-td-book-kind="fig" data-td-book-num="19-17"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-19-17a"><img src="./fig-19-17a.webp" alt="原先由四名消费者分担" width="484" height="363" style="width:min(100%,484px);aspect-ratio:484/363" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-17a</span> <span class="td-fig-caption">原先由四名消费者分担</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-19-17b"><img src="./fig-19-17b.webp" alt="剩余三名消费者重新分工" width="506" height="363" style="width:min(100%,506px);aspect-ratio:506/363" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-17b</span> <span class="td-fig-caption">剩余三名消费者重新分工</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 19-17</span> <span class="td-fig-caption">组内一名消费者退出后，分区重新分配</span></figcaption><a class="word-whole" href="./fig-19-17.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<h4 id="场景一新消费者加入">场景一　新消费者加入<a class="td-heading-self-link" href="#%e5%9c%ba%e6%99%af%e4%b8%80%e6%96%b0%e6%b6%88%e8%b4%b9%e8%80%85%e5%8a%a0%e5%85%a5" aria-label="链接到此标题"></a>
</h4>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-18" data-td-book-kind="fig" data-td-book-num="19-18"><img src="./fig-19-18.webp" alt="新成员加入后，全组重新加入并同步分配方案" width="1168" height="678" style="width:min(100%,1168px);aspect-ratio:1168/678" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-18</span> <span class="td-fig-caption">新成员加入后，全组重新加入并同步分配方案</span></figcaption></figure>
<ol>
<li>
<p>起初组里只有消费者 A。它负责所有分区，并定期向协调器发送心跳。</p>
</li>
<li>
<p>消费者 B 发送加入该组的请求。</p>
</li>
<li>
<p>协调器需要触发再均衡。收到 A 的下一次心跳时，协调器通过心跳响应通知 A 重新入组。</p>
</li>
<li>
<p>等所有成员重新入组后，协调器选出组长，并把结果告知所有成员。</p>
</li>
<li>
<p>组长将分区分配方案交给协调器，其他消费者向协调器请求各自的分配结果。</p>
</li>
<li>
<p>消费者开始接收来自新分配分区的消息。</p>
</li>
</ol>
<h4 id="场景二现有消费者主动离组">场景二　现有消费者主动离组<a class="td-heading-self-link" href="#%e5%9c%ba%e6%99%af%e4%ba%8c%e7%8e%b0%e6%9c%89%e6%b6%88%e8%b4%b9%e8%80%85%e4%b8%bb%e5%8a%a8%e7%a6%bb%e7%bb%84" aria-label="链接到此标题"></a>
</h4>
<p><a href="/design-notes/cases/ch19/#fig-19-19">图 19-19</a> 展示的是消费者 A 主动离组的情形。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-19" data-td-book-kind="fig" data-td-book-num="19-19"><img src="./fig-19-19.webp" alt="成员主动离组后，剩余成员重新领取分区" width="1123" height="677" style="width:min(100%,1123px);aspect-ratio:1123/677" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-19</span> <span class="td-fig-caption">成员主动离组后，剩余成员重新领取分区</span></figcaption></figure>
<ol>
<li>
<p>消费者 A 和 B 属于同一个消费者组。</p>
</li>
<li>
<p>消费者 A 准备关闭，先主动发出离组请求。</p>
</li>
<li>
<p>协调器收到 B 的下一次心跳时，要求 B 重新入组。</p>
</li>
<li>
<p>接下来的选举、分配和同步过程与<a href="/design-notes/cases/ch19/#fig-19-18">图 19-18</a> 相同。</p>
</li>
</ol>
<h4 id="场景三消费者意外崩溃">场景三　消费者意外崩溃<a class="td-heading-self-link" href="#%e5%9c%ba%e6%99%af%e4%b8%89%e6%b6%88%e8%b4%b9%e8%80%85%e6%84%8f%e5%a4%96%e5%b4%a9%e6%ba%83" aria-label="链接到此标题"></a>
</h4>
<p><a href="/design-notes/cases/ch19/#fig-19-20">图 19-20</a> 展示消费者 A 突然崩溃时的处理过程。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-20" data-td-book-kind="fig" data-td-book-num="19-20"><img src="./fig-19-20.webp" alt="成员崩溃后，协调器根据心跳超时发起再均衡" width="1176" height="674" style="width:min(100%,1176px);aspect-ratio:1176/674" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-20</span> <span class="td-fig-caption">成员崩溃后，协调器根据心跳超时发起再均衡</span></figcaption></figure>
<ol>
<li>
<p>消费者 A 和 B 与协调器保持心跳。</p>
</li>
<li>
<p>消费者 A 崩溃后不再发送心跳。协调器在规定时间内没有收到 A 的心跳，就将它标记为失效。</p>
</li>
<li>
<p>协调器触发再均衡过程。</p>
</li>
<li>
<p>以下步骤与前述场景中的步骤相同。</p>
</li>
</ol>
<p>既然我们已经结束了关于生产者和消费者流的绕道，接下来我们回来继续深入探讨消息队列 Broker 的其余部分。</p>
<h3 id="part-19">消费状态怎样存储？<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h3>
<p>Broker 需要在状态存储中记录两类信息。</p>
<ul>
<li>
<p>分区与消费者之间的映射。</p>
</li>
<li>
<p>每个消费者组在各分区最后消费的偏移量。</p>
</li>
</ul>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-21" data-td-book-kind="fig" data-td-book-num="19-21"><img src="./fig-19-21.webp" alt="两个消费者组在同一分区上记录各自的消费进度" width="1060" height="368" style="width:min(100%,1060px);aspect-ratio:1060/368" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-21</span> <span class="td-fig-caption">两个消费者组在同一分区上记录各自的消费进度</span></figcaption></figure>
<p><a href="/design-notes/cases/ch19/#fig-19-21">图 19-21</a> 按“最后已处理的位置”记录进度。组 1 提交偏移量 6，表示从开头到 6（含 6）的消息都已处理。如果这名消费者崩溃，同组其他成员可以从状态存储中读到 6，从下一条消息继续。</p>
<p>消费者状态的数据访问模式如下：</p>
<ul>
<li>
<p>读写频繁，但数据量不大。</p>
</li>
<li>
<p>数据经常更新，很少被删除。</p>
</li>
<li>
<p>随机读写操作。</p>
</li>
<li>
<p>数据一致性很重要。</p>
</li>
</ul>
<p>消费状态要求一致性和快速读写，ZooKeeper 这类键值存储可以满足需要。这里要区分本章的示例设计和 Kafka 的实际演进。Kafka 已把偏移量存储从 ZooKeeper 迁移到 Broker 上，详见参考资料 <a href="/design-notes/cases/ch19/#ref-8">[8]</a>。</p>
<h3 id="part-20">元数据存储<a class="td-heading-self-link" href="#part-20" aria-label="链接到此标题"></a>
</h3>
<p>元数据存储负责保存主题的配置和属性，包括多个分区、保留期限以及副本的分布。</p>
<p>元数据变化不频繁，数据量较小，但一致性要求很高。ZooKeeper 是存储元数据的好选择。</p>
<h3 id="part-21">ZooKeeper 在这套设计中的职责<a class="td-heading-self-link" href="#part-21" aria-label="链接到此标题"></a>
</h3>
<p>通过阅读之前的部分，你可能已经感受到 ZooKeeper 在设计分布式消息队列方面非常有帮助。如果你不熟悉它，ZooKeeper 是分布式系统中必不可少的服务，提供分层键值存储。它通常用于提供分布式配置服务、同步服务和命名注册表<a href="/design-notes/cases/ch19/#ref-2">[2]</a>。</p>
<p>ZooKeeper 用于简化我们的设计，如<a href="/design-notes/cases/ch19/#fig-19-22">图 19-22</a> 所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-22" data-td-book-kind="fig" data-td-book-num="19-22"><img src="./fig-19-22.webp" alt="用 ZooKeeper 管理状态、元数据和集群协调" width="1183" height="488" style="width:min(100%,1183px);aspect-ratio:1183/488" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-22</span> <span class="td-fig-caption">用 ZooKeeper 管理状态、元数据和集群协调</span></figcaption></figure>
<p>让我们简单回顾一下变化。</p>
<ul>
<li>
<p>元数据和状态存储会迁移到 ZooKeeper。</p>
</li>
<li>
<p>Broker 现在只需维护消息的数据存储。</p>
</li>
<li>
<p>ZooKeeper 还协助 Broker 集群选举控制器。</p>
</li>
</ul>
<h3 id="part-22">为什么每个分区需要多个副本？<a class="td-heading-self-link" href="#part-22" aria-label="链接到此标题"></a>
</h3>
<p>在分布式系统中，硬件问题很常见，无法忽视。当磁盘损坏或永久失效时，数据就会丢失。复制是实现高可用性的经典解决方案。</p>
<p>如<a href="/design-notes/cases/ch19/#fig-19-23">图 19-23</a> 所示，每个分区有 3 个副本，分布在不同的 Broker 节点上。</p>
<p>每个分区中，高亮的副本是主副本，其余是跟随副本。生产者只把消息发给主副本，跟随副本持续从主副本拉取新消息。等足够多的副本完成同步，主副本就会向生产者确认。下一节将讨论怎样定义“足够多”。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-23" data-td-book-kind="fig" data-td-book-num="19-23"><img src="./fig-19-23.webp" alt="三个分区的主副本和跟随副本分布在四个 Broker 上" width="1218" height="366" style="width:min(100%,1218px);aspect-ratio:1218/366" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-23</span> <span class="td-fig-caption">三个分区的主副本和跟随副本分布在四个 Broker 上</span></figcaption></figure>
<p>每个分区副本的分布称为副本分配方案。例如，<a href="/design-notes/cases/ch19/#fig-19-23">图 19-23</a> 中的副本分配方案可以描述为：</p>
<ul>
<li>
<p>主题 A 的分区 1：3 个副本，Broker 1 中的主副本，Broker 2 和 Broker 3 的跟随副本。</p>
</li>
<li>
<p>主题 A 的分区 2：3 个副本，Broker 2 中的主副本，Broker 3 和 4 的跟随副本。</p>
</li>
<li>
<p>主题 B 的分区 1：3 个副本，Broker 3 中的主副本，Broker 4 和 1 的跟随副本。</p>
</li>
</ul>
<p>副本分配方案由谁制定？协调服务帮助集群选出一个 Broker 作为控制器。它生成分配方案并将其持久化到元数据存储，其他 Broker 再按这个方案执行。</p>
<p>关于复制，可以继续阅读 Martin Kleppmann《设计数据密集型应用》第 5 章 <a href="/design-notes/cases/ch19/#ref-9">[9]</a>。</p>
<h3 id="part-23">同步副本集合（ISR）<a class="td-heading-self-link" href="#part-23" aria-label="链接到此标题"></a>
</h3>
<p>为避免单节点故障，我们把每个分区的数据保存成多个副本。生产者只写主副本，跟随副本从主副本复制数据。接下来要解决的是如何判断它们是否跟得上。</p>
<p>同步副本集合（ISR）由跟上主副本进度的副本组成，主副本本身也在其中。判断标准由配置决定。例如，按书中 <code>replica.lag.max.messages = 4</code> 的示例，跟随副本落后不超过 3 条消息，就仍能留在集合中 <a href="/design-notes/cases/ch19/#ref-10">[10]</a>。</p>
<p>我们用<a href="/design-notes/cases/ch19/#fig-19-24">图 19-24</a> 所示的例子来说明 ISR 的工作原理。</p>
<ul>
<li>
<p>主副本的已提交偏移量是 13。位置 14、15 已写入主副本，但还没有提交。按图中的记法，直到 13（含 13）为止的消息已经同步到所有 ISR 成员。</p>
</li>
<li>
<p>副本 2 和 3 的复制进度符合要求，都属于 ISR，可以继续接收新消息。</p>
</li>
<li>
<p>副本 4 未能在规定时间内跟上主副本，暂时退出 ISR。追上之后还可以重新加入。</p>
</li>
</ul>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-24" data-td-book-kind="fig" data-td-book-num="19-24"><img src="./fig-19-24.webp" alt="同步副本集合与已提交偏移量的关系" width="883" height="605" style="width:min(100%,883px);aspect-ratio:883/605" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-24</span> <span class="td-fig-caption">同步副本集合与已提交偏移量的关系</span></figcaption></figure>
<p>我们为什么需要 ISR？原因在于 ISR 反映了性能与耐用性之间的权衡。如果生产者不想丢失任何消息，最安全的做法是确保所有副本已经同步，然后再发送确认。但副本变慢会导致整个分区变慢或无法使用。</p>
<p>既然我们已经讨论了 ISR，接下来让我们看看确认设置。生产者可以选择在 K 数量的 ISR 收到消息之前一直接收确认，其中 K 是可配置的。</p>
<h4 id="ackall">ACK=all<a class="td-heading-self-link" href="#ackall" aria-label="链接到此标题"></a>
</h4>
<p><a href="/design-notes/cases/ch19/#fig-19-25">图 19-25</a> 中，只有当前 ISR 中的所有副本都收到消息，生产者才收到确认。等待时间取决于其中最慢的副本。三种设置中，这一种对消息耐久性的保障最强。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-25" data-td-book-kind="fig" data-td-book-num="19-25"><img src="./fig-19-25.webp" alt="ACK=all，等待同步副本集合确认" width="993" height="480" style="width:min(100%,993px);aspect-ratio:993/480" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-25</span> <span class="td-fig-caption">ACK=all，等待同步副本集合确认</span></figcaption></figure>
<h4 id="ack1">ACK=1<a class="td-heading-self-link" href="#ack1" aria-label="链接到此标题"></a>
</h4>
<p><a href="/design-notes/cases/ch19/#fig-19-26">图 19-26</a> 中，主副本持久化消息后就向生产者确认。省去等待其他副本同步的时间，可以降低延迟。但如果确认之后、跟随副本完成复制之前主节点发生故障，消息仍可能丢失。这适合追求低延迟、允许偶尔丢失消息的场景。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-26" data-td-book-kind="fig" data-td-book-num="19-26"><img src="./fig-19-26.webp" alt="ACK=1，主副本写入后即确认" width="1003" height="482" style="width:min(100%,1003px);aspect-ratio:1003/482" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-26</span> <span class="td-fig-caption">ACK=1，主副本写入后即确认</span></figcaption></figure>
<h4 id="ack0">ACK=0<a class="td-heading-self-link" href="#ack0" aria-label="链接到此标题"></a>
</h4>
<p><a href="/design-notes/cases/ch19/#fig-19-27">图 19-27</a> 中，生产者持续向主副本发消息，无须等待返回确认。这种方式延迟最低，也可能丢失消息。采集指标或日志时，数据量很大，如果允许偶尔少几个数据点，就可以考虑这项设置。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-27" data-td-book-kind="fig" data-td-book-num="19-27"><img src="./fig-19-27.webp" alt="ACK=0，生产者发出消息后不等确认" width="1027" height="484" style="width:min(100%,1027px);aspect-ratio:1027/484" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-27</span> <span class="td-fig-caption">ACK=0，生产者发出消息后不等确认</span></figcaption></figure>
<p>可配置的 ACK 让我们能够以耐用性换取性能。</p>
<p>现在让我们来看消费者的角度。最简单的设置是让消费者连接到一个主副本以接收消息。</p>
<p>如果消费者都读主副本，主副本会不会过载？为什么不让其他同步副本分担读取？可以从几个方面考虑。</p>
<ul>
<li>
<p>设计与操作简洁。</p>
</li>
<li>
<p>由于一个分区中的消息只被派发给同一消费者组中的一个消费者，这限制了指向主副本的连接数量。</p>
</li>
<li>
<p>只要某个主题不是特别热门，连接到主副本的连接数量通常不多。</p>
</li>
<li>
<p>如果某个主题很热门，我们可以通过扩大分区数量和消费者数量来扩展。</p>
</li>
</ul>
<p>在某些情况下，从主副本读取可能不是最佳选择。例如，如果消费者位于与主副本不同的数据中心，读取性能会受到影响。在这种情况下，允许消费者从最近的 ISR 读取信息是值得的。感兴趣的读者可以查阅相关参考资料<a href="/design-notes/cases/ch19/#ref-11">[11]</a>。</p>
<p>具体怎样判断副本能否留在 ISR？一般由每个分区的主副本跟踪其他副本的复制延迟，并据此更新 ISR 列表。算法细节见参考资料 <a href="/design-notes/cases/ch19/#ref-12">[12]</a><a href="/design-notes/cases/ch19/#ref-13">[13]</a>。</p>
<h3 id="part-24">系统怎样横向扩展？<a class="td-heading-self-link" href="#part-24" aria-label="链接到此标题"></a>
</h3>
<p>接下来分别讨论生产者、消费者、Broker 和分区的扩展方式。</p>
<h4 id="生产者">生产者<a class="td-heading-self-link" href="#%e7%94%9f%e4%ba%a7%e8%80%85" aria-label="链接到此标题"></a>
</h4>
<p>生产者在概念上比消费者简单得多，因为它不需要团队协调。通过添加或移除生产者实例，可以轻松实现生产者的可扩展性。</p>
<h4 id="消费者">消费者<a class="td-heading-self-link" href="#%e6%b6%88%e8%b4%b9%e8%80%85" aria-label="链接到此标题"></a>
</h4>
<p>各消费者组彼此隔离，很容易独立增删。组内则通过再均衡处理新成员加入、原有成员离开或意外崩溃。两者结合，就能同时支持消费者扩容与故障接管。</p>
<h3 id="part-25">Broker 故障时怎样恢复副本？<a class="td-heading-self-link" href="#part-25" aria-label="链接到此标题"></a>
</h3>
<p>在讨论增加节点之前，先看一个 Broker 突然故障时，集群怎样恢复服务。</p>
<figure class="case-diagram word-group stages" id="fig-19-28" data-td-book-kind="fig" data-td-book-num="19-28"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-19-28a"><img src="./fig-19-28a.webp" alt="正常运行，四个节点分担三个分区" width="1004" height="259" style="width:min(100%,1004px);aspect-ratio:1004/259" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-28a</span> <span class="td-fig-caption">正常运行，四个节点分担三个分区</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-19-28b"><img src="./fig-19-28b.webp" alt="节点 3 宕机，三个分区各少一个副本" width="1004" height="242" style="width:min(100%,1004px);aspect-ratio:1004/242" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-28b</span> <span class="td-fig-caption">节点 3 宕机，三个分区各少一个副本</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-19-28c"><img src="./fig-19-28c.webp" alt="选出新的主副本，并在其他节点补齐副本" width="1004" height="250" style="width:min(100%,1004px);aspect-ratio:1004/250" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-28c</span> <span class="td-fig-caption">选出新的主副本，并在其他节点补齐副本</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 19-28</span> <span class="td-fig-caption">Broker 3 故障后，集群如何选主并补齐副本</span></figcaption><a class="word-whole" href="./fig-19-28.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<p>我们用<a href="/design-notes/cases/ch19/#fig-19-28">图 19-28</a> 中的一个例子来解释故障恢复是如何工作的。</p>
<p>最初有四个 Broker，每个分区有三个副本。</p>
<ul>
<li>
<p>主题 A 的分区 1 位于节点 1（主）、2、3。</p>
</li>
<li>
<p>主题 A 的分区 2 位于节点 2（主）、3、4。</p>
</li>
<li>
<p>主题 B 的分区 1 位于节点 3（主）、4、1。</p>
</li>
</ul>
<p>节点 3 宕机后，三个分区分别剩下两个副本。</p>
<ul>
<li>
<p>主题 A 的分区 1 剩下节点 1（主）和 2。</p>
</li>
<li>
<p>主题 A 的分区 2 剩下节点 2（主）和 4。</p>
</li>
<li>
<p>主题 B 的分区 1 剩下节点 4 和 1，原主副本已经不可用。</p>
</li>
</ul>
<p>控制器检测到节点 3 宕机，为其余节点生成新的分配方案。</p>
<ul>
<li>
<p>主题 A 的分区 1 分配给节点 1（主）、2 和 4（新增）。</p>
</li>
<li>
<p>主题 A 的分区 2 分配给节点 2（主）、4 和 1（新增）。</p>
</li>
<li>
<p>主题 B 的分区 1 分配给节点 4（新主）、1 和 2（新增）。</p>
</li>
</ul>
<p>新增副本先作为跟随副本，从主副本拉取数据，直到追上复制进度。</p>
<p>为了让 Broker 具备容错能力，以下是额外的考虑因素：</p>
<ul>
<li>
<p>配置最小 ISR 数量可以规定写入成功所需的最低同步副本数。门槛越高，能容忍的数据风险就越小，但要权衡等待时间和写入可用性。</p>
</li>
<li>
<p>如果一个分区的所有副本都位于同一个 Broker 节点中，那么我们不能容忍该节点的失败。在同一节点复制数据也是资源浪费。因此，副本不应位于同一节点上。</p>
</li>
<li>
<p>如果某个分区的所有副本都崩溃，该分区的数据将永久丢失。在选择副本数量和副本位置时，数据安全性、资源成本和延迟之间存在权衡。在数据中心之间分发副本更安全，但这会带来更高的延迟和成本，以同步副本之间的数据。作为一种变通方法，数据镜像可以帮助跨数据中心复制数据，但这超出了范围。参考资料<a href="/design-notes/cases/ch19/#ref-14">[14]</a>涵盖了这一主题。</p>
</li>
</ul>
<h3 id="part-26">新增 Broker 时怎样迁移数据？<a class="td-heading-self-link" href="#part-26" aria-label="链接到此标题"></a>
</h3>
<p>回到 Broker 的扩容问题，最直接的办法是在增加或移除节点时重新分配副本。</p>
<p>还可以允许副本数暂时超过配置值。等新节点上的副本追上，再移除多余的旧副本。<a href="/design-notes/cases/ch19/#fig-19-29">图 19-29</a> 演示了迁移过程。</p>
<figure class="case-diagram word-group stages" id="fig-19-29" data-td-book-kind="fig" data-td-book-num="19-29"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-19-29a"><img src="./fig-19-29a.webp" alt="三个节点各保存两个分区的副本" width="997" height="209" style="width:min(100%,997px);aspect-ratio:997/209" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-29a</span> <span class="td-fig-caption">三个节点各保存两个分区的副本</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-19-29b"><img src="./fig-19-29b.webp" alt="节点 4 加入，开始同步分区 2" width="997" height="251" style="width:min(100%,997px);aspect-ratio:997/251" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-29b</span> <span class="td-fig-caption">节点 4 加入，开始同步分区 2</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-19-29c"><img src="./fig-19-29c.webp" alt="新副本追平，移除节点 1 上分区 2 的旧副本" width="997" height="185" style="width:min(100%,997px);aspect-ratio:997/185" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-29c</span> <span class="td-fig-caption">新副本追平，移除节点 1 上分区 2 的旧副本</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 19-29</span> <span class="td-fig-caption">加入 Broker 4 时，先同步新副本，再移除旧副本</span></figcaption><a class="word-whole" href="./fig-19-29.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<ol>
<li>
<p>初始设置：3 个 Broker，2 个分区，每个分区有 3 个副本。</p>
</li>
<li>
<p>加入节点 4 后，控制器决定把分区 2 的副本放在节点 2、3、4 上。节点 4 先从主节点 2 复制数据。在同步完成前，分区 2 暂时有四个副本。</p>
</li>
<li>
<p>节点 4 上的新副本追平后，再移除节点 1 上分区 2 的旧副本。</p>
</li>
</ol>
<p>通过遵循这一流程，可以避免在添加 Broker 时发生的数据丢失。类似的流程也可以用于安全移除 Broker。</p>
<h3 id="part-27">调整分区数量<a class="td-heading-self-link" href="#part-27" aria-label="链接到此标题"></a>
</h3>
<p>出于各种操作原因，比如扩展主题、吞吐量调优、可用性/吞吐量平衡等，我们可能会更改分区数量。当分区数量发生变化时，生产者在与任何 Broker 沟通后会收到通知，消费者将触发消费者再均衡。因此，它对生产者和消费者都是安全的。</p>
<h4 id="增加分区">增加分区<a class="td-heading-self-link" href="#%e5%a2%9e%e5%8a%a0%e5%88%86%e5%8c%ba" aria-label="链接到此标题"></a>
</h4>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-30" data-td-book-kind="fig" data-td-book-num="19-30"><img src="./fig-19-30.webp" alt="分区扩容后，历史消息留在原分区，新消息按新规则分配" width="654" height="323" style="width:min(100%,654px);aspect-ratio:654/323" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-30</span> <span class="td-fig-caption">分区扩容后，历史消息留在原分区，新消息按新规则分配</span></figcaption></figure>
<ul>
<li>
<p>持久化的消息仍然存在旧分区，所以没有数据迁移。</p>
</li>
<li>
<p>新增分区 3 后，新消息会分配到全部三个分区。</p>
</li>
</ul>
<p>因此，通过增加分区来扩展这个主题是很简单的。</p>
<h4 id="减少分区">减少分区<a class="td-heading-self-link" href="#%e5%87%8f%e5%b0%91%e5%88%86%e5%8c%ba" aria-label="链接到此标题"></a>
</h4>
<p>递减分区则更为复杂，如<a href="/design-notes/cases/ch19/#fig-19-31">图 19-31</a> 所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-31" data-td-book-kind="fig" data-td-book-num="19-31"><img src="./fig-19-31.webp" alt="分区缩减时先停写，待旧消息消费完再移除" width="661" height="319" style="width:min(100%,661px);aspect-ratio:661/319" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-31</span> <span class="td-fig-caption">分区缩减时先停写，待旧消息消费完再移除</span></figcaption></figure>
<ul>
<li>
<p>分区 3 已停用，因此新消息仅被剩余分区（分区 1 和分区 2）接收。</p>
</li>
<li>
<p>分区 3 停止接收新消息后，仍可能有消费者在读取旧消息。因此要等配置的保留期结束，再截断数据并释放空间。减少分区无法立即回收存储空间。</p>
</li>
<li>
<p>在过渡期（分区 3 退役期间），生产者只向剩余的两个分区发送消息，但消费者仍可从这三个分区中消费。在退役分区的保留期届满后，消费者组需要进行再均衡。</p>
</li>
</ul>
<h3 id="part-28">消息交付语义<a class="td-heading-self-link" href="#part-28" aria-label="链接到此标题"></a>
</h3>
<p>既然我们已经了解了分布式消息队列的不同组成部分，接下来我们来讨论不同的投递语义：至多一次、至少一次，以及恰好一次。</p>
<h4 id="至多一次">至多一次<a class="td-heading-self-link" href="#%e8%87%b3%e5%a4%9a%e4%b8%80%e6%ac%a1" aria-label="链接到此标题"></a>
</h4>
<p>顾名思义，至多一次意味着一条消息最多不会被送达一次。消息可能会丢失，但不会重新投递。这充其量是高层交付的运作方式。</p>
<ul>
<li>
<p>生产者以异步方式向某个主题发送消息，无需等待确认（ack=0）。如果消息投递失败，则无法重试。</p>
</li>
<li>
<p>消费者获取消息并在数据处理前提交偏移量。如果消费者在提交偏移量后崩溃，消息将不会被重新消耗。</p>
</li>
</ul>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-32" data-td-book-kind="fig" data-td-book-num="19-32"><img src="./fig-19-32.webp" alt="至多一次投递，传输失败可能导致消息丢失" width="948" height="119" style="width:min(100%,948px);aspect-ratio:948/119" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-32</span> <span class="td-fig-caption">至多一次投递，传输失败可能导致消息丢失</span></figcaption></figure>
<p>它适用于监控指标等应用场景，在这些场景中，少量数据丢失是可以接受的。</p>
<h4 id="至少一次">至少一次<a class="td-heading-self-link" href="#%e8%87%b3%e5%b0%91%e4%b8%80%e6%ac%a1" aria-label="链接到此标题"></a>
</h4>
<p>在这种交付语义下，多次传递一条消息是可以接受的，但不应丢失任何消息。以下是它在高层次上的工作原理。</p>
<ul>
<li>
<p>生产者以同步或异步方式发送消息并设置响应回调，设置 ack=1 或 ack=all，以确保消息被送达 Broker。如果消息投递失败或超时，生产者将不断重试。</p>
</li>
<li>
<p>消费者先取得消息，处理成功后才提交偏移量。处理失败就继续重试，以免遗漏消息。如果处理已经成功，但向 Broker 提交偏移量失败，重启后就会再次读取这条消息，产生重复。</p>
</li>
</ul>
<p>一条信息可能会多次传递给 Broker 和消费者。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-33" data-td-book-kind="fig" data-td-book-num="19-33"><img src="./fig-19-33.webp" alt="至少一次投递，重试可能造成重复" width="838" height="115" style="width:min(100%,838px);aspect-ratio:838/115" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-33</span> <span class="td-fig-caption">至少一次投递，重试可能造成重复</span></figcaption></figure>
<p>如果业务不允许遗漏消息，却能容忍重复，或者能在消费端去重，就可以使用至少一次投递。例如，给每条消息一个唯一的业务标识，数据库便可以拒绝对同一条消息的重复写入。</p>
<h4 id="恰好一次">恰好一次<a class="td-heading-self-link" href="#%e6%81%b0%e5%a5%bd%e4%b8%80%e6%ac%a1" aria-label="链接到此标题"></a>
</h4>
<p>恰好一次是最难实现的交付语义。它对用户友好，但对系统的性能和复杂性而言代价较高。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-34" data-td-book-kind="fig" data-td-book-num="19-34"><img src="./fig-19-34.webp" alt="恰好一次语义下的预期处理效果" width="958" height="117" style="width:min(100%,958px);aspect-ratio:958/117" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-34</span> <span class="td-fig-caption">恰好一次语义下的预期处理效果</span></figcaption></figure>
<p>支付、交易、记账等金融场景尤其需要防止重复处理。当下游服务或第三方接口无法保证同一操作执行多次仍只产生一次效果时，恰好一次的处理语义就更为重要。</p>
<h3 id="part-29">进阶功能<a class="td-heading-self-link" href="#part-29" aria-label="链接到此标题"></a>
</h3>
<p>在本节中，我们简要介绍一些高级功能，例如消息过滤、延迟消息和计划消息。</p>
<h3 id="part-30">如何按消息标签过滤？<a class="td-heading-self-link" href="#part-30" aria-label="链接到此标题"></a>
</h3>
<p>主题是一个包含相同类型的消息的逻辑抽象。然而，一些消费者组可能只想接收某些子类型的消息。例如，订单系统会将与订单相关的所有活动发送到某个主题，但支付系统只关心与结账和退款相关的消息。</p>
<p>一种选择是为支付系统建立一个专门的主题，另一个为订单系统建立一个主题。这种方法很简单，但可能会引发一些担忧。</p>
<p>如果其他系统要求不同的消息子类型怎么办？我们是否需要为每一个消费者请求都建立专门的主题？</p>
<ul>
<li>
<p>在不同主题上保存相同的信息是浪费资源的。</p>
</li>
<li>
<p>每当出现新的消费者需求时，生产者都需要改变，因为生产者和消费者现在已经紧密结合。</p>
</li>
</ul>
<p>因此，我们需要用不同的方法来解决这一要求。幸运的是，消息过滤能帮上忙。</p>
<p>一个简单的消息过滤解决方案是，消费者获取完整的消息集，并在处理过程中过滤掉不必要的消息。这种方法灵活，但会引入不必要的流量，影响系统性能。</p>
<p>更好的解决方案是在 Broker 端过滤消息，让消费者只收到他们关心的消息。实施这一点需要经过细致考虑。如果数据过滤需要数据解密或反序列化，会降低 Broker 的性能。此外，如果消息包含敏感数据，它们不应在消息队列中被读取。</p>
<p>因此，Broker 中的过滤逻辑不应提取消息负载。最好将用于过滤的数据放入消息的元数据中，这样 Broker 就能高效读取。例如，我们可以为每条消息附加一个标签。通过消息标签，Broker 可以过滤该维度中的消息。如果附加了更多标签，消息可以在多个维度进行过滤。因此，标签列表可以支持大部分过滤要求。为了支持更复杂的逻辑，比如数学公式，Broker 需要一个语法解析器或脚本执行器，这对消息队列来说可能过于繁重。</p>
<p>每条消息都附加标签后，消费者可以根据指定的标签订阅消息，如<a href="/design-notes/cases/ch19/#fig-19-35">图 19-35</a> 所示。感兴趣的读者可参考参考资料<a href="/design-notes/cases/ch19/#ref-15">[15]</a>。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-35" data-td-book-kind="fig" data-td-book-num="19-35"><img src="./fig-19-35.webp" alt="Broker 按订阅标签筛选消息" width="1081" height="221" style="width:min(100%,1081px);aspect-ratio:1081/221" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-35</span> <span class="td-fig-caption">Broker 按订阅标签筛选消息</span></figcaption></figure>
<h3 id="part-31">延迟消息与定时消息<a class="td-heading-self-link" href="#part-31" aria-label="链接到此标题"></a>
</h3>
<p>有时你希望延迟向消费者发送消息一段时间。例如，订单创建后 30 分钟内未付款，应立即关闭。延迟验证消息（检查付款是否完成）会立即发送，但 30 分钟后才送达给消费者。当消费者收到消息时，会检查付款状态。如果付款未完成，订单将被关闭。否则，该信息将被忽略。</p>
<p>即时消息可以直接进入目标主题，延迟消息则先放在 Broker 的临时存储中，到期后再送入目标主题。<a href="/design-notes/cases/ch19/#fig-19-36">图 19-36</a> 展示了两条路径。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-19-36" data-td-book-kind="fig" data-td-book-num="19-36"><img src="./fig-19-36.webp" alt="延迟消息暂存到期后才进入可消费的队列" width="714" height="500" style="width:min(100%,714px);aspect-ratio:714/500" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-36</span> <span class="td-fig-caption">延迟消息暂存到期后才进入可消费的队列</span></figcaption></figure>
<p>系统的核心组件包括临时存储和定时功能。</p>
<ul>
<li>
<p>临时存储可以是一个或多个特殊的消息主题。</p>
</li>
<li>
<p>定时机制超出了范围，但以下是两个常见的解决方案：</p>
</li>
<li>
<p>具有预定义延迟级别的专用延迟队列<a href="/design-notes/cases/ch19/#ref-16">[16]</a>。例如，RocketMQ 不支持任意时间精度的延迟消息，但支持具有特定级别的延迟消息。消息延迟等级为 1 秒、5 秒、10 秒、30 秒、1 分钟、2 分钟、3 分钟、4 分钟、6 分钟、8 分钟、9 分钟、10 分钟、20 分钟、30 分钟、1 小时和 2 小时。</p>
</li>
<li>
<p>分层时间轮<a href="/design-notes/cases/ch19/#ref-17">[17]</a>。</p>
</li>
</ul>
<p>定时消息意味着消息应在预定时间送达给消费者。整体设计与延迟消息非常相似。</p>
<h2 id="part-32">第四步　回顾设计<a class="td-heading-self-link" href="#part-32" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们介绍了分布式消息队列的设计，其中包含一些在数据流平台上常见的高级功能。如果面试结束时还有额外时间，以下是一些额外的谈话要点：</p>
<p>协议：它定义了如何在不同节点之间交换信息和传输数据的规则、语法和 API。在分布式消息队列中，协议应能够：</p>
<ul>
<li>
<p>涵盖所有活动，如生产、消费、心跳等。</p>
</li>
<li>
<p>有效传输大容量数据。</p>
</li>
<li>
<p>验证数据的完整性和正确性。</p>
</li>
</ul>
<p>一些流行的协议包括高级消息排队协议（AMQP）<a href="/design-notes/cases/ch19/#ref-18">[18]</a>和 Kafka 协议<a href="/design-notes/cases/ch19/#ref-19">[19]</a>。</p>
<p><strong>消费失败后的重试。</strong> 某条消息处理失败时，怎样隔一段时间再试，又不阻塞后续消息？一种办法是把失败消息送入专用的重试主题，留到稍后处理。</p>
<p><strong>历史数据归档。</strong> 如果日志按时间或容量截断，而消费者还要回放更早的消息，怎么办？可以把历史记录归档到容量更大的 HDFS 或对象存储中。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-33">章节概要<a class="td-heading-self-link" href="#part-33" aria-label="链接到此标题"></a>
</h2>
<figure class="case-diagram word-group branches" id="fig-19-37" data-td-book-kind="fig" data-td-book-num="19-37"><div class="tree-master"><img src="./fig-19-37.webp" alt="分布式消息队列的设计树，从消息模型到交付语义" width="750" height="964" style="width:min(100%,750px);aspect-ratio:750/964" data-td-image-zoom loading="lazy" decoding="async"></div><div class="word-parts"><figure class="case-diagram word-panel" id="fig-19-37a"><img src="./fig-19-37a.webp" alt="第一步　确定消息交付要求" width="558" height="281" style="width:min(100%,558px);aspect-ratio:558/281" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-37a</span> <span class="td-fig-caption">第一步　确定消息交付要求</span></figcaption><p>生产者发送消息，消费者可以按顺序读取，也可能需要重读。先定吞吐量与延迟的目标，再明确扩容、持久化和耐久性要求。</p></figure><figure class="case-diagram word-panel" id="fig-19-37b"><img src="./fig-19-37b.webp" alt="第二步　确定分区与消费者的关系" width="513" height="327" style="width:min(100%,513px);aspect-ratio:513/327" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-37b</span> <span class="td-fig-caption">第二步　确定分区与消费者的关系</span></figcaption><p>比较点对点和发布订阅，再用主题、分区、Broker 和消费者组组织消息流。沿架构分支追踪客户端、消息数据、消费状态、主题元数据和协调服务。</p></figure><figure class="case-diagram word-panel" id="fig-19-37c"><img src="./fig-19-37c.webp" alt="第三步　追踪一条消息的完整生命周期" width="388" height="448" style="width:min(100%,388px);aspect-ratio:388/448" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-37c</span> <span class="td-fig-caption">第三步　追踪一条消息的完整生命周期</span></figcaption><p>先看数据存储、消息结构和批处理，再看生产者路由、推送与拉取、消费者再均衡，以及状态和元数据的保存。最后结合复制、同步副本和扩容，区分至多一次、至少一次和恰好一次。</p></figure><figure class="case-diagram word-panel" id="fig-19-37d"><img src="./fig-19-37d.webp" alt="第四步　回顾交付边界" width="167" height="50" style="width:min(100%,167px);aspect-ratio:167/50" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 19-37d</span> <span class="td-fig-caption">第四步　回顾交付边界</span></figcaption><p>逐一说明写入后何时确认、消费后何时提交进度、节点故障时由谁接手。</p></figure></div><figcaption><span class="td-fig-label">图 19-37</span> <span class="td-fig-caption">分布式消息队列的设计树，从消息模型到交付语义</span></figcaption></figure>
<h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>RabbitMQ 队列长度限制<a href="https://www.rabbitmq.com/docs/maxlength" target="_blank" rel="noopener noreferrer">https://www.rabbitmq.com/docs/maxlength</a></div></li>
<li id="ref-2"><span>[2]</span><div>Apache ZooKeeper 协调服务介绍<a href="https://en.wikipedia.org/wiki/Apache_ZooKeeper" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Apache_ZooKeeper</a></div></li>
<li id="ref-3"><span>[3]</span><div>etcd 分布式键值存储<a href="https://etcd.io/" target="_blank" rel="noopener noreferrer">https://etcd.io/</a></div></li>
<li id="ref-4"><span>[4]</span><div>磁盘与内存访问性能对比<a href="https://deliveryimages.acm.org/10.1145/1570000/1563874/jacobs3.jpg" target="_blank" rel="noopener noreferrer">https://deliveryimages.acm.org/10.1145/1570000/1563874/jacobs3.jpg</a></div></li>
<li id="ref-5"><span>[5]</span><div>循环冗余校验 CRC<a href="https://en.wikipedia.org/wiki/Cyclic_redundancy_check" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Cyclic_redundancy_check</a></div></li>
<li id="ref-6"><span>[6]</span><div>Kafka 对推送与拉取模式的取舍<a href="https://kafka.apache.org/documentation/#design_pull" target="_blank" rel="noopener noreferrer">https://kafka.apache.org/documentation/#design_pull</a></div></li>
<li id="ref-7"><span>[7]</span><div>Kafka 2.0 消费者配置文档<a href="https://kafka.apache.org/20/documentation.html#consumerconfigs" target="_blank" rel="noopener noreferrer">https://kafka.apache.org/20/documentation.html#consumerconfigs</a></div></li>
<li id="ref-8"><span>[8]</span><div>Kafka 如何摆脱对 ZooKeeper 的依赖<a href="https://towardsdatascience.com/kafka-no-longer-requires-zookeeper-ebfbf3862104" target="_blank" rel="noopener noreferrer">https://towardsdatascience.com/kafka-no-longer-requires-zookeeper-ebfbf3862104</a></div></li>
<li id="ref-9"><span>[9]</span><div>Martin Kleppmann《设计数据密集型应用》中的复制章节（2017 年，第 151–197 页）</div></li>
<li id="ref-10"><span>[10]</span><div>Kafka 同步副本集合 ISR<a href="https://www.cloudkarafka.com/docs/dictionary.html" target="_blank" rel="noopener noreferrer">https://www.cloudkarafka.com/docs/dictionary.html</a></div></li>
<li id="ref-11"><span>[11]</span><div>Kafka 就近读取副本的设计提案 KIP-392<a href="https://cwiki.apache.org/confluence/display/KAFKA/KIP-392%3A+Allow+consumers+to+fetch+from+closest+replica" target="_blank" rel="noopener noreferrer">https://cwiki.apache.org/confluence/display/KAFKA/KIP-392%3A+Allow+consumers+to+fetch+from+closest+replica</a></div></li>
<li id="ref-12"><span>[12]</span><div>Kafka 副本的自动化管理<a href="https://www.confluent.io/blog/hands-free-kafka-replication-a-lesson-in-operational-simplicity/" target="_blank" rel="noopener noreferrer">https://www.confluent.io/blog/hands-free-kafka-replication-a-lesson-in-operational-simplicity/</a></div></li>
<li id="ref-13"><span>[13]</span><div>Kafka 的高水位<a href="https://rongxinblog.wordpress.com/2016/07/29/kafka-high-watermark/" target="_blank" rel="noopener noreferrer">https://rongxinblog.wordpress.com/2016/07/29/kafka-high-watermark/</a></div></li>
<li id="ref-14"><span>[14]</span><div>Kafka 集群镜像<a href="https://cwiki.apache.org/confluence/pages/viewpage.action?pageId=27846330" target="_blank" rel="noopener noreferrer">https://cwiki.apache.org/confluence/pages/viewpage.action?pageId=27846330</a></div></li>
<li id="ref-15"><span>[15]</span><div>RocketMQ 消息过滤<a href="https://partners-intl.aliyun.com/help/doc-detail/29543.htm" target="_blank" rel="noopener noreferrer">https://partners-intl.aliyun.com/help/doc-detail/29543.htm</a></div></li>
<li id="ref-16"><span>[16]</span><div>RocketMQ 定时消息和延迟消息<a href="https://partners-intl.aliyun.com/help/doc-detail/43349.htm" target="_blank" rel="noopener noreferrer">https://partners-intl.aliyun.com/help/doc-detail/43349.htm</a></div></li>
<li id="ref-17"><span>[17]</span><div>哈希时间轮与分层时间轮论文<a href="http://www.cs.columbia.edu/~nahum/w6998/papers/sosp87-timing-wheels.pdf" target="_blank" rel="noopener noreferrer">http://www.cs.columbia.edu/~nahum/w6998/papers/sosp87-timing-wheels.pdf</a></div></li>
<li id="ref-18"><span>[18]</span><div>高级消息队列协议 AMQP<a href="https://en.wikipedia.org/wiki/Advanced_Message_Queuing_Protocol" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Advanced_Message_Queuing_Protocol</a></div></li>
<li id="ref-19"><span>[19]</span><div>Kafka 协议指南<a href="https://kafka.apache.org/protocol" target="_blank" rel="noopener noreferrer">https://kafka.apache.org/protocol</a></div></li>
</ol>

</div>


## 一、术语、人物与事件 {#review}

<details class="recall">
<summary>图中的角色 · 6 组</summary>
<div><ul>
<li><strong>生产者</strong>　把事件写入某个主题的程序，例如下单后发送订单消息的服务。</li>
<li><strong>Broker</strong>　接收和保存消息、响应消费者读取请求的服务器。</li>
<li><strong>消费者</strong>　读取并处理事件的程序，例如只关心结账和退款的支付服务。</li>
<li><strong>消费者组</strong>　分工读取同一批消息的消费者集合。其他组可以独立读取这批消息。</li>
<li><strong>组协调器</strong>　在某个 Broker 上处理入组、心跳和分区分配的角色。</li>
<li><strong>控制器</strong>　负责管理集群中各分区副本放置方案的角色。</li>
</ul></div>
</details>

<details class="recall">
<summary>消息与存储 · 7 组</summary>
<div><ul>
<li><strong>主题</strong>　给同类消息起的逻辑名称，例如订单事件。</li>
<li><strong>分区</strong>　主题中的一条独立有序日志，消息写入后获得本分区内的位置。</li>
<li><strong>偏移量</strong>　标记日志中的位置。交接工作时，下一名消费者可以根据已保存的进度接着读。</li>
<li><strong>消息键</strong>　让生产者决定把消息发往哪个分区的字段，可以重复。</li>
<li><strong>WAL</strong>　预写日志，把新记录依次追加到文件末尾。</li>
<li><strong>日志段</strong>　分区日志中的一段文件，避免一份文件持续增长。</li>
<li><strong>CRC</strong>　对比数据传输前后的校验值，用来发现意外的数据损坏。</li>
</ul></div>
</details>

<details class="recall">
<summary>副本与故障 · 6 组</summary>
<div><ul>
<li><strong>主副本</strong>　分区中直接接收生产者写入的那一份。</li>
<li><strong>跟随副本</strong>　从主副本拉取数据，保持另一份副本的节点上的拷贝。</li>
<li><strong>ISR</strong>　被认为仍然跟得上主副本的一组副本。它的成员会随复制进度而变化。</li>
<li><strong>ACK</strong>　生产者等待的写入确认。不同配置决定要等到哪一步才继续。</li>
<li><strong>心跳</strong>　消费者定期发出的在线信号，长时间收不到时协调器会检查成员状态。</li>
<li><strong>再均衡</strong>　重新分配组内成员各自负责的分区，让其他成员接手离开者的任务。</li>
</ul></div>
</details>

<details class="recall">
<summary>投递与重试 · 4 组</summary>
<div><ul>
<li><strong>幂等</strong>　同一笔操作执行多次，业务结果和执行一次相同。</li>
<li><strong>重试主题</strong>　先收下暂时处理失败的消息，过一段时间再取出处理。</li>
<li><strong>时间轮</strong>　把等待触发的任务按时间分到不同槽位，时间推进时处理到期的任务。</li>
<li><strong>消息标签</strong>　随消息附带的筛选信息，让 Broker 不读取业务正文也能挑出匹配的消息。</li>
</ul></div>
</details>

## 二、章节主旨 {#main-idea}

能否重读、怎样保序、要保留多久，决定消息队列的存储结构。分区把写入和读取分散到多台机器，消费者组让不同业务独立维护进度。副本和确认策略决定故障时能保住哪些消息，消费进度的提交时机则决定重试时会不会重复处理。

## 三、按原文顺序梳理的 60 个知识点 {#study-points}

### 为什么要使用消息队列？ {#study-part-1}

[回看译文](#part-1) · [图 19-1](#fig-19-1)
{.study-source}

1. *核心* **异步通信**　生产者把消息交给队列，消费者可以稍后处理，两个服务不必同时完成任务。

2. *支撑* **解耦**　双方分别与消息队列交互，可以独立升级和扩容。

### 消息队列和事件流平台有什么区别？ {#study-part-2}

[回看译文](#part-2)
{.study-source}

1. *核心* **事件流**　在保存期限内，多个消费者能从不同位置重读一段历史。

2. *支撑* **功能边界**　队列也能加入流式能力，设计时要根据是否需要重读和保留数据做取舍。

### 第一步　理解问题，确定设计范围 {#study-part-3}

[回看译文](#part-3)
{.study-source}

1. *核心* **消息约束**　本例使用 KB 级文本消息，保留两周，并允许重读和配置交付语义。

2. *支撑* **顺序要求**　后续设计将顺序保证落在单个分区内。

### 非功能性需求 {#study-part-4}

[回看译文](#part-4)
{.study-source}

1. *核心* **耐久性**　在磁盘上保存消息，并把副本分散到不同节点，降低单节点故障造成的数据风险。

### 如果只设计传统队列，可以简化什么？ {#study-part-5}

[回看译文](#part-5)
{.study-source}

1. *核心* **传统队列**　如果确认后即可移除消息，且无须重放历史，存储和顺序管理可以简化。

### 第二步　提出总体设计并达成共识 {#study-part-6}

[回看译文](#part-6) · [图 19-2](#fig-19-2)
{.study-source}

1. *核心* **生产者**　向队列发送消息的客户端。

2. *支撑* **消费者**　订阅主题并处理消息的客户端。

### 消息投递的两种模型 {#study-part-7}

[回看译文](#part-7) · [图 19-3](#fig-19-3) · [图 19-4](#fig-19-4)
{.study-source}

1. *核心* **点对点**　多个成员竞争一份工作，一条消息交给其中一个成员处理。

2. *支撑* **发布订阅**　不同订阅方各自读取同一条消息，适合多个业务分别使用同一事件。

### 主题、分区和 Broker {#study-part-8}

[回看译文](#part-8) · [图 19-5](#fig-19-5) · [图 19-6](#fig-19-6)
{.study-source}

1. *核心* **主题**　组织一类消息的逻辑名称。

2. *支撑* **分区**　主题拆分后的有序日志，也是读写和并行分配的基本单位。

3. *支撑* **Broker**　实际接收请求、保存分区并把消息交给消费者的服务节点。

### 消费者组如何兼顾并行与顺序？ {#study-part-9}

[回看译文](#part-9) · [图 19-7](#fig-19-7)
{.study-source}

1. *核心* **消费者组**　同组成员分摊分区，不同组分别记录进度。

2. *支撑* **并行上限**　同一组内一个分区同时只交给一名消费者，多出的成员无法增加这个主题的并行度。

### 总体架构 {#study-part-10}

[回看译文](#part-10) · [图 19-8](#fig-19-8)
{.study-source}

1. *核心* **状态存储**　保存消费进度和分区分配结果。

2. *支撑* **元数据存储**　保存主题配置、分区和副本所在节点等信息。

3. *支撑* **协调服务**　帮助集群发现活跃节点并选出控制器。

### 第三步　深入设计 {#study-part-11}

[回看译文](#part-11)
{.study-source}

1. *核心* **吞吐量**　顺序读写、减少数据复制和批处理共同降低处理每条消息的开销。

### 消息数据如何持久化？ {#study-part-12}

[回看译文](#part-12) · [图 19-9](#fig-19-9) · [图 19-10](#fig-19-10)
{.study-source}

1. *核心* **WAL**　只在日志末尾追加新记录，利用磁盘顺序写入能力。

2. *支撑* **日志段**　把不断增长的分区日志分成多个文件，新消息写入当前活动段。

3. *支撑* **页缓存**　操作系统利用空闲内存缓存文件内容，让近期读写减少磁盘访问。

### 消息的数据结构 {#study-part-13}

[回看译文](#part-13)
{.study-source}

1. *核心* **消息键**　同一个键按固定规则选择分区，便于把相关消息排在一起。

2. *支撑* **消息值**　真正交给业务处理的消息内容。

3. *支撑* **偏移量**　一条消息在分区中的位置，和主题、分区一起才能确定具体消息。

4. *支撑* **CRC**　用来检测消息传输或存储时出现的数据错误。

### 批处理如何提高吞吐量？ {#study-part-14}

[回看译文](#part-14)
{.study-source}

1. *核心* **批处理**　把多条消息合成一次读写，摊薄请求和磁盘操作的固定成本。

### 生产者怎样找到目标分区？ {#study-part-15}

[回看译文](#part-15) · [图 19-11](#fig-19-11) · [图 19-12](#fig-19-12) · [图 19-13](#fig-19-13)
{.study-source}

1. *核心* **分区路由**　根据元数据找到目标分区的主副本，生产者可以直接向它发消息。

2. *支撑* **缓冲区**　先在客户端攒一批消息再发送，吞吐量会提高，单条消息可能多等一会儿。

### 消费者从哪里开始读取？ {#study-part-16}

[回看译文](#part-16) · [图 19-14](#fig-19-14)
{.study-source}

1. *核心* **消费进度**　消费者告诉 Broker 要从哪里读，服务器从该位置返回一批消息。

### 由服务端推送，还是由消费者拉取？ {#study-part-17}

[回看译文](#part-17) · [图 19-15](#fig-19-15)
{.study-source}

1. *核心* **推送**　由 Broker 主动发送，响应快，但难以统一适应快慢不同的消费者。

2. *支撑* **拉取**　消费者按自己的处理速度取消息，适合批量读取。

3. *支撑* **长轮询**　暂时没有数据时让请求等待一段时间，减少无效查询。

### 消费者组怎样重新分配分区？ {#study-part-18}

[回看译文](#part-18) · [图 19-16](#fig-19-16) · [图 19-17](#fig-19-17) · [图 19-18](#fig-19-18) · [图 19-19](#fig-19-19) · [图 19-20](#fig-19-20)
{.study-source}

1. *核心* **组协调器**　接收成员心跳、管理成员名单，并把分区分配结果同步给组内成员。

2. *支撑* **再均衡**　成员或分区数量变化时重新决定归属，避免分区无人接管。

3. *支撑* **心跳超时**　主动离组可以直接通知协调器，意外崩溃则要等心跳超时才能发现。

### 消费状态怎样存储？ {#study-part-19}

[回看译文](#part-19) · [图 19-21](#fig-19-21)
{.study-source}

1. *核心* **故障接管**　接手的消费者从已提交的进度继续读取，减少重新处理的范围。

### 元数据存储 {#study-part-20}

[回看译文](#part-20)
{.study-source}

1. *核心* **元数据访问**　主题配置变化不频繁，数据量较小，但各节点需要对配置有一致认识。

### ZooKeeper 在这套设计中的职责 {#study-part-21}

[回看译文](#part-21) · [图 19-22](#fig-19-22)
{.study-source}

1. *核心* **ZooKeeper**　本章用它集中管理配置与协调信息，消息正文仍由 Broker 保存。

### 为什么每个分区需要多个副本？ {#study-part-22}

[回看译文](#part-22) · [图 19-23](#fig-19-23)
{.study-source}

1. *核心* **主副本**　负责接收分区写入，跟随副本从它拉取更新。

2. *支撑* **控制器**　为分区制定副本分布方案，并在 Broker 发生变化后更新方案。

### 同步副本集合（ISR） {#study-part-23}

[回看译文](#part-23) · [图 19-24](#fig-19-24) · [图 19-25](#fig-19-25) · [图 19-26](#fig-19-26) · [图 19-27](#fig-19-27)
{.study-source}

1. *核心* **ISR**　当前满足同步要求的副本集合，复制落后过多的成员会暂时退出。

2. *支撑* **ACK=all**　等待当前同步副本集合确认，受其中最慢的副本影响。

3. *支撑* **ACK=1**　主副本写入后就确认，其他副本追上之前仍有丢失窗口。

4. *支撑* **ACK=0**　生产者不等待写入结果，无法依靠确认获知失败。

### 系统怎样横向扩展？ {#study-part-24}

[回看译文](#part-24)
{.study-source}

1. *核心* **客户端扩容**　生产者可以直接增加实例，消费者扩容还要考虑可供分配的分区数量。

### Broker 故障时怎样恢复副本？ {#study-part-25}

[回看译文](#part-25) · [图 19-28](#fig-19-28)
{.study-source}

1. *核心* **失效恢复**　节点 3 宕机后，控制器先为失去主副本的分区确定新主，再安排新增副本追赶。

### 新增 Broker 时怎样迁移数据？ {#study-part-26}

[回看译文](#part-26) · [图 19-29](#fig-19-29)
{.study-source}

1. *核心* **副本迁移**　让新节点上的副本先同步，追平后再撤掉旧副本，迁移过程中可以暂时多一个副本。

### 调整分区数量 {#study-part-27}

[回看译文](#part-27) · [图 19-30](#fig-19-30) · [图 19-31](#fig-19-31)
{.study-source}

1. *核心* **分区调整**　扩容保留旧数据，缩容先停止向待退役分区写入，等保留期过去再释放空间。

### 消息交付语义 {#study-part-28}

[回看译文](#part-28) · [图 19-32](#fig-19-32) · [图 19-33](#fig-19-33) · [图 19-34](#fig-19-34)
{.study-source}

1. *核心* **至多一次**　允许丢失，避免失败后的重复投递。

2. *支撑* **至少一次**　失败时重试，消费者应能处理同一消息重复到达的情况。

3. *支撑* **恰好一次**　对业务可见的效果只发生一次，需要处理成功和失败重试之间的边界。

### 进阶功能 {#study-part-29}

[回看译文](#part-29)
{.study-source}

1. *核心* **消息扩展**　按标签筛选决定交给谁，定时机制决定什么时候交付。

### 如何按消息标签过滤？ {#study-part-30}

[回看译文](#part-30) · [图 19-35](#fig-19-35)
{.study-source}

1. *核心* **标签过滤**　把筛选条件放进元数据，Broker 无须解析消息正文即可排除无关消息。

### 延迟消息与定时消息 {#study-part-31}

[回看译文](#part-31) · [图 19-36](#fig-19-36)
{.study-source}

1. *核心* **延迟消息**　先暂存，等指定时长过去再交付。例如下单 30 分钟后检查订单是否已付款。

2. *支撑* **定时消息**　直接指定交付时刻，和延迟消息共用相近的暂存与计时机制。

### 第四步　回顾设计 {#study-part-32}

[回看译文](#part-32)
{.study-source}

1. *核心* **重试主题**　把处理失败的消息转到专门的主题，避免阻塞其余消息。

2. *支撑* **历史归档**　需要回放早于保留期的消息时，可以从 HDFS 或对象存储中取回。

## 四、逻辑关系 {#relations}

- 消息键 → 确定分区 → 找到主副本 → 追加日志 → 按 ACK 设置确认

- 消费者变化 → 触发再均衡 → 重新分配分区 → 根据提交进度接续读取

- 节点失效 → 更新副本分布 → 跟随副本追赶 → 恢复冗余

## 五、易混淆点 {#mixups}

- **分区和副本**　分区分担不同数据，副本保存同一分区的多份拷贝。

- **组协调器和集群控制器**　前者协调消费者组，后者管理 Broker 集群的分区和副本分布。

- **写入确认与消费提交**　生产者收到确认说明写入达到约定条件，消费者提交偏移量才表示本组进度发生变化。

- **ACK=all 与恰好一次**　等同步副本确认能改善写入耐久性，业务重试仍有可能重复执行。

## 六、一句话总结 {#takeaway}

用分区扩展吞吐量，用副本和消费进度处理故障。
