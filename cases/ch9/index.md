# 第 9 章 · 设计网络爬虫
# 第 9 章 · 设计网络爬虫
[ByteByteGo · Design A Web Crawler](https://bytebytego.com/courses/system-design-interview/design-a-web-crawler)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，我们聚焦于网页爬虫设计：一个有趣且经典的系统设计面试问题。</p>
<p>蜘蛛网爬行者被称为机器人或蜘蛛。它被搜索引擎广泛用于发现网络上的新内容或更新内容。内容可以是网页、图片、视频、PDF 文件等。网页爬虫首先收集几个网页，然后点击这些页面上的链接收集新内容。<a href="/design-notes/cases/ch9/#fig-9-1">图 9-1</a> 展示了爬行过程的视觉示例。</p>
<figure id="fig-9-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-1">
  <img src="/design-notes/cases/ch9/fig-9-1.svg" alt="从起始页出发，沿超链接逐层发现新网址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-1</span> <span class="td-fig-caption">从起始页出发，沿超链接逐层发现新网址</span></figcaption>
</figure><p>爬行车被用于多种用途：</p>
<ul>
<li>
<p>搜索引擎索引：这是最常见的使用场景。爬虫收集网页以创建搜索引擎的本地索引。例如，Googlebot 是谷歌搜索引擎背后的网络爬虫。</p>
</li>
<li>
<p>网络归档：这是从网络收集信息以保存数据以供未来使用的过程。例如，许多国家图书馆运行爬虫来归档网站。著名的例子包括美国国会图书馆<a href="/design-notes/cases/ch9/#ref-1">[1]</a>和欧盟网络档案<a href="/design-notes/cases/ch9/#ref-2">[2]</a>。</p>
</li>
<li>
<p>网络挖掘：网络的爆炸式增长为数据挖掘带来了前所未有的机遇。网络挖掘有助于从互联网中发现有用的信息。例如，顶级金融公司会使用爬虫下载股东大会和年度报告，以了解公司的关键举措。</p>
</li>
<li>
<p>网络监控。这些爬虫帮助监控互联网上的版权和商标侵权行为。例如，Digimarc <a href="/design-notes/cases/ch9/#ref-3">[3]</a> 利用爬虫来发现盗版作品和报告。</p>
</li>
</ul>
<p>开发网络爬虫的复杂程度取决于我们打算支持的规模。这既可能是只需几个小时就能完成的小型学校项目，也可能是一个需要专职工程团队持续改进的庞大项目。因此，我们将在下文中探讨规模和需要支持的功能。</p>
<h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>网页爬虫的基本算法很简单：</p>
<p>给定一组 URL，下载所有由这些 URL 指向的网页。</p>
<p>从这些网页提取网址</p>
<p>将新的 URL 添加到待下载的 URL 列表中。重复这三个步骤。</p>
<p>网页爬虫真的能像这个基本算法一样简单吗？不完全是。设计一个极具可扩展性的网络爬虫是一项极其复杂的任务。在面试期间，几乎不可能有人设计出一个庞大的网络爬虫。在进入设计之前，我们必须提出问题以了解需求并确定设计范围：</p>
<blockquote>
<p>候选人 ：爬虫的主要用途是什么？它被用于搜索引擎索引、数据挖掘，还是别的什么？<br>
面试官 ：搜索引擎索引。</p>
</blockquote>
<blockquote>
<p>候选人 ：爬虫每月收集多少网页？<br>
面试官：10 亿页。</p>
</blockquote>
<blockquote>
<p>候选人 ：包含哪些内容类型？只用 HTML 还是其他内容类型，比如 PDF 和图片？<br>
面试官 ：仅限 HTML。</p>
</blockquote>
<blockquote>
<p>候选人 ：我们是否考虑新增或编辑的网页？<br>
面试官 ：是的，我们应该考虑新添加或编辑的网页。</p>
</blockquote>
<blockquote>
<p>候选人 ：我们需要存储从网页爬取的 HTML 页面吗？<br>
面试官 ：是的，最长可达 5 年</p>
</blockquote>
<blockquote>
<p>候选人 ：我们如何处理含有重复内容的网页？<br>
面试官 ：包含重复内容的页面应被忽略。</p>
</blockquote>
<p>上面是你可以向面试官提问的一些示例问题。理解这些要求并澄清歧义非常重要。即使你被要求设计一个简单的产品，比如一个网页爬虫，你和面试官的假设可能并不相同。</p>
<p>除了需要与面试官说明的功能外，还重要的是记下优秀网络爬虫的以下特征：</p>
<ul>
<li>
<p>可扩展性：网络非常庞大。市面上有数十亿个网页。利用并行技术，网页爬取应该非常高效。</p>
</li>
<li>
<p>稳健性：网络上充满了陷阱。糟糕的 HTML、服务器响应迟钝、崩溃、恶意链接等等都很常见。爬虫必须处理所有这些边缘情况。</p>
</li>
<li>
<p>礼貌：爬虫不应在短时间内对网站发出过多请求。</p>
</li>
<li>
<p>可扩展性：系统灵活，只需最小修改即可支持新内容类型。例如，如果我们将来想爬取图像文件，就不需要重新设计整个系统。</p>
</li>
</ul>
<h3 id="part-3">粗略估算<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<p>以下估算基于许多假设，与面试官沟通以达成共识非常重要。</p>
<ul>
<li>
<p>假设每个月有10亿个网页被下载。</p>
</li>
<li>
<p>天 / 24 小时 / 3600 秒 = 每秒 400 ~ 页。</p>
</li>
<li>
<p>峰值 QPS = 2 * QPS = 800</p>
</li>
<li>
<p>假设网页的平均大小为 500k。</p>
</li>
<li>
<p>亿页 x 500k = 每月 500 TB 存储空间。如果你对数字存储单元不清楚，可以再仔细看看“信封背面估算”章节里的“二次幂”部分。</p>
</li>
<li>
<p>假设数据存储五年，500 TB * 12 个月 * 5 年 = 30 PB。存储五年内容需要 30 PB 的存储空间。</p>
</li>
</ul>
<p>第二步　提出总体设计并达成共识。</p>
<p>一旦需求明确，我们就进入高层设计阶段。受以往关于网页爬虫的研究<a href="/design-notes/cases/ch9/#ref-4">[4]</a><a href="/design-notes/cases/ch9/#ref-5">[5]</a>启发，我们提出了如<a href="/design-notes/cases/ch9/#fig-9-2">图 9-2</a>所示的高级设计方案。</p>
<figure id="fig-9-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-2">
  <img src="/design-notes/cases/ch9/fig-9-2.svg" alt="从种子网址到内容存储与链接回流的整体架构" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-2</span> <span class="td-fig-caption">从种子网址到内容存储与链接回流的整体架构</span></figcaption>
</figure><p>首先，我们会探讨每个设计组件，以了解它们的功能。然后，我们会一步步分析爬虫工作流程。</p>
<p>Seed URLs 种子 URL</p>
<p>网页爬虫以种子 URL 作为爬取过程的起点。例如，要从某所大学的网站上爬取所有网页，选择种子网址的一个直观方法是使用该大学的域名。</p>
<p>要爬取整个网络，我们需要在选择种子 URL 时发挥创造性。一个好的种子 URL 可以作为爬虫尽可能多地遍历链接的良好起点。一般策略是将整个 URL 空间划分为更小的空间。第一种建议的方法基于地区性，因为不同国家可能拥有不同的热门网站。另一种方法是根据主题选择种子 URL;例如，我们可以将 URL 空间划分为购物、体育、医疗保健等。种子 URL 选择是一个开放式问题。你并不被要求给出完美的答案。就大声思考吧。</p>
<p>大多数现代网页爬虫将爬行状态分为两部分：下载状态和已下载状态。存储要下载 URL 的组件称为 URL Frontier。你可以把这称为先进先出（FIFO）队列。有关 URL 前沿的详细信息，请参阅深度分析。</p>
<h3 id="part-10">下载器<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>HTML 下载器会从互联网下载网页。这些 URL 由 URL Frontier 提供。</p>
<p>解析器</p>
<p>要下载网页，必须将 URL 转换为 IP 地址。HTML 下载器调用 DNS 解析器以获取该 URL 的对应 IP 地址。例如，自 2019 年 3 月 5 日起，URL <a href="https://www.wikipedia.org">www.wikipedia.org</a> 被转换为 IP 地址 198.35.26.96。</p>
<p>Content Parser 内容解析器</p>
<p>网页下载完成后，必须对其进行解析和验证，因为格式不佳的网页可能会引发问题并浪费存储空间。在爬网服务器中实现内容解析器会减慢爬取过程。因此，内容解析器是一个独立组件。</p>
<p>看到了内容吗？</p>
<p>在线研究<a href="/design-notes/cases/ch9/#ref-6">[6]</a>显示，29%的网页内容是重复的，这可能导致同一内容被多次存储。我们引入了“已见内容？”数据结构，以消除数据冗余并缩短处理时间。它有助于检测系统中此前存储的新内容。要比较两个 HTML 文档，我们可以逐字符比较它们。然而，这种方法既慢又耗时，尤其是在涉及数十亿网页时。完成此项工作的一种高效方法是比较两个网页的哈希值<a href="/design-notes/cases/ch9/#ref-7">[7]</a>。</p>
<p>Content Storage 内容存储</p>
<p>它是一种用于存储 HTML 内容的存储系统。存储系统的选择取决于数据类型、数据大小、访问频率、寿命等因素。磁盘和内存同时被使用。</p>
<ul>
<li>
<p>大部分内容存储在磁盘上，因为数据集太大，无法装进内存。</p>
</li>
<li>
<p>热门内容会被保留在内存中以降低延迟。</p>
</li>
</ul>
<p>提取器</p>
<p>URL 提取器解析并提取 HTML 页面中的链接。<a href="/design-notes/cases/ch9/#fig-9-3">图 9-3</a> 展示了链路提取过程的一个示例。通过添加 “https://en.wikipedia.org” 前缀，相对路径转换为绝对 URL。</p>
<figure id="fig-9-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-3">
  <img src="/design-notes/cases/ch9/fig-9-3.svg" alt="维基百科页面中四条相对路径与对应的绝对网址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-3</span> <span class="td-fig-caption">维基百科页面中四条相对路径与对应的绝对网址</span></figcaption>
</figure><p>过滤器</p>
<p>URL 过滤器排除了“黑名单”站点中的某些内容类型、文件扩展名、错误链接和 URL。</p>
<p>已见的网址？</p>
<p>“已见 URL？”是一种数据结构，用于跟踪在前沿地区或已访问的 URL。“URL Seen？”有助于避免重复添加同一个 URL，因为这会增加服务器负载并引发潜在的无限循环。</p>
<p>布隆过滤器和哈希表是实现“URL Seen？”组件的常用技术。这里不会详细介绍布隆过滤器和哈希表的具体实现。更多信息请参阅参考材料<a href="/design-notes/cases/ch9/#ref-4">[4]</a><a href="/design-notes/cases/ch9/#ref-8">[8]</a>。</p>
<h3 id="part-9">存储<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>URL 存储存储已访问过的 URL。</p>
<p>到目前为止，我们已经讨论了每一个系统组件。接下来，我们把它们组合起来，解释工作流程。</p>
<p>爬虫工作流程</p>
<p>为了更好地分步骤说明工作流程，设计图中添加了序列号，如<a href="/design-notes/cases/ch9/#fig-9-4">图 9-4</a>所示。</p>
<figure id="fig-9-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-4">
  <img src="/design-notes/cases/ch9/fig-9-4.svg" alt="按编号追踪一次下载及新链接重新入队的过程" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-4</span> <span class="td-fig-caption">按编号追踪一次下载及新链接重新入队的过程</span></figcaption>
</figure><p>步骤 1：向 URL 前沿添加种子 URL</p>
<p>步骤 2：HTML Downloader 从 URL Frontier 获取 URL 列表。</p>
<p>步骤 3：HTML 下载器从 DNS 解析器获取 URL 的 IP 地址并开始下载。</p>
<p>步骤 4：内容解析器解析 HTML 页面并检查页面是否格式不佳。</p>
<p>步骤 5：内容解析并验证后，传递给“已见内容”组件。</p>
<p>步骤 6：“已见内容”组件检查 HTML 页面是否已存在于存储中。</p>
<ul>
<li>
<p>如果它在存储中，这意味着不同 URL 中的相同内容已经被处理过。在这种情况下，HTML 页面会被丢弃。</p>
</li>
<li>
<p>如果不在存储中，说明系统之前未处理过相同内容。内容会传递给链接提取器。</p>
</li>
</ul>
<p>步骤 7：链接提取器从 HTML 页面中提取链接。</p>
<p>步骤 8：提取的链接传递给 URL 过滤器。</p>
<p>步骤 9：链接过滤完成后，会传递给“已见的 URL 组件”。</p>
<p>步骤 10：“URL 已见”组件检查 URL 是否已经在存储中，如果是，则表示之前已处理，无需做任何操作。</p>
<p>步骤 11：如果某个 URL 之前未被处理过，则将其添加到 URL 边界中。</p>
<h2 id="part-6">第三步　深入设计<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h2>
<p>到目前为止，我们一直在讨论高层设计。接下来，我们将深入讨论最重要的建筑组件和技术：</p>
<ul>
<li>
<p>深度优先搜索（DFS）与广度优先搜索（BFS）</p>
</li>
<li>
<p>边界</p>
</li>
<li>
<p>下载器</p>
</li>
<li>
<p>Robustness 稳健性</p>
</li>
<li>
<p>Extensibility 可扩展性</p>
</li>
<li>
<p>检测并避免问题内容</p>
</li>
</ul>
<h3 id="part-7">与 BFS 的比较<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>你可以把网络想象成一个有向图，网页充当节点，而超链接（URL）则是边。爬行过程可以看作是将有向图从一个网页遍历到另一个网页。两种常见的图遍历算法是 DFS 和 BFS。然而，DFS 通常不是个好选择，因为 DFS 的深度可能非常深。</p>
<p>BFS 通常被网页爬虫使用，采用先进先出（FIFO）队列实现。在 FIFO 队列中，URL 按其排队顺序被取消排队。然而，这种实现存在两个问题：</p>
<ul>
<li>来自同一网页的大多数链接都会被链接回同一个主机。在<a href="/design-notes/cases/ch9/#fig-9-5">图 9-5</a> 中，wikipedia.com 中的所有链接都是内部链接，使爬虫忙于处理来自同一主机（wikipedia.com）的 URL。当爬虫尝试并行下载网页时，维基百科服务器将被大量请求淹没。这被视为“不礼貌”。</li>
</ul>
<figure id="fig-9-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-5">
  <img src="/design-notes/cases/ch9/fig-9-5.svg" alt="站内链接层层展开，队列中可能连续出现同一台主机" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-5</span> <span class="td-fig-caption">站内链接层层展开，队列中可能连续出现同一台主机</span></figcaption>
</figure><ul>
<li>标准 BFS 不考虑 URL 的优先级。网络庞大，并非每个页面的质量和重要性都相同。因此，我们可能希望根据 URL 的页面排名、网站流量、更新频率等来排序优先级。</li>
</ul>
<p>边界</p>
<p>URL Frontier 有助于解决这些问题。URL 前沿是一种用于存储待下载 URL 的数据结构。URL 前沿是确保礼貌、URL 优先级和新鲜性的重要组成部分。参考资料中提及了几篇关于 URL 前沿的值得注意的论文<a href="/design-notes/cases/ch9/#ref-5">[5]</a><a href="/design-notes/cases/ch9/#ref-9">[9]</a>。这些论文的研究结果如下：</p>
<p>Politeness 礼貌</p>
<p>一般来说，网络爬虫应避免在短时间内向同一托管服务器发送过多请求。发送过多请求被视为“不礼貌”，甚至被视为拒绝服务（DOS）攻击。例如，毫无限制地，爬虫可以每秒向同一网站发送数千个请求。这可能会让网络服务器不堪重负。</p>
<p>强制礼貌的基本理念是一次从同一主机下载一页。两个下载任务之间可以添加延迟。礼貌约束通过维护从网站主机名到下载（工作）线程的映射来实现。每个下载线程都有独立的 FIFO 队列，只下载从该队列获得的 URL。<a href="/design-notes/cases/ch9/#fig-9-6">图 9-6</a> 展示了管理礼貌的设计。</p>
<figure id="fig-9-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-6">
  <img src="/design-notes/cases/ch9/fig-9-6.svg" alt="队列路由器按主机分流，各工作线程按间隔取出网址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-6</span> <span class="td-fig-caption">队列路由器按主机分流，各工作线程按间隔取出网址</span></figcaption>
</figure><ul>
<li>
<p>队列路由器：它确保每个队列（b1、b2、&hellip;bn）仅包含来自同一主机的 URL。</p>
</li>
<li>
<p>映射表：它将每个主机映射到队列。</p>
</li>
</ul>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">主机</th>
      <th scope="col" style="text-align: left">队列</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">wikipedia.com</td>
      <td style="text-align: left">b1</td>
    </tr>
    <tr>
      <td style="text-align: left">apple.com</td>
      <td style="text-align: left">b2</td>
    </tr>
    <tr>
      <td style="text-align: left">…</td>
      <td style="text-align: left">…</td>
    </tr>
    <tr>
      <td style="text-align: left">nike.com</td>
      <td style="text-align: left">bn</td>
    </tr>
  </tbody>
</table>
</div>

<p>表1</p>
<ul>
<li>
<p>FIFO 队列 b1、b2 到 bn：每个队列包含来自同一主机的 URL。</p>
</li>
<li>
<p>队列选择器：每个工作线程都映射到一个 FIFO 队列，并且只从 该队列下载 URL。队列选择逻辑由队列选择器完成。</p>
</li>
<li>
<p>工作线程 1 到 N。工作线程会从同一主机逐个下载网页。两个下载任务之间可以添加延迟。</p>
</li>
</ul>
<p>Priority 优先级</p>
<p>一个关于苹果产品的讨论论坛上的随机帖子，其分量与苹果主页上的帖子完全不同。尽管它们都包含“Apple”关键词，但爬虫先爬取苹果主页是合理的。</p>
<p>我们根据有用性来优先排序 URL，这可以通过 PageRank <a href="/design-notes/cases/ch9/#ref-10">[10]</a>、网站流量、更新频率等来衡量。“Priorityr” 是负责 URL 优先级的组件。有关这一概念的深入信息，请参阅参考资料 <a href="/design-notes/cases/ch9/#ref-5">[5]</a> <a href="/design-notes/cases/ch9/#ref-10">[10]</a>。</p>
<p><a href="/design-notes/cases/ch9/#fig-9-7">图 9-7</a> 显示了管理 URL 优先级的设计。</p>
<figure id="fig-9-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-7">
  <img src="/design-notes/cases/ch9/fig-9-7.svg" alt="前端队列按优先级分组，选择器更常抽到高优先级队列" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-7</span> <span class="td-fig-caption">前端队列按优先级分组，选择器更常抽到高优先级队列</span></figcaption>
</figure><ul>
<li>
<p>优先级：它接收 URL 作为输入并计算优先级。</p>
</li>
<li>
<p>队列 f1 到 fn：每个队列都有分配的优先级。优先级高的队列被选中的概率更高。</p>
</li>
<li>
<p>队列选择器：随机选择一个偏向优先级更高的队列的队列。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch9/#fig-9-8">图 9-8</a> 展示了 URL 前沿设计，包含两个模块：</p>
<ul>
<li>
<p>前列队列：管理优先级</p>
</li>
<li>
<p>后排队列：管理礼貌</p>
</li>
</ul>
<figure id="fig-9-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-8">
  <img src="/design-notes/cases/ch9/fig-9-8.svg" alt="前端队列决定先抓谁，后端队列控制同一主机的访问频率" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-8</span> <span class="td-fig-caption">前端队列决定先抓谁，后端队列控制同一主机的访问频率</span></figcaption>
</figure><p>Freshness 新鲜度</p>
<p>网页不断被添加、删除和编辑。网页爬虫必须定期重新爬取已下载的页面，以保持我们的数据集新鲜。重新爬取所有 URL 既耗时又耗资源。以下列出了几种优化新鲜度的策略：</p>
<ul>
<li>
<p>根据网页的更新历史进行重新爬取。</p>
</li>
<li>
<p>优先排序 URL，并更频繁地重新抓取重要页面。</p>
</li>
</ul>
<p>用于 URL Frontier 的存储</p>
<p>在真实的搜索引擎爬取中，前沿地区的 URL 数量可能达到数亿<a href="/design-notes/cases/ch9/#ref-4">[4]</a>。把所有东西都放进内存既不耐用，也不具备扩展性。把所有东西都放在磁盘里并不理想，也不是因为磁盘太慢;而且这很容易成为爬行的瓶颈。</p>
<p>我们采用了混合式教学方法。大多数 URL 存储在磁盘上，因此存储空间不是问题。为了降低从磁盘读取和写入磁盘的成本，我们在内存中保留缓冲区以进行排队/出队列操作。缓冲区中的数据会定期写入磁盘。</p>
<p>下载器</p>
<p>HTML 下载器通过 HTTP 协议从互联网下载网页。在讨论 HTML 下载器之前，我们先看看机器人排除协议。</p>
<p>称为机器人排除协议，是网站用来与爬虫通信的标准。它规定了爬虫允许下载哪些页面。在尝试爬取网站之前，爬虫应先检查其对应的 robots.txt 并遵守其规则。</p>
<p>为避免文件重复下载，我们会缓存文件的结果 robots.txt。该文件会定期下载并保存到缓存中。这里有一段 robots.txt 文件，取自 <a href="https://www.amazon.com/robots.txt">https://www.amazon.com/robots.txt</a>。有些目录，比如 creatorhub，是不允许用 Google 机器人的。</p>
<div class="td-code td-code--untitled" id="td-code-e0830148-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="6">
  <div class="td-code__viewport" id="td-code-e0830148-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">User-agent: Googlebot
</span></span><span class="line"><span class="cl">Disallow: /creatorhub/\*
</span></span><span class="line"><span class="cl">Disallow: /rss/people/\*/reviews
</span></span><span class="line"><span class="cl">Disallow: /gp/pdp/rss/\*/reviews
</span></span><span class="line"><span class="cl">Disallow: /gp/cdp/member-reviews/
</span></span><span class="line"><span class="cl">Disallow: /gp/aw/cr/</span></span></code></pre></div></div>
</div>
<p>除了 robots.txt，性能优化也是我们将为 HTML 下载器介绍的另一个重要概念。</p>
<p>性能优化</p>
<p>以下是 HTML 下载器的性能优化列表。</p>
<p>分布式爬取</p>
<p>为了实现高性能，爬取作业被分散到多个服务器，每个服务器运行多个线程。URL 空间被划分为更小的部分;因此，每个下载者对其中一部分 URL 负责。<a href="/design-notes/cases/ch9/#fig-9-9">图 9-9</a> 展示了分布式爬行的一个示例。</p>
<figure id="fig-9-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-9">
  <img src="/design-notes/cases/ch9/fig-9-9.svg" alt="待抓取网址分配到多个 HTML 下载器" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-9</span> <span class="td-fig-caption">待抓取网址分配到多个 HTML 下载器</span></figcaption>
</figure><p>缓存 DNS 解析器</p>
<p>DNS Resolver 对爬虫来说是一个瓶颈，因为由于许多 DNS 接口的同步特性，DNS 请求可能耗时。DNS 响应时间范围从 10ms 到 200ms。一旦爬虫线程对 DNS 发出请求，其他线程就会被阻止，直到第一个请求完成。维护我们的 DNS 缓存以避免频繁调用 DNS 是优化速度的有效方法。我们的 DNS 缓存保留域名到 IP 地址的映射，并通过定时任务定期更新。</p>
<p>地理位置</p>
<p>地理分布爬取服务器。当爬虫服务器靠近网站主机时，爬虫的下载速度会更快。设计局部性适用于大多数系统组件：爬取服务器、缓存、队列、存储等。</p>
<p>短暂停</p>
<p>有些 Web 服务器响应较慢，甚至可能完全无响应。为避免过长等待时间，指定了最大等待时间。如果主机在预先规定的时间内没有响应，爬虫将停止该作业并爬取其他页面。</p>
<p>Robustness 稳健性</p>
<p>除了性能优化，稳健性也是一个重要考虑因素。我们介绍了一些提升系统稳健性的方法：</p>
<ul>
<li>
<p>一致哈希：这有助于在下载者之间分配负载。可以通过一致的哈希方式添加或移除新的下载服务器。有关详细信息，请参阅“设计一致哈希”章节。</p>
</li>
<li>
<p>保存爬行状态和数据：为防止故障，爬行状态和数据会写入存储系统。中断的爬行可以通过加载已保存的状态和数据轻松重新启动。</p>
</li>
<li>
<p>异常处理：在大规模系统中，错误不可避免且常见。爬虫必须优雅地处理异常，而不会导致系统崩溃。</p>
</li>
<li>
<p>数据验证：这是防止系统错误的重要措施。</p>
</li>
</ul>
<p>Extensibility 可扩展性</p>
<p>随着几乎每个系统不断演进，设计目标之一是使系统足够灵活，以支持新的内容类型。爬虫可以通过插入新模块来扩展。<a href="/design-notes/cases/ch9/#fig-9-10">图 9-10</a> 展示了如何添加新模块。</p>
<figure id="fig-9-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-10">
  <img src="/design-notes/cases/ch9/fig-9-10.svg" alt="在原有链接提取流程旁加入图片下载与网页监测模块" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-10</span> <span class="td-fig-caption">在原有链接提取流程旁加入图片下载与网页监测模块</span></figcaption>
</figure><ul>
<li>
<p>PNG Downloader 模块已插入用于下载 PNG 文件。</p>
</li>
<li>
<p>新增了 Web Monitor 模块，用于监控网络并防止版权和商标侵权。</p>
</li>
</ul>
<p>检测并避免问题内容</p>
<p>本节讨论了检测和预防冗余、无意义或有害内容的方法。</p>
<p>冗余内容</p>
<p>如前所述，近30%的网页是重复的。哈希或校验和有助于检测重复<a href="/design-notes/cases/ch9/#ref-11">[11]</a>。</p>
<p>蜘蛛陷阱</p>
<p>蜘蛛陷阱是一种网页，会让爬虫陷入无限循环。例如，无限深度目录结构如下列出：http://www.spidertrapexample.com/foo/bar/foo/bar/foo/bar/&hellip;</p>
<p>通过为 URL 设置最大长度，可以避免此类蜘蛛陷阱。然而，目前并不存在放诸四海而皆准的解决方案来检测蜘蛛陷阱。含有蜘蛛陷阱的网站很容易被识别，因为在这些网站上发现了异常多的网页。要开发自动算法来避免蜘蛛陷阱很难;不过，用户可以手动验证并识别蜘蛛陷阱，然后要么将这些网站排除在爬虫之外，要么应用一些自定义的 URL 过滤器。</p>
<p>数据噪声</p>
<p>有些内容几乎没有价值，比如广告、代码片段、垃圾网址等。这些内容对爬虫无用，如果可能的话应予以排除。</p>
<p>第四步　收尾</p>
<p>在本章中，我们首先讨论了优秀爬虫的特性：可扩展性、礼貌性、可扩展性和稳健性。随后，我们提出了设计方案并讨论了关键组件。构建一个可扩展的网络爬虫并非易事，因为网络庞大且充满陷阱。尽管我们已经涵盖了许多主题，但仍遗漏了许多相关的讨论点：</p>
<ul>
<li>
<p>服务器端渲染：许多网站使用 JavaScript、AJAX 等脚本实时生成链接。如果我们直接下载并解析网页，就无法检索动态生成的链接。为解决这个问题，我们首先进行服务器端渲染（也称为动态渲染），然后再解析页面<a href="/design-notes/cases/ch9/#ref-12">[12]</a>。</p>
</li>
<li>
<p>过滤不需要的页面：由于存储容量有限且可爬取资源有限，反垃圾邮件组件有助于过滤低质量和垃圾页面 <a href="/design-notes/cases/ch9/#ref-13">[13]</a> <a href="/design-notes/cases/ch9/#ref-14">[14]</a>。</p>
</li>
<li>
<p>数据库复制与分片：复制和分片等技术用于提升数据层的可用性、可扩展性和可靠性。</p>
</li>
<li>
<p>横向扩展：对于大规模爬取，执行下载任务需要数百甚至数千台服务器。关键是保持服务器无状态。</p>
</li>
<li>
<p>可用性、一致性和可靠性：这些概念是任何大型系统成功的核心。</p>
</li>
<li>
<p>分析：收集和分析数据是任何系统的重要组成部分，因为数据是微调的关键要素。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-13">参考材料<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h2>
<p>美国国会图书馆：https://www.loc.gov/websites/</p>
<p>欧盟网络档案馆：http://data.europa.eu/webarchive</p>
<p>迪格马克：https://www.digimarc.com/products/digimarc-services/piracy-intelligence</p>
<p>一种可扩展、可扩展的网络爬虫，《万维网》，2（4）（1999），第 219-229 页</p>
<p>作者：Christopher Olston，《Marc Najork：网络爬虫》。</p>
<p>的网站面临重复内容问题：https://tinyurl.com/y6tmh55y</p>
<p>等人。《随机多项式指纹识别》 计算技术研究中心，艾肯计算实验室，大学（1981）</p>
<p>《哈希编码中允许错误的空间/时间权衡》，《ACM 通讯》，第 13 卷第 7 期，第 422–426 页，1970 年。</p>
<div class="td-code td-code--untitled" id="td-code-e0830148-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-e0830148-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://www.ics.uci.edu/~lopes/teaching/cs221W12/slides/Lecture05.pdf</span></span></code></pre></div></div>
</div>
<p>和 T. Winograd，《The PageRank citation ranking： Bringing order to the web》，《技术报告》，斯坦福大学，1998 年。</p>
<p>伯顿·布鲁姆。哈希编码中允许错误的空间/时间权衡。《ACM 通讯》，13（7），第 422-426 页，1970 年 7 月。</p>
<p>动态渲染：https://developers.google.com/search/docs/guides/dynamic-rendering</p>
<p>和 P. Filoche，《以隐藏风格相似追踪网络垃圾信息》，载于《第二届国际网络对抗性信息检索研讨会论文集》，2006 年。</p>
<p>和 D. Loguinov，《IRLbot： Scaling to 60 billion pages 及更多》，载于 2008 年第 17 届国际万维网会议论文集。</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>发现与去重 · 6 组</summary>
  <div><ul>
<li><strong>种子网址</strong>　抓取的第一批入口。</li>
<li><strong>URLFrontier</strong>　等待下载的网址集合。</li>
<li><strong>HTML</strong>　描述网页内容和链接的标记文本。</li>
<li><strong>DNS</strong>　把域名解析到 IP 地址的服务。</li>
<li><strong>内容指纹</strong>　用来快速比较文档的简短值。</li>
<li><strong>Googlebot</strong>　Google 搜索使用的爬虫。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>调度 · 6 组</summary>
  <div><ul>
<li><strong>DFS</strong>　沿一条路径尽可能深入。</li>
<li><strong>BFS</strong>　从起点向外逐层遍历。</li>
<li><strong>FIFO</strong>　先进入队列的任务先出队。</li>
<li><strong>PageRank</strong>　根据网页间的链接关系衡量重要性的算法。</li>
<li><strong>礼貌性</strong>　控制短时间内对同一主机的访问量。</li>
<li><strong>新鲜度</strong>　保存的内容与当前网页接近的程度。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>边界条件 · 4 组</summary>
  <div><ul>
<li><strong>robots.txt</strong>　网站声明爬虫访问规则的文件。</li>
<li><strong>蜘蛛陷阱</strong>　让爬虫沿无穷路径反复探索的页面结构。</li>
<li><strong>超时</strong>　单次操作允许等待的最长时间。</li>
<li><strong>动态渲染</strong>　执行脚本生成页面后再提取内容。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

爬虫从一组种子网址出发，不断下载页面、提取链接并补充待抓取队列。网络规模使调度比单纯遍历更重要，既要优先处理有价值的网页，又要控制对同一主机的压力。网址去重、内容去重和状态持久化分别减少重复调度、重复存储与故障后的重复工作。定期重访和模块扩展让系统能跟上网页与内容类型的变化。

## 三、按原文顺序梳理的 48 个知识点 {#study-points}

### 从链接发现新页面 {#study-part-1}

[回看译文](#part-1) · [图 9-1](#fig-9-1)
{.study-source}

1. *核心* **发现机制**　通过已下载页面的链接扩充抓取范围。
2. *背景* **索引用途**　Googlebot 为搜索引擎收集网页。
3. *背景* **归档用途**　图书馆可以保存历史网页。
4. *背景* **挖掘用途**　从公开报告了解公司动向。
5. *背景* **监测用途**　发现侵权内容。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

6. *核心* **功能范围**　只处理 HTML，覆盖新增和更新页面。
7. *核心* **保留期**　保存五年并忽略重复内容。
8. *支撑* **规模扩展**　并行处理更大的工作量。
9. *支撑* **功能扩展**　以较少改动支持新内容类型。

### 粗略估算 {#study-part-3}

[回看译文](#part-3)
{.study-source}

10. *支撑* **平均负载**　每秒约 400 页。
11. *支撑* **峰值假设**　以两倍平均负载估算。
12. *支撑* **月存储量**　十亿页各占 500 KB 得到 500 TB。
13. *支撑* **五年总量**　六十个月合计 30 PB。

### 第二步　提出总体设计并达成共识 {#study-part-4}

[回看译文](#part-4) · [图 9-2](#fig-9-2) · [图 9-3](#fig-9-3)
{.study-source}

14. *核心* **种子选择**　按地区或主题扩大覆盖面。
15. *核心* **待抓取集合**　区分排队中的地址和已经下载的地址。
16. *核心* **内容去重**　比较页面指纹，处理不同地址对应相同内容的情况。
17. *核心* **网址去重**　同时检查排队记录和历史记录。
18. *支撑* **解析隔离**　让验证工作不占用下载线程。
19. *支撑* **冷热存储**　大部分页面落盘，热门内容放内存。
20. *支撑* **路径补全**　把相对路径还原成可访问的地址。
21. *支撑* **规则过滤**　在调度前排除不合要求的链接。

### 一次完整的抓取流程 {#study-part-5}

[回看译文](#part-5) · [图 9-4](#fig-9-4)
{.study-source}

22. *核心* **回流**　合格的新链接成为下一轮下载的输入。
23. *支撑* **中止条件**　已有相同内容时可以跳过后续提取。

### 深度优先与广度优先 {#study-part-7}

[回看译文](#part-7) · [图 9-5](#fig-9-5)
{.study-source}

24. *核心* **遍历模型**　网页和超链接构成有向图。
25. *核心* **队列局限**　单纯按发现顺序调度会集中访问同一站点。
26. *支撑* **深度问题**　DFS 可能长时间停留在一条路径上。
27. *支撑* **价值差异**　先发现的页面未必更值得先抓。

### 待抓取队列如何控制访问间隔 {#study-part-8}

[回看译文](#part-8) · [图 9-6](#fig-9-6) · [表 9-1](#tbl-9-1)
{.study-source}

28. *核心* **按主机分流**　单条后端队列只存一台主机的网址。
29. *核心* **访问节奏**　同一主机串行下载，并可设置等待时间。
30. *支撑* **映射表**　记录主机与后端队列的对应关系。

### 优先级、新鲜度与队列存储 {#study-part-9}

[回看译文](#part-9) · [图 9-7](#fig-9-7) · [图 9-8](#fig-9-8)
{.study-source}

31. *核心* **前端调度**　根据价值分配优先级。
32. *核心* **后端调度**　按主机控制频率。
33. *核心* **重访策略**　结合历史更新速度与重要性。
34. *支撑* **带权抽取**　高优先级获得更高概率。
35. *支撑* **混合存储**　磁盘负责容量和持久化，内存缓冲频繁操作。

### HTML 下载器与 robots.txt {#study-part-10}

[回看译文](#part-10)
{.study-source}

36. *核心* **站点规则**　访问前检查适用于当前爬虫的限制。
37. *支撑* **规则缓存**　定期刷新文件以减少重复请求。

### 性能与健壮性 {#study-part-11}

[回看译文](#part-11) · [图 9-9](#fig-9-9)
{.study-source}

38. *支撑* **并行下载**　多台机器分别处理一部分地址。
39. *支撑* **解析缓存**　减少重复域名解析。
40. *支撑* **就近部署**　缩短网络距离。
41. *支撑* **超时**　避免慢站点长时间占用线程。
42. *核心* **中断恢复**　重新装载已保存的抓取状态和数据。

### 扩展功能与问题内容 {#study-part-12}

[回看译文](#part-12) · [图 9-10](#fig-9-10)
{.study-source}

43. *支撑* **可插拔组件**　在原流程旁增加专门处理器。
44. *支撑* **陷阱信号**　单个站点产生异常多的链接。
45. *支撑* **噪声过滤**　减少对低价值内容的处理。

### 第四步　总结 {#study-part-13}

[回看译文](#part-13)
{.study-source}

46. *支撑* **动态链接**　先渲染再解析。
47. *支撑* **横向扩容**　把进度移出下载服务器。
48. *支撑* **持续调整**　根据运行数据优化系统。

## 四、逻辑关系 {#relations}

- 种子网址 `--递进-->` 下载解析 `--递进-->` 提取链接 `--递进-->` 新网址入队
- 站内链接密集 `--因果-->` 同主机请求集中 `--递进-->` 按主机串行调度
- 前端优先级队列 `--并列-->` 后端主机队列
- 页面频繁变化 `--因果-->` 缩短重访间隔
- 保存进度 `--因果-->` 故障后可以恢复

## 五、易混淆点 {#mixups}

1. **不同网址一定对应不同内容吗？** 多个地址可能提供相同 HTML，因此要分别做两类去重。
2. **已经访问过为什么还要重抓？** 去重防止无效重复，计划重访负责发现页面更新。
3. **优先级最高就能连续下载吗？** 后端队列还要遵守站点访问间隔。
4. **两个“可扩展”有什么区别？** 一个关注能否应对更大流量，另一个关注能否增加新的处理模块。
5. **设置最大网址长度就能排除所有陷阱吗？** 只能挡住部分路径不断变长的陷阱，还要观察各站点的异常规模。

## 六、一句话总结 {#takeaway}

用分级队列调度抓取，分开处理网址与内容去重，并保留恢复能力。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
