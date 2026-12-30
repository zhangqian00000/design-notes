# 第 11 章 · 设计新闻动态系统
# 第 11 章 · 设计新闻动态系统
[ByteByteGo · Design A News Feed System](https://bytebytego.com/courses/system-design-interview/design-a-news-feed-system)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，你被要求设计一个新闻推送系统。什么是新闻推送？根据 Facebook 帮助页面的介绍，“新闻推送是你首页中间不断更新的新闻列表。新闻推送包括状态更新、照片、视频、链接、应用活动，以及你在 Facebook 上关注的人物、页面和群组的点赞“<a href="/design-notes/cases/ch11/#ref-1">[1]</a>。这是一个很受欢迎的面试问题。常见问题包括：设计 Facebook 新闻动态、Instagram 动态、Twitter 时间线等。</p>
<figure id="fig-11-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-1">
  <img src="/design-notes/cases/ch11/fig-11-1.svg" alt="移动端信息流中的文字、图片和视频帖子" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-1</span> <span class="td-fig-caption">移动端信息流中的文字、图片和视频帖子</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>第一组澄清问题是了解面试官在请你设计新闻推送系统时心里想表达什么。至少，你应该弄清楚需要支持哪些功能。以下是候选人与面试官互动的一个示例：</p>
<blockquote>
<p>候选人：这是移动应用吗？或者网页应用？还是两者都有？<br>
面试官 ：两者</p>
</blockquote>
<blockquote>
<p>候选人 ：有哪些重要特征？<br>
采访： 用户可以发布帖子，并在新闻推送页面查看好友的帖子。</p>
</blockquote>
<blockquote>
<p>候选人 ：新闻推送是按倒时间顺序排序，还是按主题分数等特定顺序排列？例如，你亲密朋友的帖子得分更高。<br>
面试官 ：为了简化起见，我们假设信息流是按倒序时间排序的。</p>
</blockquote>
<blockquote>
<p>候选人：用户最多能有多少个朋友？<br>
面试官：5000</p>
</blockquote>
<blockquote>
<p>候选人 ：流量是多少？<br>
面试官 ：1000 万 DAU</p>
</blockquote>
<blockquote>
<p>候选人 ：信息流可以包含图片、视频，还是仅包含文本？<br>
面试官 ：它可以包含媒体文件，包括图片和视频。</p>
</blockquote>
<p>既然你已经收集了需求，我们就专注于系统的设计。</p>
<p>第二步　提出总体设计并达成共识。</p>
<p>设计分为两个流程：信息流发布和新闻信息流构建。</p>
<ul>
<li>
<p>订阅发布：当用户发布帖子时，相应数据会写入缓存和数据库。一条帖子被刷新到她朋友的动态消息里。</p>
</li>
<li>
<p>动态消息构建：为了简化起见，我们假设新闻动态是通过按倒时间顺序将朋友的帖子汇总而成。</p>
</li>
</ul>
<p>Newsfeed APIs 新闻源 API</p>
<p>新闻源 API 是客户端与服务器通信的主要方式。这些 API 基于 HTTP，允许客户端执行操作，包括发布状态、获取新闻推送、添加好友等。我们讨论两个最重要的 API：信息流发布 API 和新闻信息源检索 API。</p>
<p>订阅发布 API</p>
<p>要发布帖子，将向服务器发送一个 HTTP POST 请求。API 如下所示：</p>
<div class="td-code td-code--untitled" id="td-code-354acdae-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-354acdae-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">POST /v1/me/feed</span></span></code></pre></div></div>
</div>
<p>参数：</p>
<ul>
<li>
<p><code>content</code>：内容是帖子的文本。</p>
</li>
<li>
<p><code>auth_token</code>：它用于验证 API 请求。</p>
</li>
</ul>
<p>检索 API</p>
<p>用于检索新闻源的 API 如下所示：</p>
<div class="td-code td-code--untitled" id="td-code-354acdae-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-354acdae-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">GET /v1/me/feed</span></span></code></pre></div></div>
</div>
<p>参数：</p>
<ul>
<li><code>auth_token</code>：它用于验证 API 请求。</li>
</ul>
<p>Feed publishing 订阅发布</p>
<p><a href="/design-notes/cases/ch11/#fig-11-2">图 11-2</a>展示了订阅发布流程的宏观设计。</p>
<figure id="fig-11-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-2">
  <img src="/design-notes/cases/ch11/fig-11-2.svg" alt="Web 服务器将发帖请求交给帖子、扇出与通知服务" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-2</span> <span class="td-fig-caption">Web 服务器将发帖请求交给帖子、扇出与通知服务</span></figcaption>
</figure><ul>
<li>
<p>用户：用户可以在浏览器或移动应用上查看新闻推送。用户通过 API 发布了内容为“Hello”的帖子：</p>
<div class="td-code td-code--untitled" id="td-code-354acdae-fence-2" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-354acdae-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">/v1/me/feed?content=Hello&amp;auth_token={auth_token}</span></span></code></pre></div></div>
</div>
</li>
<li>
<p>负载均衡器：将流量分配到 Web 服务器。</p>
</li>
<li>
<p>Web 服务器：Web 服务器将流量重定向到不同的内部服务。</p>
</li>
<li>
<p>POST 服务：将 post 持久化到数据库和缓存中。</p>
</li>
<li>
<p>Fanout 服务：向朋友的动态推送新内容。新闻推送数据被存储在缓存中，以便快速检索。</p>
</li>
<li>
<p>通知服务：通知朋友新内容可用并发送推送通知。</p>
</li>
</ul>
<p>Newsfeed building 新闻推送构建</p>
<p>在本节中，我们将讨论新闻推送在幕后是如何构建的。<a href="/design-notes/cases/ch11/#fig-11-3">图 11-3</a>展示了高层设计：</p>
<figure id="fig-11-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-3">
  <img src="/design-notes/cases/ch11/fig-11-3.svg" alt="获取信息流时，动态服务先读取缓存中的帖子 ID" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-3</span> <span class="td-fig-caption">获取信息流时，动态服务先读取缓存中的帖子 ID</span></figcaption>
</figure><ul>
<li>
<p>用户：用户发送请求以获取她的新闻源。请求内容如下：/v1/me/feed。</p>
</li>
<li>
<p>负载均衡器：负载均衡器将流量重定向到 Web 服务器。</p>
</li>
<li>
<p>Web 服务器：Web 服务器将请求路由到新闻源服务。</p>
</li>
<li>
<p>新闻源服务：新闻源服务从缓存中获取新闻源。</p>
</li>
<li>
<p>新闻源缓存：用于渲染新闻源所需的商店新闻源 ID。</p>
</li>
</ul>
<h2 id="part-7">第三步　深入设计<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h2>
<p>高层设计简要涵盖了两个流程：新闻发布和新闻推送构建。在这里，我们将更深入地讨论这些话题。</p>
<p>订阅发布深度分析</p>
<p><a href="/design-notes/cases/ch11/#fig-11-4">图 11-4</a> 概述了订阅源发布的详细设计。我们已经讨论了高层设计中的大部分组件，接下来将重点关注两个组件：Web 服务器和 Fanout 服务。</p>
<figure id="fig-11-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-4">
  <img src="/design-notes/cases/ch11/fig-11-4.svg" alt="在发布入口验证身份、限制频率，再分发给可见的好友" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-4</span> <span class="td-fig-caption">在发布入口验证身份、限制频率，再分发给可见的好友</span></figcaption>
</figure><p>服务器</p>
<p>除了与客户端通信外，Web 服务器还执行身份验证和速率限制。只有使用有效 auth_token 登录的用户才被允许发帖。该系统限制用户在一定时间内发布的帖子数量，这对于防止垃圾信息和辱骂内容至关重要。</p>
<h3 id="part-10">服务<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
<p>Fanout 是向所有朋友发送帖子的过程。扇出模型有两种类型：写入扇出（也称为推送模型）和读出扇出（也称为拉取模型）。这两种型号各有优缺点。我们会解释他们的工作流程，并探索支持我们系统的最佳方式。</p>
<p>写入时用 Fanout 进行。 采用这种方法，新闻推送在写入时就已提前计算。新帖子发布后会立即被送到好友缓存中。</p>
<p>优点：</p>
<ul>
<li>
<p>新闻推送实时生成，可以立即推送给朋友。</p>
</li>
<li>
<p>获取新闻源之所以快速，是因为新闻源在写入时已预先计算好。</p>
</li>
</ul>
<p>缺点：</p>
<ul>
<li>
<p>如果用户有很多朋友，获取好友列表并为所有人生成新闻推送既慢又耗时。这叫做快捷键问题。</p>
</li>
<li>
<p>对于不活跃的用户或很少登录的用户来说，预先计算新闻推送会浪费计算资源。</p>
</li>
</ul>
<p>已读 ，已读。新闻推送在阅读时间内生成。这是一个按需模式。当用户加载主页时，最近的帖子会被拉取。</p>
<p>优点：</p>
<ul>
<li>
<p>对于不活跃的用户或很少登录的用户，读出时的扇出效果更好，因为它不会浪费计算资源。</p>
</li>
<li>
<p>数据不会被推送到朋友那里，所以没有快捷键问题。</p>
</li>
</ul>
<p>缺点：</p>
<ul>
<li>获取新闻源较慢，因为新闻源不是预先计算好的。</li>
</ul>
<p>我们采用混合方法，既能兼顾两者，又避免其中的陷阱。由于快速获取新闻推送至关重要，我们对大多数用户采用推送模式。对于拥有众多朋友/关注者的用户，我们允许关注者按需拉取新闻内容，以避免系统过载。一致哈希是一种有效缓解热键问题的技术，因为它有助于更均匀地分配请求和数据。</p>
<p>让我们仔细看看<a href="/design-notes/cases/ch11/#fig-11-5">图 11-5</a>所示的扇形服务。</p>
<figure id="fig-11-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-5">
  <img src="/design-notes/cases/ch11/fig-11-5.svg" alt="从图数据库获取好友，再通过队列异步更新动态缓存" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-5</span> <span class="td-fig-caption">从图数据库获取好友，再通过队列异步更新动态缓存</span></figcaption>
</figure><p>该出台服务的工作方式如下：</p>
<p>从图数据库获取好友 ID。图数据库适合管理好友关系和推荐。有兴趣了解这一概念的读者应参考参考资料<a href="/design-notes/cases/ch11/#ref-2">[2]</a>。</p>
<p>从用户缓存中获取好友信息。系统随后根据用户设置筛选出好友。比如，如果你静音了某个人，她的帖子就不会出现在你的动态消息里，尽管你们仍然是朋友。帖子不显示的另一个原因是用户可能选择性地与特定朋友分享信息，或对他人隐藏信息。</p>
<p>将好友列表和新帖子 ID 发送到消息队列。</p>
<p>工作者从消息队列中获取数据，并将新闻推送数据存储在新闻推送缓存中。你可以把新闻推送缓存想象成一个 &lt;post_id、user_id&gt; 的映射表。每当发布新帖子时，它都会被附加到新闻推送表中，如<a href="/design-notes/cases/ch11/#fig-11-6">图 11-6</a> 所示。如果我们把整个用户都存储在缓存中并发布对象，内存消耗可能会非常大。因此，只存储 ID。为了保持内存容量较小，我们设置了一个可配置的限制。用户在新闻推送中浏览成千上万条帖子的可能性很低。大多数用户只对最新内容感兴趣，因此缓存未命中率较低。</p>
<p>在新闻源缓存中存储 &lt;post_id，user_id &gt;。<a href="/design-notes/cases/ch11/#fig-11-6">图 11-6</a> 展示了缓存中新闻推送的示例。</p>
<figure id="fig-11-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-6">
<div id="tbl-11-1">
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">post_id</th>
      <th scope="col" style="text-align: left">user_id</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">post_id</td>
      <td style="text-align: left">user_id</td>
    </tr>
    <tr>
      <td style="text-align: left">post_id</td>
      <td style="text-align: left">user_id</td>
    </tr>
    <tr>
      <td style="text-align: left">post_id</td>
      <td style="text-align: left">user_id</td>
    </tr>
    <tr>
      <td style="text-align: left">post_id</td>
      <td style="text-align: left">user_id</td>
    </tr>
    <tr>
      <td style="text-align: left">post_id</td>
      <td style="text-align: left">user_id</td>
    </tr>
    <tr>
      <td style="text-align: left">post_id</td>
      <td style="text-align: left">user_id</td>
    </tr>
    <tr>
      <td style="text-align: left">post_id</td>
      <td style="text-align: left">user_id</td>
    </tr>
  </tbody>
</table>
</div>

</div>
<figcaption><span class="td-fig-label">图 11-6</span> <span class="td-fig-caption">信息流缓存中的帖子 ID 与用户 ID</span></figcaption>
</figure>
<p>新闻推送检索深度分析</p>
<p><a href="/design-notes/cases/ch11/#fig-11-7">图 11-7</a> 展示了新闻推送检索的详细设计。</p>
<figure id="fig-11-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-7">
  <img src="/design-notes/cases/ch11/fig-11-7.svg?v=e35ff0df77" alt="读取列表后补齐用户和帖子信息，媒体资源由 CDN 提供" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-7</span> <span class="td-fig-caption">读取列表后补齐用户和帖子信息，媒体资源由 CDN 提供</span></figcaption>
</figure><p>如<a href="/design-notes/cases/ch11/#fig-11-7">图 11-7</a> 所示，媒体内容（图片、视频等）存储在 CDN 中以实现快速检索。让我们看看客户如何获取新闻推送。</p>
<p>用户发送请求以获取她的新闻源。请求内容如下：/v1/me/feed</p>
<p>负载均衡器将请求重新分配到 Web 服务器。</p>
<p>服务器调用新闻推送服务以获取推送。</p>
<p>新闻推送服务从新闻推送缓存获取帖子 ID 列表。</p>
<p>用户的新闻推送不仅仅是一条信息流 ID 列表。它包含用户名、头像、帖子内容、帖子图片等。因此，新闻推送服务会从缓存（用户缓存和帖子缓存）中获取完整的用户和帖子对象，构建完全水合的新闻推送。</p>
<p>完全填充好的新闻源以 JSON 格式返回客户端进行渲染。</p>
<p>Cache architecture 缓存架构</p>
<p>缓存对新闻推送系统来说极其重要。我们将缓存层分为5个图层，如<a href="/design-notes/cases/ch11/#fig-11-8">图 11-8</a>所示。</p>
<figure id="fig-11-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-8">
  <img src="/design-notes/cases/ch11/fig-11-8.svg" alt="信息流、内容、社交图谱、行为和计数分别缓存" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-8</span> <span class="td-fig-caption">信息流、内容、社交图谱、行为和计数分别缓存</span></figcaption>
</figure><ul>
<li>
<p>新闻推送：它存储新闻推送的 ID。</p>
</li>
<li>
<p>内容：它存储所有帖子数据。热门内容存储在热缓存中。</p>
</li>
<li>
<p>社交图谱：它存储用户关系数据。</p>
</li>
<li>
<p>操作：它会存储用户是否点赞帖子、回复帖子或对帖子采取了其他行为的信息。</p>
</li>
<li>
<p>计数器：它存储点赞、回复、关注、关注等计数器。</p>
</li>
</ul>
<p>第四步　收尾</p>
<p>在本章中，我们设计了一个新闻推送系统。我们的设计包含两个流程：信息流发布和新闻信息流检索。</p>
<p>就像任何系统设计面试问题一样，没有完美的系统设计方式。每家公司都有其独特的限制，你必须设计一套符合这些限制的系统。理解设计和技术选择的权衡非常重要。如果剩下几分钟，你们可以讨论可扩展性的问题。为避免重复讨论，以下仅列出高层次的谈话要点。</p>
<p>数据库扩展：</p>
<ul>
<li>
<p>垂直缩放与水平缩放</p>
</li>
<li>
<p>与 NoSQL 的区别</p>
</li>
<li>
<p>主从复制</p>
</li>
<li>
<p>Read replicas 读取副本</p>
</li>
<li>
<p>Consistency models 一致性模型</p>
</li>
<li>
<p>Database sharding 数据库分片</p>
</li>
</ul>
<p>其他讨论点：</p>
<ul>
<li>
<p>保持网页层级无状态</p>
</li>
<li>
<p>尽可能缓存数据</p>
</li>
<li>
<p>支持多个数据中心</p>
</li>
<li>
<p>带有消息队列的松耦合组件</p>
</li>
<li>
<p>监控关键指标。例如，高峰时段的 QPS 以及用户刷新新闻推送时的延迟，值得监控。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-13">参考材料<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h2>
<p>新闻推送的工作原理：</p>
<p>推荐 Neo4j 和 SQL Sever：</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>动态与分发 · 5 组</summary>
  <div><ul>
<li><strong>信息流</strong>　按顺序排列的一组动态。</li>
<li><strong>时间倒序</strong>　最新发布的排在前面。</li>
<li><strong>DAU</strong>　一天内活跃的用户数。</li>
<li><strong>扇出</strong>　一条新内容影响多个接收者列表的过程。</li>
<li><strong>热点</strong>　少数用户或数据集中产生大量访问。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>组件与数据 · 5 组</summary>
  <div><ul>
<li><strong>社交图谱</strong>　用节点和连接描述用户关系。</li>
<li><strong>图数据库</strong>　适合查询关系的数据存储。</li>
<li><strong>消息队列</strong>　让发布方提交任务、后台进程稍后处理。</li>
<li><strong>CDN</strong>　用分布式节点提供图片、视频等内容。</li>
<li><strong>计数器</strong>　保存某项行为的累计次数。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

动态页有两条主要路径，作者发布帖子，读者加载好友动态。发布时预先把帖子 ID 写进好友的列表，可以降低读取延迟，但粉丝众多的作者会产生大量写入。混合方案让普通账号走写时分发，让高关注账号的内容按需拉取。读取时再取齐作者、帖子和媒体信息。

## 三、按原文顺序梳理的 34 个知识点 {#study-points}

### 什么是新闻动态 {#study-part-1}

[回看译文](#part-1) · [图 11-1](#fig-11-1)
{.study-source}

1. *核心* **信息流**　按一定顺序展示关注对象的新内容。
2. *背景* **常见变体**　Instagram 动态和 Twitter 时间线也有类似的读写流程。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

3. *核心* **排序规则**　按时间从新到旧排列。
4. *核心* **核心功能**　发布帖子和阅读好友动态。
5. *支撑* **好友上限**　每人最多 5,000 名好友。
6. *支撑* **规模**　一千万日活跃用户。
7. *支撑* **终端与媒体**　同时支持网页、移动端和多媒体。

### 信息流 API {#study-part-4}

[回看译文](#part-4)
{.study-source}

8. *核心* **写入接口**　POST 提交内容和认证令牌。
9. *核心* **读取接口**　GET 携带令牌获取个人信息流。

### 发布动态 {#study-part-5}

[回看译文](#part-5) · [图 11-2](#fig-11-2)
{.study-source}

10. *核心* **帖子服务**　保存帖子本身。
11. *核心* **扇出服务**　更新接收者的信息流。
12. *核心* **通知服务**　提醒好友查看新内容。

### 构建动态 {#study-part-6}

[回看译文](#part-6) · [图 11-3](#fig-11-3)
{.study-source}

13. *支撑* **入口路由**　负载均衡器把请求分发给 Web 服务器。
14. *支撑* **列表缓存**　先获取一组用于渲染的 ID。

### 发帖时的鉴权和限流 {#study-part-8}

[回看译文](#part-8) · [图 11-4](#fig-11-4)
{.study-source}

15. *核心* **身份验证**　登录且令牌有效才能发帖。
16. *支撑* **限流**　控制单位时间内单个用户的发帖量。

### 写时扇出与读时扇出 {#study-part-9}

[回看译文](#part-9)
{.study-source}

17. *核心* **推模式**　发布时预计算，用更多写入换取较快读取。
18. *核心* **拉模式**　打开主页时按需汇总，减少闲置计算。
19. *核心* **混合模式**　依据作者的关注规模选择分发方式。
20. *支撑* **热点成因**　单个高关注作者会触发大量列表更新。
21. *支撑* **非活跃用户**　预先生成的动态可能从未被读取。

### 扇出服务的五个步骤 {#study-part-10}

[回看译文](#part-10) · [图 11-5](#fig-11-5) · [图 11-6](#fig-11-6)
{.study-source}

22. *核心* **关系查询**　从图数据库取得好友列表。
23. *核心* **可见性过滤**　同时考虑接收者静音和发布者分享范围。
24. *核心* **异步分发**　队列把关系计算与批量缓存更新分开。
25. *支撑* **缓存内容**　只保留标识符，避免复制完整对象。
26. *支撑* **容量上限**　根据近期阅读需求限制列表长度。

### 读取动态的六个步骤 {#study-part-11}

[回看译文](#part-11) · [图 11-7](#fig-11-7)
{.study-source}

27. *核心* **对象组装**　列表只有 ID，展示还需要用户和帖子信息。
28. *支撑* **媒体读取**　CDN 负责加快图片和视频访问。
29. *支撑* **响应格式**　客户端接收 JSON 并完成渲染。

### 缓存的五种分工 {#study-part-12}

[回看译文](#part-12) · [图 11-8](#fig-11-8)
{.study-source}

30. *核心* **行为与计数**　行为回答谁做过什么，计数回答一共有多少次。
31. *支撑* **内容分层**　热门帖子使用专门缓存。
32. *支撑* **关系缓存**　关注者与正在关注的人是两个方向。

### 第四步　总结 {#study-part-13}

[回看译文](#part-13)
{.study-source}

33. *支撑* **监控**　观察高峰请求量和刷新延迟。
34. *支撑* **扩展**　无状态 Web 层便于增减实例。

## 四、逻辑关系 {#relations}

- 好友数量多 `--因果-->` 一次发布触发大量写入 `--递进-->` 改为按需拉取
- 写时预计算 `--对比-->` 读时即时组装
- 好友列表 `--递进-->` 按偏好筛选 `--递进-->` 异步写入 ID
- 帖子 ID `--并列-->` 用户信息 `--并列-->` 帖子详情 `--递进-->` 可渲染的动态
- 只保存近期 ID `--因果-->` 降低缓存占用

## 五、易混淆点 {#mixups}

1. **News Feed 是新闻客户端的推送吗？** 这里是社交产品首页的动态列表，推送提醒由另一个服务负责。
2. **成为好友就一定能看到帖子吗？** 静音和发布者的可见范围都会影响结果。
3. **推模式为什么也要读缓存？** 它提前准备的是列表，展示时还要读取正文和作者。
4. **热点问题能只靠增加缓存容量解决吗？** 高关注账号还会产生大量分发工作，因此本章改变了分发时机。
5. **用户是否点赞和点赞总数能共用一个值吗？** 前者需要区分用户，后者只记录总量。

## 六、一句话总结 {#takeaway}

普通账号发帖时分发，高关注账号按需拉取，读取时组装完整动态。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
