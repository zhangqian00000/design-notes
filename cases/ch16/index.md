# 第 16 章 · 设计附近地点搜索服务
# 第 16 章 · 设计附近地点搜索服务
[ByteByteGo · Proximity Service](https://bytebytego.com/courses/system-design-interview/proximity-service)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">怎样找出用户附近的商家？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>打开 Yelp 寻找周围评分最高的餐馆，或者用 Google 地图找距离最近的 k 个加油站，都需要用到附近搜索服务。酒店、剧院和博物馆也可以用同样的方法查找。<a href="/design-notes/cases/ch16/#fig-16-1">图 16-1</a> 展示了 Yelp <a href="/design-notes/cases/ch16/#ref-1">[1]</a> 的餐馆搜索界面。本章的地图瓦片由 Stamen Design <a href="/design-notes/cases/ch16/#ref-2">[2]</a> 提供，地图数据来自 OpenStreetMap <a href="/design-notes/cases/ch16/#ref-3">[3]</a>。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-1" data-td-book-kind="fig" data-td-book-num="16-1"><img src="./fig-16-1.webp" alt="Yelp 的附近商家列表与地图标记 [1]" width="1215" height="637" style="width:min(100%,1215px);aspect-ratio:1215/637" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-1</span> <span class="td-fig-caption">Yelp 的附近商家列表与地图标记 <a href="#ref-1">[1]</a></span></figcaption></figure>
<h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>Yelp 支持许多功能，在一次面试中设计所有功能并不现实，因此通过提问来缩小范围非常重要。面试官与候选人之间的互动可能如下：</p>
<h4 id="用户说的附近有多远">用户说的“附近”有多远？<a class="td-heading-self-link" href="#%e7%94%a8%e6%88%b7%e8%af%b4%e7%9a%84%e9%99%84%e8%bf%91%e6%9c%89%e5%a4%9a%e8%bf%9c" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　用户可以指定搜索半径吗？如果附近商家太少，系统要自动扩大搜索范围吗？</p>
<p><strong>面试官</strong>　先只考虑指定半径内的商家。时间允许时，再讨论结果不足时怎样扩大范围。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　可以把最大半径定为 20 公里，也就是大约 12.5 英里吗？</p>
<p><strong>面试官</strong>　这个假设合理。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　用户能在界面上切换搜索半径吗？</p>
<p><strong>面试官</strong>　可以。提供五档，分别是 0.5 公里（0.31 英里）、1 公里（0.62 英里）、2 公里（1.24 英里）、5 公里（3.1 英里）和 20 公里（12.42 英里）。</p>
</blockquote>
<p>选定半径后，结果仍可能发生变化。比如，一家餐馆刚刚迁址，或者用户看着地图向前走了几步。这两类变化需要分别确认。</p>
<h4 id="商家变更和用户移动要马上反映出来吗">商家变更和用户移动要马上反映出来吗？<a class="td-heading-self-link" href="#%e5%95%86%e5%ae%b6%e5%8f%98%e6%9b%b4%e5%92%8c%e7%94%a8%e6%88%b7%e7%a7%bb%e5%8a%a8%e8%a6%81%e9%a9%ac%e4%b8%8a%e5%8f%8d%e6%98%a0%e5%87%ba%e6%9d%a5%e5%90%97" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　谁来新增、删除或更新商家资料？修改需要实时生效吗？</p>
<p><strong>面试官</strong>　由商家自己维护。假设双方事先已有约定，新增或更新的资料到第二天生效。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　用户使用应用或网站时可能在移动，搜索结果会略有变化。需要一直刷新页面吗？</p>
<p><strong>面试官</strong>　假设用户移动得比较慢，暂时不用持续刷新。</p>
</blockquote>
<p>这样就把查询的响应速度和商家资料的更新速度区分开了。用户按下搜索键后要尽快看到结果，但一条新登记的地址可以在下一轮索引更新时再加入。</p>
<h3 id="这次要支持哪些操作">这次要支持哪些操作？<a class="td-heading-self-link" href="#%e8%bf%99%e6%ac%a1%e8%a6%81%e6%94%af%e6%8c%81%e5%93%aa%e4%ba%9b%e6%93%8d%e4%bd%9c" aria-label="链接到此标题"></a>
</h3>
<p>用户提供经纬度和搜索半径，系统返回范围内的所有商家。选中一家店后，用户还可以打开详情页。商家则可以新增、修改或删除自己的资料，这些变更无须实时反映到搜索结果中。</p>
<h3 id="搜索服务还要满足什么条件">搜索服务还要满足什么条件？<a class="td-heading-self-link" href="#%e6%90%9c%e7%b4%a2%e6%9c%8d%e5%8a%a1%e8%bf%98%e8%a6%81%e6%bb%a1%e8%b6%b3%e4%bb%80%e4%b9%88%e6%9d%a1%e4%bb%b6" aria-label="链接到此标题"></a>
</h3>
<p>除了以上功能，还可以根据使用场景推导出以下要求，并逐项与面试官确认。</p>
<ul>
<li>
<p>低延迟。用户应能快速查看附近的商家。</p>
</li>
<li>
<p>数据隐私。位置信息属于敏感数据。当我们设计基于位置的服务（LBS）时，应始终考虑用户隐私。我们需要遵守数据隐私法律，如《通用数据保护条例》（GDPR）<a href="/design-notes/cases/ch16/#ref-4">[4]</a>和《加州消费者隐私法》（CCPA）<a href="/design-notes/cases/ch16/#ref-5">[5]</a>等。</p>
</li>
<li>
<p>高可用性和可扩展性要求。我们应确保系统能够应对人口密集地区高峰时段的访问高峰。</p>
</li>
</ul>
<h3 id="part-3">粗略估计<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<p>让我们来看看一些粗略的计算，以确定我们的解决方案可能需要应对的潜在规模和挑战。假设我们有1亿日活跃用户和2亿家商家。</p>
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

<h2 id="part-4">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>从一次查找附近餐馆的请求出发，先确定 API 接收哪些参数、返回哪些数据，再设计保存商家信息和位置的表。弄清请求在服务之间的去向后，就能集中讨论最费时间的一步，怎样从大量商家中迅速找到附近的那一批。</p>
<h3 id="part-5">怎样设计搜索和商家接口？<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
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

<p id="tbl-16-1" class="guide-table-caption"><strong>表 16-1</strong>　请求参数</p>
<p><strong>响应体（Response Body）</strong></p>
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
<p>商家对象包含渲染搜索结果页所需的一切，但我们可能仍需要额外的属性，如图片、评论、星级评分等，以呈现业务详情页。因此，当用户点击业务详情页时，通常需要一个新的端点调用以获取业务的详细信息。</p>
<h4 id="商家资料接口">商家资料接口<a class="td-heading-self-link" href="#%e5%95%86%e5%ae%b6%e8%b5%84%e6%96%99%e6%8e%a5%e5%8f%a3" aria-label="链接到此标题"></a>
</h4>
<p>与商家对象相关的 API 如下表所示。</p>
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

<p id="tbl-16-2" class="guide-table-caption"><strong>表 16-2</strong>　商家用的 API</p>
<p>如果你对用于地点/商家搜索的真实应用 API 感兴趣，两个例子是 Google Places API <a href="/design-notes/cases/ch16/#ref-7">[7]</a> 和 Yelp Reservation API <a href="/design-notes/cases/ch16/#ref-8">[8]</a>。</p>
<h3 id="part-6">两种查询为什么需要两张表？<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>在本节中，我们讨论读写比例和模式设计。数据库的可扩展性通过深度分析得到全面介绍。</p>
<h4 id="先估算读取和写入各占多少">先估算读取和写入各占多少<a class="td-heading-self-link" href="#%e5%85%88%e4%bc%b0%e7%ae%97%e8%af%bb%e5%8f%96%e5%92%8c%e5%86%99%e5%85%a5%e5%90%84%e5%8d%a0%e5%a4%9a%e5%b0%91" aria-label="链接到此标题"></a>
</h4>
<p>用户找餐馆时会先搜索附近的商家，再点开几家店查看详情。每次操作都会产生读请求。相比之下，店主只有在开店、搬迁、修改资料或歇业时才会写入。因此，系统整体上读多写少，适合用只读副本分担查询压力。</p>
<p>这里可以选用 MySQL 这样的关系型数据库。接下来看看怎样设计表结构。</p>
<h4 id="哪些信息要分开存">哪些信息要分开存？<a class="td-heading-self-link" href="#%e5%93%aa%e4%ba%9b%e4%bf%a1%e6%81%af%e8%a6%81%e5%88%86%e5%bc%80%e5%ad%98" aria-label="链接到此标题"></a>
</h4>
<p><span id="tbl-16-3"></span><strong>商家表（表 3）</strong> 用 <code>business_id</code> 作为主键，保存每家商户的详细资料。用户已经选定一家店时，可以直接按 ID 查找。</p>
<p><strong>地理空间索引表</strong>解决的是另一个问题。用户只给出自己的位置，还不知道附近有哪些商家。这张表可以根据位置迅速得到一批候选 ID。等介绍完 Geohash，再到“扩展数据库”一节讨论它的具体结构。</p>
<h3 id="design">一次搜索会经过哪些服务？<a class="td-heading-self-link" href="#design" aria-label="链接到此标题"></a>
</h3>
<p>高层设计图如<a href="/design-notes/cases/ch16/#fig-16-2">图 16-2</a> 所示。该系统由两部分组成：基于位置的服务（LBS）和业务相关服务。让我们来看看系统的每个组成部分。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-2" data-td-book-kind="fig" data-td-book-num="16-2"><img src="./fig-16-2.webp" alt="搜索请求与商家资料请求的读写路径" width="946" height="781" style="width:min(100%,946px);aspect-ratio:946/781" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-2</span> <span class="td-fig-caption">搜索请求与商家资料请求的读写路径</span></figcaption></figure>
<h4 id="负载均衡器">负载均衡器<a class="td-heading-self-link" href="#%e8%b4%9f%e8%bd%bd%e5%9d%87%e8%a1%a1%e5%99%a8" aria-label="链接到此标题"></a>
</h4>
<p>负载均衡器会自动将入站流量分配到多个服务之间。通常，公司会提供单一的 DNS 入口点，并根据 URL 路径在内部将 API 调用路由到相应的服务。</p>
<h4 id="基于位置的服务lbs">基于位置的服务（LBS）<a class="td-heading-self-link" href="#%e5%9f%ba%e4%ba%8e%e4%bd%8d%e7%bd%ae%e7%9a%84%e6%9c%8d%e5%8a%a1lbs" aria-label="链接到此标题"></a>
</h4>
<p>用户提交位置和半径，LBS 负责查找这个范围内的商家。这条路径只查询数据，人口密集地区在高峰时段会产生很高的 QPS。由于服务本身无状态，可以增加实例来分担请求。</p>
<h4 id="商家服务">商家服务<a class="td-heading-self-link" href="#%e5%95%86%e5%ae%b6%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>店主创建、更新或删除商家资料时，请求也许不多，却需要写入数据库。用户点开详情时只需读取资料，但高峰时段的访问量会很大。商家服务同时承接这两类请求，让 LBS 可以专注于空间查询。</p>
<h4 id="数据库集群">数据库集群<a class="td-heading-self-link" href="#%e6%95%b0%e6%8d%ae%e5%ba%93%e9%9b%86%e7%be%a4" aria-label="链接到此标题"></a>
</h4>
<p>数据库集群可以使用主备配置。在此设置中，主数据库负责处理所有写入操作，读取操作使用多个副本。数据首先保存到主数据库，然后复制到副本中。由于复制延迟，LBS 读取的数据与写入主数据库的数据之间可能会存在一定差异。这种不一致通常不是问题，因为商家信息不需要实时更新。</p>
<h4 id="怎样应对用餐高峰">怎样应对用餐高峰？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e5%ba%94%e5%af%b9%e7%94%a8%e9%a4%90%e9%ab%98%e5%b3%b0" aria-label="链接到此标题"></a>
</h4>
<p>商家服务和 LBS 都是无状态服务，因此很容易自动增加更多服务器以应对高峰流量（例如用餐时间），并在非高峰时段（例如睡眠时间）移除服务器。如果系统运行在云端，我们可以设置不同的区域和可用区，进一步提升可用性<a href="/design-notes/cases/ch16/#ref-9">[9]</a>。我们在深入探讨中会进一步讨论这个问题。</p>
<h3 id="algorithm">怎样加快附近搜索？<a class="td-heading-self-link" href="#algorithm" aria-label="链接到此标题"></a>
</h3>
<p>在现实生活中，公司可能会使用现有的地理空间数据库，比如 Redis <a href="/design-notes/cases/ch16/#ref-10">[10]</a> 中的 Geohash，或带有 PostGIS 扩展的 Postgres <a href="/design-notes/cases/ch16/#ref-11">[11]</a>。面试时你并不被期望了解这些地理空间数据库的内部结构。与其简单地随意列出数据库名称，不如通过解释地理空间索引的工作原理来展示你的解决问题能力和技术知识。</p>
<p>下一步是探索寻找附近商家的不同途径。我们将列出几个选项，回顾思考过程，并讨论权衡取舍。</p>
<h3 id="part-8">方案一　直接按经纬度范围查找<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>最直观但最天真地查找附近商家的方法，是画一个预设半径的圆，然后找到圆圈内的所有商家，如<a href="/design-notes/cases/ch16/#fig-16-3">图 16-3</a>所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-3" data-td-book-kind="fig" data-td-book-num="16-3"><img src="./fig-16-3.webp" alt="以用户为圆心，查找半径内的商家" width="1005" height="942" style="width:min(100%,1005px);aspect-ratio:1005/942" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-3</span> <span class="td-fig-caption">以用户为圆心，查找半径内的商家</span></figcaption></figure>
<p>此过程可以转换为以下伪 SQL 查询：</p>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-2" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="4">
  <div class="td-code__viewport" id="td-code-613357ce-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">SELECT business_id, latitude, longitude,
</span></span><span class="line"><span class="cl">FROM business
</span></span><span class="line"><span class="cl">WHERE (latitude BETWEEN {:my_lat} - radius AND {:my_lat} + radius) AND
</span></span><span class="line"><span class="cl">(longitude BETWEEN {:my_long} - radius AND {:my_long} + radius)</span></span></code></pre></div></div>
</div>
<p>这个查询效率不高，因为我们需要扫描整个表。如果我们基于经纬度栏建立索引会怎样？这会提升效率吗？答案其实差不多。问题在于我们拥有的是二维数据，而每个维度返回的数据集仍然可能非常庞大。例如，如<a href="/design-notes/cases/ch16/#fig-16-4">图 16-4</a>所示，借助经纬度列的索引，我们可以快速检索数据集1和数据集2。但要在半径范围内获取商家，我们需要对这两个数据集进行交叉运算。这效率不高，因为每个数据集都包含大量数据。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-4" data-td-book-kind="fig" data-td-book-num="16-4"><img src="./fig-16-4.webp" alt="经度带与纬度带的交集才是候选区域" width="2238" height="2175" style="width:min(100%,2238px);aspect-ratio:2238/2175" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-4</span> <span class="td-fig-caption">经度带与纬度带的交集才是候选区域</span></figcaption></figure>
<p>前述方法的问题在于，数据库索引只能在一个维度上提升搜索速度。所以，很自然地，后续的问题是，我们能不能把二维数据映射到一维数据上？答案是肯定的。</p>
<p>在深入回答之前，让我们先看看不同类型的索引方法。广义上，地理空间索引方法有两种类型，如<a href="/design-notes/cases/ch16/#fig-16-5">图 16-5</a>所示。重点介绍的算法是我们详细讨论的，因为它们在业内广泛使用。</p>
<ul>
<li><strong>基于网格或编码的方法</strong>包括等大小网格、Geohash 和笛卡尔分层（Cartesian tiers）<a href="/design-notes/cases/ch16/#ref-12">[12]</a>。</li>
<li><strong>具有层级结构的方法</strong>包括四叉树、Google S2 和 R 树 <a href="/design-notes/cases/ch16/#ref-13">[13]</a>。</li>
</ul>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-5" data-td-book-kind="fig" data-td-book-num="16-5"><img src="./fig-16-5.webp" alt="地理空间索引的两类思路及其分支" width="1228" height="412" style="width:min(100%,1228px);aspect-ratio:1228/412" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-5</span> <span class="td-fig-caption">地理空间索引的两类思路及其分支</span></figcaption></figure>
<p>尽管这些方法的底层实现不同，但其高层思路是相同的，即将地图划分为更小的区域，并构建索引以实现快速搜索 。其中，geohash、quadtree 和 Google S2 在实际应用中最为广泛使用。让我们逐一看看。</p>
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

<h3 id="part-9">方案二　将地图均匀切成网格<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>一种简单的方法是将世界均匀划分为小网格（见<a href="/design-notes/cases/ch16/#fig-16-6">图 16-6</a>）。这样一来，一个网格可以包含多个商家，而地图上的每个商家都属于同一个网格。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-6" data-td-book-kind="fig" data-td-book-num="16-6"><img src="./fig-16-6.webp" alt="地理坐标系下的世界地图 [14]" width="906" height="470" style="width:min(100%,906px);aspect-ratio:906/470" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-6</span> <span class="td-fig-caption">地理坐标系下的世界地图 <a href="#ref-14">[14]</a></span></figcaption></figure>
<p>这种方法在一定程度上有效，但有一个主要问题：商家分布不均。纽约市中心可能有很多商家，而沙漠或海洋中的其他网格则毫无存在感。通过将世界划分为均匀的网格，我们产生了非常不均衡的数据分布。理想情况下，我们希望在密集区域使用更细粒度的网格，在稀疏区域使用大型网格。另一个潜在挑战是寻找固定网格的相邻网格。</p>
<h3 id="part-10">方案三　用 Geohash 表示地图网格<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>经纬度是两个数，Geohash 把它们编码成一串数字和字母。为了理解一个字符怎么代表一块区域，可以先把地球表面的经纬度范围展开成一张地图。用本初子午线把它分成东西两半，再用赤道把每一半分成南北两块，就得到了四个象限。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-7" data-td-book-kind="fig" data-td-book-num="16-7"><img src="./fig-16-7.webp" alt="用两位二进制数标记四个象限" width="1048" height="780" style="width:min(100%,1048px);aspect-ratio:1048/780" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-7</span> <span class="td-fig-caption">用两位二进制数标记四个象限</span></figcaption></figure>
<p><strong>第一位记录经度。</strong> 从西经 180° 到本初子午线的西半部记作 0，东半部直到东经 180° 记作 1。<strong>第二位记录纬度。</strong> 南纬 90° 到赤道的南半部记作 0，赤道以北直到北纬 90° 记作 1。</p>
<p>例如，一个点在东半球、北半球，这两位就依次写成 <code>11</code>。接着只在选中的象限内重复刚才的操作，继续交替记录经度位和纬度位。每增加两位，当前网格就被划分成四个更小的网格。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-8" data-td-book-kind="fig" data-td-book-num="16-8"><img src="./fig-16-8.webp" alt="在原有前缀后追加两位，继续细分网格" width="775" height="906" style="width:min(100%,775px);aspect-ratio:775/906" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-8</span> <span class="td-fig-caption">在原有前缀后追加两位，继续细分网格</span></figcaption></figure>
<p>重复此细分，直到网格大小达到所需的精度。Geohash 通常使用 base32 表示法<a href="/design-notes/cases/ch16/#ref-15">[15]</a>。让我们来看两个例子。</p>
<ul>
<li>
<p>谷歌总部的Geohash（长度=6）：</p>
<p><code>01001 10110 01001 10000 11011 11010 (base32 in binary) → 9q9hvu (base32)</code></p>
</li>
<li>
<p>Facebook 总部的Geohash（长度=6）：</p>
<p><code>01001 10110 01001 10001 10000 10111 (base32 in binary) → 9q9jhr (base32)</code></p>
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

<p id="tbl-16-4" class="guide-table-caption"><strong>表 16-4</strong>　地理哈希长度到网格大小的映射（来源：<a href="/design-notes/cases/ch16/#ref-16">[16]</a>）</p>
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

<p id="tbl-16-5" class="guide-table-caption"><strong>表 16-5</strong>　半径到地理哈希映射</p>
<p>这种方法大多数时候效果很好，但在Geohash边界的处理上存在一些边缘情况，我们需要和面试官讨论。</p>
<h4 id="只查一个前缀会漏掉哪些商家">只查一个前缀会漏掉哪些商家？<a class="td-heading-self-link" href="#%e5%8f%aa%e6%9f%a5%e4%b8%80%e4%b8%aa%e5%89%8d%e7%bc%80%e4%bc%9a%e6%bc%8f%e6%8e%89%e5%93%aa%e4%ba%9b%e5%95%86%e5%ae%b6" aria-label="链接到此标题"></a>
</h4>
<p>两个 Geohash 的共同前缀越长，表示它们所在的共同网格越小，位置之间可能相隔的最大距离也就越短。<a href="/design-notes/cases/ch16/#fig-16-9">图 16-9</a> 中的网格都属于同一个较大的区域，所以编码都以 <code>9q8zn</code> 开头。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-9" data-td-book-kind="fig" data-td-book-num="16-9"><img src="./fig-16-9.webp" alt="地理位置相近的网格可以共享编码前缀" width="828" height="477" style="width:min(100%,828px);aspect-ratio:828/477" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-9</span> <span class="td-fig-caption">地理位置相近的网格可以共享编码前缀</span></figcaption></figure>
<h3 id="part-11">边界问题一　距离很近，前缀却可能完全不同<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>反过来说，地理位置接近的两个点未必共享前缀。只要分处赤道或本初子午线的两侧，它们就可能在第一轮划分时进入不同象限。例如，法国的拉罗什沙莱（<code>u000</code>）和波美侯（<code>ezzz</code>）相距约 30 公里，两个 Geohash 却连第一个字符都不相同 <a href="/design-notes/cases/ch16/#ref-17">[17]</a>。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-10" data-td-book-kind="fig" data-td-book-num="16-10"><img src="./fig-16-10.webp" alt="相距仅约 30 公里的两地，Geohash 却没有共同前缀" width="1678" height="1782" style="width:min(100%,1678px);aspect-ratio:1678/1782" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-10</span> <span class="td-fig-caption">相距仅约 30 公里的两地，Geohash 却没有共同前缀</span></figcaption></figure>
<p>由于这一边界问题，下面简单的前缀 SQL 查询无法获取所有附近的商家。</p>
<div class="td-code td-code--untitled" id="td-code-613357ce-fence-3" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-613357ce-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">SELECT * FROM geohash_index WHERE geohash LIKE `9q8zn%`</span></span></code></pre></div></div>
</div>
<h4 id="边界问题二同一个搜索圆跨过多个网格">边界问题二　同一个搜索圆跨过多个网格<a class="td-heading-self-link" href="#%e8%be%b9%e7%95%8c%e9%97%ae%e9%a2%98%e4%ba%8c%e5%90%8c%e4%b8%80%e4%b8%aa%e6%90%9c%e7%b4%a2%e5%9c%86%e8%b7%a8%e8%bf%87%e5%a4%9a%e4%b8%aa%e7%bd%91%e6%a0%bc" aria-label="链接到此标题"></a>
</h4>
<p>另一个边界问题是，两个位置可以有一个长共享前缀，但它们属于不同的地理哈希，如<a href="/design-notes/cases/ch16/#fig-16-11">图 16-11</a>所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-11" data-td-book-kind="fig" data-td-book-num="16-11"><img src="./fig-16-11.webp" alt="搜索圆跨过网格边界时，单查一个前缀会漏掉商家" width="823" height="485" style="width:min(100%,823px);aspect-ratio:823/485" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-11</span> <span class="td-fig-caption">搜索圆跨过网格边界时，单查一个前缀会漏掉商家</span></figcaption></figure>
<p>常见做法是先取出用户所在网格的商家，再把周围 8 个相邻网格的商家也纳入候选集。邻格编码可在常数时间内计算 <a href="/design-notes/cases/ch16/#ref-17">[17]</a>。最后按真实距离筛选，才能把圆外的商家排除掉。</p>
<h4 id="半径内的商家太少怎么办">半径内的商家太少怎么办？<a class="td-heading-self-link" href="#%e5%8d%8a%e5%be%84%e5%86%85%e7%9a%84%e5%95%86%e5%ae%b6%e5%a4%aa%e5%b0%91%e6%80%8e%e4%b9%88%e5%8a%9e" aria-label="链接到此标题"></a>
</h4>
<p>现在让我们来回答额外问题。如果现有网格和所有邻居加起来回流的商家数量不足，我们该怎么办？</p>
<p><strong>保持指定半径。</strong> 严格返回半径以内的商家，逻辑简单，也符合前面约定的需求。代价是在地广人稀的地方，用户可能只看到很少的结果。</p>
<p><strong>允许扩大范围。</strong> 如果产品允许搜索更远的地方，可以去掉 Geohash 的最后一个字符，改查上一级更大的网格。候选数量仍然不够，就再缩短一位，逐步扩大范围，直到找到足够多的结果。<a href="/design-notes/cases/ch16/#fig-16-12">图 16-12</a> 展示了这个过程。</p>
<figure class="case-diagram word-group triptych" id="fig-16-12" data-td-book-kind="fig" data-td-book-num="16-12"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-16-12a"><img src="./fig-16-12a.webp" alt="先查中心网格" width="671" height="684" style="width:min(100%,671px);aspect-ratio:671/684" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-12a</span> <span class="td-fig-caption">先查中心网格</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-16-12b"><img src="./fig-16-12b.webp" alt="向外扩展一圈" width="665" height="684" style="width:min(100%,665px);aspect-ratio:665/684" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-12b</span> <span class="td-fig-caption">向外扩展一圈</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-16-12c"><img src="./fig-16-12c.webp" alt="继续扩大候选区域" width="670" height="684" style="width:min(100%,670px);aspect-ratio:670/684" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-12c</span> <span class="td-fig-caption">继续扩大候选区域</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 16-12</span> <span class="td-fig-caption">商家不足时，逐圈扩大搜索范围</span></figcaption><a class="word-whole" href="./fig-16-12.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<h3 id="part-12">方案四　用四叉树细分商家密集的区域<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>另一个流行的解决方案是四叉树。四叉树<a href="/design-notes/cases/ch16/#ref-18">[18]</a>是一种数据结构，通常用于通过递归地将二维空间划分为四个象限（网格），直到网格内容满足某些条件。例如，标准可以是不断细分，直到网格中的商家数量不超过 100 家为止。这个数字是任意的，因为实际数字可以根据业务需求来确定。使用四叉树，我们构建内存中的树结构来回答查询。请注意，quadtree 是一种内存数据结构，它不是数据库解决方案 。它运行在每台 LBS 服务器上，数据结构是在服务器启动时构建的。</p>
<p>下图直观地展示了将世界细分为四叉树的概念过程。假设世界上有2亿（百万）家商家。</p>
<figure class="case-diagram word-group triptych" id="fig-16-13" data-td-book-kind="fig" data-td-book-num="16-13"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-16-13a"><img src="./fig-16-13a.webp" alt="根节点包含两亿家商户" width="332" height="335" style="width:min(100%,332px);aspect-ratio:332/335" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-13a</span> <span class="td-fig-caption">根节点包含两亿家商户</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-16-13b"><img src="./fig-16-13b.webp" alt="按四个象限拆分" width="317" height="335" style="width:min(100%,317px);aspect-ratio:317/335" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-13b</span> <span class="td-fig-caption">按四个象限拆分</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-16-13c"><img src="./fig-16-13c.webp" alt="继续细分东北象限" width="333" height="335" style="width:min(100%,333px);aspect-ratio:333/335" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-13c</span> <span class="td-fig-caption">继续细分东北象限</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 16-13</span> <span class="td-fig-caption">四叉树如何按商家密度逐层细分地图</span></figcaption><a class="word-whole" href="./fig-16-13.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<p><a href="/design-notes/cases/ch16/#fig-16-14">图 16-14</a>更详细地解释了四叉树构建过程。根节点代表整个世界地图。根节点会递归地被细分为4个象限，直到没有节点剩下超过100家商家。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-14" data-td-book-kind="fig" data-td-book-num="16-14"><img src="./fig-16-14.webp" alt="从全球商家总数到四叉树叶节点" width="1156" height="731" style="width:min(100%,1156px);aspect-ratio:1156/731" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-14</span> <span class="td-fig-caption">从全球商家总数到四叉树叶节点</span></figcaption></figure>
<p>构建四叉树的伪代码如下所示：</p>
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
<p>要估算整棵四叉树占用的内存，先看每个节点存了什么。叶节点直接保存商家信息和位置范围，内部节点还需要指向各个子区域。</p>
<h4 id="叶节点保存什么">叶节点保存什么？<a class="td-heading-self-link" href="#%e5%8f%b6%e8%8a%82%e7%82%b9%e4%bf%9d%e5%ad%98%e4%bb%80%e4%b9%88" aria-label="链接到此标题"></a>
</h4>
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

<p id="tbl-16-6" class="guide-table-caption"><strong>表 16-6</strong>　叶节点</p>
<h4 id="内部节点保存什么">内部节点保存什么？<a class="td-heading-self-link" href="#%e5%86%85%e9%83%a8%e8%8a%82%e7%82%b9%e4%bf%9d%e5%ad%98%e4%bb%80%e4%b9%88" aria-label="链接到此标题"></a>
</h4>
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

<p id="tbl-16-7" class="guide-table-caption"><strong>表 16-7</strong>　内部节点</p>
<p>尽管树构建过程依赖于网格内商家的数量，但这个数字无需存储在四叉树节点中，因为它可以从数据库中的记录推断出来。</p>
<p>内存估算要把两类节点分开计算。每个叶节点最多存 100 家商户。假设叶节点大致装满，2 亿家商户需要约 <strong>200 万个叶节点</strong>。实际数量会随商家分布变化。</p>
<p>每个内部节点有 4 个子节点，因此内部节点数大约是叶节点数的三分之一，即 <strong>约 66.7 万个</strong>。推导过程见参考资料 <a href="/design-notes/cases/ch16/#ref-19">[19]</a>。</p>
<p>用表 6 和表 7 的单个节点大小分别相乘，200 万 × 832 字节 + 66.7 万 × 64 字节 ≈ <strong>1.71 GB</strong>。实际建树还会带来一些额外开销，但按这个数量级看，放入内存是可行的。</p>
<p>在真正的面试中，我们不需要如此详细的计算。这里的关键结论是，四叉树索引不会占用太多内存，而且可以轻松塞进一台服务器里。这是不是意味着我们应该只用一台服务器来存储四叉树索引？答案是否定的。根据读取请求量的不同，单个四叉树服务器可能没有足够的 CPU 或网络带宽来满足所有读取请求。如果是这样，就需要将读取负载分散到多个四叉树服务器之间。</p>
<h4 id="构建整棵树需要多久">构建整棵树需要多久？<a class="td-heading-self-link" href="#%e6%9e%84%e5%bb%ba%e6%95%b4%e6%a3%b5%e6%a0%91%e9%9c%80%e8%a6%81%e5%a4%9a%e4%b9%85" aria-label="链接到此标题"></a>
</h4>
<p>每个叶节点大约包含 100 个业务 ID。构建树的时间复杂度为 （N/100） lg（N/100）， 其中 N 为商家总数。搭建包含 2 亿家商家的整个四叉树可能需要几分钟时间。</p>
<h4 id="从根节点怎样找到附近的商家">从根节点怎样找到附近的商家？<a class="td-heading-self-link" href="#%e4%bb%8e%e6%a0%b9%e8%8a%82%e7%82%b9%e6%80%8e%e6%a0%b7%e6%89%be%e5%88%b0%e9%99%84%e8%bf%91%e7%9a%84%e5%95%86%e5%ae%b6" aria-label="链接到此标题"></a>
</h4>
<p>先在内存中建好四叉树。查询时从根节点出发，每次判断用户坐标属于哪个象限，沿对应的分支往下走，直到找到包含这个位置的叶节点。</p>
<p>按照例子，如果叶节点已经有 100 家商户，就可以取出这批候选。否则继续查看邻近节点，直到凑够需要的数量。如果目标是最近的商家，还要比较实际距离，尤其不能漏掉边界另一侧更近的店。</p>
<h3 id="part-13">四叉树怎样部署和更新？<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>如上所述，在服务器启动时，构建一个包含2亿家商家的四叉树可能需要几分钟时间。考虑如此长的服务器启动时间对运营的影响非常重要。在构建四叉树时，服务器无法为流量提供服务。因此，我们应该逐步向少数服务器子集推出新版本。这样可以避免服务器集群的大部分区域下线，从而避免服务电压下降。蓝/绿部署<a href="/design-notes/cases/ch16/#ref-20">[20]</a>也可以使用，但一整组新服务器同时从数据库服务获取2亿家商家，会给系统带来很大压力。这可以做到，但可能会让设计变得复杂，你应该在面试时提到这一点。</p>
<p>另一个运营方面的考虑是，随着商家的添加和移除，如何更新四叉树。最简单的方法是在整个集群中逐步重建四叉树，一次只重建一小部分服务器。但这意味着有些服务器会在短时间内返回过时数据。不过，基于这些要求，这通常是一个可以接受的折中方案。通过建立一项商业协议，规定新添加或更新的商家仅在第二天生效，还可进一步缓解这一问题。这意味着我们可以通过夜间作业更新缓存。这种方法的一个潜在问题是大量密钥会同时失效，导致缓存服务器负载沉重。</p>
<p>随着商家的添加和移除，你也可以随时更新四叉树。这无疑使设计复杂，尤其是当四叉树数据结构可以被多个线程访问时。这将需要某种锁定机制，这可能会极大地使四叉树的实现变得复杂。</p>
<h4 id="现实中的四叉树">现实中的四叉树<a class="td-heading-self-link" href="#%e7%8e%b0%e5%ae%9e%e4%b8%ad%e7%9a%84%e5%9b%9b%e5%8f%89%e6%a0%91" aria-label="链接到此标题"></a>
</h4>
<p>Yext 提供了一张图像（见<a href="/design-notes/cases/ch16/#fig-16-15">图 16-15</a>），显示丹佛附近一条人工四叉树。我们希望在密集区域使用更小、更细粒度的网格，而在稀疏区域则用更大的网格。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-15" data-td-book-kind="fig" data-td-book-num="16-15"><img src="./fig-16-15.webp" alt="丹佛市中心与郊区的四叉树网格密度" width="832" height="535" style="width:min(100%,832px);aspect-ratio:832/535" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-15</span> <span class="td-fig-caption">丹佛市中心与郊区的四叉树网格密度</span></figcaption></figure>
<h3 id="part-14">选项 5：Google S2<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>Google S2 几何库 <a href="/design-notes/cases/ch16/#ref-22">[22]</a> 是该领域的另一大玩家。与四叉树类似，它是一种内存内解决方案。它基于希尔伯特曲线（一种填充空间曲线）将球面映射到一维指标<a href="/design-notes/cases/ch16/#ref-23">[23]</a>。希尔伯特曲线有一个非常重要的性质：在希尔伯特曲线上彼此接近的两个点在一维空间中也非常接近（见<a href="/design-notes/cases/ch16/#fig-16-16">图 16-16</a>）。在一维空间上的搜索比在二维空间上高效得多。感兴趣的读者可以使用一个关于希尔伯特曲线的在线工具<a href="/design-notes/cases/ch16/#ref-24">[24]</a>。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-16" data-td-book-kind="fig" data-td-book-num="16-16"><img src="./fig-16-16.webp" alt="希尔伯特曲线将平面位置映射到一维序列 [24]" width="892" height="862" style="width:min(100%,892px);aspect-ratio:892/862" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-16</span> <span class="td-fig-caption">希尔伯特曲线将平面位置映射到一维序列 <a href="#ref-24">[24]</a></span></figcaption></figure>
<p>S2 是一个复杂的库，面试时你不被要求解释它的内部结构。但由于它在谷歌、Tinder 等公司广泛使用，我们将简要介绍其优势。</p>
<ul>
<li>S2 非常适合地理围栏，因为它可以覆盖不同高度的任意区域（见<a href="/design-notes/cases/ch16/#fig-16-17">图 16-17</a>）。根据维基百科，“地理围栏是现实世界中地理区域的虚拟边界。地理围栏可以是动态生成的——比如围绕某个点位置形成半径，或者地理围栏可以是一组预先定义的边界（例如学区或社区边界）<a href="/design-notes/cases/ch16/#ref-25">[25]</a>。</li>
</ul>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-17" data-td-book-kind="fig" data-td-book-num="16-17"><img src="./fig-16-17.webp" alt="用多边形地理围栏界定服务区域" width="807" height="537" style="width:min(100%,807px);aspect-ratio:807/537" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-17</span> <span class="td-fig-caption">用多边形地理围栏界定服务区域</span></figcaption></figure>
<p>地理围栏技术允许我们定义围绕感兴趣区域的边界，并向不在区域内的用户发送通知。这比单纯回访附近商家能提供更丰富的功能。</p>
<ul>
<li>S2 的另一个优势是其区域覆盖算法<a href="/design-notes/cases/ch16/#ref-26">[26]</a>。与Geohash中固定的级别（精度）不同，我们可以在 S2 中指定最小级别、最大级别和最大单元格。S2 返回的结果更为细粒度，因为单元大小具有弹性。如果你想了解更多，可以看看 S2 工具 <a href="/design-notes/cases/ch16/#ref-26">[26]</a>。</li>
</ul>
<h3 id="part-15">怎样在几种空间索引之间取舍？<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>为了高效查找附近的商家，我们讨论了几种选项：geohash、quadtree 和 S2。正如你从表 8 中看到的，不同公司或技术采用不同的选项。</p>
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

<p id="tbl-16-8" class="guide-table-caption"><strong>表 16-8</strong>　不同类型的地理索引</p>
<p>面试时间有限，S2 的细节较难在短时间内讲清楚。为了说明不同查询方式的取舍，可以重点比较 Geohash 和四叉树。</p>
<h4 id="给定半径找出范围内的商家">给定半径，找出范围内的商家<a class="td-heading-self-link" href="#%e7%bb%99%e5%ae%9a%e5%8d%8a%e5%be%84%e6%89%be%e5%87%ba%e8%8c%83%e5%9b%b4%e5%86%85%e7%9a%84%e5%95%86%e5%ae%b6" aria-label="链接到此标题"></a>
</h4>
<p>Geohash 实现简单，无须首先构建整棵树。指定精度后，对地图的划分也随之确定，无法直接根据商家密度改变网格大小。如果需要这种能力，就要增加额外的逻辑。</p>
<p>它的另一个优势是更新直观。比如<a href="/design-notes/cases/ch16/#fig-16-18">图 16-18</a> 中，找到与目标 <code>geohash</code> 和 <code>business_id</code> 同时匹配的那一行，删除这条记录，就可以从索引中移除该商家。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-18" data-td-book-kind="fig" data-td-book-num="16-18"><img src="./fig-16-18.webp" alt="从网格索引中移除一家商户" width="517" height="285" style="width:min(100%,517px);aspect-ratio:517/285" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-18</span> <span class="td-fig-caption">从网格索引中移除一家商户</span></figcaption></figure>
<h4 id="不限定半径找出最近的-k-家店">不限定半径，找出最近的 k 家店<a class="td-heading-self-link" href="#%e4%b8%8d%e9%99%90%e5%ae%9a%e5%8d%8a%e5%be%84%e6%89%be%e5%87%ba%e6%9c%80%e8%bf%91%e7%9a%84-k-%e5%ae%b6%e5%ba%97" aria-label="链接到此标题"></a>
</h4>
<p>假设你在旅行途中发现油量不足。你想知道最近的 k 个加油站在哪儿，即使最近的一家也在几公里外，应用仍然应该给你结果。四叉树可以从用户所在的小格开始，逐步扩大查找范围，结合距离比较选出最近的 k 家。</p>
<p>四叉树需要先建树，实现起来稍复杂，但可以随商家密度调整网格大小。<a href="/design-notes/cases/ch16/#fig-16-15">图 16-15</a> 中丹佛的例子就体现了这种差异。</p>
<p>更新也比 Geohash 麻烦。删除编号为 2 的商家时，要像<a href="/design-notes/cases/ch16/#fig-16-19">图 16-19</a> 那样，从根一直走到对应的叶节点。树较均衡时，定位的代价约为 O(log n)。多线程同时访问时还要考虑加锁。新商户加入时，如果叶节点已经没有空间，就可能需要继续拆分或重新平衡。预留一些额外空间能减少这类调整。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-19" data-td-book-kind="fig" data-td-book-num="16-19"><img src="./fig-16-19.webp" alt="沿四叉树定位并更新商户所在的叶节点" width="1065" height="709" style="width:min(100%,1065px);aspect-ratio:1065/709" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-19</span> <span class="td-fig-caption">沿四叉树定位并更新商户所在的叶节点</span></figcaption></figure>
<h2 id="part-16">第三步　深入设计<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h2>
<p>到这里，我们已经知道怎样缩小候选范围。下面把空间索引放进真正的查询流程里。先讨论数据库扩展和缓存，再看多区域部署，以及怎样按营业时间或商家类型筛选结果，最后沿着完整架构走一遍。</p>
<h3 id="part-17">扩展数据库<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<p>我们将讨论如何缩放两个最重要的表：商家表和地理空间索引表。</p>
<h4 id="商家表怎样分片">商家表怎样分片？<a class="td-heading-self-link" href="#%e5%95%86%e5%ae%b6%e8%a1%a8%e6%80%8e%e6%a0%b7%e5%88%86%e7%89%87" aria-label="链接到此标题"></a>
</h4>
<p>商家表可能大到一台服务器放不下。最简单的办法是按商家 ID 分片。ID 分布均匀时，各分片能分担数据量，按 ID 查详情也比较容易路由和维护。</p>
<h4 id="地理空间索引表怎样组织">地理空间索引表怎样组织？<a class="td-heading-self-link" href="#%e5%9c%b0%e7%90%86%e7%a9%ba%e9%97%b4%e7%b4%a2%e5%bc%95%e8%a1%a8%e6%80%8e%e6%a0%b7%e7%bb%84%e7%bb%87" aria-label="链接到此标题"></a>
</h4>
<p>Geohash 和四叉树都很常用。这里以较容易实现的 Geohash 为例，看看同一网格里的多家商户应该怎样组织。</p>
<ul>
<li><span id="tbl-16-9"></span><strong>方案一（表 9）</strong>　每个 Geohash 占一行，<code>list_of_business_ids</code> 是一个 JSON 数组，同一网格内的所有商家 ID 都放在其中。</li>
<li><span id="tbl-16-10"></span><strong>方案二（表 10）</strong>　每个商家占一行，<code>business_id</code> 只存一个 ID。同一个 Geohash 可以出现在多行中。</li>
</ul>
<p>下方的表 11 展示了方案二的几条记录。</p>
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

<p id="tbl-16-11" class="guide-table-caption"><strong>表 16-11</strong>　地理空间索引表的示例行</p>
<p>这里更适合使用<strong>方案二</strong>。方案一把一整个网格放在同一行，修改商家时先要读出并扫描数组，新增时还要检查是否重复。多个请求同时修改数组，就需要额外协调，避免一个更新覆盖另一个更新。</p>
<p>方案二把 <code>(geohash, business_id)</code> 作为复合键，增删商家时可以直接操作对应记录，应用无须为了维护一份共享数组而给整行加锁。</p>
<h4 id="怎样扩展地理空间索引">怎样扩展地理空间索引？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e6%89%a9%e5%b1%95%e5%9c%b0%e7%90%86%e7%a9%ba%e9%97%b4%e7%b4%a2%e5%bc%95" aria-label="链接到此标题"></a>
</h4>
<p>关于缩放地理空间索引的一个常见错误，就是在不考虑表实际数据大小的情况下，匆忙跳转到分片方案。在我们的案例中，地理空间索引表的完整数据集并不大（四叉树索引仅占用 1.71G 内存，地理哈希索引的存储需求也类似）。整个地理空间索引完全可以轻松地纳入现代数据库服务器的工作集。然而，根据读取请求量的不同，单个数据库服务器可能没有足够的 CPU 或网络带宽来处理所有读取请求。如果是这样，就需要将读取负载分散到多个数据库服务器之间。</p>
<p>关于分担关系型数据库服务器负载，有两种通用方法。我们可以添加读取副本，或者对数据库进行分片。</p>
<p>许多工程师喜欢在面试时谈论分片。不过，它可能不太适合用在地理哈希表上，因为分片比较复杂。例如，分片逻辑必须添加到应用层。有时，分片是唯一的选择。不过在这种情况下，所有内容都可以放在数据库服务器的工作集内，因此没有强烈的技术理由需要在多个服务器之间分片数据。</p>
<p>在这种情况下，更好的做法是设置一系列读取副本来帮助处理读取负载。这种方法更易于开发和维护。因此，建议通过副本缩放地理空间索引表。</p>
<h3 id="part-18">还需要单独加一层缓存吗？<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p>在引入缓存前，先问一个问题。现在的查询究竟慢在哪里？即使请求很多，常用的数据也可能完全放得进数据库服务器的内存。如果查询没有受磁盘 I/O 限制，直接查询数据库的速度就可能已经接近访问内存缓存。</p>
<p>如果瓶颈确实是读取吞吐量，还可以增加只读副本。因此，面试时应先比较基准测试结果和成本。确认缓存确实能满足业务需要后，再考虑选什么键、存什么值。</p>
<h4 id="直接用经纬度作为缓存键合适吗">直接用经纬度作为缓存键合适吗？<a class="td-heading-self-link" href="#%e7%9b%b4%e6%8e%a5%e7%94%a8%e7%bb%8f%e7%ba%ac%e5%ba%a6%e4%bd%9c%e4%b8%ba%e7%bc%93%e5%ad%98%e9%94%ae%e5%90%88%e9%80%82%e5%90%97" aria-label="链接到此标题"></a>
</h4>
<p>最直观的缓存键选择是用户的位置坐标（纬度和经度）。不过，这个选择存在一些问题：</p>
<ul>
<li>
<p>手机返回的位置坐标并不准确，因为它们只是最佳估计<a href="/design-notes/cases/ch16/#ref-32">[32]</a>。即使你不移动，每次用手机获取坐标时，结果也可能略有不同。</p>
</li>
<li>
<p>用户可以从一个地点移动到另一个位置，导致位置坐标略有变化。对大多数应用来说，这种变化并不具有意义。</p>
</li>
</ul>
<p>因此，位置坐标并不是一个好的缓存键。理想情况下，位置的微小变化仍应映射到同一个缓存键。前面提到的Geohash/四叉树解决方案很好地解决了这个问题，因为网格内的所有商家都映射到同一个地理哈希。</p>
<h4 id="哪些数据值得缓存">哪些数据值得缓存？<a class="td-heading-self-link" href="#%e5%93%aa%e4%ba%9b%e6%95%b0%e6%8d%ae%e5%80%bc%e5%be%97%e7%bc%93%e5%ad%98" aria-label="链接到此标题"></a>
</h4>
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

<p id="tbl-16-12" class="guide-table-caption"><strong>表 16-12</strong>　缓存中的键值对</p>
<h4 id="第一类网格内的商家-id-列表">第一类　网格内的商家 ID 列表<a class="td-heading-self-link" href="#%e7%ac%ac%e4%b8%80%e7%b1%bb%e7%bd%91%e6%a0%bc%e5%86%85%e7%9a%84%e5%95%86%e5%ae%b6-id-%e5%88%97%e8%a1%a8" aria-label="链接到此标题"></a>
</h4>
<p>由于业务数据相对稳定，我们会预先计算给定地理哈希的业务 ID 列表，并将其存储在像 Redis 这样的键值存储中。让我们来看一个具体例子，如何让附近商家启用缓存功能。</p>
<ul>
<li>获取给定地理哈希的商家 ID 列表。</li>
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
<p>商家新增、修改或删除资料时，先更新数据库，再让对应的缓存失效。写入量相对小，使用 Geohash 定位相关记录后，不必在应用中锁住整个网格来修改 ID 数组。</p>
<p>按照表 5，500 米对应长度 6，1 公里和 2 公里对应长度 5，5 公里对应长度 4。界面上的 20 公里选项也使用长度 4。因此，Redis 只需维护 <code>geohash_4</code>、<code>geohash_5</code> 和 <code>geohash_6</code> 三种精度的商家列表。</p>
<p>每家商户在每种精度下只属于一个网格。按 2 亿家商户、每个 ID 占 8 字节计算，三种精度下，ID 本身需要 <strong>8 × 2 亿 × 3 ≈ 4.8 GB</strong>，粗略记作 5 GB。这个估算忽略键、数据结构和副本的额外开销。仅从数据量看，缓存这些列表是可行的。</p>
<p>从容量看，单台现代 Redis 服务器就有可能装下这些数据。为了提高可用性、减少跨洲访问的延迟，可以在全球多个区域部署 Redis 集群，各自保存一份相同的数据。这就是<a href="/design-notes/cases/ch16/#fig-16-21">图 16-21</a> 中的 Geohash 缓存。</p>
<h4 id="第二类展示页面需要的商家资料">第二类　展示页面需要的商家资料<a class="td-heading-self-link" href="#%e7%ac%ac%e4%ba%8c%e7%b1%bb%e5%b1%95%e7%a4%ba%e9%a1%b5%e9%9d%a2%e9%9c%80%e8%a6%81%e7%9a%84%e5%95%86%e5%ae%b6%e8%b5%84%e6%96%99" aria-label="链接到此标题"></a>
</h4>
<p>商家详情缓存使用 <code>business_id</code> 作为键，值是包含商家名称、地址、图片 URL 等信息的对象。在<a href="/design-notes/cases/ch16/#fig-16-21">图 16-21</a> 里，这一层叫作“商家信息”。第一类缓存让我们知道有哪些店，第二类缓存才能把这些店展示给用户。</p>
<h3 id="part-19">在不同区域和可用区部署服务<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch16/#fig-16-20">图 16-20</a> 展示了多个区域和可用区的部署方式，完整系统见<a href="/design-notes/cases/ch16/#fig-16-21">图 16-21</a>。这样安排有三个实际好处。</p>
<ol>
<li><strong>缩短访问距离。</strong> 美国西部的用户连接当地数据中心，欧洲用户也可以就近访问欧洲的数据中心。</li>
<li><strong>按人口和流量分配容量。</strong> 日本和韩国等地区人口密度高，可分别部署服务，并在一个区域内使用多个可用区分散高峰压力。</li>
<li><strong>满足数据隐私要求。</strong> 当当地法规要求在境内存储和处理数据时，可以在当地部署区域，并通过 DNS 路由把相应请求送到这个区域。</li>
</ol>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-20" data-td-book-kind="fig" data-td-book-num="16-20"><img src="./fig-16-20.webp" alt="把附近搜索服务部署到靠近用户的区域" width="1201" height="633" style="width:min(100%,1201px);aspect-ratio:1201/633" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-20</span> <span class="td-fig-caption">把附近搜索服务部署到靠近用户的区域</span></figcaption></figure>
<h4 id="怎样筛选营业中的餐馆">怎样筛选营业中的餐馆？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e7%ad%9b%e9%80%89%e8%90%a5%e4%b8%9a%e4%b8%ad%e7%9a%84%e9%a4%90%e9%a6%86" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>面试官</strong>　如果只看正在营业的商家，或者只看餐馆，应该在哪里筛选？</p>
<p><strong>候选人</strong>　可以先通过 Geohash 或四叉树把搜索范围缩小到几个网格，拿到候选商家 ID，然后用 ID 查出完整资料。假设商家表中保存了营业时间和商家类型，就可以用这些字段判断哪些店现在开门、哪些属于餐馆。</p>
</blockquote>
<p>例如，用户选择“正在营业的餐馆”，附近仍在营业的书店会被类型条件排除，已经打烊的餐馆则会被时间条件排除。先缩小候选集，再补齐资料，筛选时就不用逐个检查整座城市的商家。</p>
<h3 id="part-20">完整架构中，两条查询路径怎样配合？<a class="td-heading-self-link" href="#part-20" aria-label="链接到此标题"></a>
</h3>
<p>将所有内容整合起来，我们得出以下设计图。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-16-21" data-td-book-kind="fig" data-td-book-num="16-21"><img src="./fig-16-21.webp" alt="从检索网格、读取商家资料到返回搜索结果" width="2313" height="1641" style="width:min(100%,2313px);aspect-ratio:2313/1641" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-21</span> <span class="td-fig-caption">从检索网格、读取商家资料到返回搜索结果</span></figcaption></figure>
<p><strong>先在地图上缩小范围。</strong> 一次半径搜索会查多个网格，网格缓存只交回商家 ID。此时还不确定店铺是否真的在 500 米以内。</p>
<figure id="fig-16-21a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-21a">
  <img src="/design-notes/cases/ch16/fig-16-21a.svg" style="aspect-ratio:auto 540 / 180" alt="第一轮按网格找候选，只取商家 ID。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-21a</span> <span class="td-fig-caption">第一轮按网格找候选，只取商家 ID。</span></figcaption>
</figure><p><strong>再把候选变成结果。</strong> 拿到坐标、营业时间和商家类型后，LBS 才能判断哪些店符合条件。列表页只显示筛选和排序后的商家。</p>
<figure id="fig-16-21b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="16-21b">
  <img src="/design-notes/cases/ch16/fig-16-21b.svg" style="aspect-ratio:auto 540 / 180" alt="第二轮按 ID 补齐商家资料，再按实际距离和条件筛选。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-21b</span> <span class="td-fig-caption">第二轮按 ID 补齐商家资料，再按实际距离和条件筛选。</span></figcaption>
</figure><h4 id="在-500-米范围内找一家餐馆">在 500 米范围内找一家餐馆<a class="td-heading-self-link" href="#%e5%9c%a8-500-%e7%b1%b3%e8%8c%83%e5%9b%b4%e5%86%85%e6%89%be%e4%b8%80%e5%ae%b6%e9%a4%90%e9%a6%86" aria-label="链接到此标题"></a>
</h4>
<p><strong>先确定位置和范围。</strong> 用户在 Yelp 上搜索 500 米内的餐馆。客户端把纬度 <code>37.776720</code>、经度 <code>-122.416730</code> 和半径 500 米交给负载均衡器，由它把请求发给 LBS。根据表 5，LBS 选择长度为 6 的 Geohash。</p>
<p><strong>再查网格，收集候选 ID。</strong> LBS 计算当前位置的编码和周边 8 个邻格的编码，组成 <code>list_of_geohashes</code>。列表中既有 <code>my_geohash</code>，也有从 <code>neighbor1_geohash</code> 到 <code>neighbor8_geohash</code> 的八个相邻编码。LBS 可以并行查询 Geohash 对应的 Redis 缓存，取出各网格中的商家 ID，减少串行等待。</p>
<p><strong>最后补齐资料，计算实际距离。</strong> 根据这批 ID，LBS 从商家信息 Redis 缓存取回每家店的详细资料。它计算商家和用户的距离，去掉范围外及类型不符的结果，再排序并返回给客户端。这样，即使一家餐馆恰好位于相邻网格，也有机会出现在列表里。</p>
<h4 id="查看和维护某一家商户的资料">查看和维护某一家商户的资料<a class="td-heading-self-link" href="#%e6%9f%a5%e7%9c%8b%e5%92%8c%e7%bb%b4%e6%8a%a4%e6%9f%90%e4%b8%80%e5%ae%b6%e5%95%86%e6%88%b7%e7%9a%84%e8%b5%84%e6%96%99" aria-label="链接到此标题"></a>
</h4>
<p>用户点开其中一家店后，请求转到独立的商家服务。它先按商家 ID 查商家信息缓存，命中就直接返回。没命中时再访问数据库集群，并把查到的资料写回 Redis，供下次查询复用。</p>
<p>新增、修改和删除商家也经由商家服务处理。按照前面约定的生效时间，新登记或更新的资料可以由夜间任务刷新到缓存，第二天供用户查询。</p>
<h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>本章的附近搜索是一种典型的基于位置的服务。我们从最直观的二维范围搜索开始，先把地图均匀切成网格，再比较 Geohash、四叉树和 Google S2 这几种实际系统常用的空间索引。最后选用 Geohash，把“附近有哪些商家”转换成一组可以快速查询的网格编码。</p>
<p>在深入分析中，我们讨论了缓存为何有效降低延迟、应缓存的内容以及如何利用缓存快速检索附近的商家。我们还讨论了如何通过复制和分片来扩展数据库。</p>
<p>随后，我们考虑在不同区域和可用区部署 LBS，以提升可用性，让用户在物理上更接近服务器，并更好地遵守当地隐私法规。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-21">章节概要<a class="td-heading-self-link" href="#part-21" aria-label="链接到此标题"></a>
</h2>
<figure class="case-diagram word-group branches" id="fig-16-22" data-td-book-kind="fig" data-td-book-num="16-22"><div class="tree-master"><img src="./fig-16-22.webp" alt="附近地点搜索的设计树，从查询范围到多区域部署" width="564" height="859" style="width:min(100%,564px);aspect-ratio:564/859" data-td-image-zoom loading="lazy" decoding="async"></div><div class="word-parts"><figure class="case-diagram word-panel" id="fig-16-22a"><img src="./fig-16-22a.webp" alt="第一步　界定附近搜索的范围" width="391" height="215" style="width:min(100%,391px);aspect-ratio:391/215" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-22a</span> <span class="td-fig-caption">第一步　界定附近搜索的范围</span></figcaption><p>用户需要搜索附近商家、查看详情，商家还要能增删改资料。搜索设计要同时满足低延迟、位置隐私和约每秒 5,000 次查询的要求。</p></figure><figure class="case-diagram word-panel" id="fig-16-22b"><img src="./fig-16-22b.webp" alt="第二步　从接口走向空间索引" width="391" height="411" style="width:min(100%,391px);aspect-ratio:391/411" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-22b</span> <span class="td-fig-caption">第二步　从接口走向空间索引</span></figcaption><p>先定搜索接口、商家接口和分页方式，再按读写比例设计表结构和服务分工。沿算法分支依次看二维搜索、均匀网格、Geohash、四叉树与 Google S2，最后比较 Geohash 和四叉树。</p></figure><figure class="case-diagram word-panel" id="fig-16-22c"><img src="./fig-16-22c.webp" alt="第三步　让查询路径适应请求量" width="391" height="247" style="width:min(100%,391px);aspect-ratio:391/247" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-22c</span> <span class="td-fig-caption">第三步　让查询路径适应请求量</span></figcaption><p>分别扩展商家表和地理空间索引表，再决定缓存键与缓存内容。将服务放到多个区域和可用区，按真实距离过滤候选商家，对照最终架构走完一次查询。</p></figure><figure class="case-diagram word-panel" id="fig-16-22d"><img src="./fig-16-22d.webp" alt="第四步　回顾设计取舍" width="141" height="42" style="width:min(100%,141px);aspect-ratio:141/42" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 16-22d</span> <span class="td-fig-caption">第四步　回顾设计取舍</span></figcaption><p>从用户位置出发，说明为什么要先缩小候选范围，再读取详情并做精确过滤。</p></figure></div><figcaption><span class="td-fig-label">图 16-22</span> <span class="td-fig-caption">附近地点搜索的设计树，从查询范围到多区域部署</span></figcaption></figure>
<h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Yelp 本地商家搜索<a href="https://www.yelp.com/" target="_blank" rel="noopener noreferrer">https://www.yelp.com/</a></div></li>
<li id="ref-2"><span>[2]</span><div>Stamen Design 地图瓦片<a href="http://maps.stamen.com/" target="_blank" rel="noopener noreferrer">http://maps.stamen.com/</a></div></li>
<li id="ref-3"><span>[3]</span><div>OpenStreetMap 开放地图数据<a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">https://www.openstreetmap.org</a></div></li>
<li id="ref-4"><span>[4]</span><div>欧盟《通用数据保护条例》<a href="https://en.wikipedia.org/wiki/General_Data_Protection_Regulation" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/General_Data_Protection_Regulation</a></div></li>
<li id="ref-5"><span>[5]</span><div>《加州消费者隐私法》<a href="https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act</a></div></li>
<li id="ref-6"><span>[6]</span><div>REST API 中的分页<a href="https://developer.atlassian.com/server/confluence/pagination-in-the-rest-api/" target="_blank" rel="noopener noreferrer">https://developer.atlassian.com/server/confluence/pagination-in-the-rest-api/</a></div></li>
<li id="ref-7"><span>[7]</span><div>Google Places 地点搜索接口<a href="https://developers.google.com/maps/documentation/places/web-service/search" target="_blank" rel="noopener noreferrer">https://developers.google.com/maps/documentation/places/web-service/search</a></div></li>
<li id="ref-8"><span>[8]</span><div>Yelp 预订接口<a href="https://docs.developer.yelp.com/docs/reservation" target="_blank" rel="noopener noreferrer">https://docs.developer.yelp.com/docs/reservation</a></div></li>
<li id="ref-9"><span>[9]</span><div>AWS 区域和可用区<a href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html" target="_blank" rel="noopener noreferrer">https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html</a></div></li>
<li id="ref-10"><span>[10]</span><div>Redis GEOHASH 命令<a href="https://redis.io/commands/GEOHASH" target="_blank" rel="noopener noreferrer">https://redis.io/commands/GEOHASH</a></div></li>
<li id="ref-11"><span>[11]</span><div>PostGIS 空间数据库扩展<a href="https://postgis.net/" target="_blank" rel="noopener noreferrer">https://postgis.net/</a></div></li>
<li id="ref-12"><span>[12]</span><div>按笛卡尔坐标分层建立空间索引<a href="http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html" target="_blank" rel="noopener noreferrer">http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html</a></div></li>
<li id="ref-13"><span>[13]</span><div>R 树空间索引<a href="https://en.wikipedia.org/wiki/R-tree" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/R-tree</a></div></li>
<li id="ref-14"><span>[14]</span><div>地理坐标系下的世界地图<a href="https://bit.ly/3DsjAwg" target="_blank" rel="noopener noreferrer">https://bit.ly/3DsjAwg</a></div></li>
<li id="ref-15"><span>[15]</span><div>Base32 编码<a href="https://en.wikipedia.org/wiki/Base32" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Base32</a></div></li>
<li id="ref-16"><span>[16]</span><div>Geohash 网格聚合<a href="https://bit.ly/3kKl4e6" target="_blank" rel="noopener noreferrer">https://bit.ly/3kKl4e6</a></div></li>
<li id="ref-17"><span>[17]</span><div>Geohash 地理编码<a href="https://www.movable-type.co.uk/scripts/geohash.html" target="_blank" rel="noopener noreferrer">https://www.movable-type.co.uk/scripts/geohash.html</a></div></li>
<li id="ref-18"><span>[18]</span><div>四叉树的基本结构<a href="https://en.wikipedia.org/wiki/Quadtree" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Quadtree</a></div></li>
<li id="ref-19"><span>[19]</span><div>树中叶节点数量的计算<a href="https://stackoverflow.com/questions/35976444/how-many-leaves-has-a-quadtree" target="_blank" rel="noopener noreferrer">https://stackoverflow.com/questions/35976444/how-many-leaves-has-a-quadtree</a></div></li>
<li id="ref-20"><span>[20]</span><div>蓝绿部署<a href="https://martinfowler.com/bliki/BlueGreenDeployment.html" target="_blank" rel="noopener noreferrer">https://martinfowler.com/bliki/BlueGreenDeployment.html</a></div></li>
<li id="ref-21"><span>[21]</span><div>Yext 的地图与位置搜索<a href="https://www.yext.com/platform/features/maps-and-location-support" target="_blank" rel="noopener noreferrer">https://www.yext.com/platform/features/maps-and-location-support</a></div></li>
<li id="ref-22"><span>[22]</span><div>Google S2 几何库<a href="http://s2geometry.io/" target="_blank" rel="noopener noreferrer">http://s2geometry.io/</a></div></li>
<li id="ref-23"><span>[23]</span><div>希尔伯特曲线<a href="https://en.wikipedia.org/wiki/Hilbert_curve" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Hilbert_curve</a></div></li>
<li id="ref-24"><span>[24]</span><div>希尔伯特曲线的映射演示<a href="http://bit-player.org/extras/hilbert/hilbert-mapping.html" target="_blank" rel="noopener noreferrer">http://bit-player.org/extras/hilbert/hilbert-mapping.html</a></div></li>
<li id="ref-25"><span>[25]</span><div>地理围栏<a href="https://en.wikipedia.org/wiki/Geo-fence" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Geo-fence</a></div></li>
<li id="ref-26"><span>[26]</span><div>用网格覆盖指定区域<a href="http://s2geometry.io/devguide/s2cell_hierarchy" target="_blank" rel="noopener noreferrer">http://s2geometry.io/devguide/s2cell_hierarchy</a></div></li>
<li id="ref-27"><span>[27]</span><div>Bing 地图<a href="https://bit.ly/30ytSfG" target="_blank" rel="noopener noreferrer">https://bit.ly/30ytSfG</a></div></li>
<li id="ref-28"><span>[28]</span><div>MongoDB 地理空间查询<a href="https://docs.mongodb.com/manual/tutorial/build-a-2d-index/" target="_blank" rel="noopener noreferrer">https://docs.mongodb.com/manual/tutorial/build-a-2d-index/</a></div></li>
<li id="ref-29"><span>[29]</span><div>地理空间索引的实现<a href="https://www.youtube.com/watch?v=cSFWlF96Sds&amp;t=2155s" target="_blank" rel="noopener noreferrer">https://www.youtube.com/watch?v=cSFWlF96Sds&amp;t=2155s</a></div></li>
<li id="ref-30"><span>[30]</span><div>地理形状数据类型<a href="https://www.elastic.co/guide/en/elasticsearch/reference/1.6/mapping-geo-shape-type.html" target="_blank" rel="noopener noreferrer">https://www.elastic.co/guide/en/elasticsearch/reference/1.6/mapping-geo-shape-type.html</a></div></li>
<li id="ref-31"><span>[31]</span><div>按地理区域分片的推荐系统<a href="https://medium.com/tinder-engineering/geosharded-recommendations-part-1-sharding-approach-d5d54e0ec77a" target="_blank" rel="noopener noreferrer">https://medium.com/tinder-engineering/geosharded-recommendations-part-1-sharding-approach-d5d54e0ec77a</a></div></li>
<li id="ref-32"><span>[32]</span><div>Android 获取最近一次已知位置<a href="https://developer.android.com/training/location/retrieve-current#Challenges" target="_blank" rel="noopener noreferrer">https://developer.android.com/training/location/retrieve-current#Challenges</a></div></li>
</ol>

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
