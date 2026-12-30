# 第 13 章 · 设计搜索自动补全系统
# 第 13 章 · 设计搜索自动补全系统
[ByteByteGo · Design A Search Autocomplete System](https://bytebytego.com/courses/system-design-interview/design-a-search-autocomplete-system)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在谷歌搜索或亚马逊购物时，当你在搜索框中输入时，系统会显示一个或多个匹配该搜索词的匹配对象。此功能被称为自动补全、提前输入、边输入边搜索或增量搜索。<a href="/design-notes/cases/ch13/#fig-13-1">图 13-1</a> 展示了 Google 搜索中当在搜索框中输入“dinner”时，显示自动填写结果列表的示例。搜索自动补全是许多产品的重要功能。这就引出了面试问题：设计一个搜索自动补全系统，也称为“设计前 k 条”或“设计最热门搜索查询”。</p>
<figure id="fig-13-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-1">
  <img src="/design-notes/cases/ch13/fig-13-1.svg" alt="输入 dinner 时搜索框显示的候选列表" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-1</span> <span class="td-fig-caption">输入 dinner 时搜索框显示的候选列表</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>应对任何系统设计面试问题的第一步，就是问足够多的问题来澄清需求。以下是候选人与面试官互动的一个示例：</p>
<blockquote>
<p>候选人：匹配只支持在搜索查询开头，还是在搜索查询中间也支持？<br>
面试官 ：仅在搜索查询开头。</p>
</blockquote>
<blockquote>
<p>候选人 ：系统应返回多少个自动补全建议？<br>
面试官 ：5</p>
</blockquote>
<blockquote>
<p>候选人 ：系统如何判断要回复哪 5 个建议？<br>
面试官：这取决于受欢迎程度，也取决于历史查询频率。</p>
</blockquote>
<blockquote>
<p>候选人 ：系统支持拼写检查吗？<br>
面试官 ：不支持拼写检查或自动更正。</p>
</blockquote>
<blockquote>
<p>候选人 ：搜索查询是用英语进行的吗？<br>
面试官 ：是的。如果时间允许，最后我们可以讨论多语言支持。</p>
</blockquote>
<blockquote>
<p>候选人 ：我们允许使用大写和特殊字符吗？<br>
面试官 ：不，我们假设所有搜索查询都包含小写字母。</p>
</blockquote>
<blockquote>
<p>候选人：有多少用户使用该产品？<br>
面试官 ：1000 万 DAU。</p>
</blockquote>
<p>Requirements 要求</p>
<p>以下是要求的摘要：</p>
<ul>
<li>
<p>快速响应时间：当用户输入搜索查询时，自动补全建议必须足够快地显示。一篇关于 Facebook 自动补全系统的文章<a href="/design-notes/cases/ch13/#ref-1">[1]</a>显示，该系统需要在 100 毫秒内返回结果。否则会导致卡顿。</p>
</li>
<li>
<p>相关性：自动补全建议应与搜索词相关。</p>
</li>
<li>
<p>已排序：系统返回的结果必须按受欢迎程度或其他排名模型进行排序。</p>
</li>
<li>
<p>可扩展性：系统能够处理高流量。</p>
</li>
<li>
<p>高可用：当系统部分离线、运行速度变慢或出现意外网络错误时，系统应保持可用和可访问性。</p>
</li>
</ul>
<h3 id="part-3">粗略估算<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<ul>
<li>
<p>假设每日活跃用户（DAU）为 1000 万。</p>
</li>
<li>
<p>普通人每天进行10次搜索。</p>
</li>
<li>
<p>每个查询字符串 20 字节的数据：</p>
</li>
<li>
<p>假设我们使用 ASCII 字符编码。1 个字符 = 1 字节</p>
</li>
<li>
<p>假设查询包含 4 个单词，每个单词平均包含 5 个字符。</p>
</li>
<li>
<p>也就是每查询 4 x 5 = 20 字节。</p>
</li>
<li>
<p>对于搜索框中输入的每个字符，客户端都会向后台发送自动补全建议请求。平均每个搜索查询会发送20个请求。例如，当你输入“晚餐”时，接下来的 6 个请求都会被发送到后端。</p>
</li>
</ul>
<p>搜索？q=dinner</p>
<ul>
<li>
<p>每秒 24,000 次查询（QPS）= 10,000,000 名用户 * 10 次/天 * 20 个字符 / 24 小时 / 3600 秒。</p>
</li>
<li>
<p>峰值 QPS = QPS * 2 = ~48,000</p>
</li>
<li>
<p>假设每日查询中有 20%是新查询。1000 万次 * 10 次查询/天 * 每次查询 20 字节 * 20% = 0.4 GB。这意味着每天会新增 0.4GB 的数据到存储中。</p>
</li>
</ul>
<p>第二步　提出总体设计并达成共识。</p>
<p>在高层面，系统分为两个部分：</p>
<ul>
<li>
<p>数据收集服务：它收集用户输入的查询并实时汇总。对于大型数据集，实时处理并不实用;不过，这是一个不错的起点。我们将深入探讨一个更现实的解决方案。</p>
</li>
<li>
<p>查询服务：给定搜索查询或前缀，返回 5 个最常被搜索的词。</p>
</li>
</ul>
<h2 id="part-11">数据收集服务<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h2>
<p>让我们用一个简化的例子来了解数据收集服务是如何运作的。假设我们有一个频率表，用于存储查询字符串及其频率，如<a href="/design-notes/cases/ch13/#fig-13-2">图 13-2</a> 所示。一开始，频率表是空的。之后，用户依次输入“twitch”、“twitter”、“twitter”和“twillo”等查询。<a href="/design-notes/cases/ch13/#fig-13-2">图 13-2</a> 显示了频率表的更新方式。</p>
<figure id="fig-13-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-2">
  <img src="/design-notes/cases/ch13/fig-13-2.svg" alt="四次搜索后，twitter 出现两次，另外两个词各一次" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-2</span> <span class="td-fig-caption">四次搜索后，twitter 出现两次，另外两个词各一次</span></figcaption>
</figure><h3 id="part-6">Query service 查询服务<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>假设我们有一个频率表，如表1所示。它有两个字段。</p>
<ul>
<li>
<p>查询：它存储查询字符串。</p>
</li>
<li>
<p>频率：表示查询被搜索的次数。</p>
</li>
</ul>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">Query</th>
      <th scope="col" style="text-align: left">Frequency</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">twitter</td>
      <td style="text-align: left">35</td>
    </tr>
    <tr>
      <td style="text-align: left">twitch</td>
      <td style="text-align: left">29</td>
    </tr>
    <tr>
      <td style="text-align: left">twilight</td>
      <td style="text-align: left">25</td>
    </tr>
    <tr>
      <td style="text-align: left">twin peak</td>
      <td style="text-align: left">21</td>
    </tr>
    <tr>
      <td style="text-align: left">twitch prime</td>
      <td style="text-align: left">18</td>
    </tr>
    <tr>
      <td style="text-align: left">twitter search</td>
      <td style="text-align: left">14</td>
    </tr>
    <tr>
      <td style="text-align: left">twillo</td>
      <td style="text-align: left">10</td>
    </tr>
    <tr>
      <td style="text-align: left">twin peak sf</td>
      <td style="text-align: left">8</td>
    </tr>
  </tbody>
</table>
</div>

<p>表1</p>
<p>当用户在搜索框中输入“tw”时，会显示以下搜索前 5 条查询（见<a href="/design-notes/cases/ch13/#fig-13-3">图 13-3</a>），前提是频率表基于表 1。</p>
<figure id="fig-13-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-3">
  <img src="/design-notes/cases/ch13/fig-13-3.svg" alt="前缀 tw 对应的五条热门建议" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-3</span> <span class="td-fig-caption">前缀 tw 对应的五条热门建议</span></figcaption>
</figure><p>要获取前 5 个最常被搜索的查询，请执行以下 SQL 查询：</p>
<figure id="fig-13-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-4">
  <img src="/design-notes/cases/ch13/fig-13-4.svg" alt="通过前缀匹配、频次降序和 LIMIT 5 得到建议" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-4</span> <span class="td-fig-caption">通过前缀匹配、频次降序和 LIMIT 5 得到建议</span></figcaption>
</figure><p>当数据集较小时，这是一种可接受的解决方案。当数据库规模较大时，访问数据库就成为瓶颈。我们将深入探讨优化方法。</p>
<h2 id="part-7">第三步　深入设计<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h2>
<p>在高层设计中，我们讨论了数据采集服务和查询服务。高层设计并非最优，但作为一个不错的起点。在本节中，我们将深入探讨几个组件，并探讨以下优化方法：</p>
<ul>
<li>
<p>数据结构</p>
</li>
<li>
<p>数据收集服务</p>
</li>
<li>
<p>Query service 查询服务</p>
</li>
<li>
<p>扩展存储空间</p>
</li>
<li>
<p>行动</p>
</li>
</ul>
<p>数据结构</p>
<p>在高层设计中，关系型数据库用于存储。然而，从关系型数据库中获取前 5 个搜索查询效率较低。数据结构 trie（前缀树）被用来克服这个问题。由于 trie 数据结构对系统至关重要，我们将投入大量时间设计一个定制化的 trie。请注意，部分观点来自文章<a href="/design-notes/cases/ch13/#ref-2">[2]</a>和<a href="/design-notes/cases/ch13/#ref-3">[3]</a>。</p>
<p>理解基本的 trie 数据结构对于本面试问题至关重要。不过，这更多是数据结构问题，而非系统设计问题。此外，许多在线资料也解释了这一概念。在本章中，我们只会概述 trie 数据结构，并重点讨论如何优化基本 trie 以提升响应时间。</p>
<p>（发音为“try”）是一种树状数据结构，能够紧凑地存储字符串。名称来源于单词 retrieval，表明它专为字符串检索操作设计。trie 的主要理念包括以下几点：</p>
<ul>
<li>
<p>trie 是一种树状数据结构。</p>
</li>
<li>
<p>根节点表示一个空字符串。</p>
</li>
<li>
<p>每个节点存储一个字符，拥有26个子节点，每个子节点对应一个可能的字符。为了节省空间，我们不会画空链接。</p>
</li>
<li>
<p>每个树节点代表一个单词或一个前缀字符串。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch13/#fig-13-5">图 13-5</a> 显示了一个带有搜索词“tree”、“try”、“true”、“toy”、“wish”、“win”的 trie。搜索查询会用更粗的边框突出显示。</p>
<figure id="fig-13-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-5">
  <img src="/design-notes/cases/ch13/fig-13-5.svg" alt="共享前缀的词沿同一条路径向下延伸" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-5</span> <span class="td-fig-caption">共享前缀的词沿同一条路径向下延伸</span></figcaption>
</figure><p>基本的 trie 数据结构将字符存储在节点中。为了支持按频率排序，需要在节点中包含频率信息。假设我们有以下频率表。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">Query</th>
      <th scope="col" style="text-align: left">Frequency</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">tree</td>
      <td style="text-align: left">10</td>
    </tr>
    <tr>
      <td style="text-align: left">try</td>
      <td style="text-align: left">29</td>
    </tr>
    <tr>
      <td style="text-align: left">true</td>
      <td style="text-align: left">35</td>
    </tr>
    <tr>
      <td style="text-align: left">toy</td>
      <td style="text-align: left">14</td>
    </tr>
    <tr>
      <td style="text-align: left">wish</td>
      <td style="text-align: left">25</td>
    </tr>
    <tr>
      <td style="text-align: left">win</td>
      <td style="text-align: left">50</td>
    </tr>
  </tbody>
</table>
</div>

<p>表2</p>
<p>在向节点添加频率信息后，更新后的 trie 数据结构如<a href="/design-notes/cases/ch13/#fig-13-6">图 13-6</a> 所示。</p>
<figure id="fig-13-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-6">
  <img src="/design-notes/cases/ch13/fig-13-6.svg" alt="在完整词的节点上标注搜索次数" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-6</span> <span class="td-fig-caption">在完整词的节点上标注搜索次数</span></figcaption>
</figure><p>自动补全如何与 trie 一起工作？在深入算法之前，让我们先定义一些术语。</p>
<ul>
<li>
<p>前缀长度</p>
</li>
<li>
<p>内节点总数</p>
</li>
<li>
<p>给定节点的子节点数量</p>
</li>
</ul>
<p>以下是获取搜索次数最多的前 k 查询的步骤：</p>
<p>找到前缀。时间复杂度：O（p）。</p>
<p>从前缀节点遍历子树以获取所有有效子节点。如果子项能够构成有效的查询字符串，则该子节点为有效。时间复杂度：O（c）</p>
<p>把孩子分好，排在前列。 时间复杂度：O（clogc）</p>
<p>让我们用<a href="/design-notes/cases/ch13/#fig-13-7">图 13-7</a> 所示的例子来解释算法。假设 k 等于 2，用户在搜索框中输入“tr”。该算法的工作原理如下：</p>
<ul>
<li>
<p>步骤 1：找到前缀节点“tr”。</p>
</li>
<li>
<p>步骤 2：遍历子树以获取所有有效子节点。在这种情况下，节点 [tree： 10]、[true： 35]、[try： 29] 是有效的。</p>
</li>
<li>
<p>步骤 3：把孩子分好，选出前两名。[true： 35] 和 [try： 29] 是前缀为“tr”的前两个查询。</p>
</li>
</ul>
<figure id="fig-13-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-7">
  <img src="/design-notes/cases/ch13/fig-13-7.svg" alt="沿 t、tr 定位，遍历子树后按频次选出前两项" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-7</span> <span class="td-fig-caption">沿 t、tr 定位，遍历子树后按频次选出前两项</span></figcaption>
</figure><p>该算法的时间复杂度为上述每一步所花费时间的总和：O（p） + O（c） + O（clogc）</p>
<p>上述算法很简单。不过，它太慢了，因为在最坏情况下，我们需要走遍整个尝试才能获得顶尖 k 的结果。以下是两个优化方案：</p>
<p>限制前缀的最大长度</p>
<p>在每个节点缓存顶级搜索查询</p>
<p>让我们逐一来看这些优化。</p>
<p>限制前缀的最大长度</p>
<p>用户很少在搜索框中输入长篇搜索查询。因此，可以安全地说 p 是一个小整数，比如 50。如果我们限制前缀的长度，“查找前缀”的时间复杂度可以从 O（p） 缩减到 O（小常数）， 也就是 O（1）。</p>
<p>在每个节点缓存顶级搜索查询</p>
<p>为了避免遍历整个 tri，我们在每个节点存储了最常用的前 k 个查询。由于 5 到 10 个自动补全建议对用户来说就足够了，k 是一个相对较小的数字。在我们的具体案例中，只有前 5 个搜索查询被缓存。</p>
<p>通过在每个节点缓存顶级搜索查询，我们大大降低了检索前5条查询所需的时间复杂度。然而，这种设计需要大量空间来在每个节点存储顶级查询。用时间换取空间非常值得，因为快速响应时间非常重要。</p>
<p><a href="/design-notes/cases/ch13/#fig-13-8">图 13-8</a> 显示了更新后的 trie 数据结构。每个节点上存储了前 5 个查询。例如，前缀为“be”的节点存储以下内容：[best： 35， bet： 29， bee： 20， be： 15， beer： 10]。</p>
<figure id="fig-13-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-8">
  <img src="/design-notes/cases/ch13/fig-13-8.svg" alt="为每个前缀保存一份候选榜单，读取时不再遍历全部后代" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-8</span> <span class="td-fig-caption">为每个前缀保存一份候选榜单，读取时不再遍历全部后代</span></figcaption>
</figure><p>在应用上述两项优化后，让我们重新审视算法的时间复杂度：</p>
<p>找到前缀节点。时间复杂度：O（1）</p>
<p>返回顶部 k。由于顶 k 个查询被缓存，这一步的时间复杂度为 O（1）。</p>
<p>由于每个步骤的时间复杂度被简化为 O（1）， 我们的算法只需 O（1） 就能获取顶 k 个查询。</p>
<h3 id="part-5">数据收集服务<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>在我们之前的设计中，每当用户输入搜索查询时，数据都会实时更新。这种方法并不实际，原因如下：</p>
<ul>
<li>
<p>用户每天可能输入数十亿次查询。对每个查询更新试用会显著拖慢查询服务的速度。</p>
</li>
<li>
<p>顶级推荐在构建后可能变化不大。因此，无需频繁更新 trie。</p>
</li>
</ul>
<p>为了设计一个可扩展的数据收集服务，我们会考察数据的来源以及数据的使用方式。像 Twitter 这样的实时应用需要最新的自动补全建议。然而，许多谷歌关键词的自动补全建议在日常变化可能不大。</p>
<p>尽管使用场景不同，数据收集服务的基本基础依然不变，因为构建数据数据通常来自分析或日志服务。</p>
<p><a href="/design-notes/cases/ch13/#fig-13-9">图 13-9</a>显示了重新设计的数据收集服务。每个组成部分都会逐一审视。</p>
<figure id="fig-13-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-9">
  <img src="/design-notes/cases/ch13/fig-13-9.svg" alt="追加日志经过聚合和异步建树，生成持久快照并加载到缓存" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-9</span> <span class="td-fig-caption">追加日志经过聚合和异步建树，生成持久快照并加载到缓存</span></figcaption>
</figure><p>分析日志。 它存储关于搜索查询的原始数据。日志仅为追加，不进行索引。表 3 展示了日志文件的一个示例。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">query</th>
      <th scope="col" style="text-align: left">time</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">tree</td>
      <td style="text-align: left">2019-10-01 22:01:01</td>
    </tr>
    <tr>
      <td style="text-align: left">try</td>
      <td style="text-align: left">2019-10-01 22:01:05</td>
    </tr>
    <tr>
      <td style="text-align: left">tree</td>
      <td style="text-align: left">2019-10-01 22:01:30</td>
    </tr>
    <tr>
      <td style="text-align: left">toy</td>
      <td style="text-align: left">2019-10-01 22:02:22</td>
    </tr>
    <tr>
      <td style="text-align: left">tree</td>
      <td style="text-align: left">2019-10-02 22:02:42</td>
    </tr>
    <tr>
      <td style="text-align: left">try</td>
      <td style="text-align: left">2019-10-03 22:03:03</td>
    </tr>
  </tbody>
</table>
</div>

<p>表3</p>
<p>聚合器。 分析日志的大小通常非常庞大，而且数据格式不正确。我们需要汇总数据，以便系统能轻松处理。</p>
<p>根据使用场景，我们可能会以不同的方式汇总数据。对于像 Twitter 这样的实时应用，我们会在更短的时间间隔内汇总数据，因为实时结果非常重要。另一方面，较少聚合数据，比如每周一次，对于许多应用场景来说可能已经足够。在面试过程中，核实实时结果是否重要。我们假设 trie 每周都会重建一次。</p>
<p>Aggregated Data. 汇总数据。</p>
<p>表4展示了汇总周数据的一个示例。“时间”字段表示一周的开始时间。“频率”字段是该周对应查询出现次数的总和。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">query</th>
      <th scope="col" style="text-align: left">time</th>
      <th scope="col" style="text-align: left">frequency</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">tree</td>
      <td style="text-align: left">2019-10-01</td>
      <td style="text-align: left">12000</td>
    </tr>
    <tr>
      <td style="text-align: left">tree</td>
      <td style="text-align: left">2019-10-08</td>
      <td style="text-align: left">15000</td>
    </tr>
    <tr>
      <td style="text-align: left">tree</td>
      <td style="text-align: left">2019-10-15</td>
      <td style="text-align: left">9000</td>
    </tr>
    <tr>
      <td style="text-align: left">toy</td>
      <td style="text-align: left">2019-10-01</td>
      <td style="text-align: left">8500</td>
    </tr>
    <tr>
      <td style="text-align: left">toy</td>
      <td style="text-align: left">2019-10-08</td>
      <td style="text-align: left">6256</td>
    </tr>
    <tr>
      <td style="text-align: left">toy</td>
      <td style="text-align: left">2019-10-15</td>
      <td style="text-align: left">8866</td>
    </tr>
  </tbody>
</table>
</div>

<p>表4</p>
<p>工人。 工作者是一组服务器，它们在固定时间间隔执行异步作业。他们构建 trie 数据结构并将其存储在 Trie DB 中。</p>
<p>缓存是一种分布式缓存系统，将 trie 保存在内存中以实现快速读取。它每周都会对数据库进行快照。</p>
<p>试着 DB。Trie DB 是持久存储。有两种存储方式用于存储数据：</p>
<p>文档存储：由于每周都会构建新 trie，我们可以定期对其进行快照，将其序列化，并将序列化的数据存储在数据库中。像 MongoDB <a href="/design-notes/cases/ch13/#ref-4">[4]</a> 这样的文档存储非常适合序列化数据。</p>
<p>键值存储：通过应用以下逻辑，可以用哈希表形式<a href="/design-notes/cases/ch13/#ref-4">[4]</a>表示一个 trie：</p>
<ul>
<li>
<p>tri 中的每个前缀都映射到哈希表中的一个键。</p>
</li>
<li>
<p>每个 trie 节点上的数据都映射到哈希表中的某个值。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch13/#fig-13-10">图 13-10</a> 显示了 trie 表与哈希表之间的映射。</p>
<figure id="fig-13-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-10">
  <img src="/design-notes/cases/ch13/fig-13-10.svg" alt="前缀 b、be、bee 等分别对应自己的键值记录" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-10</span> <span class="td-fig-caption">前缀 b、be、bee 等分别对应自己的键值记录</span></figcaption>
</figure><p>在<a href="/design-notes/cases/ch13/#fig-13-10">图 13-10</a> 中，左侧的每个 trie 节点映射到右侧的 &lt;key 值 &gt; 对。如果您不清楚键值存储的工作原理，请参阅“设计键值存储”章节。</p>
<h2 id="part-12">Query service 查询服务<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h2>
<p>在高层设计中，查询服务直接调用数据库以获取前 5 个结果。<a href="/design-notes/cases/ch13/#fig-13-11">图 13-11</a>显示了改进的设计，因为之前的设计效率低下。</p>
<figure id="fig-13-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-11">
  <img src="/design-notes/cases/ch13/fig-13-11.svg" alt="请求经负载均衡器和 API 服务器到达缓存，未命中时回源" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-11</span> <span class="td-fig-caption">请求经负载均衡器和 API 服务器到达缓存，未命中时回源</span></figcaption>
</figure><p>向负载均衡器发送搜索查询。</p>
<p>负载均衡器将请求路由到 API 服务器。</p>
<p>服务器从 Trie 缓存获取 trie 数据，并为客户端构建自动补全建议。</p>
<p>如果数据不在 Trie 缓存中，我们会将数据补充回缓存。这样，所有此后对同一前缀的请求都会从缓存中返回。缓存未命中可能发生在缓存服务器内存不足或离线时。</p>
<p>查询服务需要极其快速的速度。我们提出以下优化方案：</p>
<ul>
<li>
<p>AJAX 请求。对于 Web 应用程序，浏览器通常会发送 AJAX 请求以获取自动补全结果。AJAX 的主要优势在于发送/接收请求/响应不会刷新整个网页。</p>
</li>
<li>
<p>浏览器缓存。对于许多应用程序来说，自动补全搜索建议在短时间内可能变化不大。因此，自动补全建议可以保存在浏览器缓存中，以便后续请求直接从缓存获取结果。谷歌搜索引擎使用相同的缓存机制。<a href="/design-notes/cases/ch13/#fig-13-12">图 13-12</a> 显示了在谷歌搜索引擎输入“system design interview”时的响应头。如你所见，谷歌会在浏览器中缓存结果 1 小时。请注意：“cache-control”中的“私有”意味着结果仅供单个用户使用，不得通过共享缓存缓存。“max-age=3600”表示缓存有效期为 3600 秒，即一小时。</p>
</li>
</ul>
<figure id="fig-13-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-12">
  <img src="/design-notes/cases/ch13/fig-13-12.svg" alt="private 限制共享缓存，max\-age 为 3600 秒" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-12</span> <span class="td-fig-caption">private 限制共享缓存，max-age 为 3600 秒</span></figcaption>
</figure><ul>
<li>数据采样：对于大型系统来说，记录每一个搜索查询都需要大量处理能力和存储空间。数据抽样很重要。例如，系统记录的只有每 N 个请求中只有 1 个。</li>
</ul>
<p>行动</p>
<p>Trie 是自动补全系统的核心组件。让我们来看看 tri 操作（创建、更新和删除）是如何工作的。</p>
<p>Create 创建</p>
<p>Trie 由工作人员利用汇总数据创建。数据来源来自 Analytics Log/DB。</p>
<p>Update 更新</p>
<p>更新 tri 有两种方式。</p>
<p>选项一：每周更新 trie。一旦新尝试创建，新的尝试就会取代旧的。</p>
<p>选项二：直接更新单个 trie 节点。我们尽量避免这项行动，因为它很慢。然而，如果 tri 的大小较小，则这是一个可接受的解决方案。当我们更新一个 trie 节点时，必须更新其一直到根节点的祖先节点，因为祖节点会存储子节点的顶层查询。<a href="/design-notes/cases/ch13/#fig-13-13">图 13-13</a> 展示了更新操作的工作原理示例。在左侧，搜索查询“beer”的原始值为 10。右侧更新为 30。如你所见，该节点及其祖先节点的“啤酒”值更新为 30。</p>
<figure id="fig-13-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-13">
  <img src="/design-notes/cases/ch13/fig-13-13.svg" alt="beer 从 10 次增加到 30 次，祖先节点的候选顺序也随之变化" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-13</span> <span class="td-fig-caption">beer 从 10 次增加到 30 次，祖先节点的候选顺序也随之变化</span></figcaption>
</figure><p>Delete 删除</p>
<p>我们必须删除充满仇恨、暴力、性露骨或危险的自动补全建议。我们在 Trie 缓存前添加一层过滤层（见<a href="/design-notes/cases/ch13/#fig-13-14">图 13-14</a>），以过滤不需要的建议。拥有滤波层让我们能够根据不同的过滤规则灵活地去除结果。不需要的建议会以异步方式从数据库中物理移除，以便使用正确的数据集在下一次更新周期中构建 trie。</p>
<figure id="fig-13-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-14">
  <img src="/design-notes/cases/ch13/fig-13-14.svg" alt="过滤层在候选送达 API 服务器之前检查内容" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-14</span> <span class="td-fig-caption">过滤层在候选送达 API 服务器之前检查内容</span></figcaption>
</figure><h2 id="part-14">扩展存储空间<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h2>
<p>既然我们已经开发出一套系统，可以向用户提供自动补全查询，那么当 tri 变得过大无法容纳在一台服务器时，是时候解决可扩展性问题了。</p>
<p>由于英语是唯一支持的语言，简单的分片方式是基于第一个字符。以下是一些例子。</p>
<ul>
<li>
<p>如果需要两台服务器作为存储，我们可以在第一台服务器上存储以“a”到“m”开头的查询，在第二台服务器上存储“n”到“z”的查询。</p>
</li>
<li>
<p>如果需要三台服务器，可以将查询拆分为“a”到“&rsquo;&rsquo;、&lsquo;&lsquo;到 &lsquo;r&rsquo;和&rsquo;s&rsquo;到 &lsquo;z&rsquo;。</p>
</li>
</ul>
<p>按照这个逻辑，我们可以将查询分割到最多 26 个服务器，因为英文中有 26 个字母字符。我们先把基于第一个角色的分片定义为一级分片。为了存储超过 26 台服务器的数据，我们可以在第二层甚至第三层分片。例如，以 &lsquo;a&rsquo; 开头的数据查询可以被拆分为 4 个服务器：&lsquo;aa-ag&rsquo;、&lsquo;ah-an&rsquo;、&lsquo;ao-au&rsquo; 和 &lsquo;av-az&rsquo;。</p>
<p>乍一看，这种做法似乎合理，但你会发现以字母“c”开头的词远多于“x”。这造成了不均匀的分布。</p>
<p>为缓解数据失衡问题，我们分析了历史数据分布模式，并应用更智能的分片逻辑，如<a href="/design-notes/cases/ch13/#fig-13-15">图 13-15</a> 所示。分片映射管理器维护一个查找数据库，用于识别行应存储的位置。例如，如果对“s”和“u”、“v”、“w”、“x”、“y”和“z”的历史查询数量相近，我们可以维护两个分片：一个用于“s”，一个用于“u”到“z”。</p>
<figure id="fig-13-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-15">
  <img src="/design-notes/cases/ch13/fig-13-15.svg" alt="先查分片映射，再到对应数据库获取前缀数据" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-15</span> <span class="td-fig-caption">先查分片映射，再到对应数据库获取前缀数据</span></figcaption>
</figure><p>第四步　收尾</p>
<p>在你完成深度分析后，面试官可能会问你一些后续问题。</p>
<blockquote>
<p>面试官：你如何将设计扩展到支持多种语言？</p>
</blockquote>
<p>为了支持其他非英语查询，我们将 Unicode 字符存储在 trie 节点中。如果你不熟悉 Unicode，这里有定义：“编码标准涵盖了世界上所有书写系统的所有字符，无论现代还是古代”<a href="/design-notes/cases/ch13/#ref-5">[5]</a>。</p>
<blockquote>
<p>面试官：如果一个国家的热门搜索查询与其他国家不同，会怎样？</p>
</blockquote>
<p>在这种情况下，我们可能会为不同国家构建不同的试球。为了提高响应速度，我们可以将尝试存储在 CDN 中。</p>
<blockquote>
<p>面试官：我们如何支持热门（实时）搜索查询？</p>
</blockquote>
<p>假设有新闻事件爆发，某个搜索查询会突然变得流行起来。我们的原始设计无法奏效，因为：</p>
<ul>
<li>
<p>离线工作者尚未安排更新 tri，因为该 tri 是按周运行的。</p>
</li>
<li>
<p>即使已经排程了，构建试点也太耗时。</p>
</li>
</ul>
<p>构建实时搜索自动补全很复杂，超出本课程的范围，因此我们只提供一些想法：</p>
<ul>
<li>
<p>通过分片来减少工作数据集。</p>
</li>
<li>
<p>更改排名模型，并为最近的搜索查询赋予更多权重。</p>
</li>
<li>
<p>数据可能以流的形式出现，因此我们无法一次性访问所有数据。流式数据意味着数据是持续生成的。流处理需要另一套系统：Apache Hadoop MapReduce <a href="/design-notes/cases/ch13/#ref-6">[6]</a>、Apache Spark Streaming <a href="/design-notes/cases/ch13/#ref-7">[7]</a>、Apache Storm <a href="/design-notes/cases/ch13/#ref-8">[8]</a>、Apache Kafka <a href="/design-notes/cases/ch13/#ref-9">[9]</a>等。由于所有这些主题都需要特定的领域知识，我们在这里不展开详细讨论。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-15">参考材料<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h2>
<p>预打查询的生命周期：</p>
<p>我们如何构建 Prefixy：一个用于驱动自动补全的可扩展前缀搜索服务：</p>
<p>前缀哈希树：一种基于分布式哈希表的索引数据结构：</p>
<p>维基百科：https://en.wikipedia.org/wiki/MongoDB</p>
<p>常见问题：https://www.unicode.org/faq/basic_q.html</p>
<p>流媒体：https://spark.apache.org/streaming/</p>
<p>阿帕奇风暴：https://storm.apache.org/</p>
<p>阿帕奇卡夫卡：https://kafka.apache.org/documentation/</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>查找结构 · 5 组</summary>
  <div><ul>
<li><strong>前缀</strong>　从字符串首字符开始的一段连续内容。</li>
<li><strong>Trie</strong>　多个字符串共享开头路径的树。</li>
<li><strong>根节点</strong>　表示空字符串的起点。</li>
<li><strong>词频</strong>　完整查询在统计周期内出现的次数。</li>
<li><strong>TopK</strong>　按某项指标排在最前面的 k 条结果。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>收集与存储 · 5 组</summary>
  <div><ul>
<li><strong>追加日志</strong>　新事件按到达顺序写到末尾。</li>
<li><strong>聚合</strong>　将大量记录按词和时间窗口汇总。</li>
<li><strong>快照</strong>　保存某个时刻的完整数据状态。</li>
<li><strong>序列化</strong>　把内存结构转成便于存储和传输的形式。</li>
<li><strong>分片</strong>　将数据按规则分到多个存储节点。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>在线服务 · 4 组</summary>
  <div><ul>
<li><strong>AJAX</strong>　网页不整体刷新就能与服务器交换数据的方式。</li>
<li><strong>回填</strong>　从数据库取出缺少的数据并写入缓存。</li>
<li><strong>采样</strong>　只收集部分请求作为统计样本。</li>
<li><strong>Unicode</strong>　用统一编码表示多种文字的标准。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

用户每输入一个字符，都可能触发一次补全请求。直接按前缀查表再按频次排序容易成为瓶颈，因此把常用候选预先保存在前缀树节点上。离线任务聚合日志并重建索引，在线服务通过缓存读取结果。面对实时热点和不同语言地区，更新频率与分片策略也要相应改变。

## 三、按原文顺序梳理的 42 个知识点 {#study-points}

### 输入一个词时会发生什么 {#study-part-1}

[回看译文](#part-1) · [图 13-1](#fig-13-1)
{.study-source}

1. *核心* **触发条件**　随着用户输入变化，系统不断给出新建议。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **匹配规则**　只考虑以输入内容开头的词。
3. *核心* **排序规则**　按历史频次取前五条。
4. *核心* **响应目标**　尽量在 100 毫秒内返回。
5. *支撑* **范围限制**　先处理小写英文，不做纠错。
6. *支撑* **可用性**　部分服务异常仍应能返回建议。

### 粗略估算 {#study-part-3}

[回看译文](#part-3)
{.study-source}

7. *核心* **请求放大**　每次搜索平均触发 20 次补全。
8. *核心* **新增数据**　每天约增加 0.4 GB 查询文本。
9. *支撑* **峰值估计**　在原文平均估算上乘二。
10. *背景* **dinner**　六个字符对应六次前缀查询。

### 数据收集 {#study-part-5}

[回看译文](#part-5) · [图 13-2](#fig-13-2)
{.study-source}

11. *核心* **计数**　按完整搜索词维护出现次数。

### 查询服务 {#study-part-6}

[回看译文](#part-6) · [表 13-1](#tbl-13-1) · [图 13-3](#fig-13-3) · [图 13-4](#fig-13-4)
{.study-source}

12. *核心* **查询步骤**　先按前缀筛选，再按频次降序截取结果。
13. *背景* **示例结果**　twitter 排第一，twitch prime 排第五。

### 前缀树的结构 {#study-part-8}

[回看译文](#part-8) · [图 13-5](#fig-13-5) · [表 13-2](#tbl-13-2) · [图 13-6](#fig-13-6)
{.study-source}

14. *核心* **共享路径**　同一前缀只需表示一次。
15. *核心* **词尾标记**　路径可能只是前缀，也可能对应完整查询。
16. *支撑* **分支上限**　小写英文模型下每个节点最多有 26 个子节点。
17. *支撑* **频次信息**　在完整查询对应的节点记录热度。

### 如何找出前 k 项 {#study-part-9}

[回看译文](#part-9) · [图 13-7](#fig-13-7)
{.study-source}

18. *核心* **定位**　沿前缀的字符逐层查找。
19. *核心* **枚举**　遍历子树找出有效查询。
20. *核心* **排序**　对候选词按频次降序排列。
21. *背景* **tr**　示例 true 的 35 次和 try 的 29 次排在 tree 的 10 次前面。

### 限制前缀长度并缓存热门查询 {#study-part-10}

[回看译文](#part-10) · [图 13-8](#fig-13-8)
{.study-source}

22. *核心* **空间换时间**　预存每个前缀的热门候选。
23. *核心* **常数条件**　前缀长度和返回条数都有固定上限。

### 数据收集服务 {#study-part-11}

[回看译文](#part-11) · [图 13-9](#fig-13-9) · [表 13-3](#tbl-13-3) · [表 13-4](#tbl-13-4) · [图 13-10](#fig-13-10)
{.study-source}

24. *核心* **更新周期**　由业务允许的候选滞后程度决定。
25. *核心* **构建链路**　原始日志按周期聚合，再由后台任务建树。
26. *支撑* **原始记录**　保存查询词和发生时间。
27. *支撑* **汇总记录**　按查询词和周起点累计次数。
28. *支撑* **持久化**　可以保存整树快照或逐前缀保存。
29. *支撑* **读取加速**　将快照装入分布式内存缓存。

### 查询服务 {#study-part-12}

[回看译文](#part-12) · [图 13-11](#fig-13-11) · [图 13-12](#fig-13-12)
{.study-source}

30. *核心* **缓存回填**　未命中时从持久层加载，供后续相同前缀复用。
31. *支撑* **AJAX**　局部更新建议列表。
32. *支撑* **浏览器缓存**　在有效期内复用结果。
33. *支撑* **采样**　降低收集与保存日志的开销。

### 前缀树的创建、更新和删除 {#study-part-13}

[回看译文](#part-13) · [图 13-13](#fig-13-13) · [图 13-14](#fig-13-14)
{.study-source}

34. *核心* **全量替换**　完成新树后再切换。
35. *核心* **单点更新**　检查沿途祖先的缓存。
36. *核心* **删除策略**　先过滤结果，再异步清理持久数据。

### 扩展存储 {#study-part-14}

[回看译文](#part-14) · [图 13-15](#fig-13-15)
{.study-source}

37. *核心* **分片层级**　首字母不够时进一步使用后续字母。
38. *核心* **负载均衡**　依据实际历史分布决定前缀范围。
39. *支撑* **路由管理**　用映射表维护前缀与存储分片之间的关系。

### 第四步　总结与延伸 {#study-part-15}

[回看译文](#part-15)
{.study-source}

40. *支撑* **语言支持**　允许节点表示 Unicode 字符。
41. *支撑* **区域差异**　不同地区独立建树。
42. *核心* **实时热度**　缩短处理周期并提高近期请求的排名权重。

## 四、逻辑关系 {#relations}

- 逐字符请求 `--因果-->` 补全流量大于完整搜索量
- 前缀定位 `--递进-->` 枚举子树 `--递进-->` 排序选取
- 更多节点缓存 `--对比-->` 更少在线计算
- 日志聚合 `--递进-->` 异步建树 `--递进-->` 更新快照
- 词频改变 `--因果-->` 祖先候选也可能变化
- 字母分布不均 `--因果-->` 按历史数据调整分片

## 五、易混淆点 {#mixups}

1. **前缀相同的词都要返回吗？** 只保留频次最高的五个。
2. **26 个子节点意味着只用检查 26 个词吗？** 后代还可能继续分叉，需要遍历整个相关子树。
3. **O(1) 是无条件的吗？** 原文固定了最长输入和结果数量，并预存了每个前缀的热门列表。
4. **查询频次能按输入字符数统计吗？** 一次完整搜索可能触发多次补全，二者的统计口径不同。
5. **为什么删词后还要改数据库？** 只在响应阶段过滤，下一轮离线建树仍可能读到这个词。
6. **每周更新适合突发新闻吗？** 热点上升快，需要更及时地收集、聚合和调整排名。

## 六、一句话总结 {#takeaway}

离线计算每个前缀的热门候选，在线沿树定位并直接读取。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
