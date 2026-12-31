# 第 11 章 · 设计新闻动态系统
# 第 11 章 · 设计新闻动态系统
[ByteByteGo · Design A News Feed System](https://bytebytego.com/courses/system-design-interview/design-a-news-feed-system)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">什么是好友动态流？<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>打开 Facebook 首页时，中间不断更新的那列内容就是动态流（News Feed）。按照 Facebook 帮助页的说明 <a href="/design-notes/cases/ch11/#ref-1">[1]</a>，里面既有状态更新、照片、视频和链接，也有应用活动，以及你关注的人、主页和群组的点赞动态。</p>
<p>设计动态流是很常见的系统设计面试题。题目可能要求你设计 Facebook 的新闻动态、Instagram 的动态页，或者 Twitter 的时间线。下面先看用户打开首页时究竟想看到什么。</p>
<figure id="fig-11-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-1">
  <img src="/design-notes/cases/ch11/fig-11-1.svg" style="aspect-ratio:auto 316 / 443" alt="移动端信息流中的文字、图片和视频帖子" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-1</span> <span class="td-fig-caption">移动端信息流中的文字、图片和视频帖子</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>“动态流”可能指按时间排列的好友更新，也可能指挑选出来的热门内容。先请面试官描述一次典型的使用过程，弄清用户发什么、读什么，再决定后台要做多少工作。</p>
<h4 id="打开首页时哪些帖子排在前面">打开首页时，哪些帖子排在前面？<a class="td-heading-self-link" href="#%e6%89%93%e5%bc%80%e9%a6%96%e9%a1%b5%e6%97%b6%e5%93%aa%e4%ba%9b%e5%b8%96%e5%ad%90%e6%8e%92%e5%9c%a8%e5%89%8d%e9%9d%a2" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　要支持移动应用还是网页应用？</p>
<p><strong>面试官</strong>　两种客户端都要支持。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　最重要的功能是什么？</p>
<p><strong>面试官</strong>　用户能发布帖子，也能在自己的动态流里看到好友的帖子。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　帖子按发布时间倒序排列，还是按主题得分等规则排序？比如，亲密好友的帖子能否获得更高的分数？</p>
<p><strong>面试官</strong>　先按时间倒序排列，越新的帖子越靠前。</p>
</blockquote>
<p>这样就能暂时放下复杂的打分算法，集中考虑一条新帖子如何出现在每位好友的页面上。</p>
<h4 id="一条帖子可能影响多少个首页">一条帖子可能影响多少个首页？<a class="td-heading-self-link" href="#%e4%b8%80%e6%9d%a1%e5%b8%96%e5%ad%90%e5%8f%af%e8%83%bd%e5%bd%b1%e5%93%8d%e5%a4%9a%e5%b0%91%e4%b8%aa%e9%a6%96%e9%a1%b5" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　一个用户最多可以有多少位好友？</p>
<p><strong>面试官</strong>　5,000 位。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　访问规模有多大？</p>
<p><strong>面试官</strong>　每天有 1,000 万活跃用户，即 1,000 万 DAU。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　帖子只有文字，还是也允许图片和视频？</p>
<p><strong>面试官</strong>　可以包含图片和视频等媒体文件。</p>
</blockquote>
<p>假设小林发了一张照片，小周稍后刷新首页。这两次操作给出了系统的两条主线。沿着小林的请求看，系统要保存帖子，并确定该把更新发给谁。沿着小周的请求看，系统得找到最新的帖子，再把作者信息和照片交给客户端。</p>
<h2 id="part-3">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h2>
<p><strong>发布时</strong>，帖子写入缓存和数据库，同时进入可见好友的动态流。<strong>读取时</strong>，系统把来自不同好友的帖子汇集起来，按发布时间倒序展示。先确定这两种操作的接口，再分别看它们经过哪些组件。</p>
<h3 id="part-4">发帖和读取动态分别调用哪个接口？<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<p>客户端通过 HTTP 接口发布状态、获取动态、添加好友。下面先看与这两条流程直接相关的两个接口。它们的路径相同，区别在于 HTTP 方法和请求参数。</p>
<h4 id="发布一条动态">发布一条动态<a class="td-heading-self-link" href="#%e5%8f%91%e5%b8%83%e4%b8%80%e6%9d%a1%e5%8a%a8%e6%80%81" aria-label="链接到此标题"></a>
</h4>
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
<h4 id="读取自己的动态流">读取自己的动态流<a class="td-heading-self-link" href="#%e8%af%bb%e5%8f%96%e8%87%aa%e5%b7%b1%e7%9a%84%e5%8a%a8%e6%80%81%e6%b5%81" aria-label="链接到此标题"></a>
</h4>
<p>用于检索动态流的 API 如下所示：</p>
<div class="td-code td-code--untitled" id="td-code-354acdae-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-354acdae-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">GET /v1/me/feed</span></span></code></pre></div></div>
</div>
<p>参数：</p>
<ul>
<li><code>auth_token</code>：它用于验证 API 请求。</li>
</ul>
<h3 id="part-5">发布动态时，哪些服务会收到请求？<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch11/#fig-11-2">图 11-2</a>展示了发布动态流程的宏观设计。</p>
<figure id="fig-11-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-2">
  <img src="/design-notes/cases/ch11/fig-11-2.svg" style="aspect-ratio:auto 594 / 672" alt="Web 服务器将发帖请求交给帖子、扇出与通知服务" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-2</span> <span class="td-fig-caption">Web 服务器将发帖请求交给帖子、扇出与通知服务</span></figcaption>
</figure><ul>
<li>
<p>用户：用户可以在浏览器或移动应用上查看动态流。用户通过 API 发布了内容为“Hello”的帖子：</p>
<div class="td-code td-code--untitled" id="td-code-354acdae-fence-2" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-354acdae-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">/v1/me/feed?content=Hello&amp;auth_token={auth_token}</span></span></code></pre></div></div>
</div>
</li>
</ul>
<p>负载均衡器选出一台 Web 服务器。它收到这条 <code>Hello</code> 后，把不同的工作交给三个内部服务。</p>
<p><strong>帖子服务</strong>负责保存原始内容，把帖子写进数据库和缓存。<strong>扇出服务</strong>负责让有权查看的好友在自己的动态流里找到这条帖子，并把结果放进缓存，方便以后读取。<strong>通知服务</strong>则负责提醒好友有新内容可看。即使好友关闭了推送通知，打开首页时依然可以查看动态。</p>
<h3 id="part-6">打开首页时，动态流怎样生成？<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>在本节中，我们将讨论动态流在幕后是如何构建的。<a href="/design-notes/cases/ch11/#fig-11-3">图 11-3</a>展示了高层设计：</p>
<figure id="fig-11-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-3">
  <img src="/design-notes/cases/ch11/fig-11-3.svg" style="aspect-ratio:auto 456 / 480" alt="获取信息流时，动态服务先读取缓存中的帖子 ID" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-3</span> <span class="td-fig-caption">获取信息流时，动态服务先读取缓存中的帖子 ID</span></figcaption>
</figure><p>用户打开首页，客户端就会请求 <code>/v1/me/feed</code>。负载均衡器先选一台 Web 服务器，Web 服务器再把请求交给动态流服务。</p>
<p>动态流服务从缓存里取出这个用户应该看到的帖子 ID。这些 ID 像一份按时间排好的目录，告诉系统接下来要加载哪些内容。至于头像、正文和图片怎样补齐，后面会沿读取路径展开。</p>
<h2 id="part-7">第三步　深入设计<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h2>
<p>总体设计把发布和读取分成了两条路径。现在先从发帖时的权限检查讲起，看看新内容怎样进入好友的动态流，再回到读取时的缓存设计。</p>
<h3 id="part-8">发帖前怎样鉴权和限流？<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch11/#fig-11-4">图 11-4</a> 展示了发帖时的详细设计。图中许多组件已经介绍过，下面重点看 Web 服务器和扇出服务（Fanout Service）。</p>
<figure id="fig-11-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-4">
  <img src="/design-notes/cases/ch11/fig-11-4.svg" style="aspect-ratio:auto 820 / 749" alt="在发布入口验证身份、限制频率，再分发给可见的好友" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-4</span> <span class="td-fig-caption">在发布入口验证身份、限制频率，再分发给可见的好友</span></figcaption>
</figure><h4 id="为什么要先检查发帖者">为什么要先检查发帖者？<a class="td-heading-self-link" href="#%e4%b8%ba%e4%bb%80%e4%b9%88%e8%a6%81%e5%85%88%e6%a3%80%e6%9f%a5%e5%8f%91%e5%b8%96%e8%80%85" aria-label="链接到此标题"></a>
</h4>
<p>除了与客户端通信外，Web 服务器还执行身份验证和速率限制。只有使用有效 auth_token 登录的用户才被允许发帖。该系统限制用户在一定时间内发布的帖子数量，这对于防止垃圾信息和辱骂内容至关重要。</p>
<h3 id="part-9">一条帖子怎样分发给多位好友？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p><strong>扇出</strong>（fanout）描述的是从一个来源到多个接收者的分发过程。小林发一条帖子，小周和另外几百位好友都可能在各自首页看到它。系统究竟是在小林发帖时就把这些首页准备好，还是等每位好友打开首页时再去查？</p>
<h4 id="写时扇出先准备好好友的动态流">写时扇出，先准备好好友的动态流<a class="td-heading-self-link" href="#%e5%86%99%e6%97%b6%e6%89%87%e5%87%ba%e5%85%88%e5%87%86%e5%a4%87%e5%a5%bd%e5%a5%bd%e5%8f%8b%e7%9a%84%e5%8a%a8%e6%80%81%e6%b5%81" aria-label="链接到此标题"></a>
</h4>
<p>写时扇出也叫推送模型。新帖子发布后，系统立即把它的 ID 加到各位好友的动态流缓存中。这样一来，好友几乎马上就能看到更新，读取时直接取出预先算好的结果，速度很快。</p>
<p>代价集中在发帖的那一刻。好友很多时，光是查出好友列表、逐个更新缓存就要耗费大量时间和资源。一位热门作者的更新会引发集中的访问压力，这就是这里说的<strong>热点问题</strong>。还有一些好友很少登录，为他们提前准备的内容可能一次也用不上。</p>
<h4 id="读时扇出等好友打开首页再汇总">读时扇出，等好友打开首页再汇总<a class="td-heading-self-link" href="#%e8%af%bb%e6%97%b6%e6%89%87%e5%87%ba%e7%ad%89%e5%a5%bd%e5%8f%8b%e6%89%93%e5%bc%80%e9%a6%96%e9%a1%b5%e5%86%8d%e6%b1%87%e6%80%bb" aria-label="链接到此标题"></a>
</h4>
<p>读时扇出也叫拉取模型。小林发布后，系统先保存帖子。等小周打开首页时，服务才去取他关注的作者最近发布的内容，并汇集成一份动态流。</p>
<p>这样既省去了给不活跃用户预计算的工作，也避免了热门作者一次发帖引起的大批缓存写入。代价是小周必须在刷新页面时等待系统完成汇总，读取会慢一些。</p>
<h4 id="哪些人适合推哪些人适合拉">哪些人适合推，哪些人适合拉？<a class="td-heading-self-link" href="#%e5%93%aa%e4%ba%9b%e4%ba%ba%e9%80%82%e5%90%88%e6%8e%a8%e5%93%aa%e4%ba%9b%e4%ba%ba%e9%80%82%e5%90%88%e6%8b%89" aria-label="链接到此标题"></a>
</h4>
<p>为了让大多数人的首页尽快打开，我们采用混合方式。普通用户发布时，系统主动把更新推到好友的动态流缓存。对于好友或关注者特别多的作者，等关注者刷新时再按需拉取，避免一次发帖拖垮系统。一致性哈希还可以把不同键的请求和数据分散到多台机器，缓解负载集中。</p>
<h4 id="part-10">一个扇出任务怎样执行？<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h4>
<p><a href="/design-notes/cases/ch11/#fig-11-5">图 11-5</a> 展示了推送模型的完整分工。接下来把好友名单和动态流缓存分开看，弄清为什么两者之间要加一条消息队列。</p>
<figure id="fig-11-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-5">
  <img src="/design-notes/cases/ch11/fig-11-5.svg" style="aspect-ratio:auto 696 / 544" alt="从图数据库获取好友，再通过队列异步更新动态缓存" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-5</span> <span class="td-fig-caption">从图数据库获取好友，再通过队列异步更新动态缓存</span></figcaption>
</figure><p><strong>第一段，选人。</strong> 小林发帖后，好友关系决定初始名单，屏蔽和可见范围决定最后谁能收到。</p>
<figure id="fig-11-5a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-5a">
  <img src="/design-notes/cases/ch11/fig-11-5a.svg" style="aspect-ratio:auto 540 / 232" alt="扇出服务先确定可见范围，再生成分发任务。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-5a</span> <span class="td-fig-caption">扇出服务先确定可见范围，再生成分发任务。</span></figcaption>
</figure><p><strong>第二段，分发。</strong> 例如小周和小陈都能看到小林的照片。工作进程会更新两份首页列表，但不必给每个人再存一次照片。</p>
<figure id="fig-11-5b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-5b">
  <img src="/design-notes/cases/ch11/fig-11-5b.svg" style="aspect-ratio:auto 540 / 180" alt="分发任务由后台执行，给每位接收者更新一份帖子索引。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-5b</span> <span class="td-fig-caption">分发任务由后台执行，给每位接收者更新一份帖子索引。</span></figcaption>
</figure><p><strong>先找出哪些好友可以看。</strong> 扇出服务从图数据库取出好友 ID。图数据库擅长表示好友关系，也适合做好友推荐，详见参考资料 <a href="/design-notes/cases/ch11/#ref-2">[2]</a>。再从用户缓存取出资料和设置，筛掉不该收到帖子的人。比如，小周把小林设为静音，或小林只向指定好友分享、对部分人隐藏了这条动态，都会影响最终名单。</p>
<p><strong>再把分发任务交给后台。</strong> 服务把筛选后的好友列表和新帖子的 ID 一同放入消息队列。工作进程取走任务，为每位接收者把新记录追加到动态流缓存。<a href="/design-notes/cases/ch11/#fig-11-6">图 11-6</a> 用 <code>post_id</code> 和 <code>user_id</code> 展示了这些对应关系。</p>
<p><strong>为什么表里只有 ID？</strong> 如果每个好友的缓存都复制一份完整的作者资料和帖子正文，内存很快就会用完。这里只保留标识符，还可以配置每个用户最多保留多少条。多数人只看最近的更新，很少向下翻几千条，所以即使设了上限，缓存未命中的情况也相对少。</p>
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
<h3 id="part-11">读取动态流时，怎样从一串 ID 拼出完整页面？<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch11/#fig-11-7">图 11-7</a> 展示了动态流检索的详细设计。</p>
<figure id="fig-11-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-7">
  <img src="/design-notes/cases/ch11/fig-11-7.svg?v=e35ff0df77" style="aspect-ratio:auto 804 / 595" alt="读取列表后补齐用户和帖子信息，媒体资源由 CDN 提供" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-7</span> <span class="td-fig-caption">读取列表后补齐用户和帖子信息，媒体资源由 CDN 提供</span></figcaption>
</figure><p>如<a href="/design-notes/cases/ch11/#fig-11-7">图 11-7</a> 所示，媒体内容（图片、视频等）存储在 CDN 中以实现快速检索。让我们看看客户如何获取动态流。</p>
<p><strong>第 1–3 步，把请求送到动态流服务。</strong> 小周刷新首页，客户端请求 <code>/v1/me/feed</code>。负载均衡器选出一台 Web 服务器，再由它调用动态流服务。</p>
<p><strong>第 4–5 步，让每条记录都有可显示的内容。</strong> 服务先从小周的动态流缓存中取出按顺序排列的帖子 ID，再去用户缓存和帖子缓存找用户名、头像、正文和配图等信息。把只有 ID 的记录补成完整对象，这个过程也叫数据填充（hydration）。</p>
<p><strong>第 6 步，交给客户端展示。</strong> 服务把组装好的动态流序列化成 JSON 返回。客户端据此排版，并从 CDN 加载图片和视频。此时，小周才真正看到了小林发的照片。</p>
<h3 id="part-12">五类缓存分别存什么？<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>缓存对动态流系统来说极其重要。我们将缓存层分为5个图层，如<a href="/design-notes/cases/ch11/#fig-11-8">图 11-8</a>所示。</p>
<figure id="fig-11-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="11-8">
  <img src="/design-notes/cases/ch11/fig-11-8.svg" style="aspect-ratio:auto 740 / 422" alt="信息流、内容、社交图谱、行为和计数分别缓存" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 11-8</span> <span class="td-fig-caption">信息流、内容、社交图谱、行为和计数分别缓存</span></figcaption>
</figure><div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col">缓存</th>
      <th scope="col">它回答的问题</th>
      <th scope="col">存放的数据</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>动态流</td>
      <td>这个首页要显示哪些帖子？</td>
      <td>按顺序排列的帖子 ID</td>
    </tr>
    <tr>
      <td>内容</td>
      <td>每条帖子具体写了什么？</td>
      <td>帖子数据，热门内容另放在热点缓存中</td>
    </tr>
    <tr>
      <td>社交图谱</td>
      <td>谁和谁是好友？</td>
      <td>关注和好友关系</td>
    </tr>
    <tr>
      <td>用户操作</td>
      <td>我给这条帖子点过赞吗？</td>
      <td>点赞、回复等行为记录</td>
    </tr>
    <tr>
      <td>计数器</td>
      <td>一共有多少人点赞？</td>
      <td>点赞数、回复数、关注数和粉丝数</td>
    </tr>
  </tbody>
</table>
</div>

<p>最后两类容易混淆。按钮是否高亮取决于当前用户的操作记录，按钮旁边的数字则来自汇总计数。两者显示在同一处，回答的却是两个问题。</p>
<h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>回到开头的例子，小林发出照片时，系统保存了帖子，并把更新送到允许查看的好友那里。小周刷新首页时，系统再查出帖子 ID，补齐内容并返回页面。这两条路径合起来，就是完整的动态流系统。</p>
<p>就像任何系统设计面试问题一样，没有完美的系统设计方式。每家公司都有其独特的限制，你必须设计一套符合这些限制的系统。理解设计和技术选择的权衡非常重要。如果剩下几分钟，你们可以讨论可扩展性的问题。为避免重复讨论，以下仅列出高层次的谈话要点。</p>
<p><strong>先讨论数据库怎样扩展。</strong> 单机配置还能提升多少，什么时候需要横向扩展？关系型数据库和 NoSQL 各自适合哪些数据？采用主从复制和只读副本后，读取新动态时能接受多大的不一致？如果继续分片，又该用什么键分区？</p>
<p><strong>再讨论整个系统的运行。</strong> 让 Web 层保持无状态，尽可能复用缓存，通过消息队列降低组件之间的依赖，并考虑跨数据中心部署。要判断这些改动有没有帮助，尤其值得跟踪高峰时段的 QPS，以及用户刷新首页后的等待时间。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-13">参考资料<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Facebook 动态消息的工作方式<a href="https://www.facebook.com/help/327131014036297/" target="_blank" rel="noopener noreferrer">https://www.facebook.com/help/327131014036297/</a></div></li>
<li id="ref-2"><span>[2]</span><div>Neo4j 如何推荐朋友的朋友<a href="http://geekswithblogs.net/brendonpage/archive/2015/10/26/friend-of-friend-recommendations-with-neo4j.aspx" target="_blank" rel="noopener noreferrer">http://geekswithblogs.net/brendonpage/archive/2015/10/26/friend-of-friend-recommendations-with-neo4j.aspx</a></div></li>
</ol>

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
