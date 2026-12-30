# 第 16 章 · 设计附近地点搜索服务
# 第 16 章 · 设计附近地点搜索服务
[ByteByteGo · Proximity Service](https://bytebytego.com/courses/system-design-interview/proximity-service)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，我们将设计一种接近服务。近距离服务用于发现附近场所，如餐厅、酒店、剧院、博物馆等，是支持诸如在 Yelp 上查找附近最佳餐厅或在 Google 地图上查找 k 附近加油站等功能的核心组成部分。<a href="/design-notes/cases/ch16/#fig-16-1">图 16-1</a> 展示了你在 Yelp <a href="/design-notes/cases/ch16/#ref-1">[1]</a> 上搜索附近餐厅的用户界面。请注意，本章使用的地图瓦片来自 Stamen Design <a href="/design-notes/cases/ch16/#ref-2">[2]</a>，数据来自 OpenStreetMap <a href="/design-notes/cases/ch16/#ref-3">[3]</a>。</p>
<figure id="fig-16-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-1">
  <img src="/design-notes/cases/ch16/fig-16-1.svg" alt="按距离筛选附近商家，列表与地图标记一一对应" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-1</span> <span class="td-fig-caption">Yelp 上的附近搜索（来源：<a href="#ref-1">[1]</a>）</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>Yelp 支持许多功能，在一次面试中设计所有功能并不现实，因此通过提问来缩小范围非常重要。面试官与候选人之间的互动可能如下：</p>
<blockquote>
<p>候选人 ：用户能否指定搜索半径？如果搜索范围内的企业数量不足，系统会扩大搜索范围吗？<br>
面试官：这是个很好的问题。假设我们只关心指定半径内的企业。如果时间允许，我们再讨论如果半径范围内的企业数量不足，如何扩大搜索范围。</p>
</blockquote>
<blockquote>
<p>候选人：允许的最大半径是多少？我可以假设是 20 公里（12.5 英里）吗？<br>
面试官：这是个合理的假设。</p>
</blockquote>
<blockquote>
<p>候选人 ：用户可以在界面上更改搜索半径吗？<br>
面试官 ：是的，我们有以下选项：0.5 公里（0.31 英里）、1 公里（0.62 英里）、2 公里（1.24 英里）、5 公里（3.1 英里）和 20 公里（12.42 英里）。</p>
</blockquote>
<blockquote>
<p>候选人：商业信息是如何添加、删除或更新的？我们是否需要实时反映这些操作？<br>
访谈者 ：企业主可以添加、删除或更新企业。假设我们事先有一份商业协议，新加入或更新的企业将在第二天生效。</p>
</blockquote>
<blockquote>
<p>候选人 ：用户在使用应用/网站时可能在移动，因此搜索结果可能会稍有不同。我们需要刷新页面以保持结果的最新吗？<br>
面试官：假设用户移动速度很慢，我们不需要不断刷新页面。</p>
</blockquote>
<p>Functional requirements 功能需求</p>
<p>基于这次对话，我们重点关注三个关键功能：</p>
<ul>
<li>
<p>根据用户的位置（纬度和经度配对）和半径返回所有企业。</p>
</li>
<li>
<p>企业主可以添加、删除或更新企业，但这些信息无需实时反映。</p>
</li>
<li>
<p>客户可以查看企业的详细信息。</p>
</li>
</ul>
<p>非功能性需求</p>
<p>从业务需求中，我们可以推断出一份非功能性需求清单。你也应该和面试官核实这些。</p>
<ul>
<li>
<p>低延迟。用户应能快速查看附近的商家。</p>
</li>
<li>
<p>数据隐私。位置信息属于敏感数据。当我们设计基于位置的服务（LBS）时，应始终考虑用户隐私。我们需要遵守数据隐私法律，如《通用数据保护条例》（GDPR）<a href="/design-notes/cases/ch16/#ref-4">[4]</a>和《加州消费者隐私法》（CCPA）<a href="/design-notes/cases/ch16/#ref-5">[5]</a>等。</p>
</li>
<li>
<p>高可用性和可扩展性要求。我们应确保系统能够应对人口密集地区高峰时段的交通激增。</p>
</li>
</ul>
<h3 id="part-3">粗略估计<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<p>让我们来看看一些粗略的计算，以确定我们的解决方案可能需要应对的潜在规模和挑战。假设我们有1亿日活跃用户和2亿家企业。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">计算搜索 QPS</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">一天有 86,400 秒，原文为了心算取 10⁵ 秒。每人每天搜索 5 次，平均 QPS 约为 1 亿 × 5 ÷ 10⁵ = 5,000。</td>
    </tr>
  </tbody>
</table>
</div>

<p>步骤2——提出高层次设计并争取支持。</p>
<p>在本节中，我们将讨论以下内容：</p>
<ul>
<li>
<p>设计</p>
</li>
<li>
<p>High-level design 高层次设计</p>
</li>
<li>
<p>寻找附近商家的算法</p>
</li>
<li>
<p>Data model 数据模型</p>
</li>
</ul>
<h3 id="part-5">设计<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>我们使用 RESTful API 规范来设计简化版的 API。</p>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-613357ce-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">GET /v1/search/nearby</span></span></code></pre></div></div>
</div>
<p>该端点根据特定搜索条件返回商家。在现实应用中，搜索结果通常是分页的。页码<a href="/design-notes/cases/ch16/#ref-6">[6]</a>不是本章的重点，但值得在采访中提及。</p>
<p>请求参数：</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">字段</th>
      <th scope="col" style="text-align: left">说明</th>
      <th scope="col" style="text-align: left">类型</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">latitude</td>
      <td style="text-align: left">当前位置的纬度</td>
      <td style="text-align: left">decimal</td>
    </tr>
    <tr>
      <td style="text-align: left">longitude</td>
      <td style="text-align: left">当前位置的经度</td>
      <td style="text-align: left">decimal</td>
    </tr>
    <tr>
      <td style="text-align: left">radius</td>
      <td style="text-align: left">可选，默认 5,000 米，约 3 英里</td>
      <td style="text-align: left">int</td>
    </tr>
  </tbody>
</table>
</div>

<p>表 1 请求参数</p>
<p>Response Body 响应体</p>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="4">
  <div class="td-code__viewport" id="td-code-613357ce-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">{
</span></span><span class="line"><span class="cl">  &#34;total&#34;: 10,
</span></span><span class="line"><span class="cl">  &#34;businesses&#34;: [{business object}]
</span></span><span class="line"><span class="cl">}</span></span></code></pre></div></div>
</div>
<blockquote>
<p><code>{business object}</code> 是原文表示商家对象的占位符。</p>
</blockquote>
<p>业务对象包含渲染搜索结果页所需的一切，但我们可能仍需要额外的属性，如图片、评论、星级评分等，以呈现业务详情页。因此，当用户点击业务详情页时，通常需要一个新的端点调用以获取业务的详细信息。</p>
<p>商家 API</p>
<p>与业务对象相关的 API 如下表所示。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">API</th>
      <th scope="col" style="text-align: left">作用</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">GET /v1/businesses/{:id}</td>
      <td style="text-align: left">查看商家详情</td>
    </tr>
    <tr>
      <td style="text-align: left">POST /v1/businesses</td>
      <td style="text-align: left">新增商家</td>
    </tr>
    <tr>
      <td style="text-align: left">PUT /v1/businesses/{:id}</td>
      <td style="text-align: left">修改商家</td>
    </tr>
    <tr>
      <td style="text-align: left">DELETE /v1/businesses/{:id}</td>
      <td style="text-align: left">删除商家</td>
    </tr>
  </tbody>
</table>
</div>

<p>表 2 企业用的 API</p>
<p>如果你对用于地点/企业搜索的真实应用 API 感兴趣，两个例子是 Google Places API <a href="/design-notes/cases/ch16/#ref-7">[7]</a> 和 Yelp Reservation API <a href="/design-notes/cases/ch16/#ref-8">[8]</a>。</p>
<p>Data model 数据模型</p>
<p>在本节中，我们讨论读写比例和模式设计。数据库的可扩展性通过深度分析得到全面介绍。</p>
<p>读写比率</p>
<p>读取量之所以高，是因为以下两个功能非常常用：</p>
<ul>
<li>
<p>搜索附近的商家。</p>
</li>
<li>
<p>查看企业的详细信息。</p>
</li>
</ul>
<p>另一方面，写入量较低，因为添加、删除和编辑业务信息的操作并不频繁。</p>
<p>对于大量读取的系统，像 MySQL 这样的关系型数据库可能是一个不错的选择。让我们仔细看看模式设计。</p>
<p>Data schema 数据模式</p>
<p>关键数据库表包括业务表和地理空间（geo）索引表。</p>
<p>Business table 商家表</p>
<p>业务表包含关于某企业的详细信息。它如表 3 所示，主键为 business_id。</p>
<p>表3 业务表</p>
<p>地理索引表</p>
<p>几何索引表用于高效处理空间运算。由于这张表需要对地理哈希有一定了解，我们将在“扩展数据库”部分进行深入讨论。</p>
<p>High-level design 高层次设计</p>
<p>高层设计图如<a href="/design-notes/cases/ch16/#fig-16-2">图 16-2</a> 所示。该系统由两部分组成：基于位置的服务（LBS）和业务相关服务。让我们来看看系统的每个组成部分。</p>
<figure id="fig-16-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-2">
  <img src="/design-notes/cases/ch16/fig-16-2.svg" alt="负载均衡器按路径分发请求，位置服务读副本，商家服务向主库写入" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-2</span> <span class="td-fig-caption">高层设计</span></figcaption>
</figure><p>Load balancer 负载均衡器</p>
<p>负载均衡器会自动将入站流量分配到多个服务之间。通常，公司会提供单一的 DNS 入口点，并根据 URL 路径在内部将 API 调用路由到相应的服务。</p>
<p>基于位置的服务（LBS）</p>
<p>LBS 服务是系统的核心部分，用于查找特定半径和地点内的附近企业。LBS 具有以下特点：</p>
<ul>
<li>
<p>这是一个阅读量较大的服务，没有写入请求。</p>
</li>
<li>
<p>QPS 很高，尤其是在高峰时段、人口密集的地区。</p>
</li>
<li>
<p>这项服务是无状态的，所以可以轻松横向扩展。</p>
</li>
</ul>
<p>Business service 商家服务</p>
<p>商务服务主要处理两类请求：</p>
<ul>
<li>
<p>企业主创建、更新或删除企业。这些请求主要是写入操作，且 QPS 并不高。</p>
</li>
<li>
<p>客户查看企业的详细信息。高峰时段 QPS 很高。</p>
</li>
</ul>
<p>Database cluster 数据库集群</p>
<p>数据库集群可以使用主备配置。在此设置中，主数据库负责处理所有写入操作，读取操作使用多个副本。数据首先保存到主数据库，然后复制到副本中。由于复制延迟，LBS 读取的数据与写入主数据库的数据之间可能会存在一定差异。这种不一致通常不是问题，因为业务信息不需要实时更新。</p>
<p>业务服务和 LBS 的可扩展性</p>
<p>商务服务和 LBS 都是无状态服务，因此很容易自动增加更多服务器以应对高峰流量（例如用餐时间），并在非高峰时段（例如睡眠时间）移除服务器。如果系统运行在云端，我们可以设置不同的区域和可用区，进一步提升可用性<a href="/design-notes/cases/ch16/#ref-9">[9]</a>。我们在深入探讨中会进一步讨论这个问题。</p>
<p>用于获取附近商家的算法</p>
<p>在现实生活中，公司可能会使用现有的地理空间数据库，比如 Redis <a href="/design-notes/cases/ch16/#ref-10">[10]</a> 中的 Geohash，或带有 PostGIS 扩展的 Postgres <a href="/design-notes/cases/ch16/#ref-11">[11]</a>。面试时你并不被期望了解这些地理空间数据库的内部结构。与其简单地随意列出数据库名称，不如通过解释地理空间索引的工作原理来展示你的解决问题能力和技术知识。</p>
<p>下一步是探索寻找附近商家的不同途径。我们将列出几个选项，回顾思考过程，并讨论权衡取舍。</p>
<p>选项一：二维搜索</p>
<p>最直观但最天真地查找附近企业的方法，是画一个预设半径的圆，然后找到圆圈内的所有商家，如<a href="/design-notes/cases/ch16/#fig-16-3">图 16-3</a>所示。</p>
<figure id="fig-16-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-3">
  <img src="/design-notes/cases/ch16/fig-16-3.svg" alt="圆心是用户位置，圆内的点是距离符合条件的商家" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-3</span> <span class="td-fig-caption">二维搜索</span></figcaption>
</figure><p>此过程可以转换为以下伪 SQL 查询：</p>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-2" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="4">
  <div class="td-code__viewport" id="td-code-613357ce-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">SELECT business_id, latitude, longitude,
</span></span><span class="line"><span class="cl">FROM business
</span></span><span class="line"><span class="cl">WHERE (latitude BETWEEN {:my_lat} - radius AND {:my_lat} + radius) AND
</span></span><span class="line"><span class="cl">(longitude BETWEEN {:my_long} - radius AND {:my_long} + radius)</span></span></code></pre></div></div>
</div>
<p>这个查询效率不高，因为我们需要扫描整个表。如果我们基于经纬度栏建立索引会怎样？这会提升效率吗？答案其实差不多。问题在于我们拥有的是二维数据，而每个维度返回的数据集仍然可能非常庞大。例如，如<a href="/design-notes/cases/ch16/#fig-16-4">图 16-4</a>所示，借助经纬度列的索引，我们可以快速检索数据集1和数据集2。但要在半径范围内获取企业，我们需要对这两个数据集进行交叉运算。这效率不高，因为每个数据集都包含大量数据。</p>
<figure id="fig-16-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-4">
  <img src="/design-notes/cases/ch16/fig-16-4.svg" alt="纬度带和经度带各包含大量候选，交集只是其中一小部分" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-4</span> <span class="td-fig-caption">交叉两个数据集</span></figcaption>
</figure><p>前述方法的问题在于，数据库索引只能在一个维度上提升搜索速度。所以，很自然地，后续的问题是，我们能不能把二维数据映射到一维数据上？答案是肯定的。</p>
<p>在深入回答之前，让我们先看看不同类型的索引方法。广义上，地理空间索引方法有两种类型，如<a href="/design-notes/cases/ch16/#fig-16-5">图 16-5</a>所示。重点介绍的算法是我们详细讨论的，因为它们在业内广泛使用。</p>
<ul>
<li>
<p>哈希：偶数网格、地理哈希、笛卡尔层级<a href="/design-notes/cases/ch16/#ref-12">[12]</a>等。</p>
</li>
<li>
<p>树状结构：quadtree、Google S2、RTree <a href="/design-notes/cases/ch16/#ref-13">[13]</a> 等。</p>
</li>
</ul>
<figure id="fig-16-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-5">
  <img src="/design-notes/cases/ch16/fig-16-5.svg" alt="原文列出的两类空间索引方法" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-5</span> <span class="td-fig-caption">不同类型的地理空间索引</span></figcaption>
</figure><p>尽管这些方法的底层实现不同，但其高层思路是相同的，即将地图划分为更小的区域，并构建索引以实现快速搜索 。其中，geohash、quadtree 和 Google S2 在实际应用中最为广泛使用。让我们逐一看看。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">提示</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">一般无需解释每一种索引的内部实现，但需要说明索引为何必要、基本原理和局限。</td>
    </tr>
  </tbody>
</table>
</div>

<p>选项二：均匀分割的网格</p>
<p>一种简单的方法是将世界均匀划分为小网格（见<a href="/design-notes/cases/ch16/#fig-16-6">图 16-6</a>）。这样一来，一个网格可以包含多个企业，而地图上的每个商家都属于同一个网格。</p>
<figure id="fig-16-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-6">
  <img src="/design-notes/cases/ch16/fig-16-6.svg" alt="在经纬坐标系中划分规则网格" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-6</span> <span class="td-fig-caption">全球地图（来源：<a href="#ref-14">[14]</a>）</span></figcaption>
</figure><p>这种方法在一定程度上有效，但有一个主要问题：企业分布不均。纽约市中心可能有很多企业，而沙漠或海洋中的其他电网则毫无存在感。通过将世界划分为均匀的网格，我们产生了非常不均衡的数据分布。理想情况下，我们希望在密集区域使用更细粒度的网格，在稀疏区域使用大型网格。另一个潜在挑战是寻找固定网格的相邻网格。</p>
<p>选项三：地理哈希</p>
<p>Geohash 比均匀分割的网格选项更好。它通过将二维经纬度数据简化为一维字母和数字串来工作。地理哈希算法的工作原理是递归地将世界划分为越来越小的网格，每增加一个比特。让我们从高层次讲解 geohash 是如何工作的。</p>
<p>首先，将行星与本初子午线和赤道一同划分为四个象限。</p>
<figure id="fig-16-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-7">
  <img src="/design-notes/cases/ch16/fig-16-7.svg" alt="先写经度位，再写纬度位，得到四个二进制象限" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-7</span> <span class="td-fig-caption">Geohash</span></figcaption>
</figure><ul>
<li>
<p>纬度范围 [-90， 0] 用 0 表示</p>
</li>
<li>
<p>纬度范围[0， 90]表示为1</p>
</li>
<li>
<p>经度范围 [-180， 0] 用 0 表示</p>
</li>
<li>
<p>经度范围[0， 180]表示为1</p>
</li>
</ul>
<p>其次，将每个网格划分为四个较小的网格。每个网格可以通过交替使用经度位和纬度位来表示。</p>
<figure id="fig-16-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-8">
  <img src="/design-notes/cases/ch16/fig-16-8.svg" alt="西北象限继续细分，原有前缀保持不变" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-8</span> <span class="td-fig-caption">网格细分</span></figcaption>
</figure><p>重复此细分，直到网格大小达到所需的精度。Geohash 通常使用 base32 表示法<a href="/design-notes/cases/ch16/#ref-15">[15]</a>。让我们来看两个例子。</p>
<ul>
<li>
<p>谷歌总部的Geohash（长度=6）：</p>
<p><code>1001 10110 01001 10000 11011 11010 (base32 in binary) → 9q9hvu (base32)</code></p>
</li>
<li>
<p>Facebook 总部的Geohash（长度=6）：</p>
<p><code>1001 10110 01001 10001 10000 10111 (base32 in binary) → 9q9jhr (base32)</code></p>
</li>
</ul>
<p>Geohash 有 12 个精度（也称为等级），如表 4 所示。精度系数决定网格的大小。我们只关注长度介于 4 到 6 之间的地理哈希。这是因为当它长于 6 时，网格大小过小;而如果它小于 4，则网格大小过大（见表 4）。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">长度</th>
      <th scope="col" style="text-align: left">宽 × 高</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">1</td>
      <td style="text-align: left">5,009.4 km × 4,992.6 km</td>
    </tr>
    <tr>
      <td style="text-align: left">2</td>
      <td style="text-align: left">1,252.3 km × 624.1 km</td>
    </tr>
    <tr>
      <td style="text-align: left">3</td>
      <td style="text-align: left">156.5 km × 156 km</td>
    </tr>
    <tr>
      <td style="text-align: left">4</td>
      <td style="text-align: left">39.1 km × 19.5 km</td>
    </tr>
    <tr>
      <td style="text-align: left">5</td>
      <td style="text-align: left">4.9 km × 4.9 km</td>
    </tr>
    <tr>
      <td style="text-align: left">6</td>
      <td style="text-align: left">1.2 km × 609.4 m</td>
    </tr>
    <tr>
      <td style="text-align: left">7</td>
      <td style="text-align: left">152.9 m × 152.4 m</td>
    </tr>
    <tr>
      <td style="text-align: left">8</td>
      <td style="text-align: left">38.2 m × 19 m</td>
    </tr>
    <tr>
      <td style="text-align: left">9</td>
      <td style="text-align: left">4.8 m × 4.8 m</td>
    </tr>
    <tr>
      <td style="text-align: left">10</td>
      <td style="text-align: left">1.2 m × 59.5 cm</td>
    </tr>
    <tr>
      <td style="text-align: left">11</td>
      <td style="text-align: left">14.9 cm × 14.9 cm</td>
    </tr>
    <tr>
      <td style="text-align: left">12</td>
      <td style="text-align: left">3.7 cm × 1.9 cm</td>
    </tr>
  </tbody>
</table>
</div>

<p>表4 地理哈希长度到网格大小的映射（来源：<a href="/design-notes/cases/ch16/#ref-16">[16]</a>）</p>
<p>我们如何选择合适的精度？我们想找到覆盖用户定义半径所绘整个圆的最小地理哈希长度。下表显示了Geohash半径与长度之间的相应关系。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">半径</th>
      <th scope="col" style="text-align: left">长度</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">0.5 km</td>
      <td style="text-align: left">6</td>
    </tr>
    <tr>
      <td style="text-align: left">1 km</td>
      <td style="text-align: left">5</td>
    </tr>
    <tr>
      <td style="text-align: left">2 km</td>
      <td style="text-align: left">5</td>
    </tr>
    <tr>
      <td style="text-align: left">5 km</td>
      <td style="text-align: left">4</td>
    </tr>
    <tr>
      <td style="text-align: left">20 km</td>
      <td style="text-align: left">4</td>
    </tr>
  </tbody>
</table>
</div>

<p>表5 半径到地理哈希映射</p>
<p>这种方法大多数时候效果很好，但在地理杂湊边界的处理上存在一些边缘情况，我们需要和面试官讨论。</p>
<p>Boundary issues 边界问题</p>
<p>地质哈希保证了共享前缀在两个乔哈希之间的时间越长，它们就越接近。如<a href="/design-notes/cases/ch16/#fig-16-9">图 16-9</a> 所示，所有网格都有共享前缀：9q8zn。</p>
<figure id="fig-16-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-9">
  <img src="/design-notes/cases/ch16/fig-16-9.svg" alt="九个网格共享 9q8zn 前缀" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-9</span> <span class="td-fig-caption">共享前缀</span></figcaption>
</figure><h3 id="part-11">边界问题1<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>然而，反过来则不成立：两个地点可能非常接近，却完全没有共享前缀。这是因为赤道或本初子午线两侧的两个近距离地点属于地球的不同“半个半面”。例如，在法国，拉罗什-沙莱（地质杂混：u000）距离波美侯（地哈希：ezzz）仅 30 公里，但它们的地哈希完全没有共同前缀<a href="/design-notes/cases/ch16/#ref-17">[17]</a>。</p>
<figure id="fig-16-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-10">
  <img src="/design-notes/cases/ch16/fig-16-10.svg" alt="相距约 30 公里的两地，编码没有公共前缀" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-10</span> <span class="td-fig-caption">无共享前缀</span></figcaption>
</figure><p>由于这一边界问题，下面简单的前缀 SQL 查询无法获取所有附近的企业。</p>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-3" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-613357ce-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">SELECT * FROM geohash_index WHERE geohash LIKE `9q8zn%`</span></span></code></pre></div></div>
</div>
<p>边界问题2</p>
<p>另一个边界问题是，两个位置可以有一个长共享前缀，但它们属于不同的地理哈希，如<a href="/design-notes/cases/ch16/#fig-16-11">图 16-11</a>所示。</p>
<figure id="fig-16-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-11">
  <img src="/design-notes/cases/ch16/fig-16-11.svg" alt="两个点紧靠同一条边界，却属于上下两个网格" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-11</span> <span class="td-fig-caption">边界问题</span></figcaption>
</figure><p>一种常见的解决方案是，不仅要吸引现有电网内的所有企业，还要从其邻近电网中招收。邻居的地杂混可以在常数时间内计算，相关详细信息请见此处<a href="/design-notes/cases/ch16/#ref-17">[17]</a>。</p>
<p>商家数量不足</p>
<p>现在让我们来回答额外问题。如果现有电网和所有邻居加起来回流的企业数量不足，我们该怎么办？</p>
<p>选项一：只退回半径范围内的企业。这个选项很容易实现，但缺点显而易见。它返回的结果不足以满足用户的需求。</p>
<p>选项二：增加搜索半径。我们可以去掉地理哈希的最后一位数字，然后用新的乔哈希来查找附近的商家。如果企业数量不足，我们会通过减少一个数字来扩大适用范围。通过这种方式，网格大小逐渐扩展，直到结果数大于预期结果数。<a href="/design-notes/cases/ch16/#fig-16-12">图 16-12</a>展示了扩展搜索过程的概念图。</p>
<figure id="fig-16-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-12">
  <img src="/design-notes/cases/ch16/fig-16-12.svg" alt="缩短前缀后，候选网格覆盖的范围逐步扩大" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-12</span> <span class="td-fig-caption">扩展搜索过程</span></figcaption>
</figure><p>选项4：四叉树</p>
<p>另一个流行的解决方案是四叉树。四叉树<a href="/design-notes/cases/ch16/#ref-18">[18]</a>是一种数据结构，通常用于通过递归地将二维空间划分为四个象限（网格），直到网格内容满足某些条件。例如，标准可以是不断细分，直到网格中的企业数量不超过 100 家为止。这个数字是任意的，因为实际数字可以根据业务需求来确定。使用四叉树，我们构建内存中的树结构来回答查询。请注意，quadtree 是一种内存数据结构，它不是数据库解决方案 。它运行在每台 LBS 服务器上，数据结构是在服务器启动时构建的。</p>
<p>下图直观地展示了将世界细分为四叉树的概念过程。假设世界上有2亿（百万）家企业。</p>
<figure id="fig-16-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-13">
  <img src="/design-notes/cases/ch16/fig-16-13.svg" alt="两亿家商户所在的空间先分成四份，密集区域继续细分" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-13</span> <span class="td-fig-caption">四叉树</span></figcaption>
</figure><p><a href="/design-notes/cases/ch16/#fig-16-14">图 16-14</a>更详细地解释了四叉树构建过程。根节点代表整个世界地图。根节点会递归地被细分为4个象限，直到没有节点剩下超过100家企业。</p>
<figure id="fig-16-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-14">
  <img src="/design-notes/cases/ch16/fig-16-14.svg" alt="沿一条分支展开，方框代表叶节点，圆形代表内部节点" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-14</span> <span class="td-fig-caption">构建四叉树</span></figcaption>
</figure><p>构建四叉树的伪代码如下所示：</p>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-4" data-td-code data-td-code-auto-id
     data-td-language="java" data-td-line-count="8">
  <div class="td-code__viewport" id="td-code-613357ce-fence-4-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-java" data-lang="java"><span class="line"><span class="cl"><span class="kd">public</span><span class="w"> </span><span class="kt">void</span><span class="w"> </span><span class="nf">buildQuadtree</span><span class="p">(</span><span class="n">TreeNode</span><span class="w"> </span><span class="n">node</span><span class="p">)</span><span class="w"> </span><span class="p">{</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">    </span><span class="k">if</span><span class="w"> </span><span class="p">(</span><span class="n">countNumberOfBusinessesInCurrentGrid</span><span class="p">(</span><span class="n">node</span><span class="p">)</span><span class="w"> </span><span class="o">&gt;</span><span class="w"> </span><span class="n">100</span><span class="p">)</span><span class="w"> </span><span class="p">{</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">        </span><span class="n">node</span><span class="p">.</span><span class="na">subdivide</span><span class="p">();</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">        </span><span class="k">for</span><span class="w"> </span><span class="p">(</span><span class="n">TreeNode</span><span class="w"> </span><span class="n">child</span><span class="w"> </span><span class="p">:</span><span class="w"> </span><span class="n">node</span><span class="p">.</span><span class="na">getChildren</span><span class="p">())</span><span class="w"> </span><span class="p">{</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">            </span><span class="n">buildQuadtree</span><span class="p">(</span><span class="n">child</span><span class="p">);</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">        </span><span class="p">}</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">    </span><span class="p">}</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<p>要回答这个问题，我们需要知道存储了什么类型的数据。</p>
<p>叶节点上的数据</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">内容</th>
      <th scope="col" style="text-align: left">大小</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">左上角与右下角坐标</td>
      <td style="text-align: left">4 × 8 = 32 字节</td>
    </tr>
    <tr>
      <td style="text-align: left">商家 ID 列表</td>
      <td style="text-align: left">最多 100 × 8 = 800 字节</td>
    </tr>
    <tr>
      <td style="text-align: left">合计</td>
      <td style="text-align: left">832 字节</td>
    </tr>
  </tbody>
</table>
</div>

<p>表 6 叶节点</p>
<p>内部节点上的数据</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">内容</th>
      <th scope="col" style="text-align: left">大小</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">两个角的坐标</td>
      <td style="text-align: left">4 × 8 = 32 字节</td>
    </tr>
    <tr>
      <td style="text-align: left">四个子节点的指针</td>
      <td style="text-align: left">4 × 8 = 32 字节</td>
    </tr>
    <tr>
      <td style="text-align: left">合计</td>
      <td style="text-align: left">64 字节</td>
    </tr>
  </tbody>
</table>
</div>

<p>表7 内部节点</p>
<p>尽管树构建过程依赖于网格内企业的数量，但这个数字无需存储在四叉树节点中，因为它可以从数据库中的记录推断出来。</p>
<p>既然我们知道了每个节点的数据结构，接下来我们来看一下内存使用情况。</p>
<ul>
<li>
<p>每个网格最多可存储100家企业</p>
</li>
<li>
<p>叶节点数 = ~2 亿 / 100 = ~200 万</p>
</li>
<li>
<p>内部节点数量 = 200 万 * 1/3 = ~0.67 万。如果你不知道为什么内部节点数量占叶节点的三分之一，请阅读参考资料<a href="/design-notes/cases/ch16/#ref-19">[19]</a>。</p>
</li>
<li>
<p>总内存需求 = 200 万 * 832 字节 + 0.67 万 * 64 字节 = ~1.71 GB。即使我们为构建树增加了一些开销，构建树所需的内存需求其实很小。</p>
</li>
</ul>
<p>在真正的面试中，我们不需要如此详细的计算。这里的关键结论是，四叉树索引不会占用太多内存，而且可以轻松塞进一台服务器里。这是不是意味着我们应该只用一台服务器来存储四叉树索引？答案是否定的。根据读取卷的不同，单个四叉树服务器可能没有足够的 CPU 或网络带宽来满足所有读取请求。如果是这样，就需要将读取负载分散到多个四叉树服务器之间。</p>
<p>建造整个四叉树需要多长时间？</p>
<p>每个叶节点大约包含 100 个业务 ID。构建树的时间复杂度为 （N/100） lg（N/100）， 其中 N 为企业总数。搭建包含 2 亿家企业的整个四叉树可能需要几分钟时间。</p>
<p>如何通过四叉树获得附近的商家？</p>
<ul>
<li>
<p>在内存中构建四叉树。</p>
</li>
<li>
<p>构建好四叉树后，从根开始搜索并遍历树，直到找到搜索原点所在的叶节点。如果该叶节点有 100 个企业，则返回该节点。否则，就从邻近的企业中加入，直到有足够的商家回归为止。</p>
</li>
</ul>
<p>四叉树的操作考量</p>
<p>如上所述，在服务器启动时，构建一个包含2亿家企业的四叉树可能需要几分钟时间。考虑如此长的服务器启动时间对运营的影响非常重要。在构建四叉树时，服务器无法为流量提供服务。因此，我们应该逐步向少数服务器子集推出新版本。这样可以避免服务器集群的大部分区域下线，从而避免服务电压下降。蓝/绿部署<a href="/design-notes/cases/ch16/#ref-20">[20]</a>也可以使用，但一整组新服务器同时从数据库服务获取2亿家企业，会给系统带来很大压力。这可以做到，但可能会让设计变得复杂，你应该在面试时提到这一点。</p>
<p>另一个运营方面的考虑是，随着企业的添加和移除，如何更新四叉树。最简单的方法是在整个集群中逐步重建四叉树，一次只重建一小部分服务器。但这意味着有些服务器会在短时间内返回过时数据。不过，基于这些要求，这通常是一个可以接受的折中方案。通过建立一项商业协议，规定新添加或更新的企业仅在第二天生效，还可进一步缓解这一问题。这意味着我们可以通过夜间作业更新缓存。这种方法的一个潜在问题是大量密钥会同时失效，导致缓存服务器负载沉重。</p>
<p>随着商家的添加和移除，你也可以随时更新四叉树。这无疑使设计复杂，尤其是当四叉树数据结构可以被多个线程访问时。这将需要某种锁定机制，这可能会极大地使四叉树的实现变得复杂。</p>
<p>现实世界的四叉树示例</p>
<p>Yext 提供了一张图像（见<a href="/design-notes/cases/ch16/#fig-16-15">图 16-15</a>），显示丹佛附近一条人工四叉树。我们希望在密集区域使用更小、更细粒度的网格，而在稀疏区域则用更大的网格。</p>
<figure id="fig-16-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-15">
  <img src="/design-notes/cases/ch16/fig-16-15.svg" alt="丹佛案例的示意重绘，密集区域对应更小的网格" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-15</span> <span class="td-fig-caption">四叉树的真实示例</span></figcaption>
</figure><h3 id="part-14">选项 5：Google S2<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>Google S2 几何库 <a href="/design-notes/cases/ch16/#ref-22">[22]</a> 是该领域的另一大玩家。与四叉树类似，它是一种内存内解决方案。它基于希尔伯特曲线（一种填充空间曲线）将球面映射到一维指标<a href="/design-notes/cases/ch16/#ref-23">[23]</a>。希尔伯特曲线有一个非常重要的性质：在希尔伯特曲线上彼此接近的两个点在一维空间中也非常接近（见<a href="/design-notes/cases/ch16/#fig-16-16">图 16-16</a>）。在一维空间上的搜索比在二维空间上高效得多。感兴趣的读者可以使用一个关于希尔伯特曲线的在线工具<a href="/design-notes/cases/ch16/#ref-24">[24]</a>。</p>
<figure id="fig-16-16" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-16">
  <img src="/design-notes/cases/ch16/fig-16-16.svg" alt="希尔伯特曲线将网格按连续路径连接起来" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-16</span> <span class="td-fig-caption">希尔伯特曲线（来源：<a href="#ref-24">[24]</a>）</span></figcaption>
</figure><p>S2 是一个复杂的库，面试时你不被要求解释它的内部结构。但由于它在谷歌、Tinder 等公司广泛使用，我们将简要介绍其优势。</p>
<ul>
<li>S2 非常适合地理围栏，因为它可以覆盖不同高度的任意区域（见<a href="/design-notes/cases/ch16/#fig-16-17">图 16-17</a>）。根据维基百科，“地理围栏是现实世界中地理区域的虚拟边界。地理围栏可以是动态生成的——比如围绕某个点位置形成半径，或者地理围栏可以是一组预先定义的边界（例如学区或社区边界）<a href="/design-notes/cases/ch16/#ref-25">[25]</a>。</li>
</ul>
<figure id="fig-16-17" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-17">
  <img src="/design-notes/cases/ch16/fig-16-17.svg" alt="用多边形表示关注区域的地理围栏" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-17</span> <span class="td-fig-caption">地理围栏</span></figcaption>
</figure><p>地理围栏技术允许我们定义围绕感兴趣区域的边界，并向不在区域内的用户发送通知。这比单纯回访附近企业能提供更丰富的功能。</p>
<ul>
<li>S2 的另一个优势是其区域覆盖算法<a href="/design-notes/cases/ch16/#ref-26">[26]</a>。与Geohash中固定的级别（精度）不同，我们可以在 S2 中指定最小级别、最大级别和最大单元格。S2 返回的结果更为细粒度，因为单元大小具有弹性。如果你想了解更多，可以看看 S2 工具 <a href="/design-notes/cases/ch16/#ref-26">[26]</a>。</li>
</ul>
<p>Recommendation 推荐</p>
<p>为了高效查找附近的企业，我们讨论了几种选项：geohash、quadtree 和 S2。正如你从表 8 中看到的，不同公司或技术采用不同的选项。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">索引</th>
      <th scope="col" style="text-align: left">使用示例</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">Geohash</td>
      <td style="text-align: left">Bing Maps <a href="/design-notes/cases/ch16/#ref-27">[27]</a>、Redis <a href="/design-notes/cases/ch16/#ref-10">[10]</a>、MongoDB <a href="/design-notes/cases/ch16/#ref-28">[28]</a>、Lyft <a href="/design-notes/cases/ch16/#ref-29">[29]</a></td>
    </tr>
    <tr>
      <td style="text-align: left">四叉树</td>
      <td style="text-align: left">Yext <a href="/design-notes/cases/ch16/#ref-21">[21]</a></td>
    </tr>
    <tr>
      <td style="text-align: left">Geohash 与四叉树</td>
      <td style="text-align: left">Elasticsearch <a href="/design-notes/cases/ch16/#ref-30">[30]</a></td>
    </tr>
    <tr>
      <td style="text-align: left">S2</td>
      <td style="text-align: left">Google Maps、Tinder <a href="/design-notes/cases/ch16/#ref-31">[31]</a></td>
    </tr>
  </tbody>
</table>
</div>

<p>表8 不同类型的地理指数</p>
<p>在面试时，我们建议选择地嗝或四叉树 ，因为 S2 在面试中更难清晰解释。</p>
<p>与四叉树</p>
<p>在结束本节之前，让我们快速对比一下 geohash 和四叉树。</p>
<ul>
<li>
<p>易于使用和实施。没必要建树。</p>
</li>
<li>
<p>支持在指定半径内的企业退货。</p>
</li>
<li>
<p>当地工哈希的精度（水平）固定时，网格大小也固定。它无法根据人口密度动态调整网格大小。需要更复杂的逻辑来支持这一点。</p>
</li>
<li>
<p>更新索引很简单。例如，要将某家企业从索引中移除，我们只需将其从具有相同地理哈希和 business_id 的对应行中移除即可。具体例子见<a href="/design-notes/cases/ch16/#fig-16-18">图 16-18</a>。</p>
</li>
</ul>
<figure id="fig-16-18" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-18">
  <img src="/design-notes/cases/ch16/fig-16-18.svg" alt="从网格 9q8zn 中删除编号为 8 的商家" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-18</span> <span class="td-fig-caption">移除企业</span></figcaption>
</figure><p>Quadtree 四叉树</p>
<ul>
<li>
<p>实现稍微难一点，因为它需要构建树。</p>
</li>
<li>
<p>支持查找最近的商家。有时候我们只想把最近的 k 家店退回去，根本不在乎商家是否在指定半径内。比如，当你旅行时车子油量不足，你只需要找到最近的 k 加油站。这些加油站可能不在你附近，但应用需要返回最近的 k 个结果。对于这种类型的查询，四叉树很适合，因为它的细分过程基于数字 k，并且可以自动调整查询范围，直到返回 k 个结果。</p>
</li>
<li>
<p>它可以根据人口密度动态调整网格大小（见<a href="/design-notes/cases/ch16/#fig-16-15">图 16-15</a>中的丹佛示例）。</p>
</li>
<li>
<p>更新索引比地理哈希更复杂。四叉树是一种树状结构。如果业务被移除，我们需要从根节点遍历到叶节点，以移除业务。例如，如果我们想移除 ID = 2 的业务节点，就必须从根节点一直移动到叶节点，如<a href="/design-notes/cases/ch16/#fig-16-19">图 16-19</a> 所示。更新索引需要 O（logn）， 但如果数据结构被多线程程序访问，实现过程较为复杂，因为需要锁定。此外，重新平衡树可能很复杂。如果叶节点没有新添加的空间，则需要重新平衡。一个可能的解决办法是过度分配这些范围。</p>
</li>
</ul>
<figure id="fig-16-19" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-19">
  <img src="/design-notes/cases/ch16/fig-16-19.svg" alt="四叉树更新沿目标分支定位到保存商家 ID 的叶节点" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-19</span> <span class="td-fig-caption">更新四叉树</span></figcaption>
</figure><h2 id="part-16">第三步　深入设计<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h2>
<p>到现在你应该已经对整个系统的整体样貌有了清晰的认识。现在让我们深入探讨几个方面。</p>
<ul>
<li>
<p>扩展数据库</p>
</li>
<li>
<p>Caching 缓存</p>
</li>
<li>
<p>区域和可用区域</p>
</li>
<li>
<p>按时间或业务类型筛选结果</p>
</li>
<li>
<p>最终架构示意图</p>
</li>
</ul>
<h3 id="part-17">扩展数据库<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<p>我们将讨论如何缩放两个最重要的表：业务表和地理空间索引表。</p>
<p>Business table 商家表</p>
<p>业务表的数据可能无法全部集中到同一台服务器中，因此它是分片的良好候选。最简单的方法是按业务 ID 分块所有内容。这种分片方案确保负载在所有分片之间均匀分布，并且在操作上易于维护。</p>
<p>地理空间指数表</p>
<p>地质哈希和四叉树都被广泛使用。由于 geohash 的简单性，我们以它作为例子。表格结构有两种方式。</p>
<p>选项 1：对于每个地理哈希密钥，在单行中包含一个包含业务 ID 的 JSON 数组。这意味着地理哈希中的所有企业 ID 都存储在同一行中。</p>
<p>表 9 list_of_business_ids 是一个 JSON 数组</p>
<p>选项二：如果同一个地理哈希中有多个企业，则会有多个行，每个企业一行。这意味着地理哈希中不同的业务 ID 存储在不同的行中。</p>
<p>表 10 business_id 是一个单一 ID</p>
<p>以下是选项 2 的一些示例行。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">geohash</th>
      <th scope="col" style="text-align: left">business_id</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">32feac</td>
      <td style="text-align: left">343</td>
    </tr>
    <tr>
      <td style="text-align: left">32feac</td>
      <td style="text-align: left">347</td>
    </tr>
    <tr>
      <td style="text-align: left">f3lcad</td>
      <td style="text-align: left">112</td>
    </tr>
    <tr>
      <td style="text-align: left">f3lcad</td>
      <td style="text-align: left">113</td>
    </tr>
  </tbody>
</table>
</div>

<p>表 11 地理空间索引表的示例行</p>
<p>建议 ：我们推荐选项 2，原因如下：</p>
<p>对于选项一，要更新企业，我们需要获取 business_ids 数组并扫描整个数组，找到要更新的企业。在插入新业务时，我们必须扫描整个阵列，以确保没有重复。我们还需要锁定该行，以防止同时更新。需要处理的边缘情况很多。</p>
<p>对于选项二，如果我们有两个列的复合密钥为（geohash， business_id），那么添加和删除业务非常简单。根本不需要锁任何东西。</p>
<p>缩放地理空间索引</p>
<p>关于缩放地理空间索引的一个常见错误，就是在不考虑表实际数据大小的情况下，匆忙跳转到分片方案。在我们的案例中，地理空间索引表的完整数据集并不大（四叉树索引仅占用 1.71G 内存，地理哈希索引的存储需求也类似）。整个地理空间索引完全可以轻松地纳入现代数据库服务器的工作集。然而，根据读取卷的不同，单个数据库服务器可能没有足够的 CPU 或网络带宽来处理所有读取请求。如果是这样，就需要将读取负载分散到多个数据库服务器之间。</p>
<p>关于分担关系型数据库服务器负载，有两种通用方法。我们可以添加读取副本，或者对数据库进行分片。</p>
<p>许多工程师喜欢在面试时谈论分片。不过，它可能不太适合用在地理哈希表上，因为分片比较复杂。例如，分片逻辑必须添加到应用层。有时，分片是唯一的选择。不过在这种情况下，所有内容都可以放在数据库服务器的工作集内，因此没有强烈的技术理由需要在多个服务器之间分片数据。</p>
<p>在这种情况下，更好的做法是设置一系列读取副本来帮助处理读取负载。这种方法更易于开发和维护。因此，建议通过副本缩放地理空间索引表。</p>
<p>Caching 缓存</p>
<p>在引入缓存层之前，我们必须问自己，我们真的需要缓存层吗？</p>
<p>缓存是否是一个稳固的胜利并不立刻显而易见：</p>
<ul>
<li>
<p>工作量较大，数据量相对较小。这些数据完全可以装进任何现代数据库服务器的工作集。因此，查询不受 I/O 限制，运行速度几乎与内存缓存相当。</p>
</li>
<li>
<p>如果读取性能是瓶颈，我们可以添加数据库读取副本以提升读取吞吐量。</p>
</li>
</ul>
<p>与面试官讨论缓存时要注意，因为这需要仔细的基准比较和成本分析。如果你发现缓存确实符合业务需求，那么就可以继续讨论缓存策略。</p>
<p>Cache key 缓存密钥</p>
<p>最直观的缓存密钥选择是用户的位置坐标（纬度和经度）。不过，这个选择存在一些问题：</p>
<ul>
<li>
<p>手机返回的位置坐标并不准确，因为它们只是最佳估计<a href="/design-notes/cases/ch16/#ref-32">[32]</a>。即使你不移动，每次用手机获取坐标时，结果也可能略有不同。</p>
</li>
<li>
<p>用户可以从一个地点移动到另一个位置，导致位置坐标略有变化。对大多数应用来说，这种变化并不具有意义。</p>
</li>
</ul>
<p>因此，位置坐标并不是一个好的缓存密钥。理想情况下，位置的微小变化仍应映射到同一个缓存键。前面提到的Geohash/四叉树解决方案很好地解决了这个问题，因为网格内的所有企业都映射到同一个地理哈希。</p>
<p>要缓存的数据类型</p>
<p>如表12所示，可以通过缓存来提升系统整体性能，有两种类型的数据：</p>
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
      <td style="text-align: left">geohash</td>
      <td style="text-align: left">该网格内的商家 ID 列表</td>
    </tr>
    <tr>
      <td style="text-align: left">business_id</td>
      <td style="text-align: left">展示商家所需的完整对象</td>
    </tr>
  </tbody>
</table>
</div>

<p>表 12 缓存中的键值对</p>
<p>网格中的企业 ID 列表</p>
<p>由于业务数据相对稳定，我们会预先计算给定地理哈希的业务 ID 列表，并将其存储在像 Redis 这样的键值存储中。让我们来看一个具体例子，如何让附近企业启用缓存功能。</p>
<ul>
<li>获取给定地理哈希的企业 ID 列表。</li>
</ul>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-5" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-613357ce-fence-5-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">SELECT business_id FROM geohash_index WHERE geohash LIKE `{:geohash}%`</span></span></code></pre></div></div>
</div>
<ul>
<li>如果缓存未命中，将结果存储在 Redis 缓存中。</li>
</ul>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-6" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="9">
  <div class="td-code__viewport" id="td-code-613357ce-fence-6-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">public List&lt;String&gt; getNearbyBusinessIds(String geohash) {
</span></span><span class="line"><span class="cl">    String cacheKey = hash(geohash);
</span></span><span class="line"><span class="cl">    List&lt;string&gt; listOfBusinessIds = Redis.get(cacheKey);
</span></span><span class="line"><span class="cl">    if (listOfBusinessIDs  == null) {
</span></span><span class="line"><span class="cl">        listOfBusinessIds = Run the select SQL query above;
</span></span><span class="line"><span class="cl">        Cache.set(cacheKey, listOfBusinessIds, &#34;1d&#34;);
</span></span><span class="line"><span class="cl">    }
</span></span><span class="line"><span class="cl">    return listOfBusinessIds;
</span></span><span class="line"><span class="cl">}</span></span></code></pre></div></div>
</div>
<p>当新增、编辑或删除新业务时，数据库会被更新，缓存会失效。由于这些操作的体积相对较小，且地杂希方法不需要锁定机制，更新操作易于处理。</p>
<p>根据需求，用户可根据客户选择以下 4 个半径：500 米、1 公里、2 公里和 5 公里。这些半径分别映射到地理哈希长度为 4、5、5 和 6。为了快速查询附近商家的不同半径数据，我们在 Redis 中缓存了三种精度（geohash_4、geohash_5 和 geohash_6）的数据。</p>
<p>如前所述，我们有2亿家企业，每个企业在某一精度下都属于1个网格。因此所需的总内存为：</p>
<ul>
<li>
<p>Redis 值的存储空间：8 字节 * 2 亿 * 3 精度 = ~5 GB</p>
</li>
<li>
<p>Redis 密钥存储：可忽略不计</p>
</li>
<li>
<p>所需总内存：~5 GB</p>
</li>
</ul>
<p>从内存使用角度来看，我们只需一台现代 Redis 服务器就可以应付，但为了确保高可用性并降低跨洲延迟，我们在全球范围内部署了 Redis 集群。根据估计的数据大小，我们可以在全球范围内部署相同的缓存数据副本。我们在最终架构图中称这个 Redis 缓存为“Geohash”（见<a href="/design-notes/cases/ch16/#fig-16-21">图 16-21</a>）。</p>
<p>用于在客户端渲染页面所需的业务数据</p>
<p>这类数据的缓存非常简单。键是 business_id，值是包含企业名称、地址、图片 URL 等的业务对象。在最终架构图中，我们称这个 Redis 缓存为“业务信息”（见<a href="/design-notes/cases/ch16/#fig-16-21">图 16-21</a>）。</p>
<p>区域和可用区域</p>
<p>我们向多个区域和可用区部署基于位置的服务，如<a href="/design-notes/cases/ch16/#fig-16-20">图 16-20</a> 所示，整体架构见<a href="/design-notes/cases/ch16/#fig-16-21">图 16-21</a>。这有几个优点：</p>
<ul>
<li>
<p>让用户在物理上更“贴近”系统。来自美国西部的用户连接到该地区的数据中心，欧洲用户则连接到欧洲的数据中心。</p>
</li>
<li>
<p>这让我们有灵活性，能够将流量均匀分布在各人口中。日本和韩国等地区人口密度较高。将它们分别部署在不同区域，甚至在多个可用区域部署基于位置的服务以分散负载可能更为明智。</p>
</li>
<li>
<p>隐私法。部分国家可能要求用户数据在本地使用和存储。在这种情况下，我们可以在该国家设置一个区域，并使用 DNS 路由将来自该国家的所有请求限制在该区域内。</p>
</li>
</ul>
<figure id="fig-16-20" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-20">
  <img src="/design-notes/cases/ch16/fig-16-20.svg" alt="近端访问与跨洲访问的延迟示例" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-20</span> <span class="td-fig-caption">将 LBS 部署得更靠近用户</span></figcaption>
</figure><p>后续问题：按时间或业务类型筛选结果</p>
<blockquote>
<p>面试官可能会问一个后续问题：如何退货现在营业的企业，或者只退回餐厅？</p>
</blockquote>
<blockquote>
<p>候选人 ：当世界被用Geohash或四叉树划分为小网格时，搜索结果中返回的企业数量相对较少。因此，先返回业务 ID、对业务对象进行水合，并根据开业时间或业务类型进行筛选是可以接受的。该解决方案假设开业时间和业务类型存储在业务表中。</p>
</blockquote>
<p>最终设计示意图</p>
<p>将所有内容整合起来，我们得出以下设计图。</p>
<figure id="fig-16-21" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-21">
  <img src="/design-notes/cases/ch16/fig-16-21.svg" alt="附近查询读两类 Redis 缓存，商家服务维护详情和数据库" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-21</span> <span class="td-fig-caption">设计示意图</span></figcaption>
</figure><p>获取附近的企业</p>
<ul>
<li>
<p>你会尽量在 Yelp 上找 500 米范围内的餐厅。客户端将用户位置（纬度 = 37.776720，经度 = -122.416730）和半径（500 米）发送给负载均衡器。</p>
</li>
<li>
<p>负载均衡器将请求转发给 LBS。</p>
</li>
<li>
<p>根据用户位置和半径信息，LBS 会找到与搜索匹配的地理哈希长度。根据表 5，500 米对应的 Geohash 长度为 6。</p>
</li>
<li>
<p>LBS 会计算邻近的地理哈希值并将其添加到列表中。结果如下：list_of_geohashes = [my_geohash， neighbor1_geohash， neighbor2_geohash， &hellip;， neighbor8_geohash]。</p>
</li>
<li>
<p>对于 list_of_geohashes 中的每个地理杂湊，LBS 都会调用“Geohash”Redis 服务器以获取相应的业务 ID。可以并行调用每个地理哈希的业务 ID，以降低延迟。</p>
</li>
<li>
<p>根据返回的企业 ID 列表，LBS 从“业务信息”Redis 服务器获取完全水合的业务信息，然后计算用户与企业之间的距离，对其进行排名，并将结果返回给客户端。</p>
</li>
</ul>
<p>查看、更新、添加或删除企业</p>
<p>所有与业务相关的 API 都与 LBS 分离。要查看企业的详细信息，业务服务首先检查数据是否存储在“业务信息”Redis 缓存中。如果是，缓存数据将返回给客户端。如果没有，数据会从数据库集群中取出，然后存储在 Redis 缓存中，以便后续请求直接从缓存获取结果。</p>
<p>由于我们有一份预先的业务协议，规定新添加或更新的业务将在第二天生效，缓存的业务数据会通过每晚的作业更新。</p>
<p>第四步　收尾</p>
<p>在本章中，我们介绍了近距服务的设计。该系统是一个典型的 LBS，利用地理空间索引技术。我们讨论了几种索引选项：</p>
<ul>
<li>
<p>Two-dimensional search 二维搜索</p>
</li>
<li>
<p>均分网格</p>
</li>
<li>
<p>Quadtree 四叉树</p>
</li>
</ul>
<p>和 S2 被不同科技公司广泛使用。我们选择地理哈希作为例子，来展示地理空间索引的工作原理。</p>
<p>在深入分析中，我们讨论了缓存为何有效降低延迟、应缓存的内容以及如何利用缓存快速检索附近的企业。我们还讨论了如何通过复制和分片来扩展数据库。</p>
<p>随后，我们考虑在不同区域和可用区部署 LBS，以提升可用性，让用户在物理上更接近服务器，并更好地遵守当地隐私法规。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-21">章节概要<a class="td-heading-self-link" href="#part-21" aria-label="链接到此标题"></a>
</h2>
<figure id="fig-16-22" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-22">
  <img src="/design-notes/cases/ch16/fig-16-22.svg" alt="从需求、索引选型到分布式部署的章节概要" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-22</span> <span class="td-fig-caption">章节概要（原文未编号）</span></figcaption>
</figure><h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<p><span id="ref-1">[1]</span> <a href="https://www.yelp.com/">Yelp</a></p>
<p>制作的地图图块：</p>
<p>中的分页：</p>
<p>预约 API：</p>
<p>地区和区域：</p>
<p>笛卡尔层级：http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html</p>
<p><span id="ref-14">[14]</span> <a href="https://bit.ly/3DsjAwg">地理坐标参考系统中的全球地图</a></p>
<p>Geohash网格聚合：https://bit.ly/3kKl4e6</p>
<p>四叉树：https://en.wikipedia.org/wiki/Quadtree</p>
<p>四叉树有多少叶子：</p>
<p>蓝绿色部署：https://martinfowler.com/bliki/BlueGreenDeployment.html</p>
<p>地图与位置支持：</p>
<p>第二季：http://s2geometry.io/</p>
<p>希尔伯特曲线：https://en.wikipedia.org/wiki/Hilbert_curve</p>
<p><span id="ref-24">[24]</span> <a href="http://bit-player.org/extras/hilbert/hilbert-mapping.html">希尔伯特测绘</a></p>
<p>地理围栏：https://en.wikipedia.org/wiki/Geo-fence</p>
<p>区域覆盖：http://s2geometry.io/devguide/s2cell_hierarchy</p>
<p>地图：https://bit.ly/30ytSfG</p>
<p>地理空间索引：驱动 Lyft 的 1000 万 QPS Redis 架构：</p>
<p>几何形状类型：</p>
<p>地理分割建议第一部分：分片方法：</p>
<p>获取最后已知位置：</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>位置与范围 · 5 组</summary>
  <div><ul>
<li><strong>LBS</strong>　根据地理位置提供服务的系统。</li>
<li><strong>经纬度</strong>　用两个角度描述地球上的位置。</li>
<li><strong>半径</strong>　从查询中心到允许边界的距离。</li>
<li><strong>地理围栏</strong>　在真实地图上划出的虚拟边界。</li>
<li><strong>Yelp</strong>　提供本地商家搜索与评价的服务。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>空间索引 · 6 组</summary>
  <div><ul>
<li><strong>Geohash</strong>　把经纬度逐层划分并编码为字符串。</li>
<li><strong>Base32</strong>　用 32 个字符表示编码结果。</li>
<li><strong>四叉树</strong>　把一个区域递归分成四个子区域的树。</li>
<li><strong>叶节点</strong>　不再向下划分、直接保存商家 ID 的节点。</li>
<li><strong>S2</strong>　使用分层单元组织球面位置的几何库。</li>
<li><strong>希尔伯特曲线</strong>　按连续次序穿过二维网格的空间填充曲线。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>存储和发布 · 6 组</summary>
  <div><ul>
<li><strong>复合键</strong>　用多个字段共同标识一行记录。</li>
<li><strong>只读副本</strong>　接收主库复制的数据，承担查询请求。</li>
<li><strong>工作集</strong>　一段时间里系统经常访问的数据。</li>
<li><strong>滚动发布</strong>　每次更新一部分机器。</li>
<li><strong>蓝绿部署</strong>　准备新旧两套环境后切换流量。</li>
<li><strong>可用区</strong>　同一区域中的独立部署位置。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>隐私与数据来源 · 3 组</summary>
  <div><ul>
<li><strong>GDPR</strong>　欧盟《通用数据保护条例》。</li>
<li><strong>CCPA</strong>　《加州消费者隐私法》。</li>
<li><strong>OpenStreetMap</strong>　原文地图所使用的开放地理数据来源。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

查找附近商家时，需要把二维位置转成能高效检索的候选范围，再按真实距离筛选。Geohash、四叉树和 S2 各有不同的分区与更新代价。本章选择 Geohash，把网格中的商家 ID 与商家详情分开缓存，并允许商家信息次日生效。区域部署还要考虑访问延迟、峰值流量与位置隐私。

## 三、按原文顺序梳理的 50 个知识点 {#study-points}

### 附近有哪些地方 {#study-part-1}

[回看译文](#part-1) · [图 16-1](#fig-16-1)
{.study-source}

1. *核心* **查询输入**　用户位置和搜索半径共同确定搜索区域。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **空间范围**　只返回指定半径内的商家。
3. *核心* **更新要求**　新增和修改可以次日生效。
4. *支撑* **移动假设**　用户缓慢移动时不持续刷新。
5. *支撑* **隐私**　位置数据的存储与使用受当地规则约束。

### 粗略估算 {#study-part-3}

[回看译文](#part-3) · [表 16-1](#tbl-16-1)
{.study-source}

6. *支撑* **估算口径**　将每天秒数取整到十万，得到每秒约五千次搜索。

### API 设计 {#study-part-5}

[回看译文](#part-5) · [表 16-2](#tbl-16-2) · [表 16-3](#tbl-16-3)
{.study-source}

7. *核心* **职责划分**　附近搜索与商家详情、管理接口分开。
8. *支撑* **默认半径**　未填写 radius 时默认五千米。
9. *支撑* **结果对象**　列表页和详情页所需字段可能不同。

### 数据模型和服务架构 {#study-part-6}

[回看译文](#part-6) · [图 16-2](#fig-16-2)
{.study-source}

10. *核心* **读多写少**　将详情与空间索引分开组织。
11. *核心* **主从分工**　主库写入，多个副本分担读取。
12. *支撑* **扩缩容**　两个无状态服务可按高峰独立加机器。
13. *支撑* **复制延迟**　次日生效的约定容许短时旧数据。

### 方案一　二维范围搜索 {#study-part-8}

[回看译文](#part-8) · [图 16-3](#fig-16-3) · [图 16-4](#fig-16-4) · [图 16-5](#fig-16-5) · [表 16-4](#tbl-16-4)
{.study-source}

14. *核心* **双范围查询**　两个独立范围都可能选中大量记录。
15. *核心* **空间索引**　用小区域缩小需要检查的数据集合。
16. *支撑* **最终判断**　矩形粗筛后还需验证真实距离。

### 方案二　均匀划分网格 {#study-part-9}

[回看译文](#part-9) · [图 16-6](#fig-16-6)
{.study-source}

17. *核心* **分布不均**　网格尺寸相同不代表每格包含相同数量的商家。

### 方案三　Geohash {#study-part-10}

[回看译文](#part-10) · [图 16-7](#fig-16-7) · [图 16-8](#fig-16-8) · [表 16-5](#tbl-16-5) · [表 16-6](#tbl-16-6)
{.study-source}

18. *核心* **交错编码**　经度和纬度的划分结果交替写入。
19. *核心* **编码长度**　增加字符意味着缩小空间单元。
20. *支撑* **精度选择**　搜索半径较小时采用更长的前缀。
21. *背景* **位置示例**　两个总部的编码共享前缀 9q9。

### 两类边界问题 {#study-part-11}

[回看译文](#part-11) · [图 16-9](#fig-16-9) · [图 16-10](#fig-16-10) · [图 16-11](#fig-16-11) · [图 16-12](#fig-16-12)
{.study-source}

22. *核心* **边界遗漏**　距离很近的点可能没有公共前缀。
23. *核心* **相邻单元**　搜索时还要检查周围网格。
24. *支撑* **不足处理**　严守给定半径或按约定扩大范围。

### 方案四　四叉树 {#study-part-12}

[回看译文](#part-12) · [图 16-13](#fig-16-13) · [图 16-14](#fig-16-14) · [表 16-7](#tbl-16-7) · [表 16-8](#tbl-16-8)
{.study-source}

25. *核心* **停止条件**　区域内商家超过阈值才继续划分。
26. *核心* **叶子内容**　保存边界和商家 ID。
27. *核心* **内部节点**　保存边界和子节点指针。
28. *支撑* **查询路径**　从根定位到叶子再搜索邻区。
29. *支撑* **空间量级**　原文按每叶约一百家估算为 1.71 GB。

### 四叉树的运维 {#study-part-13}

[回看译文](#part-13) · [图 16-15](#fig-16-15)
{.study-source}

30. *核心* **冷启动风险**　多个实例同时建树会给数据库造成压力。
31. *支撑* **滚动更新**　只让部分服务器暂时退出服务。
32. *支撑* **夜间刷新**　同时失效的键可能引起集中回源。

### 方案五　Google S2 {#study-part-14}

[回看译文](#part-14) · [图 16-16](#fig-16-16) · [图 16-17](#fig-16-17)
{.study-source}

33. *核心* **一维表示**　利用空间填充曲线组织位置。
34. *核心* **地理围栏**　用虚拟边界描述需要关注的现实区域。
35. *支撑* **区域覆盖**　控制单元层级和数量来平衡精度与成本。

### 如何取舍 {#study-part-15}

[回看译文](#part-15) · [表 16-9](#tbl-16-9) · [图 16-18](#fig-16-18) · [图 16-19](#fig-16-19)
{.study-source}

36. *核心* **查询目标**　指定半径和最近 k 家是两种不同需求。
37. *核心* **更新成本**　固定编码容易更新，自适应树要维护节点结构。

### 扩展数据库 {#study-part-17}

[回看译文](#part-17) · [表 16-10](#tbl-16-10)
{.study-source}

38. *核心* **详情分片**　按 business_id 分散商家记录。
39. *核心* **索引行设计**　用复合键避免整张 ID 列表反复改写。
40. *支撑* **读取扩展**　数据能装下但读取能力不足时先考虑只读副本。

### 是否需要缓存 {#study-part-18}

[回看译文](#part-18) · [表 16-11](#tbl-16-11)
{.study-source}

41. *核心* **缓存键**　相近的坐标可复用同一个格子的商家集合。
42. *核心* **两类缓存**　一类查候选 ID，另一类补全商家对象。
43. *支撑* **内存估算**　三层 ID 列表按原始数据估约 5 GB。
44. *支撑* **更新策略**　商家变化时使相关缓存失效。

### 区域、可用区与结果筛选 {#study-part-19}

[回看译文](#part-19) · [图 16-20](#fig-16-20)
{.study-source}

45. *支撑* **就近服务**　降低跨洲请求延迟。
46. *支撑* **区域容量**　根据当地访问密度调整。
47. *支撑* **属性过滤**　取齐商家详情后筛选营业时间和类别。

### 最终架构 {#study-part-20}

[回看译文](#part-20) · [图 16-21](#fig-16-21) · [图 16-22](#fig-16-22)
{.study-source}

48. *核心* **完整搜索**　先定位网格，再取 ID 和详情，按距离筛选排序。
49. *支撑* **并行读取**　同时查询多个邻格以减少等待。
50. *支撑* **详情回填**　未命中时从数据库加载对象。

## 四、逻辑关系 {#relations}

- 两个范围条件 `--因果-->` 候选过多 `--递进-->` 建立空间索引
- 单格查询 `--因果-->` 可能遗漏跨边界地点 `--递进-->` 查邻格
- 固定精度网格 `--对比-->` 按密度调整的四叉树
- 定位误差 `--因果-->` 坐标键频繁改变 `--递进-->` 按网格缓存
- 网格编码 `--递进-->` 商家 ID `--递进-->` 详情对象 `--递进-->` 距离排序
- 次日生效 `--因果-->` 允许夜间刷新

## 五、易混淆点 {#mixups}

1. **越近的地点共享的前缀一定越长吗？** 跨过分界线的相邻地点甚至可能没有共同前缀。
2. **候选网格中的商家全在半径内吗？** 网格和搜索圆形状不同，还要计算距离。
3. **为什么不用经纬度直接当缓存键？** 手机定位的轻微漂移就会制造许多不同的键。
4. **四叉树能直接替代数据库吗？** 本章把它作为启动时构建的内存索引，持久信息仍由数据库保存。
5. **两亿家商户一定要给索引分片吗？** 详情和空间索引的体积与负载不同，要先测工作集、CPU 和带宽。
6. **最近五家和五公里内的商家一样吗？** 前者限制数量，后者限制距离。

## 六、一句话总结 {#takeaway}

先用空间索引缩小候选集，再查详情、计算距离并排序。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
