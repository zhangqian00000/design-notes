# 第 10 章 · 设计通知系统
[ByteByteGo · Design A Notification System](https://bytebytego.com/courses/system-design-interview/design-a-notification-system)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A Notification System<br>
设计通知系统</p>
<p data-word-paragraph="2">A notification system has already become a very popular feature for many applications in recent years. A notification alerts a user with important information like breaking news, product updates, events, offerings, etc. It has become an indispensable part of our daily life. In this chapter, you are asked to design a notification system.<br>
通知系统近年来已成为许多应用中非常流行的功能。通知会提醒用户，提供重要信息，如突发新闻、产品更新、活动、产品等。它已成为我们日常生活中不可或缺的一部分。在本章中，你被要求设计一个通知系统。</p>
<p data-word-paragraph="3">A notification is more than just mobile push notification. Three types of notification formats are: mobile push notification, SMS message, and Email. Figure 1 shows an example of each of these notifications.<br>
通知不仅仅是移动推送通知。通知形式有三种类型：移动推送通知、短信和电子邮件。图 1 展示了每种通知的示例。</p>
<p data-word-paragraph="4">Figure 1  图1</p>
<p data-word-paragraph="5">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="6">Building a scalable system that sends out millions of notifications a day is not an easy task. It requires a deep understanding of the notification ecosystem. The interview question is purposely designed to be open-ended and ambiguous, and it is your responsibility to ask questions to clarify the requirements.<br>
构建一个每天发送数百万条通知的可扩展系统绝非易事。这需要对通知生态系统有深入的理解。面试问题刻意设计成开放式且含糊其辞，你有责任提出问题以澄清要求。</p>
<p data-word-paragraph="7">Candidate: What types of notifications does the system support?<br>
候选人 ：系统支持哪些类型的通知？<br>
Interviewer: Push notification, SMS message, and email.<br>
面试官：推送通知、短信和电子邮件。</p>
<p data-word-paragraph="8">Candidate: Is it a real-time system?<br>
候选人： 这是一个实时系统吗？<br>
Interviewer: Let us say it is a soft real-time system. We want a user to receive notifications as soon as possible. However, if the system is under a high workload, a slight delay is acceptable.<br>
采访者： 假设这是一个软实时系统。我们希望用户能尽快收到通知。然而，如果系统负载较大，轻微延迟是可以接受的。</p>
<p data-word-paragraph="9">Candidate: What are the supported devices?<br>
候选人： 支持哪些设备？<br>
Interviewer: iOS devices, android devices, and laptop/desktop.<br>
采访者：iOS 设备、安卓设备以及笔记本电脑/台式机。</p>
<p data-word-paragraph="10">Candidate: What triggers notifications?<br>
候选人： 什么会触发通知？<br>
Interviewer: Notifications can be triggered by client applications. They can also be scheduled on the server-side.<br>
采访者： 通知可以由客户端应用程序触发。它们也可以在服务器端进行调度。</p>
<p data-word-paragraph="11">Candidate: Will users be able to opt-out?<br>
候选人： 用户能否选择退出？<br>
Interviewer: Yes, users who choose to opt-out will no longer receive notifications.<br>
采访者： 是的，选择退出的用户将不再收到通知。</p>
<p data-word-paragraph="12">Candidate: How many notifications are sent out each day?<br>
候选人： 每天会发送多少条通知？<br>
Interviewer: 10 million mobile push notifications, 1 million SMS messages, and 5 million emails.<br>
采访者：1000 万次移动推送通知、100 万条短信和 500 万封电子邮件。</p>
<p data-word-paragraph="13">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="14">This section shows the high-level design that supports various notification types: iOS push notification, Android push notification, SMS message, and Email. It is structured as follows:<br>
本节展示了支持多种通知类型的高层设计：iOS 推送通知、Android 推送通知、短信和电子邮件。其结构如下：</p>
<p data-word-paragraph="15">Different types of notifications<br>
不同类型的通知</p>
<p data-word-paragraph="16">Contact info gathering flow<br>
联系信息收集流程</p>
<p data-word-paragraph="17">Notification sending/receiving flow<br>
通知发送/接收流程</p>
<p data-word-paragraph="18">Different types of notifications<br>
不同类型的通知</p>
<p data-word-paragraph="19">We start by looking at how each notification type works at a high level.<br>
我们首先从高层次来看每种通知类型是如何工作的。</p>
<p data-word-paragraph="20">iOS push notification  iOS 推送通知</p>
<p data-word-paragraph="21">Figure 2  图2</p>
<p data-word-paragraph="22">We primarily need three components to send an iOS push notification:<br>
发送 iOS 推送通知主要需要三个组件：</p>
<p data-word-paragraph="23">Provider. A provider builds and sends notification requests to Apple Push Notification Service (APNS). To construct a push notification, the provider provides the following data:<br>
提供者。服务提供商构建并发送通知请求给 Apple 推送通知服务（APNS）。要构建推送通知，提供者提供以下数据：</p>
<p data-word-paragraph="24">Device token: This is a unique identifier used for sending push notifications.<br>
设备令牌：这是一个用于发送推送通知的唯一标识符。</p>
<p data-word-paragraph="25">Payload: This is a JSON dictionary that contains a notification’s payload. Here is an example:<br>
负载：这是一个包含通知负载的 JSON 字典。这里有一个例子：</p>
<p data-word-paragraph="26">{</p>
<p data-word-paragraph="27">   &quot;aps&quot;:{</p>
<p data-word-paragraph="28">      &quot;alert&quot;:{</p>
<p data-word-paragraph="29">         &quot;title&quot;:&quot;Game Request&quot;,</p>
<p data-word-paragraph="30">         &quot;body&quot;:&quot;Bob wants to play chess&quot;,</p>
<p data-word-paragraph="31">         &quot;action-loc-key&quot;:&quot;PLAY&quot;</p>
<p data-word-paragraph="32">      },</p>
<p data-word-paragraph="33">      &quot;badge&quot;:5</p>
<p data-word-paragraph="34">   }</p>
<p data-word-paragraph="35">}</p>
<p data-word-paragraph="36">APNS: This is a remote service provided by Apple to propagate push notifications to iOS devices.<br>
APNS：这是苹果提供的一项远程服务，用于向 iOS 设备传播推送通知。</p>
<p data-word-paragraph="37">iOS Device: It is the end client, which receives push notifications.<br>
iOS 设备：它是终端客户端，负责接收推送通知。</p>
<p data-word-paragraph="38">Android push notification<br>
Android 推送通知</p>
<p data-word-paragraph="39">Android adopts a similar notification flow. Instead of using APNs, Firebase Cloud Messaging (FCM) is commonly used to send push notifications to android devices.<br>
Android 也采用类似的通知流程。Firebase 云消息（FCM）通常用于向安卓设备发送推送通知，而非使用 APN。</p>
<p data-word-paragraph="40">Figure 3  图3</p>
<p data-word-paragraph="41">SMS message  短信消息</p>
<p data-word-paragraph="42">For SMS messages, third party SMS services like Twilio [1], Nexmo [2], and many others are commonly used. Most of them are commercial services.<br>
对于短信，第三方短信服务如 Twilio [1]、Nexmo [2] 以及许多其他服务被广泛使用。其中大多数是商业服务。</p>
<p data-word-paragraph="43">Figure 4  图4</p>
<p data-word-paragraph="44">Email  电子邮件</p>
<p data-word-paragraph="45">Although companies can set up their own email servers, many of them opt for commercial email services. Sendgrid [3] and Mailchimp [4] are among the most popular email services, which offer a better delivery rate and data analytics.<br>
虽然公司可以自行搭建电子邮件服务器，但其中许多选择商业电子邮件服务。Sendgrid [3] 和 Mailchimp [4] 是最受欢迎的电子邮件服务之一，它们提供更好的投递率和数据分析。</p>
<p data-word-paragraph="46">Figure 5  图 5</p>
<p data-word-paragraph="47">Figure 6 shows the design after including all the third-party services.<br>
图 6 显示了包含所有第三方服务后的设计。</p>
<p data-word-paragraph="48">Figure 6  图6</p>
<p data-word-paragraph="49">Contact info gathering flow<br>
联系信息收集流程</p>
<p data-word-paragraph="50">To send notifications, we need to gather mobile device tokens, phone numbers, or email addresses. As shown in Figure 7, when a user installs our app or signs up for the first time, API servers collect user contact info and store it in the database.<br>
要发送通知，我们需要收集移动设备令牌、电话号码或电子邮件地址。如图 7 所示，当用户首次安装我们的应用或注册时，API 服务器会收集用户联系信息并将其存储在数据库中。</p>
<p data-word-paragraph="51">Figure 7  图7</p>
<p data-word-paragraph="52">Figure 8 shows simplified database tables to store contact info. Email addresses and phone numbers are stored in the user table, whereas device tokens are stored in the device table. A user can have multiple devices, indicating that a push notification can be sent to all the user devices.<br>
图 8 显示了用于存储联系信息的简化数据库表。电子邮件地址和电话号码存储在用户表中，而设备令牌存储在设备表中。用户可以拥有多个设备，这表明推送通知可以发送到所有用户设备。</p>
<p data-word-paragraph="53">Figure 8  图8</p>
<p data-word-paragraph="54">Notification sending/receiving flow<br>
通知发送/接收流程</p>
<p data-word-paragraph="55">We will first present the initial design; then, propose some optimizations.<br>
我们首先会展示初步设计;然后，提出一些优化方案。</p>
<p data-word-paragraph="56">High-level design  高层次设计</p>
<p data-word-paragraph="57">Figure 9 shows the design, and each system component is explained below.<br>
图9展示了该设计，下面对每个系统组件进行了说明。</p>
<p data-word-paragraph="58">Figure 9  图9</p>
<p data-word-paragraph="59">Service 1 to N: A service can be a micro-service, a cron job, or a distributed system that triggers notification sending events. For example, a billing service sends emails to remind customers of their due payment or a shopping website tells customers that their packages will be delivered tomorrow via SMS messages.<br>
服务 1 到 N：服务可以是一个微服务、定时任务，或一个触发通知发送事件的分布式系统。例如，账单服务会发送电子邮件提醒客户应付款项，或者购物网站通过短信告知客户包裹将于明天送达。</p>
<p data-word-paragraph="60">Notification system: The notification system is the centerpiece of sending/receiving notifications. Starting with something simple, only one notification server is used. It provides APIs for services 1 to N, and builds notification payloads for third party services.<br>
通知系统 ：通知系统是发送/接收通知的核心部分。先从简单开始，只使用一个通知服务器。它为服务 1 到 N 提供 API，并为第三方服务构建通知载荷。</p>
<p data-word-paragraph="61">Third-party services: Third party services are responsible for delivering notifications to users. While integrating with third-party services, we need to pay extra attention to extensibility. Good extensibility means a flexible system that can easily plugging or unplugging of a third-party service. Another important consideration is that a third-party service might be unavailable in new markets or in the future. For instance, FCM is unavailable in China. Thus, alternative third-party services such as Jpush, PushY, etc are used there.<br>
第三方服务： 第三方服务负责向用户发送通知。在与第三方服务集成时，我们需要格外关注可扩展性。良好的扩展性意味着系统灵活，能够轻松插入或断开第三方服务。另一个重要的考虑因素是，第三方服务可能在新市场或未来无法提供。例如，FCM 在中国无法使用。因此，Jpush、PushY 等第三方服务也被广泛使用。</p>
<p data-word-paragraph="62">iOS, Android, SMS, Email: Users receive notifications on their devices.<br>
iOS、Android、短信、电子邮件 ：用户会在设备上接收通知。</p>
<p data-word-paragraph="63">Three problems are identified in this design:<br>
在这一设计中发现了三个问题：</p>
<p data-word-paragraph="64">Single point of failure (SPOF): A single notification server means SPOF.<br>
单点故障（SPOF）：单一通知服务器指的是 SPOF。</p>
<p data-word-paragraph="65">Hard to scale: The notification system handles everything related to push notifications in one server. It is challenging to scale databases, caches, and different notification processing components independently.<br>
难以扩展：通知系统在一台服务器上处理所有与推送通知相关的事务。独立扩展数据库、缓存和不同的通知处理组件具有挑战性。</p>
<p data-word-paragraph="66">Performance bottleneck: Processing and sending notifications can be resource intensive. For example, constructing HTML pages and waiting for responses from third party services could take time. Handling everything in one system can result in the system overload, especially during peak hours.<br>
性能瓶颈：处理和发送通知可能占用大量资源。例如，构建 HTML 页面并等待第三方服务的回复可能需要时间。在一个系统中处理所有内容可能导致系统过载，尤其是在高峰时段。</p>
<p data-word-paragraph="67">High-level design (improved)<br>
高级设计（改进版）</p>
<p data-word-paragraph="68">After enumerating challenges in the initial design, we improve the design as listed below:<br>
在列举初始设计中的挑战后，我们会按照以下列出的改进改进：</p>
<p data-word-paragraph="69">Move the database and cache out of the notification server.<br>
将数据库和缓存移出通知服务器。</p>
<p data-word-paragraph="70">Add more notification servers and set up automatic horizontal scaling.<br>
添加更多通知服务器并设置自动水平缩放。</p>
<p data-word-paragraph="71">Introduce message queues to decouple the system components.<br>
引入消息队列以解耦系统组件。</p>
<p data-word-paragraph="72">Figure 10 shows the improved high-level design.<br>
图10展示了改进后的高级设计。</p>
<p data-word-paragraph="73">Figure 10  图10</p>
<p data-word-paragraph="74">The best way to go through the above diagram is from left to right:<br>
按照上面的图，最好的方法是从左到右：</p>
<p data-word-paragraph="75">Service 1 to N: They represent different services that send notifications via APIs provided by notification servers.<br>
服务 1 到 N：它们代表通过通知服务器提供的 API 发送通知的不同服务。</p>
<p data-word-paragraph="76">Notification servers: They provide the following functionalities:<br>
通知服务器 ：它们提供以下功能：</p>
<p data-word-paragraph="77">Provide APIs for services to send notifications. Those APIs are only accessible internally or by verified clients to prevent spams.<br>
为服务发送通知提供 API。这些 API 仅限内部访问或由经过验证的客户端访问，以防止垃圾邮件。</p>
<p data-word-paragraph="78">Carry out basic validations to verify emails, phone numbers, etc.<br>
进行基本验证以验证电子邮件、电话号码等。</p>
<p data-word-paragraph="79">Query the database or cache to fetch data needed to render a notification.<br>
查询数据库或缓存以获取呈现通知所需的数据。</p>
<p data-word-paragraph="80">Put notification data to message queues for parallel processing.<br>
将通知数据放入消息队列以便并行处理。</p>
<p data-word-paragraph="81">Here is an example of the API to send an email:<br>
以下是发送电子邮件的 API 示例：</p>
<p data-word-paragraph="82">POST https://api.example.com/v/sms/send<br>
https://api.example.com/v/sms/send 后</p>
<p data-word-paragraph="83">Request body  请求机构</p>
<p data-word-paragraph="84">{</p>
<p data-word-paragraph="85">   &quot;to&quot;:[</p>
<p data-word-paragraph="86">      {</p>
<p data-word-paragraph="87">         &quot;user_id&quot;:123456</p>
<p data-word-paragraph="88">      }</p>
<p data-word-paragraph="89">   ],</p>
<p data-word-paragraph="90">   &quot;from&quot;:{</p>
<p data-word-paragraph="91">      &quot;email&quot;:&quot;from_address@example.com&quot;</p>
<p data-word-paragraph="92">   },</p>
<p data-word-paragraph="93">   &quot;subject&quot;:&quot;Hello World!&quot;,</p>
<p data-word-paragraph="94">   &quot;content&quot;:[</p>
<p data-word-paragraph="95">      {</p>
<p data-word-paragraph="96">         &quot;type&quot;:&quot;text/plain&quot;,</p>
<p data-word-paragraph="97">         &quot;value&quot;:&quot;Hello, World!&quot;</p>
<p data-word-paragraph="98">      }</p>
<p data-word-paragraph="99">   ]</p>
<p data-word-paragraph="100">}</p>
<p data-word-paragraph="101">Cache: User info, device info, notification templates are cached.<br>
缓存 ：用户信息、设备信息、通知模板都会被缓存。</p>
<p data-word-paragraph="102">DB: It stores data about user, notification, settings, etc.<br>
DB：它存储关于用户、通知、设置等的数据。</p>
<p data-word-paragraph="103">Message queues: They remove dependencies between components. Message queues serve as buffers when high volumes of notifications are to be sent out. Each notification type is assigned with a distinct message queue so an outage in one third-party service will not affect other notification types.<br>
消息队列 ：它们消除组件之间的依赖关系。消息队列在需要发送大量通知时充当缓冲区。每种通知类型都分配了独立的消息队列，因此某一第三方服务的故障不会影响其他通知类型。</p>
<p data-word-paragraph="104">Workers: Workers are a list of servers that pull notification events from message queues and send them to the corresponding third-party services.<br>
工作者 ：工作者是一组服务器，它们会从消息队列中提取通知事件并将其发送到相应的第三方服务。</p>
<p data-word-paragraph="105">Third-party services: Already explained in the initial design.<br>
第三方服务 ：在最初的设计中已经说明过。</p>
<p data-word-paragraph="106">iOS, Android, SMS, Email: Already explained in the initial design.<br>
iOS、Android、短信、电子邮件 ：这些在最初的设计中已经说明过了。</p>
<p data-word-paragraph="107">Next, let us examine how every component works together to send a notification:<br>
接下来，让我们来看看每个组件如何协同工作以发送通知：</p>
<p data-word-paragraph="108">1. A service calls APIs provided by notification servers to send notifications.<br>
1. 服务调用通知服务器提供的 API 发送通知。</p>
<p data-word-paragraph="109">2. Notification servers fetch metadata such as user info, device token, and notification setting from the cache or database.<br>
2. 通知服务器从缓存或数据库获取用户信息、设备令牌和通知设置等元数据。</p>
<p data-word-paragraph="110">3. A notification event is sent to the corresponding queue for processing. For instance, an iOS push notification event is sent to the iOS PN queue.<br>
3. 通知事件被发送到相应的处理队列。例如，iOS 推送通知事件会发送到 iOS PN 队列。</p>
<p data-word-paragraph="111">4. Workers pull notification events from message queues.<br>
4. 工作人员从消息队列中拉取通知事件。</p>
<p data-word-paragraph="112">5. Workers send notifications to third party services.<br>
5. 工作人员向第三方服务机构发送通知。</p>
<p data-word-paragraph="113">6. Third-party services send notifications to user devices.<br>
6. 第三方服务向用户设备发送通知。</p>
<p data-word-paragraph="114">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="115">In the high-level design, we discussed different types of notifications, contact info gathering flow, and notification sending/receiving flow. We will explore the following in deep dive:<br>
在高层设计中，我们讨论了不同类型的通知、联系人信息收集流程以及通知发送/接收流程。我们将深入探讨以下内容：</p>
<p data-word-paragraph="116">Reliability.  可靠性。</p>
<p data-word-paragraph="117">Additional component and considerations: notification template, notification settings, rate limiting, retry mechanism, security in push notifications, monitor queued notifications and event tracking.<br>
附加组件和注意事项：通知模板、通知设置、速率限制、重试机制、推送通知的安全性、监控排队通知以及事件跟踪。</p>
<p data-word-paragraph="118">Updated design.  更新了设计。</p>
<p data-word-paragraph="119">Reliability  可靠性</p>
<p data-word-paragraph="120">We must answer a few important reliability questions when designing a notification system in distributed environments.<br>
在分布式环境中设计通知系统时，我们必须回答几个重要的可靠性问题。</p>
<p data-word-paragraph="121">How to prevent data loss?<br>
如何防止数据丢失？</p>
<p data-word-paragraph="122">One of the most important requirements in a notification system is that it cannot lose data. Notifications can usually be delayed or re-ordered, but never lost. To satisfy this requirement, the notification system persists notification data in a database and implements a retry mechanism. The notification log database is included for data persistence, as shown in Figure 11.<br>
通知系统最重要的要求之一是不能丢失数据。通知通常可以延迟或重新排序，但绝不会丢失。为满足这一要求，通知系统会在数据库中持久化通知数据，并实现重试机制。通知日志数据库被包含用于数据持久化，如图11所示。</p>
<p data-word-paragraph="123">Figure 11  图11</p>
<p data-word-paragraph="124">Will recipients receive a notification exactly once?<br>
收件人会只收到一次通知吗？</p>
<p data-word-paragraph="125">The short answer is no. Although notification is delivered exactly once most of the time, the distributed nature could result in duplicate notifications. To reduce the duplication occurrence, we introduce a dedupe mechanism and handle each failure case carefully. Here is a simple dedupe logic:<br>
简短的回答是否定的。虽然通知大多数情况下只发送一次，但分散式的特性可能导致重复通知。为减少重复发生，我们引入了去重机制，并谨慎处理每一个故障案例。下面是一个简单的去重逻辑：</p>
<p data-word-paragraph="126">When a notification event first arrives, we check if it is seen before by checking the event ID. If it is seen before, it is discarded. Otherwise, we will send out the notification. For interested readers to explore why we cannot have exactly once delivery, refer to the reference material [5].<br>
当通知事件首次到达时，我们通过检查事件 ID 来检查它是否在此之前被看过。如果之前被发现，就会被丢弃。否则，我们将发出通知。对于感兴趣的读者，了解为何我们不能只实现一次交付，请参阅参考资料[5]。</p>
<p data-word-paragraph="127">Additional components and considerations<br>
附加组件和考虑因素</p>
<p data-word-paragraph="128">We have discussed how to collect user contact info, send, and receive a notification. A notification system is a lot more than that. Here we discuss additional components including template reusing, notification settings, event tracking, system monitoring, rate limiting, etc.<br>
我们已经讨论过如何收集用户联系信息、发送和接收通知。通知系统远不止于此。这里我们讨论了其他组件，包括模板重用、通知设置、事件跟踪、系统监控、速率限制等。</p>
<p data-word-paragraph="129">Notification template  通知模板</p>
<p data-word-paragraph="130">A large notification system sends out millions of notifications per day, and many of these notifications follow a similar format. Notification templates are introduced to avoid building every notification from scratch. A notification template is a preformatted notification to create your unique notification by customizing parameters, styling, tracking links, etc. Here is an example template of push notifications.<br>
大型通知系统每天发送数百万条通知，其中许多通知遵循类似的格式。引入通知模板是为了避免从零开始构建每条通知。通知模板是一种预先格式化的通知，通过自定义参数、样式、跟踪链接等，创建属于您的独特通知。这里是一个推送通知的示例模板。</p>
<p data-word-paragraph="131">BODY:</p>
<p data-word-paragraph="132">You dreamed of it. We dared it. [ITEM NAME] is back — only until [DATE].</p>
<p data-word-paragraph="133">CTA:</p>
<p data-word-paragraph="134">Order Now. Or, Save My [ITEM NAME]</p>
<p data-word-paragraph="135">The benefits of using notification templates include maintaining a consistent format, reducing the margin error, and saving time.<br>
使用通知模板的好处包括保持格式一致、减少边距误差以及节省时间。</p>
<p data-word-paragraph="136">Notification setting  通知设置</p>
<p data-word-paragraph="137">Users generally receive way too many notifications daily and they can easily feel overwhelmed. Thus, many websites and apps give users fine-grained control over notification settings. This information is stored in the notification setting table, with the following fields:<br>
用户每天收到的通知通常过多，很容易感到不知所措。因此，许多网站和应用都为用户提供对通知设置的细致控制。这些信息存储在通知设置表中，包含以下字段：</p>
<p data-word-paragraph="138">user_id bigInt</p>
<p data-word-paragraph="139">channel varchar # push notification, email or SMS<br>
频道 varchar # 推送通知、电子邮件或短信</p>
<p data-word-paragraph="140">opt_in boolean # opt-in to receive notification<br>
opt_in 布尔 # 选择加入以接收通知</p>
<p data-word-paragraph="141">Before any notification is sent to a user, we first check if a user is opted-in to receive this type of notification.<br>
在向用户发送任何通知之前，我们首先会检查用户是否选择接收此类通知。</p>
<p data-word-paragraph="142">Rate limiting  速率限制</p>
<p data-word-paragraph="143">To avoid overwhelming users with too many notifications, we can limit the number of notifications a user can receive. This is important because receivers could turn off notifications completely if we send too often.<br>
为了避免用户收到过多通知，我们可以限制用户可接收的通知数量。这很重要，因为如果我们发送过频繁，接收者可能会完全关闭通知。</p>
<p data-word-paragraph="144">Retry mechanism  重试机制</p>
<p data-word-paragraph="145">When a third-party service fails to send a notification, the notification will be added to the message queue for retrying. If the problem persists, an alert will be sent out to developers.<br>
当第三方服务未能发送通知时，该通知将被添加到消息队列中以便重试。如果问题持续存在，系统将向开发人员发送警报。</p>
<p data-word-paragraph="146">Security in push notifications<br>
推送通知中的安全性</p>
<p data-word-paragraph="147">For iOS or Android apps, appKey and appSecret are used to secure push notification APIs [6]. Only authenticated or verified clients are allowed to send push notifications using our APIs. Interested users should refer to the reference material [6].<br>
对于 iOS 或 Android 应用，appKey 和 appSecret 用于保护推送通知 API [6]。只有经过认证或验证的客户端才允许使用我们的 API 发送推送通知。感兴趣的用户应参考参考资料[6]。</p>
<p data-word-paragraph="148">Monitor queued notifications<br>
监控排队通知</p>
<p data-word-paragraph="149">A key metric to monitor is the total number of queued notifications. If the number is large, the notification events are not processed fast enough by workers. To avoid delay in the notification delivery, more workers are needed. Figure 12 (credit to [7]) shows an example of queued messages to be processed.<br>
一个需要监控的关键指标是排队通知的总数。如果数量较大，说明通知事件无法被工作人员足够快地处理。为避免通知递送延迟，需要更多工作人员。图12（出自[7]）展示了待处理队列消息的示例。</p>
<p data-word-paragraph="150">Figure 12  图12</p>
<p data-word-paragraph="151">Events tracking  事件跟踪</p>
<p data-word-paragraph="152">Notification metrics, such as open rate, click rate, and engagement are important in understanding customer behaviors. Analytics service implements events tracking. Integration between the notification system and the analytics service is usually required. Figure 13 shows an example of events that might be tracked for analytics purposes.<br>
通知指标，如打开率、点击率和互动度，对于理解客户行为非常重要。分析服务实现事件跟踪功能。通常需要在通知系统与分析服务之间实现集成。图 13 展示了可能用于分析目的跟踪的事件示例。</p>
<p data-word-paragraph="153">Figure 13  图13</p>
<p data-word-paragraph="154">Updated design  更新设计</p>
<p data-word-paragraph="155">Putting everything together, Figure 14 shows the updated notification system design.<br>
综合来看，图14展示了更新后的通知系统设计。</p>
<p data-word-paragraph="156">Figure 14  图14</p>
<p data-word-paragraph="157">In this design, many new components are added in comparison with the previous design.<br>
在这一设计中，与之前的设计相比，增加了许多新的组件。</p>
<p data-word-paragraph="158">The notification servers are equipped with two more critical features: authentication and rate-limiting.<br>
通知服务器配备了两个关键功能：身份验证和速率限制。</p>
<p data-word-paragraph="159">We also add a retry mechanism to handle notification failures. If the system fails to send notifications, they are put back in the messaging queue and the workers will retry for a predefined number of times.<br>
我们还增加了重试机制，用于处理通知失败。如果系统未能发送通知，它们会被重新放入消息队列，工作人员将按预先设定的次数重试。</p>
<p data-word-paragraph="160">Furthermore, notification templates provide a consistent and efficient notification creation process.<br>
此外，通知模板还提供了一致且高效的通知创建流程。</p>
<p data-word-paragraph="161">Finally, monitoring and tracking systems are added for system health checks and future improvements.<br>
最后，还增加了监控和跟踪系统，用于系统健康检查和未来改进。</p>
<p data-word-paragraph="162">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="163">Notifications are indispensable because they keep us posted with important information. It could be a push notification about your favorite movie on Netflix, an email about discounts on new products, or a message about your online shopping payment confirmation.<br>
通知不可或缺，因为它们能及时更新我们的重要信息。这可能是关于你在 Netflix 上最喜欢的电影的推送通知，一封关于新产品折扣的邮件，或者一封关于你在线购物付款确认的消息。</p>
<p data-word-paragraph="164">In this chapter, we described the design of a scalable notification system that supports multiple notification formats: push notification, SMS message, and email. We adopted message queues to decouple system components.<br>
在本章中，我们介绍了支持多种通知格式的可扩展通知系统的设计：推送通知、短信和电子邮件。我们采用了消息队列来解耦系统组件。</p>
<p data-word-paragraph="165">Besides the high-level design, we dug deep into more components and optimizations.<br>
除了高层设计，我们还深入挖掘了更多组件和优化。</p>
<p data-word-paragraph="166">Reliability: We proposed a robust retry mechanism to minimize the failure rate.<br>
可靠性：我们提出了一种稳健的重试机制以降低失败率。</p>
<p data-word-paragraph="167">Security: AppKey/appSecret pair is used to ensure only verified clients can send notifications.<br>
安全性：使用 AppKey/appSecret 配对确保只有经过验证的客户端才能发送通知。</p>
<p data-word-paragraph="168">Tracking and monitoring: These are implemented in any stage of a notification flow to capture important stats.<br>
跟踪与监控：这些功能可在通知流程的任何阶段实施，以捕捉重要统计数据。</p>
<p data-word-paragraph="169">Respect user settings: Users may opt-out of receiving notifications. Our system checks user settings first before sending notifications.<br>
尊重用户设置：用户可以选择不接收通知。我们的系统会先检查用户设置，然后才发送通知。</p>
<p data-word-paragraph="170">Rate limiting: Users will appreciate a frequency capping on the number of notifications they receive.<br>
速率限制：用户会喜欢对收到通知数量设置频率上限。</p>
<p data-word-paragraph="171">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="172">Reference materials  参考材料</p>
<p data-word-paragraph="173">[1] Twilio SMS: https://www.twilio.com/sms<br>
[1] Twilio 短信：https://www.twilio.com/sms</p>
<p data-word-paragraph="174">[2] Nexmo SMS: https://www.nexmo.com/products/sms<br>
[2] Nexmo 短信：https://www.nexmo.com/products/sms</p>
<p data-word-paragraph="175">[3] Sendgrid: https://sendgrid.com/<br>
[3] Sendgrid：https://sendgrid.com/</p>
<p data-word-paragraph="176">[4] Mailchimp: https://mailchimp.com/<br>
[4] Mailchimp：https://mailchimp.com/</p>
<p data-word-paragraph="177">[5] You Cannot Have Exactly-Once Delivery:<br>
[5] 您不能进行一次精确交付：<br>
https://bravenewgeek.com/you-cannot-have-exactly-once-delivery/</p>
<p data-word-paragraph="178">[6] Security in Push Notifications:<br>
[6] 推送通知中的安全性：<br>
https://cloud.ibm.com/docs/event-notifications?topic=event-notifications-en-push-apns</p>
<p data-word-paragraph="179">[7] Key metrics for RabbitMQ monitoring:<br>
[7] RabbitMQ 监控的关键指标：<br>
https://www.datadoghq.com/blog/rabbitmq-monitoring/</p>
</div>

## 通知可以通过哪些渠道送达 {#part-1}

突发新闻、产品更新、活动和商品信息都可以通过通知提醒用户。本章要设计一个通知系统，覆盖移动推送、短信和电子邮件三种形式。

**图 10-1.** 锁屏推送、短信对话与邮件收件箱中的通知

![锁屏推送、短信对话与邮件收件箱中的通知](/design-notes/cases/ch10/fig-10-1.svg)

## 第一步　理解问题并确定设计范围 {#part-2}

每天要发送数百万条通知，需要先了解各个渠道的工作方式。面试题有意留下了许多细节，可以从这些问题开始。

**候选人**　支持哪些类型？  
**面试官**　推送、短信和电子邮件。

**候选人**　需要实时送达吗？  
**面试官**　按软实时系统设计。尽快送到用户手里，高负载下允许短暂延迟。

**候选人**　支持哪些设备？  
**面试官**　iOS 和 Android 设备、笔记本电脑和台式机。

**候选人**　由谁触发？  
**面试官**　客户端应用可以触发，服务器也可以定时调度。

**候选人**　用户能退订吗？  
**面试官**　可以。退订后不再接收对应通知。

**候选人**　每天发送多少？  
**面试官**　一千万条移动推送、一百万条短信和五百万封邮件。

## 第二步　提出总体设计并达成共识 {#part-3}

先看各类通知如何送达，再讨论信息收集和完整的收发流程。

### iOS 推送 {#part-4}

**图 10-2.** 提供方向 APNs 提交通知，APNs 把它送到 iOS 设备

![提供方向 APNs 提交通知，APNs 把它送到 iOS 设备](/design-notes/cases/ch10/fig-10-2.svg)

这里有三个参与者。提供方构造请求并发给 Apple 推送通知服务（APNs）。它需要设备令牌来标识投递目标，还需要用 JSON 字典表示通知载荷。例如下面这条下棋邀请。

```json
{ 
  "aps": {
    "alert": {
      "title": "Game Request",
      "body": "Bob wants to play chess",
      "action-loc-key": "PLAY"
    },
    "badge": 5
  }
}
```

APNs 是苹果提供的远程服务，负责把通知传递给 iOS 设备。设备是接收通知的终端。

### Android、短信和邮件 {#part-5}

Android 的路径类似，通常通过 Firebase Cloud Messaging（FCM）向设备推送。

**图 10-3.** 由 FCM 向 Android 设备投递消息

![由 FCM 向 Android 设备投递消息](/design-notes/cases/ch10/fig-10-3.svg)

短信通常借助第三方商业服务发送，例如 Twilio [\[1\]](#ref-1) 和 Nexmo [\[2\]](#ref-2)。

**图 10-4.** 短信提供商把消息发送到对应手机

![短信提供商把消息发送到对应手机](/design-notes/cases/ch10/fig-10-4.svg)

企业可以自建邮件服务器，也可以选择 SendGrid [\[3\]](#ref-3) 或 Mailchimp [\[4\]](#ref-4) 等商业服务，利用它们改善投递率并获取分析数据。

**图 10-5.** 邮件服务把通知投递到用户邮箱

![邮件服务把通知投递到用户邮箱](/design-notes/cases/ch10/fig-10-5.svg)

把四条路径放在一起，就能看出各个终端需要对接的第三方服务。

**图 10-6.** 两类移动推送、短信与邮件对应的外部服务

![两类移动推送、短信与邮件对应的外部服务](/design-notes/cases/ch10/fig-10-6.svg)

### 收集联系方式 {#part-6}

首次安装应用或注册时，API 服务器收集设备令牌、电话号码或邮箱地址，把信息写入数据库。

**图 10-7.** 从安装或注册事件到联系方式入库

![从安装或注册事件到联系方式入库](/design-notes/cases/ch10/fig-10-7.svg)

用户表存放邮箱、电话等信息。一个用户可能同时使用多台设备，因此另设设备表，用 user_id 关联，一个用户可以对应多条设备记录。

**图 10-8.** user 与 device 通过 user\_id 建立一对多关系

![user 与 device 通过 user\_id 建立一对多关系](/design-notes/cases/ch10/fig-10-8.svg)

### 初版收发流程 {#part-7}

**图 10-9.** 多个上游服务通过单个通知服务器接入第三方渠道

![多个上游服务通过单个通知服务器接入第三方渠道](/design-notes/cases/ch10/fig-10-9.svg)

上游服务 1 到 N 可以是微服务、定时任务或分布式系统。例如账单服务用邮件提醒付款，购物网站用短信预告包裹明天送到。先用一台通知服务器向上游提供 API，负责为各平台构造载荷。第三方服务再把消息发给用户。

对接供应商时应方便接入和替换。某项服务未来可能无法使用，也可能无法覆盖新的市场。例如原文提到 FCM 在中国的可用性问题，以及 JPush、Pushy 等替代服务。

这套设计有三个问题。唯一的通知服务器是单点。数据库、缓存和各种处理逻辑难以独立扩展。构造 HTML、等待第三方响应等操作还会占用大量资源，峰值期间容易过载。

### 改进后的设计 {#part-8}

把数据库和缓存移到通知服务器之外，部署多台可自动横向扩展的通知服务器，并引入消息队列解耦上下游。

**图 10-10.** 独立缓存与数据库，各投递渠道拥有各自的队列和工作进程

![独立缓存与数据库，各投递渠道拥有各自的队列和工作进程](/design-notes/cases/ch10/fig-10-10.svg)

从左向右看，服务 1 到 N 调用内部 API。通知服务器只对内部服务或认证客户端开放接口，验证邮件地址和电话号码，查询生成通知所需的信息，最后把任务送入对应队列并行处理。

下面是原文发送邮件的接口与请求体。

```text
POST https://api.example.com/v/sms/send
```

```json
{
  "to": [{"user_id": 123456}],
  "from": {"email": "from_address@example.com"},
  "subject": "Hello World!",
  "content": [{"type": "text/plain", "value": "Hello, World!"}]
}
```

> **译注**　原文以电子邮件为例，路径却写作 `/v/sms/send`。这里保留原路径，阅读时注意正文、主题和发件人都属于邮件示例。

缓存保存用户、设备和模板。数据库持久保存用户、通知与设置。消息队列吸收突发流量，每类通知有独立队列，这样一家供应商发生故障时其他渠道仍能继续。工作进程成组部署，从队列拉取事件，再调用对应的第三方服务。

完整过程分六步。

- 上游服务调用发送 API。
- 通知服务器从缓存或数据库取出用户信息、设备令牌和偏好设置。
- 把事件放入相应队列，例如 iOS 推送队列。
- 工作进程拉取通知事件。
- 工作进程调用第三方服务。
- 第三方服务把消息送到用户设备。

## 第三步　深入设计 {#part-9}

### 可靠性与重复通知 {#part-10}

允许短时延迟或顺序变化，也要尽量避免通知丢失。将通知持久化到日志数据库，配合重试机制处理失败。

**图 10-11.** 工作进程在调用 APNs 的同时保留通知日志

![工作进程在调用 APNs 的同时保留通知日志](/design-notes/cases/ch10/fig-10-11.svg)

能保证收件人恰好只收到一次吗？多数情况下只发送一次，但分布式系统中的故障可能造成重复。可以按事件 ID 检查是否处理过，见过就丢弃，未见过才发送。还要逐一考虑各种失败情况，进一步讨论见文献 [\[5\]](#ref-5)。

### 模板与用户设置 {#part-11}

大量通知采用相同格式。把固定排版、样式、跟踪链接和可替换参数放进模板，能保持一致、减少错误并节省时间。例如商品返场通知。

> **正文**　你一直期待的商品又回来了！【商品名】限时返场，仅到【日期】。  

> **操作按钮**　立即下单，或收藏【商品名】。

用户每天可能收到过多消息。把细分偏好存入通知设置表，发送前先确认用户愿意通过该渠道接收。

```text
user_id   bigint
channel   varchar   # 推送、邮件或短信
opt_in    boolean   # 是否订阅
```

### 频率、重试和安全 {#part-12}

设置单个用户在一定时间内可收到的通知上限，过于频繁的通知可能导致用户彻底关闭提醒。第三方投递失败时，把事件重新放入队列，按设定次数重试。若问题持续则向开发人员告警。

对于 iOS 和 Android 推送，使用 appKey 和 appSecret 保护接口 [\[6\]](#ref-6)，只有验证通过的客户端可以调用。

### 监控与事件跟踪 {#part-13}

关键指标之一是等待处理的通知总数。大量积压意味着工作进程可能跟不上生产速度，要及时增加处理能力，避免投递延迟。[图 10-12](#fig-10-12) 是文献 [\[7\]](#ref-7) 中的待处理消息示例。

**图 10-12.** 待处理消息数随时间变化，按原图趋势重绘

![待处理消息数随时间变化，按原图趋势重绘](/design-notes/cases/ch10/fig-10-12.svg)

打开率、点击率和互动程度有助于理解用户行为。通知系统要与分析服务对接，把各阶段发生的事件交给它记录。

**图 10-13.** 从待发送到送达，再到点击、退订或出错的事件路径

![从待发送到送达，再到点击、退订或出错的事件路径](/design-notes/cases/ch10/fig-10-13.svg)

### 更新设计 {#part-14}

**图 10-14.** 以 iOS 推送为例，加入鉴权、限流、失败重试、模板、日志和分析

![以 iOS 推送为例，加入鉴权、限流、失败重试、模板、日志和分析](/design-notes/cases/ch10/fig-10-14.svg)

通知服务器加入鉴权和限流。工作进程在投递失败后把任务送回队列，最多重试预设次数。模板统一通知的生成方式。监控和埋点帮助判断系统是否健康，也为后续改进提供依据。

## 第四步　总结 {#part-15}

从 Netflix 的影片提醒、新品优惠邮件到购物付款确认，用户需要及时得知重要信息。本章用队列分开推送、短信和电子邮件，再用持久化和重试降低失败率，凭应用身份控制发送权限。各阶段都可以记录统计数据。发送前检查用户设置并限制频率，用户才有机会决定自己愿意收到什么。

## 参考资料 {#references}

**[1]** [Twilio SMS](https://www.twilio.com/sms)
{#ref-1 .case-source}

**[2]** [Nexmo SMS](https://www.nexmo.com/products/sms)
{#ref-2 .case-source}

**[3]** [Sendgrid](https://sendgrid.com/)
{#ref-3 .case-source}

**[4]** [Mailchimp](https://mailchimp.com/)
{#ref-4 .case-source}

**[5]** [You Cannot Have Exactly-Once Delivery](https://bravenewgeek.com/you-cannot-have-exactly-once-delivery/)
{#ref-5 .case-source}

**[6]** [Security in Push Notifications](https://cloud.ibm.com/docs/event-notifications?topic=event-notifications-en-push-apns)
{#ref-6 .case-source}

**[7]** [Key metrics for RabbitMQ monitoring](https://www.datadoghq.com/blog/rabbitmq-monitoring/)
{#ref-7 .case-source}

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
