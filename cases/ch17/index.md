# 第 17 章 · 设计附近的朋友功能
# 第 17 章 · 设计附近的朋友功能
[ByteByteGo · Nearby Friends](https://bytebytego.com/courses/system-design-interview/nearby-friends)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">附近的朋友与附近的商家有什么不同？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>本章为移动应用中的“附近的朋友”（Nearby Friends）功能设计一个可扩展的后端。用户主动开启功能并授权访问位置后，手机上会显示一份距离较近的好友列表。现实中的例子可以参考 Facebook 推出这一功能的报道 <a href="/design-notes/cases/ch17/#ref-1">[1]</a>。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-1" data-td-book-kind="fig" data-td-book-num="17-1"><img src="./fig-17-1.webp" alt="Facebook 展示附近好友的界面 [1]" width="538" height="834" style="width:min(100%,538px);aspect-ratio:538/834" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-1</span> <span class="td-fig-caption">Facebook 展示附近好友的界面 <a href="#ref-1">[1]</a></span></figcaption></figure>
<p>如果读过<a href="/design-notes/cases/ch16/">第 16 章的附近地点搜索</a>，你可能会想，附近的朋友和附近的商家似乎很像，为什么还要另用一章？想想两者的位置就明白了。商家的地址通常固定不变，好友却随时可能在移动，两边的位置都在更新。</p>
<h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>任何像 Facebook 这样规模的后台系统都很复杂。在开始设计之前，我们需要提出澄清性问题，以缩小范围。</p>
<h4 id="附近到底有多近">附近到底有多近？<a class="td-heading-self-link" href="#%e9%99%84%e8%bf%91%e5%88%b0%e5%ba%95%e6%9c%89%e5%a4%9a%e8%bf%91" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　“附近”在地理上有多近？</p>
<p><strong>面试官</strong>　先以 5 英里为半径，这个数值应该可以调整。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　能否直接按两人之间的直线距离计算？比如中间隔着一条河，实际走过去会更远。</p>
<p><strong>面试官</strong>　可以，这个假设合理。</p>
</blockquote>
<h4 id="用户规模和位置记录">用户规模和位置记录<a class="td-heading-self-link" href="#%e7%94%a8%e6%88%b7%e8%a7%84%e6%a8%a1%e5%92%8c%e4%bd%8d%e7%bd%ae%e8%ae%b0%e5%bd%95" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　应用有多少用户？我能否假设有 10 亿用户，其中 10% 使用附近好友功能？</p>
<p><strong>面试官</strong>　可以，按这个规模估算。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　需要保存历史位置吗？</p>
<p><strong>面试官</strong>　需要。历史位置有多种用途，例如训练机器学习模型。</p>
</blockquote>
<h4 id="离线用户和隐私边界">离线用户和隐私边界<a class="td-heading-self-link" href="#%e7%a6%bb%e7%ba%bf%e7%94%a8%e6%88%b7%e5%92%8c%e9%9a%90%e7%a7%81%e8%be%b9%e7%95%8c" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　好友超过 10 分钟没有活动，就从列表移除，还是继续展示最后一次已知位置？</p>
<p><strong>面试官</strong>　可以假设不再展示不活跃的好友。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　还需要考虑隐私和数据法规，例如 GDPR 和 CCPA吗？</p>
<p><strong>面试官</strong>　这是个好问题。为了简化这次讨论，暂时把它放在范围之外。</p>
</blockquote>
<h3 id="part-3">功能需求<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<ul>
<li>
<p>用户能在手机上查看附近好友。列表中的每一项都要给出两人之间的距离，并用时间戳表示这个距离上次是什么时候更新的。</p>
</li>
<li>
<p>附近的好友列表应每隔几秒更新一次。</p>
</li>
</ul>
<h3 id="part-4">非功能性需求<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<ul>
<li>
<p><strong>低延迟。</strong> 好友的位置改变后，用户应该能及时收到更新。</p>
</li>
<li>
<p><strong>可靠性。</strong> 服务整体需要可靠，偶尔丢失个别位置采样点可以接受。</p>
</li>
<li>
<p><strong>最终一致性。</strong> 位置存储无须强一致，各个副本收到更新的时间相差几秒也可以接受。</p>
</li>
</ul>
<h3 id="part-5">估算位置更新量<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>我们先做一个粗略估计，以确定我们的解决方案可能需要应对的潜在规模和挑战。以下列出了一些约束和假设：</p>
<ul>
<li>
<p>“附近的朋友”被定义为其所在位置在 5 英里半径内的朋友。</p>
</li>
<li>
<p>位置刷新间隔为 30 秒。原因在于人类的行走速度较慢（平均每小时 3-4 英里）。30 秒内的移动距离对“附近好友”功能影响不大。</p>
</li>
<li>
<p>平均每天有 1 亿用户使用“附近好友”功能。</p>
</li>
<li>
<p>假设并发用户数占 DAU 的 10%，因此并发用户数为 1000 万。</p>
</li>
<li>
<p>平均每个用户有 400 个好友。假设他们都使用“附近的好友”功能。</p>
</li>
<li>
<p>应用每页显示 20 个附近的好友，并可根据要求加载更多附近的好友。</p>
</li>
</ul>
<p><strong>位置更新 QPS 的估算</strong></p>
<p>并发用户数为 1 亿 × 10% = <strong>1,000 万</strong>。</p>
<p>每位用户每 30 秒上报一次位置。</p>
<p>位置更新 QPS 约为 1,000 万 ÷ 30，按本章估算约 <strong>33.4 万次/秒</strong>。</p>
<h2 id="part-6">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h2>
<p>下面依次讨论总体架构、API 设计和数据模型。</p>
<p>在其他章节中，我们通常会在总体设计之前讨论 API 设计和数据模型。然而，针对这个问题，客户端和服务器之间的通信协议可能不是简单的 HTTP 协议，因为我们需要向所有朋友推送位置数据。如果不了解总体设计，很难知道这些 API 具体是什么样子。因此，我们先讨论总体设计。</p>
<h3 id="part-7">设备直连还是共享后端？<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>从高层来看，这个问题需要一种高效的消息传递设计。从概念上讲，用户希望从附近每个活跃好友那里接收位置更新。理论上，它可以纯粹以点对点方式实现，也就是说，用户可以与附近所有其他活跃朋友保持持续连接（见<a href="/design-notes/cases/ch17/#fig-17-2">图 17-2</a>）。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-2" data-td-book-kind="fig" data-td-book-num="17-2"><img src="./fig-17-2.webp" alt="设备之间直接建立点对点连接" width="808" height="445" style="width:min(100%,808px);aspect-ratio:808/445" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-2</span> <span class="td-fig-caption">设备之间直接建立点对点连接</span></figcaption></figure>
<p>这种方案对于连接有时不稳定且耗电预算紧张的移动设备来说并不实用，但这一想法为整体设计方向提供了一些启示。</p>
<p>更实用的设计会采用共享后端，外观如下：</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-3" data-td-book-kind="fig" data-td-book-num="17-3"><img src="./fig-17-3.webp" alt="由共享后端接收位置，再分发给好友" width="901" height="332" style="width:min(100%,901px);aspect-ratio:901/332" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-3</span> <span class="td-fig-caption">由共享后端接收位置，再分发给好友</span></figcaption></figure>
<p><a href="/design-notes/cases/ch17/#fig-17-3">图 17-3</a> 中后端的职责是什么？</p>
<ul>
<li>
<p>接收所有活跃用户的定位更新。</p>
</li>
<li>
<p>对于每次位置更新，找到所有应该收到信息的活跃好友，并转发到这些用户的设备上。</p>
</li>
<li>
<p>如果两名用户之间的距离超过某个阈值，请不要将其转发到收件人的设备。</p>
</li>
</ul>
<p>这三件事听起来很简单，难点在于规模。1,000 万活跃用户每 30 秒更新一次位置，每秒就有约 33.4 万次更新。如果每人平均有 400 个好友，其中约 10% 在线且在附近，每次上报平均要转发给 40 人。按 334,000 × 400 × 10% 计算，约为每秒 1,336 万次转发，后文按每秒约 <strong>1,400 万次</strong> 估算容量。</p>
<h3 id="part-8">用哪些组件完成一次位置推送？<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>我们首先会在较低规模上为后端设计一个总体设计。在后续深度分析部分，我们将优化设计以适应规模。</p>
<p><a href="/design-notes/cases/ch17/#fig-17-4">图 17-4</a> 展示了应满足功能要求的基本设计。让我们来梳理设计中的每个组成部分。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-4" data-td-book-kind="fig" data-td-book-num="17-4"><img src="./fig-17-4.webp" alt="附近好友系统的连接、位置存储与消息分发" width="1042" height="872" style="width:min(100%,1042px);aspect-ratio:1042/872" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-4</span> <span class="td-fig-caption">附近好友系统的连接、位置存储与消息分发</span></figcaption></figure>
<h4 id="负载均衡器">负载均衡器<a class="td-heading-self-link" href="#%e8%b4%9f%e8%bd%bd%e5%9d%87%e8%a1%a1%e5%99%a8" aria-label="链接到此标题"></a>
</h4>
<p>负载均衡器位于 RESTful API 服务器和有状态的双向 WebSocket 服务器之前，负责把请求与连接分散到不同实例上。</p>
<h4 id="restful-api-服务器">RESTful API 服务器<a class="td-heading-self-link" href="#restful-api-%e6%9c%8d%e5%8a%a1%e5%99%a8" aria-label="链接到此标题"></a>
</h4>
<p>这是一个由无状态 HTTP 服务器组成的集群，用于处理典型的请求/响应流量。<a href="/design-notes/cases/ch17/#fig-17-5">图 17-5</a> 高亮标出了 API 请求的路径。这个 API 层负责辅助任务，比如添加/删除好友、更新用户资料等。这些非常常见，我们就不作更详细的说明了。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-5" data-td-book-kind="fig" data-td-book-num="17-5"><img src="./fig-17-5.webp" alt="HTTP 请求经负载均衡器到达 API 服务和用户数据库" width="1017" height="875" style="width:min(100%,1017px);aspect-ratio:1017/875" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-5</span> <span class="td-fig-caption">HTTP 请求经负载均衡器到达 API 服务和用户数据库</span></figcaption></figure>
<h4 id="websocket-服务器">WebSocket 服务器<a class="td-heading-self-link" href="#websocket-%e6%9c%8d%e5%8a%a1%e5%99%a8" aria-label="链接到此标题"></a>
</h4>
<p>这是一个由有状态服务器组成的集群，负责对朋友位置的近实时更新。每个客户端都维护一个与其中一台服务器的持久 WebSocket 连接。当来自搜索半径内的朋友提供位置更新时，更新会通过该连接发送给客户端。</p>
<p>WebSocket 服务器还要在客户端初始化时，向手机发送附近所有在线好友的位置。后面会进一步说明这一步是怎么做的。</p>
<p>注意，“WebSocket 连接”和“WebSocket 连接处理器”在本章中可互换使用。</p>
<h4 id="redis-位置缓存">Redis 位置缓存<a class="td-heading-self-link" href="#redis-%e4%bd%8d%e7%bd%ae%e7%bc%93%e5%ad%98" aria-label="链接到此标题"></a>
</h4>
<p>Redis 用于存储每个活跃用户的最新位置数据。缓存中的每个条目都设置了一个生存时间（TTL）。当 TTL 到期时，用户不再处于活动状态，位置数据将从缓存中删除。每次更新都会刷新 TTL。其他支持 TTL 的 KV 存储也可以被使用。</p>
<h4 id="用户数据库">用户数据库<a class="td-heading-self-link" href="#%e7%94%a8%e6%88%b7%e6%95%b0%e6%8d%ae%e5%ba%93" aria-label="链接到此标题"></a>
</h4>
<p>用户数据库保存个人资料和好友关系。关系型数据库和 NoSQL 数据库都能承担这项工作。</p>
<h4 id="位置历史数据库">位置历史数据库<a class="td-heading-self-link" href="#%e4%bd%8d%e7%bd%ae%e5%8e%86%e5%8f%b2%e6%95%b0%e6%8d%ae%e5%ba%93" aria-label="链接到此标题"></a>
</h4>
<p>该数据库存储用户的历史位置数据。它与“附近好友”功能没有直接关联。</p>
<h4 id="redis-发布订阅服务">Redis 发布订阅服务<a class="td-heading-self-link" href="#redis-%e5%8f%91%e5%b8%83%e8%ae%a2%e9%98%85%e6%9c%8d%e5%8a%a1" aria-label="链接到此标题"></a>
</h4>
<p>Redis 发布订阅 <a href="/design-notes/cases/ch17/#ref-2">[2]</a> 是一种轻量级的消息总线。创建频道的成本很低，几 GB 内存的 Redis 服务器就能容纳数百万个频道（也称为主题）。<a href="/design-notes/cases/ch17/#fig-17-6">图 17-6</a> 展示了它的工作方式。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-6" data-td-book-kind="fig" data-td-book-num="17-6"><img src="./fig-17-6.webp" alt="每位发布者都有自己的位置频道，好友订阅对应频道" width="1177" height="491" style="width:min(100%,1177px);aspect-ratio:1177/491" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-6</span> <span class="td-fig-caption">每位发布者都有自己的位置频道，好友订阅对应频道</span></figcaption></figure>
<p>WebSocket 服务器把刚收到的位置发布到该用户自己的 Redis 频道。每位活跃好友都有一个连接处理器，负责订阅这个频道。更新到达后，处理器会重新计算双方的距离。只要距离仍在搜索半径内，就把新位置和时间戳通过 WebSocket 发给好友的客户端。其他支持轻量级频道的消息总线也能承担这个角色。</p>
<p>既然我们已经了解了每个组件的作用，接下来我们来看看从系统角度看用户位置发生变化时会发生什么。</p>
<h3 id="part-9">位置更新如何送达好友？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>移动客户端通过持久的 WebSocket 连接定期上报位置。<a href="/design-notes/cases/ch17/#fig-17-7">图 17-7</a> 展示了一次上报经过的各个环节。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-7" data-td-book-kind="fig" data-td-book-num="17-7"><img src="./fig-17-7.webp" alt="一次位置上报如何触发存储、缓存更新与好友通知" width="1117" height="918" style="width:min(100%,1117px);aspect-ratio:1117/918" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-7</span> <span class="td-fig-caption">一次位置上报如何触发存储、缓存更新与好友通知</span></figcaption></figure>
<ol>
<li>
<p>移动客户端向负载均衡器发送位置更新。</p>
</li>
<li>
<p>负载均衡器会将位置更新转发到该客户端的 WebSocket 服务器上的持久连接。</p>
</li>
<li>
<p>WebSocket 服务器会将位置数据保存到位置历史数据库中。</p>
</li>
<li>
<p>WebSocket 服务器会更新位置缓存中的新位置。更新会刷新 TTL。WebSocket 服务器还会将新位置保存在用户 WebSocket 连接处理器中的变量中，以便后续计算距离。</p>
</li>
<li>
<p>WebSocket 服务器把位置发布到用户自己的 Redis 频道。图中的第 3 至第 5 步互不依赖，可以并行执行。</p>
</li>
<li>
<p>Redis 将更新广播给该频道的所有订阅者，也就是在线好友对应的 WebSocket 连接处理器。</p>
</li>
<li>
<p>每个处理器都保存着自己所服务的好友的最近位置。服务器用这份坐标和消息里的新坐标计算两人的距离。</p>
</li>
<li>
<p>如果两人距离不超过搜索半径，服务器就把新位置和最后更新时间发给这位好友的手机。否则丢弃本次更新。最后这一步没有画在图中。</p>
</li>
</ol>
<p>这个过程决定了每次更新会到达哪些人。再看<a href="/design-notes/cases/ch17/#fig-17-8">图 17-8</a> 中的具体例子，先约定两组好友关系。</p>
<ul>
<li>
<p>用户 1 的朋友：用户 2、用户 3 和用户 4。</p>
</li>
<li>
<p>用户 5 的朋友：用户 4 和用户 6。</p>
</li>
</ul>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-8" data-td-book-kind="fig" data-td-book-num="17-8"><img src="./fig-17-8.webp" alt="用户 1 和用户 5 发布位置，用户 4 同时订阅两个频道" width="1168" height="964" style="width:min(100%,1168px);aspect-ratio:1168/964" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-8</span> <span class="td-fig-caption">用户 1 和用户 5 发布位置，用户 4 同时订阅两个频道</span></figcaption></figure>
<ol>
<li>
<p>当用户 1 的位置发生变化时，其位置更新会发送到 WebSocket 服务器，该服务器保存着用户 1 的连接。</p>
</li>
<li>
<p>该位置会发布到用户 1 在 Redis 发布订阅服务器中的频道中。</p>
</li>
<li>
<p>Redis 发布订阅服务器会向所有订阅者广播位置更新。在这种情况下，订阅者是 WebSocket 连接处理器（用户 1 的好友）。</p>
</li>
<li>
<p>如果发送位置的用户（用户 1）与订阅者（用户 2）之间的距离不超过搜索半径，则新位置会发送给客户端（用户 2）。</p>
</li>
<li>
<p>对频道中的每个订阅者重复这个判断。每人平均有 400 位好友，其中约 10% 在线且在附近，因此每次上报平均需要向约 40 人推送。</p>
</li>
</ol>
<h3 id="part-10">五种 WebSocket 消息与 HTTP 接口<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>既然我们已经创建了总体设计，接下来列出所需的 API。</p>
<p>WebSocket：用户通过 WebSocket 协议发送和接收位置更新。至少，我们需要以下 API。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">操作</th>
      <th scope="col" style="text-align: left">发送方与请求内容</th>
      <th scope="col" style="text-align: left">接收或返回的数据</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">1. 定期上报位置</td>
      <td style="text-align: left">客户端发送纬度、经度和时间戳</td>
      <td style="text-align: left">无需响应</td>
    </tr>
    <tr>
      <td style="text-align: left">2. 接收位置更新</td>
      <td style="text-align: left">服务器向客户端推送</td>
      <td style="text-align: left">好友的位置和时间戳</td>
    </tr>
    <tr>
      <td style="text-align: left">3. 初始化 WebSocket</td>
      <td style="text-align: left">客户端发送纬度、经度和时间戳</td>
      <td style="text-align: left">客户端收到好友的位置数据</td>
    </tr>
    <tr>
      <td style="text-align: left">4. 订阅新好友</td>
      <td style="text-align: left">WebSocket 服务器发送好友 ID</td>
      <td style="text-align: left">好友最近一次的纬度、经度和时间戳</td>
    </tr>
    <tr>
      <td style="text-align: left">5. 取消订阅</td>
      <td style="text-align: left">WebSocket 服务器发送好友 ID</td>
      <td style="text-align: left">无需响应</td>
    </tr>
  </tbody>
</table>
</div>

<p><strong>HTTP 请求。</strong> API 服务器负责添加或删除好友、更新用户资料等常见操作，这里不再逐个展开。</p>
<h3 id="part-11">最新位置和位置历史怎样存？<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>另一个需要讨论的重要因素是数据模型。我们在总体设计中已经谈过用户数据库，现在我们重点关注位置缓存和位置历史数据库。</p>
<h4 id="位置缓存">位置缓存<a class="td-heading-self-link" href="#%e4%bd%8d%e7%bd%ae%e7%bc%93%e5%ad%98" aria-label="链接到此标题"></a>
</h4>
<p>位置缓存存储所有已开启“附近好友”功能的活跃用户的最新位置。我们用 Redis 来做这个缓存。缓存的键/值如<a href="/design-notes/cases/ch17/#tbl-17-1">表 17-1</a> 所示。</p>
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
      <td style="text-align: left"><code>user_id</code></td>
      <td style="text-align: left"><code>{latitude, longitude, timestamp}</code></td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-17-1" class="guide-table-caption"><strong>表 17-1</strong>　位置缓存的键和值</p>
<p>为什么我们不用数据库来存储位置数据呢？</p>
<p>“附近的好友”功能只关心用户当前的位置。因此，我们只需为每个用户存储一个位置。Redis 是一个极佳的选择，因为它提供超快速的读写操作。它支持 TTL，我们用它来自动清除那些不再活跃的用户。现有位置无需长期存储。如果 Redis 实例宕机，我们可以用一个空的新实例替换它，并让缓存随着新位置更新不断传入而填充。活跃用户可能会在新缓存预热期间错过朋友发送的位置更新一两次。这是一个可以接受的权衡。在深度分析部分，我们将讨论在缓存被替换时如何减轻对用户的影响。</p>
<h4 id="位置历史数据库-1">位置历史数据库<a class="td-heading-self-link" href="#%e4%bd%8d%e7%bd%ae%e5%8e%86%e5%8f%b2%e6%95%b0%e6%8d%ae%e5%ba%93-1" aria-label="链接到此标题"></a>
</h4>
<p>位置历史数据库存储用户的历史位置数据，架构如下所示：</p>
<div class="td-code td-code--untitled" id="td-code-ce78d2fe-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-ce78d2fe-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">user_id    latitude    longitude    timestamp</span></span></code></pre></div></div>
</div>
<p>这个数据库需要应对大量写入，还要能横向扩展。Cassandra 是一种选择。也可以使用关系型数据库，不过单个实例装不下全部历史记录，需要分片。最简单的办法是按用户 ID 分片，既能让负载较均匀地分布，又容易维护。</p>
<h2 id="part-12">第三步　深入设计<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h2>
<p>前面的总体设计在一般规模下可以工作。现在把并发用户数提高到题目要求的规模，逐个寻找瓶颈，再看怎样解决。</p>
<h3 id="part-13">各个组件怎样扩展？<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<h4 id="api-服务器">API 服务器<a class="td-heading-self-link" href="#api-%e6%9c%8d%e5%8a%a1%e5%99%a8" aria-label="链接到此标题"></a>
</h4>
<p>扩展 RESTful API 层级的方法已经非常清楚。这些是无状态服务器，有许多方法可以根据 CPU 使用率、负载或 I/O 自动扩展集群。我们在这里不展开详细讨论。</p>
<h4 id="websocket-服务器-1">WebSocket 服务器<a class="td-heading-self-link" href="#websocket-%e6%9c%8d%e5%8a%a1%e5%99%a8-1" aria-label="链接到此标题"></a>
</h4>
<p>对于 WebSocket 集群，根据使用情况自动扩展并不困难。然而，WebSocket 服务器是有状态的，因此在移除现有节点时必须谨慎。在移除节点之前，所有现有连接应被允许排空。为此，我们可以在负载均衡器标记某个节点为“排空中”，这样就不会有新的 WebSocket 连接被路由到排空中的服务器上。一旦所有现有连接关闭（或经过相当长的等待），服务器就会被移除。</p>
<p>在 WebSocket 服务器上发布新版本的应用软件也需要同样的谨慎。</p>
<p>有状态服务器的自动扩缩容还要和负载均衡器配合。大多数云负载均衡器都能支持上述连接管理。</p>
<h3 id="part-14">客户端初始化时，怎样找到第一批好友？<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>移动客户端在启动时与某个 WebSocket 服务器实例建立持久的 WebSocket 连接。每个连接都是长期运行的。大多数现代语言都能在相对较小的内存占用下维持许多长期连接。</p>
<p>当 WebSocket 连接初始化时，客户端发送用户的初始位置，服务器在 WebSocket 连接处理器中执行以下任务。</p>
<ol>
<li>
<p>它会更新用户在位置缓存中的位置。</p>
</li>
<li>
<p>它将位置保存在连接处理器的变量中，以便后续计算。</p>
</li>
<li>
<p>它会从用户数据库加载用户的所有好友。</p>
</li>
<li>
<p>它会向位置缓存发起一个批量请求，获取所有朋友的位置。注意，因为我们在位置缓存中的每个条目设置了与不活跃超时期相匹配的 TTL，如果朋友处于非活动状态，那么他们的位置就不会出现在位置缓存中。</p>
</li>
<li>
<p>对于缓存返回的每个位置，服务器计算该位置用户与好友之间的距离。如果距离在搜索半径内，则通过 WebSocket 连接返回好友的个人资料、位置和最后更新时间戳。</p>
</li>
<li>
<p>对于每个朋友，服务器都会订阅该朋友在 Redis 发布订阅服务器上的频道。我们稍后会解释我们如何使用 Redis 发布订阅。由于创建新频道成本低廉，用户会订阅所有活跃和非活跃的好友。不活跃的好友会在 Redis 发布订阅服务器上占用少量内存，但它们不会消耗任何 CPU 或 I/O（因为它们不发布更新），直到它们上线。</p>
</li>
<li>
<p>它会把用户当前的位置发送到用户在 Redis 发布订阅服务器上的频道。</p>
</li>
</ol>
<h3 id="part-15">用户资料和好友关系如何分片？<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>用户数据库包含两组不同的数据。用户资料（用户 ID、用户名、个人资料网址等）以及好友关系。在我们的设计规模下，这些数据集很可能无法容纳在单一关系型数据库实例中。好消息是，数据可以通过基于用户 ID 的分片实现横向扩展。关系型数据库分片是一种非常常见的技术。</p>
<p>顺便说一句，在我们设计的规模下，用户和好友关系数据集很可能会由专门团队管理，并通过内部 API 开放。在这种情况下，WebSocket 服务器将使用内部 API，而不是直接查询数据库，以获取用户和好友关系相关的数据。无论是通过 API 访问还是直接数据库查询，在功能或性能方面都没有太大区别。</p>
<h3 id="part-16">最新位置缓存的容量与写入压力<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<p>我们选择 Redis 来缓存所有活跃用户的最新位置。如前所述，我们还为每个键设置了 TTL。TTL 会在每次位置更新时续期。这对最大内存使用量设定了上限。在峰值有 1000 万活跃用户，且每个位置占用不超过 100 字节的情况下，一台拥有数 GB 内存的现代 Redis 服务器应能轻松保存所有用户的位置信息。</p>
<p>然而，由于大约每 30 秒更新 1000 万活跃用户，Redis 服务器将需要每秒处理 33.4 万次更新。即使对于现代高端服务器来说，这个数字可能也稍嫌过高。幸运的是，这些缓存数据很容易被分片。每个用户的位置数据是独立的，我们可以通过根据用户 ID 分片位置数据，将负载均匀分配到多个 Redis 服务器之间。</p>
<p>为了提高可用性，我们可以将每个分片上的位置数据复制到备用节点。如果主节点宕机，可以迅速提升备用节点以减少停机时间。</p>
<h3 id="part-17">Redis 频道需要保存哪些状态？<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<p>Redis 发布订阅在这里负责把一位用户的更新送给在线好友。第一个订阅者出现时就能建立频道，如果频道没有订阅者，发过去的消息会被丢弃，给服务器带来的负担很小。Redis 用哈希表和链表 <a href="/design-notes/cases/ch17/#ref-3">[3]</a> 记录订阅者。用户离线期间没有位置更新，对应频道只占少量内存，不再持续消耗 CPU 分发消息。这个特点带来了一种更简单的设计。</p>
<p>我们会为每个使用“附近好友”功能的用户分配一个独特的频道。用户在应用初始化时，无论好友是否在线，都会订阅每个好友的频道。这简化了设计，因为后端无需在好友活跃时订阅其频道，或在好友不活跃时处理取消订阅。</p>
<p>代价是设计会占用更多内存。正如我们稍后将看到的，内存使用不太可能是瓶颈。在这种情况下，为了更简单的架构而牺牲更高的内存使用是值得的。</p>
<h3 id="part-18">订阅集群需要多少台服务器？<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p>我们来计算一下内存和 CPU 使用率。</p>
<h4 id="先按内存估算">先按内存估算<a class="td-heading-self-link" href="#%e5%85%88%e6%8c%89%e5%86%85%e5%ad%98%e4%bc%b0%e7%ae%97" aria-label="链接到此标题"></a>
</h4>
<p>假设每个使用“附近好友”功能的用户都分配了一个频道，我们需要 1 亿个频道（10 亿 × 10%）。假设用户平均有 100 个活跃好友使用此功能（包括附近或不在的朋友），并且需要内部哈希表和链表中约 20 字节的指针来跟踪每个订阅者，那么需要大约 200 GB（1 亿 × 20 字节 × 100 个好友 / 10^9 = 200 GB）来存储所有频道。对于一个拥有 100 GB 内存的现代服务器，我们需要大约 2 台 Redis 发布订阅服务器来容纳所有频道。</p>
<h4 id="再按每秒推送量估算">再按每秒推送量估算<a class="td-heading-self-link" href="#%e5%86%8d%e6%8c%89%e6%af%8f%e7%a7%92%e6%8e%a8%e9%80%81%e9%87%8f%e4%bc%b0%e7%ae%97" aria-label="链接到此标题"></a>
</h4>
<p>前面估算的推送量约为每秒 1,400 万次。没有基准测试，很难断定一台现代 Redis 服务器每秒能推送多少条消息，但单机显然承担不了全部负载。保守地假设一台配备千兆网卡的服务器每秒能完成 10 万次推送，就需要 1,400 万 ÷ 10 万 = <strong>140 台</strong>。位置消息很小，这个估计可能偏保守，实际需要的机器数可能少得多。</p>
<p>通过计算，我们可以得出结论：</p>
<ul>
<li>
<p>Redis 发布订阅服务器的瓶颈是 CPU 占用率，而不是内存占用。</p>
</li>
<li>
<p>为了支持我们的规模，我们需要一个分布式的 Redis 发布订阅集群。</p>
</li>
</ul>
<h3 id="part-19">给分布式 Redis 频道选择节点<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h3>
<p>我们如何将这些频道分发到数百个 Redis 服务器？好消息是，这些频道彼此独立。这让通过分片方式在多个发布订阅服务器之间传播频道相对容易，基于发布者的用户 ID。不过从实际操作角度说，面对数百个发布订阅服务器，我们需要更详细地说明如何实现这一点，以确保在运营上相对可控，因为服务器不可避免地会不时宕机。</p>
<p>在这里，我们将一个服务发现组件引入设计。市面上有许多服务发现软件包，其中 etcd<a href="/design-notes/cases/ch17/#ref-4">[4]</a> 和 ZooKeeper <a href="/design-notes/cases/ch17/#ref-5">[5]</a> 是最受欢迎的。我们对服务发现组件的需求非常基础。我们需要这两个功能：</p>
<p>能够在服务发现组件中保留服务器列表，并配有简单的用户界面或 API 来更新它。从根本上说，服务发现是一个用于存储配置数据的小型键值存储。以<a href="/design-notes/cases/ch17/#fig-17-9">图 17-9</a> 为例，哈希环的键和值可能如下：</p>
<div class="td-code td-code--untitled" id="td-code-ce78d2fe-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-ce78d2fe-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">/config/pub_sub_ring = [&#34;p_1&#34;, &#34;p_2&#34;, &#34;p_3&#34;, &#34;p_4&#34;]</span></span></code></pre></div></div>
</div>
<p>客户端（此处指 WebSocket 服务器）能够订阅对“值”（Redis 发布订阅服务器）的所有更新。</p>
<p>在上面的配置键下，服务发现组件维护所有活跃 Redis 发布订阅节点组成的哈希环。发布者和订阅者使用同一套规则，按频道名找到负责该频道的节点。<a href="/design-notes/cases/ch17/#fig-17-9">图 17-9</a> 中，频道 2 落在节点 1 负责的区间。哈希环的细节可回看<a href="/design-notes/cases/ch5/">第 5 章的一致性哈希</a> 或参考资料 <a href="/design-notes/cases/ch17/#ref-6">[6]</a>。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-9" data-td-book-kind="fig" data-td-book-num="17-9"><img src="./fig-17-9.webp" alt="一致性哈希环中由节点 p_1 负责的频道范围" width="1719" height="1950" style="width:min(100%,1719px);aspect-ratio:1719/1950" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-9</span> <span class="td-fig-caption">一致性哈希环中由节点 p_1 负责的频道范围</span></figcaption></figure>
<p><a href="/design-notes/cases/ch17/#fig-17-10">图 17-10</a> 显示了当 WebSocket 服务器向用户频道发布位置更新时会发生什么。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-10" data-td-book-kind="fig" data-td-book-num="17-10"><img src="./fig-17-10.webp" alt="WebSocket 服务器按频道名查找目标 Redis 节点" width="937" height="916" style="width:min(100%,937px);aspect-ratio:937/916" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-10</span> <span class="td-fig-caption">WebSocket 服务器按频道名查找目标 Redis 节点</span></figcaption></figure>
<ol>
<li>
<p>WebSocket 服务器会参考哈希环，以确定要写入的 Redis 发布订阅服务器。真实数据存储在服务发现中，但为了提高效率，可以在每个 WebSocket 服务器上缓存哈希环的副本。WebSocket 服务器订阅哈希环上的任何更新，以保持本地内存副本的最新。</p>
</li>
<li>
<p>WebSocket 服务器将位置更新发布到该 Redis 发布订阅服务器上的用户频道。</p>
</li>
</ol>
<p>订阅频道获取位置更新也使用相同的机制。</p>
<h3 id="part-20">哪些状态让订阅集群难以扩缩容？<a class="td-heading-self-link" href="#part-20" aria-label="链接到此标题"></a>
</h3>
<p>我们应该如何扩展 Redis 发布订阅服务器集群？我们应该根据交通模式每天调整规模吗？这在无状态服务器中非常常见，因为风险低且节省成本。为了回答这些问题，我们来看看 Redis 发布订阅服务器集群的一些属性。</p>
<p>通过 发布订阅 通道发送的消息不会被存储在内存或磁盘上。这些内容会发送给所有频道订阅者，随后立即被移除。如果没有订阅者，消息就会直接被丢弃。从这个意义上说，通过发布订阅渠道传输的数据是无状态的。</p>
<p>这里还有一类必须保留的状态，即每个频道的订阅者名单。替换服务器、在哈希环上增加或删除节点，都可能让频道迁移。所有受影响的订阅者都要知道变动，先取消旧节点上的订阅，再到新节点订阅同一频道。因此，扩缩容要让服务器和订阅者协调行动，尽量缩短消息中断的时间。</p>
<p>因此，在运维上应当像管理存储集群一样管理 Redis 发布订阅集群。增加或移除节点都会带来操作成本和风险。一般会在日常高峰所需的容量之外再留出余量，减少不必要的扩缩容。</p>
<p>当我们不可避免地必须进行规模扩展时，请留意以下潜在问题：</p>
<p>当我们调整集群大小时，许多频道会被移动到哈希环上的不同服务器。当服务发现组件通知所有 WebSocket 服务器哈希环更新时，会出现大量重新订阅请求。</p>
<p>在这些批量重新订阅事件中，客户端可能会错过一些位置更新。虽然偶尔的失误对我们的设计来说是可以接受的，但我们应尽量减少发生率。</p>
<p>由于可能中断，调整规模应在使用量最低时进行。</p>
<p>真正需要调整集群规模时，可以按以下顺序操作。</p>
<ol>
<li>
<p>确定新的环大小，如果要扩展，就配置足够的新服务器。</p>
</li>
<li>
<p>用新内容更新哈希环的键。</p>
</li>
<li>
<p>观察监控面板。重订阅集中发生时，WebSocket 集群的 CPU 使用率可能短暂升高。</p>
</li>
</ol>
<p>使用<a href="/design-notes/cases/ch17/#fig-17-9">图 17-9</a> 中的哈希环，如果我们添加两个新节点，比如 p_5 和 p_6，哈希环将像这样更新：</p>
<div class="td-code td-code--untitled" id="td-code-ce78d2fe-fence-2" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="2">
  <div class="td-code__viewport" id="td-code-ce78d2fe-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">扩容前  [&#34;p_1&#34;, &#34;p_2&#34;, &#34;p_3&#34;, &#34;p_4&#34;]
</span></span><span class="line"><span class="cl">扩容后  [&#34;p_1&#34;, &#34;p_2&#34;, &#34;p_3&#34;, &#34;p_4&#34;, &#34;p_5&#34;, &#34;p_6&#34;]</span></span></code></pre></div></div>
</div>
<h3 id="part-21">怎样替换故障节点？<a class="td-heading-self-link" href="#part-21" aria-label="链接到此标题"></a>
</h3>
<p>更换现有 Redis 发布订阅服务器的运营风险要低得多。它不会导致大量通道被移动。只需处理被替换服务器上的频道。这很好，因为服务器不可避免地会宕机，需要定期更换。</p>
<p>当发布订阅服务器宕机时，监控软件应通知值班操作员。监控软件如何监控发布订阅服务器的健康状况超出本章范围，因此不在此涵盖。值班操作员在服务发现中更新哈希环配置，用新的备用节点替换故障节点。WebSocket 服务器会收到更新通知，然后每个服务器通知其连接处理器重新订阅新 发布订阅服务器上的频道。每个 WebSocket 处理器都会保存其已订阅的所有频道列表，在收到服务器通知后，会将每个频道与哈希环进行核对，以判断某个频道是否需要在新服务器上重新订阅。</p>
<p>以<a href="/design-notes/cases/ch17/#fig-17-9">图 17-9</a> 的哈希环为例。假设 <code>p_1</code> 宕机，用 <code>p_1_new</code> 替换它，节点列表会发生以下变化。</p>
<div class="td-code td-code--untitled" id="td-code-ce78d2fe-fence-3" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="2">
  <div class="td-code__viewport" id="td-code-ce78d2fe-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">替换前  [&#34;p_1&#34;,     &#34;p_2&#34;, &#34;p_3&#34;, &#34;p_4&#34;]
</span></span><span class="line"><span class="cl">替换后  [&#34;p_1_new&#34;, &#34;p_2&#34;, &#34;p_3&#34;, &#34;p_4&#34;]</span></span></code></pre></div></div>
</div>
<figure class="case-diagram word-group paired" id="fig-17-11" data-td-book-kind="fig" data-td-book-num="17-11"><div class="word-parts"><figure class="case-diagram word-panel" id="fig-17-11a"><img src="./fig-17-11a.webp" alt="原节点 p_1 管理灰色区间" width="1036" height="1096" style="width:min(100%,1036px);aspect-ratio:1036/1096" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-11a</span> <span class="td-fig-caption">原节点 p_1 管理灰色区间</span></figcaption></figure><figure class="case-diagram word-panel" id="fig-17-11b"><img src="./fig-17-11b.webp" alt="p_1_new 接管相同区间" width="1158" height="1096" style="width:min(100%,1158px);aspect-ratio:1158/1096" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-11b</span> <span class="td-fig-caption">p_1_new 接管相同区间</span></figcaption></figure></div><figcaption><span class="td-fig-label">图 17-11</span> <span class="td-fig-caption">替换故障节点时，原有哈希区间由新节点接管</span></figcaption><a class="word-whole" href="./fig-17-11.webp" target="_blank" rel="noopener">查看完整原图</a></figure>
<h3 id="part-22">新增或删除好友时怎样调整订阅？<a class="td-heading-self-link" href="#part-22" aria-label="链接到此标题"></a>
</h3>
<p>当用户添加或删除好友时，客户端应该做什么？当添加新好友时，客户端服务器上的 WebSocket 连接处理器需要收到通知，以便订阅新好友的发布订阅频道。</p>
<p>由于“附近好友”功能属于一个更大应用的生态系统，我们可以推测“附近好友”功能可以在移动客户端上记录回调，每当新增好友时。回调在调用时，会向 WebSocket 服务器发送消息，要求订阅新好友的发布订阅频道。WebSocket 服务器还返回一条消息，包含新朋友的最新位置和时间戳（如果他们处于活动状态）。</p>
<p>同样，客户端可以在好友被移除时在应用程序中注册回调。回调会向 WebSocket 服务器发送消息，要求其取消订阅好友的发布订阅频道。</p>
<p>当朋友选择加入或退出位置更新时，也可以使用这种订阅/取消订阅回调功能。</p>
<h3 id="part-23">好友很多的用户会形成热点吗？<a class="td-heading-self-link" href="#part-23" aria-label="链接到此标题"></a>
</h3>
<p>值得讨论的是，一个拥有众多朋友的用户是否会在我们的设计中造成性能热点。我们在这里假设朋友数量有严格上限。（比如 Facebook 的好友上限是 5,000 人。）好友关系是双向的。我们谈论的并不是那种名人可以拥有数百万粉丝的粉丝模式。</p>
<p>在有成千上万朋友的情况下，订阅者会分散在集群中的众多 WebSocket 服务器中。更新负载会分散在它们之间，不太可能引发热点。</p>
<p>好友多的用户会增加所在频道的发布订阅节点的负载。但集群有一百多台服务器，这类用户也会分散到不同节点，增加的负载通常不至于压垮其中任何一台。</p>
<h3 id="part-24">怎样扩展到附近的陌生人？<a class="td-heading-self-link" href="#part-24" aria-label="链接到此标题"></a>
</h3>
<p>你可以把这一部分称为额外学分，因为它不在最初的功能要求中。如果面试官想更新设计，让那些选择共享位置的随机人知道怎么办？</p>
<p>在利用我们设计的同时实现这一点的一种方法是通过 Geohash 添加一个发布订阅频道池。（有关 Geohash 的详细信息，请参见第 16 章。）如<a href="/design-notes/cases/ch17/#fig-17-12">图 17-12</a> 所示，一个区域被划分为四个 Geohash 网格，并为每个网格创建一个通道。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-12" data-td-book-kind="fig" data-td-book-num="17-12"><img src="./fig-17-12.webp" alt="将各个 Geohash 网格映射到独立的位置频道 [7]" width="1063" height="436" style="width:min(100%,1063px);aspect-ratio:1063/436" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-12</span> <span class="td-fig-caption">将各个 Geohash 网格映射到独立的位置频道 <a href="#ref-7">[7]</a></span></figcaption></figure>
<p>网格内的任何人都订阅同一个频道。以<a href="/design-notes/cases/ch17/#fig-17-13">图 17-13</a> 所示的 9q8znd 网格为例。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-13" data-td-book-kind="fig" data-td-book-num="17-13"><img src="./fig-17-13.webp" alt="网格内的用户如何收到同一地区的位置更新" width="1038" height="457" style="width:min(100%,1038px);aspect-ratio:1038/457" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-13</span> <span class="td-fig-caption">网格内的用户如何收到同一地区的位置更新</span></figcaption></figure>
<p>在这里，当用户 2 更新其位置时，WebSocket 连接处理器会计算用户的 Geohash ID，并将该位置发送到该 Geohash 的通道。</p>
<p>任何附近订阅该频道的人（发送者除外）都会收到位置更新消息。</p>
<p>为了处理接近 Geohash 网格边界的用户，每个客户端都可以订阅用户所在的 Geohash 以及周围的八个 Geohash 网格。<a href="/design-notes/cases/ch17/#fig-17-14">图 17-14</a> 展示了一个标示全部九个 Geohash 网格的示例。</p>
<figure class="td-figure td-book-figure case-diagram word-figure" id="fig-17-14" data-td-book-kind="fig" data-td-book-num="17-14"><img src="./fig-17-14.webp" alt="同时订阅中心网格和周围八格，覆盖边界附近的用户 [7]" width="856" height="483" style="width:min(100%,856px);aspect-ratio:856/483" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-14</span> <span class="td-fig-caption">同时订阅中心网格和周围八格，覆盖边界附近的用户 <a href="#ref-7">[7]</a></span></figcaption></figure>
<h3 id="part-25">用 Erlang 实现位置分发<a class="td-heading-self-link" href="#part-25" aria-label="链接到此标题"></a>
</h3>
<p>除了 Redis 发布订阅，还有其他适合的位置分发方案吗？Erlang <a href="/design-notes/cases/ch17/#ref-8">[8]</a> 就是一种选择。作者认为它很适合这个场景，不过，熟悉 Erlang 的开发人员相对难招。如果团队已经具备相关经验，就值得考虑。</p>
<p>那么，为什么是 Erlang？Erlang 是一种通用的编程语言和运行环境，专为高度分布式和并发应用而设计。这里说的 Erlang，我们特别指的是 Erlang 生态系统本身。这包括语言组件（Erlang 或 Elixir <a href="/design-notes/cases/ch17/#ref-9">[9]</a>）、运行环境和库（名为 BEAM <a href="/design-notes/cases/ch17/#ref-10">[10]</a> 的 Erlang 虚拟机和名为 OTP <a href="/design-notes/cases/ch17/#ref-11">[11]</a> 的 Erlang 运行时库）。</p>
<p>Erlang 的优势在于轻量级进程。这些进程运行在 BEAM 虚拟机上，开销比 Linux 进程低几个数量级。按文中的估算，一个最小进程约占 300 字节，一台现代服务器可以容纳数百万个这样的进程。进程没有任务时可以休眠，无须持续占用 CPU。因此，将 1,000 万活跃用户分别建模成独立的 Erlang 进程，成本也很低。</p>
<p>Erlang 还方便把进程分布到多台服务器上，运维开销较低，配套工具支持安全地排查生产环境的问题，也便于部署。</p>
<p>我们将如何在设计中使用 Erlang？我们会在 Erlang 中实现 WebSocket 服务，同时用分布式 Erlang 应用取代整个 Redis 发布订阅集群。在该应用中，每个用户都被建模为一个 Erlang 进程。当客户端更新用户位置时，用户进程将从 WebSocket 服务器接收更新。用户进程还订阅来自用户好友 Erlang 进程的更新。订阅功能在 Erlang/OTP 中是原生的，而且很容易构建。这形成了一个连接网，能够高效地将位置更新从一个用户传递给多个朋友。</p>
<h2 id="part-26">第四步　回顾设计<a class="td-heading-self-link" href="#part-26" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们展示了一个支持“附近好友”功能的设计。从概念上讲，我们希望设计一个系统，能够高效地将位置更新从一个用户传递给他们的朋友。</p>
<p>其中一些核心组件包括：</p>
<ul>
<li>
<p><strong>WebSocket</strong> 负责客户端与服务器之间的实时通信。</p>
</li>
<li>
<p><strong>Redis</strong> 用于快速读写位置数据。</p>
</li>
<li>
<p>Redis 发布订阅：路由层，用于将位置更新从一个用户直接发送给所有在线好友。</p>
</li>
</ul>
<p>我们首先在较低规模上提出了一个高层次的设计，然后讨论了随着规模扩大而出现的挑战。我们探讨了如何扩展以下内容：</p>
<ul>
<li>RESTful API 服务器</li>
<li>WebSocket 服务器</li>
<li>数据层</li>
<li>Redis 发布订阅服务器</li>
<li>可以替代 Redis 发布订阅的实现。</li>
</ul>
<p>最后，我们讨论了用户拥有众多朋友时可能出现的瓶颈，并提出了“附近随机人”功能的设计方案。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-27">章节概要<a class="td-heading-self-link" href="#part-27" aria-label="链接到此标题"></a>
</h2>
<figure class="case-diagram word-group branches" id="fig-17-15" data-td-book-kind="fig" data-td-book-num="17-15"><div class="tree-master"><img src="./fig-17-15.webp" alt="附近好友的设计树，从实时位置上报到分布式订阅" width="835" height="919" style="width:min(100%,835px);aspect-ratio:835/919" data-td-image-zoom loading="lazy" decoding="async"></div><div class="word-parts"><figure class="case-diagram word-panel" id="fig-17-15a"><img src="./fig-17-15a.webp" alt="第一步　确定范围和更新频率" width="553" height="270" style="width:min(100%,553px);aspect-ratio:553/270" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-15a</span> <span class="td-fig-caption">第一步　确定范围和更新频率</span></figcaption><p>用户希望查看附近好友，并及时看到列表变化。在半径 5 英里、每 30 秒更新一次的假设下，先估算位置写入每秒约 33.4 万次，再评估低延迟推送。</p></figure><figure class="case-diagram word-panel" id="fig-17-15b"><img src="./fig-17-15b.webp" alt="第二步　连接一次位置更新的各个环节" width="589" height="321" style="width:min(100%,589px);aspect-ratio:589/321" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-15b</span> <span class="td-fig-caption">第二步　连接一次位置更新的各个环节</span></figcaption><p>HTTP API 处理资料和好友关系，WebSocket 传递位置。分别追踪位置缓存、历史数据库与 Redis 发布订阅，再对照接口字段和两套数据模型。</p></figure><figure class="case-diagram word-panel" id="fig-17-15c"><img src="./fig-17-15c.webp" alt="第三步　逐项扩展并处理关系变化" width="587" height="326" style="width:min(100%,587px);aspect-ratio:587/326" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-15c</span> <span class="td-fig-caption">第三步　逐项扩展并处理关系变化</span></figcaption><p>依次检查 API 服务、长连接、用户库、位置缓存和订阅集群的瓶颈，再比较其他订阅实现。最后考虑增删好友、好友很多的用户，以及如何发现附近陌生人。</p></figure><figure class="case-diagram word-panel" id="fig-17-15d"><img src="./fig-17-15d.webp" alt="第四步　复盘一次位置推送" width="201" height="51" style="width:min(100%,201px);aspect-ratio:201/51" data-td-image-zoom loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 17-15d</span> <span class="td-fig-caption">第四步　复盘一次位置推送</span></figcaption><p>从上报坐标到好友看到更新，说明频道订阅和距离过滤分别解决什么问题。</p></figure></div><figcaption><span class="td-fig-label">图 17-15</span> <span class="td-fig-caption">附近好友的设计树，从实时位置上报到分布式订阅</span></figcaption></figure>
<h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Facebook 推出附近的朋友功能<a href="https://techcrunch.com/2014/04/17/facebook-nearby-friends/" target="_blank" rel="noopener noreferrer">https://techcrunch.com/2014/04/17/facebook-nearby-friends/</a></div></li>
<li id="ref-2"><span>[2]</span><div>Redis 发布与订阅机制<a href="https://redis.io/topics/pubsub" target="_blank" rel="noopener noreferrer">https://redis.io/topics/pubsub</a></div></li>
<li id="ref-3"><span>[3]</span><div>Redis 发布与订阅的内部实现<a href="https://jameshfisher.com/2017/03/01/redis-pubsub-under-the-hood/" target="_blank" rel="noopener noreferrer">https://jameshfisher.com/2017/03/01/redis-pubsub-under-the-hood/</a></div></li>
<li id="ref-4"><span>[4]</span><div>etcd 分布式键值存储<a href="https://etcd.io/" target="_blank" rel="noopener noreferrer">https://etcd.io/</a></div></li>
<li id="ref-5"><span>[5]</span><div>Apache ZooKeeper 协调服务<a href="https://zookeeper.apache.org/" target="_blank" rel="noopener noreferrer">https://zookeeper.apache.org/</a></div></li>
<li id="ref-6"><span>[6]</span><div>一致性哈希的工作原理<a href="https://www.toptal.com/big-data/consistent-hashing" target="_blank" rel="noopener noreferrer">https://www.toptal.com/big-data/consistent-hashing</a></div></li>
<li id="ref-7"><span>[7]</span><div>OpenStreetMap 开放地图数据<a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">https://www.openstreetmap.org</a></div></li>
<li id="ref-8"><span>[8]</span><div>Erlang 编程语言<a href="https://www.erlang.org/" target="_blank" rel="noopener noreferrer">https://www.erlang.org/</a></div></li>
<li id="ref-9"><span>[9]</span><div>Elixir 编程语言<a href="https://elixir-lang.org/" target="_blank" rel="noopener noreferrer">https://elixir-lang.org/</a></div></li>
<li id="ref-10"><span>[10]</span><div>BEAM 虚拟机入门<a href="https://www.erlang.org/blog/a-brief-beam-primer/" target="_blank" rel="noopener noreferrer">https://www.erlang.org/blog/a-brief-beam-primer/</a></div></li>
<li id="ref-11"><span>[11]</span><div>Erlang OTP 设计原则<a href="https://www.erlang.org/doc/design_principles/des_princ.html" target="_blank" rel="noopener noreferrer">https://www.erlang.org/doc/design_principles/des_princ.html</a></div></li>
</ol>

</div>


## 一、术语、人物与事件 {#review}

<details class="recall">
<summary>用户和位置 · 4 组</summary>
<div><ul>
<li><strong>DAU</strong>　一天内使用这项功能的不同用户数，和某一时刻保持在线的人数不同。</li>
<li><strong>QPS</strong>　每秒处理的请求数。这里分别估算用户上报位置和系统转发位置的次数。</li>
<li><strong>时间戳</strong>　这次位置采样发生的时间，用来说明屏幕上的距离有多新。</li>
<li><strong>TTL</strong>　缓存键还能保留多久。每次收到该用户的新坐标都会重新计时。</li>
</ul></div>
</details>

<details class="recall">
<summary>连接和分发 · 5 组</summary>
<div><ul>
<li><strong>RESTful API</strong>　手机通过一次请求和一次响应完成更新资料、添加好友等操作。</li>
<li><strong>WebSocket 连接处理器</strong>　服务器上照管一条手机连接的逻辑。它记住这位用户的最近坐标，收到好友位置时就能计算两人距离。</li>
<li><strong>发布订阅</strong>　用户把新位置发布到自己的频道，已经订阅这个频道的连接处理器都会收到。</li>
<li><strong>扇出</strong>　把一次输入分送给多个接收者。用户上报一次位置，可能有几十名好友要接收。</li>
<li><strong>频道</strong>　Redis 中按名称区分的消息通道，可以按用户 ID 命名，也可以按地理网格命名。</li>
</ul></div>
</details>

<details class="recall">
<summary>集群和容错 · 5 组</summary>
<div><ul>
<li><strong>分片</strong>　把数据按用户 ID 分到不同服务器，让每台机器只负责其中一部分。</li>
<li><strong>哈希环</strong>　把频道和服务器放到同一个环上，发布者与订阅者据此找到相同节点。</li>
<li><strong>服务发现</strong>　保存当前有哪些节点可用，并把变更通知给需要连接它们的服务器。</li>
<li><strong>连接排空</strong>　节点准备下线时先拒绝新连接，再等现有连接结束。</li>
<li><strong>热点</strong>　某个用户的更新引发大量工作，集中压在少数节点上的现象。</li>
</ul></div>
</details>

<details class="recall">
<summary>扩展方案 · 4 组</summary>
<div><ul>
<li><strong>Geohash</strong>　把位置变成区域编码。这里让同一区域的人订阅同一个频道。</li>
<li><strong>Erlang</strong>　适合运行大量并发任务的语言，本章用它为每位用户分配一个轻量级进程。</li>
<li><strong>BEAM</strong>　运行这些进程的虚拟机。进程等待消息时可以休眠。</li>
<li><strong>OTP</strong>　Erlang 的库和设计工具，能帮助组织各进程之间的协作。</li>
</ul></div>
</details>

## 二、章节主旨 {#main-idea}

商家的位置通常固定，好友的位置却在不断变化。设计先用长连接接收最新坐标，再通过频道把更新发给好友对应的处理器。最后一步才是计算两人的距离，判断手机是否应该收到更新。规模扩大后，消息分发和重新订阅成为需要重点评估的环节。

## 三、按原文顺序梳理的 46 个知识点 {#study-points}

### 附近的朋友与附近的商家有什么不同？ {#study-part-1}

[回看译文](#part-1) · [图 17-1](#fig-17-1)
{.study-source}

1. *核心* **位置共享**　用户主动开启功能并授权位置后，手机才展示附近的好友。

2. *支撑* **动态位置**　好友所在的位置随时在变，用户自己也在移动，距离要反复计算。

### 第一步　理解问题，确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

1. *核心* **搜索半径**　本例按两点间的直线距离判断，默认半径为可调整的 5 英里。

2. *支撑* **不活跃用户**　示例把超过 10 分钟没有活动的好友从列表移除。

### 功能需求 {#study-part-3}

[回看译文](#part-3)
{.study-source}

1. *核心* **列表内容**　距离和更新时间一起显示，用户才能判断位置有多新。

2. *支撑* **刷新频率**　列表每隔几秒更新，位置上报间隔是另一项参数。

### 非功能性需求 {#study-part-4}

[回看译文](#part-4)
{.study-source}

1. *核心* **最终一致性**　各副本可以短暂不同步，新的位置上报会继续刷新最近记录。

2. *支撑* **容错边界**　整体服务需要可靠，但偶尔少一个位置采样点可以接受。

### 估算位置更新量 {#study-part-5}

[回看译文](#part-5)
{.study-source}

1. *核心* **并发用户**　1 亿日活跃用户中取 10% 同时在线，得到 1,000 万并发用户。

2. *支撑* **写入 QPS**　每人每 30 秒上报一次，每秒约有 33.4 万次位置更新。

### 第二步　提出总体设计并达成共识 {#study-part-6}

[回看译文](#part-6)
{.study-source}

1. *核心* **通信方式**　服务器还要主动通知好友，因此先明确连接和推送方案，再确定接口。

### 设备直连还是共享后端？ {#study-part-7}

[回看译文](#part-7) · [图 17-2](#fig-17-2) · [图 17-3](#fig-17-3)
{.study-source}

1. *核心* **点对点连接**　每个手机直接维持许多条好友连接，移动网络和电池都难以承受。

2. *支撑* **扇出**　一条更新要分给多人，按 400 名好友中 10% 在线且在附近估算，平均送达约 40 人。

### 用哪些组件完成一次位置推送？ {#study-part-8}

[回看译文](#part-8) · [图 17-4](#fig-17-4) · [图 17-5](#fig-17-5) · [图 17-6](#fig-17-6)
{.study-source}

1. *核心* **负载均衡器**　把普通 HTTP 请求和长连接分别送到合适的服务器。

2. *支撑* **WebSocket**　手机与后端保持一条双向连接，既能上报自己的位置，也能接收好友的位置。

3. *支撑* **Redis 频道**　用户向自己的频道发布消息，好友的连接处理器负责订阅。

### 位置更新如何送达好友？ {#study-part-9}

[回看译文](#part-9) · [图 17-7](#fig-17-7) · [图 17-8](#fig-17-8)
{.study-source}

1. *核心* **并行写入**　保存历史位置、刷新缓存和发布频道消息可以同时进行。

2. *支撑* **距离过滤**　订阅者的处理器把收到的坐标与本地保存的坐标比较，位于半径内才发给手机。

### 五种 WebSocket 消息与 HTTP 接口 {#study-part-10}

[回看译文](#part-10)
{.study-source}

1. *核心* **客户端初始化**　连接刚建立时先发送自己的坐标和时间戳，换回当前好友位置。

2. *支撑* **关系变更**　订阅和取消订阅都携带好友 ID，新增订阅还会返回已知的最近位置。

### 最新位置和位置历史怎样存？ {#study-part-11}

[回看译文](#part-11)
{.study-source}

1. *核心* **TTL**　位置记录有有效期，每次收到新位置就续期，过期后自然退出活跃集合。

2. *支撑* **位置历史**　历史库保留用户在不同时间的坐标，适合使用擅长高写入量的存储。

### 第三步　深入设计 {#study-part-12}

[回看译文](#part-12)
{.study-source}

1. *核心* **容量判断**　先按目标用户量分别检查连接、读写和消息分发，找出哪一环最先超载。

### 各个组件怎样扩展？ {#study-part-13}

[回看译文](#part-13)
{.study-source}

1. *核心* **无状态服务**　普通 API 请求不依赖某台机器的连接状态，可以直接增减实例。

2. *支撑* **连接排空**　缩容前先停止接收新连接，等已有连接关闭或达到等待上限，再移除节点。

### 客户端初始化时，怎样找到第一批好友？ {#study-part-14}

[回看译文](#part-14)
{.study-source}

1. *核心* **批量取数**　先查好友名单，再一次取回仍未过期的位置，避免逐人往返缓存。

2. *支撑* **初始订阅**　好友暂时不在线也可以预先订阅，上线发布位置后就能收到消息。

### 用户资料和好友关系如何分片？ {#study-part-15}

[回看译文](#part-15)
{.study-source}

1. *核心* **用户分片**　按用户 ID 分散资料和好友关系，减少对单个数据库实例的压力。

### 最新位置缓存的容量与写入压力 {#study-part-16}

[回看译文](#part-16)
{.study-source}

1. *核心* **位置缓存**　按每人不超过 100 字节估算，1,000 万人的最近位置约占 1 GB。

2. *支撑* **写入瓶颈**　内存装得下所有位置，单机仍可能承受不了每秒 33.4 万次更新。

### Redis 频道需要保存哪些状态？ {#study-part-17}

[回看译文](#part-17)
{.study-source}

1. *核心* **订阅状态**　频道可以不保存旧消息，但需要记录现在有哪些连接在监听。

2. *支撑* **空闲频道**　离线好友的频道仍占少量内存，没有更新时不会持续分发消息。

### 订阅集群需要多少台服务器？ {#study-part-18}

[回看译文](#part-18)
{.study-source}

1. *核心* **内存估算**　按 1 亿频道、每频道 100 个订阅者、每条关系约 20 字节计算，约需 200 GB。

2. *支撑* **推送能力**　按每秒 1,400 万次推送和单机每秒 10 万次估算，需要约 140 台，实际值要靠压测确定。

### 给分布式 Redis 频道选择节点 {#study-part-19}

[回看译文](#part-19) · [图 17-9](#fig-17-9) · [图 17-10](#fig-17-10)
{.study-source}

1. *核心* **服务发现**　etcd 或 ZooKeeper 保存活跃节点列表，WebSocket 服务器订阅配置变化。

2. *支撑* **一致性哈希**　发布者和订阅者按同一频道名在环上寻找节点，才能在同一处相遇。

### 哪些状态让订阅集群难以扩缩容？ {#study-part-20}

[回看译文](#part-20)
{.study-source}

1. *核心* **重新订阅**　哈希环变化时，负责迁移频道的连接处理器要重建订阅。

2. *支撑* **容量预留**　适当预留峰值余量，减少因频繁扩缩容造成的集中重订阅。

### 怎样替换故障节点？ {#study-part-21}

[回看译文](#part-21) · [图 17-11](#fig-17-11)
{.study-source}

1. *核心* **故障替换**　在对应环位置替换故障节点，受影响的客户端重新订阅相关频道。

### 新增或删除好友时怎样调整订阅？ {#study-part-22}

[回看译文](#part-22)
{.study-source}

1. *核心* **好友变化**　用回调告诉服务器新增或移除哪位好友，授权状态变化也要更新订阅。

### 好友很多的用户会形成热点吗？ {#study-part-23}

[回看译文](#part-23)
{.study-source}

1. *核心* **热点边界**　双向好友数量有上限，接收端又分布在多台服务器，负载与无上限的关注模式不同。

### 怎样扩展到附近的陌生人？ {#study-part-24}

[回看译文](#part-24) · [图 17-12](#fig-17-12) · [图 17-13](#fig-17-13) · [图 17-14](#fig-17-14)
{.study-source}

1. *核心* **网格频道**　发现附近陌生人时，发布订阅的对象可以由好友 ID 换为地理网格。

2. *支撑* **九宫格**　同时订阅本格和相邻八格，减少在网格边界漏掉近邻的情况。

### 用 Erlang 实现位置分发 {#study-part-25}

[回看译文](#part-25)
{.study-source}

1. *核心* **BEAM**　运行 Erlang 轻量级进程的虚拟机，可以让每位用户对应一个进程。

2. *支撑* **OTP**　Erlang 的配套运行库，可以用进程间的消息传递组织位置订阅。

### 第四步　回顾设计 {#study-part-26}

[回看译文](#part-26)
{.study-source}

1. *核心* **实时链路**　WebSocket 管连接，Redis 缓存管最新位置，发布订阅负责把更新交给相应的处理器。

## 四、逻辑关系 {#relations}

- 位置采样 → 刷新缓存、写历史库、发布频道 → 好友端处理器计算距离 → 半径内推送

- 好友数增加 → 每条消息的接收者增多 → 推送压力上升

- 哈希环变化 → 部分频道迁移 → 对应连接重新订阅

## 五、易混淆点 {#mixups}

- **附近商家与附近好友**　前者按当前位置查询相对固定的地点，后者必须处理两个人同时移动的情况。

- **发布与送达**　频道负责分发，距离判断通过后才会把位置发到手机。

- **缓存与历史库**　缓存只回答最近在哪里，历史库保留不同时刻的位置。

- **400、100 和 40**　400 是示例好友总数，100 是估算订阅内存时另取的活跃好友数，40 是估算推送时在线且在附近的人数。

## 六、一句话总结 {#takeaway}

把位置更新分发给好友，再按实际距离决定谁能看到。
