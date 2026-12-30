# 第 10 章 · 设计通知系统
# 第 10 章 · 设计通知系统
[ByteByteGo · Design A Notification System](https://bytebytego.com/courses/system-design-interview/design-a-notification-system)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>通知系统近年来已成为许多应用中非常流行的功能。通知会提醒用户，提供重要信息，如突发新闻、产品更新、活动、产品等。它已成为我们日常生活中不可或缺的一部分。在本章中，你被要求设计一个通知系统。</p>
<p>通知不仅仅是移动推送通知。通知形式有三种类型：移动推送通知、短信和电子邮件。<a href="/design-notes/cases/ch10/#fig-10-1">图 10-1</a> 展示了每种通知的示例。</p>
<figure id="fig-10-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-1">
  <img src="/design-notes/cases/ch10/fig-10-1.svg" alt="锁屏推送、短信对话与邮件收件箱中的通知" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-1</span> <span class="td-fig-caption">锁屏推送、短信对话与邮件收件箱中的通知</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>构建一个每天发送数百万条通知的可扩展系统绝非易事。这需要对通知生态系统有深入的理解。面试问题刻意设计成开放式且含糊其辞，你有责任提出问题以澄清要求。</p>
<blockquote>
<p>候选人 ：系统支持哪些类型的通知？<br>
面试官：推送通知、短信和电子邮件。</p>
</blockquote>
<blockquote>
<p>候选人： 这是一个实时系统吗？<br>
面试官： 假设这是一个软实时系统。我们希望用户能尽快收到通知。然而，如果系统负载较大，轻微延迟是可以接受的。</p>
</blockquote>
<blockquote>
<p>候选人： 支持哪些设备？<br>
面试官：iOS 设备、安卓设备以及笔记本电脑/台式机。</p>
</blockquote>
<blockquote>
<p>候选人： 什么会触发通知？<br>
面试官： 通知可以由客户端应用程序触发。它们也可以在服务器端进行调度。</p>
</blockquote>
<blockquote>
<p>候选人： 用户能否选择退出？<br>
面试官： 是的，选择退出的用户将不再收到通知。</p>
</blockquote>
<blockquote>
<p>候选人： 每天会发送多少条通知？<br>
面试官：1000 万次移动推送通知、100 万条短信和 500 万封电子邮件。</p>
</blockquote>
<p>第二步　提出总体设计并达成共识。</p>
<p>本节展示了支持多种通知类型的高层设计：iOS 推送通知、Android 推送通知、短信和电子邮件。其结构如下：</p>
<ul>
<li>
<p>不同类型的通知</p>
</li>
<li>
<p>联系信息收集流程</p>
</li>
<li>
<p>通知发送/接收流程</p>
</li>
</ul>
<p>不同类型的通知</p>
<p>我们首先从高层次来看每种通知类型是如何工作的。</p>
<p>推送通知</p>
<figure id="fig-10-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-2">
  <img src="/design-notes/cases/ch10/fig-10-2.svg" alt="提供方向 APNs 提交通知，APNs 把它送到 iOS 设备" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-2</span> <span class="td-fig-caption">提供方向 APNs 提交通知，APNs 把它送到 iOS 设备</span></figcaption>
</figure><p>发送 iOS 推送通知主要需要三个组件：</p>
<ul>
<li>
<p>提供者。服务提供商构建并发送通知请求给 Apple 推送通知服务（APNS）。要构建推送通知，提供者提供以下数据：</p>
</li>
<li>
<p>设备令牌：这是一个用于发送推送通知的唯一标识符。</p>
</li>
<li>
<p>负载：这是一个包含通知负载的 JSON 字典。这里有一个例子：</p>
</li>
</ul>
<div class="td-code td-code--untitled" id="td-code-6d5bc572-fence-0" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="10">
  <div class="td-code__viewport" id="td-code-6d5bc572-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;aps&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;alert&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;title&#34;</span><span class="p">:</span> <span class="s2">&#34;Game Request&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;body&#34;</span><span class="p">:</span> <span class="s2">&#34;Bob wants to play chess&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;action-loc-key&#34;</span><span class="p">:</span> <span class="s2">&#34;PLAY&#34;</span>
</span></span><span class="line"><span class="cl">    <span class="p">},</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;badge&#34;</span><span class="p">:</span> <span class="mi">5</span>
</span></span><span class="line"><span class="cl">  <span class="p">}</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<ul>
<li>
<p>APNs：这是苹果提供的一项远程服务，用于向 iOS 设备传播推送通知。</p>
</li>
<li>
<p>iOS 设备：它是终端客户端，负责接收推送通知。</p>
</li>
</ul>
<p>Android 推送通知</p>
<p>Android 也采用类似的通知流程。Firebase 云消息（FCM）通常用于向安卓设备发送推送通知，而非使用 APN。</p>
<figure id="fig-10-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-3">
  <img src="/design-notes/cases/ch10/fig-10-3.svg" alt="由 FCM 向 Android 设备投递消息" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-3</span> <span class="td-fig-caption">由 FCM 向 Android 设备投递消息</span></figcaption>
</figure><p>SMS message 短信消息</p>
<p>对于短信，第三方短信服务如 Twilio <a href="/design-notes/cases/ch10/#ref-1">[1]</a>、Nexmo <a href="/design-notes/cases/ch10/#ref-2">[2]</a> 以及许多其他服务被广泛使用。其中大多数是商家服务。</p>
<figure id="fig-10-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-4">
  <img src="/design-notes/cases/ch10/fig-10-4.svg" alt="短信提供商把消息发送到对应手机" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-4</span> <span class="td-fig-caption">短信提供商把消息发送到对应手机</span></figcaption>
</figure><p>Email 电子邮件</p>
<p>虽然公司可以自行搭建电子邮件服务器，但其中许多选择商业电子邮件服务。Sendgrid <a href="/design-notes/cases/ch10/#ref-3">[3]</a> 和 Mailchimp <a href="/design-notes/cases/ch10/#ref-4">[4]</a> 是最受欢迎的电子邮件服务之一，它们提供更好的投递率和数据分析。</p>
<figure id="fig-10-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-5">
  <img src="/design-notes/cases/ch10/fig-10-5.svg" alt="邮件服务把通知投递到用户邮箱" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-5</span> <span class="td-fig-caption">邮件服务把通知投递到用户邮箱</span></figcaption>
</figure><p><a href="/design-notes/cases/ch10/#fig-10-6">图 10-6</a> 显示了包含所有第三方服务后的设计。</p>
<figure id="fig-10-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-6">
  <img src="/design-notes/cases/ch10/fig-10-6.svg" alt="两类移动推送、短信与邮件对应的外部服务" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-6</span> <span class="td-fig-caption">两类移动推送、短信与邮件对应的外部服务</span></figcaption>
</figure><p>联系信息收集流程</p>
<p>要发送通知，我们需要收集移动设备令牌、电话号码或电子邮件地址。如<a href="/design-notes/cases/ch10/#fig-10-7">图 10-7</a> 所示，当用户首次安装我们的应用或注册时，API 服务器会收集用户联系信息并将其存储在数据库中。</p>
<figure id="fig-10-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-7">
  <img src="/design-notes/cases/ch10/fig-10-7.svg" alt="从安装或注册事件到联系方式入库" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-7</span> <span class="td-fig-caption">从安装或注册事件到联系方式入库</span></figcaption>
</figure><p><a href="/design-notes/cases/ch10/#fig-10-8">图 10-8</a> 显示了用于存储联系信息的简化数据库表。电子邮件地址和电话号码存储在用户表中，而设备令牌存储在设备表中。用户可以拥有多个设备，这表明推送通知可以发送到所有用户设备。</p>
<figure id="fig-10-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-8">
  <img src="/design-notes/cases/ch10/fig-10-8.svg" alt="user 与 device 通过 user\_id 建立一对多关系" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-8</span> <span class="td-fig-caption">user 与 device 通过 user_id 建立一对多关系</span></figcaption>
</figure><p>通知发送/接收流程</p>
<p>我们首先会展示初步设计;然后，提出一些优化方案。</p>
<p>High-level design 高层次设计</p>
<p><a href="/design-notes/cases/ch10/#fig-10-9">图 10-9</a>展示了该设计，下面对每个系统组件进行了说明。</p>
<figure id="fig-10-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-9">
  <img src="/design-notes/cases/ch10/fig-10-9.svg" alt="多个上游服务通过单个通知服务器接入第三方渠道" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-9</span> <span class="td-fig-caption">多个上游服务通过单个通知服务器接入第三方渠道</span></figcaption>
</figure><p>服务 1 到 N：服务可以是一个微服务、定时任务，或一个触发通知发送事件的分布式系统。例如，账单服务会发送电子邮件提醒客户应付款项，或者购物网站通过短信告知客户包裹将于明天送达。</p>
<p>通知系统 ：通知系统是发送/接收通知的核心部分。先从简单开始，只使用一个通知服务器。它为服务 1 到 N 提供 API，并为第三方服务构建通知载荷。</p>
<p>第三方服务： 第三方服务负责向用户发送通知。在与第三方服务集成时，我们需要格外关注可扩展性。良好的扩展性意味着系统灵活，能够轻松插入或断开第三方服务。另一个重要的考虑因素是，第三方服务可能在新市场或未来无法提供。例如，FCM 在中国无法使用。因此，Jpush、PushY 等第三方服务也被广泛使用。</p>
<p>短信、电子邮件 ：用户会在设备上接收通知。</p>
<p>在这一设计中发现了三个问题：</p>
<ul>
<li>
<p>单点故障（SPOF）：单一通知服务器指的是 SPOF。</p>
</li>
<li>
<p>难以扩展：通知系统在一台服务器上处理所有与推送通知相关的事务。独立扩展数据库、缓存和不同的通知处理组件具有挑战性。</p>
</li>
<li>
<p>性能瓶颈：处理和发送通知可能占用大量资源。例如，构建 HTML 页面并等待第三方服务的回复可能需要时间。在一个系统中处理所有内容可能导致系统过载，尤其是在高峰时段。</p>
</li>
</ul>
<p>高级设计（改进版）</p>
<p>在列举初始设计中的挑战后，我们会按照以下列出的改进改进：</p>
<ul>
<li>
<p>将数据库和缓存移出通知服务器。</p>
</li>
<li>
<p>添加更多通知服务器并设置自动水平缩放。</p>
</li>
<li>
<p>引入消息队列以解耦系统组件。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch10/#fig-10-10">图 10-10</a>展示了改进后的高级设计。</p>
<figure id="fig-10-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-10">
  <img src="/design-notes/cases/ch10/fig-10-10.svg" alt="独立缓存与数据库，各投递渠道拥有各自的队列和工作进程" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-10</span> <span class="td-fig-caption">独立缓存与数据库，各投递渠道拥有各自的队列和工作进程</span></figcaption>
</figure><p>按照上面的图，最好的方法是从左到右：</p>
<p>服务 1 到 N：它们代表通过通知服务器提供的 API 发送通知的不同服务。</p>
<p>通知服务器 ：它们提供以下功能：</p>
<ul>
<li>
<p>为服务发送通知提供 API。这些 API 仅限内部访问或由经过验证的客户端访问，以防止垃圾邮件。</p>
</li>
<li>
<p>进行基本验证以验证电子邮件、电话号码等。</p>
</li>
<li>
<p>查询数据库或缓存以获取呈现通知所需的数据。</p>
</li>
<li>
<p>将通知数据放入消息队列以便并行处理。</p>
</li>
</ul>
<p>以下是发送电子邮件的 API 示例：</p>
<div class="td-code td-code--untitled" id="td-code-6d5bc572-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-6d5bc572-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">POST https://api.example.com/v/sms/send</span></span></code></pre></div></div>
</div>
<blockquote>
<p><strong>译注</strong>　原文将此例称为发送电子邮件，示例路径写作 <code>/v/sms/send</code>。这里保留原路径。</p>
</blockquote>
<p>请求体（Request body）</p>
<div class="td-code td-code--untitled" id="td-code-6d5bc572-fence-2" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="17">
  <div class="td-code__viewport" id="td-code-6d5bc572-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;to&#34;</span><span class="p">:</span> <span class="p">[</span>
</span></span><span class="line"><span class="cl">    <span class="p">{</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;user_id&#34;</span><span class="p">:</span> <span class="mi">123456</span>
</span></span><span class="line"><span class="cl">    <span class="p">}</span>
</span></span><span class="line"><span class="cl">  <span class="p">],</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;from&#34;</span><span class="p">:</span> <span class="p">{</span>
</span></span><span class="line"><span class="cl">    <span class="nt">&#34;email&#34;</span><span class="p">:</span> <span class="s2">&#34;from_address@example.com&#34;</span>
</span></span><span class="line"><span class="cl">  <span class="p">},</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;subject&#34;</span><span class="p">:</span> <span class="s2">&#34;Hello World!&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;content&#34;</span><span class="p">:</span> <span class="p">[</span>
</span></span><span class="line"><span class="cl">    <span class="p">{</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;type&#34;</span><span class="p">:</span> <span class="s2">&#34;text/plain&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">      <span class="nt">&#34;value&#34;</span><span class="p">:</span> <span class="s2">&#34;Hello, World!&#34;</span>
</span></span><span class="line"><span class="cl">    <span class="p">}</span>
</span></span><span class="line"><span class="cl">  <span class="p">]</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<p>缓存 ：用户信息、设备信息、通知模板都会被缓存。</p>
<p>它存储关于用户、通知、设置等的数据。</p>
<p>消息队列 ：它们消除组件之间的依赖关系。消息队列在需要发送大量通知时充当缓冲区。每种通知类型都分配了独立的消息队列，因此某一第三方服务的故障不会影响其他通知类型。</p>
<p>工作者 ：工作者是一组服务器，它们会从消息队列中提取通知事件并将其发送到相应的第三方服务。</p>
<p>第三方服务 ：在最初的设计中已经说明过。</p>
<p>短信、电子邮件 ：这些在最初的设计中已经说明过了。</p>
<p>接下来，让我们来看看每个组件如何协同工作以发送通知：</p>
<p>服务调用通知服务器提供的 API 发送通知。</p>
<p>通知服务器从缓存或数据库获取用户信息、设备令牌和通知设置等元数据。</p>
<p>通知事件被发送到相应的处理队列。例如，iOS 推送通知事件会发送到 iOS PN 队列。</p>
<p>工作人员从消息队列中拉取通知事件。</p>
<p>工作人员向第三方服务机构发送通知。</p>
<p>第三方服务向用户设备发送通知。</p>
<h2 id="part-9">第三步　深入设计<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h2>
<p>在高层设计中，我们讨论了不同类型的通知、联系人信息收集流程以及通知发送/接收流程。我们将深入探讨以下内容：</p>
<ul>
<li>
<p>Reliability. 可靠性。</p>
</li>
<li>
<p>附加组件和注意事项：通知模板、通知设置、速率限制、重试机制、推送通知的安全性、监控排队通知以及事件跟踪。</p>
</li>
<li>
<p>Updated design. 更新了设计。</p>
</li>
</ul>
<p>Reliability 可靠性</p>
<p>在分布式环境中设计通知系统时，我们必须回答几个重要的可靠性问题。</p>
<p>如何防止数据丢失？</p>
<p>通知系统最重要的要求之一是不能丢失数据。通知通常可以延迟或重新排序，但绝不会丢失。为满足这一要求，通知系统会在数据库中持久化通知数据，并实现重试机制。通知日志数据库被包含用于数据持久化，如<a href="/design-notes/cases/ch10/#fig-10-11">图 10-11</a>所示。</p>
<figure id="fig-10-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-11">
  <img src="/design-notes/cases/ch10/fig-10-11.svg" alt="工作进程在调用 APNs 的同时保留通知日志" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-11</span> <span class="td-fig-caption">工作进程在调用 APNs 的同时保留通知日志</span></figcaption>
</figure><p>收件人会只收到一次通知吗？</p>
<p>简短的回答是否定的。虽然通知大多数情况下只发送一次，但分散式的特性可能导致重复通知。为减少重复发生，我们引入了去重机制，并谨慎处理每一个故障案例。下面是一个简单的去重逻辑：</p>
<p>当通知事件首次到达时，我们通过检查事件 ID 来检查它是否在此之前被看过。如果之前被发现，就会被丢弃。否则，我们将发出通知。对于感兴趣的读者，了解为何我们不能只实现一次交付，请参阅参考资料<a href="/design-notes/cases/ch10/#ref-5">[5]</a>。</p>
<p>附加组件和考虑因素</p>
<p>我们已经讨论过如何收集用户联系信息、发送和接收通知。通知系统远不止于此。这里我们讨论了其他组件，包括模板重用、通知设置、事件跟踪、系统监控、速率限制等。</p>
<p>Notification template 通知模板</p>
<p>大型通知系统每天发送数百万条通知，其中许多通知遵循类似的格式。引入通知模板是为了避免从零开始构建每条通知。通知模板是一种预先格式化的通知，通过自定义参数、样式、跟踪链接等，创建属于您的独特通知。这里是一个推送通知的示例模板。</p>
<div class="td-code td-code--untitled" id="td-code-6d5bc572-fence-3" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="4">
  <div class="td-code__viewport" id="td-code-6d5bc572-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">BODY:
</span></span><span class="line"><span class="cl">You dreamed of it. We dared it. [ITEM NAME] is back — only until [DATE].
</span></span><span class="line"><span class="cl">CTA:
</span></span><span class="line"><span class="cl">Order Now. Or, Save My [ITEM NAME]</span></span></code></pre></div></div>
</div>
<p>使用通知模板的好处包括保持格式一致、减少边距误差以及节省时间。</p>
<p>Notification setting 通知设置</p>
<p>用户每天收到的通知通常过多，很容易感到不知所措。因此，许多网站和应用都为用户提供对通知设置的细致控制。这些信息存储在通知设置表中，包含以下字段：</p>
<div class="td-code td-code--untitled" id="td-code-6d5bc572-fence-4" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="3">
  <div class="td-code__viewport" id="td-code-6d5bc572-fence-4-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">user_id  bigInt
</span></span><span class="line"><span class="cl">channel  varchar  # 推送通知、电子邮件或短信
</span></span><span class="line"><span class="cl">opt_in   boolean  # 选择加入以接收通知</span></span></code></pre></div></div>
</div>
<p>在向用户发送任何通知之前，我们首先会检查用户是否选择接收此类通知。</p>
<p>Rate limiting 速率限制</p>
<p>为了避免用户收到过多通知，我们可以限制用户可接收的通知数量。这很重要，因为如果我们发送过频繁，接收者可能会完全关闭通知。</p>
<p>Retry mechanism 重试机制</p>
<p>当第三方服务未能发送通知时，该通知将被添加到消息队列中以便重试。如果问题持续存在，系统将向开发人员发送警报。</p>
<p>推送通知安全</p>
<p>对于 iOS 或 Android 应用，appKey 和 appSecret 用于保护推送通知 API <a href="/design-notes/cases/ch10/#ref-6">[6]</a>。只有经过认证或验证的客户端才允许使用我们的 API 发送推送通知。感兴趣的用户应参考参考资料<a href="/design-notes/cases/ch10/#ref-6">[6]</a>。</p>
<p>监控排队通知</p>
<p>一个需要监控的关键指标是排队通知的总数。如果数量较大，说明通知事件无法被工作人员足够快地处理。为避免通知递送延迟，需要更多工作人员。<a href="/design-notes/cases/ch10/#fig-10-12">图 10-12</a>（出自<a href="/design-notes/cases/ch10/#ref-7">[7]</a>）展示了待处理队列消息的示例。</p>
<figure id="fig-10-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-12">
  <img src="/design-notes/cases/ch10/fig-10-12.svg" alt="待处理消息数随时间变化，按原图趋势重绘" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-12</span> <span class="td-fig-caption">待处理消息数随时间变化，按原图趋势重绘</span></figcaption>
</figure><p>Events tracking 事件跟踪</p>
<p>通知指标，如打开率、点击率和互动度，对于理解客户行为非常重要。分析服务实现事件跟踪功能。通常需要在通知系统与分析服务之间实现集成。<a href="/design-notes/cases/ch10/#fig-10-13">图 10-13</a> 展示了可能用于分析目的跟踪的事件示例。</p>
<figure id="fig-10-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-13">
  <img src="/design-notes/cases/ch10/fig-10-13.svg" alt="从待发送到送达，再到点击、退订或出错的事件路径" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-13</span> <span class="td-fig-caption">从待发送到送达，再到点击、退订或出错的事件路径</span></figcaption>
</figure><h3 id="part-14">Updated design 更新设计<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>综合来看，<a href="/design-notes/cases/ch10/#fig-10-14">图 10-14</a>展示了更新后的通知系统设计。</p>
<figure id="fig-10-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="10-14">
  <img src="/design-notes/cases/ch10/fig-10-14.svg" alt="以 iOS 推送为例，加入鉴权、限流、失败重试、模板、日志和分析" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 10-14</span> <span class="td-fig-caption">以 iOS 推送为例，加入鉴权、限流、失败重试、模板、日志和分析</span></figcaption>
</figure><p>在这一设计中，与之前的设计相比，增加了许多新的组件。</p>
<ul>
<li>
<p>通知服务器配备了两个关键功能：身份验证和速率限制。</p>
</li>
<li>
<p>我们还增加了重试机制，用于处理通知失败。如果系统未能发送通知，它们会被重新放入消息队列，工作人员将按预先设定的次数重试。</p>
</li>
<li>
<p>此外，通知模板还提供了一致且高效的通知创建流程。</p>
</li>
<li>
<p>最后，还增加了监控和跟踪系统，用于系统健康检查和未来改进。</p>
</li>
</ul>
<p>第四步　收尾</p>
<p>通知不可或缺，因为它们能及时更新我们的重要信息。这可能是关于你在 Netflix 上最喜欢的电影的推送通知，一封关于新产品折扣的邮件，或者一封关于你在线购物付款确认的消息。</p>
<p>在本章中，我们介绍了支持多种通知格式的可扩展通知系统的设计：推送通知、短信和电子邮件。我们采用了消息队列来解耦系统组件。</p>
<p>除了高层设计，我们还深入挖掘了更多组件和优化。</p>
<ul>
<li>
<p>可靠性：我们提出了一种稳健的重试机制以降低失败率。</p>
</li>
<li>
<p>安全性：使用 AppKey/appSecret 配对确保只有经过验证的客户端才能发送通知。</p>
</li>
<li>
<p>跟踪与监控：这些功能可在通知流程的任何阶段实施，以捕捉重要统计数据。</p>
</li>
<li>
<p>尊重用户设置：用户可以选择不接收通知。我们的系统会先检查用户设置，然后才发送通知。</p>
</li>
<li>
<p>速率限制：用户会喜欢对收到通知数量设置频率上限。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-15">参考材料<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h2>
<p>短信：https://www.twilio.com/sms</p>
<p>短信：https://www.nexmo.com/products/sms</p>
<p>您不能进行一次精确交付：</p>
<p>推送通知安全：</p>
<p>监控的关键指标：</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>投递渠道 · 5 组</summary>
  <div><ul>
<li><strong>APNs</strong>　苹果的远程推送服务。</li>
<li><strong>FCM</strong>　Firebase 提供的云消息服务。</li>
<li><strong>SMS</strong>　手机短信。</li>
<li><strong>设备令牌</strong>　用来标识推送目标的标识符。</li>
<li><strong>载荷</strong>　通知携带的正文和其他参数。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>后台处理 · 5 组</summary>
  <div><ul>
<li><strong>软实时</strong>　期望尽快完成，允许短暂延迟。</li>
<li><strong>消息队列</strong>　暂存生产者提交、等候消费者处理的任务。</li>
<li><strong>工作进程</strong>　拉取任务并实际调用投递渠道的程序。</li>
<li><strong>单点故障</strong>　一个组件失效导致整个服务不可用。</li>
<li><strong>积压</strong>　已入队却尚未处理完的任务。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>投递质量 · 4 组</summary>
  <div><ul>
<li><strong>事件ID</strong>　标识一次业务通知的编号。</li>
<li><strong>去重</strong>　识别已经处理的事件，减少重复发送。</li>
<li><strong>退订</strong>　用户主动停止接收某类通知。</li>
<li><strong>CTA</strong>　通知中鼓励用户执行操作的按钮或链接。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

通知系统通过移动推送、短信或邮件把消息送到用户手里。先收集联系方式，再按渠道拆分队列和工作进程，让单个供应商变慢时其他渠道仍可工作。持久化与重试降低丢失风险，事件去重减少重复发送。发送前要检查订阅偏好和频率，发送后要观察积压和用户反馈。

## 三、按原文顺序梳理的 34 个知识点 {#study-points}

### 通知可以通过哪些渠道送达 {#study-part-1}

[回看译文](#part-1) · [图 10-1](#fig-10-1)
{.study-source}

1. *核心* **通知形式**　移动推送、短信、邮件是三类不同的投递渠道。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **时间要求**　软实时允许高负载时短暂延迟。
3. *核心* **用户意愿**　退订后停止对应通知。
4. *支撑* **触发方式**　客户端请求和服务端调度都能触发。
5. *支撑* **业务规模**　三种形式合计每天约一千六百万条。

### iOS 推送 {#study-part-4}

[回看译文](#part-4) · [图 10-2](#fig-10-2)
{.study-source}

6. *核心* **投递目标**　用设备令牌定位接收端。
7. *核心* **通知内容**　JSON 载荷承载标题、正文和角标等信息。
8. *背景* **邀请示例**　Bob 的下棋邀请包含 PLAY 动作和数字 5 的角标。

### Android、短信和邮件 {#study-part-5}

[回看译文](#part-5) · [图 10-3](#fig-10-3) · [图 10-4](#fig-10-4) · [图 10-5](#fig-10-5) · [图 10-6](#fig-10-6)
{.study-source}

9. *支撑* **Android**　通常由 FCM 完成推送。
10. *支撑* **短信**　可交给 Twilio 或 Nexmo。
11. *支撑* **邮件**　商业服务可提供投递与分析能力。

### 收集联系方式 {#study-part-6}

[回看译文](#part-6) · [图 10-7](#fig-10-7) · [图 10-8](#fig-10-8)
{.study-source}

12. *核心* **用户与设备**　一名用户可以关联多个设备令牌。
13. *支撑* **采集时机**　首次安装和注册时收集投递信息。

### 初版收发流程 {#study-part-7}

[回看译文](#part-7) · [图 10-9](#fig-10-9)
{.study-source}

14. *核心* **单点风险**　单台通知服务器故障会阻断全部投递。
15. *核心* **资源耦合**　不同负载无法分别扩容。
16. *支撑* **供应商替换**　各地区可用的服务可能不同。
17. *支撑* **慢操作**　页面生成和外部请求会占用处理资源。
18. *背景* **触发案例**　到期账单和包裹提醒可以选择不同渠道。

### 改进后的设计 {#study-part-8}

[回看译文](#part-8) · [图 10-10](#fig-10-10)
{.study-source}

19. *核心* **水平扩展**　把状态移到独立的数据库和缓存。
20. *核心* **分渠道隔离**　一种投递服务出现问题时其他队列可继续消费。
21. *核心* **缓冲突发**　队列容纳暂时超出处理能力的任务。
22. *支撑* **入口职责**　鉴权、校验、取元数据和入队。
23. *支撑* **消费端职责**　从队列取事件并调用供应商。

### 可靠性与重复通知 {#study-part-10}

[回看译文](#part-10) · [图 10-11](#fig-10-11)
{.study-source}

24. *核心* **防丢失**　持久化通知并重试失败任务。
25. *核心* **去重**　用事件 ID 识别已经处理的通知。
26. *支撑* **保证边界**　去重只能减少重复，不能单独保证端到端恰好一次。

### 模板与用户设置 {#study-part-11}

[回看译文](#part-11)
{.study-source}

27. *核心* **订阅检查**　按用户和渠道读取接收意愿。
28. *支撑* **模板复用**　替换少量参数就能生成不同通知。

### 频率、重试和安全 {#study-part-12}

[回看译文](#part-12)
{.study-source}

29. *核心* **限频**　限制每位用户接收的数量。
30. *核心* **重试**　失败重新入队，持续失败触发告警。
31. *支撑* **身份校验**　限制哪些调用方可以发起推送。

### 监控与事件跟踪 {#study-part-13}

[回看译文](#part-13) · [图 10-12](#fig-10-12) · [图 10-13](#fig-10-13)
{.study-source}

32. *核心* **系统健康**　观察待处理消息量并判断是否需要扩容。
33. *核心* **用户反馈**　用打开、点击和退订了解实际效果。

### 更新设计 {#study-part-14}

[回看译文](#part-14) · [图 10-14](#fig-10-14)
{.study-source}

34. *支撑* **职责划分**　入口限制请求，工作进程处理发送结果，分析服务观察全过程。

## 四、逻辑关系 {#relations}

- 高峰到达 `--因果-->` 任务积压 `--递进-->` 增加消费能力
- 各渠道独立队列 `--因果-->` 故障影响范围缩小
- 持久化 `--并列-->` 有限次数的重试
- 失败后重试 `--因果-->` 可能重复 `--递进-->` 检查事件 ID
- 已发送 `--对比-->` 已送达 `--递进-->` 点击或退订

## 五、易混淆点 {#mixups}

1. **设备令牌与用户 ID 是一回事吗？** 用户可以有多台设备，推送要定位其中的具体设备。
2. **放进队列就表示用户收到了吗？** 后面还有消费、供应商受理和设备接收等阶段。
3. **重试越多越好吗？** 重试也可能产生重复，原文采取有限次数重试并在持续失败时告警。
4. **用户订阅了就可以无限发送吗？** 订阅决定是否允许，限频决定可以发送多少。
5. **队列积压能说明用户不喜欢消息吗？** 积压体现处理能力，用户反馈应结合打开率、点击率与退订事件。

## 六、一句话总结 {#takeaway}

分渠道排队和重试，发送前尊重用户偏好，发送后跟踪投递效果。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
