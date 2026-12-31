# 第 9 章 · 设计网络爬虫
# 第 9 章 · 设计网络爬虫
[ByteByteGo · Design A Web Crawler](https://bytebytego.com/courses/system-design-interview/design-a-web-crawler)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">爬虫如何从一个链接发现更多页面？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>在本章中，我们聚焦于网页爬虫设计：一个有趣且经典的系统设计面试问题。</p>
<p>搜索引擎要发现新页面、跟踪旧页面的更新，就需要网页爬虫，也叫网络机器人（bot）或蜘蛛（spider）。它先下载少量起始页面，从中提取链接，再顺着链接访问更多页面。目标内容可以是网页、图片、视频或 PDF 文件。<a href="/design-notes/cases/ch9/#fig-9-1">图 9-1</a> 展示了这个逐步向外扩展的过程。</p>
<figure id="fig-9-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-1">
  <img src="/design-notes/cases/ch9/fig-9-1.svg" style="aspect-ratio:auto 642 / 504" alt="从起始页出发，沿超链接逐层发现新网址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-1</span> <span class="td-fig-caption">从起始页出发，沿超链接逐层发现新网址</span></figcaption>
</figure><p>除了帮搜索引擎发现新内容，网页爬虫还可以用在以下场景。</p>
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
<p>从算法上看，爬虫不断重复三个动作。先给它一组 URL，让它下载这些地址指向的网页。每下载一个页面，就从中提取链接，把新发现的网址放回待下载列表。下一轮再从这份列表中取出网址，循环就继续下去了。</p>
<p>上面的算法说明了爬虫怎样从一个页面走到下一个页面。要把它扩展到数十亿个网页，在一次面试里很难面面俱到。先把爬取范围和保存策略问清楚，双方才不会带着不同的假设往下讨论。</p>
<h4 id="为了什么而抓取哪些页面值得抓">为了什么而抓取，哪些页面值得抓？<a class="td-heading-self-link" href="#%e4%b8%ba%e4%ba%86%e4%bb%80%e4%b9%88%e8%80%8c%e6%8a%93%e5%8f%96%e5%93%aa%e4%ba%9b%e9%a1%b5%e9%9d%a2%e5%80%bc%e5%be%97%e6%8a%93" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　爬虫用于建立搜索引擎索引、做数据挖掘，还是其他用途？</p>
<p><strong>面试官</strong>　用来建立搜索引擎索引。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　一个月要抓取多少个网页？</p>
<p><strong>面试官</strong>　10 亿个网页。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　只需要 HTML，还是也要抓取 PDF 和图片？</p>
<p><strong>面试官</strong>　目前只处理 HTML。</p>
</blockquote>
<h4 id="已经访问过的页面怎么办">已经访问过的页面怎么办？<a class="td-heading-self-link" href="#%e5%b7%b2%e7%bb%8f%e8%ae%bf%e9%97%ae%e8%bf%87%e7%9a%84%e9%a1%b5%e9%9d%a2%e6%80%8e%e4%b9%88%e5%8a%9e" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　新增的网页和被修改过的网页都要考虑吗？</p>
<p><strong>面试官</strong>　都要。既要发现新页面，也要重新访问有更新的旧页面。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　抓下来的 HTML 要保存吗？</p>
<p><strong>面试官</strong>　要保存，最长保留 5 年。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　如果两个网页的内容相同，应该怎样处理？</p>
<p><strong>面试官</strong>　忽略重复内容。</p>
</blockquote>
<p>这就区分了两件容易混淆的事。一个旧网址的正文可能已经更新，需要重新抓取。两个不同的网址也可能指向同一篇文章，需要对内容去重。后面的调度和去重设计都要照顾到这两种情况。</p>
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
<p><strong>功能扩展。</strong> 如果以后还想收集图片，应该能够在现有流程中接入图片处理组件，尽量少改动原有系统。</p>
</li>
</ul>
<h3 id="part-3">粗略估算<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<p>以下估算基于许多假设，与面试官沟通以达成共识非常重要。</p>
<p><strong>抓取速度。</strong> 按 30 天一个月计算，每月下载 10 亿个网页，平均每秒需要处理 10 亿 ÷ 30 ÷ 24 ÷ 3,600 ≈ <strong>400 页</strong>。若以平均值的两倍估算峰值，下载器就要能应付约 <strong>800 页/秒</strong>。</p>
<p><strong>存储空间。</strong> 假设每个网页平均占 500 KB，每月新增 10 亿 × 500 KB = <strong>500 TB</strong> 的内容。保存 5 年约需 500 TB × 12 × 5 = <strong>30 PB</strong>。如果对这些单位不熟悉，可以回顾第 2 章估算方法中关于 2 的幂的部分。</p>
<h2 id="part-4">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>一旦需求明确，我们就进入高层设计阶段。受以往关于网页爬虫的研究<a href="/design-notes/cases/ch9/#ref-4">[4]</a><a href="/design-notes/cases/ch9/#ref-5">[5]</a>启发，我们提出了如<a href="/design-notes/cases/ch9/#fig-9-2">图 9-2</a>所示的高级设计方案。</p>
<figure id="fig-9-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-2">
  <img src="/design-notes/cases/ch9/fig-9-2.svg" style="aspect-ratio:auto 910 / 690" alt="从种子网址到内容存储与链接回流的整体架构" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-2</span> <span class="td-fig-caption">从种子网址到内容存储与链接回流的整体架构</span></figcaption>
</figure><p>首先，我们会探讨每个设计组件，以了解它们的功能。然后，我们会一步步分析爬虫工作流程。</p>
<h4 id="从哪里出发选择种子-url">从哪里出发？选择种子 URL<a class="td-heading-self-link" href="#%e4%bb%8e%e5%93%aa%e9%87%8c%e5%87%ba%e5%8f%91%e9%80%89%e6%8b%a9%e7%a7%8d%e5%ad%90-url" aria-label="链接到此标题"></a>
</h4>
<p>网页爬虫以种子 URL 作为爬取过程的起点。例如，要从某所大学的网站上爬取所有网页，选择种子网址的一个直观方法是使用该大学的域名。</p>
<p>要爬取整个网络，我们需要在选择种子 URL 时发挥创造性。一个好的种子 URL 可以作为爬虫尽可能多地遍历链接的良好起点。一般策略是将整个 URL 空间划分为更小的空间。第一种建议的方法基于地区性，因为不同国家可能拥有不同的热门网站。另一种方法是根据主题选择种子 URL;例如，我们可以将 URL 空间划分为购物、体育、医疗保健等。种子 URL 选择是一个开放式问题。你并不被要求给出完美的答案。就大声思考吧。</p>
<p>选好种子以后，还要区分哪些地址已经下载，哪些仍在等待。保存待下载地址的组件叫作 <strong>URL Frontier（待抓取队列）</strong>。现在可以先把它想成一个先进先出队列，等到深入设计时，再加入优先级和访问间隔。</p>
<h4 id="谁来下载网页">谁来下载网页？<a class="td-heading-self-link" href="#%e8%b0%81%e6%9d%a5%e4%b8%8b%e8%bd%bd%e7%bd%91%e9%a1%b5" aria-label="链接到此标题"></a>
</h4>
<p>HTML 下载器会从互联网下载网页。这些 URL 由 URL Frontier 提供。</p>
<h4 id="解析器怎样找到目标主机">解析器怎样找到目标主机？<a class="td-heading-self-link" href="#%e8%a7%a3%e6%9e%90%e5%99%a8%e6%80%8e%e6%a0%b7%e6%89%be%e5%88%b0%e7%9b%ae%e6%a0%87%e4%b8%bb%e6%9c%ba" aria-label="链接到此标题"></a>
</h4>
<p>要下载网页，必须将 URL 转换为 IP 地址。HTML 下载器调用 DNS 解析器以获取该 URL 的对应 IP 地址。例如，自 2019 年 3 月 5 日起，URL <a href="https://www.wikipedia.org">www.wikipedia.org</a> 被转换为 IP 地址 198.35.26.96。</p>
<h4 id="内容解析器怎样检查-html">内容解析器怎样检查 HTML？<a class="td-heading-self-link" href="#%e5%86%85%e5%ae%b9%e8%a7%a3%e6%9e%90%e5%99%a8%e6%80%8e%e6%a0%b7%e6%a3%80%e6%9f%a5-html" aria-label="链接到此标题"></a>
</h4>
<p>网页下载完成后，必须对其进行解析和验证，因为格式不佳的网页可能会引发问题并浪费存储空间。在爬网服务器中实现内容解析器会减慢爬取过程。因此，内容解析器是一个独立组件。</p>
<h4 id="页面内容以前见过吗">页面内容以前见过吗？<a class="td-heading-self-link" href="#%e9%a1%b5%e9%9d%a2%e5%86%85%e5%ae%b9%e4%bb%a5%e5%89%8d%e8%a7%81%e8%bf%87%e5%90%97" aria-label="链接到此标题"></a>
</h4>
<p>在线研究<a href="/design-notes/cases/ch9/#ref-6">[6]</a>显示，29%的网页内容是重复的，这可能导致同一内容被多次存储。我们引入了“已见内容？”数据结构，以消除数据冗余并缩短处理时间。它有助于检测系统中此前存储的新内容。要比较两个 HTML 文档，我们可以逐字符比较它们。然而，这种方法既慢又耗时，尤其是在涉及数十亿网页时。完成此项工作的一种高效方法是比较两个网页的哈希值<a href="/design-notes/cases/ch9/#ref-7">[7]</a>。</p>
<h4 id="下载的网页存在哪里">下载的网页存在哪里？<a class="td-heading-self-link" href="#%e4%b8%8b%e8%bd%bd%e7%9a%84%e7%bd%91%e9%a1%b5%e5%ad%98%e5%9c%a8%e5%93%aa%e9%87%8c" aria-label="链接到此标题"></a>
</h4>
<p>它是一种用于存储 HTML 内容的存储系统。存储系统的选择取决于数据类型、数据大小、访问频率、寿命等因素。磁盘和内存同时被使用。</p>
<ul>
<li>
<p>大部分内容存储在磁盘上，因为数据集太大，无法装进内存。</p>
</li>
<li>
<p>热门内容会被保留在内存中以降低延迟。</p>
</li>
</ul>
<h4 id="怎样从正文中提取链接">怎样从正文中提取链接？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e4%bb%8e%e6%ad%a3%e6%96%87%e4%b8%ad%e6%8f%90%e5%8f%96%e9%93%be%e6%8e%a5" aria-label="链接到此标题"></a>
</h4>
<p>URL 提取器解析并提取 HTML 页面中的链接。<a href="/design-notes/cases/ch9/#fig-9-3">图 9-3</a> 展示了链路提取过程的一个示例。通过添加 “https://en.wikipedia.org” 前缀，相对路径转换为绝对 URL。</p>
<figure id="fig-9-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-3">
  <img src="/design-notes/cases/ch9/fig-9-3.svg" style="aspect-ratio:auto 870 / 360" alt="维基百科页面中四条相对路径与对应的绝对网址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-3</span> <span class="td-fig-caption">维基百科页面中四条相对路径与对应的绝对网址</span></figcaption>
</figure><h4 id="哪些链接应该过滤">哪些链接应该过滤？<a class="td-heading-self-link" href="#%e5%93%aa%e4%ba%9b%e9%93%be%e6%8e%a5%e5%ba%94%e8%af%a5%e8%bf%87%e6%bb%a4" aria-label="链接到此标题"></a>
</h4>
<p>URL 过滤器排除了“黑名单”站点中的某些内容类型、文件扩展名、错误链接和 URL。</p>
<h4 id="这个网址已经处理过吗">这个网址已经处理过吗？<a class="td-heading-self-link" href="#%e8%bf%99%e4%b8%aa%e7%bd%91%e5%9d%80%e5%b7%b2%e7%bb%8f%e5%a4%84%e7%90%86%e8%bf%87%e5%90%97" aria-label="链接到此标题"></a>
</h4>
<p>网址去重组件（URL Seen）要同时记住两批地址，一批已经访问过，另一批已经在排队。否则，同一条链接可能被许多页面反复加入队列，既增加目标服务器的负担，还可能使爬虫陷入循环。</p>
<p>布隆过滤器和哈希表是实现“URL Seen？”组件的常用技术。这里不会详细介绍布隆过滤器和哈希表的具体实现。更多信息请参阅参考材料<a href="/design-notes/cases/ch9/#ref-4">[4]</a><a href="/design-notes/cases/ch9/#ref-8">[8]</a>。</p>
<h3 id="part-9">已访问的网址存在哪里？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>URL 存储组件记录已访问过的 URL。</p>
<p>到目前为止，我们已经讨论了每一个系统组件。接下来，我们把它们组合起来，解释工作流程。</p>
<h3 id="part-5">走一遍完整的抓取流程<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>为了更好地分步骤说明工作流程，设计图中添加了序列号，如<a href="/design-notes/cases/ch9/#fig-9-4">图 9-4</a>所示。</p>
<figure id="fig-9-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-4">
  <img src="/design-notes/cases/ch9/fig-9-4.svg" style="aspect-ratio:auto 910 / 690" alt="按编号追踪一次下载及新链接重新入队的过程" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-4</span> <span class="td-fig-caption">按编号追踪一次下载及新链接重新入队的过程</span></figcaption>
</figure><p><strong>先跟着网址走。</strong> 在发出下载请求之前，调度器处理的是地址。只有下载器取回页面，后面的组件才有正文可以分析。</p>
<figure id="fig-9-4a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-4a">
  <img src="/design-notes/cases/ch9/fig-9-4a.svg" style="aspect-ratio:auto 540 / 180" alt="下载阶段，地址需要经过主机名解析才能变成网页。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-4a</span> <span class="td-fig-caption">下载阶段，地址需要经过主机名解析才能变成网页。</span></figcaption>
</figure><p><strong>再跟着正文走。</strong> 正文去重决定这一页要不要继续解析，网址去重则决定页面中的链接要不要再排一次队。下图只画出通过检查的路径。</p>
<figure id="fig-9-4b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-4b">
  <img src="/design-notes/cases/ch9/fig-9-4b.svg" style="aspect-ratio:auto 540 / 180" alt="发现阶段，正文和链接分别去重，新地址重新入队。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-4b</span> <span class="td-fig-caption">发现阶段，正文和链接分别去重，新地址重新入队。</span></figcaption>
</figure><p><strong>步骤 1–3，拿到页面。</strong> 先把种子 URL 放入待抓取队列。HTML 下载器从中领取一批地址，请 DNS 解析器查出每个主机名对应的 IP 地址，然后发起下载。</p>
<p><strong>步骤 4–6，判断页面是否值得继续处理。</strong> 内容解析器检查 HTML 的格式并验证解析结果，再把页面交给内容去重组件。即使网址不同，正文也可能完全相同。如果存储中已经有这份内容，就丢弃当前副本。如果以前没有处理过，便把页面交给链接提取器。</p>
<p><strong>步骤 7–9，从页面里找出下一批地址。</strong> 链接提取器读出页面中的链接，交给 URL 过滤器筛选。通过过滤的地址随后进入网址去重组件。</p>
<p><strong>步骤 10–11，回到队列。</strong> 系统先检查地址是否已在记录中。对已经处理过的地址，本轮不再重复安排。新发现的网址会被加入待抓取队列，成为下一轮下载的起点。</p>
<h2 id="part-6">第三步　深入设计<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h2>
<p>总体流程已经闭合，接下来要解决的是顺序和效率。先比较深度优先搜索与广度优先搜索，再看待抓取队列如何决定下一个要访问的网站。接着讨论 HTML 下载器的性能与健壮性，最后看看怎样扩展处理能力，以及如何识别并避开有问题的内容。</p>
<h3 id="part-7">深度优先和广度优先该选哪一种？<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>你可以把网络想象成一个有向图，网页充当节点，而超链接（URL）则是边。爬行过程可以看作是将有向图从一个网页遍历到另一个网页。两种常见的图遍历算法是 DFS 和 BFS。然而，DFS 通常不是个好选择，因为 DFS 的深度可能非常深。</p>
<p>BFS 通常被网页爬虫使用，采用先进先出（FIFO）队列实现。在 FIFO 队列中，URL 按其排队顺序被取消排队。然而，这种实现存在两个问题：</p>
<ul>
<li>同一个网页上的链接大多指向同一台主机。在<a href="/design-notes/cases/ch9/#fig-9-5">图 9-5</a> 中，wikipedia.com 中的所有链接都是内部链接，使爬虫忙于处理来自同一主机（wikipedia.com）的 URL。当爬虫尝试并行下载网页时，维基百科服务器将被大量请求淹没。这被视为“不礼貌”。</li>
</ul>
<figure id="fig-9-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-5">
  <img src="/design-notes/cases/ch9/fig-9-5.svg" style="aspect-ratio:auto 672 / 546" alt="站内链接层层展开，队列中可能连续出现同一台主机" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-5</span> <span class="td-fig-caption">站内链接层层展开，队列中可能连续出现同一台主机</span></figcaption>
</figure><ul>
<li>标准 BFS 不考虑 URL 的优先级。网络庞大，并非每个页面的质量和重要性都相同。因此，我们可能希望根据 URL 的页面排名、网站流量、更新频率等来排序优先级。</li>
</ul>
<h3 id="part-8">怎样安排待抓取队列？<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>URL Frontier 有助于解决这些问题。待抓取队列是一种用于存储待下载 URL 的数据结构。待抓取队列是确保礼貌、URL 优先级和新鲜性的重要组成部分。参考资料中提及了几篇关于 待抓取队列的值得注意的论文<a href="/design-notes/cases/ch9/#ref-5">[5]</a><a href="/design-notes/cases/ch9/#ref-9">[9]</a>。这些论文的研究结果如下：</p>
<h4 id="怎样控制对同一网站的请求频率">怎样控制对同一网站的请求频率？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e6%8e%a7%e5%88%b6%e5%af%b9%e5%90%8c%e4%b8%80%e7%bd%91%e7%ab%99%e7%9a%84%e8%af%b7%e6%b1%82%e9%a2%91%e7%8e%87" aria-label="链接到此标题"></a>
</h4>
<p>一般来说，网络爬虫应避免在短时间内向同一托管服务器发送过多请求。发送过多请求被视为“不礼貌”，甚至被视为拒绝服务（DOS）攻击。例如，毫无限制地，爬虫可以每秒向同一网站发送数千个请求。这可能会让网络服务器不堪重负。</p>
<p>对同一台主机，一次只下载一个页面，两次下载之间还可以留出间隔。要落实这条规则，需要把同一主机名下的 URL 交给同一个下载线程。每个线程只从自己的先进先出队列中取地址，这样就能控制访问同一站点的节奏。<a href="/design-notes/cases/ch9/#fig-9-6">图 9-6</a> 展示了具体分工。</p>
<figure id="fig-9-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-6">
  <img src="/design-notes/cases/ch9/fig-9-6.svg" style="aspect-ratio:auto 594 / 448" alt="队列路由器按主机分流，各工作线程按间隔取出网址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-6</span> <span class="td-fig-caption">队列路由器按主机分流，各工作线程按间隔取出网址</span></figcaption>
</figure><p>队列路由器查阅下方的映射表，按主机名把地址送入对应的队列。这样，b1、b2 一直到 bn，每个队列中都只有来自同一主机的 URL。</p>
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

<p id="tbl-9-1" class="guide-table-caption"><strong>表 9-1</strong>　主机与后端队列的对应关系</p>
<p>每个后端队列都按先进先出（FIFO）排列。队列选择器为工作线程 1 到 N 分配各自负责的队列，线程一次只从对应队列取一个地址。对同一主机，前一次下载完成后还可以等一段时间再发起下一次，避免短时间内集中访问。</p>
<h4 id="重要的页面怎样优先下载">重要的页面怎样优先下载？<a class="td-heading-self-link" href="#%e9%87%8d%e8%a6%81%e7%9a%84%e9%a1%b5%e9%9d%a2%e6%80%8e%e6%a0%b7%e4%bc%98%e5%85%88%e4%b8%8b%e8%bd%bd" aria-label="链接到此标题"></a>
</h4>
<p>苹果官网首页和讨论苹果产品的论坛里一条普通帖子，都可能包含关键词 Apple。即便如此，搜索引擎也很可能更希望先抓取苹果官网首页。</p>
<p>优先级计算器（Prioritizer）根据页面的重要程度来给 URL 排序。可供参考的信号包括 PageRank <a href="/design-notes/cases/ch9/#ref-10">[10]</a>、网站流量和更新频率等。相关细节见参考资料 <a href="/design-notes/cases/ch9/#ref-5">[5]</a> 和 <a href="/design-notes/cases/ch9/#ref-10">[10]</a>。</p>
<p><a href="/design-notes/cases/ch9/#fig-9-7">图 9-7</a> 显示了管理 URL 优先级的设计。</p>
<figure id="fig-9-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-7">
  <img src="/design-notes/cases/ch9/fig-9-7.svg" style="aspect-ratio:auto 630 / 490" alt="前端队列按优先级分组，选择器更常抽到高优先级队列" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-7</span> <span class="td-fig-caption">前端队列按优先级分组，选择器更常抽到高优先级队列</span></figcaption>
</figure><p>优先级计算器为每个输入的 URL 评分，再将它放进相应的前端队列 f1 到 fn。队列选择器按权重随机抽取队列。高优先级队列被选中的概率更高，低优先级页面也有机会得到处理。</p>
<p>把这套机制和按主机排队的办法接在一起，就得到<a href="/design-notes/cases/ch9/#fig-9-8">图 9-8</a>。<strong>前端队列决定谁更值得先抓，后端队列控制何时可以再次访问同一台主机。</strong> 即使某网站有许多重要页面，也不能为了优先级而忽略访问间隔。</p>
<figure id="fig-9-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-8">
  <img src="/design-notes/cases/ch9/fig-9-8.svg" style="aspect-ratio:auto 654 / 693" alt="前端队列决定先抓谁，后端队列控制同一主机的访问频率" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-8</span> <span class="td-fig-caption">前端队列决定先抓谁，后端队列控制同一主机的访问频率</span></figcaption>
</figure><h4 id="旧网页多久重访一次">旧网页多久重访一次？<a class="td-heading-self-link" href="#%e6%97%a7%e7%bd%91%e9%a1%b5%e5%a4%9a%e4%b9%85%e9%87%8d%e8%ae%bf%e4%b8%80%e6%ac%a1" aria-label="链接到此标题"></a>
</h4>
<p>网页随时可能新增、修改或删除。为了让已经收集的内容尽量接近页面现状，爬虫要定期回访。把所有地址按相同频率重新下载一次会花费大量时间和资源，因此可以结合页面过去的更新记录安排下次访问，并优先回访重要的页面。</p>
<h4 id="待抓取的网址太多应该存在哪里">待抓取的网址太多，应该存在哪里？<a class="td-heading-self-link" href="#%e5%be%85%e6%8a%93%e5%8f%96%e7%9a%84%e7%bd%91%e5%9d%80%e5%a4%aa%e5%a4%9a%e5%ba%94%e8%af%a5%e5%ad%98%e5%9c%a8%e5%93%aa%e9%87%8c" aria-label="链接到此标题"></a>
</h4>
<p>在真实的搜索引擎爬取中，待抓取队列的 URL 数量可能达到数亿<a href="/design-notes/cases/ch9/#ref-4">[4]</a>。把所有东西都放进内存既不耐用，也不具备扩展性。把所有东西都放在磁盘里并不理想，也不是因为磁盘太慢;而且这很容易成为爬行的瓶颈。</p>
<p>我们采用了混合式教学方法。大多数 URL 存储在磁盘上，因此存储空间不是问题。为了降低从磁盘读取和写入磁盘的成本，我们在内存中保留缓冲区以进行排队/出队列操作。缓冲区中的数据会定期写入磁盘。</p>
<h3 id="part-10">下载器怎样遵守站点规则？<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>HTML 下载器通过 HTTP 协议从互联网下载网页。在讨论 HTML 下载器之前，我们先看看机器人排除协议。</p>
<p><code>robots.txt</code> 使用机器人排除协议，告诉爬虫哪些路径允许抓取、哪些应当避开。访问一个站点之前，应先检查它的规则。为了避免每下载一页都重新请求这个文件，下载器会缓存规则并定期刷新。</p>
<p>下面的片段来自 <a href="https://www.amazon.com/robots.txt">Amazon 的 robots.txt</a>。在这个示例里，Googlebot 不能访问列出的目录，其中包括 <code>creatorhub</code>。</p>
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
<h3 id="part-11">怎样提高下载速度，又避免故障拖住爬虫？<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>以下是 HTML 下载器的性能优化列表。</p>
<h4 id="把下载工作分给多台机器">把下载工作分给多台机器<a class="td-heading-self-link" href="#%e6%8a%8a%e4%b8%8b%e8%bd%bd%e5%b7%a5%e4%bd%9c%e5%88%86%e7%bb%99%e5%a4%9a%e5%8f%b0%e6%9c%ba%e5%99%a8" aria-label="链接到此标题"></a>
</h4>
<p>为了实现高性能，爬取作业被分散到多个服务器，每个服务器运行多个线程。URL 空间被划分为更小的部分;因此，每个下载者对其中一部分 URL 负责。<a href="/design-notes/cases/ch9/#fig-9-9">图 9-9</a> 展示了分布式爬行的一个示例。</p>
<figure id="fig-9-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-9">
  <img src="/design-notes/cases/ch9/fig-9-9.svg" style="aspect-ratio:auto 604 / 324" alt="待抓取网址分配到多个 HTML 下载器" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-9</span> <span class="td-fig-caption">待抓取网址分配到多个 HTML 下载器</span></figcaption>
</figure><h4 id="缓存-dns-解析结果">缓存 DNS 解析结果<a class="td-heading-self-link" href="#%e7%bc%93%e5%ad%98-dns-%e8%a7%a3%e6%9e%90%e7%bb%93%e6%9e%9c" aria-label="链接到此标题"></a>
</h4>
<p>一次 DNS 查询可能需要 10 到 200 毫秒。使用同步解析接口时，发起查询的线程在等待结果期间无法继续当前下载。成批访问同一个网站时，反复查询这个域名便可能成为瓶颈。</p>
<p>下载器可以在本地保存域名到 IP 地址的映射，后续请求优先使用缓存。再用定时任务刷新记录，就能减少对外部 DNS 服务的重复调用。</p>
<h4 id="让下载器靠近目标网站">让下载器靠近目标网站<a class="td-heading-self-link" href="#%e8%ae%a9%e4%b8%8b%e8%bd%bd%e5%99%a8%e9%9d%a0%e8%bf%91%e7%9b%ae%e6%a0%87%e7%bd%91%e7%ab%99" aria-label="链接到此标题"></a>
</h4>
<p>地理分布爬取服务器。当爬虫服务器靠近网站主机时，爬虫的下载速度会更快。设计局部性适用于大多数系统组件：爬取服务器、缓存、队列、存储等。</p>
<h4 id="给慢请求设置超时时间">给慢请求设置超时时间<a class="td-heading-self-link" href="#%e7%bb%99%e6%85%a2%e8%af%b7%e6%b1%82%e8%ae%be%e7%bd%ae%e8%b6%85%e6%97%b6%e6%97%b6%e9%97%b4" aria-label="链接到此标题"></a>
</h4>
<p>有些 Web 服务器响应较慢，甚至可能完全无响应。为避免过长等待时间，指定了最大等待时间。如果主机在预先规定的时间内没有响应，爬虫将停止该作业并爬取其他页面。</p>
<h4 id="出现异常怎样恢复">出现异常怎样恢复？<a class="td-heading-self-link" href="#%e5%87%ba%e7%8e%b0%e5%bc%82%e5%b8%b8%e6%80%8e%e6%a0%b7%e6%81%a2%e5%a4%8d" aria-label="链接到此标题"></a>
</h4>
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
<h3 id="part-12">如何扩展爬虫并识别问题内容？<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>随着几乎每个系统不断演进，设计目标之一是使系统足够灵活，以支持新的内容类型。爬虫可以通过插入新模块来扩展。<a href="/design-notes/cases/ch9/#fig-9-10">图 9-10</a> 展示了如何添加新模块。</p>
<figure id="fig-9-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="9-10">
  <img src="/design-notes/cases/ch9/fig-9-10.svg" style="aspect-ratio:auto 1092 / 690" alt="在原有链接提取流程旁加入图片下载与网页监测模块" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 9-10</span> <span class="td-fig-caption">在原有链接提取流程旁加入图片下载与网页监测模块</span></figcaption>
</figure><ul>
<li>
<p>PNG Downloader 模块已插入用于下载 PNG 文件。</p>
</li>
<li>
<p>新增了 Web Monitor 模块，用于监控网络并防止版权和商标侵权。</p>
</li>
</ul>
<h4 id="哪些内容不值得继续处理">哪些内容不值得继续处理？<a class="td-heading-self-link" href="#%e5%93%aa%e4%ba%9b%e5%86%85%e5%ae%b9%e4%b8%8d%e5%80%bc%e5%be%97%e7%bb%a7%e7%bb%ad%e5%a4%84%e7%90%86" aria-label="链接到此标题"></a>
</h4>
<p>本节讨论了检测和预防冗余、无意义或有害内容的方法。</p>
<p><strong>重复内容</strong></p>
<p>如前所述，近30%的网页是重复的。哈希或校验和有助于检测重复<a href="/design-notes/cases/ch9/#ref-11">[11]</a>。</p>
<p><strong>爬虫陷阱</strong></p>
<p>蜘蛛陷阱是一种网页，会让爬虫陷入无限循环。例如，无限深度目录结构如下列出：http://www.spidertrapexample.com/foo/bar/foo/bar/foo/bar/&hellip;</p>
<p>通过为 URL 设置最大长度，可以避免此类蜘蛛陷阱。然而，目前并不存在放诸四海而皆准的解决方案来检测蜘蛛陷阱。含有蜘蛛陷阱的网站很容易被识别，因为在这些网站上发现了异常多的网页。要开发自动算法来避免蜘蛛陷阱很难;不过，用户可以手动验证并识别蜘蛛陷阱，然后要么将这些网站排除在爬虫之外，要么应用一些自定义的 URL 过滤器。</p>
<p><strong>无用内容与噪声</strong></p>
<p>有些内容几乎没有价值，比如广告、代码片段、垃圾网址等。这些内容对爬虫无用，如果可能的话应予以排除。</p>
<h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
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
<h2 id="part-13">参考资料<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>美国国会图书馆的网站档案<a href="https://www.loc.gov/websites/" target="_blank" rel="noopener noreferrer">https://www.loc.gov/websites/</a></div></li>
<li id="ref-2"><span>[2]</span><div>欧盟网页档案馆<a href="http://data.europa.eu/webarchive" target="_blank" rel="noopener noreferrer">http://data.europa.eu/webarchive</a></div></li>
<li id="ref-3"><span>[3]</span><div>Digimarc 数字内容识别<a href="https://www.digimarc.com/products/digimarc-services/piracy-intelligence" target="_blank" rel="noopener noreferrer">https://www.digimarc.com/products/digimarc-services/piracy-intelligence</a></div></li>
<li id="ref-4"><span>[4]</span><div>Heydon 与 Najork 的可扩展网络爬虫 Mercator</div></li>
<li id="ref-5"><span>[5]</span><div>Olston 与 Najork 的网络爬虫综述<a href="http://infolab.stanford.edu/~olston/publications/crawling_survey.pdf" target="_blank" rel="noopener noreferrer">http://infolab.stanford.edu/~olston/publications/crawling_survey.pdf</a></div></li>
<li id="ref-6"><span>[6]</span><div>网站重复内容问题调查<a href="https://tinyurl.com/y6tmh55y" target="_blank" rel="noopener noreferrer">https://tinyurl.com/y6tmh55y</a></div></li>
<li id="ref-7"><span>[7]</span><div>Rabin 等人的随机多项式指纹算法</div></li>
<li id="ref-8"><span>[8]</span><div>Bloom 关于允许误判的哈希编码与时空权衡的论文</div></li>
<li id="ref-9"><span>[9]</span><div>Donald J. Patterson 的网页抓取课程<a href="https://www.ics.uci.edu/~lopes/teaching/cs221W12/slides/Lecture05.pdf" target="_blank" rel="noopener noreferrer">https://www.ics.uci.edu/~lopes/teaching/cs221W12/slides/Lecture05.pdf</a></div></li>
<li id="ref-10"><span>[10]</span><div>Page 等人的 PageRank 引文排序论文</div></li>
<li id="ref-11"><span>[11]</span><div>Burton Bloom 关于哈希编码时空权衡的论文</div></li>
<li id="ref-12"><span>[12]</span><div>Google 搜索的动态渲染指南<a href="https://developers.google.com/search/docs/guides/dynamic-rendering" target="_blank" rel="noopener noreferrer">https://developers.google.com/search/docs/guides/dynamic-rendering</a></div></li>
<li id="ref-13"><span>[13]</span><div>利用隐藏的样式相似性追踪垃圾网页</div></li>
<li id="ref-14"><span>[14]</span><div>IRLbot 抓取六十亿个网页的扩展实践</div></li>
</ol>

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
