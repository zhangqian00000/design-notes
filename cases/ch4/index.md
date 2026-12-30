# 第 4 章 · 设计限流器
[ByteByteGo · Design A Rate Limiter](https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A Rate Limiter  设计 A 速率限制器</p>
<p data-word-paragraph="2">In a network system, a rate limiter is used to control the rate of traffic sent by a client or a service. In the HTTP world, a rate limiter limits the number of client requests allowed to be sent over a specified period. If the API request count exceeds the threshold defined by the rate limiter, all the excess calls are blocked. Here are a few examples:<br>
在网络系统中，速率限制器用于控制客户端或服务发送的流量速率。在 HTTP 世界中，速率限制器限制在指定时间内允许发送的客户端请求数量。如果 API 请求次数超过速率限制器定义的阈值，所有多余调用都会被阻止。以下是一些例子：</p>
<p data-word-paragraph="3">A user can write no more than 2 posts per second.<br>
用户每秒最多只能写 2 篇帖子。</p>
<p data-word-paragraph="4">You can create a maximum of 10 accounts per day from the same IP address.<br>
您每天最多可以从同一 IP 地址创建 10 个账户。</p>
<p data-word-paragraph="5">You can claim rewards no more than 5 times per week from the same device.<br>
您每周最多只能在同一设备上领取5次奖励。</p>
<p data-word-paragraph="6">In this chapter, you are asked to design a rate limiter. Before starting the design, we first look at the benefits of using an API rate limiter:<br>
在本章中，你被要求设计一个速率限制器。在开始设计之前，我们首先了解使用 API 速率限制器的好处：</p>
<p data-word-paragraph="7">Prevent resource starvation caused by Denial of Service (DoS) attack [1]. Almost all APIs published by large tech companies enforce some form of rate limiting. For example, Twitter limits the number of tweets to 300 per 3 hours [2]. Google docs APIs have the following default limit: 300 per user per 60 seconds for read requests [3]. A rate limiter prevents DoS attacks, either intentional or unintentional, by blocking the excess calls.<br>
防止由拒绝服务（DoS）攻击引起的资源匮乏[1]。几乎所有大型科技公司发布的 API 都会强制执行某种形式的速率限制。例如，Twitter 将每 3 小时推文数量限制为 300 条[2]。Google 文档 API 的默认限制如下：每个用户每 60 秒读取请求 300 次 [3]。速率限制器通过阻止多余呼叫，防止有意或无意的 DoS 攻击。</p>
<p data-word-paragraph="8">Reduce cost. Limiting excess requests means fewer servers and allocating more resources to high priority APIs. Rate limiting is extremely important for companies that use paid third party APIs. For example, you are charged on a per-call basis for the following external APIs: check credit, make a payment, retrieve health records, etc. Limiting the number of calls is essential to reduce costs.<br>
降低成本。限制超额请求意味着服务器数量减少，并为高优先级 API 分配更多资源。对于使用付费第三方 API 的公司来说，速率限制极为重要。例如，您会按每个调用按以下外部 API 付费：检查信用、付款、检索健康记录等。限制通话次数对于降低成本至关重要。</p>
<p data-word-paragraph="9">Prevent servers from being overloaded. To reduce server load, a rate limiter is used to filter out excess requests caused by bots or users’ misbehavior.<br>
防止服务器过载。为了降低服务器负载，会使用速率限制器过滤因机器人或用户不当行为引起的超额请求。</p>
<p data-word-paragraph="10">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="11">Rate limiting can be implemented using different algorithms, each with its pros and cons. The interactions between an interviewer and a candidate help to clarify the type of rate limiters we are trying to build.<br>
速率限制可以通过不同的算法实现，每种算法都有其优缺点。面试官与候选人之间的互动有助于厘清我们想要构建的速率限制器的类型。</p>
<p data-word-paragraph="12">Candidate: What kind of rate limiter are we going to design? Is it a client-side rate limiter or server-side API rate limiter?<br>
候选人 ：我们打算设计什么样的速率限制器？它是客户端速率限制器还是服务器端 API 速率限制器？<br>
Interviewer: Great question. We focus on the server-side API rate limiter.<br>
采访者 ：好问题。我们专注于服务器端的 API 速率限制器。</p>
<p data-word-paragraph="13">Candidate: Does the rate limiter throttle API requests based on IP, the user ID, or other properties?<br>
候选人 ：速率限制器是否会根据 IP、用户 ID 或其他属性来限制 API 请求？<br>
Interviewer: The rate limiter should be flexible enough to support different sets of throttle rules.<br>
采访者 ：速率限制器应足够灵活，以支持不同油门规则。</p>
<p data-word-paragraph="14">Candidate: What is the scale of the system? Is it built for a startup or a big company with a large user base?<br>
候选人 ：系统的规模如何？它是为初创公司打造的，还是为拥有庞大用户群的大公司打造的？<br>
Interviewer: The system must be able to handle a large number of requests.<br>
采访者：系统必须能够处理大量请求。</p>
<p data-word-paragraph="15">Candidate: Will the system work in a distributed environment?<br>
候选人 ：系统能在分布式环境中运行吗？<br>
Interviewer: Yes.<br>
采访者 ：是的。</p>
<p data-word-paragraph="16">Candidate: Is the rate limiter a separate service or should it be implemented in application code?<br>
候选人：速率限制器是一个独立服务，还是应该在应用代码中实现？<br>
Interviewer: It is a design decision up to you.<br>
采访者 ：这是设计上的决定，由你自己决定。</p>
<p data-word-paragraph="17">Candidate: Do we need to inform users who are throttled?<br>
候选人 ：我们需要通知被限速的用户吗？<br>
Interviewer: Yes.<br>
采访者 ：是的。</p>
<p data-word-paragraph="18">Requirements  要求</p>
<p data-word-paragraph="19">Here is a summary of the requirements for the system:<br>
以下是系统要求的摘要：</p>
<p data-word-paragraph="20">Accurately limit excessive requests.<br>
准确限制过多的请求。</p>
<p data-word-paragraph="21">Low latency. The rate limiter should not slow down HTTP response time.<br>
低延迟。速率限制器不应拖慢 HTTP 响应时间。</p>
<p data-word-paragraph="22">Use as little memory as possible.<br>
尽可能少使用内存。</p>
<p data-word-paragraph="23">Distributed rate limiting. The rate limiter can be shared across multiple servers or processes.<br>
分布式速率限制。速率限制器可以在多个服务器或多个进程之间共享。</p>
<p data-word-paragraph="24">Exception handling. Show clear exceptions to users when their requests are throttled.<br>
例外处理。当用户请求被限速时，向用户显示明确的例外情况。</p>
<p data-word-paragraph="25">High fault tolerance. If there are any problems with the rate limiter (for example, a cache server goes offline), it does not affect the entire system.<br>
高容错能力。如果速率限制器出现任何问题（例如缓存服务器离线），它不会影响整个系统。</p>
<p data-word-paragraph="26">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="27">Let us keep things simple and use a basic client and server model for communication.<br>
让我们保持简单，使用基本的客户端和服务器模型进行沟通。</p>
<p data-word-paragraph="28">Where to put the rate limiter?<br>
速率限制器应该放在哪里？</p>
<p data-word-paragraph="29">Intuitively, you can implement a rate limiter at either the client or server-side.<br>
直观地说，你可以在客户端或服务器端实现速率限制器。</p>
<p data-word-paragraph="30">Client-side implementation. Generally speaking, client is an unreliable place to enforce rate limiting because client requests can easily be forged by malicious actors. Moreover, we might not have control over the client implementation.<br>
客户端实现。一般来说，客户端并不是执行速率限制的可靠场所，因为客户端请求很容易被恶意行为者伪造。此外，我们可能无法控制客户端的实施。</p>
<p data-word-paragraph="31">Server-side implementation. Figure 1 shows a rate limiter that is placed on the server-side.<br>
服务器端实现。图 1 显示了放置在服务器端的速率限制器。</p>
<p data-word-paragraph="32">Figure 1  图1</p>
<p data-word-paragraph="33">Besides the client and server-side implementations, there is an alternative way. Instead of putting a rate limiter at the API servers, we create a rate limiter middleware, which throttles requests to your APIs as shown in Figure 2.<br>
除了客户端和服务器端实现之外，还有一种替代方式。我们没有在 API 服务器设置速率限制器，而是创建一个速率限制中间件，它会如图 2 所示限制对 API 的请求。</p>
<p data-word-paragraph="34">Figure 2  图2</p>
<p data-word-paragraph="35">Let us use an example in Figure 3 to illustrate how rate limiting works in this design. Assume our API allows 2 requests per second, and a client sends 3 requests to the server within a second. The first two requests are routed to API servers. However, the rate limiter middleware throttles the third request and returns a HTTP status code 429. The HTTP 429 response status code indicates a user has sent too many requests.<br>
让我们用图 3 中的一个例子来说明速率限制在该设计中是如何工作的。假设我们的 API 允许每秒 2 次请求，客户端在一秒内向服务器发送 3 次请求。前两个请求被路由到 API 服务器。然而，速率限制中间件会限制第三个请求，并返回 HTTP 状态码 429。HTTP 429 响应状态码表示用户发送了过多请求。</p>
<p data-word-paragraph="36">Figure 3  图3</p>
<p data-word-paragraph="37">Cloud microservices [4] have become widely popular and rate limiting is usually implemented within a component called API gateway. API gateway is a fully managed service that supports rate limiting, SSL termination, authentication, IP whitelisting, servicing static content, etc. For now, we only need to know that the API gateway is a middleware that supports rate limiting.<br>
云微服务[4]已经广泛流行，速率限制通常在一个名为 API 网关的组件中实现。API 网关是一个完全托管的服务，支持速率限制、SSL 终止、认证、IP 白名单、静态内容的服务等。目前，我们只需要知道 API 网关是一个支持速率限制的中间件。</p>
<p data-word-paragraph="38">While designing a rate limiter, an important question to ask ourselves is: where should the rate limiter be implemented, on the server-side or in a gateway? There is no absolute answer. It depends on your company’s current technology stack, engineering resources, priorities, goals, etc. Here are a few general guidelines:<br>
在设计速率限制器时，我们需要问自己一个重要问题：速率限制器应该在服务器端还是网关中实现？没有绝对的答案。这取决于你公司当前的技术栈、工程资源、优先事项、目标等等。以下是一些一般性指导原则：</p>
<p data-word-paragraph="39">Evaluate your current technology stack, such as programming language, cache service, etc. Make sure your current programming language is efficient to implement rate limiting on the server-side.<br>
评估你当前的技术栈，比如编程语言、缓存服务等。确保你当前使用的编程语言在服务器端实现速率限制是高效的。</p>
<p data-word-paragraph="40">Identify the rate limiting algorithm that fits your business needs. When you implement everything on the server-side, you have full control of the algorithm. However, your choice might be limited if you use a third-party gateway.<br>
确定适合您业务需求的限速算法。当你在服务器端实现所有功能时，你就能完全掌控算法。不过，如果你使用第三方网关，选择可能会受到限制。</p>
<p data-word-paragraph="41">If you have already used microservice architecture and included an API gateway in the design to perform authentication, IP whitelisting, etc., you may add a rate limiter to the API gateway.<br>
如果你已经使用了微服务架构，并在设计中包含了用于身份验证、IP 白名单等的 API 网关，你可以在 API 网关中添加速率限制器。</p>
<p data-word-paragraph="42">Building your own rate limiting service takes time. If you do not have enough engineering resources to implement a rate limiter, a commercial API gateway is a better option.<br>
自己构建限速服务需要时间。如果你没有足够的工程资源来实现速率限制器，那么商业 API 网关是更好的选择。</p>
<p data-word-paragraph="43">Algorithms for rate limiting<br>
速率限制算法</p>
<p data-word-paragraph="44">Rate limiting can be implemented using different algorithms, and each of them has distinct pros and cons. Even though this chapter does not focus on algorithms, understanding them at high-level helps to choose the right algorithm or combination of algorithms to fit our use cases. Here is a list of popular algorithms:<br>
速率限制可以用不同的算法实现，每种算法都有其独特的优缺点。尽管本章不专注于算法，但从高层次理解它们有助于选择适合我们用例的正确算法或算法组合。以下是一些流行算法的列表：</p>
<p data-word-paragraph="45">Token bucket  令牌桶</p>
<p data-word-paragraph="46">Leaking bucket  漏水的桶</p>
<p data-word-paragraph="47">Fixed window counter  固定窗台计数器</p>
<p data-word-paragraph="48">Sliding window log  滑动窗口日志</p>
<p data-word-paragraph="49">Sliding window counter  推拉窗计数器</p>
<p data-word-paragraph="50">Token bucket algorithm  令牌桶算法</p>
<p data-word-paragraph="51">The token bucket algorithm is widely used for rate limiting. It is simple, well understood and commonly used by internet companies. Both Amazon [5] and Stripe [6] use this algorithm to throttle their API requests.<br>
令牌桶算法被广泛用于速率限制。它简单、易于理解，并且被互联网公司广泛使用。Amazon [5] 和 Stripe [6] 都使用该算法来限速其 API 请求。</p>
<p data-word-paragraph="52">The token bucket algorithm work as follows:<br>
令牌桶算法的工作原理如下：</p>
<p data-word-paragraph="53">A token bucket is a container that has pre-defined capacity. Tokens are put in the bucket at preset rates periodically. Once the bucket is full, no more tokens are added. As shown in Figure 4, the token bucket capacity is 4. The refiller puts 2 tokens into the bucket every second. Once the bucket is full, extra tokens will overflow.<br>
令牌桶是指具有预定义容量的容器。代币会定期以预设速率放入桶中。一旦桶满了，就不会再添加新的标记。如图4所示，代币桶容量为4。加注器每秒会往桶里放2个代币。一旦桶满了，额外代币就会溢出。</p>
<p data-word-paragraph="54">Figure 4  图4</p>
<p data-word-paragraph="55">Each request consumes one token. When a request arrives, we check if there are enough tokens in the bucket. Figure 5 explains how it works.<br>
每个请求消耗一个令牌。当请求到达时，我们会检查桶中是否有足够的令牌。图5解释了其工作原理。</p>
<p data-word-paragraph="56">If there are enough tokens, we take one token out for each request, and the request goes through.<br>
如果代币足够多，我们会为每个请求取出一个代币，请求就会通过。</p>
<p data-word-paragraph="57">If there are not enough tokens, the request is dropped.<br>
如果令牌数量不足，请求将被放弃。</p>
<p data-word-paragraph="58">Figure 5  图 5</p>
<p data-word-paragraph="59">Figure 6 illustrates how token consumption, refill, and rate limiting logic work. In this example, the token bucket size is 4, and the refill rate is 4 per 1 minute.<br>
图 6 展示了代币消耗、充值和速率限制逻辑的工作原理。在此示例中，令牌桶大小为4，补充速率为每1分钟4个。</p>
<p data-word-paragraph="60">Figure 6  图6</p>
<p data-word-paragraph="61">The token bucket algorithm takes two parameters:<br>
令牌桶算法需要两个参数：</p>
<p data-word-paragraph="62">Bucket size: the maximum number of tokens allowed in the bucket<br>
桶大小：桶中允许的最大令牌数</p>
<p data-word-paragraph="63">Refill rate: number of tokens put into the bucket every second<br>
充值率：每秒投入桶中的代币数量</p>
<p data-word-paragraph="64">How many buckets do we need? This varies, and it depends on the rate-limiting rules. Here are a few examples.<br>
我们需要多少桶？这因价格限制而异，取决于具体的速率限制规则。以下是几个例子。</p>
<p data-word-paragraph="65">It is usually necessary to have different buckets for different API endpoints. For instance, if a user is allowed to make 1 post per second, add 150 friends per day, and like 5 posts per second, 3 buckets are required for each user.<br>
通常需要为不同的 API 端点设置不同的桶。比如，如果一个用户被允许每秒发 1 条帖子，每天添加 150 个好友，或者每秒 5 条帖子，那么每个用户需要 3 个桶。</p>
<p data-word-paragraph="66">If we need to throttle requests based on IP addresses, each IP address requires a bucket.<br>
如果我们需要基于 IP 地址限制请求，每个 IP 地址都需要一个桶。</p>
<p data-word-paragraph="67">If the system allows a maximum of 10,000 requests per second, it makes sense to have a global bucket shared by all requests.<br>
如果系统允许每秒最多 10,000 次请求，那么为所有请求共享一个全局桶是合理的。</p>
<p data-word-paragraph="68">Pros:  优点：</p>
<p data-word-paragraph="69">The algorithm is easy to implement.<br>
该算法易于实现。</p>
<p data-word-paragraph="70">Memory efficient.  内存高效。</p>
<p data-word-paragraph="71">Token bucket allows a burst of traffic for short periods. A request can go through as long as there are tokens left.<br>
令牌桶允许短时间内的流量突发。只要还有剩余的令牌，请求就可以通过。</p>
<p data-word-paragraph="72">Cons:  缺点：</p>
<p data-word-paragraph="73">Two parameters in the algorithm are bucket size and token refill rate. However, it might be challenging to tune them properly.<br>
算法中的两个参数是桶大小和令牌填充率。不过，要把它们调得好可能会有挑战。</p>
<p data-word-paragraph="74">Leaking bucket algorithm<br>
泄漏桶算法</p>
<p data-word-paragraph="75">The leaking bucket algorithm is similar to the token bucket except that requests are processed at a fixed rate. It is usually implemented with a first-in-first-out (FIFO) queue. The algorithm works as follows:<br>
泄露桶算法类似于令牌桶，但请求的处理速率固定。它通常采用先进先出（FIFO）队列实现。该算法的工作原理如下：</p>
<p data-word-paragraph="76">When a request arrives, the system checks if the queue is full. If it is not full, the request is added to the queue.<br>
当请求到达时，系统会检查队列是否已满。如果未满，请求会被添加到队列中。</p>
<p data-word-paragraph="77">Otherwise, the request is dropped.<br>
否则，请求将被放弃。</p>
<p data-word-paragraph="78">Requests are pulled from the queue and processed at regular intervals.<br>
请求会从队列中提取并定期处理。</p>
<p data-word-paragraph="79">Figure 7 explains how the algorithm works.<br>
图7解释了该算法的工作原理。</p>
<p data-word-paragraph="80">Figure 7  图7</p>
<p data-word-paragraph="81">Leaking bucket algorithm takes the following two parameters:<br>
泄漏桶算法需要以下两个参数：</p>
<p data-word-paragraph="82">Bucket size: it is equal to the queue size. The queue holds the requests to be processed at a fixed rate.<br>
桶大小：它等于队列大小。队列中保留以固定速率处理的请求。</p>
<p data-word-paragraph="83">Outflow rate: it defines how many requests can be processed at a fixed rate, usually in seconds.<br>
流出速率：它定义了以固定速率（通常在秒内）能处理多少请求。</p>
<p data-word-paragraph="84">Shopify, an ecommerce company, uses leaky buckets for rate-limiting [7].<br>
Shopify 是一家电商公司，使用漏水桶进行速率限制[7]。</p>
<p data-word-paragraph="85">Pros:  优点：</p>
<p data-word-paragraph="86">Memory efficient given the limited queue size.<br>
考虑到有限的队列大小，内存效率极高。</p>
<p data-word-paragraph="87">Requests are processed at a fixed rate therefore it is suitable for use cases that a stable outflow rate is needed.<br>
请求以固定速率处理，因此适用于需要稳定出流速率的应用场景。</p>
<p data-word-paragraph="88">Cons:  缺点：</p>
<p data-word-paragraph="89">A burst of traffic fills up the queue with old requests, and if they are not processed in time, recent requests will be rate limited.<br>
一波流量会用旧请求填满队列，如果这些请求未能及时处理，近期的请求将受到速率限制。</p>
<p data-word-paragraph="90">There are two parameters in the algorithm. It might not be easy to tune them properly.<br>
算法中有两个参数。要把它们调得恰当可能并不容易。</p>
<p data-word-paragraph="91">Fixed window counter algorithm<br>
固定窗口计数算法</p>
<p data-word-paragraph="92">Fixed window counter algorithm works as follows:<br>
固定窗口计数算法的工作原理如下：</p>
<p data-word-paragraph="93">The algorithm divides the timeline into fix-sized time windows and assign a counter for each window.<br>
该算法将时间轴划分为固定大小的时间窗口，并为每个窗口分配一个计数器。</p>
<p data-word-paragraph="94">Each request increments the counter by one.<br>
每个请求都会使计数器增加一个。</p>
<p data-word-paragraph="95">Once the counter reaches the pre-defined threshold, new requests are dropped until a new time window starts.<br>
一旦计数器达到预设阈值，新的请求就会被丢弃，直到新的时间窗口开始。</p>
<p data-word-paragraph="96">Let us use a concrete example to see how it works. In Figure 8, the time unit is 1 second and the system allows a maximum of 3 requests per second. In each second window, if more than 3 requests are received, extra requests are dropped as shown in Figure 8.<br>
让我们用一个具体的例子来看看它是如何运作的。在图 8 中，时间单位为 1 秒，系统允许每秒最多 3 次请求。在每个第二个窗口中，如果收到超过 3 个请求，会像图 8 所示，会丢弃额外的请求。</p>
<p data-word-paragraph="97">Figure 8  图8</p>
<p data-word-paragraph="98">A major problem with this algorithm is that a burst of traffic at the edges of time windows could cause more requests than allowed quota to go through. Consider the following case:<br>
该算法的一个主要问题是，在时间窗口边缘的流量爆发可能导致超过允许配额通过的请求数量。考虑以下情况：</p>
<p data-word-paragraph="99">Figure 9  图9</p>
<p data-word-paragraph="100">In Figure 9, the system allows a maximum of 5 requests per minute, and the available quota resets at the human-friendly round minute. As seen, there are five requests between 2:00:00 and 2:01:00 and five more requests between 2:01:00 and 2:02:00. For the one-minute window between 2:00:30 and 2:01:30, 10 requests go through. That is twice as many as allowed requests.<br>
在图 9 中，系统允许每分钟最多 5 次请求，可用配额在适合人类的轮分钟时重置。如图所示，2：00：00 到 2：01：00 之间有五个请求，2：01：00 到 2：02：00 之间又有五个请求。在2：00：30到2：01：30之间的一分钟窗口内，会有10个请求通过。这比允许的请求数量多了一倍。</p>
<p data-word-paragraph="101">Pros:  优点：</p>
<p data-word-paragraph="102">Memory efficient.  内存高效。</p>
<p data-word-paragraph="103">Easy to understand.  很容易理解。</p>
<p data-word-paragraph="104">Resetting available quota at the end of a unit time window fits certain use cases.<br>
在单位时间窗口结束时重置可用配额符合某些使用场景。</p>
<p data-word-paragraph="105">Cons:  缺点：</p>
<p data-word-paragraph="106">Spike in traffic at the edges of a window could cause more requests than the allowed quota to go through.<br>
窗口边缘的流量激增可能导致请求超过允许通过的配额。</p>
<p data-word-paragraph="107">Sliding window log algorithm<br>
滑动窗口日志算法</p>
<p data-word-paragraph="108">As discussed previously, the fixed window counter algorithm has a major issue: it allows more requests to go through at the edges of a window. The sliding window log algorithm fixes the issue. It works as follows:<br>
如前所述，固定窗口计数算法存在一个重大问题：它允许更多请求在窗口边缘通过。滑动窗口日志算法解决了这个问题。其工作原理如下：</p>
<p data-word-paragraph="109">The algorithm keeps track of request timestamps. Timestamp data is usually kept in cache, such as sorted sets of Redis [8].<br>
该算法会记录请求的时间戳。时间戳数据通常保存在缓存中，例如已排序的 Redis 集合[8]。</p>
<p data-word-paragraph="110">When a new request comes in, remove all the outdated timestamps. Outdated timestamps are defined as those older than the start of the current time window.<br>
当有新请求出现时，请移除所有过时的时间戳。过时的时间戳定义为比当前时间窗口开始时间更早的时间戳。</p>
<p data-word-paragraph="111">Add timestamp of the new request to the log.<br>
将新请求的时间戳添加到日志中。</p>
<p data-word-paragraph="112">If the log size is the same or lower than the allowed count, a request is accepted. Otherwise, it is rejected.<br>
如果日志大小与允许的计数相同或更小，则请求被接受。否则，它将被否决。</p>
<p data-word-paragraph="113">We explain the algorithm with an example as revealed in Figure 10.<br>
我们用图10所示的示例来解释该算法。</p>
<p data-word-paragraph="114">Figure 10  图10</p>
<p data-word-paragraph="115">In this example, the rate limiter allows 2 requests per minute. Usually, Linux timestamps are stored in the log. However, human-readable representation of time is used in our example for better readability.<br>
在这个例子中，速率限制器允许每分钟 2 次请求。通常，Linux 的时间戳会存储在日志中。不过，为了更易读，我们的例子采用了人类易读的时间表示方式。</p>
<p data-word-paragraph="116">The log is empty when a new request arrives at 1:00:01. Thus, the request is allowed.<br>
当新请求在 1：00：01 到达时，日志为空。因此，请求被允许。</p>
<p data-word-paragraph="117">A new request arrives at 1:00:30, the timestamp 1:00:30 is inserted into the log. After the insertion, the log size is 2, not larger than the allowed count. Thus, the request is allowed.<br>
新请求在 1：00：30 到达，时间戳 1：00：30入日志中。插入后，日志大小为 2，且不大于允许的计数。因此，请求被允许。</p>
<p data-word-paragraph="118">A new request arrives at 1:00:50, and the timestamp is inserted into the log. After the insertion, the log size is 3, larger than the allowed size 2. Therefore, this request is rejected even though the timestamp remains in the log.<br>
新请求于 1：00：50 到达，并将时间戳插入日志中。插入后，日志大小为3，大于允许的2。因此，即使时间戳仍保留在日志中，此请求仍被拒绝。</p>
<p data-word-paragraph="119">A new request arrives at 1:01:40. Requests in the range [1:00:40,1:01:40) are within the latest time frame, but requests sent before 1:00:40 are outdated. Two outdated timestamps, 1:00:01 and 1:00:30, are removed from the log. After the remove operation, the log size becomes 2; therefore, the request is accepted.<br>
新的请求在1：01：40到达。范围为 [1：00：40， 1：01：40 的请求在最新时间框架内，但 1：00：40 之前发送的请求已经过时。日志中删除了两个过时的时间戳，1：00：01 和 1：00：30。移除操作结束后，日志大小变为 2;因此，请求被接受。</p>
<p data-word-paragraph="120">Pros:  优点：</p>
<p data-word-paragraph="121">Rate limiting implemented by this algorithm is very accurate. In any rolling window, requests will not exceed the rate limit.<br>
该算法实现的速率限制非常准确。在任何滚动窗口中，请求都不会超过速率限制。</p>
<p data-word-paragraph="122">Cons:  缺点：</p>
<p data-word-paragraph="123">The algorithm consumes a lot of memory because even if a request is rejected, its timestamp might still be stored in memory.<br>
该算法占用大量内存，因为即使请求被拒绝，其时间戳仍可能存储在内存中。</p>
<p data-word-paragraph="124">Sliding window counter algorithm<br>
滑动窗口计数器算法</p>
<p data-word-paragraph="125">The sliding window counter algorithm is a hybrid approach that combines the fixed window counter and sliding window log. The algorithm can be implemented by two different approaches. We will explain one implementation in this section and provide reference for the other implementation at the end of the section. Figure 11 illustrates how this algorithm works.<br>
滑动窗口计数算法是一种混合方法，将固定窗口计数器和滑动窗口计数器结合起来。该算法可以通过两种不同的方法实现。我们将在本节中解释一种实现方式，并在本节末尾为另一种实现提供参考。图11展示了该算法的工作原理。</p>
<p data-word-paragraph="126">Figure 11  图11</p>
<p data-word-paragraph="127">Assume the rate limiter allows a maximum of 7 requests per minute, and there are 5 requests in the previous minute and 3 in the current minute. For a new request that arrives at a 30% position in the current minute, the number of requests in the rolling window is calculated using the following formula:<br>
假设速率限制器允许每分钟最多 7 次请求，而上一分钟内有 5 次请求，当前分钟内有 3 次请求。对于当前分钟内达到30%位置的新请求，滚动窗口内的请求数量通过以下公式计算：</p>
<p data-word-paragraph="128">Requests in current window + requests in the previous window * overlap percentage of the rolling window and previous window<br>
当前窗口中的请求 + 上一个窗口的请求 * 滚动窗口与上一个窗口重叠的百分比</p>
<p data-word-paragraph="129">Using this formula, we get 3 + 5 * 0.7% = 6.5 request. Depending on the use case, the number can either be rounded up or down. In our example, it is rounded down to 6.<br>
使用该公式，我们得到 3 + 5 * 0.7% = 6.5 请求。根据使用场景，这个数字可以向上取整或向下取整。在我们的例子中，它被向下取整为6。</p>
<p data-word-paragraph="130">Since the rate limiter allows a maximum of 7 requests per minute, the current request can go through. However, the limit will be reached after receiving one more request.<br>
由于速率限制器允许每分钟最多 7 次请求，当前请求可以通过。不过，在收到最后一个请求后，上限将达到。</p>
<p data-word-paragraph="131">Due to the space limitation, we will not discuss the other implementation here. Interested readers should refer to the reference material [9]. This algorithm is not perfect. It has pros and cons.<br>
由于篇幅有限，我们不会在这里讨论另一种实现方式。感兴趣的读者应参考参考资料[9]。这个算法并不完美。它有利有弊。</p>
<p data-word-paragraph="132">Pros  优点</p>
<p data-word-paragraph="133">It smooths out spikes in traffic because the rate is based on the average rate of the previous window.<br>
它能平滑流量峰值，因为流量是基于上一个窗口的平均流量计算的。</p>
<p data-word-paragraph="134">Memory efficient.  内存高效。</p>
<p data-word-paragraph="135">Cons  缺点</p>
<p data-word-paragraph="136">It only works for not-so-strict look back window. It is an approximation of the actual rate because it assumes requests in the previous window are evenly distributed. However, this problem may not be as bad as it seems. According to experiments done by Cloudflare [10], only 0.003% of requests are wrongly allowed or rate limited among 400 million requests.<br>
它只适用于不太严格的回望窗口。它对实际速率的近似，因为它假设前一个窗口的请求分布均匀。不过，这个问题可能没有看起来那么严重。根据 Cloudflare [10] 的实验，在 4 亿个请求中，只有 0.003% 的请求被错误允许或速率受限。</p>
<p data-word-paragraph="137">High-level architecture  高级架构</p>
<p data-word-paragraph="138">The basic idea of rate limiting algorithms is simple. At the high-level, we need a counter to keep track of how many requests are sent from the same user, IP address, etc. If the counter is larger than the limit, the request is disallowed.<br>
速率限制算法的基本思想很简单。在高层面，我们需要一个计数器来记录来自同一用户、IP 地址等的请求数量。如果计数器大于限制，请求将被拒绝。</p>
<p data-word-paragraph="139">Where shall we store counters? Using the database is not a good idea due to slowness of disk access. In-memory cache is chosen because it is fast and supports time-based expiration strategy. For instance, Redis [11] is a popular option to implement rate limiting. It is an in-memory store that offers two commands: INCR and EXPIRE.<br>
我们应该把柜台存放在哪里？由于磁盘访问速度较慢，使用数据库并不是好主意。选择内存缓存是因为它速度快且支持基于时间的过期策略。例如，Redis [11] 是一个流行的实现速率限制选项。它是一个内存存储，提供两个命令：INCR 和 EXPIRE。</p>
<p data-word-paragraph="140">INCR: It increases the stored counter by 1.<br>
INCR：它会将存储的计数器增加 1。</p>
<p data-word-paragraph="141">EXPIRE: It sets a timeout for the counter. If the timeout expires, the counter is automatically deleted.<br>
过期：它为计数器设置超时。如果超时时间到期，计数器会自动被删除。</p>
<p data-word-paragraph="142">Figure 12 shows the high-level architecture for rate limiting, and this works as follows:<br>
图 12 展示了速率限制的高级架构，其工作原理如下：</p>
<p data-word-paragraph="143">Figure 12  图12</p>
<p data-word-paragraph="144">The client sends a request to rate limiting middleware.<br>
客户端发送请求到速率限制中间件。</p>
<p data-word-paragraph="145">Rate limiting middleware fetches the counter from the corresponding bucket in Redis and checks if the limit is reached or not.<br>
速率限制中间件会从 Redis 对应的桶中获取计数器，并检查是否达到了限制。</p>
<p data-word-paragraph="146">If the limit is reached, the request is rejected.<br>
如果达到限制，请求将被拒绝。</p>
<p data-word-paragraph="147">If the limit is not reached, the request is sent to API servers. Meanwhile, the system increments the counter and saves it back to Redis.<br>
如果未达到限制，请求将发送到 API 服务器。与此同时，系统会递增计数器，并将其存回 Redis。</p>
<p data-word-paragraph="148">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="149">The high-level design in Figure 12 does not answer the following questions:<br>
图12中的高层设计未回答以下问题：</p>
<p data-word-paragraph="150">How are rate limiting rules created? Where are the rules stored?<br>
速率限制规则是如何制定的？规则存储在哪里？</p>
<p data-word-paragraph="151">How to handle requests that are rate limited?<br>
如何处理有速率限制的请求？</p>
<p data-word-paragraph="152">In this section, we will first answer the questions regarding rate limiting rules and then go over the strategies to handle rate-limited requests. Finally, we will discuss rate limiting in distributed environment, a detailed design, performance optimization and monitoring.<br>
在本节中，我们将先回答有关速率限制规则的问题，然后介绍处理速率限制请求的策略。最后，我们将讨论分布式环境中的速率限制、详细设计、性能优化和监控。</p>
<p data-word-paragraph="153">Rate limiting rules  速率限制规则</p>
<p data-word-paragraph="154">Lyft open-sourced their rate-limiting component [12]. We will peek inside of the component and look at some examples of rate limiting rules:<br>
Lyft 将其限速组件开源[12]。我们将深入组件内部，看看一些速率限制规则的示例：</p>
<p data-word-paragraph="155">domain: messaging</p>
<p data-word-paragraph="156">descriptors:</p>
<p data-word-paragraph="157">  - key: message_type</p>
<p data-word-paragraph="158">    value: marketing</p>
<p data-word-paragraph="159">    rate_limit:</p>
<p data-word-paragraph="160">      unit: day</p>
<p data-word-paragraph="161">      requests_per_unit: 5</p>
<p data-word-paragraph="162">In the above example, the system is configured to allow a maximum of 5 marketing messages per day. Here is another example:<br>
在上述示例中，系统配置为每天最多允许发送 5 条营销消息。这里还有另一个例子：</p>
<p data-word-paragraph="163">domain: auth</p>
<p data-word-paragraph="164">descriptors:</p>
<p data-word-paragraph="165">  - key: auth_type</p>
<p data-word-paragraph="166">    value: login</p>
<p data-word-paragraph="167">    rate_limit:</p>
<p data-word-paragraph="168">      unit: minute</p>
<p data-word-paragraph="169">      requests_per_unit: 5</p>
<p data-word-paragraph="170">This rule shows that clients are not allowed to login more than 5 times in 1 minute. Rules are generally written in configuration files and saved on disk.<br>
该规则显示客户端在1分钟内登录次数不得超过5次。规则通常写入配置文件并保存在磁盘上。</p>
<p data-word-paragraph="171">Exceeding the rate limit<br>
超过费率限制</p>
<p data-word-paragraph="172">In case a request is rate limited, APIs return a HTTP response code 429 (too many requests) to the client. Depending on the use cases, we may enqueue the rate-limited requests to be processed later. For example, if some orders are rate limited due to system overload, we may keep those orders to be processed later.<br>
如果请求有速率限制，API 会向客户端返回一个 HTTP 响应码 429（请求过多）。根据使用场景，我们可能会将速率限制的请求排队，以待后续处理。例如，如果某些订单因系统过载而被费率限制，我们可能会保留这些订单以待后续处理。</p>
<p data-word-paragraph="173">Rate limiter headers  速率限制器头</p>
<p data-word-paragraph="174">How does a client know whether it is being throttled? And how does a client know the number of allowed remaining requests before being throttled? The answer lies in HTTP response headers. The rate limiter returns the following HTTP headers to clients:<br>
客户端如何知道自己是否被限速？客户端如何知道允许的剩余请求数量，才会被限速？答案就在 HTTP 响应头中。速率限制器会向客户端返回以下 HTTP 头：</p>
<p data-word-paragraph="175">X-Ratelimit-Remaining: The remaining number of allowed requests within the window.</p>
<p data-word-paragraph="176">X-Ratelimit-Limit: It indicates how many calls the client can make per time window.</p>
<p data-word-paragraph="177">X-Ratelimit-Retry-After: The number of seconds to wait until you can make a request again without being throttled.</p>
<p data-word-paragraph="178">When a user has sent too many requests, a 429 too many requests error and X-Ratelimit-Retry-After header are returned to the client.<br>
当用户发送了过多请求时，会返回 429 请求过多错误和 X-Ratelimit-Retry-After 头。</p>
<p data-word-paragraph="179">Detailed design  详细设计</p>
<p data-word-paragraph="180">Figure 13 presents a detailed design of the system.<br>
图13展示了系统的详细设计。</p>
<p data-word-paragraph="181">Figure 13  图13</p>
<p data-word-paragraph="182">Rules are stored on the disk. Workers frequently pull rules from the disk and store them in the cache.<br>
规则存储在磁盘上。工作者经常从磁盘中提取规则并将其存储在缓存中。</p>
<p data-word-paragraph="183">When a client sends a request to the server, the request is sent to the rate limiter middleware first.<br>
当客户端向服务器发送请求时，请求首先会发送到速率限制器中间件。</p>
<p data-word-paragraph="184">Rate limiter middleware loads rules from the cache. It fetches counters and last request timestamp from Redis cache. Based on the response, the rate limiter decides:<br>
速率限制中间件从缓存加载规则。它从 Redis 缓存中获取计数器和最后请求时间戳。根据响应，速率限制器会决定：</p>
<p data-word-paragraph="185">if the request is not rate limited, it is forwarded to API servers.<br>
如果请求没有速率限制，则会转发到 API 服务器。</p>
<p data-word-paragraph="186">if the request is rate limited, the rate limiter returns 429 too many requests error to the client. In the meantime, the request is either dropped or forwarded to the queue.<br>
如果请求是速率限制的，速率限制器会向客户端返回 429 个请求多数错误。与此同时，请求要么被丢弃，要么转发到队列。</p>
<p data-word-paragraph="187">Rate limiter in a distributed environment<br>
分布式环境中的速率限制器</p>
<p data-word-paragraph="188">Building a rate limiter that works in a single server environment is not difficult. However, scaling the system to support multiple servers and concurrent threads is a different story. There are two challenges:<br>
构建一个在单一服务器环境中运行的速率限制器并不难。然而，要将系统扩展到支持多服务器和并发线程则是另一回事。面临两个挑战：</p>
<p data-word-paragraph="189">Race condition  比赛条件</p>
<p data-word-paragraph="190">Synchronization issue  同步问题</p>
<p data-word-paragraph="191">Race condition  比赛条件</p>
<p data-word-paragraph="192">As discussed earlier, rate limiter works as follows at the high-level:<br>
如前所述，速率限制器在高层次上的工作方式如下：</p>
<p data-word-paragraph="193">Read the counter value from Redis.<br>
读取 Redis 上的计数值。</p>
<p data-word-paragraph="194">Check if (counter + 1) exceeds the threshold.<br>
检查（ 计数器+1）是否超过阈值。</p>
<p data-word-paragraph="195">If not, increment the counter value by 1 in Redis.<br>
如果没有，就在 Redis 里把计数器数值增加 1。</p>
<p data-word-paragraph="196">Race conditions can happen in a highly concurrent environment as shown in Figure 14.<br>
竞赛条件可以在高度并发的环境中发生，如图14所示。</p>
<p data-word-paragraph="197">Figure 14  图14</p>
<p data-word-paragraph="198">Assume the counter value in Redis is 3. If two requests concurrently read the counter value before either of them writes the value back, each will increment the counter by one and write it back without checking the other thread. Both requests (threads) believe they have the correct counter value 4. However, the correct counter value should be 5.<br>
假设 Redis 中的计数器值是 3。如果两个请求同时读取计数器值，然后再写回该值，则每个请求都会将计数器增加一个，然后不检查另一线程。这两个请求（线程）都认为它们拥有正确的计数器值 4。不过，正确的计数器值应为 5。</p>
<p data-word-paragraph="199">Locks are the most obvious solution for solving race condition. However, locks will significantly slow down the system. Two strategies are commonly used to solve the problem: Lua script [13] and sorted sets data structure in Redis [8]. For readers interested in these strategies, refer to the corresponding reference materials [8] [13].<br>
锁定是解决竞态条件最明显的解决方案。然而，锁会显著拖慢系统运行速度。常用两种策略来解决该问题：Lua 脚本 [13] 和 Redis [8] 中的排序集数据结构。对于对这些策略感兴趣的读者，请参阅相应的参考资料[8][13]。</p>
<p data-word-paragraph="200">Synchronization issue  同步问题</p>
<p data-word-paragraph="201">Synchronization is another important factor to consider in a distributed environment. To support millions of users, one rate limiter server might not be enough to handle the traffic. When multiple rate limiter servers are used, synchronization is required. For example, on the left side of Figure 15, client 1 sends requests to rate limiter 1, and client 2 sends requests to rate limiter 2. As the web tier is stateless, clients can send requests to a different rate limiter as shown on the right side of Figure 15. If no synchronization happens, rate limiter 1 does not contain any data about client 2. Thus, the rate limiter cannot work properly.<br>
同步是分布式环境中另一个需要考虑的重要因素。为了支持数百万用户，一台速率限制服务器可能不足以处理流量。当使用多个速率限制服务器时，需要同步。例如，在图 15 的左侧，客户端 1 向速率限制器 1 发送请求，客户端 2 向速率限制器 2 发送请求。由于 Web 层是无状态的，客户端可以向不同的速率限制器发送请求，如图 15 右侧所示。如果没有同步发生，速率限制器 1 不包含任何关于客户端 2 的数据。因此，速率限制器无法正常工作。</p>
<p data-word-paragraph="202">Figure 15  图15</p>
<p data-word-paragraph="203">One possible solution is to use sticky sessions that allow a client to send traffic to the same rate limiter. This solution is not advisable because it is neither scalable nor flexible. A better approach is to use centralized data stores like Redis. The design is shown in Figure 16.<br>
一种可能的解决方案是使用粘性会话，允许客户端将流量发送到相同的速率限制器。这种方案并不值得采用，因为它既不具规模性，也不具灵活性。更好的做法是使用像 Redis 这样的集中式数据存储。该设计如图 16 所示。</p>
<p data-word-paragraph="204">Figure 16  图16</p>
<p data-word-paragraph="205">Performance optimization<br>
性能优化</p>
<p data-word-paragraph="206">Performance optimization is a common topic in system design interviews. We will cover two areas to improve.<br>
性能优化是系统设计面试中常见的话题。我们将涵盖两个改进领域。</p>
<p data-word-paragraph="207">First, multi-data center setup is crucial for a rate limiter because latency is high for users located far away from the data center. Most cloud service providers build many edge server locations around the world. For example, as of 5/20 2020, Cloudflare has 194 geographically distributed edge servers [14]. Traffic is automatically routed to the closest edge server to reduce latency.<br>
首先，多数据中心的配置对于速率限制器至关重要，因为距离数据中心较远的用户延迟较高。大多数云服务提供商在全球范围内建设了许多边缘服务器站点。例如，截至 2020 年 5 月 20 日，Cloudflare 拥有 194 台分布在地理上的边缘服务器[14]。流量会自动路由到最近的边缘服务器以降低延迟。</p>
<p data-word-paragraph="208">Figure 17 (Source: [10])  图17（来源：[10]）</p>
<p data-word-paragraph="209">Second, synchronize data with an eventual consistency model. If you are unclear about the eventual consistency model, refer to the “Consistency” section in the “Design a Key-value Store” chapter.<br>
其次，将数据与最终一致性模型同步。如果您对最终的一致性模型不清楚，请参阅“设计键值存储”章节中的“一致性”部分。</p>
<p data-word-paragraph="210">Monitoring  监测</p>
<p data-word-paragraph="211">After the rate limiter is put in place, it is important to gather analytics data to check whether the rate limiter is effective. Primarily, we want to make sure:<br>
在速率限制器安装完成后，收集分析数据以检查速率限制器的有效性非常重要。首先，我们希望确保：</p>
<p data-word-paragraph="212">The rate limiting algorithm is effective.<br>
速率限制算法非常有效。</p>
<p data-word-paragraph="213">The rate limiting rules are effective.<br>
速率限制规则是有效的。</p>
<p data-word-paragraph="214">For example, if rate limiting rules are too strict, many valid requests are dropped. In this case, we want to relax the rules a little bit. In another example, we notice our rate limiter becomes ineffective when there is a sudden increase in traffic like flash sales. In this scenario, we may replace the algorithm to support burst traffic. Token bucket is a good fit here.<br>
例如，如果速率限制规则过于严格，许多有效请求会被丢弃。在这种情况下，我们想稍微放宽一些规则。另一个例子是，当流量突然增加，比如闪购时，我们的速率限制器会失效。在这种情况下，我们可能会替换算法以支持突发流量。代币桶在这里很合适。</p>
<p data-word-paragraph="215">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="216">In this chapter, we discussed different algorithms of rate limiting and their pros/cons. Algorithms discussed include:<br>
在本章中，我们讨论了不同的速率限制算法及其优缺点。讨论的算法包括：</p>
<p data-word-paragraph="217">Token bucket  令牌桶</p>
<p data-word-paragraph="218">Leaking bucket  漏水的桶</p>
<p data-word-paragraph="219">Fixed window  固定窗口</p>
<p data-word-paragraph="220">Sliding window log  滑动窗口日志</p>
<p data-word-paragraph="221">Sliding window counter  推拉窗计数器</p>
<p data-word-paragraph="222">Then, we discussed the system architecture, rate limiter in a distributed environment, performance optimization and monitoring. Similar to any system design interview questions, there are additional talking points you can mention if time allows:<br>
随后，我们讨论了系统架构、分布式环境中的速率限制器、性能优化和监控。和任何系统设计面试问题类似，如果时间允许，还有其他谈话要点可以补充：</p>
<p data-word-paragraph="223">Hard vs soft rate limiting.<br>
硬速率限制与软速率限制。</p>
<p data-word-paragraph="224">Hard: The number of requests cannot exceed the threshold.<br>
困难：请求数量不能超过阈值。</p>
<p data-word-paragraph="225">Soft: Requests can exceed the threshold for a short period.<br>
软性：请求可能会在短时间内超过阈值。</p>
<p data-word-paragraph="226">Rate limiting at different levels. In this chapter, we only talked about rate limiting at the application level (HTTP: layer 7). It is possible to apply rate limiting at other layers. For example, you can apply rate limiting by IP addresses using Iptables [15] (IP: layer 3). Note: The Open Systems Interconnection model (OSI model) has 7 layers [16]: Layer 1: Physical layer, Layer 2: Data link layer, Layer 3: Network layer, Layer 4: Transport layer, Layer 5: Session layer, Layer 6: Presentation layer, Layer 7: Application layer.<br>
不同电平下的速率限制。在本章中，我们只讨论了应用层（HTTP：第 7 层）的速率限制。在其他层也可以应用速率限制。例如，您可以使用 Iptables [15]（IP：第 3 层）按 IP 地址进行速率限制。注：开放系统互联模型（OSI 模型）包含 7 层[16]：第 1 层：物理层，第 2 层：数据链路层，第 3 层：网络层，第 4 层：传输层，第 5 层：会话层，第 6 层：展示层，第 7 层：应用层。</p>
<p data-word-paragraph="227">Avoid being rate limited. Design your client with best practices:<br>
避免被速度限制。采用最佳实践设计您的客户：</p>
<p data-word-paragraph="228">Use client cache to avoid making frequent API calls.<br>
使用客户端缓存以避免频繁调用 API。</p>
<p data-word-paragraph="229">Understand the limit and do not send too many requests in a short time frame.<br>
了解限制，不要在短时间内发送过多请求。</p>
<p data-word-paragraph="230">Include code to catch exceptions or errors so your client can gracefully recover from exceptions.<br>
包含用于捕捉异常或错误的代码，以便您的客户端能够优雅地从异常中恢复。</p>
<p data-word-paragraph="231">Add sufficient back off time to retry logic.<br>
预留足够的退位时间来重试逻辑。</p>
<p data-word-paragraph="232">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="233">Reference materials  参考材料</p>
<p data-word-paragraph="234">[1] Rate-limiting strategies and techniques:<br>
[1] 速率限制策略与技术：<br>
https://cloud.google.com/solutions/rate-limiting-strategies-techniques</p>
<p data-word-paragraph="235">[2] Twitter rate limits: https://developer.twitter.com/en/docs/basics/rate-limits<br>
[2] Twitter 速率限制：https://developer.twitter.com/en/docs/basics/rate-limits</p>
<p data-word-paragraph="236">[3] Google docs usage limits: https://developers.google.com/docs/api/limits<br>
[3] Google 文档使用限制：https://developers.google.com/docs/api/limits</p>
<p data-word-paragraph="237">[4] IBM microservices: https://www.ibm.com/cloud/learn/microservices<br>
[4] IBM 微服务：https://www.ibm.com/cloud/learn/microservices</p>
<p data-word-paragraph="238">[5] Throttle API requests for better throughput:<br>
[5] 节流 API 请求以提升吞吐量：<br>
https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html</p>
<p data-word-paragraph="239">[6] Stripe rate limiters: https://stripe.com/blog/rate-limiters<br>
[6] 条纹速率限制器：https://stripe.com/blog/rate-limiters</p>
<p data-word-paragraph="240">[7] Shopify REST Admin API rate limits:<br>
[7] Shopify REST 管理员 API 速率限制：<br>
https://help.shopify.com/en/api/reference/rest-admin-api-rate-limits</p>
<p data-word-paragraph="241">[8] Better Rate Limiting With Redis Sorted Sets:<br>
[8] 通过 Redis 排序集合实现更好的速率限制：<br>
https://engineering.classdojo.com/blog/2015/02/06/rolling-rate-limiter/</p>
<p data-word-paragraph="242">[9] System Design — Rate limiter and Data modelling:<br>
[9] 系统设计——速率限制器与数据建模：<br>
https://medium.com/@saisandeepmopuri/system-design-rate-limiter-and-data-modelling-9304b0d18250</p>
<p data-word-paragraph="243">[10] How we built rate limiting capable of scaling to millions of domains:<br>
[10] 我们如何构建能够扩展到数百万域的速率限制：<br>
https://blog.cloudflare.com/counting-things-a-lot-of-different-things/</p>
<p data-word-paragraph="244">[11] Redis website: https://redis.io/<br>
[11] Redis 网站：https://redis.io/</p>
<p data-word-paragraph="245">[12] Lyft rate limiting: https://github.com/lyft/ratelimit<br>
[12] Lyft 限速：https://github.com/lyft/ratelimit</p>
<p data-word-paragraph="246">[13] Scaling your API with rate limiters:<br>
[13] 使用速率限制器扩展您的 API：<br>
https://gist.github.com/ptarjan/e38f45f2dfe601419ca3af937fff574d#request-rate-limiter</p>
<p data-word-paragraph="247">[14] What is edge computing:<br>
[14] 什么是边缘计算：<br>
https://www.cloudflare.com/learning/serverless/glossary/what-is-edge-computing/</p>
<p data-word-paragraph="248">[15] Rate Limit Requests with Iptables: https://blog.programster.org/rate-limit-requests-with-iptables<br>
[15] 带 iptables 的速率限制请求：https://blog.programster.org/rate-limit-requests-with-iptables</p>
<p data-word-paragraph="249">[16] OSI model:  [16] OSI 模型：<br>
https://en.wikipedia.org/wiki/OSI_model#Layer_architecture</p>
</div>

在网络系统里，**限流器（rate limiter）** 控制客户端或服务发出流量的速率。具体到 HTTP，限流器规定客户端在一段时间内可以发出多少次请求。一旦 API 请求数超过设定的阈值，限流器就会拦下所有超额调用。来看几个例子。
{#purpose}

- 每位用户每秒最多发 2 篇帖子。
- 同一 IP 地址每天最多创建 10 个账号。
- 同一台设备每周最多领取 5 次奖励。

这一章的设计题是实现一个限流器。动手之前，我们先看看给 API 限流有什么好处。

**防止拒绝服务（DoS）攻击耗尽资源。** [\[1\]](#ref-1) 大型科技公司对外开放的 API 几乎都有某种形式的限流。例如，Twitter 把发推数量限制在每 3 小时 300 条 [\[2\]](#ref-2)。Google 文档 API 对读请求的默认限制是每位用户每 60 秒 300 次 [\[3\]](#ref-3)。无论过量请求是有意发出的，还是无意中产生的，限流器都能拦下超额调用，防止它们造成拒绝服务。

**降低成本。** 拦下超额请求，既能减少所需的服务器数量，也能把更多资源分配给优先级高的 API。对于使用付费第三方 API 的公司，这一点尤其重要。例如，查征信、处理付款、调取健康档案等外部接口都可能按次收费。控制调用次数是降低成本的关键。

**防止服务器过载。** 机器人或用户的不当行为可能产生大量额外请求。限流器会过滤这些请求，减轻服务器的负担。

> **译注**　文中 Twitter、Google 文档等服务的限额是原书采用的示例。实际接入时请以服务商公布的现行规则为准。

## 第一步　理解问题，确定设计范围 {#scope}

限流有多种算法，各有优缺点。通过下面这段对话，面试官和候选人一起明确了要设计哪种限流器。

**候选人**　我们要设计哪种限流器？在客户端限流，还是在服务端给 API 限流？

**面试官**　问得好。我们重点讨论服务端的 API 限流器。

**候选人**　限流器依据 IP 地址、用户 ID，还是其他属性来限制 API 请求？

**面试官**　限流器要足够灵活，能支持不同的限流规则。

**候选人**　系统的规模有多大？是给初创公司用，还是给拥有大量用户的大公司用？

**面试官**　系统必须能处理大量请求。

**候选人**　系统会在分布式环境中运行吗？

**面试官**　会。

**候选人**　要把限流器做成独立服务，还是直接写进应用代码里？

**面试官**　这项设计由你决定。

**候选人**　用户的请求受到限制时，需要通知用户吗？

**面试官**　需要。

### 需求 {#requirements}

把对系统的要求归纳一下。

1. **准确限流。** 准确地拦截超额请求。
2. **低延迟。** 限流器不应拖慢 HTTP 响应。
3. **节省内存。** 尽可能少占用内存。
4. **分布式限流。** 多台服务器或多个进程可以共用限流器。
5. **异常处理。** 请求受到限制时，向用户明确说明原因。
6. **高容错性。** 即便限流器出了问题，例如某台缓存服务器下线，也不能让整个系统受到影响。

## 第二步　提出总体设计，取得共识 {#high-level}

为了把问题说清楚，我们先采用最简单的客户端与服务器通信模型。

### 限流器放在哪里？ {#placement}

直观地看，可以在客户端实现，也可以在服务端实现。

- **在客户端实现。** 只靠客户端强制限流通常不可靠。恶意用户很容易伪造客户端请求，我们也未必能控制客户端的实现。
- **在服务端实现。** 如[图 4-1](#fig-4-1)所示，限流器部署在服务端。

**图 4-1.** 在 API 服务器内部执行限流。

![在 API 服务器内部执行限流。](/design-notes/cases/ch4/fig-4-1.svg)

除了以上两种选择，还有一种做法。把限流逻辑从 API 服务器里抽出来，做成一个**限流中间件**，由它控制发往 API 的请求，见[图 4-2](#fig-4-2)。

**图 4-2.** 限流中间件位于客户端和 API 服务器之间。

![限流中间件位于客户端和 API 服务器之间。](/design-notes/cases/ch4/fig-4-2.svg)

以[图 4-3](#fig-4-3)为例，假设某个 API 每秒允许 2 次请求，一个客户端却在 1 秒内发来了 3 次请求。前两次请求会转发给 API 服务器。第三次请求会被限流中间件拦下，客户端收到 HTTP 状态码 **429**，表示用户发送的请求过多。

**图 4-3.** 一秒内前两次请求通过，第三次请求收到 HTTP 429。

![一秒内前两次请求通过，第三次请求收到 HTTP 429。](/design-notes/cases/ch4/fig-4-3.svg)

随着云上微服务 [\[4\]](#ref-4) 的普及，限流通常由一个叫作 **API 网关** 的组件来实现。全托管的 API 网关服务可以提供限流、SSL 终止、身份验证、IP 白名单和静态内容分发等功能。眼下只要知道 API 网关是一种支持限流的中间件就够了。

那么，究竟该在服务端的应用里实现限流，还是交给网关？没有放之四海而皆准的答案，要看公司现有的技术栈、工程资源、优先事项和目标等。以下几点可供参考。

- 评估当前的技术栈，包括编程语言、缓存服务等。先确认用现有语言能否在服务端高效地实现限流。
- 根据业务需求确定限流算法。全部由服务端自行实现时，你可以完全掌控算法。选用第三方网关，可选的算法可能有限。
- 如果已经采用微服务架构，也已经在用 API 网关做身份验证、检查 IP 白名单等，就可以把限流功能加到网关上。
- 自建限流服务需要时间。如果工程资源不够，商用 API 网关是更好的选择。

### 限流算法 {#algorithms}

实现限流的算法有很多，各有特点。尽管本章的重点不在算法上，了解它们的大致原理，仍有助于我们根据使用场景选择一种算法，或把几种算法组合起来。常用的有以下五种。

- [令牌桶](#token-bucket)
- [漏桶](#leaky-bucket)
- [固定窗口计数器](#fixed-window)
- [滑动窗口日志](#sliding-log)
- [滑动窗口计数器](#sliding-counter)

### 令牌桶算法 {#token-bucket}

令牌桶（token bucket）算法简单易懂，许多互联网公司用它来限流。亚马逊 [\[5\]](#ref-5) 和 Stripe [\[6\]](#ref-6) 都用这种算法限制 API 请求的速率。

令牌桶的工作原理如下。桶的容量事先给定，系统按照预设速率定期往桶里放令牌。桶满了就不再放入。[图 4-4](#fig-4-4)中的桶最多装 4 个令牌，每秒补充 2 个。桶满以后，多出来的令牌就溢出了。

**图 4-4.** 桶里最多保留 4 个令牌，每秒补充 2 个，多出的令牌不累积。

![桶里最多保留 4 个令牌，每秒补充 2 个，多出的令牌不累积。](/design-notes/cases/ch4/fig-4-4.svg)

每个请求消耗一个令牌。请求到达时，先检查桶里有没有足够的令牌。[图 4-5](#fig-4-5)展示了接下来的处理过程。

- 令牌足够，就为每个请求取走一个令牌，放行请求。
- 令牌不足，就丢弃请求。

**图 4-5.** 请求必须拿到一个令牌才能继续向后转发。

![请求必须拿到一个令牌才能继续向后转发。](/design-notes/cases/ch4/fig-4-5.svg)

[图 4-6](#fig-4-6)把令牌的消耗、补充和限流判断放在一起展示。这个例子中，桶的容量为 4，每分钟补充 4 个令牌。

**图 4-6.** 前两批请求用完了 4 个令牌。1\:00\:20 的请求被拒绝，1\:01\:00 再补充 4 个令牌。

![前两批请求用完了 4 个令牌。1\:00\:20 的请求被拒绝，1\:01\:00 再补充 4 个令牌。](/design-notes/cases/ch4/fig-4-6.svg)

令牌桶有两个参数。

- **桶容量（bucket size）** 决定桶里最多能存多少个令牌。
- **令牌补充速率（refill rate）** 表示每秒向桶里放入多少个令牌。

需要多少个桶？这取决于限流规则。举几个例子。

- 不同的 API 端点通常要用不同的桶。假设每位用户每秒最多发 1 篇帖子，每天最多加 150 位好友，每秒最多给 5 篇帖子点赞，那么每位用户需要 3 个桶。
- 按 IP 地址限流时，每个 IP 地址需要一个桶。
- 如果整个系统每秒最多允许 10,000 次请求，就可以让所有请求共用一个全局桶。

**优点**

- 算法容易实现。
- 占用内存少。
- 允许短时间的突发流量。只要桶里还有令牌，请求就能通过。

**缺点**

桶容量和令牌补充速率这两个参数都需要调节，要把两者搭配好并不容易。

### 漏桶算法 {#leaky-bucket}

漏桶（leaking bucket）与令牌桶很相似，主要区别在于漏桶以固定速率处理请求。它通常用一个先进先出（FIFO）队列来实现。

1. 请求到达时，先检查队列满了没有。如果没满，就把请求放进队列。
2. 队列已满，就丢弃请求。
3. 系统每隔固定的时间从队列里取出请求进行处理。

[图 4-7](#fig-4-7)展示了这个过程。

**图 4-7.** 队列接收等待处理的请求，系统按固定速率取出请求。队列满时，新请求被丢弃。

![队列接收等待处理的请求，系统按固定速率取出请求。队列满时，新请求被丢弃。](/design-notes/cases/ch4/fig-4-7.svg)

漏桶也有两个参数。

- **桶容量** 就是队列容量，决定能容纳多少个等待处理的请求。
- **流出速率（outflow rate）** 决定单位时间内能处理多少个请求，通常按秒计。

电商公司 Shopify 使用漏桶算法限流 [\[7\]](#ref-7)。

**优点**

- 队列的容量有限，内存开销小。
- 请求按固定速率处理，适合需要稳定输出速率的场景。

**缺点**

- 突发流量可能让先到的请求占满队列。如果这些请求来不及处理，新到的请求就会受到限制。
- 两个参数都需要调整，调到合适的值并不容易。

### 固定窗口计数器算法 {#fixed-window}

固定窗口计数器（fixed window counter）的工作方式如下。

1. 把时间轴切成长度相同的窗口，每个窗口配一个计数器。
2. 每来一次请求，计数器就加 1。
3. 计数器一旦达到预设阈值，就丢弃后续的新请求，直到下一个窗口开始。

看一个具体例子。[图 4-8](#fig-4-8)以 1 秒为单位，系统每秒最多允许 3 次请求。在每个 1 秒的窗口里，超过 3 次的部分都会被丢弃。

**图 4-8.** 五个窗口分别收到 3、6、4、2、5 次请求。带叉号的方块表示被限流的请求。

![五个窗口分别收到 3、6、4、2、5 次请求。带叉号的方块表示被限流的请求。](/design-notes/cases/ch4/fig-4-8.svg)

这个算法有个突出的问题。流量如果集中在两个窗口交界处，实际放行的请求数可能超过配额。来看[图 4-9](#fig-4-9)。

**图 4-9.** 以整分钟为界，两边各放行 5 次。把观察区间向后移半分钟，就能看到 10 次请求。

![以整分钟为界，两边各放行 5 次。把观察区间向后移半分钟，就能看到 10 次请求。](/design-notes/cases/ch4/fig-4-9.svg)

系统每分钟最多允许 5 次请求，为了便于人们理解，每到整分钟配额就重置一次。2:00:00 到 2:01:00 有 5 次请求，2:01:00 到 2:02:00 又有 5 次。只看 **2:00:30 到 2:01:30** 这一分钟，竟然有 10 次请求通过，是规定上限的两倍。

**优点**

- 占用内存少。
- 容易理解。
- 在单位时间窗口结束时重置配额，正好符合某些业务需求。

**缺点**

流量在窗口交界处突然增大时，可能会放行超过配额的请求。

### 滑动窗口日志算法 {#sliding-log}

前面说过，固定窗口计数器在窗口交界处可能放过太多请求。滑动窗口日志（sliding window log）算法解决了这个问题。具体做法如下。

1. 记录每次请求的时间戳。时间戳通常保存在缓存里，例如 Redis 的有序集合 [\[8\]](#ref-8)。
2. 新请求到达时，删除所有过期时间戳。凡是早于当前窗口起点的时间戳，都已过期。
3. 把新请求的时间戳加入日志。
4. 如果日志条数小于或等于允许的请求数，就接受请求。否则拒绝。

结合[图 4-10](#fig-4-10)来看一个例子。

**图 4-10.** 每分钟允许 2 次请求。第三次请求被拒绝，但它的时间戳仍然留在日志里。

![每分钟允许 2 次请求。第三次请求被拒绝，但它的时间戳仍然留在日志里。](/design-notes/cases/ch4/fig-4-10.svg)

这个例子中，限流器每分钟允许 2 次请求。日志里通常存的是 Linux 时间戳，图中为了便于阅读，换成了时、分、秒。

1. **1:00:01**　请求到达时，日志为空。记下这次请求，放行。
2. **1:00:30**　新请求到达，把 1:00:30 写入日志。现在日志有 2 条记录，没有超过上限，放行。
3. **1:00:50**　写入这次请求的时间戳后，日志里有 3 条记录，超过上限 2。拒绝这次请求，但保留它的时间戳。
4. **1:01:40**　新请求到达。最近一分钟内的历史请求落在 `[1:00:40, 1:01:40)` 中，早于 1:00:40 的请求都已过期。删掉 1:00:01 和 1:00:30 两条记录，再计入这次请求，日志里只剩下 1:00:50 和 1:01:40 两条记录，因此放行。

**优点**

限流非常精确。无论怎样移动观察窗口，窗口内通过的请求数都不会超过上限。

**缺点**

内存开销大。即使请求被拒绝，它的时间戳也可能继续占用内存。

### 滑动窗口计数器算法 {#sliding-counter}

滑动窗口计数器（sliding window counter）结合了固定窗口计数器和滑动窗口日志的思路。它有两种实现方式，这里介绍其中一种，另一种的参考资料放在本节末尾。[图 4-11](#fig-4-11)展示了算法原理。

**图 4-11.** 当前分钟已过去 30\%，最近一分钟还覆盖了上一分钟的 70\%。原图右上角标出的限额与正文不同。

![当前分钟已过去 30\%，最近一分钟还覆盖了上一分钟的 70\%。原图右上角标出的限额与正文不同。](/design-notes/cases/ch4/fig-4-11.svg)

假设限流器每分钟最多允许 7 次请求，上一分钟有 5 次，当前分钟已有 3 次。在当前分钟刚过去 30% 时，又来了一个请求。要估算最近一分钟内已有的请求数，可以这样算。

> 滚动窗口内的请求数 ≈ 当前窗口的请求数 ＋ 上一窗口的请求数 × 滚动窗口与上一窗口重叠的比例

代入数据得到 **3 + 5 × 0.7 = 6.5**。根据使用场景，可以向上或向下取整。这里向下取整，得到 6。

每分钟允许 7 次请求，所以这次请求可以通过。把这一次也算上，就达到了上限。

> **译注**　英文原文把算式写成了 `3 + 5 × 0.7% = 6.5`。图中重叠比例是 70%，即 0.7，正文据此更正。原图标的是每分钟 5 次，文字算例用的是每分钟 7 次。两者限额不同，以上放行结论按文字算例推导。

限于篇幅，这里不展开另一种实现，感兴趣的读者可以查阅文献 [\[9\]](#ref-9)。这种算法也有优缺点。

**优点**

- 计算时用到了上一窗口的平均速率，有助于平滑突发流量。
- 占用内存少。

**缺点**

它假定请求在上一窗口内均匀分布，因此只能估算实际速率，适合对回看窗口精度要求没那么严格的场景。不过，实际误差可能没有想象中那么大。Cloudflare 的一项实验 [\[10\]](#ref-10) 显示，在 4 亿次请求中，误放或误限的请求只占 0.003%。

### 总体架构 {#architecture}

从总体上看，限流算法的思路很简单。用计数器跟踪同一用户、同一 IP 地址等发来了多少次请求。如果计入这次请求后会超过上限，就拒绝它。

计数器放在哪里？磁盘访问慢，把计数器放在需要频繁访问磁盘的数据库里并不合适。内存缓存速度快，还支持按时间过期，因而成为这里的选择。常用的 Redis [\[11\]](#ref-11) 是一种内存存储，它提供了两条有用的命令。

- `INCR` 把存储的计数值加 1。
- `EXPIRE` 给计数器设置过期时间，到期后自动删除。

[图 4-12](#fig-4-12)展示了限流系统的总体架构。

**图 4-12.** 限流中间件从 Redis 读取计数，决定是否把请求转发给 API 服务器。

![限流中间件从 Redis 读取计数，决定是否把请求转发给 API 服务器。](/design-notes/cases/ch4/fig-4-12.svg)

1. 客户端向限流中间件发送请求。
2. 限流中间件从 Redis 中取出相应桶的计数器，检查是否已经达到上限。
3. 达到上限，拒绝请求。
4. 还没达到上限，就把请求发给 API 服务器。同时，系统把计数值加 1，存回 Redis。

## 第三步　深入设计 {#deep-dive}

[图 4-12](#fig-4-12)中的总体设计还有两个问题没有回答。

- 限流规则怎样制定？存在哪里？
- 被限流的请求该怎么处理？

我们先回答关于规则的问题，再讨论处理受限请求的策略，然后看详细设计、分布式环境中的限流、性能优化和监控。

### 限流规则 {#rules}

Lyft 开源了自己的限流组件 [\[12\]](#ref-12)。我们来看看其中的几条规则。

```yaml
domain: messaging
descriptors:
  - key: message_type
    value: marketing
    rate_limit:
      unit: day
      requests_per_unit: 5
```

这个配置规定每天最多发送 5 条营销消息。再看一个例子。

```yaml
domain: auth
descriptors:
  - key: auth_type
    value: login
    rate_limit:
      unit: minute
      requests_per_unit: 5
```

这条规则规定客户端在 1 分钟内最多登录 5 次。规则通常写在配置文件里，保存在磁盘上。

### 超出限额后怎么办？ {#exceeded}

请求被限流时，API 向客户端返回 HTTP 状态码 **429（Too Many Requests，请求过多）**。视具体场景而定，也可以把受限请求放进队列，稍后处理。例如，系统过载导致部分订单受到限流时，可以把这些订单保留下来，等稍后再处理。

### 限流响应头 {#headers}

客户端怎么知道自己受到了限流？还没触发限流时，又怎么知道还剩多少次调用机会？答案就在 HTTP 响应头里。本例中的限流器会向客户端返回以下字段。

- `X-Ratelimit-Remaining`　当前窗口内还能发起多少次请求。
- `X-Ratelimit-Limit`　客户端在每个时间窗口内一共可以调用多少次。
- `X-Ratelimit-Retry-After`　需要等待多少秒，才能再次发起请求而不被限流。

用户发送的请求过多时，客户端会收到 429 错误和 `X-Ratelimit-Retry-After` 响应头。

### 详细设计 {#detailed-design}

[图 4-13](#fig-4-13)给出了系统的详细设计。

**图 4-13.** 工作进程更新规则缓存。中间件结合规则和 Redis 中的请求记录，决定放行、丢弃或排队。

![工作进程更新规则缓存。中间件结合规则和 Redis 中的请求记录，决定放行、丢弃或排队。](/design-notes/cases/ch4/fig-4-13.svg)

1. 规则保存在磁盘上。工作进程频繁地从磁盘拉取规则，放入缓存。
2. 客户端向服务器发出请求时，请求先到达限流中间件。
3. 中间件从缓存中加载规则，再从 Redis 缓存里取出计数器和上一次请求的时间戳。限流器根据这些结果作出决定。
   - 如果请求没有受到限制，就转发给 API 服务器。
   - 如果请求受到限制，就向客户端返回 429 错误。与此同时，系统会丢弃该请求，或者把它转发到队列。

### 分布式环境中的限流器 {#distributed}

在一台服务器上实现限流器并不难。要扩展到多台服务器，让多个线程并发工作，就要面对两个难题。

- 竞态条件（race condition）
- 同步问题（synchronization issue）

### 竞态条件 {#race}

回顾一下限流器的大致工作步骤。

1. 从 Redis 读取计数值。
2. 检查 `counter + 1` 是否超过阈值。
3. 如果没有超过，就把 Redis 中的计数值加 1。

在高并发环境里，可能发生[图 4-14](#fig-4-14)所示的竞态条件。

**图 4-14.** 两个请求先后读到 3，各自算出 4 并写回，结果少记了一次请求。

![两个请求先后读到 3，各自算出 4 并写回，结果少记了一次请求。](/design-notes/cases/ch4/fig-4-14.svg)

假设 Redis 里的计数值为 3。两个请求并发执行，在任一请求写回之前，双方都已经读到了旧值。两个线程各自把读到的值加 1，然后写回，谁也没有检查另一个线程做了什么。它们都认为自己得到了正确的结果 4。实际上，正确的计数值应该是 **5**。

最容易想到的办法是加锁，但锁会明显拖慢系统。另有两种常用方案，一种是 Lua 脚本 [\[13\]](#ref-13)，另一种使用 Redis 的有序集合 [\[8\]](#ref-8)。具体实现可以参阅文献 [\[8\]](#ref-8) [\[13\]](#ref-13)。

> **译注**　图中演示的是把读取、计算、写回拆开后发生的覆盖。Redis 的单条 `INCR` 本身是原子操作。实现限流时，还要考虑怎样把检查额度和更新计数放在一起执行。单独选用有序集合也不能保证多条命令整体原子执行。

### 同步问题 {#synchronization}

分布式环境里的另一个重要问题是同步。要服务数百万用户，一台限流服务器可能吃不下所有流量。用上多台限流服务器后，它们就需要同步状态。

看[图 4-15](#fig-4-15)左侧，客户端 1 把请求发给限流器 1，客户端 2 把请求发给限流器 2。Web 层是无状态的，所以下一次请求可能发给另一台限流器，如图右侧所示。如果没有同步，限流器 1 对客户端 2 此前的请求一无所知，限流就无法正常工作。

**图 4-15.** 同一客户端的下一次请求，可能被路由到另一台限流器。

![同一客户端的下一次请求，可能被路由到另一台限流器。](/design-notes/cases/ch4/fig-4-15.svg)

一种办法是使用粘性会话，让同一客户端的流量始终发往同一台限流器。这种做法缺乏灵活性，扩展起来也不方便。更好的办法是使用 Redis 这样的集中式数据存储，如[图 4-16](#fig-4-16)所示。

**图 4-16.** 两台限流器查询同一份 Redis 数据，客户端换一台限流器后仍能查到此前的用量。

![两台限流器查询同一份 Redis 数据，客户端换一台限流器后仍能查到此前的用量。](/design-notes/cases/ch4/fig-4-16.svg)

### 性能优化 {#performance}

系统设计面试经常谈到性能优化。这里介绍两个可以改进的地方。

第一，**部署多个数据中心。** 用户离数据中心越远，延迟就越高，因此多数据中心部署对限流器很重要。大多数云服务商在世界各地部署了许多边缘服务器。例如，截至 2020 年 5 月 20 日，Cloudflare 在不同地理位置部署了 194 台边缘服务器 [\[14\]](#ref-14)。系统自动把流量路由到离用户最近的边缘服务器，以降低延迟，见[图 4-17](#fig-4-17) [\[10\]](#ref-10)。

**图 4-17.** 用户的请求就近送到边缘服务器。示意图据原书所引文献 \[10\] 重绘。

![用户的请求就近送到边缘服务器。示意图据原书所引文献 \[10\] 重绘。](/design-notes/cases/ch4/fig-4-17.svg)

第二，**采用最终一致性模型同步数据。** 如果你还不熟悉这个模型，可以参阅《设计键值存储》一章的“一致性”小节。

### 监控 {#monitoring}

限流器投入使用后，要收集数据，检查它有没有起到预期的作用。我们主要关心两件事。

- 限流算法是否有效？
- 限流规则是否有效？

例如，规则过严会导致大量正常请求被丢弃。这时可以适当放宽规则。再比如，秒杀活动使流量突然上升，现有限流器在这种情况下表现不佳。这时可以考虑换一种能够容纳突发流量的算法，令牌桶就很适合。

## 第四步　收尾 {#wrap-up}

本章讨论了五种限流算法及其优缺点，包括令牌桶、漏桶、固定窗口、滑动窗口日志和滑动窗口计数器。随后，我们讨论了系统架构、分布式环境中的限流器、性能优化和监控。和其他系统设计面试题一样，如果时间允许，还可以谈谈以下话题。

### 硬限流与软限流 {#hard-soft}

- **硬限流（hard rate limiting）** 请求数不能超过阈值。
- **软限流（soft rate limiting）** 允许请求数在短时间内超过阈值。

### 在不同层次上限流 {#layers}

到目前为止，我们只讨论了应用层的限流，即第 7 层的 HTTP。其他层也能限流，例如用 iptables [\[15\]](#ref-15) 按 IP 地址限流，IP 位于第 3 层。

开放系统互连模型（OSI 模型）共有七层 [\[16\]](#ref-16)。从第 1 层到第 7 层依次为物理层、数据链路层、网络层、传输层、会话层、表示层和应用层。

### 客户端怎样减少触发限流的机会？ {#client}

- 使用客户端缓存，减少频繁的 API 调用。
- 弄清限额，避免在短时间内发送过多请求。
- 在代码里捕获异常或错误，让客户端能从异常中平稳恢复。
- 在重试逻辑里留出足够的退避时间。

恭喜你读到这里！给自己一点掌声吧，干得好！

## 参考资料 {#references}

**[1]** [Rate-limiting strategies and techniques](https://cloud.google.com/solutions/rate-limiting-strategies-techniques)
{#ref-1 .case-source}

**[2]** [Twitter rate limits](https://developer.twitter.com/en/docs/basics/rate-limits)
{#ref-2 .case-source}

**[3]** [Google docs usage limits](https://developers.google.com/docs/api/limits)
{#ref-3 .case-source}

**[4]** [IBM microservices](https://www.ibm.com/cloud/learn/microservices)
{#ref-4 .case-source}

**[5]** [Throttle API requests for better throughput](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)
{#ref-5 .case-source}

**[6]** [Stripe rate limiters](https://stripe.com/blog/rate-limiters)
{#ref-6 .case-source}

**[7]** [Shopify REST Admin API rate limits](https://help.shopify.com/en/api/reference/rest-admin-api-rate-limits)
{#ref-7 .case-source}

**[8]** [Better Rate Limiting With Redis Sorted Sets](https://engineering.classdojo.com/blog/2015/02/06/rolling-rate-limiter/)
{#ref-8 .case-source}

**[9]** [System Design — Rate limiter and Data modelling](https://medium.com/@saisandeepmopuri/system-design-rate-limiter-and-data-modelling-9304b0d18250)
{#ref-9 .case-source}

**[10]** [How we built rate limiting capable of scaling to millions of domains](https://blog.cloudflare.com/counting-things-a-lot-of-different-things/)
{#ref-10 .case-source}

**[11]** [Redis website](https://redis.io/)
{#ref-11 .case-source}

**[12]** [Lyft rate limiting](https://github.com/lyft/ratelimit)
{#ref-12 .case-source}

**[13]** [Scaling your API with rate limiters](https://gist.github.com/ptarjan/e38f45f2dfe601419ca3af937fff574d#request-rate-limiter)
{#ref-13 .case-source}

**[14]** [What is edge computing](https://www.cloudflare.com/learning/serverless/glossary/what-is-edge-computing/)
{#ref-14 .case-source}

**[15]** [Rate Limit Requests with Iptables](https://blog.programster.org/rate-limit-requests-with-iptables)
{#ref-15 .case-source}

**[16]** [OSI model](https://en.wikipedia.org/wiki/OSI_model#Layer_architecture)
{#ref-16 .case-source}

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
