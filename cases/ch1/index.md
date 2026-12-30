# 第 1 章 · 从零扩展到数百万用户
[ByteByteGo · Scale From Zero To Millions Of Users](https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Scale From Zero To Millions Of Users</p>
<p data-word-paragraph="2">从零到数百万用户的规模</p>
<p data-word-paragraph="3">Designing a system that supports millions of users is challenging, and it is a journey that requires continuous refinement and endless improvement. In this chapter, we build a system that supports a single user and gradually scale it up to serve millions of users. After reading this chapter, you will master a handful of techniques that will help you to crack the system design interview questions.</p>
<p data-word-paragraph="4">设计一个支持数百万用户的系统充满挑战，这是一段需要不断改进和无休止改进的旅程。在本章中，我们将构建一个支持单一用户的系统，并逐步扩展以服务数百万用户。读完本章后，你将掌握一些技巧，帮助你破解系统设计面试题目。</p>
<p data-word-paragraph="5">Single server setup  单服务器设置</p>
<p data-word-paragraph="6">A journey of a thousand miles begins with a single step, and building a complex system is no different. To start with something simple, everything is running on a single server. Figure 1 shows the illustration of a single server setup where everything is running on one server: web app, database, cache, etc.</p>
<p data-word-paragraph="7">千里之旅始于一步，构建复杂系统也不例外。先从简单开始，所有设备都运行在一台服务器上。图 1 展示了单一服务器设置的示意图，其中所有设备都运行在同一台服务器上：Web 应用、数据库、缓存等。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="9">Figure 1  图1</p>
<p data-word-paragraph="10">To understand this setup, it is helpful to investigate the request flow and traffic source. Let us first look at the request flow (Figure 2).</p>
<p data-word-paragraph="11">要理解这种设置，调查请求流和流量源会很有帮助。让我们先看看请求流程（见图2）。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="13">Figure 2  图2</p>
<p data-word-paragraph="14">1. Users access websites through domain names, such as api.mysite.com. Usually, the Domain Name System (DNS) is a paid service provided by 3rd parties and not hosted by our servers.</p>
<p data-word-paragraph="15">1. 用户通过域名访问网站，例如 api.mysite.com。通常，域名系统（DNS）是由第三方提供的付费服务，不由我们的服务器托管。</p>
<p data-word-paragraph="16">2. Internet Protocol (IP) address is returned to the browser or mobile app. In the example, IP address 15.125.23.214 is returned.</p>
<p data-word-paragraph="17">2. 互联网协议（IP）地址返回到浏览器或移动应用。示例中返回的 IP 地址为 15.125.23.214。</p>
<p data-word-paragraph="18">3. Once the IP address is obtained, Hypertext Transfer Protocol (HTTP) [1] requests are sent directly to your web server.</p>
<p data-word-paragraph="19">3. 一旦获取 IP 地址，超文本传输协议（HTTP）[1] 请求将直接发送到您的 Web 服务器。</p>
<p data-word-paragraph="20">4. The web server returns HTML pages or JSON response for rendering.</p>
<p data-word-paragraph="21">4. Web 服务器返回用于渲染的 HTML 页面或 JSON 响应。</p>
<p data-word-paragraph="22">Next, let us examine the traffic source. The traffic to your web server comes from two sources: web application and mobile application.</p>
<p data-word-paragraph="23">接下来，让我们来看看流量来源。流向您的 Web 服务器的流量来自两个来源：Web 应用程序和移动应用程序。</p>
<p data-word-paragraph="24">• Web application: it uses a combination of server-side languages (Java, Python, etc.) to handle business logic, storage, etc., and client-side languages (HTML and JavaScript) for presentation.</p>
<p data-word-paragraph="25">Web 应用：它结合使用服务器端语言（Java、Python 等）来处理业务逻辑、存储等，并使用客户端语言（HTML 和 JavaScript）进行展示。</p>
<p data-word-paragraph="26">• Mobile application: HTTP protocol is the communication protocol between the mobile app and the web server. JavaScript Object Notation (JSON) is commonly used API response format to transfer data due to its simplicity. An example of the API response in JSON format is shown below:</p>
<p data-word-paragraph="27">移动应用：HTTP 协议是移动应用与 Web 服务器之间的通信协议。JavaScript 对象符号法（JSON）因其简洁性，是传输数据的常用 API 响应格式。下面展示了 JSON 格式的 API 响应示例：</p>
<p data-word-paragraph="28">GET /users/12 – Retrieve user object for id = 12</p>
<p data-word-paragraph="29">GET /users/12 – 检索 id = 12 的用户对象</p>
<p data-word-paragraph="30">{</p>
<p data-word-paragraph="31">   &quot;id&quot;:12,</p>
<p data-word-paragraph="32">   &quot;firstName&quot;:&quot;John&quot;,</p>
<p data-word-paragraph="33">   &quot;lastName&quot;:&quot;Smith&quot;,</p>
<p data-word-paragraph="34">   &quot;address&quot;:{</p>
<p data-word-paragraph="35">      &quot;streetAddress&quot;:&quot;21 2nd Street&quot;,</p>
<p data-word-paragraph="36">      &quot;city&quot;:&quot;New York&quot;,</p>
<p data-word-paragraph="37">      &quot;state&quot;:&quot;NY&quot;,</p>
<p data-word-paragraph="38">      &quot;postalCode&quot;:10021</p>
<p data-word-paragraph="39">   },</p>
<p data-word-paragraph="40">   &quot;phoneNumbers&quot;:[</p>
<p data-word-paragraph="41">      &quot;212 555-1234&quot;,</p>
<p data-word-paragraph="42">      &quot;646 555-4567&quot;</p>
<p data-word-paragraph="43">   ]</p>
<p data-word-paragraph="44">}</p>
<p data-word-paragraph="45">Database  数据库</p>
<p data-word-paragraph="46">With the growth of the user base, one server is not enough, and we need multiple servers: one for web/mobile traffic, the other for the database (Figure 3). Separating web/mobile traffic (web tier) and database (data tier) servers allows them to be scaled independently.</p>
<p data-word-paragraph="47">随着用户群的增长，一台服务器已不够，我们需要多台服务器：一台用于网页/移动流量，另一台用于数据库（见图3）。将网页/移动流量（网页层）和数据库（数据层）服务器分开，使它们能够独立扩展。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="49">Figure 3  图3</p>
<p data-word-paragraph="50">Which databases to use?</p>
<p data-word-paragraph="51">应该使用哪些数据库？</p>
<p data-word-paragraph="52">You can choose between a traditional relational database and a non-relational database. Let us examine their differences.</p>
<p data-word-paragraph="53">您可以在传统关系型数据库和非关系型数据库之间进行选择。让我们来看看它们的差异。</p>
<p data-word-paragraph="54">Relational databases are also called a relational database management system (RDBMS) or SQL database. The most popular ones are MySQL, Oracle database, PostgreSQL, etc. Relational databases represent and store data in tables and rows. You can perform join operations using SQL across different database tables.</p>
<p data-word-paragraph="55">关系型数据库也被称为关系型数据库管理系统（RDBMS）或 SQL 数据库。最受欢迎的有 MySQL、Oracle 数据库、PostgreSQL 等。关系型数据库在表和行中表示并存储数据。你可以在不同数据库表之间使用 SQL 执行连接操作。</p>
<p data-word-paragraph="56">Non-Relational databases are also called NoSQL databases. Popular ones are CouchDB, Neo4j, Cassandra, HBase, Amazon DynamoDB, etc. [2]. These databases are grouped into four categories: key-value stores, graph stores, column stores, and document stores. Join operations are generally not supported in non-relational databases.</p>
<p data-word-paragraph="57">非关系型数据库也被称为 NoSQL 数据库。较为流行的有 CouchDB、Neo4j、Cassandra、HBase、Amazon DynamoDB 等[2]。这些数据库分为四类：键值存储、图存储、列存储和文档存储。在非关系型数据库中，通常不支持连接操作。</p>
<p data-word-paragraph="58">For most developers, relational databases are the best option because they have been around for over 40 years and historically, they have worked well. However, if relational databases are not suitable for your specific use cases, it is critical to explore beyond relational databases. Non-relational databases might be the right choice if:</p>
<p data-word-paragraph="59">对大多数开发者来说，关系型数据库是最佳选择，因为它们已经存在了 40 多年，而且从历史上来看一直运行良好。然而，如果关系型数据库不适合您的具体使用场景，那么探索关系型数据库之外就至关重要。如果符合以下条件，非关系型数据库可能是合适的选择：</p>
<p data-word-paragraph="60">• Your application requires super-low latency.</p>
<p data-word-paragraph="61">您的应用需要超低延迟。</p>
<p data-word-paragraph="62">• Your data are unstructured, or you do not have any relational data.</p>
<p data-word-paragraph="63">你的数据是非结构化的，或者你没有任何关系型数据。</p>
<p data-word-paragraph="64">• You only need to serialize and deserialize data (JSON, XML, YAML, etc.).</p>
<p data-word-paragraph="65">你只需要对数据进行序列化和反序列化（JSON、XML、YAML 等）。</p>
<p data-word-paragraph="66">• You need to store a massive amount of data.</p>
<p data-word-paragraph="67">你需要存储海量数据。</p>
<p data-word-paragraph="68">Vertical scaling vs horizontal scaling</p>
<p data-word-paragraph="69">垂直缩放与水平缩放</p>
<p data-word-paragraph="70">Vertical scaling, referred to as “scale up”, means the process of adding more power (CPU, RAM, etc.) to your servers. Horizontal scaling, referred to as “scale-out”, allows you to scale by adding more servers into your pool of resources.</p>
<p data-word-paragraph="71">垂直扩展，也称为“扩展”，是指为服务器增加更多性能（CPU、内存等）的过程。水平扩展，也就是所谓的“扩展”，允许你通过向资源池中增加更多服务器来实现扩展。</p>
<p data-word-paragraph="72">When traffic is low, vertical scaling is a great option, and the simplicity of vertical scaling is its main advantage. Unfortunately, it comes with serious limitations.</p>
<p data-word-paragraph="73">当流量较低时，垂直缩放是一个极佳的选择，而垂直缩放的简单性正是其主要优势。不幸的是，它也有严重的局限。</p>
<p data-word-paragraph="74">• Vertical scaling has a hard limit. It is impossible to add unlimited CPU and memory to a single server.</p>
<p data-word-paragraph="75">垂直缩放有硬性限制。不可能在单台服务器上添加无限的 CPU 和内存。</p>
<p data-word-paragraph="76">• Vertical scaling does not have failover and redundancy. If one server goes down, the website/app goes down with it completely.</p>
<p data-word-paragraph="77">垂直扩展没有故障转移和冗余功能。如果一台服务器宕机，网站/应用也会随之彻底宕机。</p>
<p data-word-paragraph="78">Horizontal scaling is more desirable for large scale applications due to the limitations of vertical scaling.</p>
<p data-word-paragraph="79">由于垂直缩放的局限性，水平缩放在大规模应用中更为理想。</p>
<p data-word-paragraph="80">In the previous design, users are connected to the web server directly. Users will unable to access the website if the web server is offline. In another scenario, if many users access the web server simultaneously and it reaches the web server’s load limit, users generally experience slower response or fail to connect to the server. A load balancer is the best technique to address these problems.</p>
<p data-word-paragraph="81">在之前的设计中，用户直接连接到 Web 服务器。如果 Web 服务器处于离线状态，用户将无法访问网站。在另一种情况下，如果多个用户同时访问 Web 服务器且服务器达到 Web 服务器的负载限制，用户通常会遇到响应较慢或无法连接到服务器的情况。负载均衡器是解决这些问题的最佳方法。</p>
<p data-word-paragraph="82">Load balancer  负载均衡器</p>
<p data-word-paragraph="83">A load balancer evenly distributes incoming traffic among web servers that are defined in a load-balanced set. Figure 4 shows how a load balancer works.</p>
<p data-word-paragraph="84">负载均衡器将入站流量均匀分配到定义在负载均衡集中的 Web 服务器之间。图 4 展示了负载均衡器的工作原理。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="86">Figure 4  图4</p>
<p data-word-paragraph="87">As shown in Figure 4, users connect to the public IP of the load balancer directly. With this setup, web servers are unreachable directly by clients anymore. For better security, private IPs are used for communication between servers. A private IP is an IP address reachable only between servers in the same network; however, it is unreachable over the internet. The load balancer communicates with web servers through private IPs.</p>
<p data-word-paragraph="88">如图 4 所示，用户直接连接到负载均衡器的公共 IP。在这种设置下，客户端不再能直接访问 Web 服务器。为了更好的安全性，服务器之间使用私有 IP 进行通信。私有 IP 是指仅能在同一网络服务器之间访问的 IP 地址;然而，它无法通过互联网访问。负载均衡器通过私有 IP 与 Web 服务器通信。</p>
<p data-word-paragraph="89">In Figure 4, after a load balancer and a second web server are added, we successfully solved no failover issue and improved the availability of the web tier. Details are explained below:</p>
<p data-word-paragraph="90">在图 4 中，在添加了负载均衡器和第二台 Web 服务器后，我们成功解决了无故障转移问题，并提高了 Web 层的可用性。具体细节如下：</p>
<p data-word-paragraph="91">• If server 1 goes offline, all the traffic will be routed to server 2. This prevents the website from going offline. We will also add a new healthy web server to the server pool to balance the load.</p>
<p data-word-paragraph="92">如果服务器 1 离线，所有流量都会被路由到服务器 2。这防止网站下线。我们还将为服务器池添加一台新的健康 Web 服务器，以平衡负载。</p>
<p data-word-paragraph="93">• If the website traffic grows rapidly, and two servers are not enough to handle the traffic, the load balancer can handle this problem gracefully. You only need to add more servers to the web server pool, and the load balancer automatically starts to send requests to them.</p>
<p data-word-paragraph="94">如果网站流量快速增长，而两台服务器不足以处理流量，负载均衡器可以优雅地处理此问题。你只需要向 Web 服务器池添加更多服务器，负载均衡器就会自动开始向它们发送请求。</p>
<p data-word-paragraph="95">Now the web tier looks good, what about the data tier? The current design has one database, so it does not support failover and redundancy. Database replication is a common technique to address those problems. Let us take a look.</p>
<p data-word-paragraph="96">网页层看起来不错，数据层呢？当前设计只有一个数据库，因此不支持故障转移和冗余。数据库复制是一种常用的技术，用于解决这些问题。让我们来看看。</p>
<p data-word-paragraph="97">Database replication  数据库复制</p>
<p data-word-paragraph="98">Quoted from Wikipedia: “Database replication can be used in many database management systems, usually with a master/slave relationship between the original (master) and the copies (slaves)” [3].</p>
<p data-word-paragraph="99">引用自维基百科：“数据库复制可用于许多数据库管理系统，通常在原始（主）与副本（从）之间存在主从关系”[3]。</p>
<p data-word-paragraph="100">A master database generally only supports write operations. A slave database gets copies of the data from the master database and only supports read operations. All the data-modifying commands like insert, delete, or update must be sent to the master database. Most applications require a much higher ratio of reads to writes; thus, the number of slave databases in a system is usually larger than the number of master databases. Figure 5 shows a master database with multiple slave databases.</p>
<p data-word-paragraph="101">主数据库通常只支持写入操作。从数据库从主数据库获取数据的副本，只支持读取操作。所有数据修改命令，如插入、删除或更新，都必须发送到主数据库。大多数应用需要更高的读写比;因此，系统中从数据库的数量通常多于主数据库的数量。图 5 显示了一个包含多个从数据库的主数据库。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="103">Figure 5  图 5</p>
<p data-word-paragraph="104">Advantages of database replication:</p>
<p data-word-paragraph="105">数据库复制的优势：</p>
<p data-word-paragraph="106">• Better performance: In the master-slave model, all writes and updates happen in master nodes; whereas, read operations are distributed across slave nodes. This model improves performance because it allows more queries to be processed in parallel.</p>
<p data-word-paragraph="107">性能更好：在主从模型中，所有写入和更新都在主节点中完成;而读取操作则分布在从节点之间。该模型提升了性能，因为它允许并行处理更多查询。</p>
<p data-word-paragraph="108">• Reliability: If one of your database servers is destroyed by a natural disaster, such as a typhoon or an earthquake, data is still preserved. You do not need to worry about data loss because data is replicated across multiple locations.</p>
<p data-word-paragraph="109">可靠性：如果您的数据库服务器被自然灾害（如台风或地震）摧毁，数据仍然会被保留。您无需担心数据丢失，因为数据会跨多个地点复制。</p>
<p data-word-paragraph="110">• High availability: By replicating data across different locations, your website remains in operation even if a database is offline as you can access data stored in another database server.</p>
<p data-word-paragraph="111">高可用性：通过在不同地点复制数据，即使数据库离线，您的网站也能保持运行，因为您可以访问存储在另一台数据库服务器上的数据。</p>
<p data-word-paragraph="112">In the previous section, we discussed how a load balancer helped to improve system availability. We ask the same question here: what if one of the databases goes offline? The architectural design discussed in Figure 5 can handle this case:</p>
<p data-word-paragraph="113">在上一节中，我们讨论了负载均衡器如何帮助提升系统可用性。我们在这里也问同样的问题：如果其中一个数据库下线怎么办？图5中讨论的架构设计可以处理这种情况：</p>
<p data-word-paragraph="114">• If only one slave database is available and it goes offline, read operations will be directed to the master database temporarily. As soon as the issue is found, a new slave database will replace the old one. In case multiple slave databases are available, read operations are redirected to other healthy slave databases. A new database server will replace the old one.</p>
<p data-word-paragraph="115">如果只有一个从数据库可用且该数据库处于离线状态，读取操作将暂时指向主数据库。一旦发现问题，新的从数据库将取代旧的。如果有多个从数据库可用，读取操作会重定向到其他健康的从数据库。新的数据库服务器将取代旧的。</p>
<p data-word-paragraph="116">• If the master database goes offline, a slave database will be promoted to be the new master. All the database operations will be temporarily executed on the new master database. A new slave database will replace the old one for data replication immediately. In production systems, promoting a new master is more complicated as the data in a slave database might not be up to date. The missing data needs to be updated by running data recovery scripts. Although some other replication methods like multi-masters and circular replication could help, those setups are more complicated; and their discussions are beyond the scope of this course. Interested readers should refer to the listed reference materials [4] [5].</p>
<p data-word-paragraph="117">如果主数据库离线，从数据库将被提升为新的主数据库。所有数据库操作将临时在新的主数据库上执行。新的从属数据库将立即替换旧数据库，用于数据复制。在生产系统中，推广新主控更为复杂，因为从数据库中的数据可能不是最新的。缺失的数据需要通过运行数据恢复脚本进行更新。虽然像多主复制和循环复制这样的其他复制方法可能有所帮助，但这些配置更为复杂;而他们的讨论超出了本课程的范围。感兴趣的读者应参考所列参考资料[4][5]。</p>
<p data-word-paragraph="118">Figure 6 shows the system design after adding the load balancer and database replication.</p>
<p data-word-paragraph="119">图 6 显示了添加负载均衡器和数据库复制后的系统设计。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="121">Figure 6  图6</p>
<p data-word-paragraph="122">Let us take a look at the design:</p>
<p data-word-paragraph="123">让我们来看看设计：</p>
<p data-word-paragraph="124">• A user gets the IP address of the load balancer from DNS.</p>
<p data-word-paragraph="125">用户从 DNS 获取负载均衡器的 IP 地址。</p>
<p data-word-paragraph="126">• A user connects the load balancer with this IP address.</p>
<p data-word-paragraph="127">用户使用此 IP 地址连接负载均衡器。</p>
<p data-word-paragraph="128">• The HTTP request is routed to either Server 1 or Server 2.</p>
<p data-word-paragraph="129">HTTP 请求会被路由到服务器 1 或服务器 2。</p>
<p data-word-paragraph="130">• A web server reads user data from a slave database.</p>
<p data-word-paragraph="131">Web 服务器从从数据库读取用户数据。</p>
<p data-word-paragraph="132">• A web server routes any data-modifying operations to the master database. This includes write, update, and delete operations.</p>
<p data-word-paragraph="133">Web 服务器会将所有数据修改操作路由到主数据库。这包括写入、更新和删除操作。</p>
<p data-word-paragraph="134">Now, you have a solid understanding of the web and data tiers, it is time to improve the load/response time. This can be done by adding a cache layer and shifting static content (JavaScript/CSS/image/video files) to the content delivery network (CDN).</p>
<p data-word-paragraph="135">现在你已经对网页和数据层级有了扎实的理解，是时候提升加载/响应速度了。这可以通过添加缓存层并将静态内容（JavaScript/CSS/图像/视频文件）转移到内容分发网络（CDN）中来实现。</p>
<p data-word-paragraph="136">Cache  缓存</p>
<p data-word-paragraph="137">A cache is a temporary storage area that stores the result of expensive responses or frequently accessed data in memory so that subsequent requests are served more quickly. As illustrated in Figure 6, every time a new web page loads, one or more database calls are executed to fetch data. The application performance is greatly affected by calling the database repeatedly. The cache can mitigate this problem.</p>
<p data-word-paragraph="138">缓存是一个临时存储区域，用于将昂贵响应的结果或频繁访问的数据存储在内存中，以便后续请求更快被处理。如图6所示，每当新网页加载时，都会执行一个或多个数据库调用以获取数据。反复调用数据库会大大影响应用程序性能。缓存可以缓解这个问题。</p>
<p data-word-paragraph="139">Cache tier  分层缓存</p>
<p data-word-paragraph="140">The cache tier is a temporary data store layer, much faster than the database. The benefits of having a separate cache tier include better system performance, ability to reduce database workloads, and the ability to scale the cache tier independently. Figure 7 shows a possible setup of a cache server:</p>
<p data-word-paragraph="141">缓存层是一个临时数据存储层，比数据库快得多。拥有独立缓存层的好处包括更好的系统性能、减少数据库工作负载的能力，以及能够独立扩展缓存层。图 7 展示了缓存服务器的一种可能设置方式：</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="143">Figure 7  图7</p>
<p data-word-paragraph="144">After receiving a request, a web server first checks if the cache has the available response. If it has, it sends data back to the client. If not, it queries the database, stores the response in cache, and sends it back to the client. This caching strategy is called a read-through cache. Other caching strategies are available depending on the data type, size, and access patterns. A previous study explains how different caching strategies work [6].</p>
<p data-word-paragraph="145">收到请求后，Web 服务器首先检查缓存是否具有可用的响应。如果有，它会把数据传回客户端。如果没有，它会查询数据库，将响应存储到缓存中，然后返回给客户端。这种缓存策略称为读通缓存。根据数据类型、数据大小和访问模式，还有其他缓存策略可供选择。一项先前的研究解释了不同缓存策略的工作原理[6]。</p>
<p data-word-paragraph="146">Interacting with cache servers is simple because most cache servers provide APIs for common programming languages. The following code snippet shows typical Memcached APIs:</p>
<p data-word-paragraph="147">与缓存服务器交互很简单，因为大多数缓存服务器都为常见编程语言提供 API。以下代码片段展示了典型的 Memcached API：</p>
<p data-word-paragraph="148">SECONDS = 1</p>
<p data-word-paragraph="149">cache.set(&#x27;myKey, &#x27;hi there&#x27;, 3600 * SECONDS)</p>
<p data-word-paragraph="150">cache.get(&#x27;myKey&#x27;)</p>
<p data-word-paragraph="151">Considerations for using cache</p>
<p data-word-paragraph="152">使用缓存的注意事项</p>
<p data-word-paragraph="153">Here are a few considerations for using a cache system:</p>
<p data-word-paragraph="154">以下是使用缓存系统时的一些注意事项：</p>
<p data-word-paragraph="155">• Decide when to use cache. Consider using cache when data is read frequently but modified infrequently. Since cached data is stored in volatile memory, a cache server is not ideal for persisting data. For instance, if a cache server restarts, all the data in memory is lost. Thus, important data should be saved in persistent data stores.</p>
<p data-word-paragraph="156">决定何时使用缓存。当数据频繁被读取但修改不频繁时，考虑使用缓存。由于缓存数据存储在易失性内存中，缓存服务器并不适合用于持久化数据。例如，如果缓存服务器重启，内存中的所有数据都会丢失。因此，重要的数据应保存在持久数据存储中。</p>
<p data-word-paragraph="157">• Expiration policy. It is a good practice to implement an expiration policy. Once cached data is expired, it is removed from the cache. When there is no expiration policy, cached data will be stored in the memory permanently. It is advisable not to make the expiration date too short as this will cause the system to reload data from the database too frequently. Meanwhile, it is advisable not to make the expiration date too long as the data can become stale.</p>
<p data-word-paragraph="158">到期政策。实施到期政策是一种良好做法。一旦缓存数据过期，它就会从缓存中移除。当没有过期策略时，缓存数据将永久存储在内存中。建议不要把过期日期设定得太短，因为这会导致系统过于频繁地从数据库重新加载数据。同时，建议不要把到期日设得太长，因为数据可能会变得陈旧。</p>
<p data-word-paragraph="159">• Consistency: This involves keeping the data store and the cache in sync. Inconsistency can happen because data-modifying operations on the data store and cache are not in a single transaction. When scaling across multiple regions, maintaining consistency between the data store and cache is challenging. For further details, refer to the paper titled “Scaling Memcache at Facebook” published by Facebook [7].</p>
<p data-word-paragraph="160">一致性：这包括保持数据存储和缓存的同步。不一致可能发生，因为对数据存储和缓存进行的数据修改操作不存在于单一事务中。在多个区域之间扩展时，保持数据存储与缓存之间的一致性具有挑战性。更多详情请参阅 Facebook 发表的题为《Scaling Memcache at Facebook》[7]的论文。</p>
<p data-word-paragraph="161">• Mitigating failures: A single cache server represents a potential single point of failure (SPOF), defined in Wikipedia as follows: “A single point of failure (SPOF) is a part of a system that, if it fails, will stop the entire system from working” [8]. As a result, multiple cache servers across different data centers are recommended to avoid SPOF. Another recommended approach is to overprovision the required memory by certain percentages. This provides a buffer as the memory usage increases.</p>
<p data-word-paragraph="162">缓解故障：单个缓存服务器代表潜在的单点故障（SPOF），在维基百科中定义如下：“单点故障（SPOF）是系统的一部分，如果系统失效，整个系统将停止工作”[8]。因此，建议在不同数据中心设置多台缓存服务器以避免 SPOF。另一种推荐方法是按一定比例超额配置所需内存。这在内存使用量增加时提供缓冲区。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="164">Figure 8  图8</p>
<p data-word-paragraph="165">• Eviction Policy: Once the cache is full, any requests to add items to the cache might cause existing items to be removed. This is called cache eviction. Least-recently-used (LRU) is the most popular cache eviction policy. Other eviction policies, such as the Least Frequently Used (LFU) or First in First Out (FIFO), can be adopted to satisfy different use cases.</p>
<p data-word-paragraph="166">驱逐策略：一旦缓存满了，任何向缓存添加项目的请求都可能导致现有项目被移除。这被称为缓存驱逐。最少使用（LRU）是最常见的缓存驱逐策略。其他驱逐策略，如最少使用率（LFU）或先入先出（FIFO），可以满足不同的使用场景。</p>
<p data-word-paragraph="167">Content delivery network (CDN)</p>
<p data-word-paragraph="168">内容分发网络（CDN）</p>
<p data-word-paragraph="169">A CDN is a network of geographically dispersed servers used to deliver static content. CDN servers cache static content like images, videos, CSS, JavaScript files, etc.</p>
<p data-word-paragraph="170">CDN 是一个地理分布广泛的服务器网络，用于传递静态内容。CDN 服务器缓存静态内容，如图片、视频、CSS、JavaScript 文件等。</p>
<p data-word-paragraph="171">Dynamic content caching is a relatively new concept and beyond the scope of this course. It enables the caching of HTML pages that are based on request path, query strings, cookies, and request headers. Refer to the article mentioned in reference material [9] for more about this. This course focuses on how to use CDN to cache static content.</p>
<p data-word-paragraph="172">动态内容缓存是一个相对较新的概念，超出本课程的范围。它支持缓存基于请求路径、查询字符串、Cookie 和请求头的 HTML 页面。有关此事的更多信息，请参阅参考资料[9]中提到的文章。本课程重点介绍如何使用 CDN 缓存静态内容。</p>
<p data-word-paragraph="173">Here is how CDN works at the high-level: when a user visits a website, a CDN server closest to the user will deliver static content. Intuitively, the further users are from CDN servers, the slower the website loads. For example, if CDN servers are in San Francisco, users in Los Angeles will get content faster than users in Europe. Figure 9 is a great example that shows how CDN improves load time.</p>
<p data-word-paragraph="174">CDN 在高层次上的工作方式如下：当用户访问网站时，离用户最近的 CDN 服务器会传输静态内容。直观上，用户距离 CDN 服务器越远，网站加载速度就越慢。例如，如果 CDN 服务器位于旧金山，洛杉矶的用户获取内容的速度将比欧洲用户更快。图 9 是一个很好的例子，展示了 CDN 如何改善加载时间。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="176">Figure 9  图9</p>
<p data-word-paragraph="177">Figure 10 demonstrates the CDN workflow.</p>
<p data-word-paragraph="178">图 10 展示了 CDN 工作流程。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="180">Figure 10  图10</p>
<p data-word-paragraph="181">1. User A tries to get image.png by using an image URL. The URL’s domain is provided by the CDN provider. The following two image URLs are samples used to demonstrate what image URLs look like on Amazon and Akamai CDNs:</p>
<p data-word-paragraph="182">1. 用户 A 尝试通过图片 URL 获取 image.png。URL 的域由 CDN 提供方提供。以下两个图片 URL 是用于演示亚马逊和 Akamai CDN 上图片 URL 的示例：</p>
<p data-word-paragraph="183">• https://mysite.cloudfront.net/logo.jpg</p>
<p data-word-paragraph="184">• https://mysite.akamai.com/image-manager/img/logo.jpg</p>
<p data-word-paragraph="185">2. If the CDN server does not have image.png in the cache, the CDN server requests the file from the origin, which can be a web server or online storage like Amazon S3.</p>
<p data-word-paragraph="186">2. 如果 CDN 服务器的缓存中没有 image.png，CDN 服务器会向源端请求文件，源端可以是 Web 服务器，也可以是像 Amazon S3 这样的在线存储。</p>
<p data-word-paragraph="187">3. The origin returns image.png to the CDN server, which includes optional HTTP header Time-to-Live (TTL) which describes how long the image is cached.</p>
<p data-word-paragraph="188">3. 源端将 image.png 返回给 CDN 服务器，其中包含可选的 HTTP 头 Time-to-Live（TTL），用于描述图像缓存的时长。</p>
<p data-word-paragraph="189">4. The CDN caches the image and returns it to User A. The image remains cached in the CDN until the TTL expires.</p>
<p data-word-paragraph="190">4. CDN 缓存图像并将其返回给用户 A。镜像会一直缓存在 CDN 中，直到 TTL 到期。</p>
<p data-word-paragraph="191">5. User B sends a request to get the same image.</p>
<p data-word-paragraph="192">5. 用户 B 发送请求以获取相同图像。</p>
<p data-word-paragraph="193">6. The image is returned from the cache as long as the TTL has not expired.</p>
<p data-word-paragraph="194">6. 只要 TTL 未过期，图像即可从缓存中返回。</p>
<p data-word-paragraph="195">Considerations of using a CDN</p>
<p data-word-paragraph="196">使用 CDN 的考虑因素</p>
<p data-word-paragraph="197">• Cost: CDNs are run by third-party providers, and you are charged for data transfers in and out of the CDN. Caching infrequently used assets provides no significant benefits so you should consider moving them out of the CDN.</p>
<p data-word-paragraph="198">费用：CDN 由第三方服务提供商运营，您需为进出 CDN 的数据传输付费。缓存不常用的资产并不会带来显著好处，因此你应该考虑将它们移出 CDN。</p>
<p data-word-paragraph="199">• Setting an appropriate cache expiry: For time-sensitive content, setting a cache expiry time is important. The cache expiry time should neither be too long nor too short. If it is too long, the content might no longer be fresh. If it is too short, it can cause repeat reloading of content from origin servers to the CDN.</p>
<p data-word-paragraph="200">设置适当的缓存到期时间：对于时间敏感内容，设置缓存到期时间非常重要。缓存的过期时间不应过长或过短。如果内容太长，内容可能不再新鲜。如果时间过短，可能会导致内容从源服务器重复加载到 CDN。</p>
<p data-word-paragraph="201">• CDN fallback: You should consider how your website/application copes with CDN failure. If there is a temporary CDN outage, clients should be able to detect the problem and request resources from the origin.</p>
<p data-word-paragraph="202">CDN 备用方案：你应该考虑你的网站/应用如何应对 CDN 故障。如果发生临时的 CDN 中断，客户端应能检测问题并向源端请求资源。</p>
<p data-word-paragraph="203">• Invalidating files: You can remove a file from the CDN before it expires by performing one of the following operations:</p>
<p data-word-paragraph="204">文件失效：您可以通过执行以下操作之一，在文件过期前将其从 CDN 中移除：</p>
<p data-word-paragraph="205">• Invalidate the CDN object using APIs provided by CDN vendors.</p>
<p data-word-paragraph="206">使用 CDN 供应商提供的 API 使 CDN 对象失效。</p>
<p data-word-paragraph="207">• Use object versioning to serve a different version of the object. To version an object, you can add a parameter to the URL, such as a version number. For example, version number 2 is added to the query string: image.png?v=2.</p>
<p data-word-paragraph="208">使用对象版本控制来提供对象的不同版本。要对对象进行版本调整，你可以在 URL 上添加一个参数，例如版本号。例如，在查询字符串中添加版本号 2：image.png？v=2。</p>
<p data-word-paragraph="209">Figure 11 shows the design after the CDN and cache are added.</p>
<p data-word-paragraph="210">图 11 显示了添加 CDN 和缓存后的设计。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="212">Figure 11  图11</p>
<p data-word-paragraph="213">1. Static assets (JS, CSS, images, etc.,) are no longer served by web servers. They are fetched from the CDN for better performance.</p>
<p data-word-paragraph="214">1. 静态资产（JS、CSS、图像等）不再由 Web 服务器提供服务。它们是从 CDN 中获取的，以提升性能。</p>
<p data-word-paragraph="215">2. The database load is lightened by caching data.</p>
<p data-word-paragraph="216">2. 通过缓存数据减轻数据库负载。</p>
<p data-word-paragraph="217">Stateless web tier  无状态网页层</p>
<p data-word-paragraph="218">Now it is time to consider scaling the web tier horizontally. For this, we need to move state (for instance user session data) out of the web tier. A good practice is to store session data in the persistent storage such as relational database or NoSQL. Each web server in the cluster can access state data from databases. This is called stateless web tier.</p>
<p data-word-paragraph="219">现在是时候考虑横向扩展网页层级了。为此，我们需要将状态（例如用户会话数据）移出 Web 层。一个好的做法是将会话数据存储在持久存储中，例如关系型数据库或 NoSQL。集群中的每个 Web 服务器都可以访问来自数据库的状态数据。这被称为无状态网络层级。</p>
<p data-word-paragraph="220">Stateful architecture  有状态架构</p>
<p data-word-paragraph="221">A stateful server and stateless server has some key differences. A stateful server remembers client data (state) from one request to the next. A stateless server keeps no state information.</p>
<p data-word-paragraph="222">有状态服务器和无状态服务器有一些关键区别。有状态服务器会从一个请求到下一个请求记住客户端数据（状态）。无状态服务器不保留任何状态信息。</p>
<p data-word-paragraph="223">Figure 12 shows an example of a stateful architecture.</p>
<p data-word-paragraph="224">图12展示了一个有状态架构的示例。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="226">Figure 12  图12</p>
<p data-word-paragraph="227">In Figure 12, user A’s session data and profile image are stored in Server 1. To authenticate User A, HTTP requests must be routed to Server 1. If a request is sent to other servers like Server 2, authentication would fail because Server 2 does not contain User A’s session data. Similarly, all HTTP requests from User B must be routed to Server 2; all requests from User C must be sent to Server 3.</p>
<p data-word-paragraph="228">在图 12 中，用户 A 的会话数据和配置文件图像存储在服务器 1 中。要认证用户 A，必须将 HTTP 请求路由到服务器 1。如果请求发送到其他服务器，如服务器 2，认证将失败，因为服务器 2 不包含用户 A 的会话数据。同样，来自用户 B 的所有 HTTP 请求必须路由到服务器 2;来自用户 C 的所有请求必须发送到服务器 3。</p>
<p data-word-paragraph="229">The issue is that every request from the same client must be routed to the same server. This can be done with sticky sessions in most load balancers [10]; however, this adds the overhead. Adding or removing servers is much more difficult with this approach. It is also challenging to handle server failures.</p>
<p data-word-paragraph="230">问题在于，来自同一客户端的每一个请求都必须被路由到同一个服务器。这可以通过大多数负载均衡器中的粘性会话来实现[10];不过，这也增加了额外的开销。采用这种方法，添加或移除服务器要困难得多。处理服务器故障同样具有挑战性。</p>
<p data-word-paragraph="231">Stateless architecture  无状态架构</p>
<p data-word-paragraph="232">Figure 13 shows the stateless architecture.</p>
<p data-word-paragraph="233">图13展示了无状态架构。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="235">Figure 13  图13</p>
<p data-word-paragraph="236">In this stateless architecture, HTTP requests from users can be sent to any web servers, which fetch state data from a shared data store. State data is stored in a shared data store and kept out of web servers. A stateless system is simpler, more robust, and scalable.</p>
<p data-word-paragraph="237">在这种无状态架构中，用户的 HTTP 请求可以发送到任何 Web 服务器，这些服务器从共享数据存储中获取状态数据。状态数据存储在共享数据存储中，并被隔离在 Web 服务器之外。无状态系统更简单、更稳健且具可扩展性。</p>
<p data-word-paragraph="238">Figure 14 shows the updated design with a stateless web tier.</p>
<p data-word-paragraph="239">图 14 显示了带有无状态 Web 层的更新设计。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="241">Figure 14  图14</p>
<p data-word-paragraph="242">In Figure 14, we move the session data out of the web tier and store them in the persistent data store. The shared data store could be a relational database, Memcached/Redis, NoSQL, etc. The NoSQL data store is chosen as it is easy to scale. Autoscaling means adding or removing web servers automatically based on the traffic load. After the state data is removed out of web servers, auto-scaling of the web tier is easily achieved by adding or removing servers based on traffic load.</p>
<p data-word-paragraph="243">在图 14 中，我们将会话数据从 Web 层移出，并将其存储在持久数据存储中。共享的数据存储可以是关系型数据库、Memcached/Redis、NoSQL 等。选择 NoSQL 数据存储是因为它易于扩展。自动扩展是指根据流量负载自动添加或移除 Web 服务器。在从 Web 服务器中移除状态数据后，可以通过根据流量负载添加或移除服务器，轻松实现 Web 层的自动扩展。</p>
<p data-word-paragraph="244">Your website grows rapidly and attracts a significant number of users internationally. To improve availability and provide a better user experience across wider geographical areas, supporting multiple data centers is crucial.</p>
<p data-word-paragraph="245">您的网站发展迅速，并在全球范围内吸引了大量用户。为了提升可用性并在更广泛的地理区域提供更好的用户体验，支持多个数据中心至关重要。</p>
<p data-word-paragraph="246">Data centers  数据中心</p>
<p data-word-paragraph="247">Figure 15 shows an example setup with two data centers. In normal operation, users are geoDNS-routed, also known as geo-routed, to the closest data center, with a split traffic of x% in US-East and (100 – x)% in US-West. geoDNS is a DNS service that allows domain names to be resolved to IP addresses based on the location of a user.</p>
<p data-word-paragraph="248">图 15 展示了两个数据中心的示例配置。在正常运行中，用户通过 geoDNS 路由（也称为地理路由）到最近的数据中心，其流量在美国东部为 x%， 在美国西部为 （100 – x）%。geoDNS 是一项 DNS 服务，允许根据用户所在位置将域名解析为 IP 地址。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="250">Figure 15  图15</p>
<p data-word-paragraph="251">In the event of any significant data center outage, we direct all traffic to a healthy data center. In Figure 16, data center 2 (US-West) is offline, and 100% of the traffic is routed to data center 1 (US-East).</p>
<p data-word-paragraph="252">一旦发生重大数据中心故障，我们会将所有流量引导至健康的数据中心。在图 16 中，数据中心 2（美国西部）处于离线状态，且 100% 的流量被路由到数据中心 1（美国西部）。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="254">Figure 16  图16</p>
<p data-word-paragraph="255">Several technical challenges must be resolved to achieve multi-data center setup:</p>
<p data-word-paragraph="256">要实现多数据中心的配置，必须解决若干技术难题：</p>
<p data-word-paragraph="257">• Traffic redirection: Effective tools are needed to direct traffic to the correct data center. GeoDNS can be used to direct traffic to the nearest data center depending on where a user is located.</p>
<p data-word-paragraph="258">流量重定向：需要有效的工具将流量引导到正确的数据中心。根据用户所在位置，GeoDNS 可以将流量导向最近的数据中心。</p>
<p data-word-paragraph="259">• Data synchronization: Users from different regions could use different local databases or caches. In failover cases, traffic might be routed to a data center where data is unavailable. A common strategy is to replicate data across multiple data centers. A previous study shows how Netflix implements asynchronous multi-data center replication [11].</p>
<p data-word-paragraph="260">数据同步：来自不同区域的用户可以使用不同的本地数据库或缓存。在故障切换情况量可能会被路由到数据无法访问的数据中心。一种常见策略是跨多个数据中心复制数据。此前一项研究展示了 Netflix 如何实现异步多数据中心复制[11]。</p>
<p data-word-paragraph="261">• Test and deployment: With multi-data center setup, it is important to test your website/application at different locations. Automated deployment tools are vital to keep services consistent through all the data centers [11].</p>
<p data-word-paragraph="262">测试与部署：在多数据中心配置中，在不同地点测试您的网站/应用非常重要。自动化部署工具对于保持所有数据中心服务一致性至关重要[11]。</p>
<p data-word-paragraph="263">To further scale our system, we need to decouple different components of the system so they can be scaled independently. Messaging queue is a key strategy employed by many real-world distributed systems to solve this problem.</p>
<p data-word-paragraph="264">为了进一步扩展我们的系统，我们需要将系统的不同组件解耦，以便它们能够独立扩展。消息队列是许多现实分布式系统用来解决这一问题的关键策略。</p>
<p data-word-paragraph="265">Message queue  队列消息</p>
<p data-word-paragraph="266">A message queue is a durable component, stored in memory, that supports asynchronous communication. It serves as a buffer and distributes asynchronous requests. The basic architecture of a message queue is simple. Input services, called producers/publishers, create messages, and publish them to a message queue. Other services or servers, called consumers/subscribers, connect to the queue, and perform actions defined by the messages. The model is shown in Figure 17.</p>
<p data-word-paragraph="267">消息队列是一种存储在内存中的耐用组件，支持异步通信。它充当缓冲区并分发异步请求。消息队列的基本架构很简单。输入服务，称为生产者/发布者，负责创建消息并将其发布到消息队列。其他服务或服务器，称为消费者/订阅者，连接到队列，执行消息定义的操作。模型如图17所示。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="269">Figure 17  图17</p>
<p data-word-paragraph="270">Decoupling makes the message queue a preferred architecture for building a scalable and reliable application. With the message queue, the producer can post a message to the queue when the consumer is unavailable to process it. The consumer can read messages from the queue even when the producer is unavailable.</p>
<p data-word-paragraph="271">解耦使消息队列成为构建可扩展且可靠的应用的首选架构。通过消息队列，当消费者无法处理消息时，制作者可以向队列发布消息。即使生产者不可用，消费者仍可读取队列中的消息。</p>
<p data-word-paragraph="272">Consider the following use case: your application supports photo customization, including cropping, sharpening, blurring, etc. Those customization tasks take time to complete. In Figure 18, web servers publish photo processing jobs to the message queue. Photo processing workers pick up jobs from the message queue and asynchronously perform photo customization tasks. The producer and the consumer can be scaled independently. When the size of the queue becomes large, more workers are added to reduce the processing time. However, if the queue is empty most of the time, the number of workers can be reduced.</p>
<p data-word-paragraph="273">考虑以下使用场景：您的应用程序支持照片自定义，包括裁剪、锐化、模糊等。这些定制任务需要时间才能完成。在图 18 中，Web 服务器将照片处理任务发布到消息队列。照片处理人员从消息队列中接取任务，并异步执行照片定制任务。生产者和消费者可以独立进行规模化。当队列规模变大时，会添加更多工作者以缩短处理时间。然而，如果队伍大部分时间都是空的，工人数量可以减少。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="275">Figure 18  图18</p>
<p data-word-paragraph="276">Logging, metrics, automation</p>
<p data-word-paragraph="277">日志记录、指标、自动化</p>
<p data-word-paragraph="278">When working with a small website that runs on a few servers, logging, metrics, and automation support are good practices but not a necessity. However, now that your site has grown to serve a large business, investing in those tools is essential.</p>
<p data-word-paragraph="279">在处理一个运行在少数服务器上的小型网站时，日志记录、指标管理和自动化支持是好做法，但并非必需。然而，既然你的网站已经发展到服务大型企业，投资这些工具就变得至关重要。</p>
<p data-word-paragraph="280">Logging: Monitoring error logs is important because it helps to identify errors and problems in the system. You can monitor error logs at per server level or use tools to aggregate them to a centralized service for easy search and viewing.</p>
<p data-word-paragraph="281">日志记录：监控错误日志很重要，因为它有助于识别系统中的错误和问题。您可以在各服务器级别监控错误日志，或使用工具将其汇聚到集中服务中，便于搜索和查看。</p>
<p data-word-paragraph="282">Metrics: Collecting different types of metrics help us to gain business insights and understand the health status of the system. Some of the following metrics are useful:</p>
<p data-word-paragraph="283">指标：收集不同类型的指标有助于我们获得业务洞察，并了解系统的健康状态。以下一些指标非常有用：</p>
<p data-word-paragraph="284">• Host level metrics: CPU, Memory, disk I/O, etc.</p>
<p data-word-paragraph="285">主机级指标：CPU、内存、磁盘 I/O 等。</p>
<p data-word-paragraph="286">• Aggregated level metrics: for example, the performance of the entire database tier, cache tier, etc.</p>
<p data-word-paragraph="287">聚合级别指标：例如整个数据库层、缓存层等的性能。</p>
<p data-word-paragraph="288">• Key business metrics: daily active users, retention, revenue, etc.</p>
<p data-word-paragraph="289">关键业务指标：每日活跃用户数、留存率、收入等。</p>
<p data-word-paragraph="290">Automation: When a system gets big and complex, we need to build or leverage automation tools to improve productivity. Continuous integration is a good practice, in which each code check-in is verified through automation, allowing teams to detect problems early. Besides, automating your build, test, deploy process, etc. could improve developer productivity significantly.</p>
<p data-word-paragraph="291">自动化：当系统变得庞大复杂时，我们需要构建或利用自动化工具来提升生产力。持续集成是一种良好的实践，每次代码检入都通过自动化进行验证，使团队能够及早发现问题。此外，自动化你的构建、测试、部署流程等，还能显著提升开发者的生产力。</p>
<p data-word-paragraph="292">Adding message queues and different tools</p>
<p data-word-paragraph="293">添加消息队列及其他工具</p>
<p data-word-paragraph="294">Figure 19 shows the updated design. Due to the space constraint, only one data center is shown in the figure.</p>
<p data-word-paragraph="295">图19展示了更新后的设计。由于空间限制，图中仅显示一个数据中心。</p>
<p data-word-paragraph="296">1. The design includes a message queue, which helps to make the system more loosely coupled and failure resilient.</p>
<p data-word-paragraph="297">1. 设计包含消息队列，有助于使系统更加松耦合且更具抗故障能力。</p>
<p data-word-paragraph="298">2. Logging, monitoring, metrics, and automation tools are included.</p>
<p data-word-paragraph="299">2. 包含日志记录、监控、指标和自动化工具。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="301">Figure 19  图19</p>
<p data-word-paragraph="302">As the data grows every day, your database gets more overloaded. It is time to scale the data tier.</p>
<p data-word-paragraph="303">随着数据每天增长，你的数据库也会越来越超载。是时候扩展数据层了。</p>
<p data-word-paragraph="304">Database scaling  数据库扩展</p>
<p data-word-paragraph="305">There are two broad approaches for database scaling: vertical scaling and horizontal scaling.</p>
<p data-word-paragraph="306">数据库扩展主要有两种大致方法：垂直扩展和水平扩展。</p>
<p data-word-paragraph="307">Vertical scaling  垂直缩放</p>
<p data-word-paragraph="308">Vertical scaling, also known as scaling up, is the scaling by adding more power (CPU, RAM, DISK, etc.) to an existing machine. There are some powerful database servers. According to Amazon Relational Database Service (RDS) [12], you can get a database server with 24 TB of RAM. This kind of powerful database server could store and handle lots of data. For example, stackoverflow.com in 2013 had over 10 million monthly unique visitors, but it only had 1 master database [13]. However, vertical scaling comes with some serious drawbacks:</p>
<p data-word-paragraph="309">垂直扩展，也称为扩展，是通过向现有机器增加更多功率（CPU、内存、磁盘等）来进行扩展。有一些强大的数据库服务器。根据 Amazon 关系型数据库服务（RDS）[12]，你可以获得一台配备 24 TB 内存的数据库服务器。这种强大的数据库服务器可以存储和处理大量数据。例如，2013 年 stackoverflow.com 月独立访客超过 1000 万，但只有一个主数据库 [13]。然而，垂直缩放也存在一些严重的缺点：</p>
<p data-word-paragraph="310">• You can add more CPU, RAM, etc. to your database server, but there are hardware limits. If you have a large user base, a single server is not enough.</p>
<p data-word-paragraph="311">你可以在数据库服务器上增加更多 CPU、内存等，但硬件有限制。如果你的用户群庞大，单台服务器是不够的。</p>
<p data-word-paragraph="312">• Greater risk of single point of failures.</p>
<p data-word-paragraph="313">单点故障的风险更高。</p>
<p data-word-paragraph="314">• The overall cost of vertical scaling is high. Powerful servers are much more expensive.</p>
<p data-word-paragraph="315">垂直缩放的整体成本很高。强大的服务器成本要高得多。</p>
<p data-word-paragraph="316">Horizontal scaling  水平缩放</p>
<p data-word-paragraph="317">Horizontal scaling, also known as sharding, is the practice of adding more servers. Figure 20 compares vertical scaling with horizontal scaling.</p>
<p data-word-paragraph="318">水平扩展，也称为分片，是指增加更多服务器的做法。图20对比了垂直缩放与水平缩放。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="320">Figure 20  图20</p>
<p data-word-paragraph="321">Sharding separates large databases into smaller, more easily managed parts called shards. Each shard shares the same schema, though the actual data on each shard is unique to the shard.</p>
<p data-word-paragraph="322">分片将大型数据库拆分为更小、更易于管理的部分，称为分片。每个分片共享相同的模式，但每个分片的实际数据对该分片来说是独一无二的。</p>
<p data-word-paragraph="323">Figure 21 shows an example of sharded databases. User data is allocated to a database server based on user IDs. Anytime you access data, a hash function is used to find the corresponding shard. In our example, user_id % 4 is used as the hash function. If the result equals to 0, shard 0 is used to store and fetch data. If the result equals to 1, shard 1 is used. The same logic applies to other shards.</p>
<p data-word-paragraph="324">图 21 展示了分片数据库的一个示例。用户数据根据用户 ID 分配给数据库服务器。每次访问数据时，都会使用哈希函数来查找对应的分片。在我们的例子中，user_id % 4 作为哈希函数。如果结果等于 0，则使用分片 0 来存储和获取数据。如果结果等于 1，则使用分片 1。同样的逻辑也适用于其他碎片。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="326">Figure 21  图21</p>
<p data-word-paragraph="327">Figure 22 shows the user table in sharded databases.</p>
<p data-word-paragraph="328">图 22 显示了分片数据库中的用户表。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="330">Figure 22  图22</p>
<p data-word-paragraph="331">The most important factor to consider when implementing a sharding strategy is the choice of the sharding key. Sharding key (known as a partition key) consists of one or more columns that determine how data is distributed. As shown in Figure 22, “user_id” is the sharding key. A sharding key allows you to retrieve and modify data efficiently by routing database queries to the correct database. When choosing a sharding key, one of the most important criteria is to choose a key that can evenly distributed data.</p>
<p data-word-paragraph="332">在实施分片策略时，最重要的因素是分片密钥的选择。分片键（称为分区键）由一个或多个列组成，用于决定数据的分布方式。如图 22 所示，“user_id” 是分片键。分片键允许您通过将数据库查询路由到正确的数据库，高效地检索和修改数据。在选择分片密钥时，最重要的标准之一是选择能够均匀分布数据的密钥。</p>
<p data-word-paragraph="333">Sharding is a great technique to scale the database but it is far from a perfect solution. It introduces complexities and new challenges to the system:</p>
<p data-word-paragraph="334">分片是扩展数据库的一种很棒的技术，但远非完美的解决方案。它为系统带来了复杂性和新的挑战：</p>
<p data-word-paragraph="335">Resharding data: Resharding data is needed when 1) a single shard could no longer hold more data due to rapid growth. 2) Certain shards might experience shard exhaustion faster than others due to uneven data distribution. When shard exhaustion happens, it requires updating the sharding function and moving data around. Consistent hashing is a commonly used technique to solve this problem.</p>
<p data-word-paragraph="336">重分组数据 ：当 1）单个分片因快速增长而无法再容纳更多数据时，需要重分组数据。2）由于数据分布不均，某些分片可能比其他分片更快出现分片耗尽。当分片耗尽发生时，需要更新分片功能并移动数据。一致性哈希是一种常用的技术来解决这个问题。</p>
<p data-word-paragraph="337">Celebrity problem: This is also called a hotspot key problem. Excessive access to a specific shard could cause server overload. Imagine data for Katy Perry, Justin Bieber, and Lady Gaga all end up on the same shard. For social applications, that shard will be overwhelmed with read operations. To solve this problem, we may need to allocate a shard for each celebrity. Each shard might even require further partition.</p>
<p data-word-paragraph="338">名人问题 ：这也被称为热点密钥问题。对特定分片的过度访问可能导致服务器过载。想象一下，凯蒂·佩里、贾斯汀·比伯和 Lady Gaga 的数据都集中在同一个分片上。对于社交应用来说，这个分片会被读取操作淹没。为了解决这个问题，我们可能需要为每个名人分配一个分片。每个分片甚至可能需要进一步的分区。</p>
<p data-word-paragraph="339">Join and de-normalization: Once a database has been sharded across multiple servers, it is hard to perform join operations across database shards. A common workaround is to de-normalize the database so that queries can be performed in a single table.</p>
<p data-word-paragraph="340">连接与非规范化 ：一旦数据库被分片覆盖多个服务器，就很难在数据库分片之间执行连接操作。一个常见的变通方法是对数据库进行反规范化，以便查询可以在单个表中执行。</p>
<p data-word-paragraph="341">In Figure 23, we shard databases to support rapidly increasing data traffic. At the same time, some of the non-relational functionalities are moved to a NoSQL data store to reduce the database load. Here is an article that covers many use cases of NoSQL [14].</p>
<p data-word-paragraph="342">在图 23 中，我们对数据库进行了分片，以支持快速增长的数据流量。同时，一些非关系型功能被迁移到 NoSQL 数据存储中，以减少数据库负载。这里有一篇文章涵盖了 NoSQL 的多种使用场景[14]。</p>
<p class="word-original-figure">原书插图位置，见本章对应重绘图。</p>
<p data-word-paragraph="344">Figure 23  图23</p>
<p data-word-paragraph="345">Millions of users and beyond</p>
<p data-word-paragraph="346">数百万用户及更多</p>
<p data-word-paragraph="347">Scaling a system is an iterative process. Iterating on what we have learned in this chapter could get us far. More fine-tuning and new strategies are needed to scale beyond millions of users. For example, you might need to optimize your system and decouple the system to even smaller services. All the techniques learned in this chapter should provide a good foundation to tackle new challenges. To conclude this chapter, we provide a summary of how we scale our system to support millions of users:</p>
<p data-word-paragraph="348">系统扩展是一个迭代过程。在本章中不断反复练习，可能会带来更大进展。要实现数百万用户的规模扩展，还需要更多的微调和新策略。例如，您可能需要优化系统，并将其与更小的服务解耦。本章所学的所有技巧应为应对新挑战提供良好基础。在本章的结尾，我们总结了我们如何扩展系统以支持数百万用户：</p>
<p data-word-paragraph="349">• Keep web tier stateless</p>
<p data-word-paragraph="350">保持网页层级无状态</p>
<p data-word-paragraph="351">• Build redundancy at every tier</p>
<p data-word-paragraph="352">在每个层级构建冗余</p>
<p data-word-paragraph="353">• Cache data as much as you can</p>
<p data-word-paragraph="354">尽可能缓存数据</p>
<p data-word-paragraph="355">• Support multiple data centers</p>
<p data-word-paragraph="356">支持多个数据中心</p>
<p data-word-paragraph="357">• Host static assets in CDN</p>
<p data-word-paragraph="358">在 CDN 中托管静态资产</p>
<p data-word-paragraph="359">• Scale your data tier by sharding</p>
<p data-word-paragraph="360">通过分片扩展您的数据层级</p>
<p data-word-paragraph="361">• Split tiers into individual services</p>
<p data-word-paragraph="362">将层级划分为单独的服务</p>
<p data-word-paragraph="363">• Monitor your system and use automation tools</p>
<p data-word-paragraph="364">监控您的系统并使用自动化工具</p>
<p data-word-paragraph="365">Congratulations on getting this far! Now give yourself a pat on the back. Good job!</p>
<p data-word-paragraph="366">恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="367">Reference materials  参考材料</p>
<p data-word-paragraph="368">[1] Hypertext Transfer Protocol: https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol</p>
<p data-word-paragraph="369">[1] 超文本传输协议：https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol</p>
<p data-word-paragraph="370">[2] Should you go Beyond Relational Databases?:</p>
<p data-word-paragraph="371">[2] 你是否应该超越关系型数据库？：</p>
<p data-word-paragraph="372">https://blog.teamtreehouse.com/should-you-go-beyond-relational-databases</p>
<p data-word-paragraph="373">[3] Replication: https://en.wikipedia.org/wiki/Replication_(computing)</p>
<p data-word-paragraph="374">[3] 复制：https://en.wikipedia.org/wiki/Replication_（计算）</p>
<p data-word-paragraph="375">[4] Multi-master replication:</p>
<p data-word-paragraph="376">[4] 多主复制：</p>
<p data-word-paragraph="377">https://en.wikipedia.org/wiki/Multi-master_replication</p>
<p data-word-paragraph="378">[5] NDB Cluster Replication: Bidirectional and Circular Replication:</p>
<p data-word-paragraph="379">[5] NDB 集群复制：双向与循环复制：</p>
<p data-word-paragraph="380">https://dev.mysql.com/doc/refman/8.4/en/mysql-cluster-replication-multi-source.html</p>
<p data-word-paragraph="381">[6] Caching Strategies and How to Choose the Right One:</p>
<p data-word-paragraph="382">[6] 缓存策略及如何选择合适的策略：</p>
<p data-word-paragraph="383">https://codeahoy.com/2017/08/11/caching-strategies-and-how-to-choose-the-right-one/</p>
<p data-word-paragraph="384">[7] R. Nishtala etc. al., &quot;Scaling Memcache at Facebook,&quot; 10th USENIX Symposium on Networked Systems Design and Implementation (NSDI ’13): https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf</p>
<p data-word-paragraph="385">[7] R. Nishtala 等，《在 Facebook 上扩展 Memcache》，第十届 USENIX 网络系统设计与实施研讨会（NSDI &#x27;13）： https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf</p>
<p data-word-paragraph="386">[8] Single point of failure: https://en.wikipedia.org/wiki/Single_point_of_failure</p>
<p data-word-paragraph="387">[8] 单点故障：https://en.wikipedia.org/wiki/Single_point_of_failure</p>
<p data-word-paragraph="388">[9] Amazon CloudFront Dynamic Content Delivery:</p>
<p data-word-paragraph="389">[9] Amazon CloudFront 动态内容传递：</p>
<p data-word-paragraph="390">https://aws.amazon.com/cloudfront/dynamic-content/</p>
<p data-word-paragraph="391">[10] Configure Sticky Sessions for Your Classic Load Balancer:</p>
<p data-word-paragraph="392">[10] 为您的经典负载均衡器配置粘性会话：</p>
<p data-word-paragraph="393">https://docs.aws.amazon.com/elasticloadbalancing/latest/classic/elb-sticky-sessions.html</p>
<p data-word-paragraph="394">[11] Active-Active for Multi-Regional Resiliency:</p>
<p data-word-paragraph="395">[11] Active-Active 实现多区域韧性：</p>
<p data-word-paragraph="396">https://netflixtechblog.com/active-active-for-multi-regional-resiliency-c47719f6685b</p>
<p data-word-paragraph="397">[12] Amazon EC2 High Memory Instances:</p>
<p data-word-paragraph="398">[12] Amazon EC2 高内存实例：</p>
<p data-word-paragraph="399">https://aws.amazon.com/ec2/instance-types/high-memory/</p>
<p data-word-paragraph="400">[13] What it takes to run Stack Overflow:</p>
<p data-word-paragraph="401">[13] 运行 Stack Overflow 所需条件：</p>
<p data-word-paragraph="402">http://nickcraver.com/blog/2013/11/22/what-it-takes-to-run-stack-overflow</p>
<p data-word-paragraph="403">[14] What The Heck Are You Actually Using NoSQL For:</p>
<p data-word-paragraph="404">[14] 你到底在用 NoSQL 干什么：</p>
<p data-word-paragraph="405">http://highscalability.com/blog/2010/12/6/what-the-heck-are-you-actually-using-nosql-for.html</p>
</div>

设计一个能服务数百万用户的系统并不容易，需要在实践中不断打磨和改进。本章从一个只服务一位用户的系统起步，一步步把它扩展到能服务数百万用户。读完这一章，你将掌握几种有助于解答系统设计面试题的实用技巧。

## 单台服务器 {#single-server}

千里之行，始于足下。构建复杂系统也是如此。我们先从最简单的方案入手，把所有东西都放到一台服务器上运行。如[图 1-1](#fig-1-1)所示，Web 应用、数据库、缓存等都在这台机器上。

**图 1-1.** 单台服务器运行 Web 应用、数据库和缓存。

![单台服务器运行 Web 应用、数据库和缓存。](/design-notes/cases/ch1/fig-1-1.svg)

要理解这种部署方式，可以从两个问题入手。一次请求要经过哪些环节？访问服务器的流量来自哪里？先来看请求的路径（[图 1-2](#fig-1-2)）。

**图 1-2.** 从域名解析到 Web 服务器返回页面的四个步骤。

![从域名解析到 Web 服务器返回页面的四个步骤。](/design-notes/cases/ch1/fig-1-2.svg)

1. 用户通过域名访问网站，例如 `api.mysite.com`。域名系统（DNS）服务通常由第三方有偿提供，运行在服务商的服务器上。
2. DNS 把查询到的网际协议地址（IP 地址）返回给浏览器或移动应用。在这个例子中，返回的地址是 `15.125.23.214`。
3. 拿到 IP 地址后，客户端就会直接向 Web 服务器发送超文本传输协议（HTTP）请求 [\[1\]](#ref-1)。
4. Web 服务器返回 HTML 页面或 JSON 响应，供客户端渲染。

再来看流量的来源。访问 Web 服务器的流量来自两类应用。

- **Web 应用。** 服务端用 Java、Python 等语言处理业务逻辑、数据存储等工作，客户端用 HTML 和 JavaScript 等呈现页面。
- **移动应用。** 移动应用通过 HTTP 与 Web 服务器通信。JavaScript 对象表示法（JSON）简单易用，因此 API 常用这种格式返回数据。下面是一个 JSON 响应的例子。

`GET /users/12` —— 获取 `id = 12` 的用户对象。

```json
{
   "id":12,
   "firstName":"John",
   "lastName":"Smith",
   "address":{
      "streetAddress":"21 2nd Street",
      "city":"New York",
      "state":"NY",
      "postalCode":10021
   },
   "phoneNumbers":[
      "212 555-1234",
      "646 555-4567"
   ]
}
```

## 数据库 {#database}

随着用户越来越多，一台服务器就不够用了。我们需要把工作分给多台服务器，一台处理来自 Web 和移动应用的流量，另一台运行数据库（[图 1-3](#fig-1-3)）。把处理请求的服务器（Web 层）和数据库服务器（数据层）分开，两层就能各自扩展。

**图 1-3.** Web 层处理客户端请求，数据层负责存取数据。

![Web 层处理客户端请求，数据层负责存取数据。](/design-notes/cases/ch1/fig-1-3.svg)

### 该用哪种数据库？ {#which-database}

你可以选择传统的关系型数据库，也可以选择非关系型数据库。我们来看看两者的区别。

**关系型数据库**也常称为 SQL 数据库。管理这类数据库的软件称为关系数据库管理系统（RDBMS），常见的有 MySQL、Oracle 数据库和 PostgreSQL 等。关系型数据库用表和行来组织和存储数据。你可以用 SQL 对不同的表做连接（JOIN）操作。

**非关系型数据库**也叫 NoSQL 数据库。常见的有 CouchDB、Neo4j、Cassandra、HBase 和 Amazon DynamoDB 等 [\[2\]](#ref-2)。这类数据库可分为四类，即键值存储、图存储、列存储和文档存储。非关系型数据库通常不支持连接操作。

对大多数开发者来说，关系型数据库是首选。它已有 40 多年的历史，经过了长期的实践检验。不过，如果关系型数据库不适合你的具体场景，就有必要看看其他选择。遇到以下情况，非关系型数据库可能更合适。

- 应用要求极低的延迟。
- 你处理的是非结构化数据，或者根本没有关系型数据。
- 你只需对数据做序列化和反序列化，所用格式包括 JSON、XML、YAML 等。
- 你需要存储海量数据。

## 纵向扩展与横向扩展 {#scaling}

**纵向扩展（scale up）** 指的是增强单台服务器的处理能力，例如增加 CPU 或内存（RAM）。**横向扩展（scale out）** 则是向资源池中添加更多服务器。

流量不大时，纵向扩展是个好选择，最大的好处就是简单。可惜它也有两个很大的局限。

- 单台服务器的硬件有上限，CPU 和内存不可能无限增加。
- 单靠纵向扩展既没有冗余，也无法在故障时切换到其他机器。一旦这台服务器宕机，整个网站或应用就会随之停摆。

考虑到这些局限，大规模应用更适合横向扩展。

在先前的设计中，用户直接连接 Web 服务器。一旦服务器下线，用户就无法访问网站。即使服务器还在线，如果许多用户同时访问，负载达到上限，用户通常也会发现响应变慢，甚至连不上服务器。解决这些问题，最好的办法是引入负载均衡器。

## 负载均衡器 {#load-balancer}

**负载均衡器（load balancer）** 把收到的流量均匀分配给一组预先指定的 Web 服务器。[图 1-4](#fig-1-4)展示了它的工作方式。

**图 1-4.** 用户访问负载均衡器的公网地址，负载均衡器通过私有地址转发请求。

![用户访问负载均衡器的公网地址，负载均衡器通过私有地址转发请求。](/design-notes/cases/ch1/fig-1-4.svg)

如[图 1-4](#fig-1-4)所示，用户直接连接负载均衡器的公网 IP 地址。采用这种部署方式后，客户端就无法直接访问 Web 服务器了。为提高安全性，服务器之间使用私有 IP 地址通信。只有同一网络内的服务器才能通过私有 IP 地址彼此访问，互联网上的客户端无法直接访问这些地址。负载均衡器正是通过私有 IP 地址与 Web 服务器通信的。

在[图 1-4](#fig-1-4)中，我们增加了负载均衡器和第二台 Web 服务器。这样，Web 层就能在发生故障时切换服务器，可用性也随之提高。具体来看两种情况。

- 如果服务器 1 下线，所有流量都会转发到服务器 2，网站可以继续运行。我们还会往服务器池里补上一台工作正常的 Web 服务器，分担负载。
- 如果网站流量迅速增长，两台服务器也应付不过来，负载均衡器同样能轻松应对。你只需往服务器池里添加更多 Web 服务器，负载均衡器就会自动开始向它们分发请求。

Web 层的问题解决了，数据层呢？目前系统只有一个数据库，既没有冗余，也无法进行故障切换。解决这两个问题的常用办法是数据库复制。

## 数据库复制 {#replication}

维基百科对数据库复制作了这样的描述 [\[3\]](#ref-3)。

> 许多数据库管理系统都可以采用数据库复制。原始数据库（主库）和它的副本（从库）之间通常是主从关系。

在这种分工下，主库通常只负责写入。从库复制主库的数据，只处理读请求。插入、删除、更新等所有会修改数据的命令都必须发给主库。大多数应用的读操作远多于写操作，因此系统里的从库通常也比主库多。[图 1-5](#fig-1-5)展示了一主多从的配置。

**图 1-5.** Web 服务器把写请求发给主库，读请求分散到三个从库。

![Web 服务器把写请求发给主库，读请求分散到三个从库。](/design-notes/cases/ch1/fig-1-5.svg)

数据库复制有以下几个好处。

- **性能更好。** 主从架构把所有写入和更新交给主节点，把读取分散到多个从节点。这样就能并行处理更多查询，提高性能。
- **可靠性更高。** 数据复制到了多个地点，即使台风、地震等自然灾害摧毁了其中一台数据库服务器，其他地方仍保留着副本，无须担心数据会随这台服务器一起丢失。
- **高可用性。** 将数据复制到不同地点后，即使一个数据库下线，网站仍能从其他数据库服务器上读取数据，继续提供服务。

上一节讨论了负载均衡器如何提高系统的可用性。现在我们再问一次，如果下线的是某个数据库，怎么办？[图 1-5](#fig-1-5)中的架构也能应对。

- **从库下线。** 如果系统只有一个从库，就暂时把读请求转到主库，并在发现故障后尽快用新从库替换故障从库。如果有多个从库，就把读请求转给其他正常运行的从库，再用一台新的数据库服务器替换故障服务器。
- **主库下线。** 我们会把一个从库提升为新主库，暂时由它执行所有数据库操作。随后立即补上一个新的从库，继续复制数据。在生产系统中，提升新主库要复杂得多，因为从库的数据可能还没跟上主库。我们需要运行数据恢复脚本，补齐缺失的数据。多主复制、环形复制等方式也能有所帮助，但配置更复杂，超出了本课程的讨论范围。感兴趣的读者可以参阅文献 [\[4\]](#ref-4) [\[5\]](#ref-5)。

加上负载均衡器和数据库复制后，系统就变成了[图 1-6](#fig-1-6)中的样子。

**图 1-6.** 两台 Web 服务器分担请求，主库负责写入，从库负责读取。

![两台 Web 服务器分担请求，主库负责写入，从库负责读取。](/design-notes/cases/ch1/fig-1-6.svg)

我们来顺着这张图走一遍。

- 用户从 DNS 得到负载均衡器的 IP 地址。
- 用户通过这个 IP 地址连接负载均衡器。
- 负载均衡器把 HTTP 请求转发给服务器 1 或服务器 2。
- Web 服务器向从库发起查询，读取用户数据。
- 凡是修改数据的操作，包括写入、更新和删除，Web 服务器都交给主库。

了解了 Web 层和数据层，接下来就可以着手缩短页面加载时间和请求响应时间了。我们可以加一层缓存，再把 JavaScript、CSS、图片和视频文件等静态内容交给内容分发网络（CDN）。

## 缓存 {#cache}

**缓存（cache）** 是一块临时存储区。把计算开销大的请求结果或经常访问的数据保存在内存中，就能更快地响应后续请求。回看[图 1-6](#fig-1-6)，每加载一个新页面，应用都要访问一次或多次数据库。反复访问数据库会显著影响应用性能，缓存能缓解这个问题。

### 缓存层 {#cache-tier}

缓存层临时存放数据，速度比数据库快得多。单独设置一层缓存既能提高系统性能，减轻数据库的负担，也便于独立扩展缓存层。[图 1-7](#fig-1-7)给出了一种部署缓存服务器的方式。

**图 1-7.** 缓存命中时直接返回数据，未命中时从数据库取回数据并写入缓存。

![缓存命中时直接返回数据，未命中时从数据库取回数据并写入缓存。](/design-notes/cases/ch1/fig-1-7.svg)

收到请求后，Web 服务器先检查缓存里有没有现成的响应。如果有，就直接把数据发回客户端。如果没有，就查询数据库，把结果存入缓存，再返回给客户端。本章把这种策略称为 *读穿式缓存（read-through cache）*。根据数据类型、大小和访问模式，还可以选用其他缓存策略。文献 [\[6\]](#ref-6) 介绍了不同策略的工作原理。

> **译注**　区分这两种策略，关键看谁在缓存未命中时查库、回填。按本章引用的[文献 6](#ref-6)，应用自己做这两步称为旁路缓存（Cache-Aside），由缓存组件代办才称为读穿式缓存（Read-Through）。上文沿用作者的称呼。

大多数缓存服务器都为常用编程语言提供了 API，因此与缓存服务器交互很简单。下面这段代码展示了 Memcached API 的典型用法。

```text
SECONDS = 1
cache.set('myKey, 'hi there', 3600 * SECONDS)
cache.get('myKey')
```

> **译注**　原文第二行的 `myKey` 后漏了一个单引号。补全后是 `cache.set('myKey', 'hi there', 3600 * SECONDS)`。

### 使用缓存时要考虑什么？ {#cache-considerations}

使用缓存系统时，有几个问题值得考虑。

- **什么时候用缓存？** 如果一份数据读得多、改得少，可以考虑缓存。缓存里的数据放在易失性内存中，缓存服务器并不适合长期保存数据。例如，缓存服务器一重启，内存中的数据就全丢了。因此，重要数据应当保存在持久化存储中。
- **过期策略。** 最好给缓存设置过期时间。数据一过期，就从缓存中移除。如果没有过期策略，缓存数据就会一直留在内存里。过期时间太短，系统得频繁地从数据库重新加载数据。过期时间太长，缓存里的数据又可能过时。
- **一致性。** 缓存中的数据需要与数据存储中的数据保持同步。对两者的修改没有放在同一个事务里，因而可能出现不一致。系统跨越多个地理区域后，要维持这种一致性尤其困难。详情可参阅 Facebook 发表的论文《Scaling Memcache at Facebook》[\[7\]](#ref-7)。
- **减轻故障的影响。** 只用一台缓存服务器，可能会引入单点故障（SPOF）。维基百科把它定义为“系统中一旦发生故障就会导致整个系统停止工作的部分” [\[8\]](#ref-8)。因此，建议在不同的数据中心部署多台缓存服务器，避免出现单点故障。还可以在估算所需内存后，按一定比例多配置一些内存，为用量增长留出余地。

**图 1-8.** 三位用户都依赖同一台服务器。它一旦发生故障，三人都会失去服务。

![三位用户都依赖同一台服务器。它一旦发生故障，三人都会失去服务。](/design-notes/cases/ch1/fig-1-8.svg)

- **淘汰策略。** 缓存满了以后，每次添加新条目都可能需要移除已有的条目，这叫作缓存淘汰。最常用的策略是 LRU（最近最少使用），即优先淘汰最久没有被访问的条目。根据使用场景，也可以采用 LFU（最不经常使用）或 FIFO（先进先出）等策略。

## 内容分发网络（CDN） {#cdn}

**内容分发网络（CDN）** 由分布在不同地理位置的服务器组成，用来分发静态内容。CDN 服务器会缓存图片、视频、CSS 和 JavaScript 文件等静态资源。

动态内容缓存是个相对较新的概念，超出了本课程的讨论范围。它可以根据请求路径、查询字符串、Cookie 和请求头来缓存 HTML 页面。想进一步了解这一点，可以读一读文献 [\[9\]](#ref-9)。本课程重点讨论如何用 CDN 缓存静态内容。

用户访问网站时，离用户最近的 CDN 服务器会提供静态内容。直观地看，用户离 CDN 服务器越远，网站加载得就越慢。例如，假如 CDN 服务器在旧金山，洛杉矶的用户就会比欧洲用户更快拿到内容。[图 1-9](#fig-1-9)展示了 CDN 如何缩短加载时间。

**图 1-9.** 在这个例子中，访问源站需要 120 毫秒，访问 CDN 只需 30 毫秒。

![在这个例子中，访问源站需要 120 毫秒，访问 CDN 只需 30 毫秒。](/design-notes/cases/ch1/fig-1-9.svg)

[图 1-10](#fig-1-10)展示了 CDN 处理请求的完整流程。

**图 1-10.** 用户 A 请求的图片未命中缓存，CDN 回源取图。用户 B 随后请求同一张图片，命中缓存。

![用户 A 请求的图片未命中缓存，CDN 回源取图。用户 B 随后请求同一张图片，命中缓存。](/design-notes/cases/ch1/fig-1-10.svg)

1. 用户 A 通过图片的 URL 请求 `image.png`。URL 中的域名由 CDN 服务商提供。下面两个例子分别展示了 Amazon 和 Akamai 的 CDN 图片地址。
   - `https://mysite.cloudfront.net/logo.jpg`
   - `https://mysite.akamai.com/image-manager/img/logo.jpg`
2. 如果 CDN 服务器的缓存中没有 `image.png`，它就向源站请求这个文件。源站可以是 Web 服务器，也可以是 Amazon S3 这样的在线存储服务。
3. 源站将 `image.png` 返回给 CDN 服务器，还可以在 HTTP 响应头中指明图片的生存时间（Time to Live，TTL），即这张图片可以缓存多久。
4. CDN 缓存这张图片，并把它返回给用户 A。图片会一直留在 CDN 缓存中，直到 TTL 到期。
5. 用户 B 请求同一张图片。
6. 只要 TTL 尚未到期，CDN 就直接从缓存中返回图片。

### 使用 CDN 时要考虑什么？ {#cdn-considerations}

- **成本。** CDN 由第三方服务商运营，数据传入和传出 CDN 都要收费。把很少有人访问的资源放到 CDN 上，收益并不明显，可以考虑将它们移出 CDN。
- **设置合适的缓存过期时间。** 对时效性强的内容，这一点尤其重要。时间太长，用户可能看到过时的内容。时间太短，CDN 又得反复从源站加载内容。
- **CDN 故障时的后备方案。** 你需要事先考虑 CDN 发生故障时，网站或应用该怎么办。如果 CDN 暂时中断服务，客户端应该能发现问题，转而向源站请求资源。
- **文件失效。** 要让客户端在缓存到期前停止使用旧文件，可以采用下面两种办法之一。
  - 调用 CDN 服务商提供的 API，让 CDN 中的对象失效。
  - 通过对象版本控制，让客户端请求另一个版本。可以在 URL 中加入版本号等参数来区分版本。例如，把版本号 2 加到查询字符串中，就得到 `image.png?v=2`。

加入 CDN 和缓存后，系统如[图 1-11](#fig-1-11)所示。

**图 1-11.** CDN 分发静态资源，缓存分担数据库的读取压力。

![CDN 分发静态资源，缓存分担数据库的读取压力。](/design-notes/cases/ch1/fig-1-11.svg)

1. 客户端直接从 CDN 获取 JavaScript、CSS、图片等静态资源，Web 服务器不再负责提供这些文件，系统性能因而提高。
2. 缓存数据减轻了数据库的负载。

## 无状态的 Web 层 {#stateless-web-tier}

现在该考虑如何横向扩展 Web 层了。为此，我们需要把状态（例如用户会话数据）移出 Web 层。一种好办法是把会话数据放在关系型数据库或 NoSQL 数据库等持久化存储中。集群中的每台 Web 服务器都能从数据库中取得状态数据。这样的 Web 层称为 **无状态 Web 层**。

### 有状态架构 {#stateful}

有状态服务器和无状态服务器有一个关键区别。有状态服务器处理完一次请求后，会记住客户端的数据（状态），供下次请求使用。无状态服务器自身不保留这些状态信息。

[图 1-12](#fig-1-12)给出了一个有状态架构的例子。

**图 1-12.** 每位用户的会话数据和头像都保存在指定的服务器上。

![每位用户的会话数据和头像都保存在指定的服务器上。](/design-notes/cases/ch1/fig-1-12.svg)

在[图 1-12](#fig-1-12)中，用户 A 的会话数据和头像保存在服务器 1 上。要验证用户 A 的身份，就必须把他的 HTTP 请求转发给服务器 1。如果请求发往别的服务器，例如服务器 2，身份验证就会失败，因为服务器 2 上没有用户 A 的会话数据。同理，用户 B 的所有 HTTP 请求都得发给服务器 2，用户 C 的所有请求都得发给服务器 3。

问题在于，同一客户端的每个请求都得送到同一台服务器。大多数负载均衡器都可以通过 *粘性会话（sticky session）* 做到这一点 [\[10\]](#ref-10)，但维护这种对应关系会带来额外开销。增减服务器也会困难得多，处理服务器故障同样棘手。

### 无状态架构 {#stateless}

[图 1-13](#fig-1-13)展示了无状态架构。

**图 1-13.** 任意一台 Web 服务器都能从共享存储中取回用户状态。

![任意一台 Web 服务器都能从共享存储中取回用户状态。](/design-notes/cases/ch1/fig-1-13.svg)

在这种架构中，用户的 HTTP 请求可以发给任意一台 Web 服务器。接到请求的服务器会从共享存储中读取状态数据。这样，状态数据就保存在共享存储里，Web 服务器自身无须保存状态。无状态系统更简单、更健壮，也更容易扩展。

把 Web 层改为无状态后，系统如[图 1-14](#fig-1-14)所示。

**图 1-14.** 会话状态移出 Web 层后，可以按流量自动增减 Web 服务器。

![会话状态移出 Web 层后，可以按流量自动增减 Web 服务器。](/design-notes/cases/ch1/fig-1-14.svg)

在[图 1-14](#fig-1-14)中，我们把会话数据从 Web 层移到持久化存储中。可供多台服务器共享的存储包括关系型数据库、Memcached、Redis 和 NoSQL 数据库等。这里选用 NoSQL，因为它易于扩展。所谓 **自动伸缩（autoscaling）**，就是根据流量负载自动增加或减少 Web 服务器。把状态移出 Web 服务器后，就很容易实现 Web 层的自动伸缩。

网站发展迅速，吸引了世界各地的大批用户。要提高可用性，让不同地区的用户都能获得更好的体验，支持多个数据中心就至关重要了。

## 数据中心 {#data-centers}

[图 1-15](#fig-1-15)展示了一种双数据中心部署方案。正常运行时，系统通过 GeoDNS 将用户引向最近的数据中心，这种做法也叫按地理位置路由。美国东部（US-East）的数据中心承担 x% 的流量，美国西部（US-West）的数据中心承担其余的 (100 − x)%。GeoDNS 是一种 DNS 服务，能根据用户所在的位置把域名解析为相应的 IP 地址。

**图 1-15.** 正常运行时，用户请求按地理位置分配到美国东部和西部的两个数据中心。

![正常运行时，用户请求按地理位置分配到美国东部和西部的两个数据中心。](/design-notes/cases/ch1/fig-1-15.svg)

如果某个数据中心发生严重故障，我们就把全部流量引向运行正常的数据中心。在[图 1-16](#fig-1-16)中，数据中心 2（美国西部）已下线，100% 的流量都转到了数据中心 1（美国东部）。

**图 1-16.** 美国西部的数据中心下线后，美国东部的数据中心接管全部流量。

![美国西部的数据中心下线后，美国东部的数据中心接管全部流量。](/design-notes/cases/ch1/fig-1-16.svg)

要让多个数据中心协同工作，必须解决几个技术问题。

- **流量重定向。** 我们需要有效的工具，把流量引到正确的数据中心。GeoDNS 可以根据用户所在的位置，把流量引向最近的数据中心。
- **数据同步。** 不同地区的用户可能各自使用当地的数据库或缓存。一旦发生故障切换，请求可能被转发到一个没有相应数据的数据中心。常用的做法是在多个数据中心之间复制数据。文献 [\[11\]](#ref-11) 介绍了 Netflix 如何实现跨数据中心的异步复制。
- **测试与部署。** 使用多个数据中心时，务必在不同地点测试网站或应用。要让所有数据中心的服务保持一致，自动化部署工具至关重要 [\[11\]](#ref-11)。

要进一步扩展系统，就得把不同组件解耦，让它们能够独立扩展。许多实际运行的分布式系统都用消息队列来解决这个问题。

## 消息队列 {#message-queue}

**消息队列（message queue）** 是一种支持异步通信的组件。本章描述的队列具有持久性，在内存中缓冲消息，并负责分发异步请求。消息队列的基本架构很简单。发送消息的服务称为 *生产者（producer）* 或 *发布者（publisher）*，负责创建消息并将其发布到队列中。其他服务或服务器称为 *消费者（consumer）* 或 *订阅者（subscriber）*，它们连接队列，执行消息指定的操作。这个模型如[图 1-17](#fig-1-17)所示。

**图 1-17.** 生产者向队列发布消息，消费者订阅并消费消息。

![生产者向队列发布消息，消费者订阅并消费消息。](/design-notes/cases/ch1/fig-1-17.svg)

正是这种解耦能力，让消息队列成为构建可扩展、可靠应用的首选架构之一。即使消费者暂时无法处理消息，生产者依然可以把消息发到队列中。即使生产者暂时不可用，消费者也能继续从队列读取消息。

举个例子，你的应用允许用户裁剪、锐化或模糊照片。这些操作都需要时间。在[图 1-18](#fig-1-18)中，Web 服务器把照片处理任务发布到消息队列，负责处理照片的工作进程（worker）从队列中取出任务，异步完成各项操作。生产者和消费者可以独立扩展。队列里积压的任务多了，就增加工作进程，缩短处理时间。如果队列大部分时间都是空的，就可以减少工作进程。

**图 1-18.** Web 服务器提交照片处理任务，工作进程从队列中取出任务并异步处理。

![Web 服务器提交照片处理任务，工作进程从队列中取出任务并异步处理。](/design-notes/cases/ch1/fig-1-18.svg)

## 日志、指标与自动化 {#operations}

如果你维护的是一个只用几台服务器的小网站，记录日志、收集指标和引入自动化都是好习惯，但并非必需。如今网站已经要支撑大规模业务，在这些工具上的投入就必不可少了。

**日志。** 监控错误日志很重要，它能帮助我们发现系统中的错误和问题。你可以逐台监控服务器的错误日志，也可以用工具把日志汇总到一个集中式服务中，方便检索和查看。

**指标。** 收集不同类型的指标，有助于我们了解业务状况和系统是否健康。下面几类指标很有用。

- **主机级指标**，例如 CPU、内存、磁盘 I/O 等。
- **汇总指标**，例如整个数据库层或缓存层的性能。
- **关键业务指标**，例如日活跃用户数、留存率、收入等。

**自动化。** 系统的规模和复杂度上升后，我们需要开发或使用自动化工具来提高生产效率。持续集成（continuous integration）就是一种好做法。每次提交的代码都会经过自动验证，团队因而能尽早发现问题。此外，把构建、测试和部署等流程自动化，也能显著提高开发效率。

### 加入消息队列和各类工具 {#queue-and-tools}

[图 1-19](#fig-1-19)展示了更新后的设计。受篇幅限制，图中只画出了一个数据中心。

1. 加入消息队列后，组件之间的耦合度降低了，系统应对故障的能力也更强了。
2. 系统引入了日志、监控、指标和自动化工具。

**图 1-19.** 在一个数据中心内加入消息队列、工作进程和运维工具。

![在一个数据中心内加入消息队列、工作进程和运维工具。](/design-notes/cases/ch1/fig-1-19.svg)

数据与日俱增，数据库的负担也越来越重。是时候扩展数据层了。

## 扩展数据库 {#database-scaling}

扩展数据库大致有两种办法，纵向扩展和横向扩展。

### 纵向扩展 {#vertical-scaling}

纵向扩展（scale up）就是给现有机器增加 CPU、内存、磁盘等资源。有些数据库服务器的配置相当强大。据亚马逊关系数据库服务（RDS）介绍 [\[12\]](#ref-12)，你可以使用配备 24 TB 内存的数据库服务器。这样的服务器能存储和处理大量数据。例如，2013 年，Stack Overflow 每月的独立访客超过了 1,000 万，当时却只有一个主库 [\[13\]](#ref-13)。不过，纵向扩展有几个不容忽视的缺点。

- 你可以给数据库服务器增加 CPU、内存等资源，但硬件总有上限。用户规模足够大时，一台服务器就不够用了。
- 发生单点故障的风险更大。
- 纵向扩展的总体成本很高。性能强劲的服务器要贵得多。

> **译注**　正文提到的是 Amazon RDS，[文献 12](#ref-12) 链接到的却是 Amazon EC2 高内存实例。这里保留原文的 24 TB 示例，不能据此推断 RDS 的内存上限。

### 横向扩展 {#sharding}

本节讨论的数据库横向扩展方式是 **分片（sharding）**，即通过增加数据库服务器来扩展系统。[图 1-20](#fig-1-20)对比了纵向扩展和横向扩展。

**图 1-20.** 纵向扩展提高单台机器的配置，横向扩展增加机器的数量。

![纵向扩展提高单台机器的配置，横向扩展增加机器的数量。](/design-notes/cases/ch1/fig-1-20.svg)

通过分片，可以把一个大数据库拆成更小、更便于管理的部分，每一部分称为一个 *分片（shard）*。各分片使用相同的数据库模式（schema），但每个分片只保存分配给自己的那部分数据。

[图 1-21](#fig-1-21)给出了数据库分片的例子。系统根据用户 ID 把用户数据分配到不同的数据库服务器上。每次访问数据时，都用哈希函数找到相应的分片。在这个例子中，我们用 `user_id % 4` 作为哈希函数。余数为 0，就到分片 0 存取数据。余数为 1，就用分片 1。其他分片依此类推。

**图 1-21.** 用户 ID 除以 4 的余数决定数据落在哪个分片上。

![用户 ID 除以 4 的余数决定数据落在哪个分片上。](/design-notes/cases/ch1/fig-1-21.svg)

[图 1-22](#fig-1-22)展示了分片后各个数据库中的用户表。

**图 1-22.** 四个分片中的 Users 表结构相同，各自存放不同的用户记录。

![四个分片中的 Users 表结构相同，各自存放不同的用户记录。](/design-notes/cases/ch1/fig-1-22.svg)

实施分片策略时，最重要的是选好 **分片键（sharding key）**。分片键也叫分区键（partition key），由一列或多列组成，决定数据如何分布。在[图 1-22](#fig-1-22)中，分片键是 `user_id`。借助分片键，系统可以把查询路由到正确的数据库，从而高效地读取和修改数据。选择分片键时，最重要的标准之一就是看它能否把数据均匀地分散开来。

分片是扩展数据库的好办法，却远非万全之策。它也会让系统变得更复杂，带来新的挑战。

**重新分片（resharding）。** 有两种情况需要重新分片。第一，数据增长过快，单个分片已经装不下更多数据。第二，数据分布不均匀，某些分片比其他分片更早耗尽容量。一旦分片容量耗尽，就需要调整分片函数，并在分片之间搬迁数据。一致性哈希（consistent hashing）是解决这个问题的常用技术。

**名人问题。** 这个问题也叫热点键（hotspot key）问题。某个分片的访问量过大，可能导致服务器过载。试想，凯蒂·佩里（Katy Perry）、贾斯汀·比伯（Justin Bieber）和 Lady Gaga 的数据恰好都落在同一个分片上。在社交应用中，海量读请求会压垮这个分片。要解决这个问题，可能得给每位名人单独分配一个分片，甚至还要把每个这样的分片进一步拆分。

**连接与反规范化（denormalization）。** 数据库分片后，数据分散在多台服务器上，跨分片执行连接操作就很困难。一种常见的变通办法是对数据库做反规范化处理，让查询在一张表里就能完成。

在[图 1-23](#fig-1-23)中，我们对数据库做了分片，以应对快速增长的数据访问量。同时，把一部分不依赖关系模型的功能迁移到 NoSQL 存储，减轻数据库的负载。文献 [\[14\]](#ref-14) 介绍了许多使用 NoSQL 的场景。

**图 1-23.** 数据库通过分片分担访问压力，部分功能迁移到 NoSQL 存储。

![数据库通过分片分担访问压力，部分功能迁移到 NoSQL 存储。](/design-notes/cases/ch1/fig-1-23.svg)

## 从数百万用户到更大规模 {#millions-and-beyond}

扩展系统是一个不断迭代的过程。反复运用本章介绍的方法，我们就能走得很远。要在数百万用户的基础上继续扩展，还需要更细致的调优和新的策略。例如，你可能需要进一步优化系统，把它拆成更小、彼此解耦的服务。本章介绍的技术能为应对这些新挑战打下良好的基础。最后，我们来回顾一下，怎样把系统一步步扩展到能服务数百万用户。

- 让 Web 层保持无状态。
- 在每一层都做好冗余。
- 尽可能缓存数据。
- 支持多个数据中心。
- 把静态资源托管到 CDN 上。
- 通过分片扩展数据层。
- 将各层拆分成独立的服务。
- 监控系统，使用自动化工具。

恭喜你读到了这里！给自己一点鼓励吧。干得好！

## 参考资料 {#references}

**[1]** [Hypertext Transfer Protocol](https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol)
{#ref-1 .case-source}

**[2]** [Should you go Beyond Relational Databases?](https://blog.teamtreehouse.com/should-you-go-beyond-relational-databases)
{#ref-2 .case-source}

**[3]** [Replication](https://en.wikipedia.org/wiki/Replication_(computing))
{#ref-3 .case-source}

**[4]** [Multi-master replication](https://en.wikipedia.org/wiki/Multi-master_replication)
{#ref-4 .case-source}

**[5]** [NDB Cluster Replication: Bidirectional and Circular Replication](https://dev.mysql.com/doc/refman/8.4/en/mysql-cluster-replication-multi-source.html)
{#ref-5 .case-source}

**[6]** [Caching Strategies and How to Choose the Right One](https://codeahoy.com/2017/08/11/caching-strategies-and-how-to-choose-the-right-one/)
{#ref-6 .case-source}

**[7]** [R. Nishtala etc. al., "Scaling Memcache at Facebook," 10th USENIX Symposium on Networked Systems Design and Implementation (NSDI ’13)](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf)
{#ref-7 .case-source}

**[8]** [Single point of failure](https://en.wikipedia.org/wiki/Single_point_of_failure)
{#ref-8 .case-source}

**[9]** [Amazon CloudFront Dynamic Content Delivery](https://aws.amazon.com/cloudfront/dynamic-content/)
{#ref-9 .case-source}

**[10]** [Configure Sticky Sessions for Your Classic Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/classic/elb-sticky-sessions.html)
{#ref-10 .case-source}

**[11]** [Active-Active for Multi-Regional Resiliency](https://netflixtechblog.com/active-active-for-multi-regional-resiliency-c47719f6685b)
{#ref-11 .case-source}

**[12]** [Amazon EC2 High Memory Instances](https://aws.amazon.com/ec2/instance-types/high-memory/)
{#ref-12 .case-source}

**[13]** [What it takes to run Stack Overflow](http://nickcraver.com/blog/2013/11/22/what-it-takes-to-run-stack-overflow)
{#ref-13 .case-source}

**[14]** [What The Heck Are You Actually Using NoSQL For](http://highscalability.com/blog/2010/12/6/what-the-heck-are-you-actually-using-nosql-for.html)
{#ref-14 .case-source}

## 一、术语、人物与事件 {#review}

共 96 组词条。展开主题可以查阅术语，标有【补充】的条目解释原文没有展开的基础概念。

<details class="recall">
  <summary>请求、域名与单机部署 · 13 组</summary>
  <div><ul>
<li><strong>客户端</strong>　发起请求的程序。本章里的浏览器和移动应用都是客户端。</li>
<li><strong>Web 服务器</strong>　接收 HTTP 请求、执行相应的处理，再把页面或数据发回去的服务器。</li>
<li><strong>单机部署</strong>　把 Web 应用、数据库、缓存等都放在同一台服务器上运行。</li>
<li><strong>域名</strong>　用户访问网站时使用的名字，例如 <code>api.mysite.com</code>。</li>
<li><strong>DNS</strong>　域名系统。客户端把域名交给它查询，拿回可以连接的 IP 地址。</li>
<li><strong>IP 地址</strong>　【补充】用来在网络中寻址的地址，本章以 <code>15.125.23.214</code> 为例。</li>
<li><strong>HTTP</strong>　超文本传输协议，规定客户端和 Web 服务器怎样传递请求与响应。</li>
<li><strong>GET</strong>　【补充】HTTP 中用来获取资源的请求方法。本章的 <code>GET /users/12</code> 要取回编号为 12 的用户资料。</li>
<li><strong>API</strong>　【补充】一个程序向另一个程序开放的操作入口，调用者按约定提供参数并接收结果。</li>
<li><strong>HTML 与 JavaScript</strong>　HTML 描述网页内容，JavaScript 可以控制页面上的交互。两者都能参与客户端的呈现工作。</li>
<li><strong>Java 与 Python</strong>　本章列举的两种服务端编程语言，可以用来处理业务逻辑和数据存储。</li>
<li><strong>JSON</strong>　用对象和数组等结构表示数据的文本格式。示例把地址写成一个对象，把两个电话号码放进一个数组。</li>
<li><strong>渲染</strong>　【补充】客户端把收到的页面或数据变成用户在屏幕上看到的内容。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>数据库与读写分工 · 15 组</summary>
  <div><ul>
<li><strong>Web 层与数据层</strong>　Web 层处理用户请求，数据层负责存取数据。分开部署后可以分别增加资源。</li>
<li><strong>关系型数据库</strong>　把数据组织成表和行的数据库，本章举了 MySQL、Oracle 和 PostgreSQL 三个例子。</li>
<li><strong>RDBMS 与 SQL</strong>　RDBMS 指关系数据库管理系统。SQL 是本章用来查询关系表、连接不同表的语言。</li>
<li><strong>连接（JOIN）</strong>　把多张表里彼此相关的记录配在一起，供一次查询使用。</li>
<li><strong>NoSQL</strong>　本章对非关系型数据库的统称，列举了 CouchDB、Neo4j、Cassandra、HBase 和 Amazon DynamoDB。</li>
<li><strong>键值存储</strong>　【补充】用一个键找到对应的值，类似按编号查一条记录。</li>
<li><strong>图存储</strong>　【补充】用节点表示事物，用边表示事物之间的关系。</li>
<li><strong>列存储</strong>　【补充】按列组织数据的存储方式。本章将它列为四类非关系型存储之一。</li>
<li><strong>文档存储</strong>　【补充】把一条记录及相关字段保存在一个文档里，字段还可以嵌套。</li>
<li><strong>序列化与反序列化</strong>　把程序里的数据转成适合传递或保存的形式，再把它还原。文中举了 JSON、XML 和 YAML 等格式。</li>
<li><strong>主库与从库</strong>　主库接收数据变更，从库复制这些变更。在本章的正常读写路径中，读请求由从库分担。</li>
<li><strong>数据库复制</strong>　把数据从一个数据库传给其他数据库，让多个地方保存同一份数据的副本。</li>
<li><strong>读写分离</strong>　把查询和修改送往不同的数据库节点，让多个从库并行处理查询。</li>
<li><strong>主库提升</strong>　原主库下线后，从现有从库里选出一个接替主库的职责。</li>
<li><strong>多主复制与环形复制</strong>　【补充】前者允许多个主节点接收写入，后者把复制路径连成环。原文只提到两种配置更复杂。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>扩展、路由与可用性 · 11 组</summary>
  <div><ul>
<li><strong>纵向扩展（scale up）</strong>　提高同一台机器的配置，例如增加处理器、内存或磁盘资源。</li>
<li><strong>横向扩展（scale out）</strong>　增加机器的数量，让多台机器一起分担工作。</li>
<li><strong>CPU、RAM 与磁盘</strong>　【补充】CPU 执行计算，RAM 暂存运行中的数据，磁盘保存需要长期保留的内容。</li>
<li><strong>服务器池</strong>　一组可供负载均衡器分发请求的服务器，成员可以增加或减少。</li>
<li><strong>负载均衡器</strong>　用户先连接它，再由它把请求分给池内的服务器。</li>
<li><strong>公网 IP 与私有 IP</strong>　图中客户端通过公网 IP 访问负载均衡器，负载均衡器通过私有 IP 将请求转发给后端服务器。</li>
<li><strong>负载上限</strong>　服务器能承受的工作量有边界，超过边界时请求可能变慢或连接失败。</li>
<li><strong>冗余</strong>　为同一项工作预留额外机器或数据副本，让某个部件故障后仍有替代选择。</li>
<li><strong>故障切换（failover）</strong>　某台机器或某个数据中心发生故障时，把工作交给可用的替代者。</li>
<li><strong>单点故障（SPOF）</strong>　某一处发生故障就足以让整个系统停止工作。只有一台服务器时，它就可能成为这样的点。</li>
<li><strong>可靠性与可用性</strong>　本章用灾后仍有数据副本说明可靠性，用某个数据库下线后网站仍能服务说明可用性。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>缓存与内容分发 · 21 组</summary>
  <div><ul>
<li><strong>缓存</strong>　把常用数据或代价较高的计算结果暂存起来，后续请求可以直接使用。</li>
<li><strong>缓存命中与未命中</strong>　需要的结果已经在缓存中就叫命中。找不到时，示例里的 Web 服务器要再查询数据库。</li>
<li><strong>读穿式缓存（read-through cache）</strong>　本章用这个名称描述先查缓存、未命中时再查库的流程。按<a href="/design-notes/cases/ch1/#ref-6">文献 6</a> 的区分，读穿式缓存由缓存组件负责查库和回填，旁路缓存（Cache-Aside）由应用负责。</li>
<li><strong>Memcached 与 Redis</strong>　本章把它们列为多台 Web 服务器可以共用的存储。能被多台机器访问和能在重启后保留数据，是两个独立的问题。</li>
<li><strong>易失性内存</strong>　只放在这类内存里的内容，可能在服务器重启后全部消失。</li>
<li><strong>持久化存储</strong>　用于保留重要数据，使它们在进程退出或机器重启后仍然可以找回。</li>
<li><strong>缓存一致性</strong>　数据修改后，缓存里提供的内容能否与数据存储中的内容保持一致。</li>
<li><strong>事务</strong>　【补充】把若干操作组织为一个整体来执行。文中指出数据库和缓存的更新没有包含在同一个事务里。</li>
<li><strong>过期与淘汰</strong>　过期是因为规定的有效期已到。淘汰则是在空间不足时选出要移除的条目。</li>
<li><strong>LRU</strong>　优先移除最久没被访问的条目，看的是上一次使用的时间。</li>
<li><strong>LFU</strong>　优先移除使用频率最低的条目，看的是访问频率。</li>
<li><strong>FIFO</strong>　先进先出，最早进入缓存的条目先被移除。</li>
<li><strong>CDN</strong>　内容分发网络，把静态资源缓存在不同地区的服务器上，方便用户就近获取。</li>
<li><strong>静态资源</strong>　本章包括图片、视频、JavaScript 文件和控制页面样式的 CSS 文件。</li>
<li><strong>动态内容缓存</strong>　根据请求路径、查询字符串、Cookie 和请求头等条件缓存 HTML 页面。</li>
<li><strong>源站与回源</strong>　源站保存资源的原始内容。CDN 没有可用副本时，就向源站取回资源，这一步叫回源。</li>
<li><strong>Amazon S3</strong>　本章用来举例的在线存储服务，可以充当 CDN 的源站。</li>
<li><strong>CloudFront 与 Akamai</strong>　原文用这两种 CDN 的图片地址说明，用户请求的 URL 可以使用 CDN 服务商提供的域名。</li>
<li><strong>TTL</strong>　生存时间，表示缓存条目的有效时长。【补充】在 <a href="https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html">CloudFront 的示例</a>中，源站用 <code>Cache-Control: max-age=3600</code> 指明有效期，实际缓存时间还受 CDN 策略约束。</li>
<li><strong>URL 与查询字符串</strong>　URL 指明要访问的资源。示例 <code>image.png?v=2</code> 中，问号后面的 <code>v=2</code> 是用来区分版本的查询参数。</li>
<li><strong>主动失效与版本化</strong>　前者调用服务商的接口让旧对象失效，后者让客户端改用带新版本的地址。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>会话与多数据中心 · 11 组</summary>
  <div><ul>
<li><strong>状态</strong>　一次请求结束后，后续请求还会用到的信息，例如用户的会话数据。</li>
<li><strong>会话（session）</strong>　【补充】一组连续交互所需的信息。例子中，服务器需要它来确认来访用户的身份。</li>
<li><strong>有状态服务器</strong>　两次请求之间仍把客户端状态保留在自己这里的服务器。</li>
<li><strong>粘性会话（sticky session）</strong>　负载均衡器把同一客户端的请求持续发往同一台后端服务器。</li>
<li><strong>无状态 Web 层</strong>　请求所需的状态放在共享存储中，池内任意一台 Web 服务器都能取到。</li>
<li><strong>共享存储</strong>　多台服务器都能访问的数据存储。它让新接到请求的机器也能找到用户的会话。</li>
<li><strong>自动伸缩</strong>　根据流量变化自动增加或减少 Web 服务器。</li>
<li><strong>数据中心</strong>　【补充】集中部署计算、存储和网络设备的设施。原文用美国东部和美国西部两个站点举例。</li>
<li><strong>GeoDNS</strong>　根据用户所在位置给同一个域名返回合适的 IP 地址，用来引导用户就近访问。</li>
<li><strong>跨数据中心复制</strong>　让多个站点都保有数据副本，减少请求切换到其他站点后找不到数据的风险。</li>
<li><strong>Netflix</strong>　本章引用其跨区域实践，说明多个数据中心之间可以采用异步复制。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>消息、监控与自动化 · 13 组</summary>
  <div><ul>
<li><strong>解耦</strong>　让组件可以分别运行、扩展或处理故障。照片处理服务就可以独立于 Web 层增加机器。</li>
<li><strong>消息队列</strong>　在发送任务与处理任务之间暂存并分发消息的组件。【补充】消息能否在重启后恢复取决于具体实现和配置，例如 <a href="https://www.rabbitmq.com/docs/queues#durability">RabbitMQ</a> 区分队列持久性和消息持久性。</li>
<li><strong>异步处理</strong>　任务交给队列后，接收方可以稍后再执行。照片裁剪、锐化和模糊处理都是本章的例子。</li>
<li><strong>生产者与发布者</strong>　往队列里提交消息的一方，照片处理例子中由 Web 服务器承担。</li>
<li><strong>消费者与订阅者</strong>　从队列接收消息并执行相应操作的一方。</li>
<li><strong>工作进程（worker）</strong>　实际执行任务的程序，原文用它处理用户提交的照片。</li>
<li><strong>任务积压</strong>　任务进入队列的速度持续高于处理速度时，等待执行的任务会越来越多。</li>
<li><strong>日志</strong>　记录系统运行中出现的事件。集中保存错误日志可以减少逐台查找的工作。</li>
<li><strong>指标</strong>　用数字描述系统或业务的状态，可以按单机、整个服务层和业务三个角度观察。</li>
<li><strong>磁盘 I/O</strong>　【补充】磁盘上发生的数据读取和写入，是主机层面可以观察的一类活动。</li>
<li><strong>日活跃用户与留存率</strong>　【补充】一个看当天有多少人使用产品，另一个看先前的用户有多大比例还会回来。</li>
<li><strong>持续集成（CI）</strong>　每次代码提交后自动执行验证，让团队尽早发现问题。</li>
<li><strong>自动化部署</strong>　用工具执行部署，减少多个数据中心同时更新服务时出现差异的机会。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>数据库分片与章中案例 · 12 组</summary>
  <div><ul>
<li><strong>Amazon RDS</strong>　亚马逊的关系数据库服务。原文引用的高内存实例资料介绍的是 EC2，阅读时要注意区分这两项服务。</li>
<li><strong>Stack Overflow</strong>　本章以它在 2013 年的访问量和主库数量为例，说明单机能力还要结合实际负载判断。</li>
<li><strong>分片（sharding）</strong>　按规则把一个大数据库的数据拆到多个更小的部分，每个部分称为一个分片。</li>
<li><strong>数据库模式（schema）</strong>　【补充】描述数据库里有哪些表、各表有哪些字段以及表之间有什么关系。示例中的四个分片都有一张结构相同的用户表。</li>
<li><strong>分片键与分区键</strong>　本章用这两个名字指决定数据去向的一列或多列，例如 <code>user_id</code>。</li>
<li><strong>哈希函数与取模</strong>　本章用一个计算规则找到目标分片。<code>user_id % 4</code> 取用户编号除以 4 的余数。</li>
<li><strong>重新分片</strong>　原来的分配方式容不下新增数据时，调整分布规则并迁移一部分记录。</li>
<li><strong>一致性哈希</strong>　【补充】一种在节点增减时尽量减少数据迁移的分配方法。本章提到了它，没有展开算法。</li>
<li><strong>热点键与名人问题</strong>　大量请求集中访问少数键，承载这些数据的服务器就可能过载。</li>
<li><strong>凯蒂·佩里、贾斯汀·比伯与 Lady Gaga</strong>　作者假设三位名人的数据落在同一分片上，用这个例子解释读请求为何会集中。</li>
<li><strong>跨分片连接</strong>　一次查询需要把分散在不同分片上的关联记录组合起来。</li>
<li><strong>反规范化</strong>　为了让查询在一张表内完成，调整原来的数据组织方式，减少临时连接多张表的需要。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

一个网站从一位用户增长到数百万用户，每次扩展前都要弄清楚，当前限制来自哪里。单台机器忙不过来，就拆开 Web 层和数据层，分别引入负载均衡与数据库复制。相同的数据一再被读取，就用缓存复用结果，用 CDN 把静态文件放到离用户更近的地方。当系统需要跨机器、跨地区协作时，共享会话、跨站点复制和消息队列分别解决请求接手、数据可用与任务积压的问题。等到数据库本身成为瓶颈，再根据容量和访问分布选择升级机器、分片或拆分服务。

**算一遍用户数据落在哪台机器上**

沿用[原文的用户表](#fig-1-22)，把用户编号除以 4，共有四种余数。

| 用户编号 | 计算 | 存取位置 |
|---|---|---|
| 12 | `12 % 4 = 0` | 分片 0 |
| 13 | `13 % 4 = 1` | 分片 1 |
| 14 | `14 % 4 = 2` | 分片 2 |
| 15 | `15 % 4 = 3` | 分片 3 |

这四条记录分得很均匀。假如编号 12 的用户是一位名人，绝大多数人都来读他的资料，哪个分片会最忙？**分片 0。** 取模决定记录放在哪里，用户的行为决定哪台机器收到最多请求。

## 三、按原文顺序梳理的 140 个知识点 {#study-points}

「核心」标出设计决策，「支撑」解释条件与做法，「背景」保留案例和数据。点击每组的「回看译文」可直接跳到对应小节。

### 从输入域名到拿到用户资料 {#study-single-server}

[回看译文 · 单台服务器](#single-server)
{.study-source}

1. *核心* **单机起步**　系统只服务一位用户时，Web 应用、数据库和缓存可以共用一台机器。
2. *支撑* **两类入口**　浏览器和移动应用都能发起访问，图中分别给出了网站和 API 的域名。
3. *支撑* **域名服务的归属**　示例把 DNS 交给第三方提供，所以单机部署仍会用到外部服务。
4. *核心* **域名解析**　用户输入的是域名，客户端通过 DNS 查询得到服务器的 IP 地址。
5. *支撑* **地址的使用者**　拿到 IP 地址的是浏览器或移动应用，随后由它发起 HTTP 请求。
6. *核心* **请求与响应**　服务器接到请求，返回 HTML 页面或 JSON 数据，客户端据此呈现内容。
7. *支撑* **Web 应用的分工**　Java、Python 等处理业务逻辑与存储，HTML、JavaScript 等负责客户端呈现。
8. *支撑* **移动应用的通信**　手机上的应用通过 HTTP 与服务器通信，常用 JSON 作为 API 的响应格式。
9. *背景* **读懂示例请求**　`GET /users/12` 要获取用户编号为 12 的对象，响应中的 `id` 对应该编号。
10. *支撑* **读懂嵌套数据**　同一份响应可以用一个对象存储地址，用一个数组存储多个电话号码。

### 为什么把数据库单独部署 {#study-database}

[回看译文 · 数据库](#database)
{.study-source}

11. *核心* **拆开两种工作**　用户增多后，可以让一台机器处理 Web 和移动端请求，另一台运行数据库。
12. *核心* **独立扩展**　拆开两层后，哪一层的资源先不够，就可以先扩展哪一层。
13. *支撑* **关系型数据的组织**　关系数据库用表和行表示数据，可以借助 SQL 连接多张表。
14. *支撑* **关系型产品**　MySQL、Oracle 和 PostgreSQL 都属于本章给出的关系数据库选项。
15. *背景* **非关系型产品**　CouchDB、Neo4j、Cassandra、HBase 和 DynamoDB 展示了 NoSQL 这一大类中的多种选择。
16. *核心* **数据模型的差异**　本章把非关系型存储分为键值、图、列和文档四类，并指出非关系型数据库通常不支持连接操作。
17. *核心* **选择的起点**　作者把长期实践验证过的关系型数据库作为多数开发者的优先选择，再结合具体需求判断。
18. *支撑* **延迟要求**　应用对延迟极其敏感时，作者建议把非关系型数据库纳入候选。
19. *支撑* **数据形态**　数据结构不固定或缺少关系型数据时，可以考虑其他存储模型。
20. *支撑* **访问方式**　如果只需要对数据进行序列化与反序列化，使用 JSON、XML、YAML 等格式，可以考虑非关系型存储。
21. *支撑* **存储规模**　需要保存海量数据也是原文列出的一个选型条件。

### 一台机器到了上限怎么办 {#study-scaling}

[回看译文 · 纵向扩展与横向扩展](#scaling)
{.study-source}

22. *核心* **纵向扩展**　给同一台服务器增加 CPU 或内存，能提高单机处理能力。
23. *支撑* **低流量下的优势**　流量较小时，升级机器的吸引力在于操作简单。
24. *核心* **硬件上限**　一台机器可增加的处理器和内存都有物理上限。
25. *核心* **故障边界**　即使单机性能很强，只靠这一台机器也没有可接管故障的备用节点。
26. *核心* **横向扩展**　向资源池中增加服务器，让多台机器共同应付更大规模的请求。
27. *支撑* **两类用户体验**　直连的服务器下线会导致无法访问，服务器过载也可能造成响应缓慢或连接失败。

### 谁来分配请求 {#study-load-balancer}

[回看译文 · 负载均衡器](#load-balancer)
{.study-source}

28. *核心* **入口变化**　引入负载均衡器后，用户连接它的公网地址，请求再被分配到后端服务器。
29. *支撑* **内网通信**　示例中的负载均衡器通过私有地址访问 Web 服务器，公网客户端无法直接访问这些地址。
30. *背景* **地址示例**　图中入口是 `88.88.88.1`，两台后端使用 `10.0.0.1` 和 `10.0.0.2`。
31. *核心* **故障时转移流量**　服务器 1 下线后，负载均衡器先把流量转给服务器 2，网站因而能继续运行。
32. *支撑* **恢复冗余**　再补进一台健康服务器，可以恢复两台机器分担流量的状态。
33. *核心* **高峰时扩容**　两台后端都忙不过来时，新增机器加入服务器池后也能分担请求。
34. *核心* **下一处单点**　Web 层有了接替者，数据层仍只有一个数据库，故障切换问题还要在数据层解决。

### 数据库如何分担读写与接管故障 {#study-replication}

[回看译文 · 数据库复制](#replication)
{.study-source}

35. *核心* **正常写入路径**　本章把插入、更新、删除等修改数据的操作都交给主库。
36. *核心* **正常读取路径**　从库复制主库的数据，Web 服务器把查询发往从库。
37. *支撑* **数量取决于读写比例**　许多应用的读取次数远多于写入次数，因此常部署多个从库来分担查询。
38. *核心* **提高并行度**　多个从节点可以同时处理不同查询，提高系统的读处理能力。
39. *支撑* **保护数据**　副本分布在多个地点时，单处自然灾害损坏服务器后仍有机会找回数据。
40. *支撑* **继续服务**　某个数据库下线时，仍能从其他正常的数据库读取数据，有利于维持网站运行。
41. *核心* **唯一的从库下线**　先由主库临时处理读取，再用新从库替换故障节点。
42. *核心* **多个从库中有一个下线**　先将读取转移到其他健康从库，再补上新的从库。
43. *核心* **主库下线**　提升一个从库接管主库工作，暂时在新主库执行全部操作，并补建从库。
44. *核心* **复制进度**　从库可能落后于原主库，故障切换时要考虑如何补齐缺失的数据。
45. *支撑* **恢复手段**　原文提到用数据恢复脚本补齐差异，并指出多主复制、环形复制的配置更复杂。
46. *支撑* **串起整条路径**　用户向 DNS 查询负载均衡器地址，负载均衡器选择 Web 服务器，Web 服务器再按读写类型选择数据库。

### 怎么减少反复访问数据库 {#study-cache}

[回看译文 · 缓存](#cache)
{.study-source}

47. *核心* **重复工作的代价**　每次页面加载都要向数据库取一次或多次数据，反复执行这些查询会拖慢响应。
48. *核心* **缓存的对象**　生成开销大的响应和频繁读取的数据，适合暂存在内存中供后续请求复用。
49. *支撑* **独立缓存层**　单独部署缓存既能减少数据库工作量，也让缓存资源可以单独扩展。
50. *核心* **缓存命中**　Web 服务器先查缓存，已有所需结果时直接把数据返回客户端。
51. *核心* **缓存未命中**　Web 服务器到数据库取回数据，把响应写进缓存，再返回给客户端。
52. *支撑* **策略选择**　数据类型、数据大小和访问模式都会影响缓存策略的选择。
53. *背景* **接口示例**　示例中 `set` 负责写入，`get` 按键读取，设置的有效期为 3,600 秒。
54. *核心* **读写频率**　频繁读取、很少修改的数据更容易在两次更新之间被多次复用。
55. *核心* **持久化边界**　只放在易失性内存里的内容可能在重启后消失，重要数据需要另外持久保存。
56. *核心* **过期时间太短**　数据频繁失效，应用就得反复从数据库加载相同内容。
57. *核心* **过期时间太长**　即使数据库已经更新，缓存也可能继续向用户提供旧值。
58. *核心* **更新的一致性**　修改数据库和更新缓存分属不同操作时，两边可能出现不同版本的数据。
59. *支撑* **跨区域一致性**　系统跨越多个地区后，让各处缓存和数据存储保持同步更困难。
60. *支撑* **避免缓存单点**　原文建议在不同数据中心部署多台缓存服务器，降低单台缓存故障的影响。
61. *支撑* **内存余量**　在预计用量之外预留一部分容量，可以给用量增长留出缓冲。
62. *核心* **空间耗尽**　缓存放不下新条目时，需要根据淘汰策略选择移除哪些已有条目。
63. *支撑* **淘汰的三个依据**　LRU 看最近一次访问的时间，LFU 看使用频率，FIFO 看进入缓存的先后。

### 静态资源如何就近送达 {#study-cdn}

[回看译文 · 内容分发网络](#cdn)
{.study-source}

64. *核心* **CDN 的位置**　不同地域的服务器缓存同一批静态资源，用户可以从附近的节点获取它们。
65. *支撑* **可分发的内容**　本章重点讨论图片、视频、CSS 和 JavaScript 文件。
66. *背景* **动态缓存的范围**　动态页面还可以按请求路径、查询字符串、Cookie 和请求头等条件进行缓存。
67. *支撑* **距离与耗时**　原文用旧金山、洛杉矶和欧洲的相对位置说明距离可能影响资源加载时间。
68. *支撑* **图中延迟**　示例中访问源站需 120 毫秒，访问 CDN 需 30 毫秒，这两个值来自该图的假设。
69. *支撑* **请求的入口**　用户 A 访问 CDN 服务商提供的图片地址，先把请求送到 CDN。
70. *核心* **首次回源**　节点找不到图片时，就向 Web 服务器或 Amazon S3 等源站请求文件。
71. *支撑* **指定缓存期限**　源站返回图片时可以通过 HTTP 响应头告知 CDN 允许缓存多久。
72. *核心* **回填与返回**　CDN 保存取回的图片，并把图片交给第一位用户。
73. *核心* **后续访问**　用户 B 请求同一张图片时，只要缓存仍然有效，CDN 就能从本地副本返回。
74. *支撑* **成本判断**　传入和传出 CDN 的数据都可能产生费用，低频资源带来的收益可能有限。
75. *核心* **时效性**　有效期太长可能看到旧内容，太短又会导致重复回源。
76. *核心* **故障后备**　CDN 暂时不可用时，客户端需要能发现问题并向源站请求资源。
77. *支撑* **主动失效**　服务商提供的 API 可以在原定有效期结束之前让对象失效。
78. *支撑* **对象版本**　让客户端访问 `image.png?v=2` 这样的新地址，可以切换到另一个版本。
79. *核心* **两种减负路径**　CDN 分担 Web 服务器的静态资源请求，数据缓存分担数据库的重复读取。

### 怎样让任意一台机器都能接手请求 {#study-stateless-web-tier}

[回看译文 · 无状态的 Web 层](#stateless-web-tier)
{.study-source}

80. *核心* **状态的归属**　有状态服务器在两次请求之间保留用户资料或会话数据，后续请求因而依赖那台机器。
81. *支撑* **身份验证失败的原因**　用户 A 的会话只保存在服务器 1 上，服务器 2 没有相应信息就无法按示例完成验证。
82. *核心* **路由约束**　每位用户的请求都必须回到保存自己会话的机器，负载均衡器的选择受到限制。
83. *支撑* **粘性会话**　负载均衡器可以维持客户端与特定后端之间的对应关系，但需要承担额外开销。
84. *核心* **运维代价**　移除或增加机器时要顾及已有的会话绑定，处理故障也更困难。
85. *核心* **状态外置**　把会话数据放到所有节点都能访问的存储中，后端便能从共享位置取回所需信息。
86. *支撑* **存储选择**　原文列出关系型数据库、Memcached、Redis 和 NoSQL 等选项，示例出于扩展便利选择了 NoSQL。
87. *核心* **自动伸缩的条件**　请求不再依赖指定服务器后，Web 层更容易根据流量自动增减机器。

### 跨地区部署需要解决什么问题 {#study-data-centers}

[回看译文 · 数据中心](#data-centers)
{.study-source}

88. *核心* **部署动机**　网站吸引了许多海外用户后，要同时考虑跨地区的访问体验与服务可用性。
89. *核心* **就近解析**　GeoDNS 根据用户所在位置返回对应的 IP 地址，帮助用户连接较近的数据中心。
90. *支撑* **正常流量分配**　美国东部承担 x% 的流量，西部承担其余的 (100 − x)%，两个站点共同服务。
91. *核心* **站点故障**　美国西部数据中心下线后，示例把全部流量切往美国东部。
92. *核心* **请求到达后的问题**　不同地区可能各用各的数据库和缓存，接管请求的站点未必拥有对应数据。
93. *核心* **跨站点数据复制**　预先在数据中心之间复制数据，可以减少切换后数据不可用的风险。
94. *背景* **Netflix 的实践**　原文引用了 Netflix 在多个数据中心之间异步复制数据的案例。
95. *支撑* **多地测试**　从不同地点测试应用，检查各个地区实际提供的服务。
96. *支撑* **自动化部署**　用统一的部署工具把变更送到各站点，有助于保持服务一致。

### 耗时任务怎样独立扩展 {#study-message-queue}

[回看译文 · 消息队列](#message-queue)
{.study-source}

97. *核心* **解耦的目的**　把任务的提交和执行分开，让两端可以按各自的工作量扩展。
98. *支撑* **队列的角色**　消息队列缓冲并分发异步请求，让两端无须在同一时刻完成工作。
99. *核心* **生产者的职责**　生产者把待执行的工作描述成消息，发布到队列中。
100. *核心* **消费者的职责**　消费者连接队列，取出消息，执行其中指定的操作。
101. *支撑* **消费者暂时不可用**　在队列可接收消息的前提下，生产者仍可继续提交任务。
102. *支撑* **生产者暂时不可用**　只要队列里还有已提交的任务，消费者仍可继续处理它们。
103. *支撑* **照片处理案例**　Web 服务器提交任务，工作进程负责执行裁剪、锐化或模糊等耗时操作。
104. *核心* **队列持续增长**　增加工作进程可以提高任务处理能力，缩短积压任务的等待时间。
105. *支撑* **队列长期为空**　大部分时间都没有任务等待时，可以考虑减少工作进程。

### 怎么知道系统运行得好不好 {#study-operations}

[回看译文 · 日志、指标与自动化](#operations)
{.study-source}

106. *支撑* **投入时机**　小网站可以从简单工具起步，业务做大后就要系统地投入日志、指标和自动化建设。
107. *核心* **错误日志**　用错误记录追查故障，多台机器的日志汇总后更容易搜索与查看。
108. *支撑* **主机级指标**　CPU、内存和磁盘 I/O 可以帮助判断单台机器的资源状况。
109. *支撑* **汇总指标**　观察整个数据库层或缓存层的性能，有助于评估一组机器共同承担的工作。
110. *支撑* **业务指标**　日活跃用户数、留存率和收入描述产品与业务的变化。
111. *核心* **持续集成**　每次代码提交都触发自动验证，让开发团队更早发现问题。
112. *支撑* **自动化流程**　构建、测试与部署中的重复步骤都可以用工具来完成。
113. *背景* **如何读整合图**　整合消息队列和运维工具后，作者为节省篇幅只画出一个数据中心，先前的多站点设计依然适用。

### 单个数据库还能撑多久 {#study-vertical-scaling}

[回看译文 · 数据库的纵向扩展](#vertical-scaling)
{.study-source}

114. *核心* **数据层的压力**　数据继续增长，数据库的负担可能达到需要单独扩展的程度。
115. *支撑* **增强单机**　数据库服务器可以通过增加 CPU、内存和磁盘资源来提升处理或存储能力。
116. *背景* **高内存实例**　原文以 24 TB 内存的服务器说明单机也能处理大量数据，所引资料对应 EC2 高内存实例。
117. *背景* **Stack Overflow 案例**　原文记载，2013 年该站每月独立访客超过 1,000 万，当时只用一个主库。
118. *核心* **纵向扩展的局限**　硬件有上限，高配置机器成本较高，过度依赖单台服务器还会增加单点故障风险。

### 同一张用户表怎样拆到多台机器 {#study-sharding}

[回看译文 · 分片与热点](#sharding)
{.study-source}

119. *核心* **横向拆分**　把大数据库拆成多个较小的分片，分散到更多服务器上管理。
120. *核心* **结构与内容**　示例中的每个分片都有相同结构的用户表，各自保存其中一部分用户记录。
121. *核心* **查找目标分片**　读写数据前，先用相同的规则计算这条记录应该位于哪个分片。
122. *支撑* **取模规则**　`user_id % 4` 的结果只能是 0、1、2 或 3，恰好对应四个分片。
123. *支撑* **读懂分片表**　编号 0、4、8、12 的用户都在分片 0，编号 1、5、9、13 的用户都在分片 1。
124. *核心* **分片键**　决定记录去向的键可以由一列或多列组成，示例选用 `user_id`。
125. *核心* **查询路由**　查询带有所需的分片键信息时，系统就可以直接找到保存目标记录的数据库。
126. *核心* **分布均衡**　选键时要检查记录能否均匀分散，尽量避免少数分片先耗尽空间。
127. *支撑* **总量增长**　即使最初分得很均匀，数据快速增长也可能超过原先各分片的容量。
128. *支撑* **分布倾斜**　数据集中到少数分片时，整个集群还有空余空间，个别分片却可能已经装满。
129. *核心* **重新分片**　容量不足时需要更新分配规则，并把受影响的数据移动到新的位置。
130. *支撑* **一致性哈希**　原文把一致性哈希列为应对重新分片的一种常用技术。
131. *核心* **热点键**　少数名人的数据即使只占很小的存储空间，也可能因访问量过大压垮所在服务器。
132. *支撑* **热点处理**　可以给每位名人分配独立分片，必要时继续拆分该分片。
133. *核心* **跨分片连接**　相关记录分散在不同机器上之后，连接这些数据会更困难。
134. *支撑* **反规范化**　为常用查询重新组织数据，让一次查询在单表中就能取齐所需内容。
135. *核心* **最终架构**　分片承担持续增长的数据访问量，部分不依赖关系模型的功能移到 NoSQL 存储。

### 规模继续增长时如何迭代 {#study-millions-and-beyond}

[回看译文 · 从数百万用户到更大规模](#millions-and-beyond)
{.study-source}

136. *核心* **按瓶颈迭代**　用户规模继续扩大时，需要结合新的压力来源重新调优系统，必要时把服务拆得更细。
137. *支撑* **Web 层与冗余**　移出会话状态能方便 Web 层扩展，各层保有冗余能在局部故障时提供接替者。
138. *支撑* **数据与内容**　用缓存复用查询结果，用 CDN 分发静态内容，再用分片扩展数据层。
139. *支撑* **地域与服务边界**　多数据中心服务不同地区，解耦后的组件则能分别扩展。
140. *核心* **运行保障**　让监控揭示系统状况，用自动化工具支撑持续变更。

## 四、逻辑关系 {#relations}

### 请求从哪里来，压力落到哪里

- 用户输入域名 `--递进-->` DNS 返回 IP 地址 `--递进-->` 客户端发起 HTTP 请求
- Web 请求和数据读写各自增长 `--因果-->` 分层部署，分别扩展
- 增强单机配置 `--对比-->` 增加服务器数量
- 多台 Web 服务器共同接收请求 `--递进-->` 负载均衡器选择后端
- 唯一的 Web 服务器下线 `--因果-->` 所有直接依赖它的请求都失去处理者
- 读取远多于写入 `--因果-->` 让多个从库分担查询
- 从库可能还没收到最新变更 `--因果-->` 提升新主库时可能要补齐数据

### 怎样缩短用户等待时间

- 同样的查询反复执行 `--因果-->` 把可复用的结果存入缓存
- 缓存命中后直接返回 `--对比-->` 未命中时访问数据库并回填
- 有效期太短导致反复加载 `--对比-->` 有效期太长导致旧数据停留更久
- 缓存复用数据查询结果 `--并列-->` CDN 就近提供静态资源
- 第一位用户触发回源 `--递进-->` CDN 保存图片 `--递进-->` 下一位用户在有效期内命中缓存
- Web 服务器接收照片处理请求 `--递进-->` 队列暂存任务 `--递进-->` 工作进程异步完成处理

### 怎么让机器和站点彼此接手

- 会话只存放在本机 `--因果-->` 同一用户的请求要持续发到这台机器
- 会话移入共享存储 `--递进-->` 任意 Web 服务器都能读取状态 `--递进-->` 更容易按流量增减机器
- GeoDNS 决定请求去哪里 `--并列-->` 跨站点复制让接管方拥有所需数据
- 正常时两个站点分流 `--对比-->` 故障时健康站点接管全部流量
- 多个站点都要运行相同服务 `--因果-->` 在多地测试并自动化部署

### 数据量和访问量怎样分别影响分片

- 选定分片键 `--递进-->` 计算键的余数 `--递进-->` 把读写请求送到相应数据库
- 个别分片先耗尽容量 `--因果-->` 调整分片规则并迁移数据
- 记录均匀分布 `--对比-->` 少数热门记录集中承受大量读取
- 多位名人的数据集中在一个分片 `--因果-->` 将热点用户分开存放，必要时继续拆分
- 关联记录分散到多台服务器 `--因果-->` 跨分片连接变难 `--递进-->` 考虑反规范化

## 五、易混淆点 {#mixups}

### 谁在做决定

1. **DNS 和负载均衡器都能分流，分别管哪一步？** DNS 在客户端建立连接前返回地址。请求到达负载均衡器后，它再选择具体的 Web 服务器。
2. **单台服务器为什么还有外部服务？** “单台”描述的是应用、数据库和缓存的部署。示例中的域名解析仍由第三方提供。
3. **HTTP 和 JSON 是同一层面的东西吗？** HTTP 约定请求和响应怎样传递。JSON 描述响应中的数据怎样组织，HTTP 同样可以传回 HTML。
4. **扩容和故障切换都要增加机器吗？** 扩容是为了多承担工作。故障切换可以先把流量交给现有健康节点，之后再补充机器。
5. **加了负载均衡器，数据库也有备用节点了吗？** 负载均衡器给 Web 请求选择后端，数据层的副本与故障切换需要另外安排。
6. **主库只能写、从库只能读吗？** 本章先讲正常分工，随后给出例外。唯一的从库下线时，主库会暂时承担读取。

### 数据存在哪里，多久可以复用

7. **有从库就能立刻接管所有写入吗？** 如果副本还没追上主库，就得先评估缺失的数据和恢复办法。
8. **缓存命中就说明数据是最新的吗？** 命中只说明找到了缓存条目。数据库更新后，旧条目仍可能暂时存在。
9. **过期与淘汰分别在什么时候发生？** 到了有效期，条目会过期。缓存空间不足时，即便条目仍在有效期内，也可能被提前淘汰。
10. **LRU 和 LFU 分别按什么顺序淘汰？** LRU 关心上一次使用离现在有多久，LFU 关心使用频率有多低。
11. **示例中的 120 毫秒和 30 毫秒能用来承诺网站整体加速四倍吗？** 图里比较的是访问源站和 CDN 的耗时，整页还可能包含 API 请求与数据库查询。
12. **换图片版本就会删掉旧文件吗？** 加版本参数让客户端请求另一个地址。要使旧对象提前失效，原文还给出了调用 CDN 接口的方式。
13. **Web 层无状态，用户是否每次都要重新登录？** 会话仍可保存在共享存储里，接手请求的服务器可以从那里取得用户状态。
14. **粘性会话和共享会话解决问题的方式有什么不同？** 前者保证请求回到原机器，后者让不同机器都能拿到同一份会话数据。

### 吞吐、可用性与数据分布

15. **流量已经切到另一个机房，用户就能读到数据吗？** 路由切换只决定请求的目的地，目标站点上还要有对应数据。
16. **照片任务已入队，照片是否已经处理完？** 入队说明任务已经交给队列，真正的图片处理由工作进程随后执行。
17. **队列越积越长，该加 Web 服务器还是工作进程？** 在原文的例子里，等着处理照片的任务持续积压，作者增加的是消费任务的工作进程。
18. **错误日志和监控指标分别能回答什么？** 指标帮助判断哪些资源或业务表现出现异常，错误日志提供具体事件供进一步追查。
19. **每月一千多万独立访客等于一千多万并发请求吗？** 前者统计整个月来访的人，无法直接推出同一时刻有多少请求。
20. **数据库复制和数据库分片都用了多台机器，数据怎样分布？** 复制让多个节点持有相同数据的副本，分片让不同节点各自负责一部分记录。
21. **分片键和分片函数是同一个东西吗？** 例子里 `user_id` 是参与计算的键，`user_id % 4` 是决定去向的计算规则。
22. **分片装满与热点过载有什么区别？** 前者是剩余空间不足，后者是请求过于集中。一个还剩很多空间的分片也可能被频繁读取压垮。
23. **把数据库分片后，为什么还要考虑反规范化？** 分片能分散数据，却可能把一次查询所需的记录分到不同机器，调整表的组织方式可以减少跨机器连接。

## 六、一句话总结 {#takeaway}

找出最先吃紧的环节，再用分层、缓存、复制和分片逐步扩展。

[返回译文开头](#single-server)　·　[回到术语速查](#review)
