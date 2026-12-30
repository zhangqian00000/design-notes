# 第 6 章 · 设计键值存储
# 第 6 章 · 设计键值存储
[ByteByteGo · Design A Key-value Store](https://bytebytego.com/courses/system-design-interview/design-a-key-value-store)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>键值存储，也称为键值数据库，是一种非关系型数据库。每个唯一标识符都作为一个与其关联值的键存储。这种数据配对被称为“键值”对。</p>
<p>在键值对中，键必须唯一，且与键关联的值可以通过键访问。键可以是纯文本或哈希值。出于性能考虑，短键效果更好。钥匙长什么样？以下是一些例子：</p>
<ul>
<li>
<p>纯文本键：“last_logged_in_at”</p>
</li>
<li>
<p>哈希密钥：253DDEC4</p>
</li>
</ul>
<p>键值对中的值可以是字符串、列表、对象等。在键值存储中，该值通常被视为不透明对象，例如 Amazon dynamo <a href="/design-notes/cases/ch6/#ref-1">[1]</a>、Memcached <a href="/design-notes/cases/ch6/#ref-2">[2]</a>、Redis <a href="/design-notes/cases/ch6/#ref-3">[3]</a> 等。</p>
<p>以下是键值存储中的一个数据片段：</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">键</th>
      <th scope="col" style="text-align: left">值</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">145</td>
      <td style="text-align: left">john</td>
    </tr>
    <tr>
      <td style="text-align: left">147</td>
      <td style="text-align: left">bob</td>
    </tr>
    <tr>
      <td style="text-align: left">160</td>
      <td style="text-align: left">julia</td>
    </tr>
  </tbody>
</table>
</div>

<p>表1</p>
<p>在本章中，您将被要求设计一个支持以下操作的键值存储：</p>
<ul>
<li>
<p>插入与“key”相关的“value”</p>
</li>
<li>
<p>获取与“key”相关的“值”</p>
</li>
</ul>
<h2 id="part-2">理解问题并确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>没有完美的设计。每种设计都在读、写和内存使用方面实现了特定的平衡。另一个必须在一致性和可用性之间做出权衡。在本章中，我们将设计一个包含以下特征的键值存储：</p>
<ul>
<li>
<p>键值对的大小很小：小于 10 KB。</p>
</li>
<li>
<p>存储大数据的能力。</p>
</li>
<li>
<p>高可用性：即使在故障发生时，系统也能迅速响应。</p>
</li>
<li>
<p>高可扩展性：系统可扩展以支持大型数据集。</p>
</li>
<li>
<p>自动扩展：服务器的添加/删除应根据流量自动进行。</p>
</li>
<li>
<p>Tunable consistency. 可调一致性。</p>
</li>
<li>
<p>Low latency. 低延迟。</p>
</li>
</ul>
<p>单服务器键值存储</p>
<p>开发一个位于单台服务器上的键值存储非常简单。一种直观的方法是将键值对存储在哈希表中，这样所有内容都能保存在内存中。尽管内存访问很快，但由于空间限制，要将所有内容塞进内存中可能几乎不可能。可以进行两种优化，以便在单台服务器中容纳更多数据：</p>
<ul>
<li>
<p>Data compression 数据压缩</p>
</li>
<li>
<p>只将常用数据存储在内存中，其余存储在磁盘上</p>
</li>
</ul>
<p>即便经过这些优化，单个服务器也能很快达到其容量。支持大数据需要分布式键值存储。</p>
<h2 id="part-4">分布式键值存储<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>分布式键值存储也称为分布式哈希表，它将键值对分配到多个服务器之间。在设计分布式系统时，理解 CAP（一致性、可用性和分区容忍性）定理非常重要。</p>
<p>定理</p>
<p>CAP 定理指出，分布式系统不可能同时提供这三种保证中的超过两项：一致性、可用性和分区容忍度。让我们先确定几个定义。</p>
<p>一致性 ：一致性意味着所有客户端无论连接到哪个节点，都能同时看到相同的数据。</p>
<p>可用性： 可用性意味着任何请求数据的客户端即使部分节点宕机，也会收到响应。</p>
<p>分区容忍： 分区表示两个节点之间的通信中断。分区容忍意味着系统在存在网络分区的情况下仍能继续运行。</p>
<p>CAP 定理指出，必须牺牲其中一个性质，以支持这三个性质中的两个，如<a href="/design-notes/cases/ch6/#fig-6-1">图 6-1</a> 所示。</p>
<figure id="fig-6-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-1">
  <img src="/design-notes/cases/ch6/fig-6-1.svg" alt="CAP 的三个维度及其两两组合" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-1</span> <span class="td-fig-caption">CAP 的三个维度及其两两组合</span></figcaption>
</figure><p>如今，键值存储是根据它们支持的两个 CAP 特性进行分类的：</p>
<p>（一致性与分区容忍）系统 ：CP 键值存储支持一致性和分区容忍，同时牺牲可用性。</p>
<p>（可用性与分区容忍）系统 ：AP 键值存储支持可用性和分区容忍，同时牺牲一致性。</p>
<p>（一致性与可用性）系统 ：CA 键值存储在牺牲分区容差的同时，支持一致性和可用性。由于网络故障不可避免，分布式系统必须容忍网络分区。因此，CA 系统无法在现实应用中存在。</p>
<p>你上面看到的内容主要是定义部分。为了更容易理解，让我们看看一些具体例子。在分布式系统中，数据通常会被复制多次。假设数据复制到三个副本节点上，n1、n2 和 n3，如<a href="/design-notes/cases/ch6/#fig-6-2">图 6-2</a> 所示。</p>
<p>Ideal situation 理想位置</p>
<p>在理想情况下，网络分区永远不会发生。写入 n1 的数据会自动复制到 n2 和 n3。既实现了一致性，也实现了可用性。</p>
<figure id="fig-6-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-2">
  <img src="/design-notes/cases/ch6/fig-6-2.svg" alt="三个节点之间的通信正常" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-2</span> <span class="td-fig-caption">三个节点之间的通信正常</span></figcaption>
</figure><p>现实世界的分布式系统</p>
<p>在分布式系统中，分区无法避免，一旦出现分区，我们必须在一致性和可用性之间做出选择。在<a href="/design-notes/cases/ch6/#fig-6-3">图 6-3</a> 中，n3 下沉，无法与 n1 和 n2 通信。如果客户端将数据写入 n1 或 n2，则数据无法传播到 n3。如果数据写入 n3，但尚未传播到 n1 和 n2，n1 和 n2 的数据就会过时。</p>
<figure id="fig-6-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-3">
  <img src="/design-notes/cases/ch6/fig-6-3.svg" alt="n3 失联，两侧无法同步更新" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-3</span> <span class="td-fig-caption">n3 失联，两侧无法同步更新</span></figcaption>
</figure><p>如果我们选择一致性而非可用性（CP 系统），必须阻止对 n1 和 n2 的所有写入操作，以避免这三个服务器之间的数据不一致，从而导致系统无法使用。银行系统通常有非常高且一致的要求。例如，银行系统显示最新的余额信息至关重要。如果由于网络分区导致不一致，银行系统会在不一致问题解决前返回错误。</p>
<p>然而，如果我们选择可用性而非一致性（AP 系统），系统会持续接受读取，尽管它可能返回过时的数据。对于写入，n1 和 n2 会继续接受写入，当网络分区解析完成时，数据会同步到 n3。</p>
<p>选择适合您用例的 CAP 保证，是构建分布式键值存储的重要一步。你可以和面试官讨论这个问题，并据此设计系统。</p>
<h2 id="part-6">System components 系统组件<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h2>
<p>在本节中，我们将讨论构建键值存储所使用的核心组件和技术：</p>
<ul>
<li>
<p>Data partition 数据分区</p>
</li>
<li>
<p>Data replication 数据复制</p>
</li>
<li>
<p>Consistency 一致性</p>
</li>
<li>
<p>不一致解决</p>
</li>
<li>
<p>Handling failures 处理故障</p>
</li>
<li>
<p>系统架构示意图</p>
</li>
<li>
<p>Write path 写入路径</p>
</li>
<li>
<p>Read path 读取路径</p>
</li>
</ul>
<p>以下内容主要基于三种流行的键值存储系统：Dynamo <a href="/design-notes/cases/ch6/#ref-4">[4]</a>、Cassandra <a href="/design-notes/cases/ch6/#ref-5">[5]</a>和 BigTable <a href="/design-notes/cases/ch6/#ref-6">[6]</a>。</p>
<h3 id="part-7">Data partition 数据分区<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>对于大型应用来说，无法将完整数据集装入单一服务器。实现这一点最简单的方法是将数据拆分成更小的分区，并存储在多个服务器中。在数据划分过程中存在两个挑战：</p>
<ul>
<li>
<p>将数据均匀分布到多台服务器之间。</p>
</li>
<li>
<p>在添加或移除节点时，尽量减少数据流动。</p>
</li>
</ul>
<p>前一章讨论的一致性哈希是解决这些问题的一种极佳方法。让我们重新探讨一下一致性哈希在高层次上是如何工作的。</p>
<ul>
<li>
<p>首先，服务器被放置在哈希环上。在<a href="/design-notes/cases/ch6/#fig-6-4">图 6-4</a> 中，八台服务器（由 s0、s1、&hellip;、s7 表示）放置在哈希环上。</p>
</li>
<li>
<p>接着，将密钥哈希到同一个环上，并在顺时针方向移动时存储在遇到的第一个服务器上。例如，key0 是用这个逻辑存储在 s1 中的。</p>
</li>
</ul>
<figure id="fig-6-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-4">
  <img src="/design-notes/cases/ch6/fig-6-4.svg" alt="沿哈希环从 key0 顺时针找到 s1" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-4</span> <span class="td-fig-caption">沿哈希环从 key0 顺时针找到 s1</span></figcaption>
</figure><p>使用一致哈希来分区数据具有以下优势：</p>
<p>自动扩展： 服务器可根据负载自动添加或移除。</p>
<p>异构性： 服务器的虚拟节点数量与服务器容量成正比。例如，容量较高的服务器会被分配更多的虚拟节点。</p>
<h3 id="part-8">Data replication 数据复制<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>为了实现高可用性和可靠性，数据必须在 N 台服务器上异步复制，其中 N 是一个可配置参数。这些 N 台服务器的选择方式如下：在将密钥映射到哈希环上某一位置后，从该位置顺时针方向行进，并选择环上最早的 N 台服务器来存储数据副本。在<a href="/design-notes/cases/ch6/#fig-6-5">图 6-5</a>（N = 3）中，key0 在 s1、s2 和 s3 处被复制。</p>
<figure id="fig-6-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-5">
  <img src="/design-notes/cases/ch6/fig-6-5.svg" alt="三份副本分别放在 s1、s2 和 s3" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-5</span> <span class="td-fig-caption">三份副本分别放在 s1、s2 和 s3</span></figcaption>
</figure><p>对于虚拟节点，环上的前 N 个节点可能由少于 N 个物理服务器拥有。为避免此问题，我们仅在执行顺时针步道逻辑时选择唯一服务器。</p>
<p>同一数据中心中的节点经常因停电、网络问题、自然灾害等原因同时失效。为了提高可靠性，副本被放置在不同的数据中心，并通过高速网络连接数据中心。</p>
<p>Consistency 一致性</p>
<p>由于数据在多个节点上复制，因此必须在多个副本之间同步。法定人数共识可以保证读写操作的一致性。让我们先定义几个定义。</p>
<p>副本数量</p>
<p>写入法定人数为 W。要将写入操作视为成功，写入操作必须从 W 个副本获得确认。</p>
<p>规模为 R 的读法定人数。要将读取操作视为成功，必须等待至少 R 个副本的响应。</p>
<p>考虑<a href="/design-notes/cases/ch6/#fig-6-6">图 6-6</a> 中 N=3 的示例。</p>
<figure id="fig-6-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-6">
  <img src="/design-notes/cases/ch6/fig-6-6.svg" alt="协调节点向三个副本发送写入，ACK 表示确认" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-6</span> <span class="td-fig-caption">协调节点向三个副本发送写入，ACK 表示确认</span></figcaption>
</figure><p>并不意味着数据写入在同一台服务器上。例如，在<a href="/design-notes/cases/ch6/#fig-6-6">图 6-6</a> 中的配置中，数据在 s0、s1 和 s2 处被复制。W = 1 表示协调者必须至少收到一次确认，写入操作才被视为成功。例如，如果我们从 s1 收到确认，就不必再等待来自 s0 和 s2 的确认。协调者充当客户端与节点之间的代理角色。</p>
<p>和 N 的配置是延迟与一致性之间的典型权衡。如果 W = 1 或 R = 1，则操作会很快返回，因为协调者只需等待任一副本的响应。如果 W 或 R &gt; 1，系统能提供更好的一致性;然而，查询速度会变慢，因为协调者必须等待最慢副本的响应。</p>
<p>如果 W + R &gt; N，则强一致性是有保证的，因为必须至少存在一个重叠节点，并且拥有最新数据以确保一致性。</p>
<p>如何配置 N、W 和 R 以适应我们的使用场景？以下是一些可能的设置：</p>
<p>如果 R = 1 且 W = N，系统就优化为快速读取。</p>
<p>如果 W = 1 且 R = N，系统就为快速写入进行了优化。</p>
<p>如果 W + R &gt; N，则保证强一致性（通常为 N = 3，W = R = 2）。</p>
<p>如果 W + R &lt;= N，则不保证强一致性。</p>
<p>根据需求，我们可以调整 W、R、N 的数值，以达到所需的一致性水平。</p>
<h3 id="part-10">Consistency models 一致性模型<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>一致性模型是设计关键值存储时需要考虑的另一个重要因素。一致性模型定义了数据一致性的程度，存在广泛的相容性模型：</p>
<ul>
<li>
<p>强一致性：任何读取操作都会返回与最新写入数据项结果相对应的值。客户永远不会看到过时的数据。</p>
</li>
<li>
<p>一致性较弱：后续读取操作可能看不到最新值。</p>
</li>
<li>
<p>最终一致性：这是一种弱一致性的具体形式。只要有足够时间，所有更新都会被传播，所有副本都是一致的。</p>
</li>
</ul>
<p>强一致性通常通过强制副本在所有副本都同意当前写入前不接受新的读写来实现。这种方法对于高可用系统来说并不理想，因为它可能会阻断新的操作。Dynamo 和 Cassandra 采用了最终一致性模式，这是我们推荐的键值存储一致性模型。通过并发写入，最终一致性允许不一致的值进入系统，迫使客户端读取这些值进行对应。下一节将解释与版本控制相关的对账工作原理。</p>
<p>不一致解决：版本控制</p>
<p>复制提供高可用性，但会导致副本之间的不一致。版本控制和矢量锁用于解决不一致问题。版本控制意味着将每一次数据修改视为一个新的不可变版本。在讨论版本控制之前，让我们用一个例子来解释不一致是如何发生的：</p>
<p>如<a href="/design-notes/cases/ch6/#fig-6-7">图 6-7</a> 所示，两个副本节点 n1 和 n2 具有相同的值。我们把这个值称为原始值。服务器 1 和服务器 2 在 get（“name”） 操作中获得相同的值。</p>
<figure id="fig-6-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-7">
  <img src="/design-notes/cases/ch6/fig-6-7.svg" alt="两次读取看到相同的初始值 john" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-7</span> <span class="td-fig-caption">两次读取看到相同的初始值 john</span></figcaption>
</figure><p>接着， 服务器 1 将名称更改为“johnSanFrancisco”， 服务器 2 将名称更改为“johnNewYork”，如<a href="/design-notes/cases/ch6/#fig-6-8">图 6-8</a> 所示。这两种变化是同时进行的。现在，我们有冲突的值，分别称为版本 v1 和 v2。</p>
<figure id="fig-6-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-8">
  <img src="/design-notes/cases/ch6/fig-6-8.svg" alt="两次并发写入从同一个版本分叉" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-8</span> <span class="td-fig-caption">两次并发写入从同一个版本分叉</span></figcaption>
</figure><p>在这个例子中，可以忽略原始值，因为修改是基于它进行的。然而，目前尚无明确方法解决后两个版本的冲突。为了解决这个问题，我们需要一个能够检测冲突并调和冲突的版本控制系统。向量时钟是解决这一问题的常用技术。让我们来看看矢量时钟是如何工作的。</p>
<p>矢量时钟是与某个数据项关联的 [服务器，版本] 对。它可用于检查某个版本是否优先、成功或与其他版本冲突。</p>
<p>假设向量时钟由 D（[S1， v1]， [S2， v2]， &hellip;， [Sn， vn]） 表示，其中 D 是一个数据项，v1 是一个版本计数器，而 s1 是一个服务器编号，依此类推。如果数据项 D 写入服务器 Si，系统必须执行以下任务之一。</p>
<ul>
<li>
<p>如果存在 [Si， vi] 则增量 vi。</p>
</li>
<li>
<p>否则，请创建新条目 [Si， 1]。</p>
</li>
</ul>
<p>上述抽象逻辑通过<a href="/design-notes/cases/ch6/#fig-6-9">图 6-9</a>所示的具体例子加以解释。</p>
<figure id="fig-6-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-9">
  <img src="/design-notes/cases/ch6/fig-6-9.svg" alt="从 D1 到 D5 的版本演化，D3 和 D4 分别继承 D2" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-9</span> <span class="td-fig-caption">从 D1 到 D5 的版本演化，D3 和 D4 分别继承 D2</span></figcaption>
</figure><p>客户端向系统写入数据项 D1，写入由服务器 Sx 处理，Sx 现在拥有向量时钟 D1[（Sx， 1）]。</p>
<p>另一个客户端读取最新的 D1，将其更新为 D2，然后写回。D2 是从 D1 衍生出来的，所以它会覆盖 D1。假设写入由同一服务器 Sx 处理，该服务器现在拥有向量时钟 D2（[Sx， 2]））。</p>
<p>另一个客户端读取最新的 D2，更新为 D3，然后再写回。假设写入由服务器 Sy 处理，其向量时钟为 D3（[Sx， 2]， [Sy， 1]））。</p>
<p>另一个客户端读取最新的 D2，更新为 D4，然后写回它。假设写入由服务器 Sz 处理，该服务器现在有 D4（[Sx， 2]， [Sz， 1]））。</p>
<p>当另一个客户端读取 D3 和 D4 时，发现冲突，这是由于数据项 D2 同时被 Sy 和 Sz 修改引起的。冲突由客户端解决，更新后的数据会发送到服务器。假设写入由 Sx 处理，现在 Sx 具有 D5（[Sx， 3]， [Sy， 1]， [Sz， 1]）。 我们稍后会解释如何发现冲突。</p>
<p>利用向量时钟，如果 Y 的向量时钟中每个参与者的版本计数器大于或等于版本 X 的计数器，那么就很容易判断版本 X 是版本 Y 的祖先（即无冲突）。 例如，向量时钟 D（[s0， 1]， [s1， 1]）] 是 D（[s0， 1]， [s1， 2]） 的祖先。因此，没有任何冲突记录。</p>
<p>同样，如果 Y 的向量时钟中存在任何一个计数器小于 X 中对应计数器的计数器，那么你就可以判断，版本 X 是 Y 的兄弟节点（即存在冲突）。例如，以下两个向量时钟表示存在冲突：D（[s0， 1]， [s1， 2]） 和 D（[s0， 2]， [s1， 1]）。</p>
<p>尽管矢量时钟可以解决冲突，但仍有两个显著缺点。首先，向量时钟会给客户端带来复杂性，因为它需要实现冲突解决逻辑。</p>
<p>其次，向量时钟中的 [服务器：版本] 对可能会快速增长。为解决这个问题，我们设定长度阈值，如果超过限制，则移除最早的对。这可能导致调和效率低下，因为无法准确确定后代关系。然而，根据 Dynamo 纸张<a href="/design-notes/cases/ch6/#ref-4">[4]</a>的数据，亚马逊在生产阶段尚未遇到过这一问题;因此，这对大多数公司来说可能是可接受的解决方案。</p>
<h2 id="part-12">Handling failures 处理故障<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h2>
<p>像任何大型大规模系统一样，故障不仅不可避免，而且很常见。处理失败情景非常重要。在本节中，我们首先介绍检测故障的技术。然后，我们会讨论共同的失败解决策略。</p>
<h3 id="part-13">Failure detection 故障检测<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>在分布式系统中，仅仅因为另一台服务器说某台服务器宕机，是不够的。通常，要给服务器做令牌，至少需要两个独立的信息来源。</p>
<p>如<a href="/design-notes/cases/ch6/#fig-6-10">图 6-10</a>所示，全对全多播是一个简单的解决方案。然而，当系统中有许多服务器时，这样做效率较低。</p>
<figure id="fig-6-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-10">
  <img src="/design-notes/cases/ch6/fig-6-10.svg" alt="四个节点两两交换状态" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-10</span> <span class="td-fig-caption">四个节点两两交换状态</span></figcaption>
</figure><p>更好的解决方案是使用去中心化的故障检测方法，比如 gossip 协议。八卦协议的工作方式如下：</p>
<ul>
<li>
<p>每个节点维护一个节点成员列表，其中包含成员 ID 和心跳计数器。</p>
</li>
<li>
<p>每个节点都会定期递增其心跳计数器。</p>
</li>
<li>
<p>每个节点定期向一组随机节点发送心跳，这些节点再传播到另一组节点。</p>
</li>
<li>
<p>一旦节点收到心跳信号，成员列表就会更新为最新信息。</p>
</li>
<li>
<p>如果心跳未超过预先定义的时间增加，则该成员被视为离线。</p>
</li>
</ul>
<figure id="fig-6-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-11">
  <img src="/design-notes/cases/ch6/fig-6-11.svg" alt="s0 的成员表中，s2 的心跳计数长期停在 9908" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-11</span> <span class="td-fig-caption">s0 的成员表中，s2 的心跳计数长期停在 9908</span></figcaption>
</figure><p>如<a href="/design-notes/cases/ch6/#fig-6-11">图 6-11</a>所示：</p>
<ul>
<li>
<p>节点 s0 维护一个节点成员列表，如左侧所示。</p>
</li>
<li>
<p>节点 s0 注意到节点 s2（成员 ID = 2）的心跳计数器长时间未增加。</p>
</li>
<li>
<p>节点 s0 会将包含 s2 信息的心跳发送给一组随机节点。一旦其他节点确认 s2 的心跳计数器长时间未更新，s2 就会被令牌，并将该信息传播给其他节点。</p>
</li>
</ul>
<h3 id="part-14">处理临时故障<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>在通过八卦协议检测到故障后，系统需要部署特定机制以确保可用性。在严格的法定人数方法中，读写操作可以被阻止，如法定人数共识部分所示。</p>
<p>一种称为“马虎法定人数”<a href="/design-notes/cases/ch6/#ref-4">[4]</a>的技术用于提高可用性。系统不强制执行法定人数要求，而是选择前 W 个健康服务器进行写入，选择第一个 R 个健康服务器进行哈希环的读取。离线服务器被忽略。</p>
<p>如果因网络或服务器故障导致服务器不可用，另一台服务器将临时处理请求。当服务器宕机时，更改会被推回以实现数据一致性。这一过程称为提示切换。由于<a href="/design-notes/cases/ch6/#fig-6-12">图 6-12</a> 中 s2 不可用，读写工作暂时由 s3 处理。当 s2 重新上线时，s3 会把数据交还给 s2。</p>
<figure id="fig-6-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-12">
  <img src="/design-notes/cases/ch6/fig-6-12.svg" alt="s2 不可用时由 s3 暂存写入，待恢复后移交" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-12</span> <span class="td-fig-caption">s2 不可用时由 s3 暂存写入，待恢复后移交</span></figcaption>
</figure><h3 id="part-15">处理永久性故障<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>提示切换用于处理临时故障。如果副本永久无法使用怎么办？为应对这种情况，我们实现了一种反熵协议，以保持副本的同步。反熵涉及比较副本上的每块数据，并将每个副本更新到最新版本。默克尔树用于不一致性检测和最小化传输的数据量。</p>
<p>引用自维基百科<a href="/design-notes/cases/ch6/#ref-7">[7]</a>：“哈希树或默克尔树是一种树，其中每个非叶节点都以其子节点的标签或值（叶节点的例）的哈希值令牌。哈希树允许高效且安全地验证大型数据结构的内容。”</p>
<p>假设密钥空间为 1 到 12，以下步骤将展示如何构建 Merkle 树。高亮框表示不一致。</p>
<p>步骤 1：将密钥空间划分为桶（我们示例中为 4 个桶），如<a href="/design-notes/cases/ch6/#fig-6-13">图 6-13</a> 所示。使用桶作为根级节点，以维持树的有限深度。</p>
<figure id="fig-6-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-13">
  <img src="/design-notes/cases/ch6/fig-6-13.svg" alt="两台服务器在第三个桶内的键 8 处存在差异" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-13</span> <span class="td-fig-caption">两台服务器在第三个桶内的键 8 处存在差异</span></figcaption>
</figure><p>步骤 2：桶创建后，使用统一的哈希方法对桶中的每个键进行哈希（见<a href="/design-notes/cases/ch6/#fig-6-14">图 6-14</a>）。</p>
<figure id="fig-6-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-14">
  <img src="/design-notes/cases/ch6/fig-6-14.svg" alt="两侧逐键计算哈希值" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-14</span> <span class="td-fig-caption">两侧逐键计算哈希值</span></figcaption>
</figure><p>步骤 3：每个桶创建一个哈希节点（见<a href="/design-notes/cases/ch6/#fig-6-15">图 6-15</a>）。</p>
<figure id="fig-6-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-15">
  <img src="/design-notes/cases/ch6/fig-6-15.svg" alt="第三个桶的哈希值分别为 8601 和 7975" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-15</span> <span class="td-fig-caption">第三个桶的哈希值分别为 8601 和 7975</span></figcaption>
</figure><p>步骤 4：通过计算子节点的哈希值向上构建树直到根节点（见<a href="/design-notes/cases/ch6/#fig-6-16">图 6-16</a>）。</p>
<figure id="fig-6-16" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-16">
  <img src="/design-notes/cases/ch6/fig-6-16.svg" alt="根哈希不同，沿右侧子树定位到第三个桶" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-16</span> <span class="td-fig-caption">根哈希不同，沿右侧子树定位到第三个桶</span></figcaption>
</figure><p>要比较两棵默克尔树，首先比较根哈希值。如果根哈希匹配，则两台服务器的数据相同。如果根哈希不一致，则先比较左子哈希，然后比较右子哈希。您可以遍历树状结构，找出哪些桶未同步，并仅同步这些桶。</p>
<p>使用默克尔树，需要同步的数据量与两个副本之间的差异成正比，而非它们所包含的数据量。在现实系统中，铲斗尺寸相当大。例如，一种可能的配置是每十亿个密钥有一百万个桶，因此每个桶只包含 1000 个密钥。</p>
<p>处理数据中心宕机</p>
<p>数据中心宕机可能因停电、网络中断、自然灾害等原因而发生。为了构建一个能够应对数据中心宕机的系统，跨多个数据中心复制数据至关重要。即使某个数据中心完全离线，用户仍可通过其他数据中心访问数据。</p>
<h2 id="part-17">系统架构示意图<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h2>
<p>既然我们已经讨论了设计关键值存储时的不同技术考量，现在可以将注意力转向<a href="/design-notes/cases/ch6/#fig-6-17">图 6-17</a>所示的架构图。</p>
<figure id="fig-6-17" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-17">
  <img src="/design-notes/cases/ch6/fig-6-17.svg" alt="客户端经 n6 读写，n6 协调 n0、n1 和 n2" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-17</span> <span class="td-fig-caption">客户端经 n6 读写，n6 协调 n0、n1 和 n2</span></figcaption>
</figure><p>架构的主要特点如下：</p>
<ul>
<li>
<p>客户端通过简单的 API 与键值存储通信：get（key） 和 put（key， value）。</p>
</li>
<li>
<p>协调器是一个节点，充当客户端与键值存储之间的代理。</p>
</li>
<li>
<p>节点通过一致哈希分布在环上。</p>
</li>
<li>
<p>系统完全去中心化，因此新增和移动节点可以实现自动化。</p>
</li>
<li>
<p>数据在多个节点上复制。</p>
</li>
<li>
<p>没有单一故障点，因为每个节点都有相同的职责。</p>
</li>
</ul>
<p>由于设计去中心化，每个节点执行许多任务，如<a href="/design-notes/cases/ch6/#fig-6-18">图 6-18</a>所示。</p>
<figure id="fig-6-18" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-18">
  <img src="/design-notes/cases/ch6/fig-6-18.svg" alt="每个节点都承担接口、复制、存储和故障处理等职责" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-18</span> <span class="td-fig-caption">每个节点都承担接口、复制、存储和故障处理等职责</span></figcaption>
</figure><h3 id="part-18">Write path 写入路径<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch6/#fig-6-19">图 6-19</a> 解释了写入请求被指向特定节点后会发生什么。请注意，所提议的写/读路径设计主要基于 Cassandra <a href="/design-notes/cases/ch6/#ref-8">[8]</a> 的架构。</p>
<figure id="fig-6-19" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-19">
  <img src="/design-notes/cases/ch6/fig-6-19.svg" alt="先追加提交日志，再更新内存，达到阈值后刷盘" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-19</span> <span class="td-fig-caption">先追加提交日志，再更新内存，达到阈值后刷盘</span></figcaption>
</figure><p>写入请求被持久化在提交日志文件上。</p>
<p>数据被保存在内存缓存中。</p>
<p>当内存缓存满或达到预定义阈值时，数据会被刷新到磁盘上的可 SST 级<a href="/design-notes/cases/ch6/#ref-9">[9]</a>。注意：排序字符串表（SSTable）是包含&lt;键、值&gt;对的排序列表。对于有兴趣进一步了解 SSTable 的读者，请参阅参考资料<a href="/design-notes/cases/ch6/#ref-9">[9]</a>。</p>
<h3 id="part-19">Read path 读取路径<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h3>
<p>当读取请求被指向某个特定节点后，它首先检查数据是否存在于内存缓存中。如果是这样，数据会如<a href="/design-notes/cases/ch6/#fig-6-20">图 6-20</a>所示返回给客户端。</p>
<figure id="fig-6-20" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-20">
  <img src="/design-notes/cases/ch6/fig-6-20.svg" alt="内存命中，直接返回结果" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-20</span> <span class="td-fig-caption">内存命中，直接返回结果</span></figcaption>
</figure><p>如果数据不在内存中，则会从磁盘中检索数据。我们需要一种高效的方法来查明哪个 SSTable 包含密钥。布隆滤波器<a href="/design-notes/cases/ch6/#ref-10">[10]</a>常用于解决这个问题。</p>
<p>当数据不在内存中时，读取路径如<a href="/design-notes/cases/ch6/#fig-6-21">图 6-21</a>所示。</p>
<figure id="fig-6-21" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-21">
  <img src="/design-notes/cases/ch6/fig-6-21.svg" alt="内存未命中，借助布隆过滤器筛选候选 SSTable" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-21</span> <span class="td-fig-caption">内存未命中，借助布隆过滤器筛选候选 SSTable</span></figcaption>
</figure><p>系统首先检查数据是否在内存中。如果没有，就进入第二步。</p>
<p>如果数据不在内存中，系统会检查光晕过滤器。</p>
<p>用于确定哪些 SSTable 可能包含密钥。</p>
<p>返回数据集的结果。</p>
<p>数据集的结果返回给客户端。</p>
<h2 id="references">Summary 摘要<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<p>本章涵盖许多概念和技巧。为了让你回忆一下，下表总结了分布式键值存储所采用的功能及其相应技术。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">目标或问题</th>
      <th scope="col" style="text-align: left">采用的技术</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">海量数据</td>
      <td style="text-align: left">用一致性哈希分散负载</td>
    </tr>
    <tr>
      <td style="text-align: left">读高可用</td>
      <td style="text-align: left">复制与多数据中心部署</td>
    </tr>
    <tr>
      <td style="text-align: left">写高可用</td>
      <td style="text-align: left">版本控制与向量时钟</td>
    </tr>
    <tr>
      <td style="text-align: left">数据分区</td>
      <td style="text-align: left">一致性哈希</td>
    </tr>
    <tr>
      <td style="text-align: left">渐进扩容</td>
      <td style="text-align: left">一致性哈希</td>
    </tr>
    <tr>
      <td style="text-align: left">机器配置不同</td>
      <td style="text-align: left">一致性哈希与虚拟节点</td>
    </tr>
    <tr>
      <td style="text-align: left">可调一致性</td>
      <td style="text-align: left">法定数量机制</td>
    </tr>
    <tr>
      <td style="text-align: left">临时故障</td>
      <td style="text-align: left">宽松法定数量和提示移交</td>
    </tr>
    <tr>
      <td style="text-align: left">永久故障</td>
      <td style="text-align: left">Merkle 树</td>
    </tr>
    <tr>
      <td style="text-align: left">机房故障</td>
      <td style="text-align: left">跨数据中心复制</td>
    </tr>
  </tbody>
</table>
</div>

<p>表2</p>
<p>Reference materials 参考材料</p>
<p>亚马逊高可用性的关键值存储：</p>
<p>卡珊德拉：https://cassandra.apache.org/</p>
<p>结构化数据分布式存储系统：</p>
<p>树：https://en.wikipedia.org/wiki/Merkle_tree</p>
<p>建筑：https://cassandra.apache.org/doc/latest/architecture/</p>
<p>布隆过滤器 <a href="https://en.wikipedia.org/wiki/Bloom_filter">https://en.wikipedia.org/wiki/Bloom_filter</a></p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>数据放在哪里 · 5 组</summary>
  <div><ul>
<li><strong>键值对</strong>　一个唯一标识和它指向的数据。</li>
<li><strong>哈希表</strong>　通过键计算查找位置的结构。</li>
<li><strong>分区</strong>　将整体数据拆成若干部分。</li>
<li><strong>副本</strong>　同一数据保存在不同节点上的拷贝。</li>
<li><strong>虚拟节点</strong>　一台机器在哈希环上对应的逻辑位置。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>副本之间如何协作 · 7 组</summary>
  <div><ul>
<li><strong>网络分区</strong>　节点之间的通信中断。</li>
<li><strong>协调节点</strong>　代客户端联系副本并收集响应。</li>
<li><strong>Quorum</strong>　操作成功需要达到的响应门槛。</li>
<li><strong>向量时钟</strong>　各节点的版本计数集合。</li>
<li><strong>Gossip</strong>　通过随机节点接力传播状态的协议。</li>
<li><strong>反熵</strong>　检查副本差异并执行修复的过程。</li>
<li><strong>Merkle树</strong>　逐层汇总子节点哈希的树。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>单机读写 · 3 组</summary>
  <div><ul>
<li><strong>提交日志</strong>　持久记录写入请求的文件。</li>
<li><strong>SSTable</strong>　按键排序的磁盘表。</li>
<li><strong>布隆过滤器</strong>　用很少的空间判断某个键是否可能存在。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

单机哈希表查询很快，容量却受内存限制。把键分散到多台机器后，要决定每个键存在哪些节点、读写要等几份响应，以及副本失联时怎样继续工作。向量时钟记录版本的先后，反熵修复让副本逐渐收敛。最后沿着一次写入和一次读取，看看日志、内存和磁盘怎样配合。

## 三、按原文顺序梳理的 57 个知识点 {#study-points}

### 键值对与操作 {#study-part-1}

[回看译文](#part-1) · [表 6-1](#tbl-6-1)
{.study-source}

1. *核心* **键的唯一性**　同一个键确定要访问的数据项。
2. *核心* **接口**　读与写都以键为入口。
3. *支撑* **值的边界**　存储层可以不解释对象内部的字段。
4. *背景* **示例数据**　用 147 查询可以得到 bob。

### 理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

5. *核心* **单条与总量**　单条数据小于 10 KB，全部数据仍可能超出单机容量。
6. *支撑* **弹性**　根据流量增减机器。
7. *支撑* **可调性**　允许业务选择不同的一致性级别。

### 单机键值存储 {#study-part-3}

[回看译文](#part-3)
{.study-source}

8. *支撑* **压缩**　减少每项占用的空间。
9. *支撑* **冷热分层**　把有限的内存留给常用数据。

### 分布式键值存储与 CAP {#study-part-4}

[回看译文](#part-4) · [图 6-1](#fig-6-1)
{.study-source}

10. *核心* **分区期间**　节点失联时必须决定能否接受过期读。
11. *核心* **CP**　可以拒绝一部分操作来保护一致性。
12. *核心* **AP**　继续服务可能让不同客户端看到不同版本。
13. *支撑* **CA**　的前提 不能靠假设网络永远正常来应对故障。

### 三个副本的例子 {#study-part-5}

[回看译文](#part-5) · [图 6-2](#fig-6-2) · [图 6-3](#fig-6-3)
{.study-source}

14. *背景* **银行余额**　无法确认余额时可先返回错误。
15. *支撑* **双向滞后**　隔离两侧都有可能缺少对方最后的写入。
16. *支撑* **恢复时机**　AP 方案在网络恢复后补齐数据。

### 数据分区 {#study-part-7}

[回看译文](#part-7) · [图 6-4](#fig-6-4)
{.study-source}

17. *核心* **分区目标**　同时考虑负载分布与迁移量。
18. *核心* **查找规则**　顺时针选择第一台服务器。
19. *支撑* **异构机器**　按容量分配虚拟节点。

### 数据复制 {#study-part-8}

[回看译文](#part-8) · [图 6-5](#fig-6-5)
{.study-source}

20. *核心* **副本因子**　N 规定数据要放到多少台不同的机器上。
21. *支撑* **物理去重**　多个虚拟节点可能共用一台机器。
22. *支撑* **故障隔离**　跨机房复制降低同一地点故障的影响。

### 读写需要多少份确认 {#study-part-9}

[回看译文](#part-9) · [图 6-6](#fig-6-6)
{.study-source}

23. *核心* **写门槛**　W 决定何时可以报告写成功。
24. *核心* **读门槛**　R 决定读操作至少等到几份响应。
25. *核心* **交集条件**　两个集合的大小之和超过副本总数时必有重叠。
26. *支撑* **低延迟读**　让写操作等待全部副本。
27. *支撑* **低延迟写**　把等待成本移到读取一侧。
28. *背景* **三副本实例**　三份里写两份、读两份至少重叠一份。

### 一致性模型 {#study-part-10}

[回看译文](#part-10)
{.study-source}

29. *核心* **强一致性**　已完成的写入应能被后续读取观察到。
30. *核心* **最终一致性**　更新传播完毕后副本收敛。
31. *支撑* **代价**　等待所有副本可能阻塞后续请求。

### 用版本解决不一致 {#study-part-11}

[回看译文](#part-11) · [图 6-7](#fig-6-7) · [图 6-8](#fig-6-8) · [图 6-9](#fig-6-9)
{.study-source}

32. *核心* **版本控制**　每次修改产生一个不可变版本。
33. *核心* **写入计数**　已有节点递增，新节点从 1 开始。
34. *核心* **祖先判定**　一个向量逐项不大于另一个且至少一项较小。
35. *核心* **并发判定**　两个方向都存在领先分量。
36. *支撑* **合并**　写回的新版本继承两条分支的计数。
37. *支撑* **截断**　删除早期条目可能丢失因果信息。
38. *背景* **D3**　与 D4 两次修改都基于 D2。

### 故障检测 {#study-part-13}

[回看译文](#part-13) · [图 6-10](#fig-6-10) · [图 6-11](#fig-6-11)
{.study-source}

39. *核心* **交叉确认**　结合多个独立观察判断节点状态。
40. *核心* **Gossip**　随机选取少量节点逐轮传播信息。
41. *支撑* **心跳超时**　判断依据是计数是否在规定时间内增长。

### 临时故障 {#study-part-14}

[回看译文](#part-14) · [图 6-12](#fig-6-12)
{.study-source}

42. *核心* **临时替代**　沿环跳过不可用的副本。
43. *核心* **提示移交**　原节点恢复后把代管变更送回。

### 永久故障 {#study-part-15}

[回看译文](#part-15) · [图 6-13](#fig-6-13) · [图 6-14](#fig-6-14) · [图 6-15](#fig-6-15) · [图 6-16](#fig-6-16)
{.study-source}

44. *核心* **反熵**　对比并修复副本差异。
45. *核心* **构树方向**　从每个桶向上逐层汇总。
46. *核心* **比较方向**　从根向下排除相同的分支。
47. *支撑* **传输粒度**　只同步不一致的桶。
48. *背景* **分桶示例**　十亿个键分到一百万个桶，平均每桶一千个键。

### 数据中心故障 {#study-part-16}

[回看译文](#part-16)
{.study-source}

49. *核心* **异地副本**　整个机房失效时仍有可访问的数据。

### 系统架构 {#study-part-17}

[回看译文](#part-17) · [图 6-17](#fig-6-17) · [图 6-18](#fig-6-18)
{.study-source}

50. *核心* **协调角色**　由存储节点代理一次请求。
51. *核心* **对等架构**　各节点具备相同职责，便于自动增减。

### 写入路径 {#study-part-18}

[回看译文](#part-18) · [图 6-19](#fig-6-19)
{.study-source}

52. *核心* **日志先行**　写入先持久化到提交日志。
53. *核心* **内存更新**　工作集暂存在内存中。
54. *支撑* **刷盘时机**　达到阈值后形成有序磁盘文件。

### 读取路径 {#study-part-19}

[回看译文](#part-19) · [图 6-20](#fig-6-20) · [图 6-21](#fig-6-21)
{.study-source}

55. *核心* **读取顺序**　内存命中时跳过磁盘查找。
56. *核心* **候选过滤**　过滤器排除不可能包含该键的文件。
57. *支撑* **结果确认**　仍需读取候选文件才能得到值。

## 四、逻辑关系 {#relations}

- 单机容量不足 `--因果-->` 分区 `--递进-->` 一致性哈希
- 复制 `--因果-->` 多版本并存 `--递进-->` 向量时钟检测分支
- 严格法定数量 `--对比-->` 跳过失效机器的宽松法定数量
- 临时失联 `--因果-->` 提示移交 `--并列-->` 永久失效时的反熵修复
- 内存未命中 `--因果-->` 筛选 SSTable `--递进-->` 读取候选文件

## 五、易混淆点 {#mixups}

1. **W 等于 1 就只写一台吗？** 协调节点可以同时发给三台，只需等到其中一台确认。
2. **读写集合相交一定能解决并发冲突吗？** 交集提供接触已写副本的机会，版本比较和冲突处理仍要另行设计。
3. **出现一个更小的计数就一定并发吗？** 还要看反方向，两个向量各有领先项才不可比较。
4. **三个虚拟节点能扛住三台机器故障吗？** 它们可能都在同一台物理机上。
5. **Merkle 树和布隆过滤器都用来找键吗？** 前者定位副本差异，后者筛选可能含键的文件。
6. **提示移交和反熵什么时候用？** 前者处理临时代管，后者通过比对修复已经出现的差异。

## 六、一句话总结 {#takeaway}

用哈希环分配数据，用副本容错，用版本和修复机制处理分歧。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
