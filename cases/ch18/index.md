# 第 18 章 · 设计 Google 地图
# 第 18 章 · 设计 Google 地图
[ByteByteGo · Google Maps](https://bytebytego.com/courses/system-design-interview/google-maps)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">地图会为用户做什么？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>在本章中，我们将设计一个简单的 Google 地图版本。在进入系统设计之前，让我们先了解一下 Google 地图。谷歌于 2005 年启动了 Google 地图项目，并开发了网络地图服务。它提供诸如卫星影像、街道地图、实时交通状况和路线规划等多种服务<a href="/design-notes/cases/ch18/#ref-1">[1]</a>。</p>
<p>Google 地图帮助人们查找路线并导航到目的地。按本章引用的 2021 年 3 月数据，Google 地图有 10 亿日活跃用户，覆盖全球 99% 的区域，每天更新 2,500 万次位置信息 <a href="/design-notes/cases/ch18/#ref-2">[2]</a>。这样复杂的产品需要先明确设计范围。本章地图瓦片来自 Stamen Design <a href="/design-notes/cases/ch18/#ref-3">[3]</a>，数据来自 OpenStreetMap <a href="/design-notes/cases/ch18/#ref-4">[4]</a>。</p>
<h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>面试官与候选人之间的互动可能如下：</p>
<h4 id="规模功能与数据来源">规模、功能与数据来源<a class="td-heading-self-link" href="#%e8%a7%84%e6%a8%a1%e5%8a%9f%e8%83%bd%e4%b8%8e%e6%95%b0%e6%8d%ae%e6%9d%a5%e6%ba%90" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　预计有多少日活跃用户？</p>
<p><strong>面试官</strong>　按 10 亿日活跃用户来设计。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　路线查询、导航、预计到达时间（ETA）这些功能里，应该把重点放在哪里？</p>
<p><strong>面试官</strong>　先聚焦定位更新、导航、预计到达时间和地图渲染。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　道路数据有多大？可以假设我们能拿到这些数据吗？</p>
<p><strong>面试官</strong>　可以。假设已经从多个来源取得了数 TB 的原始道路数据。</p>
</blockquote>
<h4 id="路线需要考虑哪些因素">路线需要考虑哪些因素？<a class="td-heading-self-link" href="#%e8%b7%af%e7%ba%bf%e9%9c%80%e8%a6%81%e8%80%83%e8%99%91%e5%93%aa%e4%ba%9b%e5%9b%a0%e7%b4%a0" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　系统要把实时路况考虑进去吗？</p>
<p><strong>面试官</strong>　需要，准确估算行程时间离不开交通状况。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　驾车、步行、乘坐公共交通等出行方式都要考虑吗？</p>
<p><strong>面试官</strong>　需要支持不同的出行方式。</p>
</blockquote>
<h4 id="这次面试的范围到哪里为止">这次面试的范围到哪里为止？<a class="td-heading-self-link" href="#%e8%bf%99%e6%ac%a1%e9%9d%a2%e8%af%95%e7%9a%84%e8%8c%83%e5%9b%b4%e5%88%b0%e5%93%aa%e9%87%8c%e4%b8%ba%e6%ad%a2" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　一条路线能否设置多个停靠点？</p>
<p><strong>面试官</strong>　允许用户指定多个站点会很有用，但这次不用把重点放在这里。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　还要展示商家和照片吗？预计会有多少照片？</p>
<p><strong>面试官</strong>　很高兴你考虑到这些问题。这次不用设计这部分。</p>
</blockquote>
<p>在本章的其余部分，我们聚焦于三个关键特征。我们需要支持的主要设备是手机。</p>
<ul>
<li>
<p>用户位置更新。</p>
</li>
<li>
<p>导航服务，包括预计到达时间服务。</p>
</li>
<li>
<p>地图渲染。</p>
</li>
</ul>
<h3 id="part-3">非功能性需求与约束<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<ul>
<li>
<p>准确性：用户不应被错误地指引。</p>
</li>
<li>
<p>流畅导航：在客户端，用户应能体验到非常流畅的地图渲染。</p>
</li>
<li>
<p>数据和电池使用：客户应尽量减少数据和电池的使用。这对移动设备来说非常重要。</p>
</li>
<li>
<p>一般可用性和可扩展性要求。</p>
</li>
</ul>
<p>在开始设计之前，我们将简要介绍一些对设计 Google 地图很有帮助的基本概念和术语。</p>
<h3 id="part-4">地图基础<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<h4 id="用经纬度定位">用经纬度定位<a class="td-heading-self-link" href="#%e7%94%a8%e7%bb%8f%e7%ba%ac%e5%ba%a6%e5%ae%9a%e4%bd%8d" aria-label="链接到此标题"></a>
</h4>
<p>这个世界是一个绕其轴旋转的球体。最上方是北极，最底是南极。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-1" data-td-book-kind="fig" data-td-book-num="18-1"><img src="./fig-18-1.webp" alt="在球面上用纬度和经度确定位置 [5]" width="1400" height="1396" style="width:min(100%,1400px);aspect-ratio:1400/1396" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-1</span> <span class="td-fig-caption">在球面上用纬度和经度确定位置 <a href="#ref-5">[5]</a></span></figcaption></figure>
<p><strong>纬度（Lat）</strong> 表示一个地点向北或向南偏离赤道多远。</p>
<p><strong>经度（Long）</strong> 表示一个地点向东或向西偏离本初子午线多远。</p>
<h4 id="怎样把球面投到平面上">怎样把球面投到平面上？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e6%8a%8a%e7%90%83%e9%9d%a2%e6%8a%95%e5%88%b0%e5%b9%b3%e9%9d%a2%e4%b8%8a" aria-label="链接到此标题"></a>
</h4>
<p>把三维地球表面的点转换到二维平面上的过程称为地图投影。</p>
<p>地图投影有不同的方式，每种都有其优势和局限。几乎所有它们都会扭曲实际几何形状。下面我们可以看到一些例子。</p>
<figure class="case-diagram word-group paired" id="fig-18-2" data-td-book-kind="fig" data-td-book-num="18-2"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-2a"><img src="./fig-18-2a.webp" alt="墨卡托投影 [6]" width="506" height="502" style="width:min(100%,506px);aspect-ratio:506/502" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-2a</span> <span class="td-fig-caption">墨卡托投影 <a href="#ref-6">[6]</a></span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-2b"><img src="./fig-18-2b.webp" alt="皮尔士梅花形投影 [7]" width="506" height="502" style="width:min(100%,506px);aspect-ratio:506/502" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-2b</span> <span class="td-fig-caption">皮尔士梅花形投影 <a href="#ref-7">[7]</a></span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-2c"><img src="./fig-18-2c.webp" alt="高尔–彼得斯投影 [8]" width="506" height="326" style="width:min(100%,506px);aspect-ratio:506/326" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-2c</span> <span class="td-fig-caption">高尔–彼得斯投影 <a href="#ref-8">[8]</a></span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-2d"><img src="./fig-18-2d.webp" alt="温克尔三重投影 [9]" width="506" height="326" style="width:min(100%,506px);aspect-ratio:506/326" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-2d</span> <span class="td-fig-caption">温克尔三重投影 <a href="#ref-9">[9]</a></span></figcaption></figure></div><figcaption><span class="td-fig-label">图 18-2</span> <span class="td-fig-caption">同一世界地图的四种平面投影，注意极区形状和大陆面积的变化</span></figcaption><a class="word-whole" href="./fig-18-2.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<p>Google 地图选择了一个修改版的墨卡托投影，称为 Web Mercator。有关定位系统和投影的更多细节，请参阅<a href="/design-notes/cases/ch18/#ref-5">[5]</a>。</p>
<h4 id="地理编码与反向地理编码">地理编码与反向地理编码<a class="td-heading-self-link" href="#%e5%9c%b0%e7%90%86%e7%bc%96%e7%a0%81%e4%b8%8e%e5%8f%8d%e5%90%91%e5%9c%b0%e7%90%86%e7%bc%96%e7%a0%81" aria-label="链接到此标题"></a>
</h4>
<p>地理编码是将地址转换为地理坐标的过程。例如，“1600 Amphitheatre Parkway， Mountain View， CA”被地理编码为纬度/经度对（纬度 37.423021，经度-122.083739）。</p>
<p>反过来，将纬度/经度对转换为实际可读地址的过程称为反向地理编码。</p>
<p>地理编码的一种方法是插值<a href="/design-notes/cases/ch18/#ref-10">[10]</a>。该方法利用来自不同来源的数据，例如地理信息系统（GIS），将街道网络映射到地理坐标空间。</p>
<h4 id="geohash-如何标记一个区域">Geohash 如何标记一个区域？<a class="td-heading-self-link" href="#geohash-%e5%a6%82%e4%bd%95%e6%a0%87%e8%ae%b0%e4%b8%80%e4%b8%aa%e5%8c%ba%e5%9f%9f" aria-label="链接到此标题"></a>
</h4>
<p>Geohash 是一种编码系统，将地理区域编码为一小串字母和数字。它的核心是将地球描绘为扁平的表面，并递归地将这些网格划分为子网格，这些网格可以是正方形或矩形。我们用一串从 0 到 3 的数字来表示每个网格，这些数字是递归生成的。</p>
<p>假设初始扁平表面尺寸为 20,000 km × 10,000 km。第一阶段结束后，我们将有 4 个网格，尺寸分别为 10,000 公里×5,000 公里。我们将它们表示为 00、01、10 和 11，如<a href="/design-notes/cases/ch18/#fig-18-3">图 18-3</a> 所示。我们进一步将每个网格划分为 4 个网格，并采用相同的命名策略。每个子网格现为 5,000 公里×2,500 公里。我们递归地分割这些网格，直到每个网格达到某个大小阈值。</p>
<figure class="case-diagram word-group triptych" id="fig-18-3" data-td-book-kind="fig" data-td-book-num="18-3"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-3a"><img src="./fig-18-3a.webp" alt="首轮划分，2 位编码" width="336" height="325" style="width:min(100%,336px);aspect-ratio:336/325" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-3a</span> <span class="td-fig-caption">首轮划分，2 位编码</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-3b"><img src="./fig-18-3b.webp" alt="第二轮划分，4 位编码" width="629" height="627" style="width:min(100%,629px);aspect-ratio:629/627" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-3b</span> <span class="td-fig-caption">第二轮划分，4 位编码</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-3c"><img src="./fig-18-3c.webp" alt="第三轮划分，6 位编码" width="1225" height="1264" style="width:min(100%,1225px);aspect-ratio:1225/1264" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-3c</span> <span class="td-fig-caption">第三轮划分，6 位编码</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 18-3</span> <span class="td-fig-caption">Geohash 逐级细分，编码前缀指向共同的上层区域</span></figcaption><a class="word-whole" href="./fig-18-3.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<p>Geohash 有多种用途，本例用它划分地图瓦片。编码原理和好处见参考资料 <a href="/design-notes/cases/ch18/#ref-11">[11]</a>。</p>
<h4 id="地图怎样分块渲染">地图怎样分块渲染？<a class="td-heading-self-link" href="#%e5%9c%b0%e5%9b%be%e6%80%8e%e6%a0%b7%e5%88%86%e5%9d%97%e6%b8%b2%e6%9f%93" aria-label="链接到此标题"></a>
</h4>
<p>这里只介绍地图渲染的基础。关键是将世界地图拆成小块，每一块称作一张瓦片。客户端只下载当前区域需要的瓦片，再像拼马赛克一样把它们拼成用户眼前的地图。</p>
<p>每个缩放级别都有自己的一套瓦片。客户端根据地图视口的缩放级别选择合适的分辨率，在细节和带宽之间取得平衡。例如，当视野缩小到能看到整个世界时，下载数十万张街道级图片只会浪费带宽。在最低缩放级别，一张 256 × 256 像素的瓦片就能表示整幅世界地图。</p>
<h3 id="part-5">把道路数据转换为可搜索的图<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>多数路线规划算法都是 Dijkstra 算法或 A* 寻路算法的变体。具体选哪一种是个复杂的话题，这里只关注它们共同使用的数据结构。<a href="/design-notes/cases/ch18/#fig-18-4">图 18-4</a> 中，每个路口是一个节点，连接路口的路段是一条边，这些点和边共同构成一张图。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-4" data-td-book-kind="fig" data-td-book-num="18-4"><img src="./fig-18-4.webp" alt="把道路交叉口抽象成节点，把路段抽象成边" width="1089" height="495" style="width:min(100%,1089px);aspect-ratio:1089/495" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-4</span> <span class="td-fig-caption">把道路交叉口抽象成节点，把路段抽象成边</span></figcaption></figure>
<p>寻路的开销与图的大小密切相关。如果把全球道路都放到一张图里，既占用大量内存，也很难高效搜索。因此需要把这张图拆成大小可控的单元。</p>
<p>可以沿用渲染地图时的分块思路，用类似 Geohash 的办法把世界划成小网格，再把各格内的路口与路段转换成小型图。这种保存局部路网的网格称为<strong>路由瓦片</strong>。每块瓦片还会记录相连的其他瓦片。搜索跨过边界时，算法沿这些引用加载下一块，把局部道路拼成一张更大的图。</p>
<p>通过将道路网络拆分为可按需加载的路由瓦片，路由算法可以通过一次只占用少量路由瓦片，并且仅在需要时加载额外瓦片，从而显著减少内存消耗并提升寻路性能。</p>
<figure class="case-diagram word-group triptych" id="fig-18-5" data-td-book-kind="fig" data-td-book-num="18-5"><div class="street-master"><img src="./fig-18-5.webp" alt="一条道路如何跨越三块相邻的路由瓦片" width="1066" height="487" style="width:min(100%,1066px);aspect-ratio:1066/487" data-td-image-zoom loading="lazy" decoding="async"></div><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-5a"><img src="./fig-18-5a.webp" alt="西侧瓦片，路段穿过东边界" width="280" height="292" style="width:min(100%,280px);aspect-ratio:280/292" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-5a</span> <span class="td-fig-caption">西侧瓦片，路段穿过东边界</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-5b"><img src="./fig-18-5b.webp" alt="中间瓦片，连接两侧路网" width="279" height="292" style="width:min(100%,279px);aspect-ratio:279/292" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-5b</span> <span class="td-fig-caption">中间瓦片，连接两侧路网</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-5c"><img src="./fig-18-5c.webp" alt="东侧瓦片，从边界继续寻路" width="278" height="292" style="width:min(100%,278px);aspect-ratio:278/292" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-5c</span> <span class="td-fig-caption">东侧瓦片，从边界继续寻路</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 18-5</span> <span class="td-fig-caption">一条道路如何跨越三块相邻的路由瓦片</span></figcaption></figure>
<blockquote>
<p><a href="/design-notes/cases/ch18/#fig-18-5">图 18-5</a> 中的路由瓦片和显示地图的瓦片都覆盖一个地理区域。区别在于文件里装的内容。供人查看的地图瓦片是 PNG 图片，供算法寻路的路由瓦片是保存区域道路数据的二进制文件。</p>
</blockquote>
<h3 id="part-6">为什么要用分层的路由瓦片？<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>规划长距离路线时，细节过多也会拖慢搜索。比如规划一条横跨全国的路线，如果始终按街道级别加载瓦片，拼起来的路网可能过大，占用过多内存。</p>
<p>常用的路网可以分为三个层级。最细的一层用小瓦片记录本地道路。中间一层扩大覆盖范围，保留连接不同城区的主干道。最粗的一层用大瓦片覆盖广阔地区，只保留连接城市和州的主要高速公路。</p>
<p>不同层级之间也有边相连。例如，从街道 A 经匝道驶入高速公路 F，小瓦片中表示街道 A 的节点就会指向大瓦片中的高速公路 F。<a href="/design-notes/cases/ch18/#fig-18-6">图 18-6</a> 展示了这些覆盖范围如何嵌套。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-6" data-td-book-kind="fig" data-td-book-num="18-6"><img src="./fig-18-6.webp" alt="以纽约为例，不同层级的路由瓦片覆盖不同范围" width="2000" height="2000" style="width:min(100%,2000px);aspect-ratio:2000/2000" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-6</span> <span class="td-fig-caption">以纽约为例，不同层级的路由瓦片覆盖不同范围</span></figcaption></figure>
<h3 id="part-7">粗略估算<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>既然我们已经了解了基础知识，让我们做一个粗略估计。由于设计重点是移动，数据使用量和电池消耗是两个重要因素。</p>
<p>在深入估算之前，先来看看一些英制/公制换算值供参考。</p>
<ul>
<li>
<p>1 英尺 = 0.3048 米</p>
</li>
<li>
<p>1 公里（km）= 0.6214 英里</p>
</li>
<li>
<p>1 km = 1,000 米</p>
</li>
</ul>
<h4 id="存储需求">存储需求<a class="td-heading-self-link" href="#%e5%ad%98%e5%82%a8%e9%9c%80%e6%b1%82" aria-label="链接到此标题"></a>
</h4>
<p>我们需要存储三种类型的数据。</p>
<ul>
<li>
<p>世界地图：详细计算结果如下所示。</p>
</li>
<li>
<p>元数据：鉴于每个地图瓦片的元数据大小可能微不足道，我们可以在计算中跳过元数据。</p>
</li>
<li>
<p>道路信息。面试官给出的原始路网有数 TB。将这些外部数据转换成路由瓦片后，预计仍在 TB 量级。</p>
</li>
</ul>
<h4 id="各个缩放级别的世界地图">各个缩放级别的世界地图<a class="td-heading-self-link" href="#%e5%90%84%e4%b8%aa%e7%bc%a9%e6%94%be%e7%ba%a7%e5%88%ab%e7%9a%84%e4%b8%96%e7%95%8c%e5%9c%b0%e5%9b%be" aria-label="链接到此标题"></a>
</h4>
<p>前面介绍地图分块时提到，每个缩放级别都有一套瓦片。先看存储需求最大的第 21 级。<a href="/design-notes/cases/ch18/#tbl-18-1">表 18-1</a> 给出的瓦片总数是 4,398,046,511,104，约 4.4 万亿张。如果每张都是 256 × 256 像素、平均占用 100 KB 的压缩 PNG 图片，这一级就需要约 4.4 万亿 × 100 KB = <strong>440 PB</strong>。</p>
<p>在<a href="/design-notes/cases/ch18/#tbl-18-1">表 18-1</a> 中，我们展示了每个缩放级别下方块数量的进度。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">缩放级别</th>
      <th scope="col" style="text-align: left">瓦片数量</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">0</td>
      <td style="text-align: left">1</td>
    </tr>
    <tr>
      <td style="text-align: left">1</td>
      <td style="text-align: left">4</td>
    </tr>
    <tr>
      <td style="text-align: left">2</td>
      <td style="text-align: left">16</td>
    </tr>
    <tr>
      <td style="text-align: left">3</td>
      <td style="text-align: left">64</td>
    </tr>
    <tr>
      <td style="text-align: left">4</td>
      <td style="text-align: left">256</td>
    </tr>
    <tr>
      <td style="text-align: left">5</td>
      <td style="text-align: left">1 024</td>
    </tr>
    <tr>
      <td style="text-align: left">6</td>
      <td style="text-align: left">4 096</td>
    </tr>
    <tr>
      <td style="text-align: left">7</td>
      <td style="text-align: left">16 384</td>
    </tr>
    <tr>
      <td style="text-align: left">8</td>
      <td style="text-align: left">65 536</td>
    </tr>
    <tr>
      <td style="text-align: left">9</td>
      <td style="text-align: left">262 144</td>
    </tr>
    <tr>
      <td style="text-align: left">10</td>
      <td style="text-align: left">1 048 576</td>
    </tr>
    <tr>
      <td style="text-align: left">11</td>
      <td style="text-align: left">4 194 304</td>
    </tr>
    <tr>
      <td style="text-align: left">12</td>
      <td style="text-align: left">16 777 216</td>
    </tr>
    <tr>
      <td style="text-align: left">13</td>
      <td style="text-align: left">67 108 864</td>
    </tr>
    <tr>
      <td style="text-align: left">14</td>
      <td style="text-align: left">268 435 456</td>
    </tr>
    <tr>
      <td style="text-align: left">15</td>
      <td style="text-align: left">1 073 741 824</td>
    </tr>
    <tr>
      <td style="text-align: left">16</td>
      <td style="text-align: left">4 294 967 296</td>
    </tr>
    <tr>
      <td style="text-align: left">17</td>
      <td style="text-align: left">17 179 869 184</td>
    </tr>
    <tr>
      <td style="text-align: left">18</td>
      <td style="text-align: left">68 719 476 736</td>
    </tr>
    <tr>
      <td style="text-align: left">19</td>
      <td style="text-align: left">274 877 906 944</td>
    </tr>
    <tr>
      <td style="text-align: left">20</td>
      <td style="text-align: left">1 099 511 627 776</td>
    </tr>
    <tr>
      <td style="text-align: left">21</td>
      <td style="text-align: left">4 398 046 511 104</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-18-1" class="guide-table-caption"><strong>表 18-1</strong>　缩放级别和地图瓦片总数</p>
<p>不过要记住，全球大约 90%的表面是自然的，而且大多是无人居住的区域，比如海洋、沙漠、湖泊和山脉。由于这些区域作为图像高度可压缩，我们可以保守地将存储估计降低 80%至 90%。这将使存储容量降低到 44 至 88 PB 之间。我们来选一个简单的整数，50 PB。</p>
<p>缩放级别每降低一级，南北和东西方向上的瓦片数量都减半。瓦片总数随之降到上一级的四分之一，存储需求也大致如此。把各级相加得到 50 + 50/4 + 50/16 + 50/64 + … ≈ <strong>67 PB</strong>。这只是一项粗略估算，做系统设计时知道各级地图的图像存储在 100 PB 量级即可。</p>
<h4 id="服务端吞吐量">服务端吞吐量<a class="td-heading-self-link" href="#%e6%9c%8d%e5%8a%a1%e7%ab%af%e5%90%9e%e5%90%90%e9%87%8f" aria-label="链接到此标题"></a>
</h4>
<p>为了估算服务器吞吐量，我们来回顾需要支持的请求类型。请求主要有两种类型。第一个是导航请求。这些数据由客户端发送，用于启动导航会话。第二个是位置更新请求。这些数据由客户端在用户导航会话中移动时发送。下游服务以多种方式使用位置数据。例如，位置数据是实时交通数据的输入之一。我们将在深入设计部分介绍位置数据的使用场景。</p>
<p>现在我们可以分析服务器对导航请求的吞吐量。假设我们有 10 亿 DAU，每个用户每周总共使用 35 分钟的导航。这相当于每周 350 亿分钟，或每天 50 亿分钟。</p>
<p>一种简单的方法是每秒发送 GPS 坐标，这样每天会产生 3000 亿次请求（50 亿分钟 × 60 次），或者 300 万次 QPS（3000 亿次请求 / 10^5 = 300 万次）。不过，客户端可能不需要每秒发送 GPS 更新。我们可以在客户端批量处理这些数据，并以更低频率发送（例如每 15 秒或 30 秒发送一次），以减少写入 QPS。实际频率可能取决于用户移动速度等因素。如果他们被堵在路上，客户端可以减慢 GPS 更新的速度。在我们的设计中，我们假设 GPS 更新是批量处理的，然后每 15 秒发送一次给服务器。采用批量方法后，QPS 减少至 20 万（300 万/15）。</p>
<p>假设峰值 QPS 是平均值的五倍。位置更新的峰值 QPS = 200,000 × 5 = 100 万。</p>
<h2 id="part-8">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h2>
<p>现在我们对 Google 地图有了更多了解，准备提出一个总体设计方案（见<a href="/design-notes/cases/ch18/#fig-18-7">图 18-7</a>）。</p>
<h3 id="part-9">三个功能对应哪些服务？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-7" data-td-book-kind="fig" data-td-book-num="18-7"><img src="./fig-18-7.webp" alt="定位、导航与地图图片分发的三条路径" width="840" height="588" style="width:min(100%,840px);aspect-ratio:840/588" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-7</span> <span class="td-fig-caption">定位、导航与地图图片分发的三条路径</span></figcaption></figure>
<p>总体设计支持三个功能。让我们逐一看看。</p>
<ul>
<li>定位服务记录用户所在的位置。</li>
<li>导航服务计算路线和预计到达时间。</li>
<li>地图渲染负责把所需的地图展示在屏幕上。</li>
</ul>
<h3 id="part-10">定位服务怎样接收批量更新？<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>定位服务负责记录用户的位置更新。架构如<a href="/design-notes/cases/ch18/#fig-18-8">图 18-8</a> 所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-8" data-td-book-kind="fig" data-td-book-num="18-8"><img src="./fig-18-8.webp" alt="定位服务如何保存移动端上报的坐标" width="340" height="598" style="width:min(100%,340px);aspect-ratio:340/598" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-8</span> <span class="td-fig-caption">定位服务如何保存移动端上报的坐标</span></figcaption></figure>
<p>基本设计要求客户端每 t 秒发送一次位置更新，其中 t 是可配置的间隔。定期更新有多种好处。首先，我们可以利用这些位置数据流，随着时间推移改进我们的系统。我们可以利用这些数据监控实时交通，检测新建或封闭道路，并分析用户行为以实现个性化等。其次，我们可以近乎实时地利用位置数据，为用户提供更准确的预计到达时间，并在必要时调整交通路线。</p>
<p>但我们真的需要马上把每个位置更新都发到服务器吗？答案很可能是否定的。位置历史可以放在客户端上缓冲，并以更低频率批量发送到服务器。例如，如<a href="/design-notes/cases/ch18/#fig-18-9">图 18-9</a> 所示，位置更新每秒记录一次，但仅作为每 15 秒批次发送到服务器。这大大减少了所有客户端发送的总更新流量。</p>
<figure class="case-diagram word-group triptych" id="fig-18-9" data-td-book-kind="fig" data-td-book-num="18-9"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-9a"><img src="./fig-18-9a.webp" alt="第 1 批，位置 1 至 15" width="323" height="210" style="width:min(100%,323px);aspect-ratio:323/210" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-9a</span> <span class="td-fig-caption">第 1 批，位置 1 至 15</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-9b"><img src="./fig-18-9b.webp" alt="第 2 批，位置 16 至 30" width="323" height="210" style="width:min(100%,323px);aspect-ratio:323/210" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-9b</span> <span class="td-fig-caption">第 2 批，位置 16 至 30</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-9c"><img src="./fig-18-9c.webp" alt="第 3 批，位置 31 至 45" width="324" height="210" style="width:min(100%,324px);aspect-ratio:324/210" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-9c</span> <span class="td-fig-caption">第 3 批，位置 31 至 45</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 18-9</span> <span class="td-fig-caption">客户端每秒采样，按 15 秒一个批次上报位置</span></figcaption><a class="word-whole" href="./fig-18-9.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<p>对于像 Google 地图这样的系统，即使位置更新是批量进行的，写入量依然非常高。我们需要一个针对高写入量优化且高度可扩展的数据库，比如 Cassandra。我们可能还需要使用像 Kafka 这样的流处理引擎记录位置数据，以便进一步处理。我们在深度分析部分对此进行了详细讨论。</p>
<p>哪种通信协议可能适合这里？带有 keep-alive 选项 <a href="/design-notes/cases/ch18/#ref-12">[12]</a> 的 HTTP 是一个不错的选择，因为它非常高效。HTTP 请求可能如下所示：</p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="4">
  <div class="td-code__viewport" id="td-code-6229f720-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">POST /v1/locations
</span></span><span class="line"><span class="cl">
</span></span><span class="line"><span class="cl">Parameters
</span></span><span class="line"><span class="cl">  locs: JSON encoded array of (latitude, longitude, timestamp) tuples.</span></span></code></pre></div></div>
</div>
<h3 id="part-11">导航服务的请求和响应<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>该组件负责找到一条从 A 点到 B 点的较快路线。我们可以容忍一定程度的延迟。经过计算的路线不必是最快的，但准确性至关重要。</p>
<p>回看<a href="/design-notes/cases/ch18/#fig-18-7">图 18-7</a> 的总体架构，客户端经负载均衡器向导航服务发送 HTTP 请求，起点和目的地作为参数传入。<a href="/design-notes/cases/ch18/#fig-18-8">图 18-8</a> 单独画出了定位分支。下面是导航请求示例。</p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-6229f720-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">GET /v1/nav?origin=1355+market+street,SF&amp;destination=Disneyland</span></span></code></pre></div></div>
</div>
<p>以下是导航结果可能长什么样的示例：</p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-2" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="43">
  <div class="td-code__viewport" id="td-code-6229f720-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;distance&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;text&#34;</span><span class="p">:</span> <span class="s2">&#34;0.2 mi&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;value&#34;</span><span class="p">:</span> <span class="mi">259</span>
</span></span><span class="line"><span class="cl">  <span class="p">},</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;duration&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;text&#34;</span><span class="p">:</span> <span class="s2">&#34;1 min&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;value&#34;</span><span class="p">:</span> <span class="mi">83</span>
</span></span><span class="line"><span class="cl">  <span class="p">},</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;end_location&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;lat&#34;</span><span class="p">:</span> <span class="mf">37.4038943</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;lng&#34;</span><span class="p">:</span> <span class="mf">-121.9410454</span>
</span></span><span class="line"><span class="cl">  <span class="p">},</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;html_instructions&#34;</span><span class="p">:</span> <span class="s2">&#34;Head &lt;b&gt;northeast&lt;/b&gt; on &lt;b&gt;Brandon St&lt;/b&gt; toward &lt;b&gt;Lumin Way&lt;/b&gt;&lt;div style=\&#34;font-size:0.9em\&#34;&gt;Restricted usage road&lt;/div&gt;&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;polyline&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;points&#34;</span><span class="p">:</span> <span class="s2">&#34;_fhcFjbhgVuAwDsCal&#34;</span>
</span></span><span class="line"><span class="cl">  <span class="p">},</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;start_location&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;lat&#34;</span><span class="p">:</span> <span class="mf">37.4027165</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;lng&#34;</span><span class="p">:</span> <span class="mf">-121.9435809</span>
</span></span><span class="line"><span class="cl">  <span class="p">},</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;geocoded_waypoints&#34;</span><span class="p">:</span> <span class="p">[</span>
</span></span><span class="line"><span class="cl">    <span class="p">{</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;geocoder_status&#34;</span><span class="p">:</span> <span class="s2">&#34;OK&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;partial_match&#34;</span><span class="p">:</span> <span class="kc">true</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;place_id&#34;</span><span class="p">:</span> <span class="s2">&#34;ChIJwZNMti1fawwRO2aVVVX2yKg&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;types&#34;</span><span class="p">:</span> <span class="p">[</span>
</span></span><span class="line"><span class="cl">        <span class="s2">&#34;locality&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">        <span class="s2">&#34;political&#34;</span>
</span></span><span class="line"><span class="cl">      <span class="p">]</span>
</span></span><span class="line"><span class="cl">    <span class="p">},</span>
</span></span><span class="line"><span class="cl">    <span class="p">{</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;geocoder_status&#34;</span><span class="p">:</span> <span class="s2">&#34;OK&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;partial_match&#34;</span><span class="p">:</span> <span class="kc">true</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;place_id&#34;</span><span class="p">:</span> <span class="s2">&#34;ChIJ3aPgQGtXawwRLYeiBMUi7bM&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;types&#34;</span><span class="p">:</span> <span class="p">[</span>
</span></span><span class="line"><span class="cl">        <span class="s2">&#34;locality&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">        <span class="s2">&#34;political&#34;</span>
</span></span><span class="line"><span class="cl">      <span class="p">]</span>
</span></span><span class="line"><span class="cl">    <span class="p">}</span>
</span></span><span class="line"><span class="cl">  <span class="p">],</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;travel_mode&#34;</span><span class="p">:</span> <span class="s2">&#34;DRIVING&#34;</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<p>有关 Google 地图官方 API 的更多详细信息，请参阅 <a href="/design-notes/cases/ch18/#ref-13">[13]</a>。</p>
<p>到目前为止，我们还没有把改道和交通变化纳入考虑。这些问题由深度分析部分的 Adaptive ETA 服务来解决。</p>
<h3 id="part-12">何时需要重新渲染地图？<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>正如我们在粗略估算中讨论的，所有地图瓦片在不同缩放级别下大约有一百拍字节大小。在客户端上保存整个数据集并不现实。地图瓦片必须根据客户端的位置和客户端视窗的缩放级别，按需从服务器获取。</p>
<p>客户端应该什么时候从服务器获取新的地图瓦片？以下是一些情景：</p>
<ul>
<li>
<p>用户在客户端上缩放和平移地图视角，以探索周围环境。</p>
</li>
<li>
<p>在导航过程中，用户会从当前地图瓦片移动到附近的瓦片。</p>
</li>
</ul>
<p>我们处理的是大量数据。让我们看看如何高效地从服务器端提供这些地图瓦片。</p>
<h4 id="方案一收到请求后动态生成">方案一　收到请求后动态生成<a class="td-heading-self-link" href="#%e6%96%b9%e6%a1%88%e4%b8%80%e6%94%b6%e5%88%b0%e8%af%b7%e6%b1%82%e5%90%8e%e5%8a%a8%e6%80%81%e7%94%9f%e6%88%90" aria-label="链接到此标题"></a>
</h4>
<p>服务器会根据客户端视口的位置和缩放级别，实时构建地图瓦片。考虑到位置和缩放层级的组合数量无限，动态生成地图瓦片存在一些严重缺点：</p>
<ul>
<li>
<p>动态生成每一个地图瓦片会给服务器集群带来巨大负担。</p>
</li>
<li>
<p>由于地图瓦片是动态生成的，缓存功能很难发挥。</p>
</li>
</ul>
<h4 id="方案二按缩放级别预生成图片">方案二　按缩放级别预生成图片<a class="td-heading-self-link" href="#%e6%96%b9%e6%a1%88%e4%ba%8c%e6%8c%89%e7%bc%a9%e6%94%be%e7%ba%a7%e5%88%ab%e9%a2%84%e7%94%9f%e6%88%90%e5%9b%be%e7%89%87" aria-label="链接到此标题"></a>
</h4>
<p>另一种选择是在每个缩放级别提供一组预生成的地图瓦片。地图瓦片是静态的，每个瓦片覆盖固定的矩形网格，采用类似地哈希的细分方案。因此，每个瓦片都由其地理杂混（geohash）表示。换句话说，每个网格都有一个唯一的地理杂混。当客户端需要地图瓦片时，首先根据缩放级别确定要使用的地图瓦片集合。然后，它通过将地图位置转换为 Geohash，并在相应的缩放级别计算地图瓦片的 URL。</p>
<p>这些静态、预生成的图像由 CDN 提供服务，如<a href="/design-notes/cases/ch18/#fig-18-10">图 18-10</a> 所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-10" data-td-book-kind="fig" data-td-book-num="18-10"><img src="./fig-18-10.webp" alt="手机从 CDN 获取预生成的地图图片" width="301" height="614" style="width:min(100%,301px);aspect-ratio:301/614" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-10</span> <span class="td-fig-caption">手机从 CDN 获取预生成的地图图片</span></figcaption></figure>
<p>在上图中，移动用户发出 HTTP 请求，从 CDN 中获取瓦片。如果 CDN 之前还没有为该特定瓦片提供服务，它会从源服务器获取一份副本，将其缓存到本地，然后返回给用户。在后续请求中，即使这些请求来自不同用户，CDN 也会返回一个缓存副本，而无需联系源服务器。</p>
<p>用户可以从距离自己最近的 CDN 接入点（POP）取回地图。<a href="/design-notes/cases/ch18/#fig-18-11">图 18-11</a> 中，直接访问源站耗时 300 毫秒，访问就近节点只需 10 毫秒。把请求分散到各地的接入点，还能提高系统的扩展能力。</p>
<figure class="case-diagram word-group paired" id="fig-18-11" data-td-book-kind="fig" data-td-book-num="18-11"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-11a"><img src="./fig-18-11a.webp" alt="直接访问源站，示例耗时 300 毫秒" width="1176" height="373" style="width:min(100%,1176px);aspect-ratio:1176/373" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-11a</span> <span class="td-fig-caption">直接访问源站，示例耗时 300 毫秒</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-11b"><img src="./fig-18-11b.webp" alt="从就近节点取图，示例耗时 10 毫秒" width="1810" height="1093" style="width:min(100%,1810px);aspect-ratio:1810/1093" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-11b</span> <span class="td-fig-caption">从就近节点取图，示例耗时 10 毫秒</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 18-11</span> <span class="td-fig-caption">同一张瓦片从源站与就近 CDN 节点返回的路径</span></figcaption><a class="word-whole" href="./fig-18-11.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<p>保持移动数据使用量低非常重要。让我们计算客户端在典型导航会话中需要加载的数据量。请注意，以下计算未考虑客户端缓存。由于用户每天所走的路径可能相似，客户端缓存的数据使用量很可能会低得多。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">假设或范围</th>
      <th scope="col" style="text-align: left">计算过程</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">单张瓦片</td>
      <td style="text-align: left">覆盖 200 米 × 200 米，分辨率 256 × 256 像素，平均 100 KB</td>
    </tr>
    <tr>
      <td style="text-align: left">1 平方公里</td>
      <td style="text-align: left">5 × 5 = 25 张，共 25 × 100 KB = 2.5 MB</td>
    </tr>
    <tr>
      <td style="text-align: left">每小时</td>
      <td style="text-align: left">按沿途覆盖宽度 1 公里估算，30 × 2.5 MB = 75 MB</td>
    </tr>
    <tr>
      <td style="text-align: left">每分钟</td>
      <td style="text-align: left">75 MB ÷ 60 = 1.25 MB</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-18-2" class="guide-table-caption"><strong>表 18-2</strong>　以每小时 30 公里行驶时的地图数据用量</p>
<p>接下来，我们估算 CDN 数据使用量。在我们的规模下，成本是一个需要考虑的重要因素。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">范围</th>
      <th scope="col" style="text-align: left">计算过程</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">一天的导航时间</td>
      <td style="text-align: left">50 亿分钟</td>
    </tr>
    <tr>
      <td style="text-align: left">一天的地图数据</td>
      <td style="text-align: left">50 亿 × 1.25 MB = 62.5 亿 MB</td>
    </tr>
    <tr>
      <td style="text-align: left">全球平均每秒</td>
      <td style="text-align: left">一天按约 10 万秒估算，62.5 亿 MB ÷ 100,000 ≈ 62,500 MB/s</td>
    </tr>
    <tr>
      <td style="text-align: left">单个边缘节点（POP）</td>
      <td style="text-align: left">假设均摊到全球 200 个节点，62,500 ÷ 200 = 312.5 MB/s</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-18-3" class="guide-table-caption"><strong>表 18-3</strong>　全球导航流量与 CDN 节点的平均负载</p>
<h3 id="part-13">客户端怎样知道要下载哪些瓦片？<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>这里延续第二种方案。每个缩放级别都有一套固定网格，地图图片已经按网格生成。客户端还需要知道，应该用哪些 URL 到 CDN 上取图。</p>
<p>网格采用 Geohash 编码后，每张瓦片都有唯一的标识。客户端可以根据经纬度和缩放级别算出对应的编码，然后直接从 CDN 获取静态图片。例如，Google 总部所在位置的瓦片 URL 可能如下。</p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-3" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-6229f720-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://cdn.map-provider.com/tiles/9q9hvu.png</span></span></code></pre></div></div>
</div>
<p>有关 Geohash 编码的细节，可以回看<a href="/design-notes/cases/ch16/#part-10">第 16 章的附近地点搜索</a>。</p>
<p>在客户端计算 Geohash 应该很有效。不过要记住，这个算法已经在所有不同平台的所有客户端中硬编码了。向移动应用发送更改是一个耗时且有一定风险的过程。我们必须确保长期计划采用的 Geohash 方法来编码地图瓦片集合，并且这种方法不太可能改变。如果我们因为某些原因需要切换到另一种编码方式，这将需要大量努力，而且风险并不低。</p>
<p>这里还有另一个值得考虑的选项。我们不使用硬编码的客户端算法将纬度/经度（lat/lng）对和缩放级别转换为瓦片 URL，而是引入一个服务作为中介，其任务是基于上述相同的输入构建瓦片 URL。这是一项非常简单的服务。额外的操作灵活性可能值得。这是我们和面试官可以进行的非常有趣的权衡讨论。另一种地图渲染流程如<a href="/design-notes/cases/ch18/#fig-18-12">图 18-12</a> 所示。</p>
<p>当用户移动到新位置或新的缩放级别时，地图服务会确定需要哪些瓦片，并将这些信息转换为一组瓦片 URL 以供检索。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-12" data-td-book-kind="fig" data-td-book-num="18-12"><img src="./fig-18-12.webp" alt="先取得瓦片 URL 列表，再并行下载地图图片" width="640" height="577" style="width:min(100%,640px);aspect-ratio:640/577" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-12</span> <span class="td-fig-caption">先取得瓦片 URL 列表，再并行下载地图图片</span></figcaption></figure>
<ol>
<li>
<p>移动用户调用地图瓦片服务以获取瓦片 URL。请求会发送到负载均衡器。</p>
</li>
<li>
<p>负载均衡器将请求转发给地图瓦片服务。</p>
</li>
<li>
<p>地图瓦片服务会接收客户端的位置和缩放级别作为输入，并向客户端返回 9 个瓦片的 URL。这些瓦片包括要渲染的瓦片以及周围的八个瓦片。</p>
</li>
<li>
<p>移动客户端从 CDN 下载这些瓦片。</p>
</li>
</ol>
<p>我们将在深入设计部分更详细地介绍预先计算好的地图瓦片。</p>
<h2 id="part-14">第三步　深入设计<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h2>
<p>在本节中，我们首先讨论数据模型。然后我们会更详细地谈到定位服务、导航服务和地图渲染。</p>
<h3 id="part-15">四种数据各自怎样存储？<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>需要分别考虑四类数据，即路由瓦片、用户位置、地理编码信息和预先生成的世界地图图片。</p>
<h4 id="路由瓦片">路由瓦片<a class="td-heading-self-link" href="#%e8%b7%af%e7%94%b1%e7%93%a6%e7%89%87" aria-label="链接到此标题"></a>
</h4>
<p>如前所述，初始道路数据集来自不同来源和机构。它包含数 TB 的数据。随着时间推移，应用不断从用户使用应用时收集位置数据，从而不断完善数据集。</p>
<p>该数据集包含大量道路及相关元数据，如名称、县名、经度和纬度。这些数据未以图数据结构形式组织，大多数路由算法无法使用。我们运行一个定期的离线处理流程，称为路由瓦片处理服务，将该数据集转换为我们引入的路由瓦片。该服务会定期运行，以捕捉道路数据的新变化。</p>
<p>路由瓦片处理服务把道路数据转成三套不同精度的瓦片。每块瓦片既有表示路口的节点和表示道路的边，也保留着通往其他瓦片的引用。这样，各区域的路网就能相互连通，供寻路算法逐步加载。</p>
<p>瓦片应该存在哪里？在内存里，图通常用邻接表 <a href="/design-notes/cases/ch18/#ref-14">[14]</a> 表示。但瓦片太多，无法将全部邻接表常驻内存。把每个节点和每条边存成数据库的一行也能实现，却要为用不到的数据库功能付出额外成本。</p>
<p>另一种做法是将邻接表高效地序列化成二进制文件，放入 S3 一类的对象存储，供路线服务在本地缓存。按 Geohash 组织对象，给定经纬度就可以快速定位所需瓦片。</p>
<p>稍后讨论最短路径服务时，我们会看到它怎样使用这些瓦片。</p>
<h4 id="用户位置">用户位置<a class="td-heading-self-link" href="#%e7%94%a8%e6%88%b7%e4%bd%8d%e7%bd%ae" aria-label="链接到此标题"></a>
</h4>
<p>用户位置数据非常宝贵。我们用它来更新道路数据和路由瓦片。我们还用它来构建一个实时和历史交通数据的数据库。这些位置数据还会被多个数据流处理服务消耗，以更新地图数据。</p>
<p>对于用户位置数据，我们需要一个能够很好地处理写入量高负载且可水平扩展的数据库。Cassandra 可能是个不错的候选人。</p>
<p>一条位置记录可以包含以下字段。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">user_id</th>
      <th scope="col" style="text-align: left">timestamp</th>
      <th scope="col" style="text-align: left">user_mode</th>
      <th scope="col" style="text-align: left">driving_mode</th>
      <th scope="col" style="text-align: left">location</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">101</td>
      <td style="text-align: left">1635740977</td>
      <td style="text-align: left">active</td>
      <td style="text-align: left">driving</td>
      <td style="text-align: left">(20.0, 30.5)</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-18-4" class="guide-table-caption"><strong>表 18-4</strong>　一条用户位置记录</p>
<h4 id="地理编码数据库">地理编码数据库<a class="td-heading-self-link" href="#%e5%9c%b0%e7%90%86%e7%bc%96%e7%a0%81%e6%95%b0%e6%8d%ae%e5%ba%93" aria-label="链接到此标题"></a>
</h4>
<p>地理编码数据库保存地点与经纬度的对应关系。这里读多写少，可以用 Redis 一类的键值存储加快查询。导航服务先把起点和目的地转换成经纬度坐标，再交给路线规划服务。</p>
<h4 id="预生成的地图图像">预生成的地图图像<a class="td-heading-self-link" href="#%e9%a2%84%e7%94%9f%e6%88%90%e7%9a%84%e5%9c%b0%e5%9b%be%e5%9b%be%e5%83%8f" aria-label="链接到此标题"></a>
</h4>
<p>当设备请求某一特定区域的地图时，我们需要获取附近的道路，并计算出代表该区域的所有道路及相关细节的图像。这些计算量大且冗余，所以先计算一次然后缓存图像会很有帮助。我们预先计算不同缩放级别的图像，并将其存储在 CDN 上，CDN 由亚马逊 S3 等云存储支持。这里有一个这样的图片示例：</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-13" data-td-book-kind="fig" data-td-book-num="18-13"><img src="./fig-18-13.webp" alt="预先渲染的一张街区地图瓦片" width="652" height="656" style="width:min(100%,652px);aspect-ratio:652/656" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-13</span> <span class="td-fig-caption">预先渲染的一张街区地图瓦片</span></figcaption></figure>
<h3 id="part-16">从数据模型到服务设计<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<p>既然我们已经讨论了数据模型，接下来让我们仔细看看一些最重要的服务：定位服务、地图渲染服务和导航服务。</p>
<h3 id="part-17">定位服务如何处理高频写入？<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<p>在总体设计中，我们讨论了定位服务的工作原理。在本节中，我们将重点介绍该服务的数据库设计，以及用户位置的详细使用。</p>
<p>在<a href="/design-notes/cases/ch18/#fig-18-14">图 18-14</a> 中，键值存储用于存储用户位置数据。让我们仔细看看。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-14" data-td-book-kind="fig" data-td-book-num="18-14"><img src="./fig-18-14.webp" alt="以用户 ID 和时间戳组织位置记录" width="445" height="602" style="width:min(100%,445px);aspect-ratio:445/602" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-14</span> <span class="td-fig-caption">以用户 ID 和时间戳组织位置记录</span></figcaption></figure>
<p>峰值每秒约有 100 万次位置更新请求，因此要选写入速度快的数据库，例如 NoSQL 键值存储或宽列数据库。用户持续移动，新位置很快就会覆盖旧位置的时效。在 CAP 定理 <a href="/design-notes/cases/ch18/#ref-15">[15]</a> 所讨论的网络分区情况下，本例优先保证可用性，容许不同副本短时间内读到不同位置。Cassandra 能够横向扩展，适合这里的写入量和可用性要求。</p>
<p>用 <code>(user_id, timestamp)</code> 作为复合主键，值中包含经纬度坐标。其中 <code>user_id</code> 是分区键，<code>timestamp</code> 是聚簇键。同一用户的数据放在同一分区内，按时间戳排列，既方便读取最近的位置，也方便查某一段时间的轨迹。</p>
<p>下面以一条正在驾车导航的位置记录为例。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">user_id</th>
      <th scope="col" style="text-align: left">timestamp</th>
      <th scope="col" style="text-align: left">lat</th>
      <th scope="col" style="text-align: left">long</th>
      <th scope="col" style="text-align: left">user_mode</th>
      <th scope="col" style="text-align: left">navigation_mode</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">51</td>
      <td style="text-align: left">132053000</td>
      <td style="text-align: left">21.9</td>
      <td style="text-align: left">89.8</td>
      <td style="text-align: left">active</td>
      <td style="text-align: left">driving</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-18-5" class="guide-table-caption"><strong>表 18-5</strong>　按用户和时间组织的位置数据</p>
<h4 id="哪些服务要消费位置更新">哪些服务要消费位置更新？<a class="td-heading-self-link" href="#%e5%93%aa%e4%ba%9b%e6%9c%8d%e5%8a%a1%e8%a6%81%e6%b6%88%e8%b4%b9%e4%bd%8d%e7%bd%ae%e6%9b%b4%e6%96%b0" aria-label="链接到此标题"></a>
</h4>
<p>用户位置数据至关重要。它支持多种使用场景。我们利用这些数据来检测新建和近期封闭的道路。我们把它当作一个输入，用来随着时间提升地图的准确性。它同时也是实时交通数据的输入。</p>
<p>为了支持这些用例，除了在数据库中写入当前用户位置外，我们还会将这些信息记录到消息队列中，例如 Kafka。Kafka 是一个统一的低延迟、高吞吐量的数据流平台，专为实时数据流设计。<a href="/design-notes/cases/ch18/#fig-18-15">图 18-15</a> 展示了 Kafka 在改进设计中是如何被运用的。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-15" data-td-book-kind="fig" data-td-book-num="18-15"><img src="./fig-18-15.webp" alt="同一条位置更新经 Kafka 送往四类下游服务" width="1099" height="605" style="width:min(100%,1099px);aspect-ratio:1099/605" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-15</span> <span class="td-fig-caption">同一条位置更新经 Kafka 送往四类下游服务</span></figcaption></figure>
<p>实时路况服务从 Kafka 接收位置流，更新交通数据库。路由瓦片处理服务则根据新建或封闭道路的信息，更新对象存储中受影响的瓦片。个性化模型和分析服务也可以各自订阅这条数据流。</p>
<h3 id="part-18">地图渲染与缩放级别<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p>在本节中，我们将深入探讨预先计算好的地图瓦片以及地图渲染优化。它们主要受谷歌设计<a href="/design-notes/cases/ch18/#ref-5">[5]</a>的工作启发。</p>
<h4 id="预先生成位图瓦片">预先生成位图瓦片<a class="td-heading-self-link" href="#%e9%a2%84%e5%85%88%e7%94%9f%e6%88%90%e4%bd%8d%e5%9b%be%e7%93%a6%e7%89%87" aria-label="链接到此标题"></a>
</h4>
<p>为了让视口呈现恰当的细节，服务端按不同缩放级别预先生成瓦片。本例沿用<a href="/design-notes/cases/ch18/#tbl-18-1">表 18-1</a> 的编号，从第 0 级一直到第 21 级。</p>
<p>第 0 级的视野最广，用一张 256 × 256 像素的瓦片表示整个世界。</p>
<p>每放大一级，南北和东西两个方向的瓦片数都翻一倍，每张瓦片仍然是 256 × 256 像素。如<a href="/design-notes/cases/ch18/#fig-18-16">图 18-16</a> 所示，第 1 级有 2 × 2 张瓦片，总分辨率为 512 × 512 像素。第 2 级有 4 × 4 张，总分辨率为 1,024 × 1,024 像素。每升一级，总像素数增至四倍，能够呈现更多细节。客户端只下载符合当前视野需要的瓦片，可以减少带宽消耗。</p>
<figure class="case-diagram word-group triptych" id="fig-18-16" data-td-book-kind="fig" data-td-book-num="18-16"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-16a"><img src="./fig-18-16a.webp" alt="第 0 级，边长 256 像素" width="436" height="333" style="width:min(100%,436px);aspect-ratio:436/333" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-16a</span> <span class="td-fig-caption">第 0 级，边长 256 像素</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-16b"><img src="./fig-18-16b.webp" alt="第 1 级，边长 512 像素" width="670" height="590" style="width:min(100%,670px);aspect-ratio:670/590" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-16b</span> <span class="td-fig-caption">第 1 级，边长 512 像素</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-16c"><img src="./fig-18-16c.webp" alt="第 2 级，边长 1,024 像素" width="1120" height="1073" style="width:min(100%,1120px);aspect-ratio:1120/1073" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-16c</span> <span class="td-fig-caption">第 2 级，边长 1,024 像素</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 18-16</span> <span class="td-fig-caption">缩放级别每增加一级，地图宽高分别翻倍</span></figcaption><a class="word-whole" href="./fig-18-16.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<h4 id="用矢量数据改进渲染">用矢量数据改进渲染<a class="td-heading-self-link" href="#%e7%94%a8%e7%9f%a2%e9%87%8f%e6%95%b0%e6%8d%ae%e6%94%b9%e8%bf%9b%e6%b8%b2%e6%9f%93" aria-label="链接到此标题"></a>
</h4>
<p>随着 WebGL 的开发和实现，一个潜在改进是将图像从通过网络传输改为发送矢量信息（路径和多边形）的设计。客户端会根据矢量信息绘制路径和多边形。</p>
<p>矢量瓦片的一个明显优势是矢量数据的压缩比图像好得多。节省的带宽非常可观。</p>
<p>矢量瓦片还改善了缩放体验。放大位图时，下一缩放级别的图片到达前，原图会被暂时拉伸，画面会有明显的颗粒感。使用矢量数据时，客户端可以分别缩放每个元素，画面过渡就平滑得多。</p>
<h3 id="part-19">导航服务怎样组合出一条路线？<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h3>
<p>接下来，让我们深入探讨导航服务。该服务负责寻找最快的路线。设计图如<a href="/design-notes/cases/ch18/#fig-18-17">图 18-17</a> 所示。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-17" data-td-book-kind="fig" data-td-book-num="18-17"><img src="./fig-18-17.webp" alt="导航请求从地址解析、寻路到路线排序的完整路径" width="964" height="861" style="width:min(100%,964px);aspect-ratio:964/861" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-17</span> <span class="td-fig-caption">导航请求从地址解析、寻路到路线排序的完整路径</span></figcaption></figure>
<p>我们来逐一梳理系统中的每个组件。</p>
<h4 id="地理编码服务">地理编码服务<a class="td-heading-self-link" href="#%e5%9c%b0%e7%90%86%e7%bc%96%e7%a0%81%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>首先，我们需要有一项服务，将地址解析到经纬度对的某个位置。地址可以是不同格式，比如地名或文本地址。</p>
<p>以下是来自谷歌地理编码 API 的请求和响应示例。</p>
<p><strong>请求</strong></p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-4" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-6229f720-fence-4-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA</span></span></code></pre></div></div>
</div>
<p><strong>JSON 响应</strong></p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-5" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="33">
  <div class="td-code__viewport" id="td-code-6229f720-fence-5-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;results&#34;</span><span class="p">:</span> <span class="p">[</span>
</span></span><span class="line"><span class="cl">    <span class="p">{</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;formatted_address&#34;</span><span class="p">:</span> <span class="s2">&#34;1600 Amphitheatre Parkway, Mountain View, CA 94043, USA&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;geometry&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">        <span class="nt">&#34;location&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">          <span class="nt">&#34;lat&#34;</span><span class="p">:</span> <span class="mf">37.4224764</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">          <span class="nt">&#34;lng&#34;</span><span class="p">:</span> <span class="mf">-122.0842499</span>
</span></span><span class="line"><span class="cl">        <span class="p">},</span>
</span></span><span class="line"><span class="cl">        <span class="nt">&#34;location_type&#34;</span><span class="p">:</span> <span class="s2">&#34;ROOFTOP&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">        <span class="nt">&#34;viewport&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">          <span class="nt">&#34;northeast&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">            <span class="nt">&#34;lat&#34;</span><span class="p">:</span> <span class="mf">37.4238253802915</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">            <span class="nt">&#34;lng&#34;</span><span class="p">:</span> <span class="mf">-122.0829009197085</span>
</span></span><span class="line"><span class="cl">          <span class="p">},</span>
</span></span><span class="line"><span class="cl">          <span class="nt">&#34;southwest&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">            <span class="nt">&#34;lat&#34;</span><span class="p">:</span> <span class="mf">37.4211274197085</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">            <span class="nt">&#34;lng&#34;</span><span class="p">:</span> <span class="mf">-122.0855988802915</span>
</span></span><span class="line"><span class="cl">          <span class="p">}</span>
</span></span><span class="line"><span class="cl">        <span class="p">}</span>
</span></span><span class="line"><span class="cl">      <span class="p">},</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;place_id&#34;</span><span class="p">:</span> <span class="s2">&#34;ChIJ2eUgeAK6j4ARbn5u_wAGqWA&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;plus_code&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">        <span class="nt">&#34;compound_code&#34;</span><span class="p">:</span> <span class="s2">&#34;CWC8+W5 Mountain View, California, United States&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">        <span class="nt">&#34;global_code&#34;</span><span class="p">:</span> <span class="s2">&#34;849VCWC8+W5&#34;</span>
</span></span><span class="line"><span class="cl">      <span class="p">},</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;types&#34;</span><span class="p">:</span> <span class="p">[</span>
</span></span><span class="line"><span class="cl">        <span class="s2">&#34;street_address&#34;</span>
</span></span><span class="line"><span class="cl">      <span class="p">]</span>
</span></span><span class="line"><span class="cl">    <span class="p">}</span>
</span></span><span class="line"><span class="cl">  <span class="p">],</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;status&#34;</span><span class="p">:</span> <span class="s2">&#34;OK&#34;</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<p>导航服务先调用地理编码服务，取得起点和目的地的经纬度，再把两组坐标传给下游服务查找路线。</p>
<h4 id="路线规划服务">路线规划服务<a class="td-heading-self-link" href="#%e8%b7%af%e7%ba%bf%e8%a7%84%e5%88%92%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>该服务根据当前交通和道路状况计算出一条优化出行时间的建议路线。它与若干服务交互，下面将讨论这些服务。</p>
<h4 id="最短路径服务">最短路径服务<a class="td-heading-self-link" href="#%e6%9c%80%e7%9f%ad%e8%b7%af%e5%be%84%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>最短路径服务接收起点和目的地的两组经纬度，返回距离最短的 k 条候选路径。这一步只取决于道路结构，暂时不考虑实时交通状况。由于路网很少变化，缓存查过的路线可能有帮助。</p>
<p>最短路径服务在对象存储中的路由瓦片上运行 A* 寻路算法的一个变体。具体过程如下。</p>
<p>算法先接收起点和终点的经纬度，将两组坐标分别转换成 Geohash，加载起点和终点所在的路由瓦片。</p>
<p>接下来，从起点所在的瓦片开始遍历。搜索范围扩大时，算法从对象存储中读入相邻瓦片。如果之前加载过，就直接使用本地缓存。不同层级之间的道路也相连，因此可以通过匝道进入只保留高速公路的大瓦片。算法按需载入相邻或不同精度的瓦片，直到找出一组最佳候选路径。</p>
<p><a href="/design-notes/cases/ch18/#fig-18-18">图 18-18</a> 展示了沿路线遍历时要用到的瓦片。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-18" data-td-book-kind="fig" data-td-book-num="18-18"><img src="./fig-18-18.webp" alt="图遍历沿候选路线按需载入道路数据" width="2616" height="1110" style="width:min(100%,2616px);aspect-ratio:2616/1110" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-18</span> <span class="td-fig-caption">图遍历沿候选路线按需载入道路数据</span></figcaption></figure>
<h4 id="到达时间估算服务">到达时间估算服务<a class="td-heading-self-link" href="#%e5%88%b0%e8%be%be%e6%97%b6%e9%97%b4%e4%bc%b0%e7%ae%97%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>得到候选路径后，路线规划器逐条调用 ETA 服务。该服务利用机器学习，结合当前路况和历史数据预测到达时间。</p>
<p>这里的挑战之一是，我们不仅需要实时交通数据，还要预测 10 分钟或 20 分钟后交通状况。这类挑战需要在算法层面加以解决，本节不予讨论。如果你感兴趣，请参阅 <a href="/design-notes/cases/ch18/#ref-16">[16]</a> 和 <a href="/design-notes/cases/ch18/#ref-17">[17]</a>。</p>
<h4 id="路线排序服务">路线排序服务<a class="td-heading-self-link" href="#%e8%b7%af%e7%ba%bf%e6%8e%92%e5%ba%8f%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>路线规划器把带有 ETA 的候选路线交给排序服务。排序服务先应用用户偏好，例如避开收费公路或高速公路，再按预计用时从短到长排列，取前 k 条返回给导航服务。</p>
<h4 id="路况与路网更新服务">路况与路网更新服务<a class="td-heading-self-link" href="#%e8%b7%af%e5%86%b5%e4%b8%8e%e8%b7%af%e7%bd%91%e6%9b%b4%e6%96%b0%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>更新服务异步处理 Kafka 上的位置流，让路况数据库和路由瓦片跟上现实中的变化。</p>
<p>路由瓦片处理服务负责将新发现的道路和道路封闭信息的道路数据集转化为持续更新的路由瓦片集合。这有助于最短路径服务的准确性更高。</p>
<p>路况更新服务从活跃用户的位置流中提取交通状况，写入实时交通数据库，让 ETA 服务能更准确地估算行程时间。</p>
<h3 id="part-20">途中发生拥堵，怎样更新 ETA 和重新规划路线？<a class="td-heading-self-link" href="#part-20" aria-label="链接到此标题"></a>
</h3>
<p>当前设计不支持自适应 ETA 和重新规划路线。为解决这个问题，服务器需要跟踪所有活跃的导航用户，并在交通状况变化时持续更新预计到达时间。在这里，我们需要回答几个重要问题：</p>
<ul>
<li>
<p>怎样追踪正在使用导航的用户？</p>
</li>
<li>
<p>我们如何存储数据，以便高效定位数百万条导航路线中受交通变化影响的用户？</p>
</li>
</ul>
<p>先看一种直观的办法。<a href="/design-notes/cases/ch18/#fig-18-19">图 18-19</a> 中，用户 <code>user_1</code> 的路线可以表示成一串依次经过的路由瓦片，从 <code>r_1</code>、<code>r_2</code>、<code>r_3</code> 一直到 <code>r_7</code>。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-19" data-td-book-kind="fig" data-td-book-num="18-19"><img src="./fig-18-19.webp" alt="把从起点到终点的路线表示为有序瓦片序列" width="729" height="282" style="width:min(100%,729px);aspect-ratio:729/282" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-19</span> <span class="td-fig-caption">把从起点到终点的路线表示为有序瓦片序列</span></figcaption></figure>
<p>可以把正在导航的用户与路线存成下面的对应关系。</p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-6" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="5">
  <div class="td-code__viewport" id="td-code-6229f720-fence-6-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">user_1: r_1, r_2, r_3, …, r_k
</span></span><span class="line"><span class="cl">user_2: r_4, r_6, r_9, …, r_n
</span></span><span class="line"><span class="cl">user_3: r_2, r_8, r_9, …, r_m
</span></span><span class="line"><span class="cl">…
</span></span><span class="line"><span class="cl">user_n: r_2, r_10, r_21, ..., r_l</span></span></code></pre></div></div>
</div>
<p>假设在路由瓦片 2（r_2）发生了交通事故。为了确定哪些用户受到影响，我们会逐行扫描，并检查路由瓦片 2 是否在我们的路由瓦片列表中（见下文示例）。</p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-7" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="5">
  <div class="td-code__viewport" id="td-code-6229f720-fence-7-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">user_1: r_1, r_2, r_3, …, r_k    ← 经过 r_2
</span></span><span class="line"><span class="cl">user_2: r_4, r_6, r_9, …, r_n
</span></span><span class="line"><span class="cl">user_3: r_2, r_8, r_9, …, r_m    ← 经过 r_2
</span></span><span class="line"><span class="cl">…
</span></span><span class="line"><span class="cl">user_n: r_2, r_10, r_21, ..., r_l    ← 经过 r_2</span></span></code></pre></div></div>
</div>
<p>假设表中有 n 行，每条导航路线平均经过 m 块瓦片，那么找出所有受交通变化影响的用户需要 O(n × m) 的时间。</p>
<p>能否更快地筛选用户？对每位正在导航的用户，先记录他当前所在的路由瓦片，再找到上一级包含它的瓦片。沿层级向上查找，直到某一级也包含目的地。<a href="/design-notes/cases/ch18/#fig-18-20">图 18-20</a> 就是这个过程，数据库中的一行可以写成下面这样。</p>
<div class="td-code td-code--untitled" id="td-code-6229f720-fence-8" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-6229f720-fence-8-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">user_1, r_1, super(r_1), super(super(r_1)), …</span></span></code></pre></div></div>
</div>
<figure class="case-diagram word-group stages" id="fig-18-20" data-td-book-kind="fig" data-td-book-num="18-20"><div class="street-master"><img src="./fig-18-20.webp" alt="从起点所在的小瓦片逐级向上，找到同时覆盖终点的区域" width="849" height="722" style="width:min(100%,849px);aspect-ratio:849/722" data-td-image-zoom loading="lazy" decoding="async"></div><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-20a"><img src="./fig-18-20a.webp" alt="当前瓦片仅包含起点" width="804" height="156" style="width:min(100%,804px);aspect-ratio:804/156" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-20a</span> <span class="td-fig-caption">当前瓦片仅包含起点</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-20b"><img src="./fig-18-20b.webp" alt="向上一级，范围仍未覆盖终点" width="804" height="206" style="width:min(100%,804px);aspect-ratio:804/206" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-20b</span> <span class="td-fig-caption">向上一级，范围仍未覆盖终点</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-18-20c"><img src="./fig-18-20c.webp" alt="再向上一级，起点和终点都在范围内" width="804" height="373" style="width:min(100%,804px);aspect-ratio:804/373" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-20c</span> <span class="td-fig-caption">再向上一级，起点和终点都在范围内</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 18-20</span> <span class="td-fig-caption">从起点所在的小瓦片逐级向上，找到同时覆盖终点的区域</span></figcaption></figure>
<p>判断路况变化是否影响用户时，先看事故所在瓦片是否落在这行记录的最后一个大瓦片内。如果不在，可以直接排除该用户。如果在，则把他列入可能受影响的范围。这样可以快速过滤掉大量无关用户。</p>
<p>上面的做法还没有处理拥堵消散的情况。例如，瓦片 2 恢复畅通后，怎样告诉用户可以回到原路线？一种思路是跟踪活跃用户的所有候选路线，定期重新计算 ETA，发现用时更短的路线就通知用户。</p>
<h3 id="part-21">怎样把新路线推送给用户？<a class="td-heading-self-link" href="#part-21" aria-label="链接到此标题"></a>
</h3>
<p>现实是，在导航过程中，路线条件可能会变化，服务器需要一种可靠的方式将数据推送到移动客户端。对于从服务器到客户端的传输协议，我们的选项包括移动推送通知、长轮询、WebSocket 以及服务器发送事件（SSE）。</p>
<p>移动推送通知并不是一个很好的选择，因为其有效载荷大小非常有限（iOS 只有 4,096 字节），而且不支持 Web 应用。</p>
<p>WebSocket 通常被认为比长轮询更好，因为它对服务器的占用非常轻。</p>
<p>既然我们已经排除了移动推送通知和长时间轮询，选择主要集中在 WebSocket 和 SSE 之间。虽然两者都可以，但我们更倾向于选择 WebSocket，因为它支持双向通信，而像末端配送这样的功能可能需要双向实时通信。</p>
<p>有关预计到达时间和改道的更多细节，请参阅<a href="/design-notes/cases/ch18/#ref-16">[16]</a>。</p>
<p>现在我们把设计的每一部分都组装好了。请参见<a href="/design-notes/cases/ch18/#fig-18-21">图 18-21</a> 中的更新设计。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-18-21" data-td-book-kind="fig" data-td-book-num="18-21"><img src="./fig-18-21.webp" alt="将实时路况和活跃路线接入导航，动态修正 ETA 与路线" width="1060" height="814" style="width:min(100%,1060px);aspect-ratio:1060/814" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-21</span> <span class="td-fig-caption">将实时路况和活跃路线接入导航，动态修正 ETA 与路线</span></figcaption></figure>
<h2 id="part-22">第四步　回顾设计<a class="td-heading-self-link" href="#part-22" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们设计了一个简化版的 Google 地图应用，具备位置更新、预计到达时间、路线规划和地图渲染等关键功能。如果你有兴趣扩展系统，一项潜在改进是为企业客户提供多点导航功能。例如，对于一组目的地，我们必须找到访问所有目的地的最佳顺序，并根据实时交通状况提供正确的导航。这对送餐服务如 DoorDash、Uber、Lyft 等会很有帮助。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-23">章节概要<a class="td-heading-self-link" href="#part-23" aria-label="链接到此标题"></a>
</h2>
<figure class="case-diagram word-group branches" id="fig-18-22" data-td-book-kind="fig" data-td-book-num="18-22"><div class="tree-master"><img src="./fig-18-22.webp" alt="地图系统的设计树，从地理编码到动态改道" width="534" height="798" style="width:min(100%,534px);aspect-ratio:534/798" data-td-image-zoom loading="lazy" decoding="async"></div><div class="word-parts"><figure class="case-diagram word-panel" id="fig-18-22a"><img src="./fig-18-22a.webp" alt="第一步　明确导航体验和容量" width="321" height="242" style="width:min(100%,321px);aspect-ratio:321/242" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-22a</span> <span class="td-fig-caption">第一步　明确导航体验和容量</span></figcaption><p>定位、导航、地图渲染分别需要什么数据？以准确性、移动时的流畅度和数据用量为约束，估算存储容量与服务端流量。</p></figure><figure class="case-diagram word-panel" id="fig-18-22b"><img src="./fig-18-22b.webp" alt="第二步　把地图基础连到总体架构" width="321" height="247" style="width:min(100%,321px);aspect-ratio:321/247" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-22b</span> <span class="td-fig-caption">第二步　把地图基础连到总体架构</span></figcaption><p>从定位系统和球面投影出发，把地址转换成坐标，再用 Geohash 和路由瓦片组织空间数据。回到总体设计，分别追踪定位、导航和地图渲染三条路径。</p></figure><figure class="case-diagram word-panel" id="fig-18-22c"><img src="./fig-18-22c.webp" alt="第三步　按数据和服务拆解导航" width="400" height="353" style="width:min(100%,400px);aspect-ratio:400/353" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-22c</span> <span class="td-fig-caption">第三步　按数据和服务拆解导航</span></figcaption><p>数据层分为道路瓦片、用户位置、地点和预生成图像。服务层解释位置数据的用途，并比较预渲染瓦片和矢量绘制。导航分支依次经过地理编码、路线规划、最短路径、ETA 估算和动态改道。</p></figure><figure class="case-diagram word-panel" id="fig-18-22d"><img src="./fig-18-22d.webp" alt="第四步　把导航过程串起来" width="137" height="46" style="width:min(100%,137px);aspect-ratio:137/46" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 18-22d</span> <span class="td-fig-caption">第四步　把导航过程串起来</span></figcaption><p>从输入目的地到途中遇到拥堵，复盘路线、地图和到达时间怎样随位置和路况改变。</p></figure></div><figcaption><span class="td-fig-label">图 18-22</span> <span class="td-fig-caption">地图系统的设计树，从地理编码到动态改道</span></figcaption></figure>
<h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Google 地图开发文档<a href="https://developers.google.com/maps?hl=en_US" target="_blank" rel="noopener noreferrer">https://developers.google.com/maps?hl=en_US</a></div></li>
<li id="ref-2"><span>[2]</span><div>Google Maps Platform 地图平台<a href="https://cloud.google.com/maps-platform/" target="_blank" rel="noopener noreferrer">https://cloud.google.com/maps-platform/</a></div></li>
<li id="ref-3"><span>[3]</span><div>Stamen Design 地图瓦片<a href="http://maps.stamen.com" target="_blank" rel="noopener noreferrer">http://maps.stamen.com</a></div></li>
<li id="ref-4"><span>[4]</span><div>OpenStreetMap 开放地图数据<a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">https://www.openstreetmap.org</a></div></li>
<li id="ref-5"><span>[5]</span><div>Google 地图的平滑交互原型<a href="https://medium.com/google-design/google-maps-cb0326d165f5" target="_blank" rel="noopener noreferrer">https://medium.com/google-design/google-maps-cb0326d165f5</a></div></li>
<li id="ref-6"><span>[6]</span><div>墨卡托投影<a href="https://en.wikipedia.org/wiki/Mercator_projection" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Mercator_projection</a></div></li>
<li id="ref-7"><span>[7]</span><div>皮尔士梅花形投影<a href="https://en.wikipedia.org/wiki/Peirce_quincuncial_projection" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Peirce_quincuncial_projection</a></div></li>
<li id="ref-8"><span>[8]</span><div>高尔–彼得斯投影<a href="https://en.wikipedia.org/wiki/Gall–Peters_projection" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Gall–Peters_projection</a></div></li>
<li id="ref-9"><span>[9]</span><div>温克尔三重投影<a href="https://en.wikipedia.org/wiki/Winkel_tripel_projection" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Winkel_tripel_projection</a></div></li>
<li id="ref-10"><span>[10]</span><div>地址的地理编码<a href="https://en.wikipedia.org/wiki/Address_geocoding" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Address_geocoding</a></div></li>
<li id="ref-11"><span>[11]</span><div>用 Geohash 构建实时位置搜索索引<a href="https://kousiknath.medium.com/system-design-design-a-geo-spatial-index-for-real-time-location-search-10968fe62b9c" target="_blank" rel="noopener noreferrer">https://kousiknath.medium.com/system-design-design-a-geo-spatial-index-for-real-time-location-search-10968fe62b9c</a></div></li>
<li id="ref-12"><span>[12]</span><div>HTTP 持久连接<a href="https://en.wikipedia.org/wiki/HTTP_persistent_connection" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/HTTP_persistent_connection</a></div></li>
<li id="ref-13"><span>[13]</span><div>Google 路线规划 API<a href="https://developers.google.com/maps/documentation/directions/start?hl=en_US" target="_blank" rel="noopener noreferrer">https://developers.google.com/maps/documentation/directions/start?hl=en_US</a></div></li>
<li id="ref-14"><span>[14]</span><div>图的邻接表表示法<a href="https://en.wikipedia.org/wiki/Adjacency_list" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Adjacency_list</a></div></li>
<li id="ref-15"><span>[15]</span><div>分布式系统的 CAP 定理<a href="https://en.wikipedia.org/wiki/CAP_theorem" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/CAP_theorem</a></div></li>
<li id="ref-16"><span>[16]</span><div>利用图神经网络预测交通和到达时间<a href="https://deepmind.com/blog/article/traffic-prediction-with-advanced-graph-neural-networks" target="_blank" rel="noopener noreferrer">https://deepmind.com/blog/article/traffic-prediction-with-advanced-graph-neural-networks</a></div></li>
<li id="ref-17"><span>[17]</span><div>Google 地图如何借助 AI 预测交通和规划路线<a href="https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/" target="_blank" rel="noopener noreferrer">https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/</a></div></li>
</ol>

</div>


## 一、术语、人物与事件 {#review}

<details class="recall">
<summary>从地址到地图 · 5 组</summary>
<div><ul>
<li><strong>经纬度</strong>　用两个角度定位地球上的一个点。导航请求中的 lat 是纬度，lng 是经度。</li>
<li><strong>地图投影</strong>　在平面上表示球面的方法。图 18-2 的四幅地图展示了同一片陆地的不同形状。</li>
<li><strong>Web Mercator</strong>　Google 地图采用的墨卡托投影变体。</li>
<li><strong>地理编码</strong>　将地点名称或文字地址查成坐标。</li>
<li><strong>Geohash</strong>　为坐标所在的网格生成短编码，便于按区域取出地图数据。</li>
</ul></div>
</details>

<details class="recall">
<summary>屏幕上的地图 · 6 组</summary>
<div><ul>
<li><strong>视口</strong>　用户此刻能在手机屏幕上看到的地图范围。</li>
<li><strong>地图瓦片</strong>　从一幅大地图切出的小块内容。客户端只下载能拼成当前视野的部分。</li>
<li><strong>CDN</strong>　把常用图片缓存在分布于各地的服务器，让手机就近取图。</li>
<li><strong>POP</strong>　CDN 在一个地区提供服务的接入点，图 18-11 中靠近用户的节点就是一个 POP。</li>
<li><strong>矢量瓦片</strong>　存放路径、多边形等绘制信息，放大时客户端可以重新绘制。</li>
<li><strong>WebGL</strong>　客户端可利用它把矢量信息绘制到屏幕上。</li>
</ul></div>
</details>

<details class="recall">
<summary>道路和导航 · 5 组</summary>
<div><ul>
<li><strong>路由瓦片</strong>　保存局部路口、道路以及跨区连接的文件，供算法沿着道路寻找路线。</li>
<li><strong>邻接表</strong>　每个路口配一份列表，记下它能直接通到哪些路口。</li>
<li><strong>路线规划器</strong>　把起终点交给寻路服务，再结合预计用时和用户偏好选出路线。</li>
<li><strong>ETA</strong>　预计到达时间。前方发生拥堵时，即使路线没变，这个时间也会变。</li>
<li><strong>排序服务</strong>　先排除不符合用户条件的路线，再把剩下的路线按用时排序。</li>
</ul></div>
</details>

<details class="recall">
<summary>位置数据流 · 4 组</summary>
<div><ul>
<li><strong>Cassandra</strong>　这里用来持续写入带时间戳的位置记录，并按用户查找一段时间内的轨迹。</li>
<li><strong>Kafka</strong>　把一次位置上报提供给不同的下游服务，让路况计算和地图更新能分别进行。</li>
<li><strong>SSE</strong>　服务器发送事件，允许服务器沿一条连接持续向客户端推送变化。</li>
<li><strong>WebSocket</strong>　一条连接上的双方都可以主动发送数据，适用于需要双向交互的导航。</li>
</ul></div>
</details>

## 二、章节主旨 {#main-idea}

地图服务要同时回答三个问题，用户在哪里、应该怎么走、屏幕该显示什么。定位服务收集位置变化，导航服务把道路组织成可搜索的图，渲染服务按视野提供瓦片。道路或拥堵状况改变后，系统还要找出受影响的用户，为他们更新路线和预计到达时间。

## 三、按原文顺序梳理的 43 个知识点 {#study-points}

### 地图会为用户做什么？ {#study-part-1}

[回看译文](#part-1)
{.study-source}

1. *核心* **地图服务**　地图同时提供位置、道路、交通和路线信息，设计前需要限定本次支持的能力。

### 第一步　理解问题，确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

1. *核心* **设计范围**　围绕位置更新、导航、预计到达时间和地图渲染设计，保留不同出行方式。

2. *支撑* **原始路网**　假设已经得到数 TB 的道路数据，重点是把它处理成能快速查找的结构。

### 非功能性需求与约束 {#study-part-3}

[回看译文](#part-3)
{.study-source}

1. *核心* **导航体验**　定位方向要准确，移动时要流畅，同时还要控制电量和流量。

### 地图基础 {#study-part-4}

[回看译文](#part-4) · [图 18-1](#fig-18-1) · [图 18-2](#fig-18-2) · [图 18-3](#fig-18-3)
{.study-source}

1. *核心* **地图投影**　把球面位置映射到平面，不同投影对角度、形状和面积的保留程度不同。

2. *支撑* **地理编码**　把用户输入的地址转换成经纬度，反向地理编码则由坐标找到地址。

3. *支撑* **Geohash**　反复细分区域并追加编码，编码前缀相同的格子归属同一上级区域。

### 把道路数据转换为可搜索的图 {#study-part-5}

[回看译文](#part-5) · [图 18-4](#fig-18-4) · [图 18-5](#fig-18-5)
{.study-source}

1. *核心* **路网图**　用节点表示路口，用边表示可通行的道路，让算法可以沿边寻找路径。

2. *支撑* **路由瓦片**　保存局部路网及跨边界连接，需要时才加载下一块。

### 为什么要用分层的路由瓦片？ {#study-part-6}

[回看译文](#part-6) · [图 18-6](#fig-18-6)
{.study-source}

1. *核心* **路网层级**　街道、主干道和高速公路使用不同覆盖范围，长途搜索能跳过大量街区细节。

2. *支撑* **跨层连接**　匝道一类的连接使算法可以从局部道路进入覆盖范围更大的高速路网。

### 粗略估算 {#study-part-7}

[回看译文](#part-7)
{.study-source}

1. *核心* **存储量**　最高级别压缩后取 50 PB，逐级除以 4 求和，得到约 67 PB。

2. *支撑* **批量更新**　每 15 秒合并上报一次，平均请求量由约 300 万次每秒降到 20 万次每秒。

3. *支撑* **峰值预算**　按平均负载的五倍估计，服务端要支持每秒约 100 万次位置请求。

### 第二步　提出总体设计并达成共识 {#study-part-8}

[回看译文](#part-8)
{.study-source}

1. *核心* **访问路径**　客户端向后端请求定位与导航服务，静态地图图片可从 CDN 取得。

### 三个功能对应哪些服务？ {#study-part-9}

[回看译文](#part-9) · [图 18-7](#fig-18-7)
{.study-source}

1. *核心* **服务分工**　定位记录在哪里，导航决定怎么走，渲染负责把周围道路画到屏幕上。

### 定位服务怎样接收批量更新？ {#study-part-10}

[回看译文](#part-10) · [图 18-8](#fig-18-8) · [图 18-9](#fig-18-9)
{.study-source}

1. *核心* **位置批次**　每秒采样一次，累计 15 个带时间戳的坐标再发送，可以保留采样细节。

2. *支撑* **HTTP 持久连接**　多批请求复用连接，减少反复建连的开销。

### 导航服务的请求和响应 {#study-part-11}

[回看译文](#part-11)
{.study-source}

1. *核心* **路线参数**　起点和终点是最基本的请求参数。

2. *支撑* **折线编码**　响应中的 polyline 保存路线形状，客户端根据这组数据绘制路径。

### 何时需要重新渲染地图？ {#study-part-12}

[回看译文](#part-12) · [图 18-10](#fig-18-10) · [图 18-11](#fig-18-11)
{.study-source}

1. *核心* **预生成瓦片**　提前渲染固定网格，让相同区域的请求复用已有图片。

2. *支撑* **CDN**　内容分发网络把地图图片缓存在靠近用户的节点，减少回源次数。

3. *支撑* **流量估算**　每小时 75 MB 等于每分钟 1.25 MB，按 50 亿分钟计算，每天约需 62.5 亿 MB。

### 客户端怎样知道要下载哪些瓦片？ {#study-part-13}

[回看译文](#part-13) · [图 18-12](#fig-18-12)
{.study-source}

1. *核心* **客户端计算**　位置和缩放级别可直接算出瓦片 URL，但更换算法时要同步升级各端。

2. *支撑* **地图瓦片服务**　服务端返回当前格和邻接八格的地址，客户端再到 CDN 下载。

### 第三步　深入设计 {#study-part-14}

[回看译文](#part-14)
{.study-source}

1. *核心* **数据分工**　持续变化的位置、可复用的道路图、地点索引和静态地图图片适合不同的存储方式。

### 四种数据各自怎样存储？ {#study-part-15}

[回看译文](#part-15) · [图 18-13](#fig-18-13)
{.study-source}

1. *核心* **邻接表**　每个路口只列出与它相连的道路，便于算法逐点展开搜索。

2. *支撑* **对象存储**　把路网序列化成二进制文件后按区域保存，路线服务缓存常用瓦片。

3. *支撑* **地理编码库**　地点查询读多写少，适合按地址查找坐标。

### 从数据模型到服务设计 {#study-part-16}

[回看译文](#part-16)
{.study-source}

1. *核心* **服务边界**　分开处理位置上报、地图渲染与导航计算，避免所有请求都走相同的计算路径。

### 定位服务如何处理高频写入？ {#study-part-17}

[回看译文](#part-17) · [图 18-14](#fig-18-14) · [图 18-15](#fig-18-15)
{.study-source}

1. *核心* **分区键**　按用户 ID 聚集同一人的位置数据，再用时间戳排序，方便查最新位置和历史轨迹。

2. *支撑* **Kafka**　让实时路况、地图修正、分析和个性化服务分别消费同一条位置流。

### 地图渲染与缩放级别 {#study-part-18}

[回看译文](#part-18) · [图 18-16](#fig-18-16)
{.study-source}

1. *核心* **缩放级别**　每升一级，横纵方向的瓦片数各翻一倍，瓦片总数变成原来的四倍。

2. *支撑* **矢量瓦片**　传输路径和多边形，由客户端绘制。缩放时可以重新绘制，减轻位图放大的颗粒感。

### 导航服务怎样组合出一条路线？ {#study-part-19}

[回看译文](#part-19) · [图 18-17](#fig-18-17) · [图 18-18](#fig-18-18)
{.study-source}

1. *核心* **路线规划器**　协调寻路、时间估算和排序，合并各服务返回的结果。

2. *支撑* **A* 寻路**　从起点逐步搜索道路，按需要加载相邻瓦片，找出候选路径。

3. *支撑* **ETA**　结合路况和历史数据预测到达时间，用于比较候选路线。

4. *支撑* **路线排序**　先应用避开收费路等用户偏好，再按行程时间选择前 k 条。

### 途中发生拥堵，怎样更新 ETA 和重新规划路线？ {#study-part-20}

[回看译文](#part-20) · [图 18-19](#fig-18-19) · [图 18-20](#fig-18-20)
{.study-source}

1. *核心* **活跃路线**　服务器需要知道当前哪些用户正在导航，才能在路况变化时主动更新。

2. *支撑* **分层筛选**　沿起点所在瓦片向上找到覆盖终点的区域，先排除离事故很远的路线。

### 怎样把新路线推送给用户？ {#study-part-21}

[回看译文](#part-21) · [图 18-21](#fig-18-21)
{.study-source}

1. *核心* **路线推送**　长连接让服务端在途中主动发出新的路线和 ETA。

2. *支撑* **SSE 与 WebSocket**　前者支持服务端单向推送，后者还支持同一连接上的双向通信。

### 第四步　回顾设计 {#study-part-22}

[回看译文](#part-22)
{.study-source}

1. *核心* **多点导航**　当目的地不止一个时，还需在实时交通条件下决定各个地点的访问顺序。

## 四、逻辑关系 {#relations}

- 输入地址 → 地理编码 → 加载路网 → 计算候选路径 → 估算 ETA → 路线排序

- 移动或缩放 → 确定视口网格 → 获取瓦片地址 → 从 CDN 下载

- 位置流 → 更新路况 → 筛选活跃路线 → 重新估算用时并推送

## 五、易混淆点 {#mixups}

- **地图瓦片与路由瓦片**　地图瓦片提供可绘制的内容，路由瓦片保存节点、边以及它们的连接。

- **地理编码与 Geohash**　前者把地址转换成坐标，后者把坐标所在的区域编码。

- **距离最短与时间最短**　路径短也可能遇到拥堵，排序还要看实时路况与用户偏好。

- **采样次数与请求次数**　每秒记录一次，15 秒合成一个请求，采样点仍然有 15 个。

## 六、一句话总结 {#takeaway}

分开处理定位、寻路和绘图，再用实时路况更新导航。
