# 第 4 章 · 设计限流器
# 第 4 章 · 设计限流器
[ByteByteGo · Design A Rate Limiter](https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h2 id="purpose">怎样判断一个请求是否超额？<a class="td-heading-self-link" href="#purpose" aria-label="链接到此标题"></a>
</h2>
<p>在网络系统中，速率限制器用于控制客户端或服务发送的流量速率。在 HTTP 世界中，速率限制器限制在指定时间内允许发送的客户端请求数量。如果 API 请求次数超过速率限制器定义的阈值，所有多余调用都会被阻止。以下是一些例子：</p>
<ul>
<li>
<p>用户每秒最多只能写 2 篇帖子。</p>
</li>
<li>
<p>你每天最多可以从同一 IP 地址创建 10 个账户。</p>
</li>
<li>
<p>你每周最多只能在同一设备上领取5次奖励。</p>
</li>
</ul>
<p>在本章中，你被要求设计一个速率限制器。在开始设计之前，我们首先了解使用 API 速率限制器的好处：</p>
<ul>
<li>
<p>防止由拒绝服务（DoS）攻击引起的资源匮乏<a href="/design-notes/cases/ch4/#ref-1">[1]</a>。几乎所有大型科技公司发布的 API 都会强制执行某种形式的速率限制。例如，Twitter 将每 3 小时推文数量限制为 300 条<a href="/design-notes/cases/ch4/#ref-2">[2]</a>。Google 文档 API 的默认限制如下：每个用户每 60 秒读取请求 300 次 <a href="/design-notes/cases/ch4/#ref-3">[3]</a>。速率限制器通过阻止多余呼叫，防止有意或无意的 DoS 攻击。</p>
</li>
<li>
<p>降低成本。限制超额请求意味着服务器数量减少，并为高优先级 API 分配更多资源。对于使用付费第三方 API 的公司来说，速率限制极为重要。例如，你会按每个调用按以下外部 API 付费：检查信用、付款、检索健康记录等。限制调用次数对于降低成本至关重要。</p>
</li>
<li>
<p>防止服务器过载。为了降低服务器负载，会使用速率限制器过滤因机器人或用户不当行为引起的超额请求。</p>
</li>
</ul>
<h2 id="scope">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#scope" aria-label="链接到此标题"></a>
</h2>
<p>速率限制可以通过不同的算法实现，每种算法都有其优缺点。面试官与候选人之间的互动有助于厘清我们想要构建的速率限制器的类型。</p>
<h4 id="限制谁的请求按什么规则计数">限制谁的请求，按什么规则计数？<a class="td-heading-self-link" href="#%e9%99%90%e5%88%b6%e8%b0%81%e7%9a%84%e8%af%b7%e6%b1%82%e6%8c%89%e4%bb%80%e4%b9%88%e8%a7%84%e5%88%99%e8%ae%a1%e6%95%b0" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　我们要在客户端控制请求频率，还是在服务器端限制 API 请求？</p>
<p><strong>面试官</strong>　这次关注服务器端的 API 限流。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　按 IP 地址、用户 ID，还是其他属性来限流？</p>
<p><strong>面试官</strong>　规则要足够灵活，能支持不同的限流条件。</p>
</blockquote>
<p>假设同一用户连续发出两次请求，负载均衡器可能把它们送到不同的机器。这就需要先问清楚，限额到底在哪些机器之间共享。</p>
<h4 id="多台机器如何执行同一份配额">多台机器如何执行同一份配额？<a class="td-heading-self-link" href="#%e5%a4%9a%e5%8f%b0%e6%9c%ba%e5%99%a8%e5%a6%82%e4%bd%95%e6%89%a7%e8%a1%8c%e5%90%8c%e4%b8%80%e4%bb%bd%e9%85%8d%e9%a2%9d" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　系统面向刚起步的公司，还是已有大量用户的大型公司？</p>
<p><strong>面试官</strong>　要能处理大量请求。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　需要在分布式环境中工作吗？</p>
<p><strong>面试官</strong>　需要。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　限流器要单独部署成服务，还是放进应用代码里？</p>
<p><strong>面试官</strong>　两种方式都可以，由你做设计决策。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　用户的请求受到限制时，要告诉用户吗？</p>
<p><strong>面试官</strong>　要让用户知道请求被限制了。</p>
</blockquote>
<p>因此，设计时既要说明多台服务器如何统计同一用户的请求，也要说明达到上限后，客户端会收到什么响应。</p>
<p><span id="requirements"></span></p>
<h3 id="一次限流决定要满足哪些要求">一次限流决定要满足哪些要求？<a class="td-heading-self-link" href="#%e4%b8%80%e6%ac%a1%e9%99%90%e6%b5%81%e5%86%b3%e5%ae%9a%e8%a6%81%e6%bb%a1%e8%b6%b3%e5%93%aa%e4%ba%9b%e8%a6%81%e6%b1%82" aria-label="链接到此标题"></a>
</h3>
<p><strong>准确而快速。</strong> 限流器要拦住超额请求。由于每个 HTTP 请求都要经过它，判断过程应尽可能少占内存，也不能明显拖慢响应。</p>
<p><strong>多台机器共用同一份额度。</strong> 同一用户换到另一台服务器或另一个进程时，之前消耗的额度仍然要算在内。</p>
<p><strong>把正常拒绝和故障分开处理。</strong> 请求确实超额时，要向用户清楚说明原因。缓存服务器意外离线时，还要尽量控制故障的影响范围，避免整个系统随之不可用。</p>
<h2 id="high-level">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#high-level" aria-label="链接到此标题"></a>
</h2>
<p>让我们保持简单，使用基本的客户端和服务器模型进行沟通。</p>
<h3 id="placement">限流器应该放在请求路径的哪一段？<a class="td-heading-self-link" href="#placement" aria-label="链接到此标题"></a>
</h3>
<p>直观地说，你可以在客户端或服务器端实现速率限制器。</p>
<ul>
<li>
<p>客户端实现。一般来说，客户端并不是执行速率限制的可靠场所，因为客户端请求很容易被恶意行为者伪造。此外，我们可能无法控制客户端的实施。</p>
</li>
<li>
<p>服务器端实现。<a href="/design-notes/cases/ch4/#fig-4-1">图 4-1</a> 显示了放置在服务器端的速率限制器。</p>
</li>
</ul>
<figure id="fig-4-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-1">
  <img src="/design-notes/cases/ch4/fig-4-1.svg" style="aspect-ratio:auto 810 / 208" alt="在 API 服务器内部执行限流。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-1</span> <span class="td-fig-caption">在 API 服务器内部执行限流。</span></figcaption>
</figure><p>除了客户端和服务器端实现之外，还有一种替代方式。我们没有在 API 服务器设置速率限制器，而是创建一个速率限制中间件，它会如<a href="/design-notes/cases/ch4/#fig-4-2">图 4-2</a> 所示限制对 API 的请求。</p>
<figure id="fig-4-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-2">
  <img src="/design-notes/cases/ch4/fig-4-2.svg" style="aspect-ratio:auto 810 / 250" alt="限流中间件位于客户端和 API 服务器之间。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-2</span> <span class="td-fig-caption">限流中间件位于客户端和 API 服务器之间。</span></figcaption>
</figure><p>让我们用<a href="/design-notes/cases/ch4/#fig-4-3">图 4-3</a> 中的一个例子来说明速率限制在该设计中是如何工作的。假设我们的 API 允许每秒 2 次请求，客户端在一秒内向服务器发送 3 次请求。前两个请求被路由到 API 服务器。然而，速率限制中间件会限制第三个请求，并返回 HTTP 状态码 429。HTTP 429 响应状态码表示用户发送了过多请求。</p>
<figure id="fig-4-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-3">
  <img src="/design-notes/cases/ch4/fig-4-3.svg" style="aspect-ratio:auto 850 / 276" alt="一秒内前两次请求通过，第三次请求收到 HTTP 429。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-3</span> <span class="td-fig-caption">一秒内前两次请求通过，第三次请求收到 HTTP 429。</span></figcaption>
</figure><p>云微服务<a href="/design-notes/cases/ch4/#ref-4">[4]</a>已经广泛流行，速率限制通常在一个名为 API 网关的组件中实现。API 网关是一个完全托管的服务，支持速率限制、SSL 终止、认证、IP 白名单、静态内容的服务等。目前，我们只需要知道 API 网关是一个支持速率限制的中间件。</p>
<p>在设计速率限制器时，我们需要问自己一个重要问题：速率限制器应该在服务器端还是网关中实现？没有绝对的答案。这取决于你公司当前的技术栈、工程资源、优先事项、目标等等。以下是一些一般性指导原则：</p>
<ul>
<li>
<p>评估你当前的技术栈，比如编程语言、缓存服务等。确保你当前使用的编程语言在服务器端实现速率限制是高效的。</p>
</li>
<li>
<p>确定适合你业务需求的限速算法。当你在服务器端实现所有功能时，你就能完全掌控算法。不过，如果你使用第三方网关，选择可能会受到限制。</p>
</li>
<li>
<p>如果你已经使用了微服务架构，并在设计中包含了用于身份验证、IP 白名单等的 API 网关，你可以在 API 网关中添加速率限制器。</p>
</li>
<li>
<p>自己构建限速服务需要时间。如果你没有足够的工程资源来实现速率限制器，那么商业 API 网关是更好的选择。</p>
</li>
</ul>
<h3 id="怎样选择限流算法">怎样选择限流算法？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e9%80%89%e6%8b%a9%e9%99%90%e6%b5%81%e7%ae%97%e6%b3%95" aria-label="链接到此标题"></a>
</h3>
<p>不同算法的关键区别，在于系统怎样记住过去的请求。<strong>令牌桶</strong>和<strong>漏桶</strong>分别从可用额度和处理速度入手。<strong>固定窗口计数器</strong>按整段时间计数，而<strong>滑动窗口日志</strong>和<strong>滑动窗口计数器</strong>则试图回答更细的问题，比如从现在倒推一分钟，究竟进来了多少个请求？</p>
<h3 id="token-bucket">令牌桶算法<a class="td-heading-self-link" href="#token-bucket" aria-label="链接到此标题"></a>
</h3>
<p>令牌桶算法被广泛用于速率限制。它简单、易于理解，并且被互联网公司广泛使用。Amazon <a href="/design-notes/cases/ch4/#ref-5">[5]</a> 和 Stripe <a href="/design-notes/cases/ch4/#ref-6">[6]</a> 都使用该算法来限速其 API 请求。</p>
<p>令牌桶算法的工作原理如下：</p>
<ul>
<li>令牌桶是指具有预定义容量的容器。令牌会定期以预设速率放入桶中。一旦桶满了，就不会再添加新的令牌。如<a href="/design-notes/cases/ch4/#fig-4-4">图 4-4</a>所示，令牌桶容量为4。补充器每秒会往桶里放2个令牌。一旦桶满了，额外令牌就会溢出。</li>
</ul>
<figure id="fig-4-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-4">
  <img src="/design-notes/cases/ch4/fig-4-4.svg" style="aspect-ratio:auto 650 / 376" alt="桶里最多保留 4 个令牌，每秒补充 2 个，多出的令牌不累积。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-4</span> <span class="td-fig-caption">桶里最多保留 4 个令牌，每秒补充 2 个，多出的令牌不累积。</span></figcaption>
</figure><p>请求到达时，限流器先看桶里有没有足够的令牌。有令牌就取走一个，放行请求。令牌不够时，当前请求就会被丢弃。于是，空闲时攒下的令牌可以用来应付下一波突发流量。</p>
<p><a href="/design-notes/cases/ch4/#fig-4-5">图 4-5</a> 展示了请求到达时令牌数量的变化。</p>
<figure id="fig-4-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-5">
  <img src="/design-notes/cases/ch4/fig-4-5.svg" style="aspect-ratio:auto 760 / 462" alt="请求必须拿到一个令牌才能继续向后转发。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-5</span> <span class="td-fig-caption">请求必须拿到一个令牌才能继续向后转发。</span></figcaption>
</figure><p><a href="/design-notes/cases/ch4/#fig-4-6">图 4-6</a> 展示了令牌消耗、充值和速率限制逻辑的工作原理。在此示例中，令牌桶大小为4，补充速率为每1分钟4个。</p>
<figure id="fig-4-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-6">
  <img src="/design-notes/cases/ch4/fig-4-6.svg" style="aspect-ratio:auto 820 / 502" alt="前两批请求用完了 4 个令牌。1\:00\:20 的请求被拒绝，1\:01\:00 再补充 4 个令牌。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-6</span> <span class="td-fig-caption">前两批请求用完了 4 个令牌。1:00:20 的请求被拒绝，1:01:00 再补充 4 个令牌。</span></figcaption>
</figure><p>要描述一个令牌桶，必须同时给出两个参数。<strong>桶的容量</strong>决定最多能攒下多少枚令牌，进而限制一次能放行多大的突发流量。<strong>补充速率</strong>决定每秒放入几枚令牌，影响系统长期能够承受的请求速率。</p>
<p><strong>到底要准备几个桶？</strong> 先看业务是否希望几类操作共享额度。假设同一个用户每秒最多发 1 条帖子、每天最多添加 150 位好友、每秒最多给 5 条帖子点赞。三种操作的上限各不相同，每位用户就需要 3 个桶。发帖耗掉的令牌不会占用点赞额度。</p>
<p>如果规则按 IP 地址生效，每个 IP 地址就要单独维护一个桶。如果限制的是整个系统每秒最多接收 10,000 次请求，则可以让所有请求共享一个全局桶。</p>
<p><strong>优点</strong></p>
<ul>
<li>
<p>该算法易于实现。</p>
</li>
<li>
<p>只需保存少量状态，内存开销较小。</p>
</li>
<li>
<p>令牌桶允许短时间内的流量突发。只要还有剩余的令牌，请求就可以通过。</p>
</li>
</ul>
<p><strong>缺点</strong></p>
<ul>
<li>算法中的两个参数是桶大小和令牌填充率。不过，要把它们调得好可能会有挑战。</li>
</ul>
<h3 id="leaky-bucket">漏桶算法<a class="td-heading-self-link" href="#leaky-bucket" aria-label="链接到此标题"></a>
</h3>
<p>漏桶算法类似于令牌桶，但请求的处理速率固定。它通常采用先进先出（FIFO）队列实现。该算法的工作原理如下：</p>
<p>新请求到达时，先检查队列有没有空位。有空位就把请求放到队尾，满了就丢弃。处理程序按固定节奏从队首取出请求。这样，即使请求是一批一批到达的，交给后端的流量仍然可以保持平稳。</p>
<p><a href="/design-notes/cases/ch4/#fig-4-7">图 4-7</a>解释了该算法的工作原理。</p>
<figure id="fig-4-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-7">
  <img src="/design-notes/cases/ch4/fig-4-7.svg" style="aspect-ratio:auto 830 / 306" alt="队列接收等待处理的请求，系统按固定速率取出请求。队列满时，新请求被丢弃。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-7</span> <span class="td-fig-caption">队列接收等待处理的请求，系统按固定速率取出请求。队列满时，新请求被丢弃。</span></figcaption>
</figure><p>漏桶算法需要以下两个参数：</p>
<ul>
<li>
<p>桶大小：它等于队列大小。队列中保留以固定速率处理的请求。</p>
</li>
<li>
<p>流出速率：它定义了以固定速率（通常在秒内）能处理多少请求。</p>
</li>
</ul>
<p>Shopify 是一家电商公司，使用漏桶进行速率限制<a href="/design-notes/cases/ch4/#ref-7">[7]</a>。</p>
<p><strong>优点</strong></p>
<ul>
<li>
<p>考虑到有限的队列大小，内存效率极高。</p>
</li>
<li>
<p>请求以固定速率处理，因此适用于需要稳定出流速率的应用场景。</p>
</li>
</ul>
<p><strong>缺点</strong></p>
<ul>
<li>
<p>一波流量会用旧请求填满队列，如果这些请求未能及时处理，近期的请求将受到速率限制。</p>
</li>
<li>
<p>算法中有两个参数。要把它们调得恰当可能并不容易。</p>
</li>
</ul>
<h3 id="fixed-window">固定窗口计数算法<a class="td-heading-self-link" href="#fixed-window" aria-label="链接到此标题"></a>
</h3>
<p>先把时间划成长度相等、互不重叠的窗口，每个窗口有一个独立的计数器。每收到一次请求，当前窗口的计数就加 1。一旦用完额度，后续请求都要等到下一个窗口开始、计数器重置后才能通过。</p>
<p>例如<a href="/design-notes/cases/ch4/#fig-4-8">图 4-8</a> 中，每个窗口长 1 秒，系统允许每秒最多 3 次请求。只要同一个窗口里来了第 4 次请求，它和这个窗口内后续的请求都会被丢弃。等下一秒开始，计数器才重新归零。</p>
<figure id="fig-4-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-8">
  <img src="/design-notes/cases/ch4/fig-4-8.svg" style="aspect-ratio:auto 772 / 406" alt="五个窗口分别收到 3、6、4、2、5 次请求。带叉号的方块表示被限流的请求。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-8</span> <span class="td-fig-caption">五个窗口分别收到 3、6、4、2、5 次请求。带叉号的方块表示被限流的请求。</span></figcaption>
</figure><p>该算法的一个主要问题是，在时间窗口边缘的流量爆发可能导致超过允许配额通过的请求数量。考虑以下情况：</p>
<figure id="fig-4-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-9">
  <img src="/design-notes/cases/ch4/fig-4-9.svg" style="aspect-ratio:auto 830 / 368" alt="以整分钟为界，两边各放行 5 次。把观察区间向后移半分钟，就能看到 10 次请求。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-9</span> <span class="td-fig-caption">以整分钟为界，两边各放行 5 次。把观察区间向后移半分钟，就能看到 10 次请求。</span></figcaption>
</figure><p><a href="/design-notes/cases/ch4/#fig-4-9">图 4-9</a> 中的额度是每分钟 5 次，逢整分钟重置。2:00:00 到 2:01:00 之间的 5 次请求集中在后半分钟，2:01:00 到 2:02:00 之间的另 5 次又集中在前半分钟。两个固定窗口都没有超限，可是从 2:00:30 数到 2:01:30，短短一分钟就放行了 10 次，恰好是限额的两倍。</p>
<p><strong>优点</strong></p>
<ul>
<li>
<p>只需保存少量状态，内存开销较小。</p>
</li>
<li>
<p>很容易理解。</p>
</li>
<li>
<p>在单位时间窗口结束时重置可用配额符合某些使用场景。</p>
</li>
</ul>
<p><strong>缺点</strong></p>
<ul>
<li>窗口边缘的流量激增可能导致请求超过允许通过的配额。</li>
</ul>
<h3 id="sliding-log">滑动窗口日志算法<a class="td-heading-self-link" href="#sliding-log" aria-label="链接到此标题"></a>
</h3>
<p>要解决固定窗口交界处短时间放过太多请求的问题，可以把每次请求的时间戳记下来。滑动窗口日志通常用 Redis 有序集合 <a href="/design-notes/cases/ch4/#ref-8">[8]</a> 等结构按时间维护这些记录。</p>
<p>每次新请求到达时，先移除窗口起点之前的旧记录，再把这次请求的时间戳写入日志。此时日志中剩下的条数，就是最近一个窗口的请求数。条数不超过上限就接受，超过就拒绝。</p>
<p>我们用<a href="/design-notes/cases/ch4/#fig-4-10">图 4-10</a>所示的示例来解释该算法。</p>
<figure id="fig-4-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-10">
  <img src="/design-notes/cases/ch4/fig-4-10.svg" style="aspect-ratio:auto 788 / 486" alt="每分钟允许 2 次请求。第三次请求被拒绝，但它的时间戳仍然留在日志里。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-10</span> <span class="td-fig-caption">每分钟允许 2 次请求。第三次请求被拒绝，但它的时间戳仍然留在日志里。</span></figcaption>
</figure><p>在这个例子中，每分钟最多允许 2 次请求。实际日志可以使用 Unix 时间戳，表中换成了容易读懂的时分秒。看最后一行时，要留意被拒绝的那次请求也保留在日志里。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col">到达时间</th>
      <th scope="col">此刻的日志变化</th>
      <th scope="col">判断</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1:00:01</td>
      <td>原来为空，写入第一条记录</td>
      <td>1 次，放行</td>
    </tr>
    <tr>
      <td>1:00:30</td>
      <td>两次请求都在最近一分钟内</td>
      <td>2 次，放行</td>
    </tr>
    <tr>
      <td>1:00:50</td>
      <td>加入第三条时间戳，超出配额</td>
      <td>3 次，拒绝</td>
    </tr>
    <tr>
      <td>1:01:40</td>
      <td>窗口起点移到 1:00:40，删去 1:00:01 和 1:00:30，保留 1:00:50 并写入当前时间</td>
      <td>2 次，放行</td>
    </tr>
  </tbody>
</table>
</div>

<p><strong>优点</strong></p>
<ul>
<li>该算法实现的速率限制非常准确。在任何滚动窗口中，请求都不会超过速率限制。</li>
</ul>
<p><strong>缺点</strong></p>
<ul>
<li>该算法占用大量内存，因为即使请求被拒绝，其时间戳仍可能存储在内存中。</li>
</ul>
<h3 id="sliding-counter">滑动窗口计数器算法<a class="td-heading-self-link" href="#sliding-counter" aria-label="链接到此标题"></a>
</h3>
<p>滑动窗口计数算法是一种混合方法，将固定窗口计数器和滑动窗口计数器结合起来。该算法可以通过两种不同的方法实现。我们将在本节中解释一种实现方式，并在本节末尾为另一种实现提供参考。<a href="/design-notes/cases/ch4/#fig-4-11">图 4-11</a>展示了该算法的工作原理。</p>
<figure id="fig-4-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-11">
  <img src="/design-notes/cases/ch4/fig-4-11.svg" style="aspect-ratio:auto 800 / 442" alt="当前分钟已过去 30\%，最近一分钟还覆盖了上一分钟的 70\%。原图右上角标出的限额与正文不同。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-11</span> <span class="td-fig-caption">当前分钟已过去 30%，最近一分钟还覆盖了上一分钟的 70%。原图右上角标出的限额与正文不同。</span></figcaption>
</figure><p>假设每分钟最多允许 7 次请求。上一分钟有 5 次，当前分钟已经有 3 次。一个新请求到来时，这一分钟才过去 30%，所以向前回看整整一分钟，还会覆盖上一分钟的 <strong>70%</strong>。</p>
<p>滑动窗口里的估算请求数等于当前窗口的计数，加上上一窗口的计数乘以重叠比例。把数字代进去，就得到 <strong>3 + 5 × 70% = 6.5</strong>。</p>
<p>根据业务要求，可以向上或向下取整。本例向下取整为 6，因此还能放行这次请求。放行之后计数达到 7，剩余配额就用完了。</p>
<p>由于篇幅有限，我们不会在这里讨论另一种实现方式。感兴趣的读者应参考参考资料<a href="/design-notes/cases/ch4/#ref-9">[9]</a>。这个算法并不完美。它有利有弊。</p>
<p><strong>优点</strong></p>
<ul>
<li>
<p>它能平滑流量峰值，因为流量是基于上一个窗口的平均流量计算的。</p>
</li>
<li>
<p>只需保存少量状态，内存开销较小。</p>
</li>
</ul>
<p><strong>缺点</strong></p>
<ul>
<li>它只适用于不太严格的回望窗口。它对实际速率的近似，因为它假设前一个窗口的请求分布均匀。不过，这个问题可能没有看起来那么严重。根据 Cloudflare <a href="/design-notes/cases/ch4/#ref-10">[10]</a> 的实验，在 4 亿个请求中，只有 0.003% 的请求被错误允许或速率受限。</li>
</ul>
<h3 id="architecture">限流器怎样和缓存配合？<a class="td-heading-self-link" href="#architecture" aria-label="链接到此标题"></a>
</h3>
<p>速率限制算法的基本思想很简单。在高层面，我们需要一个计数器来记录来自同一用户、IP 地址等的请求数量。如果计数器大于限制，请求将被拒绝。</p>
<p>每次请求都要更新计数器，把计数放在哪里合适？频繁访问磁盘会增加延迟，内存缓存既快，又能按时间自动清理旧记录。Redis <a href="/design-notes/cases/ch4/#ref-11">[11]</a> 就是常见的选择。</p>
<p>例如，可以用 <code>INCR</code> 把某个用户的计数加 1，再用 <code>EXPIRE</code> 为计数器设置过期时间。时间一到，Redis 会自动删除这个键。对于固定窗口，要让过期时间对准窗口结束的时刻，避免每次请求都把窗口往后推。</p>
<p><a href="/design-notes/cases/ch4/#fig-4-12">图 4-12</a> 展示了速率限制的高级架构，其工作原理如下：</p>
<figure id="fig-4-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-12">
  <img src="/design-notes/cases/ch4/fig-4-12.svg" style="aspect-ratio:auto 835 / 347" alt="限流中间件从 Redis 读取计数，决定是否把请求转发给 API 服务器。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-12</span> <span class="td-fig-caption">限流中间件从 Redis 读取计数，决定是否把请求转发给 API 服务器。</span></figcaption>
</figure><p>客户端发来的请求先到达限流中间件。中间件从 Redis 读取计数，判断本次请求还有没有可用额度。额度用完就拒绝请求。还有额度时，更新计数并把请求转交给 API 服务器。</p>
<h2 id="deep-dive">第三步　深入设计<a class="td-heading-self-link" href="#deep-dive" aria-label="链接到此标题"></a>
</h2>
<p><a href="/design-notes/cases/ch4/#fig-4-12">图 4-12</a>中的高层设计未回答以下问题：</p>
<ul>
<li>
<p>速率限制规则是如何制定的？规则存储在哪里？</p>
</li>
<li>
<p>如何处理有速率限制的请求？</p>
</li>
</ul>
<p>在本节中，我们将先回答有关速率限制规则的问题，然后介绍处理速率限制请求的策略。最后，我们将讨论分布式环境中的速率限制、详细设计、性能优化和监控。</p>
<h3 id="rules">限流规则怎样写，放在哪里？<a class="td-heading-self-link" href="#rules" aria-label="链接到此标题"></a>
</h3>
<p>Lyft 将其限速组件开源<a href="/design-notes/cases/ch4/#ref-12">[12]</a>。我们将深入组件内部，看看一些速率限制规则的示例：</p>
<div class="td-code td-code--untitled" id="td-code-2a9f3ad9-fence-0" data-td-code data-td-code-auto-id
     data-td-language="yaml" data-td-line-count="7">
  <div class="td-code__viewport" id="td-code-2a9f3ad9-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-yaml" data-lang="yaml"><span class="line"><span class="cl"><span class="nt">domain</span><span class="p">:</span><span class="w"> </span><span class="l">messaging</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="nt">descriptors</span><span class="p">:</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">  </span>- <span class="nt">key</span><span class="p">:</span><span class="w"> </span><span class="l">message_type</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">    </span><span class="nt">value</span><span class="p">:</span><span class="w"> </span><span class="l">marketing</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">    </span><span class="nt">rate_limit</span><span class="p">:</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">      </span><span class="nt">unit</span><span class="p">:</span><span class="w"> </span><span class="l">day</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">      </span><span class="nt">requests_per_unit</span><span class="p">:</span><span class="w"> </span><span class="m">5</span></span></span></code></pre></div></div>
</div>
<p>在上述示例中，系统配置为每天最多允许发送 5 条营销消息。这里还有另一个例子：</p>
<div class="td-code td-code--untitled" id="td-code-2a9f3ad9-fence-1" data-td-code data-td-code-auto-id
     data-td-language="yaml" data-td-line-count="7">
  <div class="td-code__viewport" id="td-code-2a9f3ad9-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-yaml" data-lang="yaml"><span class="line"><span class="cl"><span class="nt">domain</span><span class="p">:</span><span class="w"> </span><span class="l">auth</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="nt">descriptors</span><span class="p">:</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">  </span>- <span class="nt">key</span><span class="p">:</span><span class="w"> </span><span class="l">auth_type</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">    </span><span class="nt">value</span><span class="p">:</span><span class="w"> </span><span class="l">login</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">    </span><span class="nt">rate_limit</span><span class="p">:</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">      </span><span class="nt">unit</span><span class="p">:</span><span class="w"> </span><span class="l">minute</span><span class="w">
</span></span></span><span class="line"><span class="cl"><span class="w">      </span><span class="nt">requests_per_unit</span><span class="p">:</span><span class="w"> </span><span class="m">5</span></span></span></code></pre></div></div>
</div>
<p>第二条规则限制登录操作，每位客户端 1 分钟内最多尝试 5 次。这样的规则通常写在配置文件里，保存在磁盘上，供后台进程加载。</p>
<h3 id="exceeded">请求超出限额后怎么办？<a class="td-heading-self-link" href="#exceeded" aria-label="链接到此标题"></a>
</h3>
<p>如果请求有速率限制，API 会向客户端返回一个 HTTP 响应码 429（请求过多）。根据使用场景，我们可能会将速率限制的请求排队，以待后续处理。例如，如果某些订单因系统过载而被限流，我们可能会保留这些订单以待后续处理。</p>
<h3 id="headers">限流器响应头<a class="td-heading-self-link" href="#headers" aria-label="链接到此标题"></a>
</h3>
<p>客户端如何知道自己是否被限速？客户端如何知道允许的剩余请求数量，才会被限速？答案就在 HTTP 响应头中。速率限制器会向客户端返回以下 HTTP 头：</p>
<div class="td-code td-code--untitled" id="td-code-2a9f3ad9-fence-2" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-2a9f3ad9-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">X-Ratelimit-Remaining: The remaining number of allowed requests within the window.</span></span></code></pre></div></div>
</div>
<div class="td-code td-code--untitled" id="td-code-2a9f3ad9-fence-3" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-2a9f3ad9-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">X-Ratelimit-Limit: It indicates how many calls the client can make per time window.</span></span></code></pre></div></div>
</div>
<div class="td-code td-code--untitled" id="td-code-2a9f3ad9-fence-4" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-2a9f3ad9-fence-4-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">X-Ratelimit-Retry-After: The number of seconds to wait until you can make a request again without being throttled.</span></span></code></pre></div></div>
</div>
<p>当用户发送了过多请求时，会返回 429 请求过多错误和 X-Ratelimit-Retry-After 头。</p>
<h3 id="detailed-design">详细设计<a class="td-heading-self-link" href="#detailed-design" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch4/#fig-4-13">图 4-13</a>展示了系统的详细设计。</p>
<figure id="fig-4-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-13">
  <img src="/design-notes/cases/ch4/fig-4-13.svg" style="aspect-ratio:auto 902 / 636" alt="工作进程更新规则缓存。中间件结合规则和 Redis 中的请求记录，决定放行、丢弃或排队。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-13</span> <span class="td-fig-caption">工作进程更新规则缓存。中间件结合规则和 Redis 中的请求记录，决定放行、丢弃或排队。</span></figcaption>
</figure><p><strong>先准备规则。</strong> 以“每分钟允许多少次登录”为例，后台刷新的是所有请求共用的上限。</p>
<figure id="fig-4-13a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-13a">
  <img src="/design-notes/cases/ch4/fig-4-13a.svg" style="aspect-ratio:auto 540 / 180" alt="规则更新路径，后台提前把磁盘上的规则加载到缓存。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-13a</span> <span class="td-fig-caption">规则更新路径，后台提前把磁盘上的规则加载到缓存。</span></figcaption>
</figure><p><strong>再执行规则。</strong> 到了用户真正发起登录请求时，中间件才把规则和这个用户在 Redis 中的请求记录放到一起比较。</p>
<figure id="fig-4-13b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-13b">
  <img src="/design-notes/cases/ch4/fig-4-13b.svg" style="aspect-ratio:auto 540 / 232" alt="在线判断路径，中间件对照规则和请求记录决定去向。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-13b</span> <span class="td-fig-caption">在线判断路径，中间件对照规则和请求记录决定去向。</span></figcaption>
</figure><p>读这张图时，可以先把<strong>规则更新</strong>和<strong>请求处理</strong>分开。规则保存在磁盘上，后台进程定期读取并刷新缓存，因此每个请求都能直接使用已经加载的规则。</p>
<p>客户端请求到达限流中间件后，中间件从缓存找出匹配的规则，再从 Redis 取得计数器和上次请求的时间戳。额度足够时，请求继续送往 API 服务器。</p>
<p>如果已经超限，中间件会向客户端返回 <strong>HTTP 429（Too Many Requests，请求过多）</strong>。多出的请求是直接丢弃，还是先放进队列稍后处理，取决于具体业务。</p>
<h3 id="distributed">分布式环境中的速率限制器<a class="td-heading-self-link" href="#distributed" aria-label="链接到此标题"></a>
</h3>
<p>构建一个在单一服务器环境中运行的速率限制器并不难。然而，要将系统扩展到支持多服务器和并发线程则是另一回事。面临两个挑战：</p>
<ul>
<li>
<p>竞态条件</p>
</li>
<li>
<p>同步问题</p>
</li>
</ul>
<h3 id="race">竞态条件<a class="td-heading-self-link" href="#race" aria-label="链接到此标题"></a>
</h3>
<p>一次判断可以拆成三步。先读取 Redis 中的计数，再检查“当前计数加 1”是否超过阈值。如果没有，就把新计数写回 Redis。单独看，每一步都很简单。但两个请求交错执行时，就可能出现<a href="/design-notes/cases/ch4/#fig-4-14">图 4-14</a> 所示的竞态条件。</p>
<figure id="fig-4-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-14">
  <img src="/design-notes/cases/ch4/fig-4-14.svg" style="aspect-ratio:auto 778 / 414" alt="两个请求先后读到 3，各自算出 4 并写回，结果少记了一次请求。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-14</span> <span class="td-fig-caption">两个请求先后读到 3，各自算出 4 并写回，结果少记了一次请求。</span></figcaption>
</figure><p>假设 Redis 里的初始值是 3。两个线程几乎同时读到 3，各自在本地加 1，又先后写回 4。后一次写入覆盖了前一次，结果两个请求都通过了，计数却只增加了 1。正确的结果应该是 5，这就是一次丢失更新。</p>
<p>锁定是解决竞态条件最明显的解决方案。然而，锁会显著拖慢系统运行速度。常用两种策略来解决该问题：Lua 脚本 <a href="/design-notes/cases/ch4/#ref-13">[13]</a> 和 Redis <a href="/design-notes/cases/ch4/#ref-8">[8]</a> 中的排序集数据结构。对于对这些策略感兴趣的读者，请参阅相应的参考资料<a href="/design-notes/cases/ch4/#ref-8">[8]</a><a href="/design-notes/cases/ch4/#ref-13">[13]</a>。</p>
<h3 id="synchronization">同步问题<a class="td-heading-self-link" href="#synchronization" aria-label="链接到此标题"></a>
</h3>
<p>同步是分布式环境中另一个需要考虑的重要因素。为了支持数百万用户，一台速率限制服务器可能不足以处理流量。当使用多个速率限制服务器时，需要同步。例如，在<a href="/design-notes/cases/ch4/#fig-4-15">图 4-15</a> 的左侧，客户端 1 向速率限制器 1 发送请求，客户端 2 向速率限制器 2 发送请求。由于 Web 层是无状态的，客户端可以向不同的速率限制器发送请求，如<a href="/design-notes/cases/ch4/#fig-4-15">图 4-15</a> 右侧所示。如果没有同步发生，速率限制器 1 不包含任何关于客户端 2 的数据。因此，速率限制器无法正常工作。</p>
<figure id="fig-4-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-15">
  <img src="/design-notes/cases/ch4/fig-4-15.svg" style="aspect-ratio:auto 870 / 324" alt="同一客户端的下一次请求，可能被路由到另一台限流器。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-15</span> <span class="td-fig-caption">同一客户端的下一次请求，可能被路由到另一台限流器。</span></figcaption>
</figure><p>一种可能的解决方案是使用粘性会话，允许客户端将流量发送到相同的速率限制器。这种方案并不值得采用，因为它既不具规模性，也不具灵活性。更好的做法是使用像 Redis 这样的集中式数据存储。该设计如<a href="/design-notes/cases/ch4/#fig-4-16">图 4-16</a> 所示。</p>
<figure id="fig-4-16" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-16">
  <img src="/design-notes/cases/ch4/fig-4-16.svg" style="aspect-ratio:auto 743 / 324" alt="两台限流器查询同一份 Redis 数据，客户端换一台限流器后仍能查到此前的用量。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-16</span> <span class="td-fig-caption">两台限流器查询同一份 Redis 数据，客户端换一台限流器后仍能查到此前的用量。</span></figcaption>
</figure><h3 id="performance">性能优化<a class="td-heading-self-link" href="#performance" aria-label="链接到此标题"></a>
</h3>
<p>性能优化是系统设计面试中常见的话题。我们将涵盖两个改进领域。</p>
<p>首先，多数据中心的配置对于速率限制器至关重要，因为距离数据中心较远的用户延迟较高。大多数云服务提供商在全球范围内建设了许多边缘服务器站点。例如，截至 2020 年 5 月 20 日，Cloudflare 拥有 194 台分布在地理上的边缘服务器<a href="/design-notes/cases/ch4/#ref-14">[14]</a>。流量会自动路由到最近的边缘服务器以降低延迟。</p>
<figure id="fig-4-17" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="4-17">
  <img src="/design-notes/cases/ch4/fig-4-17.svg" style="aspect-ratio:auto 716 / 442" alt="用户的请求就近送到边缘服务器。示意图据原书所引文献 \[10\] 重绘。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 4-17</span> <span class="td-fig-caption">用户的请求就近送到边缘服务器。示意图据原书所引文献 <a href="#ref-10">[10]</a> 重绘。</span></figcaption>
</figure><p>其次，将数据与最终一致性模型同步。如果你对最终的一致性模型不清楚，请参阅“设计键值存储”章节中的“一致性”部分。</p>
<h3 id="monitoring">监控<a class="td-heading-self-link" href="#monitoring" aria-label="链接到此标题"></a>
</h3>
<p>上线以后，要用监控回答两个不同的问题。首先，限流算法能否处理实际到来的流量分布？其次，业务规则设定的额度是否合理？算法执行得很准确，依然可能因为规则过严而拒绝正常用户。</p>
<p>例如，如果速率限制规则过于严格，许多有效请求会被丢弃。在这种情况下，我们想稍微放宽一些规则。另一个例子是，当流量突然增加，比如闪购时，我们的速率限制器会失效。在这种情况下，我们可能会替换算法以支持突发流量。令牌桶在这里很合适。</p>
<h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>五种限流办法各有侧重。令牌桶（Token Bucket）允许用积攒的额度吸收突发请求，漏桶（Leaky Bucket）控制流出的速度。固定窗口计数器实现简单，但要当心边界处的突发请求。滑动窗口日志保存逐次记录，滑动窗口计数器则用相邻窗口的计数估算流量，以更少的内存换取近似结果。</p>
<p>随后，我们讨论了系统架构、分布式环境中的速率限制器、性能优化和监控。和任何系统设计面试问题类似，如果时间允许，还有其他谈话要点可以补充：</p>
<h4 id="hard-soft">突发流量能不能临时突破上限？<a class="td-heading-self-link" href="#hard-soft" aria-label="链接到此标题"></a>
</h4>
<ul>
<li><strong>限额能否临时突破？</strong> 硬限流要求请求数始终不超过阈值。软限流则允许短时间的超额，以容纳突发请求。</li>
</ul>
<h4 id="layers">在哪一层限制请求？<a class="td-heading-self-link" href="#layers" aria-label="链接到此标题"></a>
</h4>
<ul>
<li>不同网络层的限流。在本章中，我们只讨论了应用层（HTTP：第 7 层）的速率限制。在其他层也可以应用速率限制。例如，你可以使用 Iptables <a href="/design-notes/cases/ch4/#ref-15">[15]</a>（IP：第 3 层）按 IP 地址进行速率限制。注：开放系统互联模型（OSI 模型）包含 7 层<a href="/design-notes/cases/ch4/#ref-16">[16]</a>：第 1 层：物理层，第 2 层：数据链路层，第 3 层：网络层，第 4 层：传输层，第 5 层：会话层，第 6 层：表示层，第 7 层：应用层。</li>
</ul>
<h4 id="client">客户端怎样减少重复的 API 请求？<a class="td-heading-self-link" href="#client" aria-label="链接到此标题"></a>
</h4>
<ul>
<li><strong>客户端怎样减少被限流的机会？</strong> 先用本地缓存减少重复调用，再根据服务给出的配额控制发送速度。遇到异常时，客户端要能捕获错误、恢复运行。需要重试时，应留出足够的退避时间，避免刚被拒绝就立即重发。</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Google Cloud 的限流策略与实现方法<a href="https://cloud.google.com/solutions/rate-limiting-strategies-techniques" target="_blank" rel="noopener noreferrer">https://cloud.google.com/solutions/rate-limiting-strategies-techniques</a></div></li>
<li id="ref-2"><span>[2]</span><div>Twitter API 请求频率限制<a href="https://developer.twitter.com/en/docs/basics/rate-limits" target="_blank" rel="noopener noreferrer">https://developer.twitter.com/en/docs/basics/rate-limits</a></div></li>
<li id="ref-3"><span>[3]</span><div>Google 文档 API 的用量限制<a href="https://developers.google.com/docs/api/limits" target="_blank" rel="noopener noreferrer">https://developers.google.com/docs/api/limits</a></div></li>
<li id="ref-4"><span>[4]</span><div>IBM 对微服务架构的介绍<a href="https://www.ibm.com/cloud/learn/microservices" target="_blank" rel="noopener noreferrer">https://www.ibm.com/cloud/learn/microservices</a></div></li>
<li id="ref-5"><span>[5]</span><div>在 API 网关中限制请求速率<a href="https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html" target="_blank" rel="noopener noreferrer">https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html</a></div></li>
<li id="ref-6"><span>[6]</span><div>Stripe 的限流器实践<a href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener noreferrer">https://stripe.com/blog/rate-limiters</a></div></li>
<li id="ref-7"><span>[7]</span><div>Shopify 后台 REST API 的调用限制<a href="https://help.shopify.com/en/api/reference/rest-admin-api-rate-limits" target="_blank" rel="noopener noreferrer">https://help.shopify.com/en/api/reference/rest-admin-api-rate-limits</a></div></li>
<li id="ref-8"><span>[8]</span><div>用 Redis 有序集合实现限流<a href="https://engineering.classdojo.com/blog/2015/02/06/rolling-rate-limiter/" target="_blank" rel="noopener noreferrer">https://engineering.classdojo.com/blog/2015/02/06/rolling-rate-limiter/</a></div></li>
<li id="ref-9"><span>[9]</span><div>限流器设计与数据建模<a href="https://medium.com/@saisandeepmopuri/system-design-rate-limiter-and-data-modelling-9304b0d18250" target="_blank" rel="noopener noreferrer">https://medium.com/@saisandeepmopuri/system-design-rate-limiter-and-data-modelling-9304b0d18250</a></div></li>
<li id="ref-10"><span>[10]</span><div>Cloudflare 如何为数百万个域名限流<a href="https://blog.cloudflare.com/counting-things-a-lot-of-different-things/" target="_blank" rel="noopener noreferrer">https://blog.cloudflare.com/counting-things-a-lot-of-different-things/</a></div></li>
<li id="ref-11"><span>[11]</span><div>Redis 官方网站<a href="https://redis.io/" target="_blank" rel="noopener noreferrer">https://redis.io/</a></div></li>
<li id="ref-12"><span>[12]</span><div>Lyft 的分布式限流服务<a href="https://github.com/lyft/ratelimit" target="_blank" rel="noopener noreferrer">https://github.com/lyft/ratelimit</a></div></li>
<li id="ref-13"><span>[13]</span><div>用限流器扩展 API<a href="https://gist.github.com/ptarjan/e38f45f2dfe601419ca3af937fff574d#request-rate-limiter" target="_blank" rel="noopener noreferrer">https://gist.github.com/ptarjan/e38f45f2dfe601419ca3af937fff574d#request-rate-limiter</a></div></li>
<li id="ref-14"><span>[14]</span><div>边缘计算的工作方式<a href="https://www.cloudflare.com/learning/serverless/glossary/what-is-edge-computing/" target="_blank" rel="noopener noreferrer">https://www.cloudflare.com/learning/serverless/glossary/what-is-edge-computing/</a></div></li>
<li id="ref-15"><span>[15]</span><div>用 iptables 限制请求频率<a href="https://blog.programster.org/rate-limit-requests-with-iptables" target="_blank" rel="noopener noreferrer">https://blog.programster.org/rate-limit-requests-with-iptables</a></div></li>
<li id="ref-16"><span>[16]</span><div>OSI 七层网络模型<a href="https://en.wikipedia.org/wiki/OSI_model#Layer_architecture" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/OSI_model#Layer_architecture</a></div></li>
</ol>

</div>

## 一、术语、人物与事件 {#review}

共 90 组词条。按主题展开查阅，标有【补充】的内容解释原文没有展开的基础概念。

<details class="recall">
  <summary>限流对象与业务目标 · 16 组</summary>
  <div><ul>
<li><strong>限流</strong> （Rate limiting） 限制某个对象在一段时间内能发出多少次请求。</li>
<li><strong>限流器</strong> （Rate limiter） 执行限流规则的组件。每次请求到达时，它判断这次还能不能通过。</li>
<li><strong>客户端</strong> （Client） 向服务发起请求的一方，例如浏览器或手机应用。</li>
<li><strong>服务端</strong> （Server side） 接收和处理请求的一方，可以在这里统一检查来自不同客户端的请求。</li>
<li><strong>HTTP</strong>　客户端和服务器传递请求与响应所用的协议。</li>
<li><strong>API</strong>　程序向其他程序提供的调用接口，发帖、登录都可以通过接口完成。</li>
<li><strong>API 端点</strong> （Endpoint） 某一项具体操作的调用入口，不同入口可以有不同的调用上限。</li>
<li><strong>流量与速率</strong>　这里的流量指到来的请求，速率描述单位时间内来了多少次。</li>
<li><strong>阈值与配额</strong>　阈值是触发限制的界线。配额是给定时间内允许使用的总量。</li>
<li><strong>IP 地址</strong>　网络中的地址标识。按 IP 限流时，来自同一地址的请求共用额度。</li>
<li><strong>用户 ID 与设备</strong>　前者标识用户，后者指发起请求的终端。按人、按设备统计会得到不同的范围。</li>
<li><strong>拒绝服务</strong> （DoS） 大量流量耗掉服务所需的资源，正常用户难以继续使用服务。</li>
<li><strong>资源耗尽</strong>　服务器的处理能力被占满，其他请求得不到足够的资源。</li>
<li><strong>机器人</strong> （Bot） 自动向系统发出请求的程序。它产生的过量流量可能压垮服务。</li>
<li><strong>Twitter 与 Google 文档</strong>　原书用发推和文档读取举例，说明不同服务可以选择不同的统计周期。</li>
<li><strong>按次付费</strong>　每调用一次外部服务就产生一次费用，例如征信查询。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>部署位置与系统需求 · 14 组</summary>
  <div><ul>
<li><strong>技术栈</strong>　团队当前使用的编程语言、缓存服务等技术组合。</li>
<li><strong>延迟</strong> （Latency） 发出请求到得到响应需要等待的时间。限流检查也会占用时间。</li>
<li><strong>内存</strong>　进程运行时保存数据的空间。记录每次请求通常比只记次数占用更多空间。</li>
<li><strong>进程与线程</strong>　【补充】一个运行中的程序可以有多个进程，进程里又可以有多个执行任务的线程。</li>
<li><strong>分布式限流</strong>　多台机器或多个进程共同执行一套限制，同一对象的额度需要协调。</li>
<li><strong>容错性</strong>　某个组件出了故障，系统其他部分仍能继续工作的能力。</li>
<li><strong>中间件</strong> （Middleware） 请求到达业务服务前先经过的处理环节，可以在这里检查额度。</li>
<li><strong>微服务</strong> （Microservices） 【补充】把应用拆成多个分工明确、能够独立运行的服务。</li>
<li><strong>API 网关</strong>　接收 API 请求的统一入口，可以集中处理限流、身份验证等工作。</li>
<li><strong>全托管服务</strong>　【补充】服务商负责运行和维护底层服务，使用方配置所需功能。</li>
<li><strong>SSL 终止</strong>　【补充】由网关等组件接收并解开客户端发来的加密流量。</li>
<li><strong>身份验证</strong>　检查请求者是否确实是其声称的身份。</li>
<li><strong>IP 白名单</strong>　列出可访问服务的 IP 地址，网关据此检查请求来源。</li>
<li><strong>静态内容</strong>　【补充】可直接交付给客户端的文件，例如图片和样式表。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>桶、队列与突发流量 · 12 组</summary>
  <div><ul>
<li><strong>令牌</strong> （Token） 本例中一次放行机会的凭证，每放行一次就消耗一个。</li>
<li><strong>令牌桶</strong> （Token bucket） 按一定速度补充令牌，桶中有令牌时请求就能通过。</li>
<li><strong>桶容量</strong>　令牌桶里指最多存多少个令牌，漏桶里指最多能排多少个请求。</li>
<li><strong>补充速率</strong> （Refill rate） 每单位时间补入桶中的令牌数，决定额度恢复得有多快。</li>
<li><strong>溢出</strong> （Overflow） 令牌桶满了以后，多出的令牌无法继续累积。</li>
<li><strong>突发流量</strong> （Burst） 短时间内集中到来的大量请求。令牌桶能用积攒的令牌应付一部分突发。</li>
<li><strong>全局桶</strong>　所有请求共用的桶，用于约束整个系统的总速率。</li>
<li><strong>亚马逊与 Stripe</strong>　原书举出的两个用令牌桶限制 API 调用的例子。Stripe 是公司名。</li>
<li><strong>漏桶</strong> （Leaky bucket） 请求先进入大小有限的队列，系统按固定速率取出请求处理。</li>
<li><strong>先进先出</strong> （FIFO） 先进入队列的请求，排在后到请求的前面。</li>
<li><strong>流出速率</strong> （Outflow rate） 队列每单位时间交给后端处理的请求数。</li>
<li><strong>Shopify</strong>　文中采用漏桶算法限流的电商公司。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>时间窗口与精度 · 16 组</summary>
  <div><ul>
<li><strong>时间窗口</strong>　统计请求时所覆盖的一段时间，例如 1 秒或 1 分钟。</li>
<li><strong>计数器</strong> （Counter） 只记录数量的变量。每记录一次新请求就加 1。</li>
<li><strong>固定窗口计数器</strong>　把时间划成互不重叠的等长区间，在每个区间里独立计数。</li>
<li><strong>窗口边界</strong>　相邻窗口交接的时刻。边界两侧可以分别使用各自窗口的额度。</li>
<li><strong>滚动窗口</strong>　以当前时刻为参照往回看一段时间，观察范围随时间向前移动。</li>
<li><strong>时间戳</strong> （Timestamp） 标明请求发生时刻的数值。例子把 Linux 时间戳改写成了时分秒。</li>
<li><strong>滑动窗口日志</strong>　逐条记录请求时间，移除窗口外的记录后按条数判断。</li>
<li><strong>过期记录</strong>　按本章的规则，时间戳早于当前窗口起点的记录。</li>
<li><strong>左闭右开区间</strong>　【补充】<code>[a, b)</code> 包含起点 a，不含终点 b。本例先看历史，再加入当前请求。</li>
<li><strong>Redis 有序集合</strong> （Sorted set） 【补充】一种按分值排序的集合。用时间作为分值，便于按时间范围查找和移除记录。</li>
<li><strong>滑动窗口计数器</strong>　用当前窗口的次数，加上上一窗口按重叠比例折算的次数，估算最近一段时间的请求量。</li>
<li><strong>重叠比例</strong>　上一固定窗口中有多大一段仍落在滚动窗口里。上一分钟还有 42 秒落在其中，比例就是 70%。</li>
<li><strong>均匀分布假设</strong>　估计时假定上一窗口里的请求大致均匀地散布在整段时间内。</li>
<li><strong>向上取整与向下取整</strong>　把 6.5 变为整数时，向上取 7，向下取 6。</li>
<li><strong>误放与误限</strong>　前者让本应被拒绝的请求通过，后者拒绝了本可以通过的请求。</li>
<li><strong>Cloudflare</strong>　原书引用了这家公司的限流误差实验和边缘服务器部署示例。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>规则、存储与错误反馈 · 15 组</summary>
  <div><ul>
<li><strong>内存缓存</strong>　把频繁访问的数据暂存在内存中，减少等待磁盘读写的时间。</li>
<li><strong>Redis</strong>　常用的内存数据存储。本例用它在多台限流器之间共享计数和时间信息。</li>
<li><strong><code>INCR</code> 与 <code>EXPIRE</code></strong>　前者给数值加 1，后者设置键的有效期。到期后键会被删除。</li>
<li><strong>Lyft</strong>　本章两组配置示例所参考的开源限流组件的发布者。</li>
<li><strong><code>domain</code></strong>　规则所属的业务范围，例如消息业务或认证业务。</li>
<li><strong><code>descriptors</code></strong>　描述规则匹配哪些请求的一组条件，例如消息类型等于营销消息。</li>
<li><strong><code>key</code> 与 <code>value</code></strong>　配置中要检查的属性及其目标值，例如 <code>auth_type</code> 与 <code>login</code>。</li>
<li><strong><code>rate_limit</code></strong>　配置里规定额度的部分。<code>unit</code> 说明时间单位，<code>requests_per_unit</code> 说明每单位允许多少次请求。</li>
<li><strong>HTTP 429</strong>　Too Many Requests，表示客户端发出的请求太多。</li>
<li><strong>响应头</strong> （Response header） 服务器随响应返回的附加信息，客户端可从中了解限额和重试时间。</li>
<li><strong><code>X-Ratelimit-Limit</code></strong>　本章示例中每个窗口的总额度。</li>
<li><strong><code>X-Ratelimit-Remaining</code></strong>　当前窗口里尚未用掉的额度。</li>
<li><strong><code>X-Ratelimit-Retry-After</code></strong>　示例中建议客户端等待多少秒再发起请求。</li>
<li><strong>工作进程</strong> （Worker） 在后台执行任务的进程。图中负责定期读取规则、更新缓存。</li>
<li><strong>消息队列</strong>　先保存暂时无法处理的请求，让系统稍后取出处理。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分布式运行与监控 · 17 组</summary>
  <div><ul>
<li><strong>并发</strong>　多个请求的处理过程在时间上相互交错，可能同时接触同一份状态。</li>
<li><strong>竞态条件</strong> （Race condition） 多个操作的执行次序改变了结果。图中的两个线程覆盖了彼此的计数更新。</li>
<li><strong>锁</strong>　【补充】让同一时刻只有一个执行者进入某段操作，其他执行者可能需要等待。</li>
<li><strong>原子操作</strong>　【补充】其他并发操作无法插入这一步操作的中间。</li>
<li><strong>Lua 脚本</strong>　【补充】把一组操作交给 Redis 在服务端作为一个整体执行的办法。</li>
<li><strong>状态同步</strong>　让不同的限流器都能依据已有的用量判断新请求。</li>
<li><strong>无状态 Web 层</strong>　同一用户的后续请求可以由另一台服务器接手。</li>
<li><strong>粘性会话</strong> （Sticky sessions） 让同一个客户端持续访问同一台服务器。</li>
<li><strong>集中式存储</strong>　多台限流器共同读写同一处数据，避免各自只知道局部用量。</li>
<li><strong>数据中心与边缘服务器</strong>　数据中心集中部署服务，边缘服务器分布在更靠近用户的地点。</li>
<li><strong>最终一致性</strong>　【补充】不同位置的数据可以暂时有差异，停止更新后，随着同步完成会逐渐一致。</li>
<li><strong>监控</strong>　持续收集运行数据，判断算法和规则是否达到了预期效果。</li>
<li><strong>秒杀</strong> （Flash sale） 短时间内大量用户集中参与的促销活动，可能造成突发流量。</li>
<li><strong>硬限流与软限流</strong>　前者严格执行阈值，后者允许短时间超出阈值。</li>
<li><strong>OSI 模型</strong>　把网络通信分为七层的参考模型。这里用它区分应用层和网络层的限流。</li>
<li><strong>iptables</strong>　文中用于按 IP 地址在网络层限制流量的工具。</li>
<li><strong>退避</strong> （Backoff） 失败后先等一段时间再重试，减少短时间内反复发送请求。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

限流器要判断谁在多长时间内用了多少额度，并在不明显拖慢响应的前提下拦住超额请求。令牌桶能应付短时突发，漏桶能稳定输出，三种窗口算法在边界、精度和内存开销上各有取舍。多台机器共同限流时，还要让它们看到相同的用量，并避免并发更新漏记请求。最后用响应头指导客户端重试，用监控数据判断应当调整规则还是更换算法。

## 三、按原文顺序梳理的 184 个知识点 {#study-points}

「核心」标出关键判断，「支撑」解释推导和步骤，「背景」保留原文的例子与出处。每组都可以跳回对应的译文或配图。

### 一条规则到底限制谁 {#study-purpose}

[回看译文 · 限流的例子和用途](#purpose)
{.study-source}

1. *核心* **限流对象**　客户端和服务都可能发出需要控制的流量。
2. *核心* **HTTP 请求配额**　一次限制要同时说清允许多少次请求、统计多长时间。
3. *核心* **超额处理**　超过阈值的额外 API 调用会被拦截。
4. *背景* **按用户**　发帖规则限定每位用户每秒最多 2 篇。
5. *背景* **按地址**　同一 IP 每天最多创建 10 个账号。
6. *背景* **按设备**　同一设备每周最多领取 5 次奖励。
7. *核心* **保护资源**　拦截过量调用有助于防止拒绝服务导致的资源耗尽。
8. *背景* **行业做法**　原书指出，大型科技公司开放的 API 几乎都有限流措施。
9. *背景* **Twitter 案例**　书中给出的发推上限是每 3 小时 300 条。
10. *背景* **Google 文档案例**　书中的读取上限是每位用户每 60 秒 300 次。
11. *支撑* **流量成因**　有意制造和无意产生的过量调用都可能影响服务。
12. *核心* **服务器成本**　减少超额请求可以减少支撑服务所需的服务器数量。
13. *支撑* **资源优先级**　节省下来的资源可以更多地分给高优先级 API。
14. *核心* **外部调用费用**　按次计费的第三方接口需要控制调用次数。
15. *背景* **费用实例**　查征信、处理付款和调取健康档案都可能按调用量收费。
16. *核心* **防止过载**　过滤机器人和用户异常行为造成的多余请求，可以减轻服务器负担。

### 面试开始先确认哪些条件 {#study-scope}

[回看译文 · 六轮问答](#scope)　·　[需求](#requirements)
{.study-source}

17. *核心* **执行位置**　本题先把范围限定在服务端 API。
18. *核心* **规则灵活性**　限流器要能支持不同规则，不把统计维度固定为某一种属性。
19. *支撑* **系统规模**　题目要求能处理大量请求，没有指定具体吞吐量。
20. *核心* **部署环境**　设计需适用于分布式环境。
21. *支撑* **实现形态**　独立服务和应用内实现都可考虑，由候选人作决定。
22. *核心* **反馈要求**　用户的请求被限制时，需要通知用户。
23. *核心* **准确性**　限流器要准确识别并限制超额请求。
24. *核心* **响应时间**　增加限流检查后仍要保持低延迟。
25. *支撑* **内存预算**　设计应尽量减少需要常驻内存的数据。
26. *核心* **多方共享**　多台服务器或多个进程需要共同使用限流器。
27. *支撑* **明确异常**　向受限用户清楚说明请求被限制的情况。
28. *核心* **故障影响范围**　缓存节点离线等局部故障不应拖垮整个系统。

### 限流放在请求路径的哪一步 {#study-placement}

[回看译文 · 部署位置与网关](#placement)　·　[图 4-1](#fig-4-1)　·　[图 4-2](#fig-4-2)　·　[图 4-3](#fig-4-3)
{.study-source}

29. *背景* **起点**　先用客户端和服务端两个角色描述一次通信。
30. *核心* **不可靠的客户端**　服务方无法保证所有到达的请求都经过客户端的限流逻辑。
31. *支撑* **实现控制权**　服务方也不一定能控制客户端怎样编写。
32. *核心* **应用内限流**　图 4-1 把限流逻辑放进 API 服务器。
33. *核心* **独立中间件**　图 4-2 把限流放在 API 服务器之前。
34. *支撑* **额度例子**　客户端在同一秒发出 3 次请求，接口每秒只允许 2 次。
35. *支撑* **成功路径**　前两次请求经过中间件后到达 API 服务器。
36. *核心* **拒绝路径**　第三次请求由中间件直接拦下，返回 HTTP 429。
37. *背景* **微服务场景**　采用云上微服务后，API 网关常成为实施限流的位置。
38. *支撑* **网关职责**　网关还可以处理 SSL 终止、身份验证、IP 白名单和静态内容。
39. *核心* **选型依据**　部署位置取决于技术栈、人力、优先级和目标。
40. *支撑* **现有技术**　先评估编程语言和缓存服务能否高效支持自建限流。
41. *核心* **算法控制权**　自行实现能掌控算法细节，第三方网关可能限制算法选择。
42. *支撑* **复用已有入口**　已有网关负责认证和白名单时，可以直接在该处增加限流。
43. *支撑* **开发成本**　自建需要时间，人力不足时可优先考虑商用网关。
44. *核心* **算法选择**　根据业务特点选择一种限流算法，也可以组合使用。

### 令牌能积攒多少，能用多快 {#study-token-bucket}

[回看译文 · 令牌桶](#token-bucket)　·　[图 4-4](#fig-4-4)　·　[图 4-5](#fig-4-5)　·　[图 4-6](#fig-4-6)
{.study-source}

45. *背景* **实际采用者**　原书列举了亚马逊和 Stripe。
46. *核心* **容量上限**　桶中能容纳的令牌数量事先确定。
47. *核心* **定期补充**　系统按照预先设置的速率补充令牌。
48. *核心* **满桶溢出**　容量用尽后，新补的令牌不会留到以后使用。
49. *支撑* **补充示例**　图 4-4 的桶容量是 4，每秒补充 2 个令牌。
50. *核心* **消耗单位**　本例中每个获准通过的请求消耗一个令牌。
51. *支撑* **拒绝条件**　请求到达时拿不到令牌，就被丢弃。
52. *支撑* **时间线起点**　图 4-6 改用每分钟补充 4 个令牌，桶容量仍为 4。
53. *支撑* **第一批**　1:00:00 的一次请求消耗 1 个令牌，剩下 3 个。
54. *支撑* **第二批**　1:00:05 的三次请求全部通过，令牌用尽。
55. *支撑* **空桶**　1:00:20 再来一次请求，此时没有令牌可用。
56. *支撑* **恢复额度**　1:01:00 到达补充时刻，桶里又有 4 个令牌。
57. *核心* **两个参数**　桶容量控制可积攒的额度，补充速率控制额度恢复的速度。
58. *核心* **桶的数量**　规则中需要独立统计的对象和操作决定需要多少个桶。
59. *支撑* **按用户和接口**　发帖、加好友、点赞各有独立限额，因此每位用户需要 3 个桶。
60. *背景* **三类额度**　示例允许每秒发帖 1 次、每天加好友 150 次、每秒点赞 5 次。
61. *支撑* **按 IP**　每个 IP 地址使用自己的桶。
62. *支撑* **全局总量**　系统每秒上限为 10,000 次时，可以让所有请求共用一个全局桶。
63. *支撑* **实现与存储**　令牌桶易于实现，占用的内存少。
64. *核心* **允许突发**　积攒的令牌可以在短时间内接连使用。
65. *支撑* **调参难点**　容量和补充速率需要搭配调整。

### 为什么漏桶能稳定输出 {#study-leaky-bucket}

[回看译文 · 漏桶](#leaky-bucket)　·　[图 4-7](#fig-4-7)
{.study-source}

66. *核心* **排队对象**　漏桶的有限队列存放的是等待处理的请求。
67. *支撑* **顺序**　常用先进先出队列，先到的请求先处理。
68. *支撑* **入队**　队列还有空位时，接纳新请求。
69. *支撑* **队满**　队列没有空位时，丢弃新请求。
70. *核心* **出队**　系统按固定时间间隔取出并处理请求。
71. *核心* **桶容量**　漏桶的容量等于队列能保存的请求数。
72. *核心* **流出速率**　单位时间可处理的请求数量决定输出速度。
73. *背景* **业务实例**　原书以电商公司 Shopify 为例。
74. *支撑* **内存开销**　排队长度有上限，存储等待请求的空间也受到限制。
75. *核心* **适用场景**　下游需要稳定的请求处理速率时可以选用漏桶。
76. *核心* **突发时的代价**　旧请求排满队列又未及时处理，新请求就无法进入。
77. *支撑* **参数选择**　容量与流出速率同样需要调节。

### 为什么每分钟 5 次却放过了 10 次 {#study-fixed-window}

[回看译文 · 固定窗口及其边界](#fixed-window)　·　[图 4-8](#fig-4-8)　·　[图 4-9](#fig-4-9)
{.study-source}

78. *核心* **划分时间**　沿时间轴顺序划分长度相同的窗口。
79. *核心* **独立计数**　每个窗口使用独立的计数器，每来一次请求计数加 1。
80. *核心* **达到上限**　配额用尽后，新请求要等下一窗口开始才有机会通过。
81. *支撑* **按秒统计**　图 4-8 每秒最多放行 3 次，多出的请求被丢弃。
82. *支撑* **逐秒观察**　第二个窗口收到 6 次，3 次被拒绝，第四个窗口只收到 2 次，全部通过。
83. *支撑* **配额重置**　图 4-9 每到整分钟重新获得 5 次额度。
84. *支撑* **边界左侧**　第一分钟的 5 次请求都集中在后半分钟。
85. *支撑* **边界右侧**　第二分钟的 5 次请求都集中在前半分钟。
86. *核心* **跨界结果**　从 2:00:30 到 2:01:30 共放行 10 次，达到设定值的两倍。
87. *支撑* **实现优势**　分段计数容易理解，也节省内存。
88. *核心* **适用条件**　业务本来就希望按固定时刻重置配额时，可直接采用这种策略。
89. *核心* **适用限制**　固定边界两侧各自合规，仍可能让一个滚动周期内的总量过高。

### 一次被拒绝的请求为什么还在日志里 {#study-sliding-log}

[回看译文 · 滑动窗口日志](#sliding-log)　·　[图 4-10](#fig-4-10)
{.study-source}

90. *核心* **解决边界问题**　每次请求到达时重新向前看一个窗口，避免固定窗口交界处额度翻倍。
91. *核心* **记录内容**　保存每次请求发生的时间戳。
92. *支撑* **存储结构**　可以把时间戳保存在 Redis 有序集合中。
93. *核心* **清除历史**　移除早于当前窗口起点的时间戳。
94. *核心* **加入本次请求**　先把新时间戳写入日志，再比较记录数和限额。
95. *核心* **等于也放行**　日志长度小于或等于限额时，这次请求通过。
96. *支撑* **超过就拒绝**　记录数超过限额时拒绝这次请求。
97. *背景* **可读时间**　图里用时分秒代替实际日志常用的 Linux 时间戳。
98. *支撑* **1:00:01**　日志起初为空，写入第一条记录后放行。
99. *支撑* **1:00:30**　记录增至 2 条，恰好等于每分钟 2 次的限额，仍放行。
100. *核心* **1:00:50**　记录增至 3 条，第三次请求被拒绝，时间戳仍然保留。
101. *支撑* **1:01:40 的起点**　向前推一分钟，得到 1:00:40。
102. *支撑* **移除两条记录**　1:00:01 和 1:00:30 都早于窗口起点。
103. *核心* **第四次判断**　保留的 1:00:50 加上本次 1:01:40 共 2 条，本次请求获准通过。
104. *核心* **准确性的来源**　按时间逐条统计，可以严格约束滚动窗口内通过的请求数。
105. *核心* **内存代价**　记录请求时间的开销较大，被拒绝的请求也可能占用空间。

### 怎样用两个计数器估计最近一分钟 {#study-sliding-counter}

[回看译文 · 滑动窗口计数器](#sliding-counter)　·　[图 4-11](#fig-4-11)
{.study-source}

106. *核心* **混合思路**　保留固定窗口的计数方法，同时用重叠比例估算滚动窗口内的请求数。
107. *背景* **实现范围**　原文提到两种实现，本节展开一种，另一种见文献 9。
108. *支撑* **算例参数**　文字算例每分钟允许 7 次，上一分钟有 5 次，当前分钟已有 3 次。
109. *核心* **重叠范围**　当前分钟过去 30%，上一分钟仍有 70% 落在最近一分钟内。
110. *核心* **加权计算**　当前窗口已有次数全部计入，上一窗口的次数只按重叠比例计入。
111. *支撑* **历史贡献**　上一窗口折算为 5 × 0.7，即 3.5 次。
112. *支撑* **估计总数**　当前 3 次加上历史的 3.5 次，得到 6.5 次。
113. *核心* **取整规则**　具体业务决定向上还是向下取整，本例向下取整得到 6。
114. *支撑* **本次判断**　按正文上限 7 计算，还能接受这一次请求。
115. *核心* **平滑突发**　上一窗口按平均速率折算，可以缓和窗口交接处的流量尖峰。
116. *支撑* **内存优势**　只保留计数信息，比逐次记录时间戳节省空间。
117. *核心* **近似前提**　假设上一窗口的请求均匀分布，突发越集中，估计越可能偏离实际。
118. *核心* **使用边界**　严格要求按实际时间回看的场景要考虑估算误差。
119. *背景* **实验数据**　文中引用的 Cloudflare 实验在 4 亿次请求中观察到 0.003% 的误放或误限。

### 计数器放在哪里 {#study-architecture}

[回看译文 · 总体架构](#architecture)　·　[图 4-12](#fig-4-12)
{.study-source}

120. *核心* **统计范围**　按用户、IP 等属性定位本次请求应该查哪个计数器。
121. *支撑* **存储延迟**　限流判断频繁访问计数，磁盘读写会增加等待时间。
122. *核心* **内存缓存**　访问快并能按时间过期，适合存储限流计数。
123. *支撑* **Redis 自增**　`INCR` 将计数值加 1。
124. *支撑* **Redis 过期**　`EXPIRE` 设置有效期，到期后计数键会被删除。
125. *支撑* **请求入口**　客户端请求先经过限流中间件。
126. *核心* **判断额度**　中间件读取对应桶的计数，判断是否还有名额。
127. *支撑* **额度耗尽**　计数已经达到上限时拒绝新请求。
128. *支撑* **额度可用**　把请求发给 API 服务器，同时递增计数并保存到 Redis。

### 从业务要求到可执行规则 {#study-rules}

[回看译文 · 规则文件](#rules)　·　[第三步　深入设计](#deep-dive)
{.study-source}

129. *核心* **总体设计留下的问题**　还需要确定规则从哪里来，以及受限请求怎样处理。
130. *背景* **示例来源**　两组配置参考 Lyft 的开源限流组件。
131. *支撑* **业务域**　消息和认证分别放在 `messaging` 与 `auth` 域。
132. *支撑* **规则选择**　描述项里的键和值共同决定这条规则匹配哪种请求。
133. *支撑* **营销消息**　`message_type` 取值为 `marketing` 时，每天上限为 5 条。
134. *支撑* **登录操作**　`auth_type` 取值为 `login` 时，每分钟上限为 5 次。
135. *核心* **单位和次数**　数值同为 5，只要统计周期不同，限制就不同。
136. *支撑* **持久保存**　限流规则通常写入配置文件并保存在磁盘上。

### 后端如何拒绝，客户端如何判断 {#study-exceeded}

[回看译文 · 超过限额后的处理](#exceeded)　·　[限流响应头](#headers)
{.study-source}

137. *核心* **状态码**　API 以 HTTP 429 告知客户端请求过多。
138. *核心* **请求去向**　受限请求可以直接丢弃，也可以按业务需要排队。
139. *支撑* **订单场景**　因系统过载而受限的订单可以保存到稍后处理。
140. *支撑* **剩余量**　`X-Ratelimit-Remaining` 表示当前窗口还剩多少次机会。
141. *支撑* **总额度**　`X-Ratelimit-Limit` 表示每个窗口的调用总上限。
142. *支撑* **等待时间**　`X-Ratelimit-Retry-After` 的数值表示再次尝试前要等待的秒数。
143. *核心* **超限反馈**　示例把 429 与等待时间一起返回，让客户端知道何时再试。

### 一条请求怎样走完整个系统 {#study-detailed-design}

[回看译文 · 详细设计](#detailed-design)　·　[图 4-13](#fig-4-13)
{.study-source}

144. *支撑* **更新规则**　后台工作进程定期从磁盘拉取规则。
145. *支撑* **规则缓存**　工作进程把读出的配置放入缓存，供限流中间件查询。
146. *核心* **两类数据**　判断请求需要结合限流规则和实际使用记录。
147. *支撑* **请求状态**　Redis 提供计数值和上一次请求的时间戳。
148. *核心* **放行结果**　未触发限流的请求继续到达 API 服务器。
149. *核心* **限流结果**　对客户端返回 429，同时在服务端执行丢弃或排队策略。

### 并发下为什么会少算一次 {#study-race}

[回看译文 · 竞态条件](#race)　·　[图 4-14](#fig-4-14)
{.study-source}

150. *核心* **扩展后的两个难题**　并发线程会竞争更新，多台限流器还要共享状态。
151. *支撑* **读**　先从 Redis 读取当前计数值。
152. *支撑* **查**　检查当前值加 1 后是否超过阈值。
153. *支撑* **写**　没有超过阈值就把增加后的数值存回去。
154. *核心* **重叠读取**　两个请求都在首次写回之前读到了 3。
155. *核心* **覆盖更新**　两个线程各自算出 4，再分别把 4 写回。
156. *核心* **正确计数**　初值为 3，成功处理两个请求后应为 5，实际结果少了 1。
157. *支撑* **锁的代价**　加锁可以协调访问，却会拖慢请求处理。
158. *支撑* **Lua 脚本**　文献 13 展示了用脚本组织限流操作的思路。
159. *支撑* **有序集合**　文献 8 介绍了基于 Redis 有序集合的限流实现。

### 换一台限流器后还能知道历史用量吗 {#study-synchronization}

[回看译文 · 多机状态同步](#synchronization)　·　[图 4-15](#fig-4-15)　·　[图 4-16](#fig-4-16)
{.study-source}

160. *核心* **多实例动机**　一台限流服务器可能无法承担数百万用户的流量。
161. *支撑* **初始路由**　第一个客户端访问限流器 1，第二个客户端访问限流器 2。
162. *支撑* **路由变化**　无状态 Web 层允许同一客户端的后续请求换一台机器处理。
163. *核心* **历史缺失**　没有同步时，限流器 1 看不到客户端 2 此前使用的额度。
164. *支撑* **粘性会话**　固定客户端与限流器的对应关系可以避免这次跨机器切换。
165. *支撑* **粘性的局限**　固定绑定使扩展和灵活调度更困难。
166. *核心* **共享存储**　让多台限流器访问集中式 Redis，可从同一处取得状态。

### 如何缩短等待并验证效果 {#study-performance}

[回看译文 · 性能优化](#performance)　·　[图 4-17](#fig-4-17)　·　[监控](#monitoring)
{.study-source}

167. *核心* **距离成本**　远离数据中心的用户往往承受更高的访问延迟。
168. *支撑* **多地部署**　在多个数据中心和边缘位置部署服务，缩短请求路径。
169. *背景* **历史规模**　原书记录了 Cloudflare 截至 2020 年 5 月 20 日的 194 台边缘服务器。
170. *核心* **就近路由**　流量自动分配到离用户最近的边缘服务器。
171. *核心* **同步模型**　原书提出采用最终一致性模型同步数据。
172. *支撑* **延伸阅读**　作者把一致性模型的讨论留给《设计键值存储》一章。
173. *核心* **上线验证**　收集实际运行数据，分别检验规则和算法。
174. *核心* **规则过严**　大量正常请求被错误阻拦时，考虑放宽规则。
175. *核心* **算法不匹配**　秒杀等场景需要容纳短时突发时，可考虑改用令牌桶。

### 面试收尾可以补充什么 {#study-wrap-up}

[回看译文 · 硬限流、分层与客户端](#wrap-up)　·　[硬限流与软限流](#hard-soft)　·　[在不同层次上限流](#layers)　·　[客户端怎样减少触发限流的机会？](#client)
{.study-source}

176. *核心* **硬限流**　请求数必须遵守设定阈值。
177. *核心* **软限流**　允许请求数在短时间内超过阈值。
178. *支撑* **应用层**　本章主要讨论的 HTTP 限流位于 OSI 第 7 层。
179. *支撑* **网络层**　可以使用 iptables 在第 3 层依据 IP 地址限流。
180. *背景* **层次顺序**　从下到上依次为物理、数据链路、网络、传输、会话、表示、应用七层。
181. *支撑* **减少调用**　客户端可以缓存可复用的结果，减少 API 请求。
182. *支撑* **主动控制**　客户端先了解上限，避免短时间集中发出太多请求。
183. *支撑* **处理异常**　捕获接口错误，给客户端提供恢复路径。
184. *核心* **重试退避**　为再次调用预留足够的等待时间。

## 四、逻辑关系 {#relations}

### 需求如何影响部署

- 第三方 API 按次计费 `--因果-->` 过滤不必要的调用可以降低成本
- 按用户限制发帖 `--并列-->` 按 IP 限制注册 `--并列-->` 按设备限制领奖
- 客户端行为不可控 `--因果-->` 在服务端做统一检查
- 应用内自行实现，算法可控 `--对比-->` 复用已有网关，减少开发工作

### 算法如何决定放行结果

- 闲时积累令牌 `--因果-->` 短时间内可以连续放行多个请求
- 漏桶固定速率出队 `--递进-->` 突发请求排队 `--递进-->` 排满后拒绝新请求
- 固定窗口独立重置 `--因果-->` 相邻两段配额可以集中在同一分钟内使用
- 日志逐条保存时刻 `--对比-->` 计数器按时间比例估算
- 上一分钟与滚动窗口重叠 70% `--递进-->` 折算出 3.5 次 `--递进-->` 加上本分钟的 3 次

### 一次判断需要哪些信息

- 磁盘上的规则 `--递进-->` 工作进程读取 `--递进-->` 规则缓存供中间件查询
- 规则给出额度 `--并列-->` Redis 提供实际用量
- 计数未达上限 `--因果-->` 放行并更新计数
- 达到上限 `--因果-->` 返回 429 `--递进-->` 按业务需要丢弃或排队
- 都读取 3 后各自写回 4 `--因果-->` 两次更新只留下了一次增量
- 不同实例看不到对方的记录 `--因果-->` 改用共享存储同步用量

### 监控如何指导改进

- 正常请求大量被拒 `--因果-->` 检查并放宽过严的规则
- 秒杀时需要短时放量 `--因果-->` 评估能积攒额度的令牌桶
- 客户端缓存减少调用 `--并列-->` 退避减少短时间内的连续重试

## 五、易混淆点 {#mixups}

### 选哪种算法

1. **令牌桶和漏桶里存的是同一种东西吗？** 令牌桶存放行凭证，漏桶的队列存等待处理的请求。两种桶满时溢出的东西也不同。
2. **令牌每秒补 2 个，某一秒就只能通过 2 次吗？** 还要看桶里积攒了多少令牌。一个已装满 4 个令牌的桶可以立即接受 4 次请求。
3. **图 4-4 和图 4-6 的补充速度为什么不同？** 前一幅演示容量和溢出，每秒补 2 个。后一幅演示时间线，每分钟补 4 个。
4. **把漏桶容量调大，出队就更快吗？** 容量决定能排多少请求，流出速率才决定每秒取出多少。
5. **限流时给每人一个桶就够了吗？** 如果同一用户的发帖、加好友和点赞额度相互独立，在本章例子里就需要三个桶。
6. **固定窗口的计数器明明没超过 5，为什么图里放行了 10 次？** 两个固定分钟各自只放行了 5 次。观察者把窗口平移了半分钟，恰好覆盖两批请求。
7. **滑动日志已经拒绝了第三次请求，为什么还记着它？** 本例先记录再判断，拒绝请求后仍保留时间戳。因此这条记录还会参与下一次统计。
8. **1:01:40 为什么还能放行？** 窗口起点到了 1:00:40，之前两条已过期，只剩 1:00:50。加入本次后恰好 2 条。
9. **当前分钟过了 30%，为什么给上一分钟乘 70%？** 回看 60 秒，其中 18 秒属于当前分钟，其余 42 秒属于上一分钟，42 ÷ 60 就是 70%。
10. **6.5 次是什么意思？** 这是根据时间比例算出的估计值。文字算例向下取整为 6，再决定是否放行下一次。
11. **0.003% 是滑动窗口计数器的固定误差吗？** 这是文中一次 4 亿次请求实验的观测结果。计算依赖上一窗口内的流量分布。

### 设计与运行

12. **网关限流和应用内限流怎么选？** 网关已经承担认证且支持所需算法时可以复用。业务要求精细控制算法时，要先评估网关能否满足。
13. **规则缓存和计数器存的是同一类数据吗？** 一类记录允许多少次，另一类记录已经用了多少次。前者由工作进程刷新，后者随请求变化。
14. **429、剩余额度、等待时间分别回答什么？** 429 说明本次请求被限流，剩余额度表示还可调用几次，等待时间提示何时重试。
15. **返回 429 就一定丢掉了请求吗？** 图 4-13 还给出了排队处理的分支。客户端收到的反馈和服务端后续如何处理要分开看。
16. **Redis 的 `INCR` 会把两次加一算成一次吗？** 图中的问题发生在两个线程先读旧值、各自计算再覆盖写回的过程中。单条原子自增和这种拆开的操作不同。
17. **用了共享 Redis，竞态也就解决了吗？** 共享状态能让多台机器看到同一份记录。检查和更新能否被其他请求插入，仍要单独考虑。
18. **无状态 Web 层不保存任何数据吗？** 额度仍然要保存，只是接手请求的机器可以到共享存储查询，无须依赖上一台机器的本地记录。
19. **按 IP 限流就一定在网络层吗？** IP 也可以作为应用层规则的统计属性。判断在哪一层限流，还要看具体由哪个组件执行。
20. **看见大量 429 就应该调高上限吗？** 先确认被拦的是正常请求还是预期要限制的请求，再区分规则过严和算法不适合突发流量两种情况。

## 六、一句话总结 {#takeaway}

先定谁能发多少请求，再选算法、共享计数，并告知客户端何时重试。

[返回译文开头](#purpose)　·　[回到术语速查](#review)
