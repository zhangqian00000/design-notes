# 第 6 章 · 设计键值存储
# 第 6 章 · 设计键值存储
[ByteByteGo · Design A Key-value Store](https://bytebytego.com/courses/system-design-interview/design-a-key-value-store)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h2 id="part-1">用键找到对应的值<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h2>
<p>键值存储，也称为键值数据库，是一种非关系型数据库。每个唯一标识符都作为一个与其关联值的键存储。这种数据配对被称为“键值”对。</p>
<p>在键值对中，键必须唯一，且与键关联的值可以通过键访问。键可以是纯文本或哈希值。出于性能考虑，短键效果更好。键长什么样？以下是一些例子：</p>
<ul>
<li>
<p>纯文本键：“last_logged_in_at”</p>
</li>
<li>
<p>哈希键：253DDEC4</p>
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

<p id="tbl-6-1" class="guide-table-caption"><strong>表 6-1</strong>　键和值的示例</p>
<p>本章要设计的系统对外提供两种操作。调用 <code>put(key, value)</code> 时，把值存到指定的键下。以后只要调用 <code>get(key)</code>，就能根据这个键把对应的值取回来。</p>
<h2 id="part-2">理解问题并确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>没有完美的设计。每种设计都在读、写和内存使用方面实现了特定的平衡。另一个必须在一致性和可用性之间做出权衡。在本章中，我们将设计一个包含以下特征的键值存储：</p>
<ul>
<li><strong>容量和延迟。</strong> 每个键值对都小于 10 KB，但总量可能很大。系统要装得下这些数据，也要能快速完成一次读写。</li>
<li><strong>可用性和一致性。</strong> 即使某些节点发生故障，系统仍应尽量提供服务。不同应用对新旧数据的容忍程度不同，所以一致性级别要能调整。</li>
<li><strong>扩容能力。</strong> 数据集不断增大时，系统应能横向扩展，并根据流量变化自动增减节点。</li>
</ul>
<h2 id="part-3">单台服务器能存下多少数据？<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h2>
<p>开发一个位于单台服务器上的键值存储非常简单。一种直观的方法是将键值对存储在哈希表中，这样所有内容都能保存在内存中。尽管内存访问很快，但由于空间限制，要将所有内容塞进内存中可能几乎不可能。可以进行两种优化，以便在单台服务器中容纳更多数据：</p>
<ul>
<li>
<p>对数据进行压缩，减少每条记录占用的空间。</p>
</li>
<li>
<p>只将常用数据存储在内存中，其余存储在磁盘上</p>
</li>
</ul>
<p>即便经过这些优化，单个服务器也能很快达到其容量。支持大数据需要分布式键值存储。</p>
<h2 id="part-4">分布式键值存储<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>分布式键值存储也称为分布式哈希表，它将键值对分配到多个服务器之间。在设计分布式系统时，理解 CAP（一致性、可用性和分区容忍性）定理非常重要。</p>
<h3 id="网络中断时cap-定理意味着什么">网络中断时，CAP 定理意味着什么？<a class="td-heading-self-link" href="#%e7%bd%91%e7%bb%9c%e4%b8%ad%e6%96%ad%e6%97%b6cap-%e5%ae%9a%e7%90%86%e6%84%8f%e5%91%b3%e7%9d%80%e4%bb%80%e4%b9%88" aria-label="链接到此标题"></a>
</h3>
<p>先想象两台原本可以相互复制数据的服务器。现在它们都在运行，却收不到对方的消息。为了看清这会给读写带来什么影响，需要区分三个概念。</p>
<ul>
<li><strong>一致性（C）</strong>　一次写入成功后，无论下一次读取落在哪台机器上，都应该读到这次写入的值或更新的值。</li>
<li><strong>可用性（A）</strong>　即使部分节点发生故障，收到请求的正常节点仍要给出有效的操作结果。</li>
<li><strong>分区容忍性（P）</strong>　节点之间的通信可能中断，系统需要在这种网络分区下继续按约定工作。</li>
</ul>
<p><a href="/design-notes/cases/ch6/#fig-6-1">图 6-1</a> 展示了三者的关系。<strong>出现网络分区时</strong>，一端刚完成的写入可能还没到另一端。另一端如果必须立即回答，就可能给出旧值。若它要保证读到最新值，就可能只能拒绝或等待。CAP 定理指出，此时无法同时保证上述一致性和可用性。</p>
<figure id="fig-6-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-1">
  <img src="/design-notes/cases/ch6/fig-6-1.svg" style="aspect-ratio:auto 620 / 455" alt="CAP 的三个维度及其两两组合" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-1</span> <span class="td-fig-caption">CAP 的三个维度及其两两组合</span></figcaption>
</figure><p>因此，讨论键值存储的取舍时，通常会见到以下三种组合。</p>
<ul>
<li><strong>CP</strong> 保留一致性和分区容忍性。无法确认最新状态的节点可能暂时停止服务。</li>
<li><strong>AP</strong> 保留可用性和分区容忍性。各节点继续响应，允许它们暂时读到不同的值。</li>
<li><strong>CA</strong> 可以在没有网络分区的前提下同时提供一致性和可用性。真实分布式系统难以排除网络故障，因而还必须说明分区真正发生时会怎样处理。</li>
</ul>
<p>你上面看到的内容主要是定义部分。为了更容易理解，让我们看看一些具体例子。在分布式系统中，数据通常会被复制多次。假设数据复制到三个副本节点上，n1、n2 和 n3，如<a href="/design-notes/cases/ch6/#fig-6-2">图 6-2</a> 所示。</p>
<h4 id="part-5">三个副本都能正常通信时<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h4>
<p>在理想情况下，网络分区永远不会发生。写入 n1 的数据会自动复制到 n2 和 n3。既实现了一致性，也实现了可用性。</p>
<figure id="fig-6-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-2">
  <img src="/design-notes/cases/ch6/fig-6-2.svg" style="aspect-ratio:auto 592 / 368" alt="三个节点之间的通信正常" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-2</span> <span class="td-fig-caption">三个节点之间的通信正常</span></figcaption>
</figure><h4 id="如果副本之间失去联系">如果副本之间失去联系<a class="td-heading-self-link" href="#%e5%a6%82%e6%9e%9c%e5%89%af%e6%9c%ac%e4%b9%8b%e9%97%b4%e5%a4%b1%e5%8e%bb%e8%81%94%e7%b3%bb" aria-label="链接到此标题"></a>
</h4>
<p>在<a href="/design-notes/cases/ch6/#fig-6-3">图 6-3</a> 中，n3 与 n1、n2 失去了联系。此时写入 n1 或 n2 的新值无法传到 n3。反过来，如果更新刚写到 n3 就发生了分区，n1 和 n2 看到的也可能是旧值。</p>
<figure id="fig-6-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-3">
  <img src="/design-notes/cases/ch6/fig-6-3.svg" style="aspect-ratio:auto 592 / 368" alt="n3 失联，两侧无法同步更新" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-3</span> <span class="td-fig-caption">n3 失联，两侧无法同步更新</span></figcaption>
</figure><p><strong>优先保证一致性（CP）。</strong> 在图中这个要求三份副本同步的例子里，n1 和 n2 无法联系 n3 时只能暂停写入，以免各自保存不同的版本。比如查银行账户余额，如果系统无法确认手里的是最新记录，可以暂时返回错误，直到能够确认数据一致。</p>
<p><strong>优先保证可用性（AP）。</strong> 分区期间仍然接受读取，代价是可能返回旧数据。n1 和 n2 也可以继续接受写入。等通信恢复，再把这段时间的更新同步到 n3。</p>
<p>选择适合你用例的 CAP 保证，是构建分布式键值存储的重要一步。你可以和面试官讨论这个问题，并据此设计系统。</p>
<h2 id="part-6">系统组件<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h2>
<p>接下来按一次读写会遇到的问题依次讨论。先用<strong>数据分区</strong>确定键放在哪台机器上，再用<strong>数据复制</strong>避免只保留一份。一旦有了多份副本，就要决定读写需要多少次确认、怎样保证一致性，以及出现不同版本时怎样解决冲突。</p>
<p>在此基础上，我们还要讨论如何发现和处理故障。最后把这些机制放回同一张架构图，分别走一遍写入路径和读取路径。</p>
<p>以下内容主要基于三种流行的键值存储系统：Dynamo <a href="/design-notes/cases/ch6/#ref-4">[4]</a>、Cassandra <a href="/design-notes/cases/ch6/#ref-5">[5]</a>和 BigTable <a href="/design-notes/cases/ch6/#ref-6">[6]</a>。</p>
<h3 id="part-7">数据分区<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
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
<p>接着，将键哈希到同一个环上，并在顺时针方向移动时存储在遇到的第一个服务器上。例如，key0 是用这个逻辑存储在 s1 中的。</p>
</li>
</ul>
<figure id="fig-6-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-4">
  <img src="/design-notes/cases/ch6/fig-6-4.svg" style="aspect-ratio:auto 560 / 494" alt="沿哈希环从 key0 顺时针找到 s1" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-4</span> <span class="td-fig-caption">沿哈希环从 key0 顺时针找到 s1</span></figcaption>
</figure><p>使用一致性哈希来分区数据具有以下优势：</p>
<p>自动扩展：服务器可根据负载自动添加或移除。</p>
<p>异构性：服务器的虚拟节点数量与服务器容量成正比。例如，容量较高的服务器会被分配更多的虚拟节点。</p>
<h3 id="part-8">数据复制<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>为了实现高可用性和可靠性，数据必须在 N 台服务器上异步复制，其中 N 是一个可配置参数。这些 N 台服务器的选择方式如下：在将键映射到哈希环上某一位置后，从该位置顺时针方向行进，并选择环上最早的 N 台服务器来存储数据副本。在<a href="/design-notes/cases/ch6/#fig-6-5">图 6-5</a>（N = 3）中，key0 在 s1、s2 和 s3 处被复制。</p>
<figure id="fig-6-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-5">
  <img src="/design-notes/cases/ch6/fig-6-5.svg" style="aspect-ratio:auto 560 / 494" alt="三份副本分别放在 s1、s2 和 s3" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-5</span> <span class="td-fig-caption">三份副本分别放在 s1、s2 和 s3</span></figcaption>
</figure><p>对于虚拟节点，环上的前 N 个节点可能由少于 N 个物理服务器拥有。为避免此问题，我们仅在执行顺时针步道逻辑时选择唯一服务器。</p>
<p>同一数据中心中的节点经常因停电、网络问题、自然灾害等原因同时失效。为了提高可靠性，副本被放置在不同的数据中心，并通过高速网络连接数据中心。</p>
<h3 id="part-9">读写需要等多少个副本确认？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>同一份数据复制到多台机器后，一个请求要等到什么时候才能返回？把负责转发请求、收集确认的节点称为<strong>协调器</strong>。协调器做决定时，需要区分三个数字。</p>
<ul>
<li><strong>N</strong> 是一个键的副本总数。</li>
<li><strong>W</strong> 是写入成功前至少要收到的副本确认数。</li>
<li><strong>R</strong> 是返回读取结果前至少要等到的副本响应数。</li>
</ul>
<p>达到规定的最少响应数，称为达到法定人数（quorum）。先看<a href="/design-notes/cases/ch6/#fig-6-6">图 6-6</a> 中 N = 3 的例子。</p>
<figure id="fig-6-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-6">
  <img src="/design-notes/cases/ch6/fig-6-6.svg" style="aspect-ratio:auto 912 / 514" alt="协调节点向三个副本发送写入，ACK 表示确认" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-6</span> <span class="td-fig-caption">协调节点向三个副本发送写入，ACK 表示确认</span></figcaption>
</figure><p>三份副本分别在 s0、s1 和 s2 上。设置 <strong>W = 1</strong> 时，只要 s1 确认写入，协调器就可以告诉客户端写入成功，无须等到 s0 和 s2 都回复。这里的 1 指必须等到的确认数，系统仍然会向其他副本复制数据。</p>
<p>如果接下来的读取只问 s0，而 s0 还没收到新值，就可能读到旧数据。把 W 和 R 都调成 2 会怎样？假设 s0、s1 已经确认写入，读取时即使选了 s1、s2，也会通过 s1 遇到刚写入的版本。</p>
<p>在固定的 N 个副本中，<strong>W + R &gt; N</strong> 保证读集合与已确认的写集合至少有一个交点。这解释了为什么常用 N = 3、W = R = 2。要把正确版本返回给客户端，还需要能比较版本，并妥善处理并发写入。若 W + R ≤ N，两个集合就可能完全错开。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col">设置</th>
      <th scope="col">等待哪些响应</th>
      <th scope="col">适合的取舍</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>R = 1，W = N</td>
      <td>写入等全部副本，读取只等一个</td>
      <td>优先降低读取延迟</td>
    </tr>
    <tr>
      <td>W = 1，R = N</td>
      <td>写入只等一个，读取等全部副本</td>
      <td>优先降低写入延迟</td>
    </tr>
    <tr>
      <td>N = 3，W = R = 2</td>
      <td>读写各等两个，集合必有交点</td>
      <td>分摊读写的等待成本</td>
    </tr>
  </tbody>
</table>
</div>

<p>需要的确认越多，就越可能等到响应较慢的副本。可以根据业务需要调整 N、W 和 R，平衡延迟与一致性要求。</p>
<h3 id="part-10">一致性模型<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>一致性模型是设计键值存储时需要考虑的另一个重要因素。一致性模型定义了数据一致性的程度，存在广泛的相容性模型：</p>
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
<p>如果要求所有副本先就一次写入达成一致，然后才允许新的读写，部分副本失联时就可能挡住后续操作。对于强调可用性的键值存储，这是需要认真权衡的代价。</p>
<p>参考 Dynamo 和 Cassandra 的做法，本例选择最终一致性。并发更新可能让不同副本暂时保留同一个键的不同版本。客户端读取时需要先判断它们是否冲突，再根据业务含义合并。下一节就用一条记录说明怎样作出这个判断。</p>
<h3 id="part-11">副本内容不一致时，怎样利用版本解决冲突？<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>复制提供高可用性，但会导致副本之间的不一致。版本控制和矢量锁用于解决不一致问题。版本控制意味着将每一次数据修改视为一个新的不可变版本。在讨论版本控制之前，让我们用一个例子来解释不一致是如何发生的：</p>
<p>如<a href="/design-notes/cases/ch6/#fig-6-7">图 6-7</a> 所示，两个副本节点 n1 和 n2 具有相同的值。我们把这个值称为原始值。服务器 1 和服务器 2 在 get（“name”） 操作中获得相同的值。</p>
<figure id="fig-6-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-7">
  <img src="/design-notes/cases/ch6/fig-6-7.svg" style="aspect-ratio:auto 820 / 306" alt="两次读取看到相同的初始值 john" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-7</span> <span class="td-fig-caption">两次读取看到相同的初始值 john</span></figcaption>
</figure><p>接着， 服务器 1 将名称更改为“johnSanFrancisco”， 服务器 2 将名称更改为“johnNewYork”，如<a href="/design-notes/cases/ch6/#fig-6-8">图 6-8</a> 所示。这两种变化是同时进行的。现在，我们有冲突的值，分别称为版本 v1 和 v2。</p>
<figure id="fig-6-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-8">
  <img src="/design-notes/cases/ch6/fig-6-8.svg" style="aspect-ratio:auto 820 / 306" alt="两次并发写入从同一个版本分叉" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-8</span> <span class="td-fig-caption">两次并发写入从同一个版本分叉</span></figcaption>
</figure><p>在这个例子中，可以忽略原始值，因为修改是基于它进行的。然而，目前尚无明确方法解决后两个版本的冲突。为了解决这个问题，我们需要一个能够检测冲突并调和冲突的版本控制系统。向量时钟是解决这一问题的常用技术。让我们来看看向量时钟是如何工作的。</p>
<p>向量时钟是与某个数据项关联的 [服务器，版本] 对。它可用于检查某个版本是否优先、成功或与其他版本冲突。</p>
<p>可以把数据项 D 的向量时钟写成 <code>D[(S1, v1), (S2, v2), …, (Sn, vn)]</code>。每一对里，S 是服务器编号，v 是该服务器的版本计数。Si 处理一次写入时，如果已有它的记录，就把 vi 加 1。如果它第一次参与写入，就增加一条 <code>(Si, 1)</code>。</p>
<p>上述抽象逻辑通过<a href="/design-notes/cases/ch6/#fig-6-9">图 6-9</a>所示的具体例子加以解释。</p>
<figure id="fig-6-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-9">
  <img src="/design-notes/cases/ch6/fig-6-9.svg" style="aspect-ratio:auto 705 / 512" alt="从 D1 到 D5 的版本演化，D3 和 D4 分别继承 D2" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-9</span> <span class="td-fig-caption">从 D1 到 D5 的版本演化，D3 和 D4 分别继承 D2</span></figcaption>
</figure><p><strong>先看共同的起点。</strong> 客户端第一次写入 D1，由 Sx 处理，得到 <code>D1[(Sx, 1)]</code>。另一个客户端读到 D1，修改后仍由 Sx 写回，版本便成为 <code>D2[(Sx, 2)]</code>。D2 是在 D1 上修改的，可以覆盖 D1。</p>
<p><strong>接着看分支怎样出现。</strong> 两个客户端都读到了 D2，随后各自修改。Sy 处理了第一份修改，得到 <code>D3[(Sx, 2), (Sy, 1)]</code>。Sz 处理了另一份，得到 <code>D4[(Sx, 2), (Sz, 1)]</code>。两份修改来自同一个起点，谁也没有见过对方的更新。</p>
<p><strong>最后合并两个分支。</strong> 下一个客户端同时读到 D3 和 D4，发现冲突，便按照业务规则合并内容，再交给 Sx 写回。新版本 <code>D5[(Sx, 3), (Sy, 1), (Sz, 1)]</code> 同时包含了两条分支的历史。</p>
<p>系统怎样知道哪些版本有冲突？把两个向量时钟按节点对齐，缺失的计数视为 0。如果 Y 的每个计数都不小于 X，而且至少一项更大，就能判断 X 是 Y 的祖先。例如，<code>[(s0, 1), (s1, 1)]</code> 早于 <code>[(s0, 1), (s1, 2)]</code>。</p>
<p>反过来，若一边的 s0 更大，另一边的 s1 更大，如 <code>[(s0, 1), (s1, 2)]</code> 与 <code>[(s0, 2), (s1, 1)]</code>，就没有一方能覆盖另一方。这正是 D3 和 D4 需要合并的原因。</p>
<p>向量时钟能帮助我们发现不同的分支，使用它也有两个明显的代价。首先，检测出并发版本以后，客户端仍要实现具体的合并逻辑，这会增加应用的复杂度。</p>
<p>其次，向量时钟中的 [服务器：版本] 对可能会快速增长。为解决这个问题，我们设定长度阈值，如果超过限制，则移除最早的对。这可能导致调和效率低下，因为无法准确确定后代关系。然而，根据 Dynamo 纸张<a href="/design-notes/cases/ch6/#ref-4">[4]</a>的数据，亚马逊在生产阶段尚未遇到过这一问题;因此，这对大多数公司来说可能是可接受的解决方案。</p>
<h2 id="part-12">处理故障<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h2>
<p>像任何大型大规模系统一样，故障不仅不可避免，而且很常见。处理失败情景非常重要。在本节中，我们首先介绍检测故障的技术。然后，我们会讨论共同的失败解决策略。</p>
<h3 id="part-13">故障检测<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>在分布式系统中，仅仅因为另一台服务器说某台服务器宕机，是不够的。通常，要给服务器做令牌，至少需要两个独立的信息来源。</p>
<p>如<a href="/design-notes/cases/ch6/#fig-6-10">图 6-10</a>所示，全对全多播是一个简单的解决方案。然而，当系统中有许多服务器时，这样做效率较低。</p>
<figure id="fig-6-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-10">
  <img src="/design-notes/cases/ch6/fig-6-10.svg" style="aspect-ratio:auto 560 / 494" alt="四个节点两两交换状态" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-10</span> <span class="td-fig-caption">四个节点两两交换状态</span></figcaption>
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
<p>如果在规定的时间内一直没有看到某个成员的心跳计数增加，其他节点就会把它标记为疑似离线。</p>
</li>
</ul>
<figure id="fig-6-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-11">
  <img src="/design-notes/cases/ch6/fig-6-11.svg" style="aspect-ratio:auto 920 / 408" alt="s0 的成员表中，s2 的心跳计数长期停在 9908" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-11</span> <span class="td-fig-caption">s0 的成员表中，s2 的心跳计数长期停在 9908</span></figcaption>
</figure><p>沿着<a href="/design-notes/cases/ch6/#fig-6-11">图 6-11</a> 左侧的成员列表看，s0 发现成员编号为 2 的节点 s2 已经很久没有增加心跳计数。s0 会把包含这条记录的心跳信息发给随机选出的一组节点。其他节点也观察到 s2 长时间没有更新后，便把它标记为疑似故障，并把这个判断继续传播给其他节点。</p>
<h3 id="part-14">处理临时故障<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>用 Gossip 协议发现节点故障后，系统还要决定能不能继续读写。如果严格要求原来那组副本凑齐法定人数，请求就可能被阻塞。</p>
<p>为了提高可用性，可以采用<strong>宽松法定人数</strong>（sloppy quorum）<a href="/design-notes/cases/ch6/#ref-4">[4]</a>。沿哈希环跳过离线节点，写入时选前 W 台健康服务器，读取时选前 R 台。这样实际参与读写的机器可能发生变化，前面固定副本集合的相交条件也就需要重新考虑。</p>
<p><a href="/design-notes/cases/ch6/#fig-6-12">图 6-12</a> 中的 s2 暂时不可用，s3 先替它处理请求，并记下这些数据最终要交给谁。等 s2 恢复上线，s3 再把代收的更新交还给它。这个过程称为<strong>提示移交</strong>（hinted handoff）。</p>
<figure id="fig-6-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-12">
  <img src="/design-notes/cases/ch6/fig-6-12.svg" style="aspect-ratio:auto 912 / 514" alt="s2 不可用时由 s3 暂存写入，待恢复后移交" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-12</span> <span class="td-fig-caption">s2 不可用时由 s3 暂存写入，待恢复后移交</span></figcaption>
</figure><h3 id="part-15">处理永久性故障<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>提示移交用于处理临时故障。如果副本永久无法使用怎么办？为应对这种情况，我们实现了一种反熵协议，以保持副本的同步。反熵涉及比较副本上的每块数据，并将每个副本更新到最新版本。默克尔树用于不一致性检测和最小化传输的数据量。</p>
<p>引用自维基百科<a href="/design-notes/cases/ch6/#ref-7">[7]</a>：“哈希树或默克尔树是一种树，其中每个非叶节点都以其子节点的标签或值（叶节点的例）的哈希值令牌。哈希树允许高效且安全地验证大型数据结构的内容。”</p>
<p>假设键空间为 1 到 12，以下步骤将展示如何构建 Merkle 树。高亮框表示不一致。</p>
<p>步骤 1：将键空间划分为桶（我们示例中为 4 个桶），如<a href="/design-notes/cases/ch6/#fig-6-13">图 6-13</a> 所示。使用桶作为根级节点，以维持树的有限深度。</p>
<figure id="fig-6-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-13">
  <img src="/design-notes/cases/ch6/fig-6-13.svg" style="aspect-ratio:auto 1080 / 242" alt="两台服务器在第三个桶内的键 8 处存在差异" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-13</span> <span class="td-fig-caption">两台服务器在第三个桶内的键 8 处存在差异</span></figcaption>
</figure><p>步骤 2：桶创建后，使用统一的哈希方法对桶中的每个键进行哈希（见<a href="/design-notes/cases/ch6/#fig-6-14">图 6-14</a>）。</p>
<figure id="fig-6-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-14">
  <img src="/design-notes/cases/ch6/fig-6-14.svg" style="aspect-ratio:auto 1080 / 242" alt="两侧逐键计算哈希值" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-14</span> <span class="td-fig-caption">两侧逐键计算哈希值</span></figcaption>
</figure><p>步骤 3：每个桶创建一个哈希节点（见<a href="/design-notes/cases/ch6/#fig-6-15">图 6-15</a>）。</p>
<figure id="fig-6-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-15">
  <img src="/design-notes/cases/ch6/fig-6-15.svg" style="aspect-ratio:auto 1080 / 318" alt="第三个桶的哈希值分别为 8601 和 7975" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-15</span> <span class="td-fig-caption">第三个桶的哈希值分别为 8601 和 7975</span></figcaption>
</figure><p>步骤 4：通过计算子节点的哈希值向上构建树直到根节点（见<a href="/design-notes/cases/ch6/#fig-6-16">图 6-16</a>）。</p>
<figure id="fig-6-16" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-16">
  <img src="/design-notes/cases/ch6/fig-6-16.svg" style="aspect-ratio:auto 1080 / 458" alt="根哈希不同，沿右侧子树定位到第三个桶" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-16</span> <span class="td-fig-caption">根哈希不同，沿右侧子树定位到第三个桶</span></figcaption>
</figure><p>要比较两棵默克尔树，首先比较根哈希值。如果根哈希匹配，则两台服务器的数据相同。如果根哈希不一致，则先比较左子哈希，然后比较右子哈希。你可以遍历树状结构，找出哪些桶未同步，并仅同步这些桶。</p>
<p>使用默克尔树，需要同步的数据量与两个副本之间的差异成正比，而非它们所包含的数据量。在现实系统中，铲斗尺寸相当大。例如，一种可能的配置是每十亿个键有一百万个桶，因此每个桶只包含 1000 个键。</p>
<h3 id="part-16">整个数据中心发生故障怎么办？<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<p>数据中心宕机可能因停电、网络中断、自然灾害等原因而发生。为了构建一个能够应对数据中心宕机的系统，跨多个数据中心复制数据至关重要。即使某个数据中心完全离线，用户仍可通过其他数据中心访问数据。</p>
<h2 id="part-17">系统架构示意图<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h2>
<p>既然我们已经讨论了设计键值存储时的不同技术考量，现在可以将注意力转向<a href="/design-notes/cases/ch6/#fig-6-17">图 6-17</a>所示的架构图。</p>
<figure id="fig-6-17" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-17">
  <img src="/design-notes/cases/ch6/fig-6-17.svg" style="aspect-ratio:auto 802 / 494" alt="客户端经 n6 读写，n6 协调 n0、n1 和 n2" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-17</span> <span class="td-fig-caption">客户端经 n6 读写，n6 协调 n0、n1 和 n2</span></figcaption>
</figure><p><strong>沿写入方向看。</strong> 假设 n6 接到写入，目标副本在 n0、n1 和 n2。取 W = 2 时，任意两台确认就足够让 n6 应答。</p>
<figure id="fig-6-17a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-17a">
  <img src="/design-notes/cases/ch6/fig-6-17a.svg" style="aspect-ratio:auto 540 / 180" alt="写入时，n6 向副本转发数据并收集确认。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-17a</span> <span class="td-fig-caption">写入时，n6 向副本转发数据并收集确认。</span></figcaption>
</figure><p><strong>沿响应方向看。</strong> 同样取 R = 2。读请求发出后，n6 收集副本的结果，比较版本再回答客户端。如果分支之间有冲突，就要用前面讨论过的办法解决。</p>
<figure id="fig-6-17b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-17b">
  <img src="/design-notes/cases/ch6/fig-6-17b.svg" style="aspect-ratio:auto 540 / 180" alt="读取时，n6 汇总收到的版本，再向客户端返回结果。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-17b</span> <span class="td-fig-caption">读取时，n6 汇总收到的版本，再向客户端返回结果。</span></figcaption>
</figure><p>对客户端而言，系统只暴露 <code>get(key)</code> 和 <code>put(key, value)</code> 两个简单的接口。接到请求的节点可以担任协调器，替客户端联系真正存放数据的那些节点。</p>
<p>协调器沿一致性哈希环确定键的归属，把同一个键复制到多个节点。各节点承担相同的职责，因而没有一台固定的协调器成为单点故障，添加和移除节点也可以自动完成。</p>
<p>这种去中心化设计把许多工作交给了每一个节点。<a href="/design-notes/cases/ch6/#fig-6-18">图 6-18</a> 将视角从整个集群拉近到一台机器，接下来就从这里分别跟踪一次写入和一次读取。</p>
<figure id="fig-6-18" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-18">
  <img src="/design-notes/cases/ch6/fig-6-18.svg" style="aspect-ratio:auto 528 / 328" alt="每个节点都承担接口、复制、存储和故障处理等职责" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-18</span> <span class="td-fig-caption">每个节点都承担接口、复制、存储和故障处理等职责</span></figcaption>
</figure><h3 id="part-18">写入路径<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch6/#fig-6-19">图 6-19</a> 解释了写入请求被指向特定节点后会发生什么。请注意，所提议的写/读路径设计主要基于 Cassandra <a href="/design-notes/cases/ch6/#ref-8">[8]</a> 的架构。</p>
<figure id="fig-6-19" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-19">
  <img src="/design-notes/cases/ch6/fig-6-19.svg" style="aspect-ratio:auto 732 / 304" alt="先追加提交日志，再更新内存，达到阈值后刷盘" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-19</span> <span class="td-fig-caption">先追加提交日志，再更新内存，达到阈值后刷盘</span></figcaption>
</figure><p>写请求到达节点后，先追加到磁盘上的<strong>提交日志</strong>中，随后更新内存中的数据。这样，即使内存里的内容还没来得及写成数据文件，节点也有一份持久化记录可以用来恢复。</p>
<p>内存写满或达到预设阈值时，节点把这批数据按键排序，写成磁盘文件 <strong>SSTable</strong>（排序字符串表）。每个文件都包含一组有序的键值对，具体结构见参考资料 <a href="/design-notes/cases/ch6/#ref-9">[9]</a>。</p>
<h3 id="part-19">读取路径<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h3>
<p>当读取请求被指向某个特定节点后，它首先检查数据是否存在于内存缓存中。如果是这样，数据会如<a href="/design-notes/cases/ch6/#fig-6-20">图 6-20</a>所示返回给客户端。</p>
<figure id="fig-6-20" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-20">
  <img src="/design-notes/cases/ch6/fig-6-20.svg" style="aspect-ratio:auto 684 / 382" alt="内存命中，直接返回结果" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-20</span> <span class="td-fig-caption">内存命中，直接返回结果</span></figcaption>
</figure><p>如果数据不在内存中，则会从磁盘中检索数据。我们需要一种高效的方法来查明哪个 SSTable 包含键。布隆过滤器<a href="/design-notes/cases/ch6/#ref-10">[10]</a>常用于解决这个问题。</p>
<p>当数据不在内存中时，读取路径如<a href="/design-notes/cases/ch6/#fig-6-21">图 6-21</a>所示。</p>
<figure id="fig-6-21" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="6-21">
  <img src="/design-notes/cases/ch6/fig-6-21.svg" style="aspect-ratio:auto 693 / 296" alt="内存未命中，借助布隆过滤器筛选候选 SSTable" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 6-21</span> <span class="td-fig-caption">内存未命中，借助布隆过滤器筛选候选 SSTable</span></figcaption>
</figure><p>先在内存中查找目标键。命中时可以直接返回，只有没找到时才需要考虑磁盘上的文件。</p>
<p>此时，<strong>布隆过滤器</strong>先帮我们排除一定不含这个键的 SSTable。对于它认为“可能存在”的文件，系统仍要实际读取并核实。把各候选文件的查询结果汇总后，节点才将最终的值返回给客户端。</p>
<h2 id="references">摘要<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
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

<p id="tbl-6-2" class="guide-table-caption"><strong>表 6-2</strong>　设计问题与应对方法</p>
<h2 id="bibliography">参考资料<a class="td-heading-self-link" href="#bibliography" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Amazon DynamoDB 数据库<a href="https://aws.amazon.com/dynamodb/" target="_blank" rel="noopener noreferrer">https://aws.amazon.com/dynamodb/</a></div></li>
<li id="ref-2"><span>[2]</span><div>Memcached 分布式缓存<a href="https://memcached.org/" target="_blank" rel="noopener noreferrer">https://memcached.org/</a></div></li>
<li id="ref-3"><span>[3]</span><div>Redis 数据存储<a href="https://redis.io/" target="_blank" rel="noopener noreferrer">https://redis.io/</a></div></li>
<li id="ref-4"><span>[4]</span><div>Amazon Dynamo 高可用键值存储论文<a href="https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf" target="_blank" rel="noopener noreferrer">https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf</a></div></li>
<li id="ref-5"><span>[5]</span><div>Apache Cassandra 数据库<a href="https://cassandra.apache.org/" target="_blank" rel="noopener noreferrer">https://cassandra.apache.org/</a></div></li>
<li id="ref-6"><span>[6]</span><div>Google Bigtable 分布式结构化存储论文<a href="https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf" target="_blank" rel="noopener noreferrer">https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf</a></div></li>
<li id="ref-7"><span>[7]</span><div>默克尔树的原理<a href="https://en.wikipedia.org/wiki/Merkle_tree" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Merkle_tree</a></div></li>
<li id="ref-8"><span>[8]</span><div>Cassandra 架构<a href="https://cassandra.apache.org/doc/latest/architecture/" target="_blank" rel="noopener noreferrer">https://cassandra.apache.org/doc/latest/architecture/</a></div></li>
<li id="ref-9"><span>[9]</span><div>有序字符串表 SSTable<a href="https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/" target="_blank" rel="noopener noreferrer">https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/</a></div></li>
<li id="ref-10"><span>[10]</span><div>布隆过滤器<a href="https://en.wikipedia.org/wiki/Bloom_filter" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Bloom_filter</a></div></li>
</ol>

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
