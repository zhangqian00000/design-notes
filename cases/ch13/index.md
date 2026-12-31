# 第 13 章 · 设计搜索自动补全系统
# 第 13 章 · 设计搜索自动补全系统
[ByteByteGo · Design A Search Autocomplete System](https://bytebytego.com/courses/system-design-interview/design-a-search-autocomplete-system)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">输入一个搜索词时会发生什么？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>在谷歌搜索或到亚马逊购物时，往往还没把词打完，搜索框下方已经出现了几条建议。这种功能叫作自动补全，也叫输入提示、边输入边搜索或增量搜索。<a href="/design-notes/cases/ch13/#fig-13-1">图 13-1</a> 展示了在 Google 搜索框中输入 <code>dinner</code> 时出现的候选列表。</p>
<p>许多产品都需要这项功能。面试中，除了“设计搜索自动补全系统”，你还可能遇到“怎样找出排名前 k 的结果”或“怎样返回最热门的搜索词”等问法。</p>
<figure id="fig-13-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-1">
  <img src="/design-notes/cases/ch13/fig-13-1.svg" style="aspect-ratio:auto 502 / 512" alt="输入 dinner 时搜索框显示的候选列表" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-1</span> <span class="td-fig-caption">输入 dinner 时搜索框显示的候选列表</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>以用户在搜索框里刚输入的几个字母为例。什么样的历史搜索词有资格出现在下拉列表里？如果匹配的词太多，又该把哪几个放在前面？</p>
<h4 id="哪些词算匹配按什么顺序展示">哪些词算匹配，按什么顺序展示？<a class="td-heading-self-link" href="#%e5%93%aa%e4%ba%9b%e8%af%8d%e7%ae%97%e5%8c%b9%e9%85%8d%e6%8c%89%e4%bb%80%e4%b9%88%e9%a1%ba%e5%ba%8f%e5%b1%95%e7%a4%ba" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　只匹配搜索词的开头，还是中间出现输入内容也算匹配？</p>
<p><strong>面试官</strong>　只匹配开头，也就是做前缀匹配。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　每次要返回多少条建议？</p>
<p><strong>面试官</strong>　返回 5 条。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　如果符合条件的词超过 5 个，怎么挑？</p>
<p><strong>面试官</strong>　按受欢迎程度排序，用过去的搜索频次衡量热度。</p>
</blockquote>
<p>比如，输入 <code>ca</code> 可以匹配 <code>car</code> 和 <code>cat</code>。要决定谁排在前面，还得比较这两个完整搜索词出现过多少次。</p>
<h4 id="输入有多复杂需要服务多少人">输入有多复杂，需要服务多少人？<a class="td-heading-self-link" href="#%e8%be%93%e5%85%a5%e6%9c%89%e5%a4%9a%e5%a4%8d%e6%9d%82%e9%9c%80%e8%a6%81%e6%9c%8d%e5%8a%a1%e5%a4%9a%e5%b0%91%e4%ba%ba" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　需要拼写检查吗？</p>
<p><strong>面试官</strong>　先不做拼写检查和自动纠错。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　搜索词都是英文吗？</p>
<p><strong>面试官</strong>　对。时间允许的话，最后再讨论怎样支持多语言。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　允许大写字母和特殊字符吗？</p>
<p><strong>面试官</strong>　先假定所有搜索词都只包含小写英文字母。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　产品有多少用户？</p>
<p><strong>面试官</strong>　每天有 1,000 万活跃用户。</p>
</blockquote>
<h4 id="系统需要满足什么条件">系统需要满足什么条件？<a class="td-heading-self-link" href="#%e7%b3%bb%e7%bb%9f%e9%9c%80%e8%a6%81%e6%bb%a1%e8%b6%b3%e4%bb%80%e4%b9%88%e6%9d%a1%e4%bb%b6" aria-label="链接到此标题"></a>
</h4>
<p>用户每多输入一个字母，候选列表就可能变化一次。因此，系统除了找对前缀、排好顺序，还要在下一次按键前尽快把结果送回来。</p>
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
<p><strong>一次搜索会触发几次请求？</strong> 假设有 1,000 万日活跃用户，每人每天搜索 10 次。为了估算长度，按每个搜索词组平均 4 个单词、每个单词 5 个字符计算。采用 ASCII 编码，一个字符占 1 字节，忽略分隔符后，每次搜索约有 4 × 5 = 20 字节。</p>
<p>如果每按一次键，客户端都向后台请求一次建议，那么一次完整搜索平均会产生 20 次请求。以 <code>dinner</code> 为例，用户只搜索了一次“晚餐”，后台却会依次收到六个前缀。</p>
<p><code>search?q=d</code> → <code>search?q=di</code> → <code>search?q=din</code> → <code>search?q=dinn</code> → <code>search?q=dinne</code> → <code>search?q=dinner</code></p>
<p><strong>服务器每秒要回答多少次？</strong> 平均 QPS 约为 1,000 万 × 10 × 20 ÷ 24 ÷ 3,600 ≈ <strong>24,000</strong>。假设峰值是平均值的两倍，就要按约 <strong>48,000 次/秒</strong> 准备。</p>
<p><strong>每天新增多少数据？</strong> 这里统计的是第一次出现的完整搜索词，不能把每次按键都算作一个新词。假设 20% 的搜索词是新的，每天新增约 1,000 万 × 10 × 20 字节 × 20% = <strong>0.4 GB</strong>。</p>
<h2 id="part-4">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>在高层面，系统分为两个部分：</p>
<ul>
<li>
<p>数据收集服务：它收集用户输入的查询并实时汇总。对于大型数据集，实时处理并不实用;不过，这是一个不错的起点。我们将深入探讨一个更现实的解决方案。</p>
</li>
<li>
<p>查询服务：给定搜索查询或前缀，返回 5 个最常被搜索的词。</p>
</li>
</ul>
<h3 id="part-5">先用一个小例子统计搜索频次<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>让我们用一个简化的例子来了解数据收集服务是如何运作的。假设我们有一个频率表，用于存储查询字符串及其频率，如<a href="/design-notes/cases/ch13/#fig-13-2">图 13-2</a> 所示。一开始，频率表是空的。之后，用户依次输入“twitch”、“twitter”、“twitter”和“twillo”等查询。<a href="/design-notes/cases/ch13/#fig-13-2">图 13-2</a> 显示了频率表的更新方式。</p>
<figure id="fig-13-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-2">
  <img src="/design-notes/cases/ch13/fig-13-2.svg" style="aspect-ratio:auto 751 / 224" alt="四次搜索后，twitter 出现两次，另外两个词各一次" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-2</span> <span class="td-fig-caption">四次搜索后，twitter 出现两次，另外两个词各一次</span></figcaption>
</figure><h3 id="part-6">查询服务<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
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

<p id="tbl-13-1" class="guide-table-caption"><strong>表 13-1</strong>　搜索词与频次</p>
<p>当用户在搜索框中输入“tw”时，会显示以下搜索前 5 条查询（见<a href="/design-notes/cases/ch13/#fig-13-3">图 13-3</a>），前提是频率表基于表 1。</p>
<figure id="fig-13-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-3">
  <img src="/design-notes/cases/ch13/fig-13-3.svg" style="aspect-ratio:auto 502 / 307" alt="前缀 tw 对应的五条热门建议" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-3</span> <span class="td-fig-caption">前缀 tw 对应的五条热门建议</span></figcaption>
</figure><p>要获取前 5 个最常被搜索的查询，请执行以下 SQL 查询：</p>
<figure id="fig-13-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-4">
  <img src="/design-notes/cases/ch13/fig-13-4.svg" style="aspect-ratio:auto 624 / 235" alt="通过前缀匹配、频次降序和 LIMIT 5 得到建议" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-4</span> <span class="td-fig-caption">通过前缀匹配、频次降序和 LIMIT 5 得到建议</span></figcaption>
</figure><p>当数据集较小时，这是一种可接受的解决方案。当数据库规模较大时，访问数据库就成为瓶颈。我们将深入探讨优化方法。</p>
<h2 id="part-7">第三步　深入设计<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h2>
<p>先看怎样用前缀树高效地返回热门建议。随后把维护这棵树的工作拆成后台数据收集与在线查询两条路径，讨论树的创建、更新和删除，最后看数据多到一台机器存不下时怎样分片。</p>
<h3 id="part-8">前缀树怎样存储搜索词？<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>在高层设计中，关系型数据库用于存储。然而，从关系型数据库中获取前 5 个搜索查询效率较低。数据结构 trie（前缀树）被用来克服这个问题。由于 trie 数据结构对系统至关重要，我们将投入大量时间设计一个定制化的 trie。请注意，部分观点来自文章<a href="/design-notes/cases/ch13/#ref-2">[2]</a>和<a href="/design-notes/cases/ch13/#ref-3">[3]</a>。</p>
<p>理解基本的 trie 数据结构对于本面试问题至关重要。不过，这更多是数据结构问题，而非系统设计问题。此外，许多在线资料也解释了这一概念。在本章中，我们只会概述 trie 数据结构，并重点讨论如何优化基本 trie 以提升响应时间。</p>
<p><strong>Trie</strong> 读作 “try”，名称来自 retrieval（检索）。它是一种紧凑存放字符串的树形结构。多个单词开头相同时，可以共用同一条路径，直到字母不同的地方才分开。</p>
<p>根节点代表空字符串。每向下走一条边，就读到下一个字符。从根到某个节点沿途读到的字符合在一起，可能是完整单词，也可能只是一个前缀。按照本题的小写英文限制，每个节点最多有 26 个子节点。为了节省空间，图中省略了没有使用的分支。</p>
<p><a href="/design-notes/cases/ch13/#fig-13-5">图 13-5</a> 显示了一个带有搜索词“tree”、“try”、“true”、“toy”、“wish”、“win”的 trie。搜索查询会用更粗的边框突出显示。</p>
<figure id="fig-13-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-5">
  <img src="/design-notes/cases/ch13/fig-13-5.svg" style="aspect-ratio:auto 876 / 529" alt="共享前缀的词沿同一条路径向下延伸" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-5</span> <span class="td-fig-caption">共享前缀的词沿同一条路径向下延伸</span></figcaption>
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

<p id="tbl-13-2" class="guide-table-caption"><strong>表 13-2</strong>　前缀树中的搜索词频次</p>
<p>在向节点添加频率信息后，更新后的 trie 数据结构如<a href="/design-notes/cases/ch13/#fig-13-6">图 13-6</a> 所示。</p>
<figure id="fig-13-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-6">
  <img src="/design-notes/cases/ch13/fig-13-6.svg" style="aspect-ratio:auto 876 / 529" alt="在完整词的节点上标注搜索次数" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-6</span> <span class="td-fig-caption">在完整词的节点上标注搜索次数</span></figcaption>
</figure><h3 id="part-9">怎样找出一个前缀下最热门的 k 项？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>先约定几个记号。p 是用户已输入的前缀长度，n 是整棵树的节点总数，c 是定位前缀后还要遍历的子树节点数。只有标记为完整搜索词的节点才有资格参与排名。</p>
<p>跟着<a href="/design-notes/cases/ch13/#fig-13-7">图 13-7</a> 做一次查询。用户输入 <code>tr</code>，这次只取前两项，即 k = 2。</p>
<ol>
<li><strong>找到起点。</strong> 从根依次走过 <code>t</code> 和 <code>r</code>，到达 <code>tr</code> 对应的节点。前缀有多长，就走多少步，耗时 O(p)。</li>
<li><strong>收集候选词。</strong> 遍历这个节点下面的子树，找出完整的查询词和频次。这里有 <code>tree</code>（10 次）、<code>true</code>（35 次）、<code>try</code>（29 次），遍历耗时 O(c)。</li>
<li><strong>按频次取前两项。</strong> 候选词从高到低排序，取出 <code>true</code> 和 <code>try</code>。把候选数按 c 估算，排序耗时至多为 O(c log c)。</li>
</ol>
<figure id="fig-13-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-7">
  <img src="/design-notes/cases/ch13/fig-13-7.svg" style="aspect-ratio:auto 876 / 601" alt="沿 t、tr 定位，遍历子树后按频次选出前两项" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-7</span> <span class="td-fig-caption">沿 t、tr 定位，遍历子树后按频次选出前两项</span></figcaption>
</figure><p>该算法的时间复杂度为上述每一步所花费时间的总和：O（p） + O（c） + O（clogc）</p>
<p>如果只输入一个很常见的字母，下面的子树可能非常大。为了避免每敲一次键都重新遍历和排序，可以分别减少查找前缀和挑选候选词的工作量。</p>
<h3 id="part-10">如何缩短查找和排名的时间？<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<h4 id="给前缀长度设置上限">给前缀长度设置上限<a class="td-heading-self-link" href="#%e7%bb%99%e5%89%8d%e7%bc%80%e9%95%bf%e5%ba%a6%e8%ae%be%e7%bd%ae%e4%b8%8a%e9%99%90" aria-label="链接到此标题"></a>
</h4>
<p>用户很少在搜索框中输入长篇搜索查询。因此，可以安全地说 p 是一个小整数，比如 50。如果我们限制前缀的长度，“查找前缀”的时间复杂度可以从 O（p） 缩减到 O（小常数）， 也就是 O（1）。</p>
<h4 id="在每个节点保存排好序的前-k-项">在每个节点保存排好序的前 k 项<a class="td-heading-self-link" href="#%e5%9c%a8%e6%af%8f%e4%b8%aa%e8%8a%82%e7%82%b9%e4%bf%9d%e5%ad%98%e6%8e%92%e5%a5%bd%e5%ba%8f%e7%9a%84%e5%89%8d-k-%e9%a1%b9" aria-label="链接到此标题"></a>
</h4>
<p>用户看到 5 到 10 条建议通常就够了，本题只要求 5 条。因此可以提前算出每个前缀下最热门的 5 个完整搜索词，把结果直接放在对应节点上。查到前缀后，系统就不用再遍历整棵子树。</p>
<p>这样做需要给每个节点留出额外的存储空间。考虑到自动补全对响应速度非常敏感，用空间换取查询时间是值得的。</p>
<p><a href="/design-notes/cases/ch13/#fig-13-8">图 13-8</a> 显示了更新后的 trie 数据结构。每个节点上存储了前 5 个查询。例如，前缀为“be”的节点存储以下内容：[best： 35， bet： 29， bee： 20， be： 15， beer： 10]。</p>
<figure id="fig-13-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-8">
  <img src="/design-notes/cases/ch13/fig-13-8.svg" style="aspect-ratio:auto 952 / 562" alt="为每个前缀保存一份候选榜单，读取时不再遍历全部后代" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-8</span> <span class="td-fig-caption">为每个前缀保存一份候选榜单，读取时不再遍历全部后代</span></figcaption>
</figure><p>再看一次查询的耗时。前缀长度最多取 50，寻找节点时最多走 50 步。找到节点后，只需读出已经缓存好的 5 条建议。<strong>在前缀长度和 k 都有固定上限的条件下</strong>，这两步相对于词库规模都可以看成 O(1)。如果放开这些限制，仍要计入读取前缀和输出结果的时间。</p>
<h3 id="part-11">怎样在后台收集数据并构建前缀树？<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>初版方案在每次搜索后立即更新统计。可是当用户每天输入数十亿次查询时，逐次修改整条前缀路径会拖慢在线服务。况且，很多前缀的热门建议在一段时间内几乎不变，频繁重算的收益有限。</p>
<p>更新多快取决于使用场景。Twitter 这类实时应用要尽快反映突发热点，许多谷歌搜索词的热门建议却可能好几天都差不多。不论选择哪种更新频率，构建前缀树的数据通常来自分析服务或日志服务。</p>
<p><a href="/design-notes/cases/ch13/#fig-13-9">图 13-9</a>显示了重新设计的数据收集服务。每个组成部分都会逐一审视。</p>
<figure id="fig-13-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-9">
  <img src="/design-notes/cases/ch13/fig-13-9.svg" style="aspect-ratio:auto 744 / 423" alt="追加日志经过聚合和异步建树，生成持久快照并加载到缓存" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-9</span> <span class="td-fig-caption">追加日志经过聚合和异步建树，生成持久快照并加载到缓存</span></figcaption>
</figure><p><strong>从搜索记录到频次表。</strong> 假设许多人搜索同一个词，原始日志会留下多条记录。聚合后，这个词在一个统计周期内只需要一个计数。</p>
<figure id="fig-13-9a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-9a">
  <img src="/design-notes/cases/ch13/fig-13-9a.svg" style="aspect-ratio:auto 540 / 180" alt="后台先合并重复搜索，得到每个词在统计周期内的频次。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-9a</span> <span class="td-fig-caption">后台先合并重复搜索，得到每个词在统计周期内的频次。</span></figcaption>
</figure><p><strong>从频次表到在线建议。</strong> 后台进程用这些频次算出各前缀的热门词，保存整棵树的快照。查询服务从内存读取，就不用在用户每次按键时重算一遍。</p>
<figure id="fig-13-9b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-9b">
  <img src="/design-notes/cases/ch13/fig-13-9b.svg" style="aspect-ratio:auto 540 / 180" alt="离线构建新树，在线查询复用已加载的快照。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-9b</span> <span class="td-fig-caption">离线构建新树，在线查询复用已加载的快照。</span></figcaption>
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

<p id="tbl-13-3" class="guide-table-caption"><strong>表 13-3</strong>　搜索日志示例</p>
<p><strong>聚合器</strong>负责把大量逐条追加的原始日志整理成便于统计的格式。统计周期取决于用户对时效性的要求。像 Twitter 这样关注热点的应用，需要频繁汇总新的搜索记录。对变化较少的词库，一周汇总一次可能就够了。面试时应先确认这个要求，本例假设每周重建一次前缀树。</p>
<h4 id="聚合之后保留哪些数据">聚合之后保留哪些数据？<a class="td-heading-self-link" href="#%e8%81%9a%e5%90%88%e4%b9%8b%e5%90%8e%e4%bf%9d%e7%95%99%e5%93%aa%e4%ba%9b%e6%95%b0%e6%8d%ae" aria-label="链接到此标题"></a>
</h4>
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

<p id="tbl-13-4" class="guide-table-caption"><strong>表 13-4</strong>　按周汇总的搜索频次</p>
<p><strong>后台工作进程</strong>按固定间隔运行异步任务，根据汇总的搜索频次构建前缀树，写入持久化存储 Trie DB。</p>
<p><strong>前缀树缓存</strong>把树放进分布式内存缓存，供查询服务快速读取。本例每周从数据库取得新快照，刷新内存中的数据。</p>
<p><strong>Trie DB</strong> 负责把计算结果长期保存下来。可以把整棵树序列化后存成文档，也可以把每个前缀拆成一个键值对，下面分别说明。</p>
<p>文档存储：由于每周都会构建新 trie，我们可以定期对其进行快照，将其序列化，并将序列化的数据存储在数据库中。像 MongoDB <a href="/design-notes/cases/ch13/#ref-4">[4]</a> 这样的文档存储非常适合序列化数据。</p>
<p><strong>键值存储</strong>提供了另一种表示方式。把每个前缀当作哈希表的键，把对应节点上的数据当作值，就可以逐条存放前缀树的内容。</p>
<p><a href="/design-notes/cases/ch13/#fig-13-10">图 13-10</a> 显示了 trie 表与哈希表之间的映射。</p>
<figure id="fig-13-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-10">
  <img src="/design-notes/cases/ch13/fig-13-10.svg" style="aspect-ratio:auto 720 / 368" alt="前缀 b、be、bee 等分别对应自己的键值记录" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-10</span> <span class="td-fig-caption">前缀 b、be、bee 等分别对应自己的键值记录</span></figcaption>
</figure><p><a href="/design-notes/cases/ch13/#fig-13-10">图 13-10</a> 左边每个前缀树节点，都能在右边找到一个对应的键值对。关于键值存储怎样读写数据，可以回顾第 6 章。</p>
<h2 id="part-12">查询服务<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h2>
<p>在高层设计中，查询服务直接调用数据库以获取前 5 个结果。<a href="/design-notes/cases/ch13/#fig-13-11">图 13-11</a>显示了改进的设计，因为之前的设计效率低下。</p>
<figure id="fig-13-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-11">
  <img src="/design-notes/cases/ch13/fig-13-11.svg" style="aspect-ratio:auto 729 / 286" alt="请求经负载均衡器和 API 服务器到达缓存，未命中时回源" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-11</span> <span class="td-fig-caption">请求经负载均衡器和 API 服务器到达缓存，未命中时回源</span></figcaption>
</figure><p>用户输入前缀后，客户端先把查询发给负载均衡器，由它选出一台 API 服务器。API 服务器从前缀树缓存中读取匹配的数据，生成建议列表并返回给客户端。</p>
<p>如果缓存节点离线或内存不足，所需数据可能已经不在缓存中。服务器就从持久化存储读取这部分数据并回填缓存。这样，下一个输入相同前缀的人便能直接从缓存得到结果。</p>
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
  <img src="/design-notes/cases/ch13/fig-13-12.svg" style="aspect-ratio:auto 618 / 272" alt="private 限制共享缓存，max\-age 为 3600 秒" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-12</span> <span class="td-fig-caption">private 限制共享缓存，max-age 为 3600 秒</span></figcaption>
</figure><ul>
<li>数据采样：对于大型系统来说，记录每一个搜索查询都需要大量处理能力和存储空间。数据抽样很重要。例如，系统记录的只有每 N 个请求中只有 1 个。</li>
</ul>
<h3 id="part-13">前缀树怎样创建、更新和删除？<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>Trie 是自动补全系统的核心组件。让我们来看看 Trie 操作（创建、更新和删除）是如何工作的。</p>
<h4 id="创建一棵新树">创建一棵新树<a class="td-heading-self-link" href="#%e5%88%9b%e5%bb%ba%e4%b8%80%e6%a3%b5%e6%96%b0%e6%a0%91" aria-label="链接到此标题"></a>
</h4>
<p>后台工作进程读取汇总后的数据，按照前面介绍的步骤创建前缀树。</p>
<h4 id="整体替换还是逐个节点更新">整体替换还是逐个节点更新？<a class="td-heading-self-link" href="#%e6%95%b4%e4%bd%93%e6%9b%bf%e6%8d%a2%e8%bf%98%e6%98%af%e9%80%90%e4%b8%aa%e8%8a%82%e7%82%b9%e6%9b%b4%e6%96%b0" aria-label="链接到此标题"></a>
</h4>
<p><strong>整体替换。</strong> 后台每周构建一棵新树，构建完成后再用新树替换旧树。这样，在线请求不必承担逐个修改节点的成本。</p>
<p><strong>局部更新。</strong> 树比较小时，也可以直接修改单个节点。但更新一个完整单词的频次后，还要沿路径向上检查每个祖先节点，一直到根，因为这些节点也可能缓存了这个词。</p>
<p>例如<a href="/design-notes/cases/ch13/#fig-13-13">图 13-13</a> 中，<code>beer</code> 的搜索次数从 10 增加到 30。如果只改最末端的节点，输入 <code>be</code> 的用户看到的排名仍然是旧的。因此，沿途各节点保存的热门列表也要相应调整。这就是局部更新可能很慢的原因。</p>
<figure id="fig-13-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-13">
  <img src="/design-notes/cases/ch13/fig-13-13.svg" style="aspect-ratio:auto 834 / 368" alt="beer 从 10 次增加到 30 次，祖先节点的候选顺序也随之变化" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-13</span> <span class="td-fig-caption">beer 从 10 次增加到 30 次，祖先节点的候选顺序也随之变化</span></figcaption>
</figure><h4 id="删除不合适的建议">删除不合适的建议<a class="td-heading-self-link" href="#%e5%88%a0%e9%99%a4%e4%b8%8d%e5%90%88%e9%80%82%e7%9a%84%e5%bb%ba%e8%ae%ae" aria-label="链接到此标题"></a>
</h4>
<p>我们必须删除充满仇恨、暴力、性露骨或危险的自动补全建议。我们在 Trie 缓存前添加一层过滤层（见<a href="/design-notes/cases/ch13/#fig-13-14">图 13-14</a>），以过滤不需要的建议。拥有过滤层让我们能够根据不同的过滤规则灵活地去除结果。不需要的建议会以异步方式从数据库中物理移除，以便使用正确的数据集在下一次更新周期中构建 trie。</p>
<figure id="fig-13-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="13-14">
  <img src="/design-notes/cases/ch13/fig-13-14.svg" style="aspect-ratio:auto 648 / 145" alt="过滤层在候选送达 API 服务器之前检查内容" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-14</span> <span class="td-fig-caption">过滤层在候选送达 API 服务器之前检查内容</span></figcaption>
</figure><h2 id="part-14">扩展存储空间<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h2>
<p>既然我们已经开发出一套系统，可以向用户提供自动补全查询，那么当 Trie 变得过大无法容纳在一台服务器时，是时候解决可扩展性问题了。</p>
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
  <img src="/design-notes/cases/ch13/fig-13-15.svg" style="aspect-ratio:auto 606 / 300" alt="先查分片映射，再到对应数据库获取前缀数据" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 13-15</span> <span class="td-fig-caption">先查分片映射，再到对应数据库获取前缀数据</span></figcaption>
</figure><h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>在你完成深度分析后，面试官可能会问你一些后续问题。</p>
<h4 id="多语言和地区差异会改变哪些设计">多语言和地区差异会改变哪些设计？<a class="td-heading-self-link" href="#%e5%a4%9a%e8%af%ad%e8%a8%80%e5%92%8c%e5%9c%b0%e5%8c%ba%e5%b7%ae%e5%bc%82%e4%bc%9a%e6%94%b9%e5%8f%98%e5%93%aa%e4%ba%9b%e8%ae%be%e8%ae%a1" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>面试官</strong>　如果要支持多种语言，现有的设计怎样扩展？</p>
<p><strong>候选人</strong>　节点里可以保存 Unicode 字符，分支就不再局限于 26 个小写英文字母。Unicode 是覆盖世界上各种现代和历史书写系统的字符编码标准 <a href="/design-notes/cases/ch13/#ref-5">[5]</a>。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>面试官</strong>　如果不同国家的热门搜索并不相同呢？</p>
<p><strong>候选人</strong>　可以按国家或地区分别统计热度、构建前缀树。为了缩短访问距离，还可以通过 CDN 把各地需要的前缀树数据分发到离用户较近的位置。</p>
</blockquote>
<h4 id="如果一个词突然成了热搜呢">如果一个词突然成了热搜呢？<a class="td-heading-self-link" href="#%e5%a6%82%e6%9e%9c%e4%b8%80%e4%b8%aa%e8%af%8d%e7%aa%81%e7%84%b6%e6%88%90%e4%ba%86%e7%83%ad%e6%90%9c%e5%91%a2" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>面试官</strong>　怎样支持实时热门搜索？</p>
<p><strong>候选人</strong>　假设一条新闻刚刚爆发，相关搜索量突然上升。按周构建前缀树的后台任务可能还没到执行时间。即使马上启动，重建整棵树也会花太久，用户看到的建议就会落后于热点。</p>
</blockquote>
<p>实时自动补全是一个更大的话题，这里只给出几个方向。可以先分片，缩小每次要处理的数据集，再调整排名模型，让最近的查询获得更高权重。</p>
<p>新查询会源源不断地到达，无法等到所有数据到齐再统一计算。设计时需要区分离线批处理和持续处理数据流的工作。相关工具包括 Hadoop MapReduce <a href="/design-notes/cases/ch13/#ref-6">[6]</a>、Spark Streaming <a href="/design-notes/cases/ch13/#ref-7">[7]</a>、Storm <a href="/design-notes/cases/ch13/#ref-8">[8]</a> 和 Kafka <a href="/design-notes/cases/ch13/#ref-9">[9]</a>。每一种都有专门的使用场景，这里不再展开。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-15">参考资料<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Facebook 一次输入提示查询的处理过程<a href="https://www.facebook.com/notes/facebook-engineering/the-life-of-a-typeahead-query/389105248919/" target="_blank" rel="noopener noreferrer">https://www.facebook.com/notes/facebook-engineering/the-life-of-a-typeahead-query/389105248919/</a></div></li>
<li id="ref-2"><span>[2]</span><div>Prefixy 前缀搜索的实现<a href="https://medium.com/@prefixyteam/how-we-built-prefixy-a-scalable-prefix-search-service-for-powering-autocomplete-c20f98e2eff1" target="_blank" rel="noopener noreferrer">https://medium.com/@prefixyteam/how-we-built-prefixy-a-scalable-prefix-search-service-for-powering-autocomplete-c20f98e2eff1</a></div></li>
<li id="ref-3"><span>[3]</span><div>前缀哈希树<a href="https://people.eecs.berkeley.edu/~sylvia/papers/pht.pdf" target="_blank" rel="noopener noreferrer">https://people.eecs.berkeley.edu/~sylvia/papers/pht.pdf</a></div></li>
<li id="ref-4"><span>[4]</span><div>MongoDB 数据库介绍<a href="https://en.wikipedia.org/wiki/MongoDB" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/MongoDB</a></div></li>
<li id="ref-5"><span>[5]</span><div>Unicode 常见问题<a href="https://www.unicode.org/faq/basic_q.html" target="_blank" rel="noopener noreferrer">https://www.unicode.org/faq/basic_q.html</a></div></li>
<li id="ref-6"><span>[6]</span><div>Apache Hadoop 批处理框架<a href="https://hadoop.apache.org/" target="_blank" rel="noopener noreferrer">https://hadoop.apache.org/</a></div></li>
<li id="ref-7"><span>[7]</span><div>Spark Streaming 流处理<a href="https://spark.apache.org/streaming/" target="_blank" rel="noopener noreferrer">https://spark.apache.org/streaming/</a></div></li>
<li id="ref-8"><span>[8]</span><div>Apache Storm 实时计算<a href="https://storm.apache.org/" target="_blank" rel="noopener noreferrer">https://storm.apache.org/</a></div></li>
<li id="ref-9"><span>[9]</span><div>Apache Kafka 事件流平台<a href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener noreferrer">https://kafka.apache.org/documentation/</a></div></li>
</ol>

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
