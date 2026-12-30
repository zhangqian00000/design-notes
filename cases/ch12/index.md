# 第 12 章 · 设计聊天系统
[ByteByteGo · Design A Chat System](https://bytebytego.com/courses/system-design-interview/design-a-chat-system)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A Chat System  设计聊天系统</p>
<p data-word-paragraph="2">In this chapter we explore the design of a chat system. Almost everyone uses a chat app. Figure 1 shows some of the most popular apps in the marketplace.<br>
在本章中，我们探讨聊天系统的设计。几乎每个人都用聊天应用。图 1 展示了市场上一些最受欢迎的应用。</p>
<p data-word-paragraph="3">Figure 1  图1</p>
<p data-word-paragraph="4">A chat app performs different functions for different people. It is extremely important to nail down the exact requirements. For example, you do not want to design a system that focuses on group chat when the interviewer has one-on-one chat in mind. It is important to explore the feature requirements.<br>
聊天应用为不同的人执行不同功能。明确具体要求极为重要。例如，当面试官考虑的是一对一聊天时，你不希望设计一个只专注于群聊的系统。了解功能需求非常重要。</p>
<p data-word-paragraph="5">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="6">It is vital to agree on the type of chat app to design. In the marketplace, there are one-on-one chat apps like Facebook Messenger, WeChat, and WhatsApp, office chat apps that focus on group chat like Slack, or game chat apps, like Discord, that focus on large group interaction and low voice chat latency.<br>
就要设计哪种聊天应用类型达成一致至关重要。在市场上，有像 Facebook Messenger、微信和 WhatsApp 这样的一对一聊天应用，还有像 Slack 这样专注于群聊的办公室聊天应用，或者像 Discord 这样的游戏聊天应用，专注于大型群组互动和低语音聊天延迟。</p>
<p data-word-paragraph="7">The first set of clarification questions should nail down what the interviewer has in mind exactly when she asks you to design a chat system. At the very least, figure out if you should focus on a one-on-one chat or group chat app. Some questions you might ask are as follows:<br>
第一组澄清问题应明确面试官在要求你设计聊天系统时具体想表达什么。至少，先弄清楚你应该专注于一对一聊天还是群聊应用。你可能会问的一些问题如下：</p>
<p data-word-paragraph="8">Candidate: What kind of chat app shall we design? 1 on 1 or group based?<br>
候选人 ：我们应该设计什么样的聊天应用？一对一还是团体？<br>
Interviewer: It should support both 1 on 1 and group chat.<br>
面试者 ：它应该支持一对一和群聊。</p>
<p data-word-paragraph="9">Candidate: Is this a mobile app? Or a web app? Or both?<br>
候选人：这是移动应用吗？或者网页应用？还是两者都有？<br>
Interviewer: Both.<br>
采访者 ：两者都有。</p>
<p data-word-paragraph="10">Candidate: What is the scale of this app? A startup app or massive scale?<br>
候选人 ：这个应用的规模有多大？是初创应用还是大规模？<br>
Interviewer: It should support 50 million daily active users (DAU).<br>
采访者 ：它应支持每日活跃用户（DAU）达 5000 万。</p>
<p data-word-paragraph="11">Candidate: For group chat, what is the group member limit?<br>
候选人 ：群聊的成员人数限制是多少？<br>
Interviewer: A maximum of 100 people<br>
采访者 ：最多 100 人</p>
<p data-word-paragraph="12">Candidate: What features are important for the chat app? Can it support attachment?<br>
候选人：聊天应用需要哪些功能？它能支持依恋吗？<br>
Interviewer: 1 on 1 chat, group chat, online indicator. The system only supports text messages.<br>
采访者 ：一对一聊天、群聊、线上指标。系统只支持短信。</p>
<p data-word-paragraph="13">Candidate: Is there a message size limit?<br>
候选人 ：有消息大小限制吗？<br>
Interviewer: Yes, text length should be less than 100,000 characters long.<br>
采访者 ：是的，文本长度应小于 100,000 个字符。</p>
<p data-word-paragraph="14">Candidate: Is end-to-end encryption required?<br>
候选人：是否需要端到端加密？<br>
Interviewer: Not required for now but we will discuss that if time allows.<br>
采访者 ：目前还不是必须的，但如果时间允许，我们会讨论这个问题。</p>
<p data-word-paragraph="15">Candidate: How long shall we store the chat history?<br>
候选人 ：我们应该保存聊天记录多久？<br>
Interviewer: Forever.<br>
采访者 ：永远。</p>
<p data-word-paragraph="16">In the chapter, we focus on designing a chat app like Facebook messenger, with an emphasis on the following features:<br>
在本章中，我们重点介绍了如何设计一款类似 Facebook Messenger 的聊天应用，重点关注以下功能：</p>
<p data-word-paragraph="17">A one-on-one chat with low delivery latency<br>
一对一聊天，延迟极低</p>
<p data-word-paragraph="18">Small group chat (max of 100 people)<br>
小型群聊（最多100人）</p>
<p data-word-paragraph="19">Online presence  在线存在</p>
<p data-word-paragraph="20">Multiple device support. The same account can be logged in to multiple accounts at the same time.<br>
支持多设备。同一个账户可以同时登录多个账户。</p>
<p data-word-paragraph="21">Push notifications  推送通知</p>
<p data-word-paragraph="22">It is also important to agree on the design scale. We will design a system that supports 50 million DAU.<br>
在设计尺度上达成一致也很重要。我们将设计一个支持 5000 万 DAU 的系统。</p>
<p data-word-paragraph="23">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="24">To develop a high-quality design, we should have a basic knowledge of how clients and servers communicate. In a chat system, clients can be either mobile applications or web applications. Clients do not communicate directly with each other. Instead, each client connects to a chat service, which supports all the features mentioned above. Let us focus on fundamental operations. The chat service must support the following functions:<br>
为了开发高质量的设计，我们应当对客户端和服务器之间的通信有基本了解。在聊天系统中，客户端可以是移动应用或网页应用。客户之间并不直接沟通。相反，每个客户端连接到一个支持上述所有功能的聊天服务。让我们专注于根本性的操作。聊天服务必须支持以下功能：</p>
<p data-word-paragraph="25">Receive messages from other clients.<br>
接收来自其他客户端的消息。</p>
<p data-word-paragraph="26">Find the right recipients for each message and relay the message to the recipients.<br>
为每条消息找到合适的收件人，并将消息转发给收件人。</p>
<p data-word-paragraph="27">If a recipient is not online, hold the messages for that recipient on the server until she is online.<br>
如果收件人未在线，请将该收件人的消息保留在服务器上，直到她在线。</p>
<p data-word-paragraph="28">Figure 2 shows the relationships between clients (sender and receiver) and the chat service.<br>
图 2 显示了客户端（发送方和接收方）与聊天服务之间的关系。</p>
<p data-word-paragraph="29">Figure 2  图2</p>
<p data-word-paragraph="30">When a client intends to start a chat, it connects the chats service using one or more network protocols. For a chat service, the choice of network protocols is important. Let us discuss this with the interviewer.<br>
当客户端打算启动聊天时，它会通过一个或多个网络协议连接聊天服务。对于聊天服务来说，网络协议的选择非常重要。让我们和采访者讨论这个问题。</p>
<p data-word-paragraph="31">Requests are initiated by the client for most client/server applications. This is also true for the sender side of a chat application. In Figure 2, when the sender sends a message to the receiver via the chat service, it uses the time-tested HTTP protocol, which is the most common web protocol. In this scenario, the client opens a HTTP connection with the chat service and sends the message, informing the service to send the message to the receiver. The keep-alive is efficient for this because the keep-alive header allows a client to maintain a persistent connection with the chat service. It also reduces the number of TCP handshakes. HTTP is a fine option on the sender side, and many popular chat applications such as Facebook [1] used HTTP initially to send messages.<br>
对于大多数客户端/服务器应用程序，请求由客户端发起。这对聊天应用的发送方也同样适用。在图 2 中，当发送方通过聊天服务向接收方发送消息时，它使用的是经过时间考验的 HTTP 协议，这是最常见的网络协议。在这种情况下，客户端与聊天服务建立 HTTP 连接并发送消息，通知服务将消息发送给接收方。keep-alive 对此很有效，因为 keep-alive 头允许客户端与聊天服务保持持久连接。它还减少了 TCP 握手次数。HTTP 在发送方方面是一个不错的选择，许多流行的聊天应用如 Facebook [1] 最初也使用 HTTP 发送消息。</p>
<p data-word-paragraph="32">However, the receiver side is a bit more complicated. Since HTTP is client-initiated, it is not trivial to send messages from the server. Over the years, many techniques are used to simulate a server-initiated connection: polling, long polling, and WebSocket. Those are important techniques widely used in system design interviews so let us examine each of them.<br>
不过，接收端则要复杂一些。由于 HTTP 由客户端发起，从服务器发送消息并不容易。多年来，人们使用了多种技术来模拟服务器发起的连接：轮询、长轮询和 WebSocket。这些都是系统设计访谈中广泛使用的重要技巧，让我们逐一来探讨。</p>
<p data-word-paragraph="33">Polling  民调</p>
<p data-word-paragraph="34">As shown in Figure 3, polling is a technique that the client periodically asks the server if there are messages available. Depending on polling frequency, polling could be costly. It could consume precious server resources to answer a question that offers no as an answer most of the time.<br>
如图3所示，轮询是一种技术，客户端定期询问服务器是否有可用消息。根据投票频率，投票可能成本较高。回答一个大多数时候答案是否定的问题，可能会消耗宝贵的服务器资源。</p>
<p data-word-paragraph="35">Figure 3  图3</p>
<p data-word-paragraph="36">Long polling  长时间投票</p>
<p data-word-paragraph="37">Because polling could be inefficient, the next progression is long polling (Figure 4).<br>
由于轮询可能效率低下，下一步进程是长轮询（见图4）。</p>
<p data-word-paragraph="38">Figure 4  图4</p>
<p data-word-paragraph="39">In long polling, a client holds the connection open until there are actually new messages available or a timeout threshold has been reached. Once the client receives new messages, it immediately sends another request to the server, restarting the process. Long polling has a few drawbacks:<br>
在长轮询中，客户端会保持连接开启，直到真的有新消息可用或达到超时阈值。一旦客户端收到新消息，就会立即向服务器发送另一个请求，重新启动该过程。长期民调存在一些缺点：</p>
<p data-word-paragraph="40">Sender and receiver may not connect to the same chat server. HTTP based servers are usually stateless. If you use round robin for load balancing, the server that receives the message might not have a long-polling connection with the client who receives the message.<br>
发送者和接收者可能无法连接到同一个聊天服务器。基于 HTTP 的服务器通常是无状态的。如果你使用轮询进行负载均衡，接收消息的服务器可能没有与接收消息的客户端之间的长轮询连接。</p>
<p data-word-paragraph="41">A server has no good way to tell if a client is disconnected.<br>
服务器没有好方法判断客户端是否已断开连接。</p>
<p data-word-paragraph="42">It is inefficient. If a user does not chat much, long polling still makes periodic connections after timeouts.<br>
它效率低下。如果用户聊天不多，长时间轮询在超时后仍会定期建立连接。</p>
<p data-word-paragraph="43">WebSocket</p>
<p data-word-paragraph="44">WebSocket is the most common solution for sending asynchronous updates from server to client. Figure 5 shows how it works.<br>
WebSocket 是从服务器向客户端发送异步更新的最常用解决方案。图 5 展示了其工作原理。</p>
<p data-word-paragraph="45">Figure 5  图 5</p>
<p data-word-paragraph="46">WebSocket connection is initiated by the client. It is bi-directional and persistent. It starts its life as a HTTP connection and could be “upgraded” via some well-defined handshake to a WebSocket connection. Through this persistent connection, a server could send updates to a client. WebSocket connections generally work even if a firewall is in place. This is because they use port 80 or 443 which are also used by HTTP/HTTPS connections.<br>
WebSocket 连接由客户端发起。它是双向且持续存在的。它最初作为 HTTP 连接开始，可以通过某种明确定义的握手方式“升级”为 WebSocket 连接。通过这种持久连接，服务器可以向客户端发送更新。即使有防火墙，WebSocket 连接通常也能正常工作。这是因为它们使用的端口 80 或 443，这些端口也用于 HTTP/HTTPS 连接。</p>
<p data-word-paragraph="47">Earlier we said that on the sender side HTTP is a fine protocol to use, but since WebSocket is bidirectional, there is no strong technical reason not to use it also for sending. Figure 6 shows how WebSockets (ws) is used for both sender and receiver sides.<br>
之前我们说过，在发送端使用 HTTP 是一种不错的协议，但由于 WebSocket 是双向的，没有强烈的技术理由不将其用于发送。图 6 展示了 WebSockets（ws）在发送端和接收端的使用方式。</p>
<p data-word-paragraph="48">Figure 6  图6</p>
<p data-word-paragraph="49">By using WebSocket for both sending and receiving, it simplifies the design and makes implementation on both client and server more straightforward. Since WebSocket connections are persistent, efficient connection management is critical on the server-side.<br>
通过同时使用 WebSocket 进行发送和接收，它简化了设计，使客户端和服务器上的实现更加简单。由于 WebSocket 连接是持久性的，在服务器端高效管理连接至关重要。</p>
<p data-word-paragraph="50">High-level design  高层次设计</p>
<p data-word-paragraph="51">Just now we mentioned that WebSocket was chosen as the main communication protocol between the client and server for its bidirectional communication, it is important to note that everything else does not have to be WebSocket. In fact, most features (sign up, login, user profile, etc) of a chat application could use the traditional request/response method over HTTP. Let us drill in a bit and look at the high-level components of the system.<br>
刚才我们提到，WebSocket 被选为客户端和服务器之间双向通信的主要协议，需要注意的是，其他所有协议并不一定非得是 WebSocket。事实上，聊天应用的大多数功能（注册、登录、用户资料等）都可以使用传统的 HTTP 请求/响应方式。让我们深入探讨一下系统的高层组成部分。</p>
<p data-word-paragraph="52">As shown in Figure 7, the chat system is broken down into three major categories: stateless services, stateful services, and third-party integration.<br>
如图7所示，聊天系统分为三大类：无状态服务、有状态服务和第三方集成。</p>
<p data-word-paragraph="53">Figure 7  图7</p>
<p data-word-paragraph="54">Stateless Services  无国籍服务</p>
<p data-word-paragraph="55">Stateless services are traditional public-facing request/response services, used to manage the login, signup, user profile, etc. These are common features among many websites and apps.<br>
无状态服务是传统的面向公众的请求/响应服务，用于管理登录、注册、用户资料等。这些都是许多网站和应用中常见的功能。</p>
<p data-word-paragraph="56">Stateless services sit behind a load balancer whose job is to route requests to the correct services based on the request paths. These services can be monolithic or individual microservices. We do not need to build many of these stateless services by ourselves as there are services in the market that can be integrated easily. The one service that we will discuss more in deep dive is the service discovery. Its primary job is to give the client a list of DNS host names of chat servers that the client could connect to.<br>
无状态服务位于负载均衡器后面，其任务是根据请求路径将请求路由到正确的服务。这些服务可以是单体或单独的微服务。我们无需自行建设大量此类无国籍服务，因为市场上已有易于整合的服务。我们将在深入探讨中更深入讨论的一项服务是服务发现。它的主要任务是向客户端提供一份聊天服务器的 DNS 主机名列表，供客户端连接到这些服务器。</p>
<p data-word-paragraph="57">Stateful Service  国家服务</p>
<p data-word-paragraph="58">The only stateful service is the chat service. The service is stateful because each client maintains a persistent network connection to a chat server. In this service, a client normally does not switch to another chat server as long as the server is still available. The service discovery coordinates closely with the chat service to avoid server overloading. We will go into detail in deep dive.<br>
唯一的有状态服务是聊天服务。该服务具有状态性，因为每个客户端都保持与聊天服务器的持久网络连接。在此服务中，只要服务器仍然可用，客户端通常不会切换到另一台聊天服务器。服务发现与聊天服务紧密协调，以避免服务器过载。我们将深入探讨。</p>
<p data-word-paragraph="59">Third-party integration  第三方集成</p>
<p data-word-paragraph="60">For a chat app, push notification is the most important third-party integration. It is a way to inform users when new messages have arrived, even when the app is not running. Proper integration of push notification is crucial. Refer to &quot;Design a notification system&quot; chapter for more information.<br>
对于聊天应用来说，推送通知是最重要的第三方集成。这是一种即使应用未运行时，也能通知用户新消息到达的方法。推送通知的正确集成至关重要。有关更多信息，请参阅“设计通知系统”章节。</p>
<p data-word-paragraph="61">Scalability  可扩展性</p>
<p data-word-paragraph="62">On a small scale, all services listed above could fit in one server. Even at the scale we design for, it is in theory possible to fit all user connections in one modern cloud server. The number of concurrent connections that a server can handle will most likely be the limiting factor. In our scenario, at 1M concurrent users, assuming each user connection needs 10K of memory on the server (this is a very rough figure and very dependent on the language choice), it only needs about 10GB of memory to hold all the connections on one box.<br>
在小规模上，上述所有服务都可以装在一台服务器上。即使在我们设计的规模下，理论上也完全可以将所有用户连接塞进一个现代云服务器中。服务器能处理的并发连接数量很可能是限制因素。在我们的情景中，100 万用户同时使用，假设每个用户连接服务器需要 1 万内存（这是一个非常粗略的数字，很大程度上取决于语言选择），那么将所有连接容纳在一台机器上大约需要 10GB 内存。</p>
<p data-word-paragraph="63">If we propose a design where everything fits in one server, this may raise a big red flag in the interviewer’s mind. No technologist would design such a scale in a single server. Single server design is a deal breaker due to many factors. The single point of failure is the biggest among them.<br>
如果我们提出一个所有内容都塞进一个服务器的方案，这可能会在面试官心中引发一个很大的警示信号。没有技术人员会在单台服务器上设计出如此规模的规模。单服务器设计是个致命因素，原因有很多。其中最大的是单点故障。</p>
<p data-word-paragraph="64">However, it is perfectly fine to start with a single server design. Just make sure the interviewer knows this is a starting point. Putting everything we mentioned together, Figure 8 shows the adjusted high-level design.<br>
不过，从单一服务器设计开始完全没问题。只要确保面试官知道这是一个起点就行。将我们提到的一切结合起来，图8显示了调整后的高层设计。</p>
<p data-word-paragraph="65">Figure 8  图8</p>
<p data-word-paragraph="66">In Figure 8, the client maintains a persistent WebSocket connection to a chat server for real-time messaging.<br>
在图 8 中，客户端与聊天服务器保持持久的 WebSocket 连接，用于实时消息传递。</p>
<p data-word-paragraph="67">Chat servers facilitate message sending/receiving.<br>
聊天服务器负责促进消息的发送和接收。</p>
<p data-word-paragraph="68">Presence servers manage online/offline status.<br>
在线服务器管理在线/离线状态。</p>
<p data-word-paragraph="69">API servers handle everything including user login, signup, change profile, etc.<br>
API 服务器负责所有事务，包括用户登录、注册、更改资料等。</p>
<p data-word-paragraph="70">Notification servers send push notifications.<br>
通知服务器发送推送通知。</p>
<p data-word-paragraph="71">Finally, the key-value store is used to store chat history. When an offline user comes online, she will see all her previous chat history.<br>
最后，键值存储用于存储聊天历史。当离线用户上线时，她会看到自己之前的所有聊天记录。</p>
<p data-word-paragraph="72">Storage  存储</p>
<p data-word-paragraph="73">At this point, we have servers ready, services up running and third-party integrations complete. Deep down the technical stack is the data layer. Data layer usually requires some effort to get it correct. An important decision we must make is to decide on the right type of database to use: relational databases or NoSQL databases? To make an informed decision, we will examine the data types and read/write patterns.<br>
目前，我们的服务器已就绪，服务已投入运行，第三方集成也已完成。技术栈深处是数据层。数据层通常需要一些努力才能做到正确。我们必须做出的一个重要决定是决定使用哪种数据库类型：关系型数据库还是 NoSQL 数据库？为了做出明智的决定，我们将审查数据类型和读写模式。</p>
<p data-word-paragraph="74">Two types of data exist in a typical chat system. The first is generic data, such as user profile, setting, user friends list. These data are stored in robust and reliable relational databases. Replication and sharding are common techniques to satisfy availability and scalability requirements.<br>
典型聊天系统中存在两种类型的数据。第一种是通用数据，比如用户资料、设置、用户好友列表。这些数据存储在稳健且可靠的关系型数据库中。复制和分片是满足可用性和可扩展性需求的常用技术。</p>
<p data-word-paragraph="75">The second is unique to chat systems: chat history data. It is important to understand the read/write pattern.<br>
第二种是聊天系统独有的：聊天历史数据。理解读写模式非常重要。</p>
<p data-word-paragraph="76">The amount of data is enormous for chat systems. A previous study [2] reveals that Facebook messenger and Whatsapp process 60 billion messages a day.<br>
聊天系统的数据量极其庞大。一项先前的研究[2]显示，Facebook Messenger 和 Whatsapp 每天处理 600 亿条消息。</p>
<p data-word-paragraph="77">Only recent chats are accessed frequently. Users do not usually look up for old chats.<br>
只有最近的聊天记录会被频繁访问。用户通常不会去查找旧聊天记录。</p>
<p data-word-paragraph="78">Although very recent chat history is viewed in most cases, users might use features that require random access of data, such as search, view your mentions, jump to specific messages, etc. These cases should be supported by the data access layer.<br>
虽然大多数情况下会查看非常近期的聊天记录，但用户可能会使用需要随机访问数据的功能，比如搜索、查看你的提及、跳转到特定消息等。这些情况应由数据访问层支持。</p>
<p data-word-paragraph="79">The read to write ratio is about 1:1 for 1 on 1 chat apps.<br>
一对一聊天应用的读写比例大约是1：1。</p>
<p data-word-paragraph="80">Selecting the correct storage system that supports all of our use cases is crucial. We recommend key-value stores for the following reasons:<br>
选择能够支持所有使用场景的正确存储系统至关重要。我们推荐关键值存储，原因如下：</p>
<p data-word-paragraph="81">Key-value stores allow easy horizontal scaling.<br>
键值存储便于实现横向缩放。</p>
<p data-word-paragraph="82">Key-value stores provide very low latency to access data.<br>
键值存储为访问数据提供了极低的延迟。</p>
<p data-word-paragraph="83">Relational databases do not handle long tail [3] of data well. When the indexes grow large, random access is expensive.<br>
关系型数据库不擅长处理长尾数据[3]。当指数变得很大时，随机访问成本会很高。</p>
<p data-word-paragraph="84">Key-value stores are adopted by other proven reliable chat applications. For example, both Facebook messenger and Discord use key-value stores. Facebook messenger uses HBase [4], and Discord uses Cassandra [5].<br>
键值存储已被其他经过验证且可靠的聊天应用采用。例如，Facebook Messenger 和 Discord 都使用键值存储。Facebook Messenger 使用 HBase [4]，Discord 使用 Cassandra [5]。</p>
<p data-word-paragraph="85">Data models  数据模型</p>
<p data-word-paragraph="86">Just now, we talked about using key-value stores as our storage layer. The most important data is message data. Let us take a close look.<br>
刚才我们谈到了使用键值存储作为存储层。最重要的数据是消息数据。让我们仔细看看。</p>
<p data-word-paragraph="87">Message table for 1 on 1 chat<br>
一对一聊天的消息表</p>
<p data-word-paragraph="88">Figure 9 shows the message table for 1 on 1 chat. The primary key is message_id, which helps to decide message sequence. We cannot rely on created_at to decide the message sequence because two messages can be created at the same time.<br>
图 9 显示了 1 对 1 聊天的消息表。主键为 message_id，有助于确定消息顺序。我们不能指望 created_at 来决定消息顺序，因为两条消息可以同时生成。</p>
<p data-word-paragraph="89">Figure 9  图9</p>
<p data-word-paragraph="90">Message table for group chat<br>
群聊用消息表</p>
<p data-word-paragraph="91">Figure 10 shows the message table for group chat. The composite primary key is (channel_id, message_id). Channel and group represent the same meaning here. channel_id is the partition key because all queries in a group chat operate in a channel.<br>
图 10 显示了群聊的消息表。复合主键为 （channel_id， message_id）。 这里的“通道”和“组”代表的是同一个意思。channel_id 是分区键，因为群聊中的所有查询都在一个频道中进行。</p>
<p data-word-paragraph="92">Figure 10  图10</p>
<p data-word-paragraph="93">Message ID  消息 ID</p>
<p data-word-paragraph="94">How to generate message_id is an interesting topic worth exploring. Message_id carries the responsibility of ensuring the order of messages. To ascertain the order of messages, message_id must satisfy the following two requirements:<br>
如何生成 message_id 是一个值得深入探讨的有趣话题。Message_id 负责确保消息的顺序。为了确定消息的顺序，message_id 必须满足以下两个要求：</p>
<p data-word-paragraph="95">IDs must be unique.<br>
ID 必须是唯一的。</p>
<p data-word-paragraph="96">IDs should be sortable by time, meaning new rows have higher IDs than old ones.<br>
ID 应按时间排序，这意味着新行的 ID 比旧行高。</p>
<p data-word-paragraph="97">How can we achieve those two guarantees? The first idea that comes to mind is the “auto_increment” keyword in MySql. However, NoSQL databases usually do not provide such a feature.<br>
我们如何实现这两项保障？我首先想到的是 MySQL 中的“auto_increment”关键词。然而，NoSQL 数据库通常不提供此类功能。</p>
<p data-word-paragraph="98">The second approach is to use a global 64-bit sequence number generator like Snowflake [6]. This is discussed in the “Design a unique ID generator in a distributed system” chapter.<br>
第二种方法是使用像 Snowflake [6] 这样的全局 64 位序列号生成器。这在“在分布式系统中设计唯一 ID 生成器”章节中进行了讨论。</p>
<p data-word-paragraph="99">The final approach is to use local sequence number generator. Local means IDs are only unique within a group. The reason why local IDs work is that maintaining message sequence within one-on-one channel or a group channel is sufficient. This approach is easier to implement in comparison to the global ID implementation.<br>
最后一种方法是使用本地序列号生成器。本地意味着 ID 只在某个组内是唯一的。本地 ID 之所以有效，是因为在一对一通道或群组通道内保持消息顺序就足够了。与全局 ID 实现相比，这种方法更容易实现。</p>
<p data-word-paragraph="100">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="101">In a system design interview, usually you are expected to dive deep into some of the components in the high-level design. For the chat system, service discovery, messaging flows, and online/offline indicators worth deeper exploration.<br>
在系统设计面试中，通常你会被要求深入探讨高层设计中的某些组成部分。对于聊天系统、服务发现、消息流以及线上/线下指标，值得深入探讨。</p>
<p data-word-paragraph="102">Service discovery  服务发现</p>
<p data-word-paragraph="103">The primary role of service discovery is to recommend the best chat server for a client based on the criteria like geographical location, server capacity, etc. Apache Zookeeper [7] is a popular open-source solution for service discovery. It registers all the available chat servers and picks the best chat server for a client based on predefined criteria.<br>
服务发现的主要作用是根据地理位置、服务器容量等条件，为客户端推荐最佳聊天服务器。Apache Zookeeper [7] 是一款流行的开源服务发现解决方案。它会注册所有可用的聊天服务器，并根据预定义的标准为客户端挑选最佳聊天服务器。</p>
<p data-word-paragraph="104">Figure 11 shows how service discovery (Zookeeper) works.<br>
图 11 展示了服务发现（Zookeeper）的工作原理。</p>
<p data-word-paragraph="105">Figure 11  图11</p>
<p data-word-paragraph="106">1. User A tries to log in to the app.<br>
1. 用户 A 尝试登录应用。</p>
<p data-word-paragraph="107">2. The load balancer sends the login request to API servers.<br>
2. 负载均衡器将登录请求发送到 API 服务器。</p>
<p data-word-paragraph="108">3. After the backend authenticates the user, service discovery finds the best chat server for User A. In this example, server 2 is chosen and the server info is returned back to User A.<br>
3. 后端认证用户后，服务发现会为用户 A 找到最佳聊天服务器。在此示例中，选择服务器 2，服务器信息返回给用户 A。</p>
<p data-word-paragraph="109">4. User A connects to chat server 2 through WebSocket.<br>
4. 用户 A 通过 WebSocket 连接到聊天服务器 2。</p>
<p data-word-paragraph="110">Message flows  消息流</p>
<p data-word-paragraph="111">It is interesting to understand the end-to-end flow of a chat system. In this section, we will explore 1 on 1 chat flow, message synchronization across multiple devices and group chat flow.<br>
理解聊天系统的端到端流程很有趣。在本节中，我们将探讨一对一聊天流程、跨多设备的信息同步以及群聊流程。</p>
<p data-word-paragraph="112">1 on 1 chat flow<br>
一对一聊天流程</p>
<p data-word-paragraph="113">Figure 12 explains what happens when User A sends a message to User B.<br>
图 12 解释了当用户 A 向用户 B 发送消息时会发生什么。</p>
<p data-word-paragraph="114">Figure 12  图12</p>
<p data-word-paragraph="115">1. User A sends a chat message to Chat server 1.<br>
1. 用户 A 向聊天服务器发送聊天消息 1.</p>
<p data-word-paragraph="116">2. Chat server 1 obtains a message ID from the ID generator.<br>
2. 聊天服务器 1 从 ID 生成器获取消息 ID。</p>
<p data-word-paragraph="117">3. Chat server 1 sends the message to the message sync queue.<br>
3. 聊天服务器 1 将消息发送到消息同步队列。</p>
<p data-word-paragraph="118">4. The message is stored in a key-value store.<br>
4. 消息存储在键值存储中。</p>
<p data-word-paragraph="119">5.a. If User B is online, the message is forwarded to Chat server 2 where User B is connected.<br>
5.a.如果用户 B 在线，消息会转发到连接用户 B 的聊天服务器 2。</p>
<p data-word-paragraph="120">5.b. If User B is offline, a push notification is sent from push notification (PN) servers.<br>
5.b。如果用户 B 处于离线状态，则会从推送通知（PN）服务器发送推送通知。</p>
<p data-word-paragraph="121">6. Chat server 2 forwards the message to User B. There is a persistent WebSocket connection between User B and Chat server 2.<br>
6. 聊天服务器 2 将消息转发给用户 B。用户 B 与聊天服务器 2 之间存在持久的 WebSocket 连接。</p>
<p data-word-paragraph="122">Message synchronization across multiple devices<br>
跨多设备进行消息同步</p>
<p data-word-paragraph="123">Many users have multiple devices. We will explain how to sync messages across multiple devices. Figure 13 shows an example of message synchronization.<br>
许多用户拥有多台设备。我们将解释如何在多台设备上同步消息。图 13 展示了消息同步的一个示例。</p>
<p data-word-paragraph="124">Figure 13  图13</p>
<p data-word-paragraph="125">In Figure 13, user A has two devices: a phone and a laptop. When User A logs in to the chat app with her phone, it establishes a WebSocket connection with Chat server 1. Similarly, there is a connection between the laptop and Chat server 1.<br>
在图 13 中，用户 A 有两个设备：一部手机和一台笔记本电脑。当用户 A 用手机登录聊天应用时，它会与聊天服务器 1 建立 WebSocket 连接。同样，笔记本和聊天服务器 1 之间也有连接。</p>
<p data-word-paragraph="126">Each device maintains a variable called cur_max_message_id, which keeps track of the latest message ID on the device. Messages that satisfy the following two conditions are considered as news messages:<br>
每个设备都维护一个名为 cur_max_message_id 的变量，用于跟踪设备上最新的消息 ID。满足以下两个条件的消息被视为新闻消息：</p>
<p data-word-paragraph="127">The recipient ID is equal to the currently logged-in user ID.<br>
收件人 ID 等于当前登录的用户 ID。</p>
<p data-word-paragraph="128">Message ID in the key-value store is larger than cur_max_message_id.<br>
键值存储中的消息 ID 大于 cur_max_message_id。</p>
<p data-word-paragraph="129">With distinct cur_max_message_id on each device, message synchronization is easy as each device can get new messages from the KV store.<br>
由于每个设备都有不同的 cur_max_message_id，消息同步非常简单，因为每个设备都能从 KV 存储库获取新的消息。</p>
<p data-word-paragraph="130">Small group chat flow<br>
小型群聊流程</p>
<p data-word-paragraph="131">In comparison to the one-on-one chat, the logic of group chat is more complicated. Figures 12-14 and 12-15 explain the flow.<br>
与一对一聊天相比，群聊的逻辑更为复杂。图12-14和图12-15解释了流动过程。</p>
<p data-word-paragraph="132">Figure 14  图14</p>
<p data-word-paragraph="133">Figure 14 explains what happens when User A sends a message in a group chat. Assume there are 3 members in the group (User A, User B and user C). First, the message from User A is copied to each group member’s message sync queue: one for User B and the second for User C. You can think of the message sync queue as an inbox for a recipient. This design choice is good for small group chat because:<br>
图 14 解释了当用户 A 在群聊中发送消息时会发生什么。假设组中有 3 名成员（用户 A、用户 B 和用户 C）。首先，用户 A 的消息会被复制到每个组成员的消息同步队列：一个给用户 B，另一个给用户 C。你可以把消息同步队列想象成收件人的收件箱。这种设计选择适合小型群聊，因为：</p>
<p data-word-paragraph="134">it simplifies message sync flow as each client only needs to check its own inbox to get new messages.<br>
它简化了消息同步流程，因为每个客户端只需检查自己的收件箱即可接收新消息。</p>
<p data-word-paragraph="135">when the group number is small, storing a copy in each recipient’s inbox is not too expensive.<br>
当组数较少时，在每个收件人的收件箱中存储一份副本并不会太昂贵。</p>
<p data-word-paragraph="136">WeChat uses a similar approach, and it limits a group to 500 members [8]. However, for groups with a lot of users, storing a message copy for each member is not acceptable.<br>
微信采用类似的方法，它将一个群组限制在500人以内[8]。然而，对于用户众多的群组，为每个成员存储一份消息副本是不可接受的。</p>
<p data-word-paragraph="137">On the recipient side, a recipient can receive messages from multiple users. Each recipient has an inbox (message sync queue) which contains messages from different senders. Figure 15 illustrates the design.<br>
在收件人端，收件人可以接收来自多个用户的消息。每个收件人都有一个收件箱（消息同步队列），其中包含来自不同发件人的消息。图15展示了该设计。</p>
<p data-word-paragraph="138">Figure 15  图15</p>
<p data-word-paragraph="139">Online presence  在线存在</p>
<p data-word-paragraph="140">An online presence indicator is an essential feature of many chat applications. Usually, you can see a green dot next to a user’s profile picture or username. This section explains what happens behind the scenes.<br>
在线存在状态指示器是许多聊天应用的重要功能。通常，你可以看到用户头像或用户名旁边有一个绿色点。本节将解释幕后发生的事情。</p>
<p data-word-paragraph="141">In the high-level design, presence servers are responsible for managing online status and communicating with clients through WebSocket. There are a few flows that will trigger online status change. Let us examine each of them.<br>
在高层设计中，在线服务器负责管理在线状态并通过 WebSocket 与客户端通信。有几种流程会触发在线状态变更。让我们逐一审视。</p>
<p data-word-paragraph="142">User login  用户登录</p>
<p data-word-paragraph="143">The user login flow is explained in the “Service Discovery” section. After a WebSocket connection is built between the client and the real-time service, user A’s online status and last_active_at timestamp are saved in the KV store. Presence indicator shows the user is online after she logs in.<br>
用户登录流程在“服务发现”部分中有说明。在客户端与实时服务之间建立 WebSocket 连接后，用户 A 的在线状态和 last_active_at 时间戳会被保存在 KV 存储中。在线状态指示显示用户登录后处于在线状态。</p>
<p data-word-paragraph="144">Figure 16  图16</p>
<p data-word-paragraph="145">User logout  用户注销</p>
<p data-word-paragraph="146">When a user logs out, it goes through the user logout flow as shown in Figure 17. The online status is changed to offline in the KV store. The presence indicator shows a user is offline.<br>
当用户注销时，会按照用户注销流程进行，如图 17 所示。KV 商店中的联机状态会被更改为离线。在线状态指示显示用户处于离线状态。</p>
<p data-word-paragraph="147">Figure 17  图17</p>
<p data-word-paragraph="148">User disconnection  用户断开连接</p>
<p data-word-paragraph="149">We all wish our internet connection is consistent and reliable. However, that is not always the case; thus, we must address this issue in our design. When a user disconnects from the internet, the persistent connection between the client and server is lost. A naive way to handle user disconnection is to mark the user as offline and change the status to online when the connection re-establishes. However, this approach has a major flaw. It is common for users to disconnect and reconnect to the internet frequently in a short time. For example, network connections can be on and off while a user goes through a tunnel. Updating online status on every disconnect/reconnect would make the presence indicator change too often, resulting in poor user experience.<br>
我们都希望自己的网络连接能稳定可靠。然而，情况并非总是如此;因此，我们必须在设计中正视这一问题。当用户断开互联网连接时，客户端与服务器之间的持久连接会丢失。处理用户断线的一个简单方法是将用户标记为离线，并在连接重新建立时将状态更改为在线。然而，这种方法存在一个重大缺陷。用户在短时间内频繁断网又重新连接是很常见的。例如，用户通过隧道时网络连接可以开启或关闭。每次断开/重连更新在线状态会让在线指示器变动过频繁，导致用户体验变差。</p>
<p data-word-paragraph="150">We introduce a heartbeat mechanism to solve this problem. Periodically, an online client sends a heartbeat event to presence servers. If presence servers receive a heartbeat event within a certain time, say x seconds from the client, a user is considered as online. Otherwise, it is offline.<br>
我们引入了心跳机制来解决这个问题。在线客户端会定期向在线状态服务器发送心跳事件。如果在线服务器在客户端发出的某一特定时间内（比如 x 秒）收到心跳事件，则该用户被视为在线。否则，它就是离线状态。</p>
<p data-word-paragraph="151">In Figure 18, the client sends a heartbeat event to the server every 5 seconds. After sending 3 heartbeat events, the client is disconnected and does not reconnect within x = 30 seconds (This number is arbitrarily chosen to demonstrate the logic). The online status is changed to offline.<br>
在图 18 中，客户端每 5 秒向服务器发送一次心跳事件。发送 3 次心跳事件后，客户端会被断开连接，并且在 x = 30 秒内不会重新连接（这个数字是为演示逻辑而任意选择的）。在线状态被更改为离线。</p>
<p data-word-paragraph="152">Figure 18  图18</p>
<p data-word-paragraph="153">Online status fanout  在线状态</p>
<p data-word-paragraph="154">How do user A’s friends know about the status changes? Figure 19 explains how it works. Presence servers use a publish-subscribe model, in which each friend pair maintains a channel. When User A’s online status changes, it publishes the event to three channels, channel A-B, A-C, and A-D. Those three channels are subscribed by User B, C, and D, respectively. Thus, it is easy for friends to get online status updates. The communication between clients and servers is through real-time WebSocket.<br>
用户 A 的朋友怎么知道状态变化？图 19 解释了其工作原理。在线状态服务器采用发布-订阅模式，每对好友维护一个频道。当用户 A 的在线状态发生变化时，它会将事件发布到三个频道：频道 A-B、A-C 和 A-D。这三个频道分别由用户 B、C 和 D 订阅。因此，朋友们可以轻松获得在线状态更新。客户端与服务器之间的通信通过实时 WebSocket 进行。</p>
<p data-word-paragraph="155">Figure 19  图19</p>
<p data-word-paragraph="156">The above design is effective for a small user group. For instance, WeChat uses a similar approach because its user group is capped to 500. For larger groups, informing all members about online status is expensive and time consuming. Assume a group has 100,000 members. Each status change will generate 100,000 events. To solve the performance bottleneck, a possible solution is to fetch online status only when a user enters a group or manually refreshes the friend list.<br>
上述设计对于小用户群来说是有效的。例如，微信采用类似方法，其用户群被限制在500人。对于较大的团体来说，告知所有成员在线状态既昂贵又耗时。假设一个小组有 100,000 名成员。每次状态变化都会产生10万次事件。为解决性能瓶颈，一种可能的解决方案是仅在用户进入群组或手动刷新好友列表时获取在线状态。</p>
<p data-word-paragraph="157">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="158">In this chapter, we presented a chat system architecture that supports both 1-to-1 chat and small group chat. WebSocket is used for real-time communication between the client and server. The chat system contains the following components: chat servers for real-time messaging, presence servers for managing online presence, push notification servers for sending push notifications, key-value stores for chat history persistence and API servers for other functionalities.<br>
在本章中，我们介绍了一种既支持一对一聊天又支持小型群聊的聊天系统架构。WebSocket 用于客户端与服务器之间的实时通信。聊天系统包含以下组件：用于实时消息发送的聊天服务器、用于管理在线状态的在线状态服务器、用于发送推送通知的推送通知服务器、用于聊天历史持久化的键值存储以及用于其他功能的 API 服务器。</p>
<p data-word-paragraph="159">If you have extra time at the end of the interview, here are additional talking points:<br>
如果你在面试结束时有空，以下是额外的谈话要点：</p>
<p data-word-paragraph="160">Extend the chat app to support media files such as photos and videos. Media files are significantly larger than text in size. Compression, cloud storage, and thumbnails are interesting topics to talk about.<br>
扩展聊天应用以支持照片和视频等媒体文件。媒体文件在大小上明显大于文本。压缩、云存储和缩略图都是值得讨论的有趣话题。</p>
<p data-word-paragraph="161">End-to-end encryption. Whatsapp supports end-to-end encryption for messages. Only the sender and the recipient can read messages. Interested readers should refer to the article in the reference materials [9].<br>
端到端加密。WhatsApp 支持消息的端到端加密。只有发送者和接收方可以读取邮件。感兴趣的读者应参考参考资料中的文章[9]。</p>
<p data-word-paragraph="162">Caching messages on the client-side is effective to reduce the data transfer between the client and server.<br>
在客户端缓存消息有效减少客户端与服务器之间的数据传输。</p>
<p data-word-paragraph="163">Improve load time. Slack built a geographically distributed network to cache users’ data, channels, etc. for better load time [10].<br>
提升加载时间。Slack 构建了一个地理分布式网络，用于缓存用户的数据、通道等，以提升加载速度[10]。</p>
<p data-word-paragraph="164">Error handling.  处理错误。</p>
<p data-word-paragraph="165">The chat server error. There might be hundreds of thousands, or even more persistent connections to a chat server. If a chat server goes offline, service discovery (Zookeeper) will provide a new chat server for clients to establish new connections with.<br>
聊天服务器错误。可能有数十万，甚至更持久的聊天服务器连接。如果聊天服务器离线，服务发现（Zookeeper）将为客户端提供一个新的聊天服务器以建立新连接。</p>
<p data-word-paragraph="166">Message resent mechanism. Retry and queueing are common techniques for resending messages.<br>
消息重发机制。重试和排队是重发消息的常用技术。</p>
<p data-word-paragraph="167">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="168">Reference materials  参考材料</p>
<p data-word-paragraph="169">[1] Erlang at Facebook:  [1] Erlang 在 Facebook 上的页面：<br>
https://www.erlang-factory.com/upload/presentations/31/EugeneLetuchy-ErlangatFacebook.pdf</p>
<p data-word-paragraph="170">[2] Messenger and WhatsApp process 60 billion messages a day:<br>
[2] Messenger 和 WhatsApp 每天处理 600 亿条消息：<br>
https://www.theverge.com/2016/4/12/11415198/facebook-messenger-whatsapp-number-messages-vs-sms-f8-2016</p>
<p data-word-paragraph="171">[3] Long tail: https://en.wikipedia.org/wiki/Long_tail<br>
[3] 长尾：https://en.wikipedia.org/wiki/Long_tail</p>
<p data-word-paragraph="172">[4] The Underlying Technology of Messages:<br>
[4] 消息的基础技术：<br>
https://www.facebook.com/notes/facebook-engineering/the-underlying-technology-of-messages/454991608919/</p>
<p data-word-paragraph="173">[5] How Discord Stores Billions of Messages:<br>
[5] Discord 如何存储数十亿条消息：<br>
https://discord.com/blog/how-discord-stores-billions-of-messages</p>
<p data-word-paragraph="174">[6] Announcing Snowflake: https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html<br>
[6] 宣布雪花：https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html</p>
<p data-word-paragraph="175">[7] Apache ZooKeeper: https://zookeeper.apache.org/<br>
[7] Apache ZooKeeper：https://zookeeper.apache.org/</p>
<p data-word-paragraph="176">[8] From nothing: the evolution of WeChat background system (Article in Chinese):<br>
[8] 从无到有：微信背景系统的演变（中文文章）：<br>
https://www.infoq.cn/article/the-road-of-the-growth-weixin-background</p>
<p data-word-paragraph="177">[9] End-to-end encryption: https://faq.whatsapp.com/en/android/28030015/<br>
[9] 端到端加密：https://faq.whatsapp.com/en/android/28030015/</p>
<p data-word-paragraph="178">[10] Flannel: An Application-Level Edge Cache to Make Slack Scale:<br>
[10] Flannel：一个应用级边缘缓存，用于让 Slack 扩展：<br>
https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale-b8a6400e2f6b</p>
</div>

## 要设计哪一种聊天应用 {#part-1}

聊天应用随处可见，但产品的侧重点各不相同。先弄清楚面试官问的是一对一聊天，还是群聊。

**图 12-1.** 常见聊天产品与不同使用场景

![常见聊天产品与不同使用场景](/design-notes/cases/ch12/fig-12-1.svg)

Facebook Messenger、微信、WhatsApp 都支持一对一聊天。Slack 侧重办公群聊，面向游戏用户的 Discord 还要考虑大型群组互动与低延迟语音。若题目想看的是私聊系统，只讨论群聊就偏离了目标。

## 第一步　理解问题并确定设计范围 {#part-2}

**候选人**　需要一对一还是群聊？  
**面试官**　两种都要。

**候选人**　支持手机还是网页？  
**面试官**　两者都支持。

**候选人**　面向初创产品还是大型应用？  
**面试官**　需要支持五千万日活跃用户。

**候选人**　每个群最多多少人？  
**面试官**　100 人。

**候选人**　有哪些功能，支持附件吗？  
**面试官**　私聊、群聊、在线状态。暂时只支持文本消息。

**候选人**　单条消息有大小限制吗？  
**面试官**　文本长度必须小于十万个字符。

**候选人**　需要端到端加密吗？  
**面试官**　暂时不要求，有时间可以讨论。

**候选人**　聊天记录保存多久？  
**面试官**　永久保存。

本章以类似 Messenger 的应用为例，重点是低延迟私聊、最多百人的小群、在线状态、同一账号同时登录多台设备，以及推送通知。

## 第二步　提出总体设计并达成共识 {#part-3}

浏览器和移动端各自连接聊天服务。服务接收消息，找到正确的收件人并转发。如果对方离线，就在服务器端保留消息，等待对方上线。

**图 12-2.** 聊天服务负责存储和转发，双方各自连接服务器

![聊天服务负责存储和转发，双方各自连接服务器](/design-notes/cases/ch12/fig-12-2.svg)

选择何种协议十分重要。发送消息可以从普通 HTTP 请求开始。发送方连接聊天服务，提交消息，由服务转交给接收者。保持连接（keep-alive）可以复用底层连接，减少 TCP 握手。早期 Facebook 聊天应用 [\[1\]](#ref-1) 就用 HTTP 发送消息。

接收端的问题更棘手。传统 HTTP 请求由客户端发起，服务器要怎样主动送来新消息？先比较轮询、长轮询和 WebSocket。

### 轮询 {#part-4}

客户端定期询问有没有新消息。轮询越频繁，开销越大。如果多数时候答案都是否定的，服务器的大量工作就浪费在空响应上。

**图 12-3.** 客户端定期查询，即使没有消息也会收到回复

![客户端定期查询，即使没有消息也会收到回复](/design-notes/cases/ch12/fig-12-3.svg)

### 长轮询 {#part-5}

客户端发起查询后，服务器保持请求，等待新消息到达或超时。收到响应后客户端立即发起下一次请求。

**图 12-4.** 有消息就返回，没有消息则等到超时再发起下一轮

![有消息就返回，没有消息则等到超时再发起下一轮](/design-notes/cases/ch12/fig-12-4.svg)

这里有三个缺点。发送者和接收者可能连在不同机器上。采用轮转负载均衡时，收到发送请求的服务器未必持有接收者的长轮询请求。服务器也很难及时知道客户端是否断线。即使用户很少聊天，仍要在超时后重新请求。

### WebSocket {#part-6}

WebSocket 常用于服务器异步推送更新。连接由客户端发起，先通过 HTTP 握手，再升级为可持续双向通信的 WebSocket 连接。它通常使用 HTTP 和 HTTPS 也使用的 80 或 443 端口，在常见防火墙环境下也能工作。

**图 12-5.** 通过 HTTP 握手升级连接，此后双方都可以发送消息

![通过 HTTP 握手升级连接，此后双方都可以发送消息](/design-notes/cases/ch12/fig-12-5.svg)

既然 WebSocket 支持双向通信，发送方也可以使用它。统一收发协议能简化客户端和服务器的实现。相应地，服务端要能高效管理大量长期存在的连接。

**图 12-6.** 发送方和接收方分别与聊天服务建立 WebSocket 连接

![发送方和接收方分别与聊天服务建立 WebSocket 连接](/design-notes/cases/ch12/fig-12-6.svg)

### 系统由哪些服务组成 {#part-7}

实时消息采用 WebSocket。注册、登录、用户资料等功能仍可按常规 HTTP 请求与响应实现。

**图 12-7.** 无状态服务、有状态的聊天服务和第三方推送

![无状态服务、有状态的聊天服务和第三方推送](/design-notes/cases/ch12/fig-12-7.svg)

**无状态服务**处理登录、注册、资料和群组管理等。负载均衡器按路径路由。这些功能可以做成单体或微服务，也可以接入现成服务。服务发现会给客户端提供可连接的聊天服务器主机名。

**有状态的聊天服务**持有持久连接。只要服务器工作正常，客户端一般不会更换机器。服务发现需要与聊天服务配合，避免某些机器过载。

**第三方集成**中最重要的是推送，即使应用没有运行，也能告诉用户有新消息，参见[第 10 章](/design-notes/cases/ch10/)。

### 一台服务器能放下吗 {#part-8}

小规模时，可以把这些功能放在一台机器上。即使按本题规模，也值得先估算连接成本。假设一百万用户同时在线，每个连接粗略占用 10 KB 内存，总共约 10 GB。具体数字很大程度上取决于实现语言。

这只能作为讨论的起点。单台机器能容纳连接，也会带来单点故障等风险。改进后的设计如下。

**图 12-8.** 由聊天、在线状态、API 和通知服务分担请求，键值存储保存历史

![由聊天、在线状态、API 和通知服务分担请求，键值存储保存历史](/design-notes/cases/ch12/fig-12-8.svg)

客户端通过 WebSocket 与聊天服务器实时收发消息。在线状态服务器维护用户是否在线。API 服务器处理登录、注册和资料修改。通知服务器发送推送。键值存储保留聊天历史，离线用户返回后仍能看到之前的记录。

### 按访问模式选择存储 {#part-9}

选择关系数据库还是 NoSQL，要先看数据类型和读写模式。

用户资料、设置和好友关系属于通用数据，可以交给成熟的关系数据库，用复制和分片提升可用性和扩展能力。聊天历史则有不同的特点。

- 规模极大。原文引用的报道 [\[2\]](#ref-2) 称 Messenger 与 WhatsApp 合计每天处理约 600 亿条消息。
- 绝大部分访问集中在近期记录，旧消息很少翻看。
- 搜索、查看提及和跳到指定消息需要随机访问历史。
- 一对一聊天的读写比约为 1∶1。

本章推荐键值存储。它易于横向扩展，访问延迟低。原文指出，传统关系数据库的索引规模很大时，随机读取长尾历史数据 [\[3\]](#ref-3) 的代价可能很高。文中列举了 Messenger 使用 HBase [\[4\]](#ref-4) 和 Discord 使用 Cassandra [\[5\]](#ref-5) 的案例。

### 私聊与群聊的消息表 {#part-10}

私聊表以 `message_id` 作主键，并用它确定消息顺序。两条消息可能同时产生，所以只靠 `created_at` 无法确定先后。

**图 12-9.** 私聊消息以 message\_id 为主键

![私聊消息以 message\_id 为主键](/design-notes/cases/ch12/fig-12-9.svg)

群聊中，频道和群在这里指同一个概念。复合主键是 `(channel_id, message_id)`。由于查询都在特定频道内完成，选择 `channel_id` 作分区键。

**图 12-10.** 群聊消息按 channel\_id 分区，用复合主键标识记录

![群聊消息按 channel\_id 分区，用复合主键标识记录](/design-notes/cases/ch12/fig-12-10.svg)

### 怎样生成消息 ID {#part-11}

ID 要唯一，并按时间排序，新记录应当有更大的 ID。MySQL 支持 `auto_increment`，但很多 NoSQL 系统不提供这个功能。也可以用[第 7 章](/design-notes/cases/ch7/)讨论过的 Snowflake [\[6\]](#ref-6) 生成全局 64 位序列。

另一种更简单的办法是在每个会话中单独生成序号。只要求私聊或群聊内部有序时，局部唯一就够了。

## 第三步　深入设计 {#part-12}

### 服务发现 {#part-13}

服务发现根据地理位置和服务器容量等条件，为客户端推荐聊天服务器。Apache ZooKeeper [\[7\]](#ref-7) 可以用来登记可用的实例，服务发现逻辑根据预设条件挑选机器。

**图 12-11.** 用户 A 登录，完成认证后连接聊天服务器 2

![用户 A 登录，完成认证后连接聊天服务器 2](/design-notes/cases/ch12/fig-12-11.svg)

用户 A 发起登录。负载均衡器把请求发送到 API 服务器。认证后，服务发现选出聊天服务器 2，将地址返回给 A。A 随后通过 WebSocket 与这台服务器连接。

### 一对一聊天 {#part-14}

**图 12-12.** A 的消息写入同步队列，B 在线或离线时走不同的投递路径

![A 的消息写入同步队列，B 在线或离线时走不同的投递路径](/design-notes/cases/ch12/fig-12-12.svg)

- A 向聊天服务器 1 发送消息。
- 服务器 1 向 ID 生成器申请消息 ID。
- 服务器 1 将消息放入同步队列。
- 消息写入键值存储。
- 如果 B 在线，消息转到 B 所连接的聊天服务器 2。如果 B 离线，则由推送服务器发送提醒。
- 在线时，服务器 2 通过与 B 已有的 WebSocket 连接转发消息。

### 跨设备同步 {#part-15}

**图 12-13.** 同一账号在手机和笔记本上分别维护同步进度

![同一账号在手机和笔记本上分别维护同步进度](/design-notes/cases/ch12/fig-12-13.svg)

A 在手机和笔记本上登录，两台设备分别与聊天服务器 1 建立 WebSocket 连接。每台设备维护 `cur_max_message_id`，记录本机已收到的最大消息 ID。新消息需要同时满足两个条件。

- 收件人的用户 ID 等于当前登录用户。
- 键值存储中的消息 ID 大于本设备的 `cur_max_message_id`。

图中手机的进度是 653，笔记本是 842。两台设备各自按进度获取新消息。

> **译注**　如果采用前面提到的会话内局部序号，同步进度也应按相应会话维护。不同会话的局部编号不能直接比较。

### 小型群聊 {#part-16}

假设群里有 A、B、C 三人。A 发送一条消息，系统各复制一份给 B 和 C 的消息同步队列。可以把这个队列看成收件箱。

**图 12-14.** 群成员 A 发出一条消息，分别进入 B 和 C 的收件箱

![群成员 A 发出一条消息，分别进入 B 和 C 的收件箱](/design-notes/cases/ch12/fig-12-14.svg)

客户端只需检查自己的收件箱，同步逻辑很简单。群人数较少时，为每个收件人存一份消息也负担得起。原文以微信的 500 人群为例 [\[8\]](#ref-8)。如果群很大，给每人都保存副本的开销就难以接受。

从接收方看，多个发送者的消息都进入同一个收件箱。

**图 12-15.** A、B 发给 C 的消息汇入 C 的同步队列

![A、B 发给 C 的消息汇入 C 的同步队列](/design-notes/cases/ch12/fig-12-15.svg)

### 登录与退出 {#part-17}

用户名或头像旁的绿色圆点表示在线。在线状态服务通过 WebSocket 与客户端通信。用户 A 登录并建立连接后，系统将在线状态和 `last_active_at` 时间戳写入键值存储。

**图 12-16.** 建立连接后记录在线状态和最后活跃时间

![建立连接后记录在线状态和最后活跃时间](/design-notes/cases/ch12/fig-12-16.svg)

用户主动退出时，客户端调用退出接口，在线状态服务把存储中的状态更新为离线。

**图 12-17.** 主动退出后把状态改为离线

![主动退出后把状态改为离线](/design-notes/cases/ch12/fig-12-17.svg)

### 断线与心跳 {#part-18}

穿过隧道时，手机网络可能反复断开和恢复。若每次断线立即标为离线，重新连接又马上显示在线，状态就会频繁闪动。

客户端定期向在线状态服务器发送心跳。过去 x 秒内收到心跳就视为在线，超过这个时间仍未收到才改为离线。示例中每 5 秒发送一次，发送三次后断线，30 秒没有新心跳才判定离线。这里的数字只是演示用的参数。

**图 12-18.** 心跳间隔为 5 秒，最后一次心跳之后等待 30 秒

![心跳间隔为 5 秒，最后一次心跳之后等待 30 秒](/design-notes/cases/ch12/fig-12-18.svg)

### 把状态变化告诉好友 {#part-19}

在线状态服务使用发布订阅机制，为每对好友维护一个频道。A 的状态变化时，分别向 A-B、A-C 和 A-D 发布事件，B、C、D 订阅各自的频道，并通过 WebSocket 实时获得更新。

**图 12-19.** 好友订阅各自的状态频道

![好友订阅各自的状态频道](/design-notes/cases/ch12/fig-12-19.svg)

这适用于较小群体。一个十万人群中，每次状态变化都可能引出十万次通知。可改成进入群组或手动刷新好友列表时再获取状态。

## 第四步　总结 {#part-20}

WebSocket 负责实时通信，聊天服务器和在线状态服务器维护会话与状态，推送服务器通知离线用户。键值存储保存历史，其余请求由 API 服务器处理。面试还有时间时可以继续讨论以下话题。

- 支持图片和视频时讨论压缩、云存储和缩略图。
- WhatsApp 的端到端加密让消息只有收发双方可以阅读 [\[9\]](#ref-9)。
- 客户端缓存可以减少网络传输。Slack 还用地理分布的网络缓存用户与频道数据，缩短加载时间 [\[10\]](#ref-10)。
- 当持有大量连接的聊天服务器下线时，通过服务发现取得新地址并重连。对失败的消息可以排队并重发。

## 参考资料 {#references}

**[1]** [Erlang at Facebook](https://www.erlang-factory.com/upload/presentations/31/EugeneLetuchy-ErlangatFacebook.pdf)
{#ref-1 .case-source}

**[2]** [Messenger and WhatsApp process 60 billion messages a day](https://www.theverge.com/2016/4/12/11415198/facebook-messenger-whatsapp-number-messages-vs-sms-f8-2016)
{#ref-2 .case-source}

**[3]** [Long tail](https://en.wikipedia.org/wiki/Long_tail)
{#ref-3 .case-source}

**[4]** [The Underlying Technology of Messages](https://www.facebook.com/notes/facebook-engineering/the-underlying-technology-of-messages/454991608919/)
{#ref-4 .case-source}

**[5]** [How Discord Stores Billions of Messages](https://discord.com/blog/how-discord-stores-billions-of-messages)
{#ref-5 .case-source}

**[6]** [Announcing Snowflake](https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake.html)
{#ref-6 .case-source}

**[7]** [Apache ZooKeeper](https://zookeeper.apache.org/)
{#ref-7 .case-source}

**[8]** [From nothing: the evolution of WeChat background system (Article in Chinese)](https://www.infoq.cn/article/the-road-of-the-growth-weixin-background)
{#ref-8 .case-source}

**[9]** [End-to-end encryption](https://faq.whatsapp.com/en/android/28030015/)
{#ref-9 .case-source}

**[10]** [Flannel: An Application-Level Edge Cache to Make Slack Scale](https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale-b8a6400e2f6b)
{#ref-10 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>连接协议 · 5 组</summary>
  <div><ul>
<li><strong>轮询</strong>　周期性询问服务器是否有消息。</li>
<li><strong>长轮询</strong>　服务器等消息到达或超时才响应。</li>
<li><strong>WebSocket</strong>　支持持续双向通信的协议。</li>
<li><strong>握手</strong>　双方在开始通信时确认连接参数的过程。</li>
<li><strong>长连接</strong>　多次通信复用同一条连接。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>服务与数据 · 6 组</summary>
  <div><ul>
<li><strong>有状态服务</strong>　需要记住具体连接或会话的服务。</li>
<li><strong>服务发现</strong>　帮助客户端找到可用服务实例的机制。</li>
<li><strong>分区键</strong>　决定一条记录存放到哪个分区的字段。</li>
<li><strong>复合主键</strong>　由多个字段共同标识一条记录。</li>
<li><strong>长尾</strong>　大量各自很少被访问的历史记录。</li>
<li><strong>游标</strong>　记录某个设备已经同步到的位置。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>即时消息 · 5 组</summary>
  <div><ul>
<li><strong>同步队列</strong>　暂存需要传给接收者的消息。</li>
<li><strong>心跳</strong>　周期发送的存活信号。</li>
<li><strong>在线状态</strong>　表示用户当前是否可达的信息。</li>
<li><strong>发布订阅</strong>　发布者向频道写入事件，订阅者接收更新。</li>
<li><strong>推送</strong>　应用未运行时也能触达设备的提醒。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

聊天应用同时需要低延迟的双向通信和长期可靠的历史记录。WebSocket 维持实时连接，服务发现帮助客户端找到合适的聊天服务器。消息 ID 决定顺序，也让不同设备能独立追赶进度。小群可以为成员分别维护收件箱，在线状态则通过心跳和发布订阅传播。

## 三、按原文顺序梳理的 51 个知识点 {#study-points}

### 要设计哪一种聊天应用 {#study-part-1}

[回看译文](#part-1) · [图 12-1](#fig-12-1)
{.study-source}

1. *核心* **产品差异**　私聊、小群、大型社区和实时语音对系统的要求不同。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **容量目标**　五千万日活跃用户。
3. *核心* **消息边界**　只收发少于十万个字符的文本。
4. *核心* **历史记录**　消息永久保存。
5. *支撑* **会话规模**　群聊最多 100 人。
6. *支撑* **多设备**　一个账号可同时保持多个会话。

### 第二步　提出总体设计并达成共识 {#study-part-3}

[回看译文](#part-3) · [图 12-2](#fig-12-2)
{.study-source}

7. *核心* **中转职责**　接收、定位接收者、转发和保留离线消息。
8. *支撑* **连接复用**　减少反复建立 TCP 连接的成本。

### 轮询 {#study-part-4}

[回看译文](#part-4) · [图 12-3](#fig-12-3)
{.study-source}

9. *核心* **空查询**　无新消息时仍反复请求会浪费资源。

### 长轮询 {#study-part-5}

[回看译文](#part-5) · [图 12-4](#fig-12-4)
{.study-source}

10. *核心* **等待条件**　新消息或超时结束本次等待。
11. *支撑* **路由问题**　接收消息的机器未必持有目标用户连接。
12. *支撑* **空闲开销**　没有新消息也要定期续发请求。

### WebSocket {#study-part-6}

[回看译文](#part-6) · [图 12-5](#fig-12-5) · [图 12-6](#fig-12-6)
{.study-source}

13. *核心* **双向通信**　升级后的同一连接允许两端主动发送数据。
14. *支撑* **发起方**　由客户端发起握手。
15. *支撑* **连接管理**　长期占用的连接需要由服务端维护。

### 系统由哪些服务组成 {#study-part-7}

[回看译文](#part-7) · [图 12-7](#fig-12-7)
{.study-source}

16. *核心* **状态来源**　活跃连接固定在具体聊天服务器上。
17. *核心* **常规**　API 登录与资料管理可以使用无状态服务。
18. *支撑* **第三方推送**　应用没有运行时也能提醒用户。

### 一台服务器能放下吗 {#study-part-8}

[回看译文](#part-8) · [图 12-8](#fig-12-8)
{.study-source}

19. *背景* **内存示例**　一百万个连接每个 10 KB，合计约 10 GB。
20. *核心* **单机风险**　仅凭内存够用无法消除单点故障。
21. *支撑* **职责拆分**　在线状态、实时聊天、通用 API 和通知分别处理。

### 按访问模式选择存储 {#study-part-9}

[回看译文](#part-9)
{.study-source}

22. *核心* **通用数据**　资料与设置可交给关系型数据库。
23. *核心* **历史数据**　大量消息以近期读取为主，同时存在旧消息随机访问。
24. *支撑* **长尾查询**　搜索、提及和跳转要求支持按需定位。
25. *支撑* **读写比**　私聊读写量大致相当。
26. *背景* **实践案例**　原文列举 HBase 与 Cassandra。

### 私聊与群聊的消息表 {#study-part-10}

[回看译文](#part-10) · [图 12-9](#fig-12-9) · [图 12-10](#fig-12-10)
{.study-source}

27. *核心* **主键选择**　私聊使用消息 ID，群聊组合频道和消息 ID。
28. *支撑* **分区依据**　群查询范围限定在一个频道内。

### 怎样生成消息 ID {#study-part-11}

[回看译文](#part-11)
{.study-source}

29. *核心* **排序条件**　同一会话里用可排序的唯一标识决定先后。
30. *支撑* **全局方案**　使用 Snowflake 生成 64 位 ID。
31. *支撑* **局部方案**　仅在会话内维护序列。

### 服务发现 {#study-part-13}

[回看译文](#part-13) · [图 12-11](#fig-12-11)
{.study-source}

32. *核心* **选择标准**　地理位置和可用容量影响连接分配。
33. *支撑* **建立顺序**　登录认证后取得服务器地址，再建立长连接。

### 一对一聊天 {#study-part-14}

[回看译文](#part-14) · [图 12-12](#fig-12-12)
{.study-source}

34. *核心* **在线路径**　路由到接收者已连接的服务器。
35. *核心* **离线路径**　保存消息并发出推送提醒。
36. *支撑* **入队之前**　分配用于排序和同步的 ID。

### 跨设备同步 {#study-part-15}

[回看译文](#part-15) · [图 12-13](#fig-12-13)
{.study-source}

37. *核心* **设备游标**　各设备独立记录已收到的最大消息 ID。
38. *核心* **增量条件**　先匹配接收者，再比较消息编号。
39. *背景* **进度差异**　手机和电脑可从不同位置开始同步。

### 小型群聊 {#study-part-16}

[回看译文](#part-16) · [图 12-14](#fig-12-14) · [图 12-15](#fig-12-15)
{.study-source}

40. *核心* **按收件人复制**　小群用更多写入简化客户端同步。
41. *支撑* **规模限制**　群人数增长会放大消息副本数量。
42. *支撑* **接收者视角**　一个收件箱可聚合多个发送者的消息。

### 登录与退出 {#study-part-17}

[回看译文](#part-17) · [图 12-16](#fig-12-16) · [图 12-17](#fig-12-17)
{.study-source}

43. *支撑* **登录**　建立连接后写入在线状态与活跃时间。
44. *支撑* **退出**　主动退出会触发明确的离线更新。

### 断线与心跳 {#study-part-18}

[回看译文](#part-18) · [图 12-18](#fig-12-18)
{.study-source}

45. *核心* **心跳窗口**　为短时网络抖动留出恢复时间。
46. *背景* **时间参数**　发送间隔 5 秒，超时阈值 30 秒。

### 把状态变化告诉好友 {#study-part-19}

[回看译文](#part-19) · [图 12-19](#fig-12-19)
{.study-source}

47. *核心* **状态分发**　按好友关系发布在线变化。
48. *核心* **大群优化**　在进入或刷新时按需查询。

### 第四步　总结 {#study-part-20}

[回看译文](#part-20)
{.study-source}

49. *支撑* **媒体扩展**　大文件需考虑压缩与缩略图。
50. *支撑* **缓存**　减少重复传输并改善加载速度。
51. *支撑* **故障恢复**　重新选择服务器、建立连接并重试消息。

## 四、逻辑关系 {#relations}

- 空轮询过多 `--因果-->` 长轮询等待 `--递进-->` 双向长连接
- 连接绑定具体服务器 `--因果-->` 需要发现与路由
- 消息 ID `--并列-->` 本机进度 `--递进-->` 增量同步
- 短暂断线 `--因果-->` 等待心跳超时 `--递进-->` 更新在线状态
- 小群逐人分发 `--对比-->` 大群按需查询状态

## 五、易混淆点 {#mixups}

1. **五千万日活就是五千万并发连接吗？** 日活统计一天，连接数关注某个时刻，原文另用一百万并发举例。
2. **为什么不能只按创建时间排序？** 同一时刻可能产生多条消息。
3. **手机收到了，电脑是否也一定收到了？** 设备连接和同步进度独立，电脑还可能需要补取。
4. **5 秒没有心跳就离线吗？** 5 秒是发送周期，本例到 30 秒才判离线。
5. **推送通知可以取代历史存储吗？** 推送提醒用户，消息正文仍需可持久读取。
6. **本章群聊上限是 100 还是 500？** 题设为 100，500 是原文举出的微信案例。

## 六、一句话总结 {#takeaway}

用长连接收发消息，用消息 ID 补齐历史，用心跳维护在线状态。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
