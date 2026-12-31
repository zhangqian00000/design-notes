# 第 5 章 · 设计一致性哈希
# 第 5 章 · 设计一致性哈希
[ByteByteGo · Design Consistent Hashing](https://bytebytego.com/courses/system-design-interview/design-consistent-hashing)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h2 id="purpose">一致性哈希要解决什么问题？<a class="td-heading-self-link" href="#purpose" aria-label="链接到此标题"></a>
</h2>
<p>为了实现横向扩展，重要的是要高效且均匀地在服务器间分发请求/数据。一致性哈希是实现这一目标的常用技术。但首先，让我们深入探讨这个问题。</p>
<h2 id="rehashing">重新哈希的问题<a class="td-heading-self-link" href="#rehashing" aria-label="链接到此标题"></a>
</h2>
<p>假设缓存池里有 N 台服务器。一种常见的分配方法是先计算缓存键的哈希值，再用服务器数量 N 取模。算出的余数就是服务器的下标，写成公式就是 <code>hash(key) % N</code>。</p>
<p>让我们用一个例子来说明它是如何运作的。如表1所示，我们有4台服务器和8个字符串键及其哈希值。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">键</th>
      <th scope="col" style="text-align: right">哈希值</th>
      <th scope="col" style="text-align: right">哈希值 % 4</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">key0</td>
      <td style="text-align: right">18358617</td>
      <td style="text-align: right">1</td>
    </tr>
    <tr>
      <td style="text-align: left">key1</td>
      <td style="text-align: right">26143584</td>
      <td style="text-align: right">0</td>
    </tr>
    <tr>
      <td style="text-align: left">key2</td>
      <td style="text-align: right">18131146</td>
      <td style="text-align: right">2</td>
    </tr>
    <tr>
      <td style="text-align: left">key3</td>
      <td style="text-align: right">35863496</td>
      <td style="text-align: right">0</td>
    </tr>
    <tr>
      <td style="text-align: left">key4</td>
      <td style="text-align: right">34085809</td>
      <td style="text-align: right">1</td>
    </tr>
    <tr>
      <td style="text-align: left">key5</td>
      <td style="text-align: right">27581703</td>
      <td style="text-align: right">3</td>
    </tr>
    <tr>
      <td style="text-align: left">key6</td>
      <td style="text-align: right">38164978</td>
      <td style="text-align: right">2</td>
    </tr>
    <tr>
      <td style="text-align: left">key7</td>
      <td style="text-align: right">22530351</td>
      <td style="text-align: right">3</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-5-1" class="guide-table-caption"><strong>表 5-1</strong>　四台服务器时的键分布</p>
<p>表 1 给出了每个键的哈希值。现在有 4 台服务器，所以只要计算 <code>hash(key) % 4</code>，就能知道客户端应该去哪里读取缓存。例如，<code>hash(key0) % 4 = 1</code>，客户端就到服务器 1 查找 <code>key0</code>。<a href="/design-notes/cases/ch5/#fig-5-1">图 5-1</a> 展示了表中所有键的去向。</p>
<figure id="fig-5-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-1">
  <img src="/design-notes/cases/ch5/fig-5-1.svg" style="aspect-ratio:auto 798 / 350" alt="索引 0 到 3 分别对应服务器 0 到 3，每台服务器分到两个键。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-1</span> <span class="td-fig-caption">索引 0 到 3 分别对应服务器 0 到 3，每台服务器分到两个键。</span></figcaption>
</figure><h3 id="pool-change">为什么一台机器下线，其他机器上的键也要搬家？<a class="td-heading-self-link" href="#pool-change" aria-label="链接到此标题"></a>
</h3>
<p>服务器数量固定、数据分布均匀时，取模的效果很好。现在让服务器 1 下线，池中还剩 3 台机器。键没有变，哈希函数也没有变，变化的只是除数。再算一遍 <code>hash(key) % 3</code>，许多键的余数都会跟着改变。表 2 列出了重新计算的结果。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">键</th>
      <th scope="col" style="text-align: right">哈希值</th>
      <th scope="col" style="text-align: right">哈希值 % 3</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">key0</td>
      <td style="text-align: right">18358617</td>
      <td style="text-align: right">0</td>
    </tr>
    <tr>
      <td style="text-align: left">key1</td>
      <td style="text-align: right">26143584</td>
      <td style="text-align: right">0</td>
    </tr>
    <tr>
      <td style="text-align: left">key2</td>
      <td style="text-align: right">18131146</td>
      <td style="text-align: right">1</td>
    </tr>
    <tr>
      <td style="text-align: left">key3</td>
      <td style="text-align: right">35863496</td>
      <td style="text-align: right">2</td>
    </tr>
    <tr>
      <td style="text-align: left">key4</td>
      <td style="text-align: right">34085809</td>
      <td style="text-align: right">1</td>
    </tr>
    <tr>
      <td style="text-align: left">key5</td>
      <td style="text-align: right">27581703</td>
      <td style="text-align: right">0</td>
    </tr>
    <tr>
      <td style="text-align: left">key6</td>
      <td style="text-align: right">38164978</td>
      <td style="text-align: right">1</td>
    </tr>
    <tr>
      <td style="text-align: left">key7</td>
      <td style="text-align: right">22530351</td>
      <td style="text-align: right">0</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-5-2" class="guide-table-caption"><strong>表 5-2</strong>　服务器下线后重新取模</p>
<p><a href="/design-notes/cases/ch5/#fig-5-2">图 5-2</a> 显示了基于表 2 的新键分布情况。</p>
<figure id="fig-5-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-2">
  <img src="/design-notes/cases/ch5/fig-5-2.svg" style="aspect-ratio:auto 798 / 469" alt="服务器 1 下线后，索引 0、1、2 分别指向服务器 0、2、3。红色标出了换了服务器的键。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-2</span> <span class="td-fig-caption">服务器 1 下线后，索引 0、1、2 分别指向服务器 0、2、3。红色标出了换了服务器的键。</span></figcaption>
</figure><p><a href="/design-notes/cases/ch5/#fig-5-2">图 5-2</a> 里，原本在服务器 1 上的键当然需要重新分配。麻烦在于，原本存放在其他机器上的大多数键也改了去向。数据还留在旧位置，客户端却已经按新的余数去另一台机器查找，于是短时间内就会出现大量缓存未命中。怎样才能只迁移真正受影响的那部分键？</p>
<h2 id="consistent-hashing">一致性哈希怎样减少迁移量？<a class="td-heading-self-link" href="#consistent-hashing" aria-label="链接到此标题"></a>
</h2>
<p>维基百科 <a href="/design-notes/cases/ch5/#ref-1">[1]</a> 用重新映射的键数来说明这个区别。假设有 k 个键、n 个槽位，采用一致性哈希时，增减一个槽位平均只需重新映射约 <strong>k/n</strong> 个键。相比之下，许多传统哈希表一旦改变槽位数，几乎所有键都可能要重新映射。要理解为什么，先把哈希值排成一个环。</p>
<h3 id="hash-ring">哈希空间与哈希环<a class="td-heading-self-link" href="#hash-ring" aria-label="链接到此标题"></a>
</h3>
<p>现在我们已经了解了一致性哈希的定义，让我们来了解一下它是如何工作的。假设 SHA-1 作为哈希函数 f，哈希函数的输出范围为：x0， x1， x2， x3， &hellip;， xn。在密码学中，SHA-1 的哈希空间范围从 0 到 2^160 - 1。这意味着 x0 对应于 0，xn 对应于 2^160 – 1，而中间的其他哈希值则落在 0 到 2^160 - 1 之间。<a href="/design-notes/cases/ch5/#fig-5-3">图 5-3</a> 显示了哈希空间。</p>
<figure id="fig-5-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-3">
  <img src="/design-notes/cases/ch5/fig-5-3.svg" style="aspect-ratio:auto 768 / 201" alt="从 x₀ 到 xₙ，哈希值按从小到大的顺序排列。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-3</span> <span class="td-fig-caption">从 x₀ 到 xₙ，哈希值按从小到大的顺序排列。</span></figcaption>
</figure><p>把这段范围的首尾接起来，从最大哈希值往前走一步就回到最小值，这样就得到<a href="/design-notes/cases/ch5/#fig-5-4">图 5-4</a> 中的哈希环。</p>
<figure id="fig-5-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-4">
  <img src="/design-notes/cases/ch5/fig-5-4.svg" style="aspect-ratio:auto 612 / 530" alt="哈希空间首尾相接。从最大值再往前走，就回到最小值。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-4</span> <span class="td-fig-caption">哈希空间首尾相接。从最大值再往前走，就回到最小值。</span></figcaption>
</figure><h3 id="servers">先把服务器放到环上<a class="td-heading-self-link" href="#servers" aria-label="链接到此标题"></a>
</h3>
<p>使用相同的哈希函数 f，我们根据服务器 IP 或名称将服务器映射到环上。<a href="/design-notes/cases/ch5/#fig-5-5">图 5-5</a> 显示哈希环上映射了 4 台服务器。</p>
<figure id="fig-5-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-5">
  <img src="/design-notes/cases/ch5/fig-5-5.svg" style="aspect-ratio:auto 830 / 558" alt="用服务器标识计算位置。图中的 s0 到 s3 分别代表服务器 0 到 3。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-5</span> <span class="td-fig-caption">用服务器标识计算位置。图中的 s0 到 s3 分别代表服务器 0 到 3。</span></figcaption>
</figure><h3 id="keys">再把缓存键放到同一个环上<a class="td-heading-self-link" href="#keys" aria-label="链接到此标题"></a>
</h3>
<p>值得一提的是，这里使用的哈希函数与“重哈希问题”中的函数不同，且没有取模运算。如<a href="/design-notes/cases/ch5/#fig-5-6">图 5-6</a> 所示，4 个缓存键（key0、key1、key2 和 key3）被哈希到哈希环上</p>
<figure id="fig-5-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-6">
  <img src="/design-notes/cases/ch5/fig-5-6.svg" style="aspect-ratio:auto 830 / 558" alt="空心圆表示键，实心圆表示服务器。两者落在同一个哈希空间里。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-6</span> <span class="td-fig-caption">空心圆表示键，实心圆表示服务器。两者落在同一个哈希空间里。</span></figcaption>
</figure><h3 id="lookup">从键出发怎样找到服务器？<a class="td-heading-self-link" href="#lookup" aria-label="链接到此标题"></a>
</h3>
<p>在<a href="/design-notes/cases/ch5/#fig-5-7">图 5-7</a> 中找到 <code>key0</code>，从这里沿顺时针方向走，遇到的第一台服务器是服务器 0，所以这个键归它管理。对其他键重复同样的操作，<code>key1</code>、<code>key2</code>、<code>key3</code> 依次归服务器 1、2、3。记住“顺时针遇到的第一台”这条规则，就能判断增减机器时哪些键会受影响。</p>
<figure id="fig-5-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-7">
  <img src="/design-notes/cases/ch5/fig-5-7.svg" style="aspect-ratio:auto 830 / 558" alt="从每个键出发，沿箭头找到顺时针遇到的第一台服务器。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-7</span> <span class="td-fig-caption">从每个键出发，沿箭头找到顺时针遇到的第一台服务器。</span></figcaption>
</figure><h3 id="add-server">增加一台服务器后，谁接手哪些键？<a class="td-heading-self-link" href="#add-server" aria-label="链接到此标题"></a>
</h3>
<p>按照上述逻辑，添加新服务器只需重新分配部分键即可。</p>
<p>先沿<a href="/design-notes/cases/ch5/#fig-5-8">图 5-8</a> 看看 <code>key0</code> 的去向。加入服务器 4 之前，从它出发最先遇到服务器 0。现在服务器 4 排在两者之间，所以只有 <code>key0</code> 改由服务器 4 管理。<code>key1</code>、<code>key2</code> 和 <code>key3</code> 顺时针遇到的第一台机器都没变，因而可以留在原处。</p>
<p><span id="remove-server"></span></p>
<figure id="fig-5-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-8">
  <img src="/design-notes/cases/ch5/fig-5-8.svg" style="aspect-ratio:auto 830 / 558" alt="新增 s4 后，k0 顺时针先遇到 s4。虚线表示原来通往 s0 的路径。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-8</span> <span class="td-fig-caption">新增 s4 后，k0 顺时针先遇到 s4。虚线表示原来通往 s0 的路径。</span></figcaption>
</figure><h3 id="affected-remove">移除服务器<a class="td-heading-self-link" href="#affected-remove" aria-label="链接到此标题"></a>
</h3>
<p>当服务器被移除时，只有极少数键需要通过一致性哈希进行重新分发。在<a href="/design-notes/cases/ch5/#fig-5-9">图 5-9</a> 中，当移除服务器 1 时，只需将键 1 重新映射到服务器 2。其余的键不受影响。</p>
<figure id="fig-5-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-9">
  <img src="/design-notes/cases/ch5/fig-5-9.svg" style="aspect-ratio:auto 830 / 558" alt="s1 下线后，k1 沿顺时针继续查找，遇到的第一台在用服务器是 s2。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-9</span> <span class="td-fig-caption">s1 下线后，k1 沿顺时针继续查找，遇到的第一台在用服务器是 s2。</span></figcaption>
</figure><h2 id="problems">基本方法中的两个问题<a class="td-heading-self-link" href="#problems" aria-label="链接到此标题"></a>
</h2>
<p>一致性哈希算法由 Karger 等人在麻省理工学院（MIT）<a href="/design-notes/cases/ch5/#ref-1">[1]</a> 提出。基本步骤如下：</p>
<ul>
<li>
<p>通过均匀分布的哈希函数将服务器和键映射到环上。</p>
</li>
<li>
<p>要确定键映射到哪台服务器，请从键位置顺时针方向移动，直到找到环上的第一个服务器。</p>
</li>
</ul>
<h3 id="balance">分区大小和键的分布为什么会失衡？<a class="td-heading-self-link" href="#balance" aria-label="链接到此标题"></a>
</h3>
<p>第一个问题出在分区大小上。两个相邻服务器之间的哈希空间叫作一个分区。机器随时可能加入或退出，很难让所有分区一直等大。比如<a href="/design-notes/cases/ch5/#fig-5-10">图 5-10</a> 中移除 s1 后，s2 接管了原来属于 s1 的区间。双向箭头标出的这段范围就变成了 s0 或 s3 各自负责范围的两倍。</p>
<figure id="fig-5-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-10">
  <img src="/design-notes/cases/ch5/fig-5-10.svg" style="aspect-ratio:auto 830 / 558" alt="s1 原先负责的区间并入 s2。现在 s2 管半圈，s0 和 s3 各管四分之一圈。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-10</span> <span class="td-fig-caption">s1 原先负责的区间并入 s2。现在 s2 管半圈，s0 和 s3 各管四分之一圈。</span></figcaption>
</figure><p>第二个问题是键未必均匀落在各个分区里。按<a href="/design-notes/cases/ch5/#fig-5-11">图 5-11</a> 中服务器和键的位置做一次顺时针查找，就会发现大多数键都归服务器 2，服务器 1 和服务器 3 却一个键也分不到。</p>
<figure id="fig-5-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-11">
  <img src="/design-notes/cases/ch5/fig-5-11.svg" style="aspect-ratio:auto 830 / 558" alt="圆环上共有 5 个键，其中 4 个由 s2 负责，s1 和 s3 没有分到键。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-11</span> <span class="td-fig-caption">圆环上共有 5 个键，其中 4 个由 s2 负责，s1 和 s3 没有分到键。</span></figcaption>
</figure><p>一种称为虚拟节点或副本的技术用于解决这些问题。</p>
<h2 id="virtual-nodes">虚拟节点<a class="td-heading-self-link" href="#virtual-nodes" aria-label="链接到此标题"></a>
</h2>
<p>一个<strong>虚拟节点</strong>代表一台真实服务器在环上的一个位置。同一台机器可以出现在多个位置，从而负责散落在环上不同地方的分区。</p>
<p><a href="/design-notes/cases/ch5/#fig-5-12">图 5-12</a> 用 <code>s0_0</code>、<code>s0_1</code>、<code>s0_2</code> 代表服务器 0，用 <code>s1_0</code>、<code>s1_1</code>、<code>s1_2</code> 代表服务器 1。沿着标记为 s0 或 s1 的弧线，就能看出每个分区归哪台机器管理。这里为便于说明，每台只放 3 个虚拟节点，实际系统通常会放得多得多。</p>
<figure id="fig-5-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-12">
  <img src="/design-notes/cases/ch5/fig-5-12.svg" style="aspect-ratio:auto 830 / 558" alt="两台物理服务器各占据三个位置，每台服务器负责分散在环上的多段区间。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-12</span> <span class="td-fig-caption">两台物理服务器各占据三个位置，每台服务器负责分散在环上的多段区间。</span></figcaption>
</figure><p>为了查找键存储在哪一台服务器上，我们从键所在的位置顺时针方向移动，找到环上遇到的第一个虚拟节点。在<a href="/design-notes/cases/ch5/#fig-5-13">图 5-13</a> 中，为了确定存储在哪台服务器 k0 上，我们从 k0 的位置顺时针方向移动，找到虚拟节点 s1_1，它指的是服务器 1。</p>
<figure id="fig-5-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-13">
  <img src="/design-notes/cases/ch5/fig-5-13.svg" style="aspect-ratio:auto 830 / 558" alt="从 k0 先查到虚拟节点 s1\_1，再由它找到实际存储数据的服务器 1。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-13</span> <span class="td-fig-caption">从 k0 先查到虚拟节点 s1_1，再由它找到实际存储数据的服务器 1。</span></figcaption>
</figure><p>怎样判断分配是否更均衡？可以比较各台机器承担的键数与平均值相差多远，用<strong>标准差</strong>衡量这种差异。标准差越小，说明负载越接近。</p>
<p>一项实验 <a href="/design-notes/cases/ch5/#ref-2">[2]</a> 显示，每台机器使用 100 个虚拟节点时，标准差约为平均值的 10%，增加到 200 个时约为 5%。继续增加节点还能缩小差异，但也要花更多空间保存这些节点的信息，因此需要根据实际需求取舍。</p>
<h3 id="affected-keys">逆时针找受影响的区间，顺时针找接手的机器<a class="td-heading-self-link" href="#affected-keys" aria-label="链接到此标题"></a>
</h3>
<p>当服务器被添加或移除时，需要重新分发一部分数据。我们如何找到受影响的范围来重新分配键？</p>
<p>在<a href="/design-notes/cases/ch5/#fig-5-14">图 5-14</a> 中， 服务器 4 被添加到环上。受影响的范围从 s4（新添加节点）开始，逆时针绕环方向移动，直到找到服务器（s3）。因此，位于 s3 和 s4 之间的键需要重新分配到 s4。</p>
<figure id="fig-5-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-14">
  <img src="/design-notes/cases/ch5/fig-5-14.svg" style="aspect-ratio:auto 830 / 558" alt="从新增的 s4 逆时针找到 s3。高亮弧段里的键原归 s0，现在交给 s4。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-14</span> <span class="td-fig-caption">从新增的 s4 逆时针找到 s3。高亮弧段里的键原归 s0，现在交给 s4。</span></figcaption>
</figure><p>当服务器（s1）被移除时，如<a href="/design-notes/cases/ch5/#fig-5-15">图 5-15</a> 所示，受影响的范围从 s1（已移除的节点）开始，逆时针绕环移动，直到找到服务器（s0）。因此，位于 s0 和 s1 之间的键必须重新分配到 s2。</p>
<figure id="fig-5-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="5-15">
  <img src="/design-notes/cases/ch5/fig-5-15.svg" style="aspect-ratio:auto 830 / 558" alt="从 s1 原来的位置逆时针找到 s0，确定受影响的区间。顺时针方向的 s2 接管这段区间。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 5-15</span> <span class="td-fig-caption">从 s1 原来的位置逆时针找到 s0，确定受影响的区间。顺时针方向的 s2 接管这段区间。</span></figcaption>
</figure><h2 id="wrap-up">总结<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们深入讨论了一致性哈希，包括为什么需要它以及它是如何工作的。一致性哈希的好处包括：</p>
<ul>
<li>
<p>在新增或移除服务器时，最小化的键会重新分配。</p>
</li>
<li>
<p>由于数据分布更均匀，横向扩展很容易。</p>
</li>
<li>
<p>缓解热点键问题。对特定分片的过度访问可能导致服务器过载。想象一下，凯蒂·佩里、贾斯汀·比伯和 Lady Gaga 的数据都集中在同一个分片上。一致性哈希有助于通过更均匀地分配数据来缓解这一问题。</p>
</li>
</ul>
<p>一致性哈希在现实系统中被广泛使用，包括一些著名系统：</p>
<ul>
<li>
<p>亚马逊 Dynamo 数据库的分区组件 <a href="/design-notes/cases/ch5/#ref-3">[3]</a></p>
</li>
<li>
<p>Apache Cassandra <a href="/design-notes/cases/ch5/#ref-4">[4]</a> 中集群间的数据分区</p>
</li>
<li>
<p>Discord 聊天应用 <a href="/design-notes/cases/ch5/#ref-5">[5]</a></p>
</li>
<li>
<p>Akamai 内容分发网络 <a href="/design-notes/cases/ch5/#ref-6">[6]</a></p>
</li>
<li>
<p>Google 的 Maglev 网络负载均衡器 <a href="/design-notes/cases/ch5/#ref-7">[7]</a></p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>一致性哈希的定义<a href="https://en.wikipedia.org/wiki/Consistent_hashing" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Consistent_hashing</a></div></li>
<li id="ref-2"><span>[2]</span><div>一致性哈希的工作原理<a href="https://tom-e-white.com/2007/11/consistent-hashing.html" target="_blank" rel="noopener noreferrer">https://tom-e-white.com/2007/11/consistent-hashing.html</a></div></li>
<li id="ref-3"><span>[3]</span><div>Amazon Dynamo 高可用键值存储论文<a href="https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf" target="_blank" rel="noopener noreferrer">https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf</a></div></li>
<li id="ref-4"><span>[4]</span><div>Cassandra 分布式结构化存储论文<a href="http://www.cs.cornell.edu/Projects/ladis2009/papers/Lakshman-ladis2009.PDF" target="_blank" rel="noopener noreferrer">http://www.cs.cornell.edu/Projects/ladis2009/papers/Lakshman-ladis2009.PDF</a></div></li>
<li id="ref-5"><span>[5]</span><div>Discord 的扩展实践<a href="https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users" target="_blank" rel="noopener noreferrer">https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users</a></div></li>
<li id="ref-6"><span>[6]</span><div>斯坦福 CS168 现代算法课程<a href="http://theory.stanford.edu/~tim/s16/l/l1.pdf" target="_blank" rel="noopener noreferrer">http://theory.stanford.edu/~tim/s16/l/l1.pdf</a></div></li>
<li id="ref-7"><span>[7]</span><div>Google Maglev 软件负载均衡器<a href="https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/44824.pdf" target="_blank" rel="noopener noreferrer">https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/44824.pdf</a></div></li>
</ol>

</div>

## 一、术语、人物与事件 {#review}

共 53 组词条。按主题展开查阅，标有【补充】的内容解释原文没有展开的基础概念。

<details class="recall">
  <summary>从键到服务器 · 16 组</summary>
  <div><ul>
<li><strong>横向扩展</strong> （Horizontal scaling） 增加服务器，让更多机器一起存放数据、处理请求。</li>
<li><strong>负载均衡</strong>　把工作量分配给多台服务器，尽量避免少数服务器忙不过来。</li>
<li><strong>缓存服务器</strong>　保存可供后续请求快速取用的数据的机器。</li>
<li><strong>缓存客户端</strong>　根据键找出应访问的缓存服务器，再向它读取数据的程序。</li>
<li><strong>服务器池</strong>　一组当前可用的服务器。公式中的 <code>N</code> 表示这组服务器的数量。</li>
<li><strong>键</strong> （Key） 识别一份数据所用的标识，例如 <code>key0</code>。这里讨论的是缓存中的键。</li>
<li><strong>字符串键</strong>　用一串字符表示的键，文中的 8 个键都属于这一类。</li>
<li><strong>哈希函数</strong> （Hash function） 给定一个键，按固定规则计算出一个数。相同输入在同一函数下得到相同结果。</li>
<li><strong>哈希值</strong> （Hash） 哈希函数输出的数值。例子中 <code>key0</code> 对应 18358617。</li>
<li><strong>取模</strong> （Modulo） 这里指求非负整数相除后的余数。<code>17 % 4</code> 等于 1。</li>
<li><strong>服务器索引</strong> （Server index） 服务器在当前列表中的位置，从 0 开始编号。列表变动后，同一位置可以换成另一台机器。</li>
<li><strong>物理服务器编号</strong>　标识某一台实际机器的编号。服务器 2 即使移到列表的第 1 号位置，仍然是服务器 2。</li>
<li><strong>映射</strong> （Mapping） 建立对应关系，例如从一个键确定负责它的服务器。</li>
<li><strong>重新哈希</strong> （Rehashing） 本章指服务器数量变化后，需要重新确定许多键的归属。原始哈希值可能并没有变。</li>
<li><strong>缓存未命中</strong> （Cache miss） 到目标缓存服务器上查找，却没有找到要的数据。</li>
<li><strong>缓存未命中风暴</strong>　大量请求在短时间内集中读不到缓存。原文例子里的原因是许多键换了目标服务器。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>哈希空间、环和查找方向 · 16 组</summary>
  <div><ul>
<li><strong>一致性哈希</strong>　通过稳定的环上位置确定归属，增减节点时只改变部分键到服务器的映射。</li>
<li><strong>哈希表</strong> （Hash table） 【补充】使用键的哈希结果来定位存储位置的数据结构。</li>
<li><strong>槽位</strong> （Slot） 哈希表中可用于定位数据的位置。定义里的
` 指槽位数量。</li>
<li><strong><code>k/n</code></strong>　原文描述的平均重映射键数。<code>k</code> 是键总数，
` 是槽位数。</li>
<li><strong>SHA-1</strong>　本章用来演示地址空间的哈希函数，输出长度为 160 位。</li>
<li><strong>哈希空间</strong> （Hash space） 函数所有可能输出组成的范围。本例从 0 到 2¹⁶⁰ − 1。</li>
<li><strong>哈希环</strong> （Hash ring） 把按顺序排列的哈希空间首尾相接，走过最大值后又回到最小值。</li>
<li><strong>x₀ 与 xₙ</strong>　分别表示示意图中的最小和最大哈希值。</li>
<li><strong>服务器标识</strong>　可用来代表一台服务器的名称或 IP 地址。把标识交给哈希函数就能得到环上的位置。</li>
<li><strong>节点</strong> （Node） 在本章基本方案中，环上代表一台服务器的位置。</li>
<li><strong><code>s0</code> 与 <code>k0</code></strong>　<code>s0</code> 表示服务器 0，<code>k0</code> 表示键 <code>key0</code>。下标相同不代表两者一定对应。</li>
<li><strong>顺时针查找</strong>　沿钟表指针转动的方向，从键出发找到第一个有效节点。</li>
<li><strong>前驱与后继</strong>　【补充】按本章方向，从一个节点逆时针遇到的相邻节点是前驱，顺时针遇到的是后继。</li>
<li><strong>分区</strong> （Partition） 两个相邻服务器节点之间的一段哈希空间。按本章规则由顺时针方向的下一台服务器管理。</li>
<li><strong>重映射</strong> （Remapping） 重新决定某个键应由哪台服务器负责。</li>
<li><strong>受影响范围</strong>　增减服务器时归属会发生改变的那一段哈希空间。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>虚拟节点与均衡程度 · 12 组</summary>
  <div><ul>
<li><strong>均匀分布</strong>　哈希结果大体散布在整个空间里。少量具体节点仍可能彼此靠得很近。</li>
<li><strong>数据倾斜</strong>　不同机器分到的数据量差异很大。例如一台存了 4 个键，另两台一个也没有。</li>
<li><strong>真实节点</strong>　实际保存和处理数据的物理服务器。</li>
<li><strong>虚拟节点</strong> （Virtual node） 真实服务器在环上的一个代表。一个真实节点可以有多个这样的代表。</li>
<li><strong>副本</strong> （Replica） 本章用这个词指环上的虚拟节点。在这个语境中，它描述一个额外的位置。</li>
<li><strong><code>s1_1</code></strong>　服务器 1 的一个虚拟节点。定位到它后，仍由服务器 1 处理请求。</li>
<li><strong>均值</strong> （Mean） 【补充】把总量除以份数得到的平均水平，例如所有服务器平均负责多少个键。</li>
<li><strong>标准差</strong> （Standard deviation） 衡量数据偏离平均水平的程度。标准差越小，说明各项数值彼此越接近。</li>
<li><strong>相对标准差</strong>　【补充】标准差除以均值所得的比例。文中的 5% 和 10% 都是相对于均值说的。</li>
<li><strong>虚拟节点信息</strong>　记录各虚拟节点的位置及其对应真实服务器的数据，节点增多会占用更多空间。</li>
<li><strong>分片</strong> （Shard） 拆分后由部分服务器负责的一份数据。本章用它解释访问集中问题。</li>
<li><strong>热点键与热点分片</strong>　前者指一个键被频繁访问，后者指某个分片承担了过多请求。多个热门键落在一起也可能形成热点分片。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>人物、实验与应用 · 9 组</summary>
  <div><ul>
<li><strong>卡格尔与麻省理工学院</strong>　本章把一致性哈希算法的提出归于 MIT 的卡格尔（Karger）等研究者。</li>
<li><strong>虚拟节点实验</strong>　文献 2 比较了不同虚拟节点数量下分布的波动。原文摘录了 100 个和 200 个节点的结果。</li>
<li><strong>凯蒂·佩里、贾斯汀·比伯和 Lady Gaga</strong>　原书假设这三位名人的数据都落在同一分片上，用来说明多份热门数据集中的风险。</li>
<li><strong>Dynamo</strong>　亚马逊的键值数据库。原书以它的分区组件为例。</li>
<li><strong>Apache Cassandra</strong>　文中采用一致性哈希在集群内划分数据的系统。</li>
<li><strong>集群</strong> （Cluster） 【补充】共同承担一项服务的多台机器。</li>
<li><strong>Discord</strong>　本章列出的聊天应用案例，文献 5 讨论其如何支持大量并发用户。</li>
<li><strong>Akamai 与 CDN</strong>　Akamai 是原书列出的内容分发网络案例。CDN 把内容分布到不同地点，方便用户就近获取。</li>
<li><strong>Maglev</strong>　原书列举的网络负载均衡器，用于把网络流量分配给后端机器。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

按服务器数量取余时，移除一台机器就可能改变大量键的归属，引发集中的缓存未命中。一致性哈希把服务器和键放在同一个环上，从键出发顺时针查找第一台服务器。这样，增减节点时只有局部区间内的键需要重新分配。让每台真实服务器在环上占多个位置，可以改善分布，但也要为这些虚拟节点保留更多信息。

## 三、按原文顺序梳理的 94 个知识点 {#study-points}

「核心」标出关键判断，「支撑」解释推导和步骤，「背景」保留原文的例子与出处。每组都可以跳回对应的译文或配图。

### 四台服务器时怎样找数据 {#study-rehashing}

[回看译文 · 对服务器数取余](#rehashing)　·　[图 5-1](#fig-5-1)
{.study-source}

1. *核心* **扩展目标**　横向扩展要求把请求和数据高效、均匀地分配到服务器上。
2. *支撑* **初始条件**　缓存服务器池中共有 `N` 台机器。
3. *核心* **传统映射**　先算键的哈希值，再对 `N` 取余，得到服务器索引。
4. *支撑* **索引范围**　对 4 取余时只有 0、1、2、3 四种结果。
5. *背景* **数据集**　例子采用 4 台服务器和 8 个字符串键。
6. *支撑* **一次定位**　`18358617 % 4 = 1`，客户端去服务器 1 读取 `key0`。
7. *支撑* **初始分布**　服务器 0 管 `key1` 和 `key3`，服务器 1 管 `key0` 和 `key4`。
8. *支撑* **其余分布**　服务器 2 管 `key2` 和 `key6`，服务器 3 管 `key5` 和 `key7`。
9. *核心* **适用条件**　池大小固定且数据均匀时，简单取模能很好地分摊负载。

### 一台下线为什么影响多台 {#study-pool-change}

[回看译文 · 缩容后的键分布](#pool-change)　·　[图 5-2](#fig-5-2)
{.study-source}

10. *核心* **变化来源**　新增和移除服务器都会改变取模使用的除数。
11. *支撑* **缩容条件**　移除服务器 1 后，可用机器从 4 台减到 3 台。
12. *核心* **不变的量**　同一个键使用同一个哈希函数，原始哈希值保持不变。
13. *核心* **变化的量**　除数从 4 变成 3，同一个哈希值可能算出不同的余数。
14. *核心* **索引重排**　新列表的 0、1、2 号位置指向服务器 0、2、3。
15. *支撑* **服务器 0**　新分布中，`key0`、`key1`、`key5` 和 `key7` 都指向服务器 0。
16. *支撑* **服务器 2**　索引为 1 的 `key2`、`key4` 和 `key6` 现在都指向服务器 2。
17. *支撑* **服务器 3**　只有 `key3` 的新余数是 2，它由服务器 3 负责。
18. *核心* **同一索引换机器**　`key4` 两次余数都是 1，实际机器却从服务器 1 变成了服务器 2。
19. *核心* **不同索引同一机器**　`key2` 和 `key6` 的余数从 2 变成 1，但仍在服务器 2 上。
20. *支撑* **实际变化集合**　比较两幅图，换机器的是 `key0`、`key3`、`key4`、`key5`、`key7`。
21. *核心* **连带影响**　下线服务器只负责两个键，却有五个键改变了物理归属。
22. *核心* **缓存未命中风暴**　大量客户端按新规则寻址时，新的目标机器上可能没有原先缓存的数据。
23. *核心* **改进目标**　一致性哈希通过缩小重映射范围，缓解集中的缓存未命中。

### 平均会有多少键改变归属 {#study-consistent-hashing}

[回看译文 · 一致性哈希的定义](#consistent-hashing)
{.study-source}

24. *支撑* **定义中的键数**　`k` 表示需要分配的键总数。
25. *支撑* **定义中的槽位**　
` 表示可选槽位的数量。
26. *核心* **平均迁移量**　原文用 `k/n` 描述调整时平均需要重新映射的键数。
27. *核心* **传统哈希表对照**　大多数传统哈希表改变槽位数后，几乎所有键都可能要重新定位。

### 怎样把一条数轴变成环 {#study-hash-ring}

[回看译文 · 哈希空间](#hash-ring)　·　[图 5-3](#fig-5-3)　·　[图 5-4](#fig-5-4)
{.study-source}

28. *背景* **函数选择**　原文用 SHA-1 作为哈希函数 `f` 说明映射空间。
29. *支撑* **下界**　最小的输出值 x₀ 是 0。
30. *支撑* **上界**　最大的输出值 xₙ 是 2¹⁶⁰ − 1。
31. *支撑* **中间位置**　其余输出都落在上下界之间，按大小依次排列。
32. *核心* **首尾相接**　把线性哈希空间的两端接起来就得到了环。
33. *核心* **跨过端点**　从最大值再沿原方向前进，就回到最小值。

### 谁先放上环，谁再上环 {#study-servers}

[回看译文 · 服务器位置](#servers)　·　[图 5-5](#fig-5-5)　·　[把键映射到环上](#keys)　·　[图 5-6](#fig-5-6)
{.study-source}

34. *核心* **机器标识**　服务器可以用 IP 地址或名称来标识。
35. *核心* **服务器映射**　给服务器标识应用函数 `f`，得到它在环上的位置。
36. *支撑* **节点数量**　图 5-5 中 4 台服务器各对应 1 个位置。
37. *核心* **键的映射**　把缓存键放在与服务器相同的哈希空间中。
38. *支撑* **示例键**　图 5-6 把 `key0` 到 `key3` 简写为 `k0` 到 `k3`。
39. *核心* **区别于取余**　本章的环上定位不再对当前服务器数量做取模运算。

### 从一个键出发怎么选机器 {#study-lookup}

[回看译文 · 顺时针查找](#lookup)　·　[图 5-7](#fig-5-7)
{.study-source}

40. *核心* **起点**　先计算键的位置，从这个位置开始查找。
41. *核心* **方向**　沿顺时针前进，遵循所有键都使用的同一规则。
42. *核心* **终点**　遇到第一台可用服务器就停止，忽略途中其他键的位置。
43. *支撑* **前两个键**　在图 5-7 的布局中，`k0` 先遇到 `s0`，`k1` 先遇到 `s1`。
44. *支撑* **后两个键**　沿同样的方向，`k2` 归 `s2`，`k3` 归 `s3`。

### 新增一台和移除一台各会影响谁 {#study-add-server}

[回看译文 · 新增节点](#add-server)　·　[图 5-8](#fig-5-8)　·　[移除一台服务器](#remove-server)　·　[图 5-9](#fig-5-9)
{.study-source}

45. *核心* **新增的影响**　只有顺时针查找时会先遇到新节点的键需要重新分配。
46. *支撑* **加入前**　`k0` 沿顺时针遇到的第一台服务器是 `s0`。
47. *支撑* **加入后**　`s4` 落在 `k0` 与 `s0` 之间，先于 `s0` 被找到。
48. *核心* **不受影响的键**　`k1`、`k2`、`k3` 的第一个可用节点都没有改变。
49. *核心* **移除的影响**　删除服务器只要求原来由它负责的键重新定位。
50. *支撑* **接管过程**　`s1` 下线后，`k1` 沿顺时针找到下一个可用节点 `s2`。
51. *支撑* **保留原归属**　图 5-9 中 `k0`、`k2` 和 `k3` 都还在各自原来的服务器上。

### 少搬数据为什么仍会分布不均 {#study-problems}

[回看译文 · 两个基本问题](#problems)　·　[图 5-10](#fig-5-10)　·　[图 5-11](#fig-5-11)
{.study-source}

52. *背景* **提出者**　原书将这套算法归于 MIT 的卡格尔等人。
53. *核心* **基本过程**　用均匀分布的哈希函数映射服务器和键，再按顺时针确定归属。
54. *核心* **分区含义**　环上相邻两台服务器之间的哈希空间组成一个分区。
55. *核心* **第一类问题**　服务器随时增减，难以让所有分区的大小始终相同。
56. *支撑* **原始格局**　图 5-10 的四个原始服务器位置平均分布，各对应四分之一圈。
57. *支撑* **下线后的格局**　`s1` 下线，`s2` 负责的区间扩大到半圈。
58. *支撑* **分区比较**　`s2` 的分区是 `s0` 或 `s3` 的两倍大。
59. *核心* **第二类问题**　环上的实际键可能分布不均，不同服务器拿到的键数相差很大。
60. *支撑* **极端例子**　图 5-11 中 5 个键有 4 个归 `s2`，`s1` 和 `s3` 都没有键。
61. *核心* **改善办法**　用多个虚拟节点代表一台机器，让一台机器分管多段哈希空间。

### 虚拟节点怎样对应真实机器 {#study-virtual-nodes}

[回看译文 · 虚拟节点和查找](#virtual-nodes)　·　[图 5-12](#fig-5-12)　·　[图 5-13](#fig-5-13)
{.study-source}

62. *核心* **映射方向**　一个虚拟节点指向一台真实服务器，一台服务器可以有多个虚拟节点。
63. *背景* **演示规模**　图中为两台物理服务器各取 3 个虚拟节点，实际系统通常更多。
64. *支撑* **服务器 0**　`s0_0`、`s0_1`、`s0_2` 分别代表它在环上的三个位置。
65. *支撑* **服务器 1**　`s1_0`、`s1_1`、`s1_2` 都指向同一台服务器 1。
66. *核心* **管理单元**　一台真实服务器管理多个分区，负责的弧段可以彼此分离。
67. *支撑* **读图方法**　图 5-12 中，弧段的标签表示该段归哪台真实服务器管理。
68. *核心* **第一步定位**　从键出发顺时针查找，遇到的第一个虚拟节点决定归属。
69. *核心* **第二步定位**　通过虚拟节点与真实节点的对应关系找到目标服务器。
70. *支撑* **查找示例**　图 5-13 中从 `k0` 先找到 `s1_1`，再定位到服务器 1。

### 怎样衡量分配是否均衡 {#study-balance}

[回看译文 · 标准差与存储开销](#balance)
{.study-source}

71. *核心* **虚拟节点数量**　每台机器在环上的代表增多，键分配通常更均衡。
72. *支撑* **标准差含义**　标准差衡量数据的离散程度，越小说明分配结果越接近均值。
73. *背景* **实验之一**　文献 2 的实验中，100 个虚拟节点时标准差约为均值的 10%。
74. *背景* **实验之二**　200 个虚拟节点时，标准差约为均值的 5%。
75. *核心* **空间代价**　虚拟节点越多，需要保存的位置和映射信息就越多。
76. *核心* **参数取舍**　根据系统对均衡程度和存储开销的要求选取数量。

### 先确定范围，再确定接收方 {#study-affected-keys}

[回看译文 · 受影响的键](#affected-keys)　·　[图 5-14](#fig-5-14)　·　[图 5-15](#fig-5-15)
{.study-source}

77. *核心* **定位目的**　增减节点后，先找出哪些键的归属可能改变。
78. *核心* **增加时的起点**　从新增服务器 `s4` 在环上的位置出发。
79. *支撑* **逆向找边界**　从 `s4` 逆时针遇到的第一台服务器是 `s3`。
80. *核心* **新增后的归属**　`s3` 与 `s4` 之间的键从原来的 `s0` 转交给 `s4`。
81. *核心* **移除时的起点**　从被移除服务器 `s1` 原来的位置出发。
82. *支撑* **确定原分区**　从原位置逆时针遇到 `s0`，由此圈定原来归 `s1` 的区间。
83. *核心* **移除后的归属**　`s0` 与 `s1` 之间的键沿顺时针方向交给 `s2`。
84. *核心* **区分两个方向**　逆时针寻找受影响区间的另一端，顺时针确定负责数据的服务器。

### 收益与真实系统中的用法 {#study-wrap-up}

[回看译文 · 总结与应用](#wrap-up)
{.study-source}

85. *核心* **减少重新分配**　增减服务器时只需调整部分键的位置。
86. *核心* **横向扩展**　更均匀的数据分布让系统更容易增加服务器。
87. *支撑* **访问压力**　过多请求落在同一分片上会使负责它的服务器过载。
88. *背景* **热点案例**　三个热门用户的数据集中在一处分片，会让这个分片承担大量访问。
89. *核心* **热点缓解**　将多个热门键分散到不同机器上，可以减轻集中访问带来的压力。
90. *背景* **Dynamo**　亚马逊在数据库的分区组件中使用了一致性哈希。
91. *背景* **Cassandra**　Apache Cassandra 在集群内划分数据时使用了这项技术。
92. *背景* **Discord**　聊天应用是原书列出的另一类实例。
93. *背景* **Akamai**　内容分发网络也可以用到一致性哈希。
94. *背景* **Maglev**　原书最后列出的是网络负载均衡器。

## 四、逻辑关系 {#relations}

### 从取模到哈希环

- 服务器 1 下线 `--因果-->` 除数从 4 变为 3 `--递进-->` 重新计算服务器索引
- 哈希值不变 `--对比-->` 余数和索引对应的机器都可能改变
- 目标机器改变 `--因果-->` 客户端在新位置找不到原有缓存 `--递进-->` 大量缓存未命中
- 对服务器数量取余 `--对比-->` 在固定哈希空间中顺时针查找
- 服务器标识映射到环上 `--并列-->` 缓存键映射到同一个环上

### 如何确定键的去向

- 从键出发 `--递进-->` 顺时针遇到第一个有效节点 `--递进-->` 得到负责的服务器
- s4 加入 k0 与 s0 之间 `--因果-->` k0 改由 s4 负责
- s1 下线 `--因果-->` k1 顺时针继续找到 s2
- 查找数据归属时顺时针走 `--对比-->` 从变动位置找原分区边界时逆时针走

### 为什么引入虚拟节点

- 分区大小不相等 `--并列-->` 各分区内的键数不相等
- 一台真实机器对应多个虚拟节点 `--因果-->` 一台机器可以管理多段分散的区间
- k0 遇到 s1_1 `--递进-->` 查到它代表的服务器 1
- 增加虚拟节点通常能降低分布的标准差 `--对比-->` 维护更多位置会占用额外空间

## 五、易混淆点 {#mixups}

### 用两张表检查取模

1. **服务器减少后，是哈希函数变了吗？** 表 5-1 和表 5-2 每一行的哈希值都相同。发生变化的是取余时的除数，以及服务器列表。
2. **怎么知道一个键有没有换机器？** 先用余数找到列表位置，再比较新旧两个位置上的物理服务器编号。只比较余数会得出错误结论。
3. **为什么 `key4` 两次余数都是 1，却换了机器？** 原来的列表为 `[0, 1, 2, 3]`，新列表为 `[0, 2, 3]`。索引 1 由服务器 1 换成了服务器 2。
4. **为什么 `key2` 的余数变了，却还在原机器上？** 原列表下标 2 和新列表下标 1 恰好都指向服务器 2。
5. **服务器 1 原来只存两个键，怎么有五个键换了机器？** 除了 `key0`、`key4`，原来在服务器 0 上的 `key3` 以及服务器 3 上的 `key5`、`key7` 也更换了目标。
6. **缓存未命中说明数据已经丢失了吗？** 这个例子只说明客户端去新机器上没有查到缓存。仅凭一次未命中，不能断定旧机器上的数据已被删除。

### 用哈希环检查查找方向

7. **`k0` 一定属于 `s0` 吗？** 看顺时针遇到谁。图 5-8 中新加入的 `s4` 就先于 `s0` 被找到。
8. **离键最近的服务器就负责这个键吗？** 查找方向固定为顺时针。即使逆时针方向的服务器更近，也不参与本次选择。
9. **找键和找迁移范围为什么方向相反？** 找归属要顺时针找接收节点。找受影响区间时已经知道变动位置，要从那里逆时针找区间的另一端。
10. **移除 `s1` 后，明明找到了 `s0`，为什么由 `s2` 接收？** `s0` 标明原区间的起点。区间里的键按顺时针规则找到的下一个有效节点是 `s2`。
11. **图 5-8 和图 5-9 要连续看吗？** 两图分别以原来的四台服务器为起点，一张演示增加，一张演示移除。图 5-9 没有保留图 5-8 新增的 `s4`。
12. **平均 `k/n` 是每次都要移动的固定数量吗？** 平均值只描述整体规律。某次实际要移动多少键，取决于受影响的弧段中落了多少键。

### 均衡的含义

13. **分区大一倍，键数就一定多一倍吗？** 弧长描述的是哈希空间，键数要看具体落点。图 5-10 展示弧长差异，图 5-11 展示键数差异。
14. **三个虚拟节点代表三份数据吗？** 这里表示同一台真实服务器在环上有三个位置。原文没有据此为每个键保存三份数据。
15. **`s1_1` 是另一台服务器吗？** 它和 `s1_0`、`s1_2` 都指向真实服务器 1。
16. **实验里的 5% 是要迁移的键占 5% 吗？** 5% 表示标准差约为均值的 5%，描述分布的离散程度。
17. **虚拟节点越多越好吗？** 增加虚拟节点通常让分布更均衡，也要占用更多空间来保存映射信息。
18. **同一个热门键能靠增加虚拟节点自动分散吗？** 一个键沿顺时针仍找到同一个归属节点。名人案例展示的是把多个不同的热门键分散到不同分片。

## 六、一句话总结 {#takeaway}

沿环顺时针找归属，增减节点只迁移局部的键，用虚拟节点改善均衡。

[返回译文开头](#purpose)　·　[回到术语速查](#review)
