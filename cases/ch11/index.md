# 第 11 章 · 设计新闻动态系统
[ByteByteGo · Design A News Feed System](https://bytebytego.com/courses/system-design-interview/design-a-news-feed-system)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A News Feed System<br>
设计新闻推送系统</p>
<p data-word-paragraph="2">In this chapter, you are asked to design a news feed system. What is news feed? According to the Facebook help page, “News feed is the constantly updating list of stories in the middle of your home page. News Feed includes status updates, photos, videos, links, app activity, and likes from people, pages, and groups that you follow on Facebook” [1]. This is a popular interview question. Similar questions commonly asked are to: design Facebook news feed, Instagram feed, Twitter timeline, etc.<br>
在本章中，你被要求设计一个新闻推送系统。什么是新闻推送？根据 Facebook 帮助页面的介绍，“新闻推送是你首页中间不断更新的新闻列表。新闻推送包括状态更新、照片、视频、链接、应用活动，以及你在 Facebook 上关注的人物、页面和群组的点赞“[1]。这是一个很受欢迎的面试问题。常见问题包括：设计 Facebook 新闻动态、Instagram 动态、Twitter 时间线等。</p>
<p data-word-paragraph="3">Figure 1  图1</p>
<p data-word-paragraph="4">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="5">The first set of clarification questions are to understand what the interviewer has in mind when she asks you to design a news feed system. At the very least, you should figure out what features to support. Here is an example of candidate-interviewer interaction:<br>
第一组澄清问题是了解面试官在请你设计新闻推送系统时心里想表达什么。至少，你应该弄清楚需要支持哪些功能。以下是候选人与面试官互动的一个示例：</p>
<p data-word-paragraph="6">Candidate: Is this a mobile app? Or a web app? Or both?<br>
候选人：这是移动应用吗？或者网页应用？还是两者都有？<br>
Interviewer: Both<br>
采访者 ：两者</p>
<p data-word-paragraph="7">Candidate: What are the important features?<br>
候选人 ：有哪些重要特征？<br>
Interview: A user can publish a post and see her friends’ posts on the news feed page.<br>
采访： 用户可以发布帖子，并在新闻推送页面查看好友的帖子。</p>
<p data-word-paragraph="8">Candidate: Is the news feed sorted by reverse chronological order or any particular order such as topic scores? For instance, posts from your close friends have higher scores.<br>
候选人 ：新闻推送是按倒时间顺序排序，还是按主题分数等特定顺序排列？例如，你亲密朋友的帖子得分更高。<br>
Interviewer: To keep things simple, let us assume the feed is sorted by reverse chronological order.<br>
采访者 ：为了简化起见，我们假设信息流是按倒序时间排序的。</p>
<p data-word-paragraph="9">Candidate: How many friends can a user have?<br>
候选人：用户最多能有多少个朋友？<br>
Interviewer: 5000<br>
采访者：5000</p>
<p data-word-paragraph="10">Candidate: What is the traffic volume?<br>
候选人 ：流量是多少？<br>
Interviewer: 10 million DAU<br>
采访者 ：1000 万 DAU</p>
<p data-word-paragraph="11">Candidate: Can feed contain images, videos, or just text?<br>
候选人 ：信息流可以包含图片、视频，还是仅包含文本？<br>
Interviewer: It can contain media files, including both images and videos.<br>
采访者 ：它可以包含媒体文件，包括图片和视频。</p>
<p data-word-paragraph="12">Now you have gathered the requirements, we focus on designing the system.<br>
既然你已经收集了需求，我们就专注于系统的设计。</p>
<p data-word-paragraph="13">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="14">The design is divided into two flows: feed publishing and news feed building.<br>
设计分为两个流程：信息流发布和新闻信息流构建。</p>
<p data-word-paragraph="15">Feed publishing: when a user publishes a post, corresponding data is written into cache and database. A post is populated to her friends’ news feed.<br>
订阅发布：当用户发布帖子时，相应数据会写入缓存和数据库。一条帖子被刷新到她朋友的动态消息里。</p>
<p data-word-paragraph="16">Newsfeed building: for simplicity, let us assume the news feed is built by aggregating friends’ posts in reverse chronological order.<br>
动态消息构建：为了简化起见，我们假设新闻动态是通过按倒时间顺序将朋友的帖子汇总而成。</p>
<p data-word-paragraph="17">Newsfeed APIs  新闻源 API</p>
<p data-word-paragraph="18">The news feed APIs are the primary ways for clients to communicate with servers. Those APIs are HTTP based that allow clients to perform actions, which include posting a status, retrieving news feed, adding friends, etc. We discuss two most important APIs: feed publishing API and news feed retrieval API.<br>
新闻源 API 是客户端与服务器通信的主要方式。这些 API 基于 HTTP，允许客户端执行操作，包括发布状态、获取新闻推送、添加好友等。我们讨论两个最重要的 API：信息流发布 API 和新闻信息源检索 API。</p>
<p data-word-paragraph="19">Feed publishing API  订阅发布 API</p>
<p data-word-paragraph="20">To publish a post, a HTTP POST request will be sent to the server. The API is shown below:<br>
要发布帖子，将向服务器发送一个 HTTP POST 请求。API 如下所示：</p>
<p data-word-paragraph="21">POST /v1/me/feed</p>
<p data-word-paragraph="22">Params:  参数：</p>
<p data-word-paragraph="23">content: content is the text of the post.<br>
内容：内容是帖子的文本。</p>
<p data-word-paragraph="24">auth_token: it is used to authenticate API requests.<br>
auth_token：它用于验证 API 请求。</p>
<p data-word-paragraph="25">Newsfeed retrieval API  Newsfeed 检索 API</p>
<p data-word-paragraph="26">The API to retrieve news feed is shown below:<br>
用于检索新闻源的 API 如下所示：</p>
<p data-word-paragraph="27">GET /v1/me/feed  获取 /v1/me/feed</p>
<p data-word-paragraph="28">Params:  参数：</p>
<p data-word-paragraph="29">auth_token: it is used to authenticate API requests.<br>
auth_token：它用于验证 API 请求。</p>
<p data-word-paragraph="30">Feed publishing  订阅发布</p>
<p data-word-paragraph="31">Figure 2 shows the high-level design of the feed publishing flow.<br>
图2展示了订阅发布流程的宏观设计。</p>
<p data-word-paragraph="32">Figure 2  图2</p>
<p data-word-paragraph="33">User: a user can view news feeds on a browser or mobile app. A user makes a post with content “Hello” through API:<br>
用户：用户可以在浏览器或移动应用上查看新闻推送。用户通过 API 发布了内容为“Hello”的帖子：</p>
<p data-word-paragraph="34">/v1/me/feed?content=Hello&amp;auth_token={auth_token}<br>
/v1/me/feed？content=Hello&amp;auth_token={auth_token}</p>
<p data-word-paragraph="35">Load balancer: distribute traffic to web servers.<br>
负载均衡器：将流量分配到 Web 服务器。</p>
<p data-word-paragraph="36">Web servers: web servers redirect traffic to different internal services.<br>
Web 服务器：Web 服务器将流量重定向到不同的内部服务。</p>
<p data-word-paragraph="37">Post service: persist post in the database and cache.<br>
POST 服务：将 post 持久化到数据库和缓存中。</p>
<p data-word-paragraph="38">Fanout service: push new content to friends’ news feed. Newsfeed data is stored in the cache for fast retrieval.<br>
Fanout 服务：向朋友的动态推送新内容。新闻推送数据被存储在缓存中，以便快速检索。</p>
<p data-word-paragraph="39">Notification service: inform friends that new content is available and send out push notifications.<br>
通知服务：通知朋友新内容可用并发送推送通知。</p>
<p data-word-paragraph="40">Newsfeed building  新闻推送构建</p>
<p data-word-paragraph="41">In this section, we discuss how news feed is built behind the scenes. Figure 3 shows the high-level design:<br>
在本节中，我们将讨论新闻推送在幕后是如何构建的。图3展示了高层设计：</p>
<p data-word-paragraph="42">Figure 3  图3</p>
<p data-word-paragraph="43">User: a user sends a request to retrieve her news feed. The request looks like this: /v1/me/feed.<br>
用户：用户发送请求以获取她的新闻源。请求内容如下：/v1/me/feed。</p>
<p data-word-paragraph="44">Load balancer: load balancer redirects traffic to web servers.<br>
负载均衡器：负载均衡器将流量重定向到 Web 服务器。</p>
<p data-word-paragraph="45">Web servers: web servers route requests to newsfeed service.<br>
Web 服务器：Web 服务器将请求路由到新闻源服务。</p>
<p data-word-paragraph="46">Newsfeed service: news feed service fetches news feed from the cache.<br>
新闻源服务：新闻源服务从缓存中获取新闻源。</p>
<p data-word-paragraph="47">Newsfeed cache: store news feed IDs needed to render the news feed.<br>
新闻源缓存：用于渲染新闻源所需的商店新闻源 ID。</p>
<p data-word-paragraph="48">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="49">The high-level design briefly covered two flows: feed publishing and news feed building. Here, we discuss those topics in more depth.<br>
高层设计简要涵盖了两个流程：新闻发布和新闻推送构建。在这里，我们将更深入地讨论这些话题。</p>
<p data-word-paragraph="50">Feed publishing deep dive<br>
订阅发布深度分析</p>
<p data-word-paragraph="51">Figure 4 outlines the detailed design for feed publishing. We have discussed most of components in high-level design, and we will focus on two components: web servers and fanout service.<br>
图 4 概述了订阅源发布的详细设计。我们已经讨论了高层设计中的大部分组件，接下来将重点关注两个组件：Web 服务器和 Fanout 服务。</p>
<p data-word-paragraph="52">Figure 4  图4</p>
<p data-word-paragraph="53">Web servers  Web 服务器</p>
<p data-word-paragraph="54">Besides communicating with clients, web servers enforce authentication and rate-limiting. Only users signed in with valid auth_token are allowed to make posts. The system limits the number of posts a user can make within a certain period, vital to prevent spam and abusive content.<br>
除了与客户端通信外，Web 服务器还执行身份验证和速率限制。只有使用有效 auth_token 登录的用户才被允许发帖。该系统限制用户在一定时间内发布的帖子数量，这对于防止垃圾信息和辱骂内容至关重要。</p>
<p data-word-paragraph="55">Fanout service  Fanout 服务</p>
<p data-word-paragraph="56">Fanout is the process of delivering a post to all friends. Two types of fanout models are: fanout on write (also called push model) and fanout on read (also called pull model). Both models have pros and cons. We explain their workflows and explore the best approach to support our system.<br>
Fanout 是向所有朋友发送帖子的过程。扇出模型有两种类型：写入扇出（也称为推送模型）和读出扇出（也称为拉取模型）。这两种型号各有优缺点。我们会解释他们的工作流程，并探索支持我们系统的最佳方式。</p>
<p data-word-paragraph="57">Fanout on write. With this approach, news feed is pre-computed during write time. A new post is delivered to friends’ cache immediately after it is published.<br>
写入时用 Fanout 进行。 采用这种方法，新闻推送在写入时就已提前计算。新帖子发布后会立即被送到好友缓存中。</p>
<p data-word-paragraph="58">Pros:  优点：</p>
<p data-word-paragraph="59">The news feed is generated in real-time and can be pushed to friends immediately.<br>
新闻推送实时生成，可以立即推送给朋友。</p>
<p data-word-paragraph="60">Fetching news feed is fast because the news feed is pre-computed during write time.<br>
获取新闻源之所以快速，是因为新闻源在写入时已预先计算好。</p>
<p data-word-paragraph="61">Cons:  缺点：</p>
<p data-word-paragraph="62">If a user has many friends, fetching the friend list and generating news feeds for all of them are slow and time consuming. It is called hotkey problem.<br>
如果用户有很多朋友，获取好友列表并为所有人生成新闻推送既慢又耗时。这叫做快捷键问题。</p>
<p data-word-paragraph="63">For inactive users or those rarely log in, pre-computing news feeds waste computing resources.<br>
对于不活跃的用户或很少登录的用户来说，预先计算新闻推送会浪费计算资源。</p>
<p data-word-paragraph="64">Fanout on read. The news feed is generated during read time. This is an on-demand model. Recent posts are pulled when a user loads her home page.<br>
已读 ，已读。新闻推送在阅读时间内生成。这是一个按需模式。当用户加载主页时，最近的帖子会被拉取。</p>
<p data-word-paragraph="65">Pros:  优点：</p>
<p data-word-paragraph="66">For inactive users or those who rarely log in, fanout on read works better because it will not waste computing resources on them.<br>
对于不活跃的用户或很少登录的用户，读出时的扇出效果更好，因为它不会浪费计算资源。</p>
<p data-word-paragraph="67">Data is not pushed to friends so there is no hotkey problem.<br>
数据不会被推送到朋友那里，所以没有快捷键问题。</p>
<p data-word-paragraph="68">Cons:  缺点：</p>
<p data-word-paragraph="69">Fetching the news feed is slow as the news feed is not pre-computed.<br>
获取新闻源较慢，因为新闻源不是预先计算好的。</p>
<p data-word-paragraph="70">We adopt a hybrid approach to get benefits of both approaches and avoid pitfalls in them. Since fetching the news feed fast is crucial, we use a push model for the majority of users. For celebrities or users who have many friends/followers, we let followers pull news content on-demand to avoid system overload. Consistent hashing is a useful technique to mitigate the hotkey problem as it helps to distribute requests/data more evenly.<br>
我们采用混合方法，既能兼顾两者，又避免其中的陷阱。由于快速获取新闻推送至关重要，我们对大多数用户采用推送模式。对于拥有众多朋友/关注者的用户，我们允许关注者按需拉取新闻内容，以避免系统过载。一致哈希是一种有效缓解热键问题的技术，因为它有助于更均匀地分配请求和数据。</p>
<p data-word-paragraph="71">Let us take a close look at the fanout service as shown in Figure 5.<br>
让我们仔细看看图5所示的扇形服务。</p>
<p data-word-paragraph="72">Figure 5  图 5</p>
<p data-word-paragraph="73">The fanout service works as follows:<br>
该出台服务的工作方式如下：</p>
<p data-word-paragraph="74">1. Fetch friend IDs from the graph database. Graph databases are suited for managing friend relationship and friend recommendations. Interested readers wishing to learn more about this concept should refer to the reference material [2].<br>
1. 从图数据库获取好友 ID。图数据库适合管理好友关系和推荐。有兴趣了解这一概念的读者应参考参考资料[2]。</p>
<p data-word-paragraph="75">2. Get friends info from the user cache. The system then filters out friends based on user settings. For example, if you mute someone, her posts will not show up on your news feed even though you are still friends. Another reason why posts may not show is that a user could selectively share information with specific friends or hide it from other people.<br>
2. 从用户缓存中获取好友信息。系统随后根据用户设置筛选出好友。比如，如果你静音了某个人，她的帖子就不会出现在你的动态消息里，尽管你们仍然是朋友。帖子不显示的另一个原因是用户可能选择性地与特定朋友分享信息，或对他人隐藏信息。</p>
<p data-word-paragraph="76">3. Send friends list and new post ID to the message queue.<br>
3. 将好友列表和新帖子 ID 发送到消息队列。</p>
<p data-word-paragraph="77">4. Fanout workers fetch data from the message queue and store news feed data in the news feed cache. You can think of the news feed cache as a &lt;post_id, user_id&gt; mapping table. Whenever a new post is made, it will be appended to the news feed table as shown in Figure 6. The memory consumption can become very large if we store the entire user and post objects in the cache. Thus, only IDs are stored. To keep the memory size small, we set a configurable limit. The chance of a user scrolling through thousands of posts in news feed is slim. Most users are only interested in the latest content, so the cache miss rate is low.<br>
4. Fanout 工作者从消息队列中获取数据，并将新闻推送数据存储在新闻推送缓存中。你可以把新闻推送缓存想象成一个 &lt;post_id、user_id&gt; 的映射表。每当发布新帖子时，它都会被附加到新闻推送表中，如图 6 所示。如果我们把整个用户都存储在缓存中并发布对象，内存消耗可能会非常大。因此，只存储 ID。为了保持内存容量较小，我们设置了一个可配置的限制。用户在新闻推送中浏览成千上万条帖子的可能性很低。大多数用户只对最新内容感兴趣，因此缓存未命中率较低。</p>
<p data-word-paragraph="78">5. Store &lt;post_id, user_id &gt; in news feed cache. Figure 6 shows an example of what the news feed looks like in cache.<br>
5. 在新闻源缓存中存储 &lt;post_id，user_id &gt;。图 6 展示了缓存中新闻推送的示例。</p>
<table class="word-original-table">
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
<tr>
<td>post_id</td>
<td>user_id</td>
</tr>
</table>
<p data-word-paragraph="79">Figure 6  图6</p>
<p data-word-paragraph="80">Newsfeed retrieval deep dive<br>
新闻推送检索深度分析</p>
<p data-word-paragraph="81">Figure 7 illustrates the detailed design for news feed retrieval.<br>
图 7 展示了新闻推送检索的详细设计。</p>
<p data-word-paragraph="82">Figure 7  图7</p>
<p data-word-paragraph="83">As shown in Figure 7, media content (images, videos, etc.) are stored in CDN for fast retrieval. Let us look at how a client retrieves news feed.<br>
如图 7 所示，媒体内容（图片、视频等）存储在 CDN 中以实现快速检索。让我们看看客户如何获取新闻推送。</p>
<p data-word-paragraph="84">1. A user sends a request to retrieve her news feed. The request looks like this: /v1/me/feed<br>
1. 用户发送请求以获取她的新闻源。请求内容如下：/v1/me/feed</p>
<p data-word-paragraph="85">2. The load balancer redistributes requests to web servers.<br>
2. 负载均衡器将请求重新分配到 Web 服务器。</p>
<p data-word-paragraph="86">3. Web servers call the news feed service to fetch news feeds.<br>
3. Web 服务器调用新闻推送服务以获取推送。</p>
<p data-word-paragraph="87">4. News feed service gets a list post IDs from the news feed cache.<br>
4. 新闻推送服务从新闻推送缓存获取帖子 ID 列表。</p>
<p data-word-paragraph="88">5. A user’s news feed is more than just a list of feed IDs. It contains username, profile picture, post content, post image, etc. Thus, the news feed service fetches the complete user and post objects from caches (user cache and post cache) to construct the fully hydrated news feed.<br>
5. 用户的新闻推送不仅仅是一条信息流 ID 列表。它包含用户名、头像、帖子内容、帖子图片等。因此，新闻推送服务会从缓存（用户缓存和帖子缓存）中获取完整的用户和帖子对象，构建完全水合的新闻推送。</p>
<p data-word-paragraph="89">6. The fully hydrated news feed is returned in JSON format back to the client for rendering.<br>
6. 完全填充好的新闻源以 JSON 格式返回客户端进行渲染。</p>
<p data-word-paragraph="90">Cache architecture  缓存架构</p>
<p data-word-paragraph="91">Cache is extremely important for a news feed system. We divide the cache tier into 5 layers as shown in Figure 8.<br>
缓存对新闻推送系统来说极其重要。我们将缓存层分为5个图层，如图8所示。</p>
<p data-word-paragraph="92">Figure 8  图8</p>
<p data-word-paragraph="93">News Feed: It stores IDs of news feeds.<br>
新闻推送：它存储新闻推送的 ID。</p>
<p data-word-paragraph="94">Content: It stores every post data. Popular content is stored in hot cache.<br>
内容：它存储所有帖子数据。热门内容存储在热缓存中。</p>
<p data-word-paragraph="95">Social Graph: It stores user relationship data.<br>
社交图谱：它存储用户关系数据。</p>
<p data-word-paragraph="96">Action: It stores info about whether a user liked a post, replied a post, or took other actions on a post.<br>
操作：它会存储用户是否点赞帖子、回复帖子或对帖子采取了其他行为的信息。</p>
<p data-word-paragraph="97">Counters: It stores counters for like, reply, follower, following, etc.<br>
计数器：它存储点赞、回复、关注、关注等计数器。</p>
<p data-word-paragraph="98">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="99">In this chapter, we designed a news feed system. Our design contains two flows: feed publishing and news feed retrieval.<br>
在本章中，我们设计了一个新闻推送系统。我们的设计包含两个流程：信息流发布和新闻信息流检索。</p>
<p data-word-paragraph="100">Like any system design interview questions, there is no perfect way to design a system. Every company has its unique constraints, and you must design a system to fit those constraints. Understanding the tradeoffs of your design and technology choices are important. If there are a few minutes left, you can talk about scalability issues. To avoid duplicated discussion, only high-level talking points are listed below.<br>
就像任何系统设计面试问题一样，没有完美的系统设计方式。每家公司都有其独特的限制，你必须设计一套符合这些限制的系统。理解设计和技术选择的权衡非常重要。如果剩下几分钟，你们可以讨论可扩展性的问题。为避免重复讨论，以下仅列出高层次的谈话要点。</p>
<p data-word-paragraph="101">Scaling the database:  数据库扩展：</p>
<p data-word-paragraph="102">Vertical scaling vs Horizontal scaling<br>
垂直缩放与水平缩放</p>
<p data-word-paragraph="103">SQL vs NoSQL  SQL 与 NoSQL 的区别</p>
<p data-word-paragraph="104">Master-slave replication<br>
主从复制</p>
<p data-word-paragraph="105">Read replicas  读取副本</p>
<p data-word-paragraph="106">Consistency models  一致性模型</p>
<p data-word-paragraph="107">Database sharding  数据库分片</p>
<p data-word-paragraph="108">Other talking points:  其他讨论点：</p>
<p data-word-paragraph="109">Keep web tier stateless<br>
保持网页层级无状态</p>
<p data-word-paragraph="110">Cache data as much as you can<br>
尽可能缓存数据</p>
<p data-word-paragraph="111">Support multiple data centers<br>
支持多个数据中心</p>
<p data-word-paragraph="112">Loosely coupled components with message queues<br>
带有消息队列的松耦合组件</p>
<p data-word-paragraph="113">Monitor key metrics. For instance, QPS during peak hours and latency while users refreshing their news feed are interesting to monitor.<br>
监控关键指标。例如，高峰时段的 QPS 以及用户刷新新闻推送时的延迟，值得监测。</p>
<p data-word-paragraph="114">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="115">Reference materials  参考材料</p>
<p data-word-paragraph="116">[1] How News Feed Works:<br>
[1] 新闻推送的工作原理：<br>
https://www.facebook.com/help/327131014036297/</p>
<p data-word-paragraph="117">[2] Friend of Friend recommendations Neo4j and SQL Sever:<br>
[2] Friend of Friend 推荐 Neo4j 和 SQL Sever：<br>
http://geekswithblogs.net/brendonpage/archive/2015/10/26/friend-of-friend-recommendations-with-neo4j.aspx</p>
</div>

## 什么是新闻动态 {#part-1}

Facebook 帮助页面 [\[1\]](#ref-1) 把 News Feed 描述为首页中持续更新的内容列表，包括关注的人、主页和群组发布的状态、照片、视频、链接、应用活动以及点赞等。类似的面试题还有设计 Instagram 动态和 Twitter 时间线。

**图 11-1.** 移动端信息流中的文字、图片和视频帖子

![移动端信息流中的文字、图片和视频帖子](/design-notes/cases/ch11/fig-11-1.svg)

## 第一步　理解问题并确定设计范围 {#part-2}

先弄清楚面试官希望这个产品具备哪些功能。

**候选人**　做移动应用还是网页应用？  
**面试官**　两者都要。

**候选人**　最重要的功能是什么？  
**面试官**　用户可以发帖，在动态页看到朋友发的帖子。

**候选人**　按时间倒序，还是按某种分数排序，例如给亲密好友更高的权重？  
**面试官**　先简化为时间倒序。

**候选人**　一个人最多有多少好友？  
**面试官**　5,000 人。

**候选人**　流量规模呢？  
**面试官**　一千万日活跃用户。

**候选人**　允许图片、视频，还是仅支持文字？  
**面试官**　可以包含图片和视频。

## 第二步　提出总体设计并达成共识 {#part-3}

设计分为发布和构建动态两条流程。发布时将数据写入数据库和缓存，并把帖子分发到好友的动态列表中。构建时汇总好友发布的帖子，按时间倒序展示。

### 信息流 API {#part-4}

客户端可以通过 HTTP 接口发布状态、读取动态和添加好友等。先看最重要的两个接口。

```text
POST /v1/me/feed
content      帖子正文
auth_token   验证请求身份
```

```text
GET /v1/me/feed
auth_token   验证请求身份
```

### 发布动态 {#part-5}

**图 11-2.** Web 服务器将发帖请求交给帖子、扇出与通知服务

![Web 服务器将发帖请求交给帖子、扇出与通知服务](/design-notes/cases/ch11/fig-11-2.svg)

用户可以在浏览器或移动应用中发一条内容为 Hello 的帖子。示例请求如下。

```text
POST /v1/me/feed?content=Hello&auth_token={auth_token}
```

负载均衡器把请求交给 Web 服务器，再由它路由给内部服务。帖子服务保存正文并更新缓存。扇出服务把新内容分发到好友的动态缓存，方便快速读取。通知服务告知好友有新内容，并可发送推送通知。

### 构建动态 {#part-6}

**图 11-3.** 获取信息流时，动态服务先读取缓存中的帖子 ID

![获取信息流时，动态服务先读取缓存中的帖子 ID](/design-notes/cases/ch11/fig-11-3.svg)

用户请求 `/v1/me/feed`，负载均衡器把请求交给 Web 服务器，后者调用动态服务。动态服务从信息流缓存中取得渲染所需的帖子 ID。

## 第三步　深入设计 {#part-7}

### 发帖时的鉴权和限流 {#part-8}

**图 11-4.** 在发布入口验证身份、限制频率，再分发给可见的好友

![在发布入口验证身份、限制频率，再分发给可见的好友](/design-notes/cases/ch11/fig-11-4.svg)

Web 服务器负责和客户端通信，也负责验证身份和限制请求速率。只有已登录且令牌有效的用户可以发布。限制用户在一定时间内能发的帖子数量，有助于减少垃圾信息和滥用。

### 写时扇出与读时扇出 {#part-9}

扇出（fanout）是把帖子分发给好友的过程。有两种基本方案。

**写时扇出，也叫推模式。** 发布时就计算好好友动态，把新帖子立即加入好友的缓存。这样好友能很快看到更新，读取速度快。代价是好友众多的作者每次发帖都要查一大批关系、改写大量列表，形成热点。对很少登录的人预计算动态也会浪费资源。

**读时扇出，也叫拉模式。** 用户打开首页时才取最近的帖子，按需构建列表。很少登录的人不会产生无效预计算，也避开了向大量好友集中写入的问题。代价是读取时要现算，响应更慢。

本章采用混合方式。大多数用户走推模式，保证读得快。好友或关注者很多的作者，其帖子由关注者按需拉取，避免一次发布压垮系统。另可用一致性哈希把请求和数据更均匀地分散到机器上。

### 扇出服务的五个步骤 {#part-10}

**图 11-5.** 从图数据库获取好友，再通过队列异步更新动态缓存

![从图数据库获取好友，再通过队列异步更新动态缓存](/design-notes/cases/ch11/fig-11-5.svg)

- 从图数据库中取出好友 ID。图数据库适合管理关系和做好友推荐 [\[2\]](#ref-2)。
- 从用户缓存中取好友信息，按用户设置筛选。即使双方仍是好友，静音也会让帖子不显示。发布者还可以只对部分朋友可见，或对部分人隐藏。
- 把筛选后的好友列表和新帖子 ID 发给消息队列。
- 工作进程消费队列，把信息流数据写入缓存。
- 追加 `<post_id, user_id>` 记录，如 [表 11-1](#tbl-11-1) 所示。

**表 11-1.** 动态缓存中的记录结构，每行代表一条映射

| post_id | user_id |
| :--- | :--- |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |
| post_id | user_id |

若每条记录都复制用户和帖子的完整对象，会占用大量内存。因此这里只存 ID，并配置列表长度上限。大多数用户只看近期内容，很少连续翻看几千条帖子，缓存未命中率相应较低。

### 读取动态的六个步骤 {#part-11}

**图 11-6.** 读取列表后补齐用户和帖子信息，媒体资源由 CDN 提供

![读取列表后补齐用户和帖子信息，媒体资源由 CDN 提供](/design-notes/cases/ch11/fig-11-6.svg)

图片和视频放在 CDN 上以加快访问。客户端加载动态页时，依次发生以下操作。

- 用户请求 `/v1/me/feed`。
- 负载均衡器转发请求。
- Web 服务器调用动态服务。
- 动态服务从信息流缓存拿到帖子 ID 列表。
- 按照 ID 从用户缓存和帖子缓存取得完整对象，补齐用户名、头像、正文和图片等。
- 将组装好的信息流以 JSON 返回给客户端渲染。

### 缓存的五种分工 {#part-12}

**图 11-7.** 信息流、内容、社交图谱、行为和计数分别缓存

![信息流、内容、社交图谱、行为和计数分别缓存](/design-notes/cases/ch11/fig-11-7.svg)

- **信息流**保存动态对应的 ID。
- **内容**保存帖子数据，热门内容进入热点缓存。
- **社交图谱**保存关注者和关注关系。
- **行为**记录某个用户是否点赞、回复或执行过其他操作。
- **计数器**保存点赞数、回复数、关注数和粉丝数等。

## 第四步　总结 {#part-13}

设计要围绕发布和读取两条路径，具体技术取决于公司的实际限制。如果还有时间，可以继续讨论数据库是纵向扩容还是横向扩展，SQL 和 NoSQL 如何选择，主从复制、只读副本、一致性模型和分片如何配合。

其他讨论点包括保持 Web 层无状态，尽量复用缓存，支持多个数据中心，用消息队列降低组件间的依赖。值得特别观察的指标是峰值 QPS 与用户刷新动态时的延迟。

## 参考资料 {#references}

**[1]** [How News Feed Works](https://www.facebook.com/help/327131014036297/)
{#ref-1 .case-source}

**[2]** [Friend of Friend recommendations Neo4j and SQL Sever](http://geekswithblogs.net/brendonpage/archive/2015/10/26/friend-of-friend-recommendations-with-neo4j.aspx)
{#ref-2 .case-source}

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

[回看译文](#part-10) · [图 11-5](#fig-11-5) · [表 11-1](#tbl-11-1)
{.study-source}

22. *核心* **关系查询**　从图数据库取得好友列表。
23. *核心* **可见性过滤**　同时考虑接收者静音和发布者分享范围。
24. *核心* **异步分发**　队列把关系计算与批量缓存更新分开。
25. *支撑* **缓存内容**　只保留标识符，避免复制完整对象。
26. *支撑* **容量上限**　根据近期阅读需求限制列表长度。

### 读取动态的六个步骤 {#study-part-11}

[回看译文](#part-11) · [图 11-6](#fig-11-6)
{.study-source}

27. *核心* **对象组装**　列表只有 ID，展示还需要用户和帖子信息。
28. *支撑* **媒体读取**　CDN 负责加快图片和视频访问。
29. *支撑* **响应格式**　客户端接收 JSON 并完成渲染。

### 缓存的五种分工 {#study-part-12}

[回看译文](#part-12) · [图 11-7](#fig-11-7)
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
