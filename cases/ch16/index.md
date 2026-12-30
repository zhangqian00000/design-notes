# 第 16 章 · 设计附近地点搜索服务
[ByteByteGo · Proximity Service](https://bytebytego.com/courses/system-design-interview/proximity-service)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Proximity Service  接近服务</p>
<p data-word-paragraph="2">In this chapter, we design a proximity service. A proximity service is used to discover nearby places such as restaurants, hotels, theaters, museums, etc., and is a core component that powers features like finding the best restaurants nearby on Yelp or finding k-nearest gas stations on Google Maps. Figure 1 shows the user interface via which you can search for nearby restaurants on Yelp [1]. Note the map tiles used in this chapter are from Stamen Design [2] and data are from OpenStreetMap [3].<br>
在本章中，我们将设计一种接近服务。近距离服务用于发现附近场所，如餐厅、酒店、剧院、博物馆等，是支持诸如在 Yelp 上查找附近最佳餐厅或在 Google 地图上查找 k 附近加油站等功能的核心组成部分。图 1 展示了你在 Yelp [1] 上搜索附近餐厅的用户界面。请注意，本章使用的地图瓦片来自 Stamen Design [2]，数据来自 OpenStreetMap [3]。</p>
<p data-word-paragraph="3">Figure 1 Nearby search on Yelp (Source: [1])<br>
图 1 Yelp 上的附近搜索（来源：[1]）</p>
<p data-word-paragraph="4">Step 1 - Understand the Problem and Establish Design Scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="5">Yelp supports many features and it is not feasible to design all of them in an interview session, so it’s important to narrow down the scope by asking questions. The interactions between the interviewer and the candidate could look like this:<br>
Yelp 支持许多功能，在一次面试中设计所有功能并不现实，因此通过提问来缩小范围非常重要。面试官与候选人之间的互动可能如下：</p>
<p data-word-paragraph="6">Candidate: Can a user specify the search radius? If there are not enough businesses within the search radius, does the system expand the search?<br>
候选人 ：用户能否指定搜索半径？如果搜索范围内的企业数量不足，系统会扩大搜索范围吗？<br>
Interviewer: That’s a great question. Let’s assume we only care about businesses within a specified radius. If time allows, we can then discuss how to expand the search if there are not enough businesses within the radius.<br>
采访者：这是个很好的问题。假设我们只关心指定半径内的企业。如果时间允许，我们再讨论如果半径范围内的企业数量不足，如何扩大搜索范围。</p>
<p data-word-paragraph="7">Candidate: What’s the maximal radius allowed? Can I assume it’s 20 km (12.5 miles)?<br>
候选人：允许的最大半径是多少？我可以假设是 20 公里（12.5 英里）吗？<br>
Interviewer: That’s a reasonable assumption.<br>
采访者：这是个合理的假设。</p>
<p data-word-paragraph="8">Candidate: Can a user change the search radius on the UI?<br>
候选人 ：用户可以在界面上更改搜索半径吗？<br>
Interviewer: Yes, we have the following options: 0.5km (0.31 mile), 1km (0.62 mile), 2km (1.24 mile), 5km (3.1 mile), and 20km (12.42 mile).<br>
采访者 ：是的，我们有以下选项：0.5 公里（0.31 英里）、1 公里（0.62 英里）、2 公里（1.24 英里）、5 公里（3.1 英里）和 20 公里（12.42 英里）。</p>
<p data-word-paragraph="9">Candidate: How does business information get added, deleted, or updated? Do we need to reflect these operations in real-time?<br>
候选人：商业信息是如何添加、删除或更新的？我们是否需要实时反映这些操作？<br>
Interviewer: Business owners can add, delete or update a business. Assume we have a business agreement upfront that newly added/updated businesses will be effective the next day.<br>
访谈者 ：企业主可以添加、删除或更新企业。假设我们事先有一份商业协议，新加入或更新的企业将在第二天生效。</p>
<p data-word-paragraph="10">Candidate: A user might be moving while using the app/website, so the search results could be slightly different after a while. Do we need to refresh the page to keep the results up to date?<br>
候选人 ：用户在使用应用/网站时可能在移动，因此搜索结果可能会稍有不同。我们需要刷新页面以保持结果的最新吗？<br>
Interviewer: Let’s assume a user’s moving speed is slow and we don’t need to constantly refresh the page.<br>
采访者：假设用户移动速度很慢，我们不需要不断刷新页面。</p>
<p data-word-paragraph="11">Functional requirements  功能需求</p>
<p data-word-paragraph="12">Based on this conversation, we focus on 3 key features:<br>
基于这次对话，我们重点关注三个关键功能：</p>
<p data-word-paragraph="13">Return all businesses based on a user’s location (latitude and longitude pair) and radius.<br>
根据用户的位置（纬度和经度配对）和半径返回所有企业。</p>
<p data-word-paragraph="14">Business owners can add, delete or update a business, but this information doesn’t need to be reflected in real-time.<br>
企业主可以添加、删除或更新企业，但这些信息无需实时反映。</p>
<p data-word-paragraph="15">Customers can view detailed information about a business.<br>
客户可以查看企业的详细信息。</p>
<p data-word-paragraph="16">Non-functional requirements<br>
非功能性需求</p>
<p data-word-paragraph="17">From the business requirements, we can infer a list of non-functional requirements. You should also check these with the interviewer.<br>
从业务需求中，我们可以推断出一份非功能性需求清单。你也应该和面试官核实这些。</p>
<p data-word-paragraph="18">Low latency. Users should be able to see nearby businesses quickly.<br>
低延迟。用户应能快速查看附近的商家。</p>
<p data-word-paragraph="19">Data privacy. Location info is sensitive data. When we design a location-based service (LBS), we should always take user privacy into consideration. We need to comply with data privacy laws like General Data Protection Regulation (GDPR) [4] and California Consumer Privacy Act (CCPA) [5], etc.<br>
数据隐私。位置信息属于敏感数据。当我们设计基于位置的服务（LBS）时，应始终考虑用户隐私。我们需要遵守数据隐私法律，如《通用数据保护条例》（GDPR）[4]和《加州消费者隐私法》（CCPA）[5]等。</p>
<p data-word-paragraph="20">High availability and scalability requirements. We should ensure our system can handle the spike in traffic during peak hours in densely populated areas.<br>
高可用性和可扩展性要求。我们应确保系统能够应对人口密集地区高峰时段的交通激增。</p>
<p data-word-paragraph="21">Back-of-the-envelope estimation<br>
粗略估计</p>
<p data-word-paragraph="22">Let’s take a look at some back-of-the-envelope calculations to determine the potential scale and challenges our solution will need to address. Assume we have 100 million daily active users and 200 million businesses.<br>
让我们来看看一些粗略的计算，以确定我们的解决方案可能需要应对的潜在规模和挑战。假设我们有1亿日活跃用户和2亿家企业。</p>
<table class="word-original-table">
<tr>
<td>Calculate QPS  计算 QPS</td>
</tr>
<tr>
<td>Seconds in a day = 24 * 60 * 60 = 86,400. We can round it up to 10^5 for easier calculation. 10^5 is used throughout this book to represent seconds in a day.
一天中的秒数 = 24 * 60 * 60 = 86,400。我们可以四舍五入到 10^5 以便计算更简便。 10^5 在整本书中被用来表示一天中的秒数。<br>
Assume a user makes 5 search queries per day.
假设某用户每天进行 5 次搜索查询。<br>
Search QPS = 100 million * 5 / 10^5 = 5,000
搜索 QPS = 1 亿 * 5 / 10^5 = 5,000</td>
</tr>
</table>
<p data-word-paragraph="23">Step 2 - Propose High-Level Design and Get Buy-In<br>
步骤2——提出高层次设计并争取支持。</p>
<p data-word-paragraph="24">In this section, we discuss the following:<br>
在本节中，我们将讨论以下内容：</p>
<p data-word-paragraph="25">API design  API 设计</p>
<p data-word-paragraph="26">High-level design  高层次设计</p>
<p data-word-paragraph="27">Algorithms to find nearby businesses<br>
寻找附近商家的算法</p>
<p data-word-paragraph="28">Data model  数据模型</p>
<p data-word-paragraph="29">API Design  API 设计</p>
<p data-word-paragraph="30">We use the RESTful API convention to design a simplified version of the APIs.<br>
我们使用 RESTful API 规范来设计简化版的 API。</p>
<p data-word-paragraph="31">GET /v1/search/nearby  获取 /v1/search/near</p>
<p data-word-paragraph="32">This endpoint returns businesses based on certain search criteria. In real-life applications, search results are usually paginated. Pagination [6] is not the focus of this chapter but is worth mentioning during an interview.<br>
该端点根据特定搜索条件返回企业。在现实应用中，搜索结果通常是分页的。页码[6]不是本章的重点，但值得在采访中提及。</p>
<p data-word-paragraph="33">Request Parameters:  请求参数：</p>
<table class="word-original-table">
<tr>
<td>Field  场地</td>
<td>Description  描述</td>
<td>Type  类型</td>
</tr>
<tr>
<td>latitude  纬度</td>
<td>Latitude of a given location
给定地点的纬度</td>
<td>decimal  十进制</td>
</tr>
<tr>
<td>longitude  经度</td>
<td>Longitude of a given location
给定地点的经度</td>
<td>decimal  十进制</td>
</tr>
<tr>
<td>radius  半径</td>
<td>Optional. Default is 5000 meters (about 3 miles)
可选。默认距离是5000米（约3英里）</td>
<td>int</td>
</tr>
</table>
<p data-word-paragraph="34">Table 1 Request parameters<br>
表 1 请求参数</p>
<p data-word-paragraph="35">Response Body  响应机构</p>
<p data-word-paragraph="36">{</p>
<p data-word-paragraph="37">  &quot;total&quot;: 10,</p>
<p data-word-paragraph="38">  &quot;businesses&quot;:[{business object}]</p>
<p data-word-paragraph="39">}</p>
<p data-word-paragraph="40">The business object contains everything needed to render the search result page, but we may still need additional attributes such as pictures, reviews, star rating, etc., to render the business detail page. Therefore, when a user clicks on the business detail page, a new endpoint call to fetch the detailed information of a business is usually required.<br>
业务对象包含渲染搜索结果页所需的一切，但我们可能仍需要额外的属性，如图片、评论、星级评分等，以呈现业务详情页。因此，当用户点击业务详情页时，通常需要一个新的端点调用以获取业务的详细信息。</p>
<p data-word-paragraph="41">APIs for a business  企业用 API</p>
<p data-word-paragraph="42">The APIs related to a business object are shown in the table below.<br>
与业务对象相关的 API 如下表所示。</p>
<table class="word-original-table">
<tr>
<td>API</td>
<td>Detail  细节</td>
</tr>
<tr>
<td>GET /v1/businesses/{:id}  获取 /v1/businesses/{：id}</td>
<td>Return detailed information about a business
返回关于企业的详细信息</td>
</tr>
<tr>
<td>POST /v1/businesses  POST /v1/businesses。</td>
<td>Add a business  添加企业</td>
</tr>
<tr>
<td>PUT /v1/businesses/{:id}  PUT /v1/businesses/{：id}</td>
<td>Update details of a business
更新企业详细信息</td>
</tr>
<tr>
<td>DELETE /v1/businesses/{:id}
删除 /v1/businesses/{：id}</td>
<td>Delete a business  删除企业</td>
</tr>
</table>
<p data-word-paragraph="43">Table 2 APIs for a business<br>
表 2 企业用的 API</p>
<p data-word-paragraph="44">If you are interested in real-world APIs for place/business search, two examples are Google Places API [7] and Yelp Reservation API [8].<br>
如果你对用于地点/企业搜索的真实应用 API 感兴趣，两个例子是 Google Places API [7] 和 Yelp Reservation API [8]。</p>
<p data-word-paragraph="45">Data model  数据模型</p>
<p data-word-paragraph="46">In this section, we discuss the read/write ratio and the schema design. The scalability of the database is covered in deep dive.<br>
在本节中，我们讨论读写比例和模式设计。数据库的可扩展性通过深度分析得到全面介绍。</p>
<p data-word-paragraph="47">Read/write ratio  读写比率</p>
<p data-word-paragraph="48">Read volume is high because the following two features are very commonly used:<br>
读取量之所以高，是因为以下两个功能非常常用：</p>
<p data-word-paragraph="49">Search for nearby businesses.<br>
搜索附近的商家。</p>
<p data-word-paragraph="50">View the detailed information of a business.<br>
查看企业的详细信息。</p>
<p data-word-paragraph="51">On the other hand, the write volume is low because adding, removing, and editing business info are infrequent operations.<br>
另一方面，写入量较低，因为添加、删除和编辑业务信息的操作并不频繁。</p>
<p data-word-paragraph="52">For a read-heavy system, a relational database such as MySQL can be a good fit. Let’s take a closer look at the schema design.<br>
对于大量读取的系统，像 MySQL 这样的关系型数据库可能是一个不错的选择。让我们仔细看看模式设计。</p>
<p data-word-paragraph="53">Data schema  示意图数据</p>
<p data-word-paragraph="54">The key database tables are the business table and the geospatial (geo) index table.<br>
关键数据库表包括业务表和地理空间（geo）索引表。</p>
<p data-word-paragraph="55">Business table  商业表</p>
<p data-word-paragraph="56">The business table contains detailed information about a business. It is shown in Table 3 and the primary key is business_id.<br>
业务表包含关于某企业的详细信息。它如表 3 所示，主键为 business_id。</p>
<p data-word-paragraph="57">Table 3 Business table  表3 业务表</p>
<p data-word-paragraph="58">Geo index table  几何指数表</p>
<p data-word-paragraph="59">A geo index table is used for the efficient processing of spatial operations. Since this table requires some knowledge about geohash, we will discuss it in the “Scale the database” section in deep dive.<br>
几何索引表用于高效处理空间运算。由于这张表需要对地理哈希有一定了解，我们将在“扩展数据库”部分进行深入讨论。</p>
<p data-word-paragraph="60">High-level design  高层次设计</p>
<p data-word-paragraph="61">The high-level design diagram is shown in Figure 2. The system comprises two parts: location-based service (LBS) and business-related service. Let’s take a look at each component of the system.<br>
高层设计图如图 2 所示。该系统由两部分组成：基于位置的服务（LBS）和业务相关服务。让我们来看看系统的每个组成部分。</p>
<p data-word-paragraph="62">Figure 2 High-level design<br>
图2 高层设计</p>
<p data-word-paragraph="63">Load balancer  负载均衡器</p>
<p data-word-paragraph="64">The load balancer automatically distributes incoming traffic across multiple services. Normally, a company provides a single DNS entry point and internally routes the API calls to the appropriate services based on the URL paths.<br>
负载均衡器会自动将入站流量分配到多个服务之间。通常，公司会提供单一的 DNS 入口点，并根据 URL 路径在内部将 API 调用路由到相应的服务。</p>
<p data-word-paragraph="65">Location-based service (LBS)<br>
基于位置的服务（LBS）</p>
<p data-word-paragraph="66">The LBS service is the core part of the system which finds nearby businesses for a given radius and location. The LBS has the following characteristics:<br>
LBS 服务是系统的核心部分，用于查找特定半径和地点内的附近企业。LBS 具有以下特点：</p>
<p data-word-paragraph="67">It is a read-heavy service with no write requests.<br>
这是一个阅读量较大的服务，没有写入请求。</p>
<p data-word-paragraph="68">QPS is high, especially during peak hours in dense areas.<br>
QPS 很高，尤其是在高峰时段、人口密集的地区。</p>
<p data-word-paragraph="69">This service is stateless so it’s easy to scale horizontally.<br>
这项服务是无状态的，所以可以轻松横向扩展。</p>
<p data-word-paragraph="70">Business service  商业服务</p>
<p data-word-paragraph="71">Business service mainly deals with two types of requests:<br>
商务服务主要处理两类请求：</p>
<p data-word-paragraph="72">Business owners create, update, or delete businesses. Those requests are mainly write operations, and the QPS is not high.<br>
企业主创建、更新或删除企业。这些请求主要是写入操作，且 QPS 并不高。</p>
<p data-word-paragraph="73">Customers view detailed information about a business. QPS is high during peak hours.<br>
客户查看企业的详细信息。高峰时段 QPS 很高。</p>
<p data-word-paragraph="74">Database cluster  数据库集群</p>
<p data-word-paragraph="75">The database cluster can use the primary-secondary setup. In this setup, the primary database handles all the write operations, and multiple replicas are used for read operations. Data is saved to the primary database first and then replicated to replicas. Due to the replication delay, there might be some discrepancy between data read by the LBS and the data written to the primary database. This inconsistency is usually not an issue because business information doesn’t need to be updated in real-time.<br>
数据库集群可以使用主备配置。在此设置中，主数据库负责处理所有写入操作，读取操作使用多个副本。数据首先保存到主数据库，然后复制到副本中。由于复制延迟，LBS 读取的数据与写入主数据库的数据之间可能会存在一定差异。这种不一致通常不是问题，因为业务信息不需要实时更新。</p>
<p data-word-paragraph="76">Scalability of business service and LBS<br>
业务服务和 LBS 的可扩展性</p>
<p data-word-paragraph="77">Both the business service and LBS are stateless services, so it’s easy to automatically add more servers to accommodate peak traffic (e.g. mealtime) and remove servers during off-peak hours (e.g. sleep time). If the system operates on the cloud, we can set up different regions and availability zones to further improve availability [9]. We discuss this more in the deep dive.<br>
商务服务和 LBS 都是无状态服务，因此很容易自动增加更多服务器以应对高峰流量（例如用餐时间），并在非高峰时段（例如睡眠时间）移除服务器。如果系统运行在云端，我们可以设置不同的区域和可用区，进一步提升可用性[9]。我们在深入探讨中会进一步讨论这个问题。</p>
<p data-word-paragraph="78">Algorithms to fetch nearby businesses<br>
用于获取附近商家的算法</p>
<p data-word-paragraph="79">In real life, companies might use existing geospatial databases such as Geohash in Redis [10] or Postgres with PostGIS extension [11]. You are not expected to know the internals of those geospatial databases during an interview. It’s better to demonstrate your problem-solving skills and technical knowledge by explaining how the geospatial index works, rather than to simply throw out database names.<br>
在现实生活中，公司可能会使用现有的地理空间数据库，比如 Redis [10] 中的 Geohash，或带有 PostGIS 扩展的 Postgres [11]。面试时你并不被期望了解这些地理空间数据库的内部结构。与其简单地随意列出数据库名称，不如通过解释地理空间索引的工作原理来展示你的解决问题能力和技术知识。</p>
<p data-word-paragraph="80">The next step is to explore different options for fetching nearby businesses. We will list a few options, go over the thought process, and discuss trade-offs.<br>
下一步是探索寻找附近商家的不同途径。我们将列出几个选项，回顾思考过程，并讨论权衡取舍。</p>
<p data-word-paragraph="81">Option 1: Two-dimensional search<br>
选项一：二维搜索</p>
<p data-word-paragraph="82">The most intuitive but naive way to get nearby businesses is to draw a circle with the predefined radius and find all the businesses within the circle as shown in Figure 3.<br>
最直观但最天真地查找附近企业的方法，是画一个预设半径的圆，然后找到圆圈内的所有商家，如图3所示。</p>
<p data-word-paragraph="83">Figure 3 Two dimensional search<br>
图3 二维搜索</p>
<p data-word-paragraph="84">This process can be translated into the following pseudo SQL query:<br>
此过程可以转换为以下伪 SQL 查询：</p>
<p data-word-paragraph="85">SELECT business_id, latitude, longitude,</p>
<p data-word-paragraph="86">FROM business</p>
<p data-word-paragraph="87">WHERE (latitude BETWEEN {:my_lat} - radius AND {:my_lat} + radius) AND</p>
<p data-word-paragraph="88">      (longitude BETWEEN {:my_long} - radius AND {:my_long} + radius)</p>
<p data-word-paragraph="89">This query is not efficient because we need to scan the whole table. What if we build indexes on longitude and latitude columns? Would this improve the efficiency? The answer is not by much. The problem is that we have two-dimensional data and the dataset returned from each dimension could still be huge. For example, as shown in Figure 4, we can quickly retrieve dataset 1 and dataset 2, thanks to indexes on longitude and latitude columns. But to fetch businesses within the radius, we need to perform an intersect operation on those two datasets. This is not efficient because each dataset contains lots of data.<br>
这个查询效率不高，因为我们需要扫描整个表。如果我们基于经纬度栏建立索引会怎样？这会提升效率吗？答案其实差不多。问题在于我们拥有的是二维数据，而每个维度返回的数据集仍然可能非常庞大。例如，如图4所示，借助经纬度列的索引，我们可以快速检索数据集1和数据集2。但要在半径范围内获取企业，我们需要对这两个数据集进行交叉运算。这效率不高，因为每个数据集都包含大量数据。</p>
<p data-word-paragraph="90">Figure 4 Intersect two datasets<br>
图4：交叉两个数据集</p>
<p data-word-paragraph="91">The problem with the previous approach is that the database index can only improve search speed in one dimension. So naturally, the follow-up question is, can we map two-dimensional data to one dimension? The answer is yes.<br>
前述方法的问题在于，数据库索引只能在一个维度上提升搜索速度。所以，很自然地，后续的问题是，我们能不能把二维数据映射到一维数据上？答案是肯定的。</p>
<p data-word-paragraph="92">Before we dive into the answers, let’s take a look at different types of indexing methods. In a broad sense, there are two types of geospatial indexing approaches, as shown in Figure 5. The highlighted ones are the algorithms we discuss in detail because they are commonly used in the industry.<br>
在深入回答之前，让我们先看看不同类型的索引方法。广义上，地理空间索引方法有两种类型，如图5所示。重点介绍的算法是我们详细讨论的，因为它们在业内广泛使用。</p>
<p data-word-paragraph="93">Hash: even grid, geohash, cartesian tiers [12], etc.<br>
哈希：偶数网格、地理哈希、笛卡尔层级[12]等。</p>
<p data-word-paragraph="94">Tree: quadtree, Google S2, RTree [13], etc.<br>
树状结构：quadtree、Google S2、RTree [13] 等。</p>
<p data-word-paragraph="95">Figure 5 Different types of geospatial indexes<br>
图5 不同类型的地理空间索引</p>
<p data-word-paragraph="96">Even though the underlying implementations of those approaches are different, the high-level idea is the same, that is, to divide the map into smaller areas and build indexes for fast search. Among those, geohash, quadtree, and Google S2 are most widely used in real-world applications. Let’s take a look at them one by one.<br>
尽管这些方法的底层实现不同，但其高层思路是相同的，即将地图划分为更小的区域，并构建索引以实现快速搜索 。其中，geohash、quadtree 和 Google S2 在实际应用中最为广泛使用。让我们逐一看看。</p>
<table class="word-original-table">
<tr>
<td>Reminder  提醒</td>
</tr>
<tr>
<td>In a real interview, you usually don’t need to explain the implementation details of indexing options. However, it is important to have some basic understanding of the need for geospatial indexing, how it works at a high level and also its limitations.
在真正的面试中，通常不需要解释索引选项的具体实施细节。然而，重要的是要对地理空间索引的必要性、其在高层次的工作原理以及其局限性有一定的基本理解。</td>
</tr>
</table>
<p data-word-paragraph="97">Option 2: Evenly divided grid<br>
选项二：均匀分割的网格</p>
<p data-word-paragraph="98">One simple approach is to evenly divide the world into small grids (Figure 6). This way, one grid could have multiple businesses, and each business on the map belongs to one grid.<br>
一种简单的方法是将世界均匀划分为小网格（见图6）。这样一来，一个网格可以包含多个企业，而地图上的每个商家都属于同一个网格。</p>
<p data-word-paragraph="99">Figure 6 Global map (source: [14])<br>
图6 全球地图（来源：[14]）</p>
<p data-word-paragraph="100">This approach works to some extent, but it has one major issue: the distribution of businesses is not even. There could be lots of businesses in downtown New York, while other grids in deserts or oceans have no business at all. By dividing the world into even grids, we produce a very uneven data distribution. Ideally, we want to use more granular grids for dense areas and large grids in sparse areas. Another potential challenge is to find neighboring grids of a fixed grid.<br>
这种方法在一定程度上有效，但有一个主要问题：企业分布不均。纽约市中心可能有很多企业，而沙漠或海洋中的其他电网则毫无存在感。通过将世界划分为均匀的网格，我们产生了非常不均衡的数据分布。理想情况下，我们希望在密集区域使用更细粒度的网格，在稀疏区域使用大型网格。另一个潜在挑战是寻找固定网格的相邻网格。</p>
<p data-word-paragraph="101">Option 3: Geohash  选项三：地理哈希</p>
<p data-word-paragraph="102">Geohash is better than the evenly divided grid option. It works by reducing the two-dimensional longitude and latitude data into a one-dimensional string of letters and digits. Geohash algorithms work by recursively dividing the world into smaller and smaller grids with each additional bit. Let’s go over how geohash works at a high level.<br>
Geohash 比均匀分割的网格选项更好。它通过将二维经纬度数据简化为一维字母和数字串来工作。地理哈希算法的工作原理是递归地将世界划分为越来越小的网格，每增加一个比特。让我们从高层次讲解 geohash 是如何工作的。</p>
<p data-word-paragraph="103">First, divide the planet into four quadrants along with the prime meridian and equator.<br>
首先，将行星与本初子午线和赤道一同划分为四个象限。</p>
<p data-word-paragraph="104">Figure 7 Geohash  图7 土哈希</p>
<p data-word-paragraph="105">Latitude range [-90, 0] is represented by 0<br>
纬度范围 [-90， 0] 用 0 表示</p>
<p data-word-paragraph="106">Latitude range [0, 90] is represented by 1<br>
纬度范围[0， 90]表示为1</p>
<p data-word-paragraph="107">Longitude range [-180, 0] is represented by 0<br>
经度范围 [-180， 0] 用 0 表示</p>
<p data-word-paragraph="108">Longitude range [0, 180] is represented by 1<br>
经度范围[0， 180]表示为1</p>
<p data-word-paragraph="109">Second, divide each grid into four smaller grids. Each grid can be represented by alternating between longitude bit and latitude bit.<br>
其次，将每个网格划分为四个较小的网格。每个网格可以通过交替使用经度位和纬度位来表示。</p>
<p data-word-paragraph="110">Figure 8 Divide grid  图8 除法网格</p>
<p data-word-paragraph="111">Repeat this subdivision until the grid size is within the precision desired. Geohash usually uses base32 representation [15]. Let’s take a look at two examples.<br>
重复此细分，直到网格大小达到所需的精度。Geohash 通常使用 base32 表示法[15]。让我们来看两个例子。</p>
<p data-word-paragraph="112">Geohash of the Google headquarter (length = 6):<br>
谷歌总部的地理杂混（长度=6）：</p>
<p data-word-paragraph="113">1001 10110 01001 10000 11011 11010 (base32 in binary) → 9q9hvu (base32)</p>
<p data-word-paragraph="114">Geohash of the Facebook headquarter (length = 6):<br>
Facebook 总部的地理杂混（长度=6）：</p>
<p data-word-paragraph="115">1001 10110 01001 10001 10000 10111 (base32 in binary) → 9q9jhr (base32)</p>
<p data-word-paragraph="116">Geohash has 12 precisions (also called levels) as shown in Table 4. The precision factor determines the size of the grid. We are only interested in geohashes with lengths between 4 and 6. This is because when it’s longer than 6, the grid size is too small, while if it is smaller than 4, the grid size is too large (see Table 4).<br>
Geohash 有 12 个精度（也称为等级），如表 4 所示。精度系数决定网格的大小。我们只关注长度介于 4 到 6 之间的地理哈希。这是因为当它长于 6 时，网格大小过小;而如果它小于 4，则网格大小过大（见表 4）。</p>
<table class="word-original-table">
<tr>
<td>Geohash length  土哈希长度</td>
<td>Grid width x height  网格宽度 x 高度</td>
</tr>
<tr>
<td>1</td>
<td>5,009.4km x 4,992.6km (the size of the planet)
5,009.4 公里 x 4,992.6 公里（相当于地球大小）</td>
</tr>
<tr>
<td>2</td>
<td>1,252.3km x 624.1km</td>
</tr>
<tr>
<td>3</td>
<td>156.5km x 156km</td>
</tr>
<tr>
<td>4</td>
<td>39.1km x 19.5km</td>
</tr>
<tr>
<td>5</td>
<td>4.9km x 4.9km</td>
</tr>
<tr>
<td>6</td>
<td>1.2km x 609.4m  1.2 公里 x 609.4 米</td>
</tr>
<tr>
<td>7</td>
<td>152.9m x 152.4m  152.9 米 x 152.4 米</td>
</tr>
<tr>
<td>8</td>
<td>38.2m x 19m  38.2 米 x 19 米</td>
</tr>
<tr>
<td>9</td>
<td>4.8m x 4.8m  4.8 米 x 4.8 米</td>
</tr>
<tr>
<td>10</td>
<td>1.2m x 59.5cm  1.2 米 x 59.5 厘米</td>
</tr>
<tr>
<td>11</td>
<td>14.9cm x 14.9cm</td>
</tr>
<tr>
<td>12</td>
<td>3.7cm x 1.9cm</td>
</tr>
</table>
<p data-word-paragraph="117">Table 4 Geohash length to grid size mapping (source: [16])<br>
表4 地理哈希长度到网格大小的映射（来源：[16]）</p>
<p data-word-paragraph="118">How do we choose the right precision? We want to find the minimal geohash length that covers the whole circle drawn by the user-defined radius. The corresponding relationship between the radius and the length of geohash is shown in the table below.<br>
我们如何选择合适的精度？我们想找到覆盖用户定义半径所绘整个圆的最小地理哈希长度。下表显示了土哈希半径与长度之间的相应关系。</p>
<table class="word-original-table">
<tr>
<td>Radius (Kilometers）  半径（公里）</td>
<td>Geohash length  土哈希长度</td>
</tr>
<tr>
<td>0.5 km (0.31 mile)  0.5 公里（0.31 英里）</td>
<td>6</td>
</tr>
<tr>
<td>1 km (0.62 mile)  1 公里（0.62 英里）</td>
<td>5</td>
</tr>
<tr>
<td>2 km (1.24 mile)  2 公里（1.24 英里）</td>
<td>5</td>
</tr>
<tr>
<td>5 km (3.1 mile)  5 公里（3.1 英里）</td>
<td>4</td>
</tr>
<tr>
<td>20 km (12.42 mile)  20 公里（12.42 英里）</td>
<td>4</td>
</tr>
</table>
<p data-word-paragraph="119">Table 5 Radius to geohash mapping<br>
表5 半径到地相映射</p>
<p data-word-paragraph="120">This approach works great most of the time, but there are some edge cases with how the geohash boundary is handled that we should discuss with the interviewer.<br>
这种方法大多数时候效果很好，但在地理杂湊边界的处理上存在一些边缘情况，我们需要和面试官讨论。</p>
<p data-word-paragraph="121">Boundary issues  边界问题</p>
<p data-word-paragraph="122">Geohashing guarantees that the longer a shared prefix is between two geohashes, the closer they are. As shown in Figure 9, all the grids have a shared prefix: 9q8zn.<br>
地质哈希保证了共享前缀在两个乔哈希之间的时间越长，它们就越接近。如图 9 所示，所有网格都有共享前缀：9q8zn。</p>
<p data-word-paragraph="123">Figure 9 Shared prefix  图9 共享前缀</p>
<p data-word-paragraph="124">Boundary issue 1  边界问题1</p>
<p data-word-paragraph="125">However, the reverse is not true: two locations can be very close but have no shared prefix at all. This is because two close locations on either side of the equator or prime meridian belong to different &#x27;halves&#x27; of the world. For example, in France, La Roche-Chalais (geohash: u000) is just 30km from Pomerol (geohash: ezzz) but their geohashes have no shared prefix at all [17].<br>
然而，反过来则不成立：两个地点可能非常接近，却完全没有共享前缀。这是因为赤道或本初子午线两侧的两个近距离地点属于地球的不同“半个半面”。例如，在法国，拉罗什-沙莱（地质杂混：u000）距离波美侯（地哈希：ezzz）仅 30 公里，但它们的地哈希完全没有共同前缀[17]。</p>
<p data-word-paragraph="126">Figure 10 No shared prefix<br>
图 10 无共享前缀</p>
<p data-word-paragraph="127">Because of this boundary issue, a simple prefix SQL query below would fail to fetch all nearby businesses.<br>
由于这一边界问题，下面简单的前缀 SQL 查询无法获取所有附近的企业。</p>
<p data-word-paragraph="128">SELECT * FROM geohash_index WHERE geohash LIKE `9q8zn%`</p>
<p data-word-paragraph="129">Boundary issue 2  边界问题2</p>
<p data-word-paragraph="130">Another boundary issue is that two positions can have a long shared prefix, but they belong to different geohashes as shown in Figure 11.<br>
另一个边界问题是，两个位置可以有一个长共享前缀，但它们属于不同的地理哈希，如图11所示。</p>
<p data-word-paragraph="131">Figure 11 Boundary issue  图11 边界问题</p>
<p data-word-paragraph="132">A common solution is to fetch all businesses not only within the current grid but also from its neighbors. The geohashes of neighbors can be calculated in constant time and more details about this can be found here [17].<br>
一种常见的解决方案是，不仅要吸引现有电网内的所有企业，还要从其邻近电网中招收。邻居的地杂混可以在常数时间内计算，相关详细信息请见此处[17]。</p>
<p data-word-paragraph="133">Not enough businesses  企业不够</p>
<p data-word-paragraph="134">Now let’s tackle the bonus question. What should we do if there are not enough businesses returned from the current grid and all the neighbors combined?<br>
现在让我们来回答额外问题。如果现有电网和所有邻居加起来回流的企业数量不足，我们该怎么办？</p>
<p data-word-paragraph="135">Option 1: only return businesses within the radius. This option is easy to implement, but the drawback is obvious. It doesn’t return enough results to satisfy a user’s needs.<br>
选项一：只退回半径范围内的企业。这个选项很容易实现，但缺点显而易见。它返回的结果不足以满足用户的需求。</p>
<p data-word-paragraph="136">Option 2: increase the search radius. We can remove the last digit of the geohash and use the new geohash to fetch nearby businesses. If there are not enough businesses, we continue to expand the scope by removing another digit. This way, the grid size is gradually expanded until the result is greater than the desired number of results. Figure 12 shows the conceptual diagram of the expanding search process.<br>
选项二：增加搜索半径。我们可以去掉地理哈希的最后一位数字，然后用新的乔哈希来查找附近的商家。如果企业数量不足，我们会通过减少一个数字来扩大适用范围。通过这种方式，网格大小逐渐扩展，直到结果数大于预期结果数。图12展示了扩展搜索过程的概念图。</p>
<p data-word-paragraph="137">Figure 12 Expand the search process<br>
图 12 扩展搜索过程</p>
<p data-word-paragraph="138">Option 4: Quadtree  选项4：四叉树</p>
<p data-word-paragraph="139">Another popular solution is quadtree. A quadtree [18] is a data structure that is commonly used to partition a two-dimensional space by recursively subdividing it into four quadrants (grids) until the contents of the grids meet certain criteria. For example, the criterion can be to keep subdividing until the number of businesses in the grid is not more than 100. This number is arbitrary as the actual number can be determined by business needs. With a quadtree, we build an in-memory tree structure to answer queries. Note that quadtree is an in-memory data structure and it is not a database solution. It runs on each LBS server, and the data structure is built at server start-up time.<br>
另一个流行的解决方案是四叉树。四叉树[18]是一种数据结构，通常用于通过递归地将二维空间划分为四个象限（网格），直到网格内容满足某些条件。例如，标准可以是不断细分，直到网格中的企业数量不超过 100 家为止。这个数字是任意的，因为实际数字可以根据业务需求来确定。使用四叉树，我们构建内存中的树结构来回答查询。请注意，quadtree 是一种内存数据结构，它不是数据库解决方案 。它运行在每台 LBS 服务器上，数据结构是在服务器启动时构建的。</p>
<p data-word-paragraph="140">The following figure visualizes the conceptual process of subdividing the world into a quadtree. Let’s assume the world contains 200m (million) businesses.<br>
下图直观地展示了将世界细分为四叉树的概念过程。假设世界上有2亿（百万）家企业。</p>
<p data-word-paragraph="141">Figure 13 Quadtree  图13 四叉树</p>
<p data-word-paragraph="142">Figure 14 explains the quadtree building process in more detail. The root node represents the whole world map. The root node is recursively broken down into 4 quadrants until no nodes are left with more than 100 businesses.<br>
图14更详细地解释了四叉树构建过程。根节点代表整个世界地图。根节点会递归地被细分为4个象限，直到没有节点剩下超过100家企业。</p>
<p data-word-paragraph="143">Figure 14 Build quadtree  图 14 构建四叉树</p>
<p data-word-paragraph="144">The pseudocode for building quadtree is shown below:<br>
构建四叉树的伪代码如下所示：</p>
<p data-word-paragraph="145">public void buildQuadtree(TreeNode node) {</p>
<p data-word-paragraph="146">    if (countNumberOfBusinessesInCurrentGrid(node) &gt; 100) {</p>
<p data-word-paragraph="147">        node.subdivide();</p>
<p data-word-paragraph="148">        for (TreeNode child : node.getChildren()) {</p>
<p data-word-paragraph="149">            buildQuadtree(child);</p>
<p data-word-paragraph="150">        }</p>
<p data-word-paragraph="151">    }</p>
<p data-word-paragraph="152">}</p>
<p data-word-paragraph="153">To answer this question, we need to know what kind of data is stored.<br>
要回答这个问题，我们需要知道存储了什么类型的数据。</p>
<p data-word-paragraph="154">Data on a leaf node<br>
叶节点上的数据</p>
<table class="word-original-table">
<tr>
<td>Name  名称</td>
<td>Size  尺寸</td>
</tr>
<tr>
<td>Top left coordinates and bottom-right coordinates to identify the grid
左上坐标和右下坐标用于识别网格</td>
<td>32 bytes (8 bytes * 4)
32字节（8字节 * 4）</td>
</tr>
<tr>
<td>List of business IDs in the grid
网格中的企业 ID 列表</td>
<td>8 bytes per ID * 100 (maximal number of businesses allowed in one grid)
每个 ID 8 字节 * 100（单个网格中允许的最大企业数量）</td>
</tr>
<tr>
<td>Total  总计</td>
<td>832 bytes  832字节</td>
</tr>
</table>
<p data-word-paragraph="155">Table 6 Leaf node<br>
表 6 叶节点</p>
<p data-word-paragraph="156">Data on internal node  内部节点上的数据</p>
<table class="word-original-table">
<tr>
<td>Name  名称</td>
<td>Size  尺寸</td>
</tr>
<tr>
<td>Top left coordinates and bottom-right coordinates to identify the grid
左上坐标和右下坐标用于识别网格</td>
<td>32 bytes (8 bytes * 4)
32字节（8字节 * 4）</td>
</tr>
<tr>
<td>Pointers to 4 children  指向 4 个子节点</td>
<td>32 bytes (8 bytes * 4)
32字节（8字节 * 4）</td>
</tr>
<tr>
<td>Total  总计</td>
<td>64 bytes  64 字节</td>
</tr>
</table>
<p data-word-paragraph="157">Table 7 Internal node<br>
表7 内部节点</p>
<p data-word-paragraph="158">Even though the tree-building process depends on the number of businesses within a grid, this number does not need to be stored in the quadtree node because it can be inferred from records in the database.<br>
尽管树构建过程依赖于网格内企业的数量，但这个数字无需存储在四叉树节点中，因为它可以从数据库中的记录推断出来。</p>
<p data-word-paragraph="159">Now that we know the data structure for each node, let’s take a look at the memory usage.<br>
既然我们知道了每个节点的数据结构，接下来我们来看一下内存使用情况。</p>
<p data-word-paragraph="160">Each grid can store a maximal of 100 businesses<br>
每个网格最多可存储100家企业</p>
<p data-word-paragraph="161">Number of leaf nodes = ~200 million / 100 = ~2 million<br>
叶节点数 = ~2 亿 / 100 = ~200 万</p>
<p data-word-paragraph="162">Number of internal nodes = 2 million * 1/3 = ~0.67 million. If you do not know why the number of internal nodes is one-third of the leaf nodes, please read the reference material [19].<br>
内部节点数量 = 200 万 * 1/3 = ~0.67 万。如果你不知道为什么内部节点数量占叶节点的三分之一，请阅读参考资料[19]。</p>
<p data-word-paragraph="163">Total memory requirement = 2 million * 832 bytes + 0.67 million * 64 bytes = ~1.71 GB. Even if we add some overhead to build the tree, the memory requirement to build the tree is quite small.<br>
总内存需求 = 200 万 * 832 字节 + 0.67 万 * 64 字节 = ~1.71 GB。即使我们为构建树增加了一些开销，构建树所需的内存需求其实很小。</p>
<p data-word-paragraph="164">In a real interview, we shouldn’t need such detailed calculations. The key takeaway here is that the quadtree index doesn’t take too much memory and can easily fit in one server. Does it mean we should use only one server to store the quadtree index? The answer is no. Depending on the read volume, a single quadtree server might not have enough CPU or network bandwidth to serve all read requests. If that is the case, it will be necessary to spread the read load among multiple quadtree servers.<br>
在真正的面试中，我们不需要如此详细的计算。这里的关键结论是，四叉树索引不会占用太多内存，而且可以轻松塞进一台服务器里。这是不是意味着我们应该只用一台服务器来存储四叉树索引？答案是否定的。根据读取卷的不同，单个四叉树服务器可能没有足够的 CPU 或网络带宽来满足所有读取请求。如果是这样，就需要将读取负载分散到多个四叉树服务器之间。</p>
<p data-word-paragraph="165">How long does it take to build the whole quadtree?<br>
建造整个四叉树需要多长时间？</p>
<p data-word-paragraph="166">Each leaf node contains approximately 100 business IDs. The time complexity to build the tree is (N/100) lg(N/100), where N is the total number of businesses. It might take a few minutes to build the whole quadtree with 200 million businesses.<br>
每个叶节点大约包含 100 个业务 ID。构建树的时间复杂度为 （N/100） lg（N/100）， 其中 N 为企业总数。搭建包含 2 亿家企业的整个四叉树可能需要几分钟时间。</p>
<p data-word-paragraph="167">How to get nearby businesses with quadtree?<br>
如何通过四叉树获得附近的商家？</p>
<p data-word-paragraph="168">Build the quadtree in memory.<br>
在内存中构建四叉树。</p>
<p data-word-paragraph="169">After the quadtree is built, start searching from the root and traverse the tree, until we find the leaf node where the search origin is. If that leaf node has 100 businesses, return the node. Otherwise, add businesses from its neighbors until enough businesses are returned.<br>
构建好四叉树后，从根开始搜索并遍历树，直到找到搜索原点所在的叶节点。如果该叶节点有 100 个企业，则返回该节点。否则，就从邻近的企业中加入，直到有足够的商家回归为止。</p>
<p data-word-paragraph="170">Operational considerations for quadtree<br>
四叉树的操作考量</p>
<p data-word-paragraph="171">As mentioned above, it may take a few minutes to build a quadtree with 200 million businesses at the server start-up time. It is important to consider the operational implications of such a long server start-up time. While the quadtree is being built, the server cannot serve traffic. Therefore, we should roll out a new release of the server incrementally to a small subset of servers at a time. This avoids taking a large swath of the server cluster offline and causes service brownout. Blue/green deployment [20] can also be used, but an entire cluster of new servers fetching 200 million businesses at the same time from the database service can put a lot of strain on the system. This can be done, but it may complicate the design and you should mention that in the interview.<br>
如上所述，在服务器启动时，构建一个包含2亿家企业的四叉树可能需要几分钟时间。考虑如此长的服务器启动时间对运营的影响非常重要。在构建四叉树时，服务器无法为流量提供服务。因此，我们应该逐步向少数服务器子集推出新版本。这样可以避免服务器集群的大部分区域下线，从而避免服务电压下降。蓝/绿部署[20]也可以使用，但一整组新服务器同时从数据库服务获取2亿家企业，会给系统带来很大压力。这可以做到，但可能会让设计变得复杂，你应该在面试时提到这一点。</p>
<p data-word-paragraph="172">Another operational consideration is how to update the quadtree as businesses are added and removed over time. The easiest approach would be to incrementally rebuild the quadtree, a small subset of servers at a time, across the entire cluster. But this would mean some servers would return stale data for a short period of time. However, this is generally an acceptable compromise based on the requirements. This can be further mitigated by setting up a business agreement that newly added/updated businesses will only be effective the next day. This means we can update the cache using a nightly job. One potential problem with this approach is that tons of keys will be invalidated at the same time, causing heavy load on cache servers.<br>
另一个运营方面的考虑是，随着企业的添加和移除，如何更新四叉树。最简单的方法是在整个集群中逐步重建四叉树，一次只重建一小部分服务器。但这意味着有些服务器会在短时间内返回过时数据。不过，基于这些要求，这通常是一个可以接受的折中方案。通过建立一项商业协议，规定新添加或更新的企业仅在第二天生效，还可进一步缓解这一问题。这意味着我们可以通过夜间作业更新缓存。这种方法的一个潜在问题是大量密钥会同时失效，导致缓存服务器负载沉重。</p>
<p data-word-paragraph="173">It’s also possible to update the quadtree on the fly as businesses are added and removed. This certainly complicates the design, especially if the quadtree data structure could be accessed by multiple threads. This will require some locking mechanism which could dramatically complicate the quadtree implementation.<br>
随着商家的添加和移除，你也可以随时更新四叉树。这无疑使设计复杂，尤其是当四叉树数据结构可以被多个线程访问时。这将需要某种锁定机制，这可能会极大地使四叉树的实现变得复杂。</p>
<p data-word-paragraph="174">Real-world quadtree example<br>
现实世界的四叉树示例</p>
<p data-word-paragraph="175">Yext provided an image (Figure 15) that shows a constructed quadtree near Denver. We want smaller, more granular grids for dense areas and larger grids for sparse areas.<br>
Yext 提供了一张图像（见图 15），显示丹佛附近一条人工四叉树。我们希望在密集区域使用更小、更细粒度的网格，而在稀疏区域则用更大的网格。</p>
<p data-word-paragraph="176">Figure 15 Real-world example of a quadtree<br>
图15 四叉树的真实示例</p>
<p data-word-paragraph="177">Option 5: Google S2<br>
选项 5：Google S2</p>
<p data-word-paragraph="178">Google S2 geometry library [22] is another big player in this field. Similar to Quadtree, it is an in-memory solution. It maps a sphere to a 1D index based on the Hilbert curve (a space-filling curve) [23]. The Hilbert curve has a very important property: two points that are close to each other on the Hilbert curve are close in 1D space (Figure 16). Search on 1D space is much more efficient than on 2D. Interested readers can play with an online tool [24] for the Hilbert curve.<br>
Google S2 几何库 [22] 是该领域的另一大玩家。与四叉树类似，它是一种内存内解决方案。它基于希尔伯特曲线（一种填充空间曲线）将球面映射到一维指标[23]。希尔伯特曲线有一个非常重要的性质：在希尔伯特曲线上彼此接近的两个点在一维空间中也非常接近（见图 16）。在一维空间上的搜索比在二维空间上高效得多。感兴趣的读者可以使用一个关于希尔伯特曲线的在线工具[24]。</p>
<p data-word-paragraph="179">Figure 16 Hilbert curve (source: [24])<br>
图16 希尔伯特曲线（来源：[24]）</p>
<p data-word-paragraph="180">S2 is a complicated library and you are not expected to explain its internals during an interview. But because it’s widely used in companies such as Google, Tinder, etc., we will briefly cover its advantages.<br>
S2 是一个复杂的库，面试时你不被要求解释它的内部结构。但由于它在谷歌、Tinder 等公司广泛使用，我们将简要介绍其优势。</p>
<p data-word-paragraph="181">S2 is great for geofencing because it can cover arbitrary areas with varying levels (Figure 17). According to Wikipedia, “A geofence is a virtual perimeter for a real-world geographic area. A geo-fence could be dynamically generated—as in a radius around a point location, or a geo-fence can be a predefined set of boundaries (such as school zones or neighborhood boundaries)” [25].<br>
S2 非常适合地理围栏，因为它可以覆盖不同高度的任意区域（见图 17）。根据维基百科，“地理围栏是现实世界中地理区域的虚拟边界。地理围栏可以是动态生成的——比如围绕某个点位置形成半径，或者地理围栏可以是一组预先定义的边界（例如学区或社区边界）[25]。</p>
<p data-word-paragraph="182">Figure 17 Geofence  图17 地围</p>
<p data-word-paragraph="183">Geofencing allows us to define perimeters that surround the areas of interest and to send notifications to users who are out of the areas. This can provide richer functionalities than just returning nearby businesses.<br>
地理围栏技术允许我们定义围绕感兴趣区域的边界，并向不在区域内的用户发送通知。这比单纯回访附近企业能提供更丰富的功能。</p>
<p data-word-paragraph="184">Another advantage of S2 is its Region Cover algorithm [26]. Instead of having a fixed level (precision) as in geohash, we can specify min level, max level, and max cells in S2. The result returned by S2 is more granular because the cell sizes are flexible. If you want to learn more, take a look at the S2 tool [26].<br>
S2 的另一个优势是其区域覆盖算法[26]。与地理杂混中固定的级别（精度）不同，我们可以在 S2 中指定最小级别、最大级别和最大单元格。S2 返回的结果更为细粒度，因为单元大小具有弹性。如果你想了解更多，可以看看 S2 工具 [26]。</p>
<p data-word-paragraph="185">Recommendation  推荐</p>
<p data-word-paragraph="186">To find nearby businesses efficiently, we have discussed a few options: geohash, quadtree and S2. As you can see from Table 8, different companies or technologies adopt different options.<br>
为了高效查找附近的企业，我们讨论了几种选项：geohash、quadtree 和 S2。正如你从表 8 中看到的，不同公司或技术采用不同的选项。</p>
<table class="word-original-table">
<tr>
<td>Geo Index  地理索引</td>
<td>Companies  公司</td>
</tr>
<tr>
<td>Geohash</td>
<td>Bing map [27], Redis [10], MongoDB [28], Lyft [29]
Bing 地图 [27]、Redis [10]、MongoDB [28]、Lyft [29]</td>
</tr>
<tr>
<td>Quadtree  四叉树</td>
<td>Yext [21]</td>
</tr>
<tr>
<td>Both Geohash and Quadtree
Geohash 和 Quadtree 都支持</td>
<td>Elasticsearch [30]</td>
</tr>
<tr>
<td>S2</td>
<td>Google Maps, Tinder [31]  谷歌地图，Tinder [31]</td>
</tr>
</table>
<p data-word-paragraph="187">Table 8 Different types of geo indexes<br>
表8 不同类型的地理指数</p>
<p data-word-paragraph="188">During an interview, we suggest choosing geohash or quadtree because S2 is more complicated to explain clearly in an interview.<br>
在面试时，我们建议选择地嗝或四叉树 ，因为 S2 在面试中更难清晰解释。</p>
<p data-word-paragraph="189">Geohash vs quadtree  Geohash 与四叉树</p>
<p data-word-paragraph="190">Before we conclude this section, let’s do a quick comparison between geohash and quadtree.<br>
在结束本节之前，让我们快速对比一下 geohash 和四叉树。</p>
<p data-word-paragraph="191">Geohash</p>
<p data-word-paragraph="192">Easy to use and implement. No need to build a tree.<br>
易于使用和实施。没必要建树。</p>
<p data-word-paragraph="193">Supports returning businesses within a specified radius.<br>
支持在指定半径内的企业退货。</p>
<p data-word-paragraph="194">When the precision (level) of geohash is fixed, the size of the grid is fixed as well. It cannot dynamically adjust the grid size, based on population density. More complex logic is needed to support this.<br>
当地工哈希的精度（水平）固定时，网格大小也固定。它无法根据人口密度动态调整网格大小。需要更复杂的逻辑来支持这一点。</p>
<p data-word-paragraph="195">Updating the index is easy. For example, to remove a business from the index, we just need to remove it from the corresponding row with the same geohash and business_id. See Figure 18 for a concrete example.<br>
更新索引很简单。例如，要将某家企业从索引中移除，我们只需将其从具有相同地理哈希和 business_id 的对应行中移除即可。具体例子见图 18。</p>
<p data-word-paragraph="196">Figure 18 Remove a business<br>
图 18 移除企业</p>
<p data-word-paragraph="197">Quadtree  四叉树</p>
<p data-word-paragraph="198">Slightly harder to implement because it needs to build the tree.<br>
实现稍微难一点，因为它需要构建树。</p>
<p data-word-paragraph="199">Supports fetching k-nearest businesses. Sometimes we just want to return k-nearest businesses and don’t care if businesses are within a specified radius. For example, when you are traveling and your car is low on gas, you just want to find the nearest k gas stations. These gas stations may not be near you, but the app needs to return the nearest k results. For this type of query, a quadtree is a good fit because its subdividing process is based on the number k and it can automatically adjust the query range until it returns k results.<br>
支持查找最近的商家。有时候我们只想把最近的 k 家店退回去，根本不在乎商家是否在指定半径内。比如，当你旅行时车子油量不足，你只需要找到最近的 k 加油站。这些加油站可能不在你附近，但应用需要返回最近的 k 个结果。对于这种类型的查询，四叉树很适合，因为它的细分过程基于数字 k，并且可以自动调整查询范围，直到返回 k 个结果。</p>
<p data-word-paragraph="200">It can dynamically adjust the grid size based on population density (see the Denver example in Figure 15).<br>
它可以根据人口密度动态调整网格大小（见图15中的丹佛示例）。</p>
<p data-word-paragraph="201">Updating the index is more complicated than geohash. A quadtree is a tree structure. If a business is removed, we need to traverse from the root to the leaf node, to remove the business. For example, if we want to remove the business with ID = 2, we have to travel from the root all the way down to the leaf node, as shown in Figure 19. Updating the index takes O(logn), but the implementation is complicated if the data structure is accessed by a multi-threaded program, as locking is required. Also, rebalancing the tree can be complicated. Rebalancing is necessary if, for example, a leaf node has no room for a new addition. A possible fix is to over-allocate the ranges.<br>
更新索引比地理哈希更复杂。四叉树是一种树状结构。如果业务被移除，我们需要从根节点遍历到叶节点，以移除业务。例如，如果我们想移除 ID = 2 的业务节点，就必须从根节点一直移动到叶节点，如图 19 所示。更新索引需要 O（logn）， 但如果数据结构被多线程程序访问，实现过程较为复杂，因为需要锁定。此外，重新平衡树可能很复杂。如果叶节点没有新添加的空间，则需要重新平衡。一个可能的解决办法是过度分配这些范围。</p>
<p data-word-paragraph="202">Figure 19 Update quadtree<br>
图 19 更新四叉树</p>
<p data-word-paragraph="203">Step 3 - Design Deep Dive<br>
步骤3 - 设计深度探索</p>
<p data-word-paragraph="204">By now you should have a good picture of what the overall system looks like. Now let’s dive deeper into a few areas.<br>
到现在你应该已经对整个系统的整体样貌有了清晰的认识。现在让我们深入探讨几个方面。</p>
<p data-word-paragraph="205">Scale the database  扩展数据库</p>
<p data-word-paragraph="206">Caching  缓存</p>
<p data-word-paragraph="207">Region and availability zones<br>
区域和可用区域</p>
<p data-word-paragraph="208">Filter results by time or business type<br>
按时间或业务类型筛选结果</p>
<p data-word-paragraph="209">Final architecture diagram<br>
最终架构示意图</p>
<p data-word-paragraph="210">Scale the database  扩展数据库</p>
<p data-word-paragraph="211">We will discuss how to scale two of the most important tables: the business table and the geospatial index table.<br>
我们将讨论如何缩放两个最重要的表：业务表和地理空间索引表。</p>
<p data-word-paragraph="212">Business table  商业表</p>
<p data-word-paragraph="213">The data for the business table may not all fit in one server, so it is a good candidate for sharding. The easiest approach is to shard everything by business ID. This sharding scheme ensures that load is evenly distributed among all the shards, and operationally it is easy to maintain.<br>
业务表的数据可能无法全部集中到同一台服务器中，因此它是分片的良好候选。最简单的方法是按业务 ID 分块所有内容。这种分片方案确保负载在所有分片之间均匀分布，并且在操作上易于维护。</p>
<p data-word-paragraph="214">Geospatial index table  地理空间指数表</p>
<p data-word-paragraph="215">Both geohash and quadtree are widely used. Due to geohash’s simplicity, we use it as an example. There are two ways to structure the table.<br>
地质哈希和四叉树都被广泛使用。由于 geohash 的简单性，我们以它作为例子。表格结构有两种方式。</p>
<p data-word-paragraph="216">Option 1: For each geohash key, there is a JSON array of business IDs in a single row. This means all business IDs within a geohash are stored in one row.<br>
选项 1：对于每个地理哈希密钥，在单行中包含一个包含业务 ID 的 JSON 数组。这意味着地理哈希中的所有企业 ID 都存储在同一行中。</p>
<p data-word-paragraph="217">Table 9 list_of_business_ids is a JSON array<br>
表 9 list_of_business_ids 是一个 JSON 数组</p>
<p data-word-paragraph="218">Option 2: If there are multiple businesses in the same geohash, there will be multiple rows, one for each business. This means different business IDs within a geohash are stored in different rows.<br>
选项二：如果同一个地理哈希中有多个企业，则会有多个行，每个企业一行。这意味着地理哈希中不同的业务 ID 存储在不同的行中。</p>
<p data-word-paragraph="219">Table 10 business_id is a single ID<br>
表 10 business_id 是一个单一 ID</p>
<p data-word-paragraph="220">Here are some sample rows for option 2.<br>
以下是选项 2 的一些示例行。</p>
<table class="word-original-table">
<tr>
<td>geohash  土哈希</td>
<td>business_id</td>
</tr>
<tr>
<td>32feac</td>
<td>343</td>
</tr>
<tr>
<td>32feac</td>
<td>347</td>
</tr>
<tr>
<td>f3lcad</td>
<td>112</td>
</tr>
<tr>
<td>f3lcad</td>
<td>113</td>
</tr>
</table>
<p data-word-paragraph="221">Table 11 Sample rows of the geospatial index table<br>
表 11 地理空间索引表的示例行</p>
<p data-word-paragraph="222">Recommendation: we recommend option 2 because of the following reasons:<br>
建议 ：我们推荐选项 2，原因如下：</p>
<p data-word-paragraph="223">For option 1, to update a business, we need to fetch the array of business_ids and scan the whole array to find the business to update. When inserting a new business, we have to scan the entire array to make sure there is no duplicate. We also need to lock the row to prevent concurrent updates. There are a lot of edge cases to handle.<br>
对于选项一，要更新企业，我们需要获取 business_ids 数组并扫描整个数组，找到要更新的企业。在插入新业务时，我们必须扫描整个阵列，以确保没有重复。我们还需要锁定该行，以防止同时更新。需要处理的边缘情况很多。</p>
<p data-word-paragraph="224">For option 2, if we have two columns with a compound key of (geohash, business_id), the addition and removal of a business are very simple. There would be no need to lock anything.<br>
对于选项二，如果我们有两个列的复合密钥为（geohash， business_id），那么添加和删除业务非常简单。根本不需要锁任何东西。</p>
<p data-word-paragraph="225">Scale the geospatial index<br>
缩放地理空间索引</p>
<p data-word-paragraph="226">One common mistake about scaling the geospatial index is to quickly jump to a sharding scheme without considering the actual data size of the table. In our case, the full dataset for the geospatial index table is not large (quadtree index only takes 1.71G memory and storage requirement for geohash index is similar). The whole geospatial index can easily fit in the working set of a modern database server. However, depending on the read volume, a single database server might not have enough CPU or network bandwidth to handle all read requests. If that is the case, it is necessary to spread the read load among multiple database servers.<br>
关于缩放地理空间索引的一个常见错误，就是在不考虑表实际数据大小的情况下，匆忙跳转到分片方案。在我们的案例中，地理空间索引表的完整数据集并不大（四叉树索引仅占用 1.71G 内存，地理哈希索引的存储需求也类似）。整个地理空间索引完全可以轻松地纳入现代数据库服务器的工作集。然而，根据读取卷的不同，单个数据库服务器可能没有足够的 CPU 或网络带宽来处理所有读取请求。如果是这样，就需要将读取负载分散到多个数据库服务器之间。</p>
<p data-word-paragraph="227">There are two general approaches for spreading the load of a relational database server. We can add read replicas, or shard the database.<br>
关于分担关系型数据库服务器负载，有两种通用方法。我们可以添加读取副本，或者对数据库进行分片。</p>
<p data-word-paragraph="228">Many engineers like to talk about sharding during interviews. However, it might not be a good fit for the geohash table as sharding is complicated. For instance, the sharding logic has to be added to the application layer. Sometimes, sharding is the only option. In this case, though, everything can fit in the working set of a database server, so there is no strong technical reason to shard the data among multiple servers.<br>
许多工程师喜欢在面试时谈论分片。不过，它可能不太适合用在地理哈希表上，因为分片比较复杂。例如，分片逻辑必须添加到应用层。有时，分片是唯一的选择。不过在这种情况下，所有内容都可以放在数据库服务器的工作集内，因此没有强烈的技术理由需要在多个服务器之间分片数据。</p>
<p data-word-paragraph="229">A better approach, in this case, is to have a series of read replicas to help with the read load. This method is much simpler to develop and maintain. For this reason, scaling the geospatial index table through replicas is recommended.<br>
在这种情况下，更好的做法是设置一系列读取副本来帮助处理读取负载。这种方法更易于开发和维护。因此，建议通过副本缩放地理空间索引表。</p>
<p data-word-paragraph="230">Caching  缓存</p>
<p data-word-paragraph="231">Before introducing a cache layer we have to ask ourselves, do we really need a cache layer?<br>
在引入缓存层之前，我们必须问自己，我们真的需要缓存层吗？</p>
<p data-word-paragraph="232">It is not immediately obvious that caching is a solid win:<br>
缓存是否是一个稳固的胜利并不立刻显而易见：</p>
<p data-word-paragraph="233">The workload is read-heavy, and the dataset is relatively small. The data could fit in the working set of any modern database server. Therefore, the queries are not I/O bound and they should run almost as fast as an in-memory cache.<br>
工作量较大，数据量相对较小。这些数据完全可以装进任何现代数据库服务器的工作集。因此，查询不受 I/O 限制，运行速度几乎与内存缓存相当。</p>
<p data-word-paragraph="234">If read performance is a bottleneck, we can add database read replicas to improve the read throughput.<br>
如果读取性能是瓶颈，我们可以添加数据库读取副本以提升读取吞吐量。</p>
<p data-word-paragraph="235">Be mindful when discussing caching with the interviewer, as it will require careful benchmarking and cost analysis. If you find out that caching does fit the business requirements, then you can proceed with discussions about caching strategy.<br>
与面试官讨论缓存时要注意，因为这需要仔细的基准比较和成本分析。如果你发现缓存确实符合业务需求，那么就可以继续讨论缓存策略。</p>
<p data-word-paragraph="236">Cache key  缓存密钥</p>
<p data-word-paragraph="237">The most straightforward cache key choice is the location coordinates (latitude and longitude) of the user. However, this choice has a few issues:<br>
最直观的缓存密钥选择是用户的位置坐标（纬度和经度）。不过，这个选择存在一些问题：</p>
<p data-word-paragraph="238">Location coordinates returned from mobile phones are not accurate as they are just the best estimation [32]. Even if you don’t move, the results might be slightly different each time you fetch coordinates on your phone.<br>
手机返回的位置坐标并不准确，因为它们只是最佳估计[32]。即使你不移动，每次用手机获取坐标时，结果也可能略有不同。</p>
<p data-word-paragraph="239">A user can move from one location to another, causing location coordinates to change slightly. For most applications, this change is not meaningful.<br>
用户可以从一个地点移动到另一个位置，导致位置坐标略有变化。对大多数应用来说，这种变化并不具有意义。</p>
<p data-word-paragraph="240">Therefore, location coordinates are not a good cache key. Ideally, small changes in location should still map to the same cache key. The geohash/quadtree solution mentioned earlier handles this problem well because all businesses within a grid map to the same geohash.<br>
因此，位置坐标并不是一个好的缓存密钥。理想情况下，位置的微小变化仍应映射到同一个缓存键。前面提到的地理杂混/四叉树解决方案很好地解决了这个问题，因为网格内的所有企业都映射到同一个地理哈希。</p>
<p data-word-paragraph="241">Types of data to cache<br>
要缓存的数据类型</p>
<p data-word-paragraph="242">As shown in Table 12, there are two types of data that can be cached to improve the overall performance of the system:<br>
如表12所示，可以通过缓存来提升系统整体性能，有两种类型的数据：</p>
<table class="word-original-table">
<tr>
<td>Key  关键</td>
<td>Value  价值</td>
</tr>
<tr>
<td>geohash  土哈希</td>
<td>List of business IDs in the grid
网格中的企业 ID 列表</td>
</tr>
<tr>
<td>business_id</td>
<td>Business object  业务对象</td>
</tr>
</table>
<p data-word-paragraph="243">Table 12 Key-value pairs in cache<br>
表 12 缓存中的键值对</p>
<p data-word-paragraph="244">List of business IDs in a grid<br>
网格中的企业 ID 列表</p>
<p data-word-paragraph="245">Since business data is relatively stable, we precompute the list of business IDs for a given geohash and store it in a key-value store such as Redis. Let’s take a look at a concrete example of getting nearby businesses with caching enabled.<br>
由于业务数据相对稳定，我们会预先计算给定地理哈希的业务 ID 列表，并将其存储在像 Redis 这样的键值存储中。让我们来看一个具体例子，如何让附近企业启用缓存功能。</p>
<p data-word-paragraph="246">Get the list of business IDs for a given geohash.<br>
获取给定地理哈希的企业 ID 列表。</p>
<p data-word-paragraph="247">SELECT business_id FROM geohash_index WHERE geohash LIKE `{:geohash}%`</p>
<p data-word-paragraph="248">Store the result in the Redis cache if cache misses.<br>
如果缓存未命中，将结果存储在 Redis 缓存中。</p>
<p data-word-paragraph="249">public List&lt;String&gt; getNearbyBusinessIds(String geohash) {</p>
<p data-word-paragraph="250">    String cacheKey = hash(geohash);</p>
<p data-word-paragraph="251">    List&lt;string&gt; listOfBusinessIds = Redis.get(cacheKey);</p>
<p data-word-paragraph="252">    if (listOfBusinessIDs  == null) {</p>
<p data-word-paragraph="253">        listOfBusinessIds = Run the select SQL query above;</p>
<p data-word-paragraph="254">        Cache.set(cacheKey, listOfBusinessIds, &quot;1d&quot;);</p>
<p data-word-paragraph="255">    }</p>
<p data-word-paragraph="256">    return listOfBusinessIds;</p>
<p data-word-paragraph="257">}</p>
<p data-word-paragraph="258">When a new business is added, edited, or deleted, the database is updated and the cache invalidated. Since the volume of those operations is relatively small and no locking mechanism is needed for the geohash approach, update operations are easy to deal with.<br>
当新增、编辑或删除新业务时，数据库会被更新，缓存会失效。由于这些操作的体积相对较小，且地杂希方法不需要锁定机制，更新操作易于处理。</p>
<p data-word-paragraph="259">According to the requirements, a user can choose the following 4 radii on the client: 500m, 1km, 2km, and 5km. Those radii are mapped to geohash lengths of 4, 5, 5, and 6, respectively. To quickly fetch nearby businesses for different radii, we cache data in Redis on all three precisions (geohash_4, geohash_5, and geohash_6).<br>
根据需求，用户可根据客户选择以下 4 个半径：500 米、1 公里、2 公里和 5 公里。这些半径分别映射到地理哈希长度为 4、5、5 和 6。为了快速查询附近商家的不同半径数据，我们在 Redis 中缓存了三种精度（geohash_4、geohash_5 和 geohash_6）的数据。</p>
<p data-word-paragraph="260">As mentioned earlier, we have 200 million businesses and each business belongs to 1 grid in a given precision. Therefore the total memory required is:<br>
如前所述，我们有2亿家企业，每个企业在某一精度下都属于1个网格。因此所需的总内存为：</p>
<p data-word-paragraph="261">Storage for Redis values: 8 bytes * 200 million * 3 precisions = ~5 GB<br>
Redis 值的存储空间：8 字节 * 2 亿 * 3 精度 = ~5 GB</p>
<p data-word-paragraph="262">Storage for Redis keys: negligible<br>
Redis 密钥存储：可忽略不计</p>
<p data-word-paragraph="263">Total memory required: ~5 GB<br>
所需总内存：~5 GB</p>
<p data-word-paragraph="264">We can get away with one modern Redis server from the memory usage perspective, but to ensure high availability and reduce cross continent latency, we deploy the Redis cluster across the globe. Given the estimated data size, we can have the same copy of cache data deployed globally. We call this Redis cache “Geohash”&#x27; in our final architecture diagram (Figure 21).<br>
从内存使用角度来看，我们只需一台现代 Redis 服务器就可以应付，但为了确保高可用性并降低跨洲延迟，我们在全球范围内部署了 Redis 集群。根据估计的数据大小，我们可以在全球范围内部署相同的缓存数据副本。我们在最终架构图中称这个 Redis 缓存为“Geohash”（见图 21）。</p>
<p data-word-paragraph="265">Business data needed to render pages on the client<br>
用于在客户端渲染页面所需的业务数据</p>
<p data-word-paragraph="266">This type of data is quite straightforward to cache. The key is the business_id and the value is the business object which contains the business name, address, image URLs, etc. We call this Redis cache &quot;Business info&quot; in our final architecture diagram (Figure 21).<br>
这类数据的缓存非常简单。键是 business_id，值是包含企业名称、地址、图片 URL 等的业务对象。在最终架构图中，我们称这个 Redis 缓存为“业务信息”（见图 21）。</p>
<p data-word-paragraph="267">Region and availability zones<br>
区域和可用区域</p>
<p data-word-paragraph="268">We deploy a location-based service to multiple regions and availability zones as shown in Figure 21. This has a few advantages:<br>
我们向多个区域和可用区部署基于位置的服务，如图21所示。这有几个优点：</p>
<p data-word-paragraph="269">Makes users physically “closer” to the system. Users from the US West are connected to the data centers in that region, and users from Europe are connected with data centers in Europe.<br>
让用户在物理上更“贴近”系统。来自美国西部的用户连接到该地区的数据中心，欧洲用户则连接到欧洲的数据中心。</p>
<p data-word-paragraph="270">Gives us the flexibility to spread the traffic evenly across the population. Some regions such as Japan and Korea have high population densities. It might be wise to put them in separate regions, or even deploy location-based services in multiple availability zones to spread the load.<br>
这让我们有灵活性，能够将流量均匀分布在各人口中。日本和韩国等地区人口密度较高。将它们分别部署在不同区域，甚至在多个可用区域部署基于位置的服务以分散负载可能更为明智。</p>
<p data-word-paragraph="271">Privacy laws. Some countries may require user data to be used and stored locally. In this case, we could set up a region in that country and employ DNS routing to restrict all requests from the country to only that region.<br>
隐私法。部分国家可能要求用户数据在本地使用和存储。在这种情况下，我们可以在该国家设置一个区域，并使用 DNS 路由将来自该国家的所有请求限制在该区域内。</p>
<p data-word-paragraph="272">Figure 20 Deploy LBS closer to the user<br>
图 20 将 LBS 部署得更靠近用户</p>
<p data-word-paragraph="273">Follow-up question: filter results by time or business type<br>
后续问题：按时间或业务类型筛选结果</p>
<p data-word-paragraph="274">The interviewer might ask a follow-up question: how to return businesses that are open now, or only return businesses that are restaurants?<br>
面试官可能会问一个后续问题：如何退货现在营业的企业，或者只退回餐厅？</p>
<p data-word-paragraph="275">Candidate: When the world is divided into small grids with geohash or quadtree, the number of businesses returned from the search result is relatively small. Therefore, it is acceptable to return business IDs first, hydrate business objects, and filter them based on opening time or business type. This solution assumes opening time and business type are stored in the business table.<br>
候选人 ：当世界被用地理杂混或四叉树划分为小网格时，搜索结果中返回的企业数量相对较少。因此，先返回业务 ID、对业务对象进行水合，并根据开业时间或业务类型进行筛选是可以接受的。该解决方案假设开业时间和业务类型存储在业务表中。</p>
<p data-word-paragraph="276">Final design diagram  最终设计示意图</p>
<p data-word-paragraph="277">Putting everything together, we come up with the following design diagram.<br>
将所有内容整合起来，我们得出以下设计图。</p>
<p data-word-paragraph="278">Figure 21 Design diagram  图21：设计示意图</p>
<p data-word-paragraph="279">Get nearby businesses  获取附近的企业</p>
<p data-word-paragraph="280">You try to find restaurants within 500 meters on Yelp. The client sends the user location (latitude = 37.776720, longitude = -122.416730) and radius (500m) to the load balancer.<br>
你会尽量在 Yelp 上找 500 米范围内的餐厅。客户端将用户位置（纬度 = 37.776720，经度 = -122.416730）和半径（500 米）发送给负载均衡器。</p>
<p data-word-paragraph="281">The load balancer forwards the request to the LBS.<br>
负载均衡器将请求转发给 LBS。</p>
<p data-word-paragraph="282">Based on the user location and radius info, the LBS finds the geohash length that matches the search. By checking Table 5, 500m map to geohash length = 6.<br>
根据用户位置和半径信息，LBS 会找到与搜索匹配的地理哈希长度。通过查看表 5,500 米映射到地理杂混长度=6。</p>
<p data-word-paragraph="283">LBS calculates neighboring geohashes and adds them to the list. The result looks like this: list_of_geohashes = [my_geohash, neighbor1_geohash, neighbor2_geohash, …, neighbor8_geohash].<br>
LBS 会计算邻近的地理哈希值并将其添加到列表中。结果如下：list_of_geohashes = [my_geohash， neighbor1_geohash， neighbor2_geohash， ...， neighbor8_geohash]。</p>
<p data-word-paragraph="284">For each geohash in list_of_geohashes, LBS calls the “Geohash” Redis server to fetch corresponding business IDs. Calls to fetch business IDs for each geohash can be made in parallel to reduce latency.<br>
对于 list_of_geohashes 中的每个地理杂湊，LBS 都会调用“Geohash”Redis 服务器以获取相应的业务 ID。可以并行调用每个地理哈希的业务 ID，以降低延迟。</p>
<p data-word-paragraph="285">Based on the list of business IDs returned, LBS fetches fully hydrated business information from the “Business info” Redis server, then calculates distances between a user and businesses, ranks them, and returns the result to the client.<br>
根据返回的企业 ID 列表，LBS 从“业务信息”Redis 服务器获取完全水合的业务信息，然后计算用户与企业之间的距离，对其进行排名，并将结果返回给客户端。</p>
<p data-word-paragraph="286">View, update, add or delete a business<br>
查看、更新、添加或删除企业</p>
<p data-word-paragraph="287">All business-related APIs are separated from the LBS. To view the detailed information about a business, the business service first checks if the data is stored in the “Business info” Redis cache. If it is, cached data will be returned to the client. If not, data is fetched from the database cluster and then stored in the Redis cache, allowing subsequent requests to get results from the cache directly.<br>
所有与业务相关的 API 都与 LBS 分离。要查看企业的详细信息，业务服务首先检查数据是否存储在“业务信息”Redis 缓存中。如果是，缓存数据将返回给客户端。如果没有，数据会从数据库集群中取出，然后存储在 Redis 缓存中，以便后续请求直接从缓存获取结果。</p>
<p data-word-paragraph="288">Since we have an upfront business agreement that newly added/updated businesses will be effective the next day, cached business data is updated by a nightly job.<br>
由于我们有一份预先的业务协议，规定新添加或更新的业务将在第二天生效，缓存的业务数据会通过每晚的作业更新。</p>
<p data-word-paragraph="289">Step 4 - Wrap Up<br>
步骤4——收尾</p>
<p data-word-paragraph="290">In this chapter, we have presented the design for proximity service. The system is a typical LBS that leverages geospatial indexing. We discussed several indexing options:<br>
在本章中，我们介绍了近距服务的设计。该系统是一个典型的 LBS，利用地理空间索引技术。我们讨论了几种索引选项：</p>
<p data-word-paragraph="291">Two-dimensional search  二维搜索</p>
<p data-word-paragraph="292">Evenly divided grid  均分网格</p>
<p data-word-paragraph="293">Geohash</p>
<p data-word-paragraph="294">Quadtree  四叉树</p>
<p data-word-paragraph="295">Google S2</p>
<p data-word-paragraph="296">Geohash, quadtree, and S2 are widely used by different tech companies. We choose geohash as an example to show how a geospatial index works.<br>
Geohash、quadtree 和 S2 被不同科技公司广泛使用。我们选择地理哈希作为例子，来展示地理空间索引的工作原理。</p>
<p data-word-paragraph="297">In the deep dive, we discussed why caching is effective in reducing the latency, what should be cached and how to use cache to retrieve nearby businesses fast. We also discussed how to scale the database with replication and sharding.<br>
在深入分析中，我们讨论了缓存为何有效降低延迟、应缓存的内容以及如何利用缓存快速检索附近的企业。我们还讨论了如何通过复制和分片来扩展数据库。</p>
<p data-word-paragraph="298">We then looked at deploying LBS in different regions and availability zones to improve availability, to make users physically closer to the servers, and to comply better with local privacy laws.<br>
随后，我们考虑在不同区域和可用区部署 LBS，以提升可用性，让用户在物理上更接近服务器，并更好地遵守当地隐私法规。</p>
<p data-word-paragraph="299">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="300">Chapter Summary  章节概要</p>
<p data-word-paragraph="301">Reference Materials  参考资料</p>
<p data-word-paragraph="302">[1] Yelp: https://www.yelp.com/<br>
[1] Yelp：https://www.yelp.com/</p>
<p data-word-paragraph="303">[2] Map tiles by Stamen Design:<br>
[2] Stamen Design 制作的地图图块：<br>
http://maps.stamen.com/</p>
<p data-word-paragraph="304">[3] OpenStreetMap: https://www.openstreetmap.org<br>
[3] OpenStreetMap：https://www.openstreetmap.org</p>
<p data-word-paragraph="305">[4] GDPR: https://en.wikipedia.org/wiki/General_Data_Protection_Regulation<br>
[4] GDPR：https://en.wikipedia.org/wiki/General_Data_Protection_Regulation</p>
<p data-word-paragraph="306">[5] CCPA: https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act<br>
[5] CCPA：https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act</p>
<p data-word-paragraph="307">[6] Pagination in the REST API:<br>
[6] REST API 中的分页：<br>
https://developer.atlassian.com/server/confluence/pagination-in-the-rest-api/</p>
<p data-word-paragraph="308">[7] Google places API: https://developers.google.com/maps/documentation/places/web-service/search<br>
[7] Google Places API：https://developers.google.com/maps/documentation/places/web-service/search</p>
<p data-word-paragraph="309">[8] Yelp reservation API:<br>
[8] Yelp 预约 API：<br>
https://docs.developer.yelp.com/docs/reservation</p>
<p data-word-paragraph="310">[9] Regions and Zones:  [9] 地区和区域：<br>
https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html</p>
<p data-word-paragraph="311">[10] Redis GEOHASH: https://redis.io/commands/GEOHASH<br>
[10] Redis GEOHASH：https://redis.io/commands/GEOHASH</p>
<p data-word-paragraph="312">[11] POSTGIS: https://postgis.net/<br>
[11] POSTGIS：https://postgis.net/</p>
<p data-word-paragraph="313">[12] Cartesian tiers: http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html<br>
[12] 笛卡尔层级：http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html</p>
<p data-word-paragraph="314">[13] R-tree: https://en.wikipedia.org/wiki/R-tree<br>
[13] R-tree：https://en.wikipedia.org/wiki/R-tree</p>
<p data-word-paragraph="315">[14] Global map in a Geographic Coordinate Reference System:<br>
[14] 地理坐标参考系统中的全球地图：<br>
https://bit.ly/3DsjAwg</p>
<p data-word-paragraph="316">[15] Base32: https://en.wikipedia.org/wiki/Base32<br>
[15] Base32：https://en.wikipedia.org/wiki/Base32</p>
<p data-word-paragraph="317">[16] Geohash grid aggregation: https://bit.ly/3kKl4e6<br>
[16] 地理杂混网格聚合：https://bit.ly/3kKl4e6</p>
<p data-word-paragraph="318">[17] Geohash: https://www.movable-type.co.uk/scripts/geohash.html<br>
[17] Geohash：https://www.movable-type.co.uk/scripts/geohash.html</p>
<p data-word-paragraph="319">[18] Quadtree: https://en.wikipedia.org/wiki/Quadtree<br>
[18] 四叉树：https://en.wikipedia.org/wiki/Quadtree</p>
<p data-word-paragraph="320">[19] How many leaves has a quadtree:<br>
[19] 四叉树有多少叶子：<br>
https://stackoverflow.com/questions/35976444/how-many-leaves-has-a-quadtree</p>
<p data-word-paragraph="321">[20] Blue green deployment: https://martinfowler.com/bliki/BlueGreenDeployment.html<br>
[20] 蓝绿色部署：https://martinfowler.com/bliki/BlueGreenDeployment.html</p>
<p data-word-paragraph="322">[21] Yext: Maps and Location Support:<br>
[21] Yext：地图与位置支持：<br>
https://www.yext.com/platform/features/maps-and-location-support</p>
<p data-word-paragraph="323">[22] S2: http://s2geometry.io/<br>
[22] 第二季：http://s2geometry.io/</p>
<p data-word-paragraph="324">[23] Hilbert curve: https://en.wikipedia.org/wiki/Hilbert_curve<br>
[23] 希尔伯特曲线：https://en.wikipedia.org/wiki/Hilbert_curve</p>
<p data-word-paragraph="325">[24] Hilbert mapping: http://bit-player.org/extras/hilbert/hilbert-mapping.html<br>
[24] 希尔伯特测绘：http://bit-player.org/extras/hilbert/hilbert-mapping.html</p>
<p data-word-paragraph="326">[25] Geo-fence: https://en.wikipedia.org/wiki/Geo-fence<br>
[25] 地理围栏：https://en.wikipedia.org/wiki/Geo-fence</p>
<p data-word-paragraph="327">[26] Region cover: http://s2geometry.io/devguide/s2cell_hierarchy<br>
[26] 区域覆盖：http://s2geometry.io/devguide/s2cell_hierarchy</p>
<p data-word-paragraph="328">[27] Bing map: https://bit.ly/30ytSfG<br>
[27] Bing 地图：https://bit.ly/30ytSfG</p>
<p data-word-paragraph="329">[28] MongoDB: https://docs.mongodb.com/manual/tutorial/build-a-2d-index/<br>
[28] MongoDB：https://docs.mongodb.com/manual/tutorial/build-a-2d-index/</p>
<p data-word-paragraph="330">[29] Geospatial Indexing: The 10 Million QPS Redis Architecture Powering Lyft:<br>
[29] 地理空间索引：驱动 Lyft 的 1000 万 QPS Redis 架构：<br>
https://www.youtube.com/watch?v=cSFWlF96Sds&amp;t=2155s</p>
<p data-word-paragraph="331">[30] Geo Shape Type:  [30] 几何形状类型：<br>
https://www.elastic.co/guide/en/elasticsearch/reference/1.6/mapping-geo-shape-type.html</p>
<p data-word-paragraph="332">[31] Geosharded Recommendations Part 1: Sharding Approach:<br>
[31] 地理分割建议第一部分：分片方法：<br>
https://medium.com/tinder-engineering/geosharded-recommendations-part-1-sharding-approach-d5d54e0ec77a</p>
<p data-word-paragraph="333">[32] Get the last known location:<br>
[32] 获取最后已知位置：<br>
https://developer.android.com/training/location/retrieve-current#Challenges</p>
</div>

## 附近有哪些地方 {#part-1}

附近地点搜索服务（Proximity Service）用于发现周围的餐馆、酒店等场所。以 Yelp [\[1\]](#ref-1) 为例，用户输入想找的地点，列表展示匹配的商家，地图标出它们的位置。

**图 16-1.** 按距离筛选附近商家，列表与地图标记一一对应

![按距离筛选附近商家，列表与地图标记一一对应](/design-notes/cases/ch16/fig-16-1.svg)

## 第一步　理解问题并确定设计范围 {#part-2}

Yelp 有很多功能，一场面试只能处理其中一部分。

**候选人**　用户可以指定半径吗？商家太少时自动扩大范围吗？  
**面试官**　先只考虑给定半径以内的商家，有时间再讨论扩大范围。

**候选人**　最大半径按 20 公里估算可以吗？  
**面试官**　可以。

**候选人**　界面能切换半径吗？  
**面试官**　有 0.5、1、2、5、20 公里五档。

**候选人**　谁能增删改商家信息，需要实时反映吗？  
**面试官**　商家自行管理。事先约定新增和更新次日生效。

**候选人**　用户移动时要不断刷新结果吗？  
**面试官**　假设移动速度较慢，不必持续刷新。

主要功能是根据经纬度与半径查附近商家，支持商户增删改信息，并让消费者查看详情。附近查询应当延迟低，人口稠密地区高峰期仍能使用。位置属于敏感数据，设计基于位置的服务（LBS）时还要考虑 GDPR [\[4\]](#ref-4)、CCPA [\[5\]](#ref-5) 等隐私法规。

### 粗略估算 {#part-3}

假设有一亿日活用户，数据库收录两亿家商户。

**表 16-1.** 估算附近搜索的平均请求量

| 计算搜索 QPS |
| :--- |
| 一天有 86,400 秒，原文为了心算取 10⁵ 秒。每人每天搜索 5 次，平均 QPS 约为 1 亿 × 5 ÷ 10⁵ = 5,000。 |

## 第二步　提出总体设计并达成共识 {#part-4}

### API 设计 {#part-5}

简化的 REST 接口 `GET /v1/search/near` 返回符合条件的商家。实际应用通常要分页 [\[6\]](#ref-6)，这里先省略分页参数。

**表 16-2.** 搜索附近商家的请求参数

| 字段 | 说明 | 类型 |
| :--- | :--- | :--- |
| latitude | 当前位置的纬度 | decimal |
| longitude | 当前位置的经度 | decimal |
| radius | 可选，默认 5,000 米，约 3 英里 | int |

响应包括结果总数和商家对象列表。

```text
{ "total": 10, "businesses": [{business object}] }
```

商家对象提供展示搜索结果所需的数据。详情页还可能需要更多属性。相应的接口如下。

**表 16-3.** 商家信息接口

| API | 作用 |
| :--- | :--- |
| GET /v1/businesses/{:id} | 查看商家详情 |
| POST /v1/businesses | 新增商家 |
| PUT /v1/businesses/{:id} | 修改商家 |
| DELETE /v1/businesses/{:id} | 删除商家 |

可以参照 Google Places API [\[7\]](#ref-7) 和 Yelp Reservation API [\[8\]](#ref-8)。

### 数据模型和服务架构 {#part-6}

搜索与查详情远比商家录入、修改和删除频繁。可以选择 MySQL 等关系数据库。商家表以 business_id 为主键，保存详细属性。地理空间索引表负责高效找到位置匹配的 ID。

**图 16-2.** 负载均衡器按路径分发请求，位置服务读副本，商家服务向主库写入

![负载均衡器按路径分发请求，位置服务读副本，商家服务向主库写入](/design-notes/cases/ch16/fig-16-2.svg)

对外提供统一 DNS 入口。负载均衡器按请求路径把流量交给不同服务。LBS 只读，人口稠密地区和用餐高峰的 QPS 很高。商家服务既处理低频的商户写操作，也处理高频详情查询。

主库接收写请求，数据随后复制到多个读副本。复制延迟可能带来短暂不一致，但本题允许次日生效。两个服务都无状态，用餐高峰可以增加实例，夜间再减少。还可以跨区域和可用区部署 [\[9\]](#ref-9)。

## 怎样找到附近商家 {#part-7}

现实系统可以用 Redis 的 Geohash [\[10\]](#ref-10) 或带 PostGIS 扩展的 PostgreSQL [\[11\]](#ref-11)。面试时要说明为什么需要地理空间索引、它如何缩小查找范围，以及有哪些限制。

### 方案一　二维范围搜索 {#part-8}

以用户为中心画一个给定半径的圆，查找其中的商家。下面的地图按原文采用的 Stamen [\[2\]](#ref-2) 与 OpenStreetMap [\[3\]](#ref-3) 示例简化绘制。

**图 16-3.** 圆心是用户位置，圆内的点是距离符合条件的商家

![圆心是用户位置，圆内的点是距离符合条件的商家](/design-notes/cases/ch16/fig-16-3.svg)

先用两个坐标范围表达查询，原文采用如下伪 SQL。

```sql
SELECT business_id, latitude, longitude
FROM business
WHERE latitude BETWEEN :my_lat - :radius AND :my_lat + :radius
  AND longitude BETWEEN :my_long - :radius AND :my_long + :radius
```

没有合适索引时需要扫描全表。分别给经度和纬度建普通索引，也可能各自返回很大一片带状区域，然后才能求交集。

**图 16-4.** 纬度带和经度带各包含大量候选，交集只是其中一小部分

![纬度带和经度带各包含大量候选，交集只是其中一小部分](/design-notes/cases/ch16/fig-16-4.svg)

> **译注**　这段伪 SQL 表达的是矩形粗筛。实际经纬度和米的单位不同，最后还要计算距离才能判断是否在圆内。

空间索引大致包括两类。哈希方法有均匀网格、Geohash 和 Cartesian tiers [\[12\]](#ref-12)。树形方法包括四叉树、Google S2 和 R 树 [\[13\]](#ref-13)。共同思路是把地图分成小区域，再确定搜索区域覆盖哪些单元。

**图 16-5.** 原文列出的两类空间索引方法

![原文列出的两类空间索引方法](/design-notes/cases/ch16/fig-16-5.svg)

**表 16-4.** 面试讨论范围

| 提示 |
| :--- |
| 一般无需解释每一种索引的内部实现，但需要说明索引为何必要、基本原理和局限。 |

### 方案二　均匀划分网格 {#part-9}

把世界划成大小相近的网格 [\[14\]](#ref-14)。一个商家属于一个网格，搜索时查给定位置及周边网格即可。

**图 16-6.** 在经纬坐标系中划分规则网格

![在经纬坐标系中划分规则网格](/design-notes/cases/ch16/fig-16-6.svg)

问题在于商家分布并不均匀。纽约市中心的网格可能包含大量商家，其他地区的网格可能几乎为空。

### 方案三　Geohash {#part-10}

Geohash 把二维经纬度编码成一维字符串。先用本初子午线和赤道把地球划为四个象限。

**图 16-7.** 先写经度位，再写纬度位，得到四个二进制象限

![先写经度位，再写纬度位，得到四个二进制象限](/design-notes/cases/ch16/fig-16-7.svg)

纬度在南半球记 0，北半球记 1。经度在西半球记 0，东半球记 1。继续将每格细分为四格，交替使用经度和纬度位，直到达到目标精度。

**图 16-8.** 西北象限继续细分，原有前缀保持不变

![西北象限继续细分，原有前缀保持不变](/design-notes/cases/ch16/fig-16-8.svg)

Geohash 通常用 Base32 表示 [\[15\]](#ref-15)。以下是长度为 6 的两个示例。

```text
Google 总部    01001 10110 01001 10000 11011 11010 → 9q9hvu
Facebook 总部  01001 10110 01001 10001 10000 10111 → 9q9jhr
```

原文给出 12 级精度 [\[16\]](#ref-16)。编码越长，覆盖的区域越小。

**表 16-5.** 各级 Geohash 网格的参考宽度与高度

| 长度 | 宽 × 高 |
| :--- | :--- |
| 1 | 5,009.4 km × 4,992.6 km |
| 2 | 1,252.3 km × 624.1 km |
| 3 | 156.5 km × 156 km |
| 4 | 39.1 km × 19.5 km |
| 5 | 4.9 km × 4.9 km |
| 6 | 1.2 km × 609.4 m |
| 7 | 152.9 m × 152.4 m |
| 8 | 38.2 m × 19 m |
| 9 | 4.8 m × 4.8 m |
| 10 | 1.2 m × 59.5 cm |
| 11 | 14.9 cm × 14.9 cm |
| 12 | 3.7 cm × 1.9 cm |

选择精度时，希望用尽可能小的一组网格覆盖用户指定的圆。原文给出的半径和长度如下。

**表 16-6.** 搜索半径与 Geohash 长度示例

| 半径 | 长度 |
| :--- | :--- |
| 0.5 km | 6 |
| 1 km | 5 |
| 2 km | 5 |
| 5 km | 4 |
| 20 km | 4 |

### 两类边界问题 {#part-11}

较长的共享前缀表示两个位置落在同一较小区域。

**图 16-9.** 九个网格共享 9q8zn 前缀

![九个网格共享 9q8zn 前缀](/design-notes/cases/ch16/fig-16-9.svg)

反过来却未必成立。相近地点可能跨过赤道或本初子午线。例如法国 La Roche-Chalais 的编码为 u000，Pomerol 为 ezzz。两地距离仅约 30 公里，却没有相同的起始字符 [\[17\]](#ref-17)。

**图 16-10.** 相距约 30 公里的两地，编码没有公共前缀

![相距约 30 公里的两地，编码没有公共前缀](/design-notes/cases/ch16/fig-16-10.svg)

因此下面的单前缀查询可能漏掉附近的商家。

```sql
SELECT * FROM geohash_index WHERE geohash LIKE '9q8zn%'
```

即使两个位置有很长的共同前缀，最终也可能落在不同的格子里。

**图 16-11.** 两个点紧靠同一条边界，却属于上下两个网格

![两个点紧靠同一条边界，却属于上下两个网格](/design-notes/cases/ch16/fig-16-11.svg)

常见做法是把当前格和周围八个格子一起纳入候选。若商家仍不够，可以严格遵守半径，只返回已有结果。若允许扩展搜索范围，也可去掉末尾字符，改用更粗一级的 Geohash，再重复查询。

**图 16-12.** 缩短前缀后，候选网格覆盖的范围逐步扩大

![缩短前缀后，候选网格覆盖的范围逐步扩大](/design-notes/cases/ch16/fig-16-12.svg)

> **译注**　邻接九格是一种候选策略。能否完整覆盖搜索圆取决于纬度、格子实际尺寸和用户在格内的位置，尤其要核查 20 公里一档。必要时要覆盖更多相交网格。

### 方案四　四叉树 {#part-12}

四叉树 [\[18\]](#ref-18) 递归地把二维空间分成四个象限，直到满足停止条件。例如每个网格最多放 100 家商户。这个阈值可以按业务调整。这里每台 LBS 服务器启动时在内存中建树，数据库仍然负责持久存储。

**图 16-13.** 两亿家商户所在的空间先分成四份，密集区域继续细分

![两亿家商户所在的空间先分成四份，密集区域继续细分](/design-notes/cases/ch16/fig-16-13.svg)

**图 16-14.** 沿一条分支展开，方框代表叶节点，圆形代表内部节点

![沿一条分支展开，方框代表叶节点，圆形代表内部节点](/design-notes/cases/ch16/fig-16-14.svg)

```java
public void buildQuadtree(TreeNode node) {
    if (countNumberOfBusinessesInCurrentGrid(node) > 100) {
        node.subdivide();
        for (TreeNode child : node.getChildren()) {
            buildQuadtree(child);
        }
    }
}
```

建树需要知道网格内有多少商家，但这个数量不一定要作为字段长期保存。先估算节点数据。

**表 16-7.** 叶节点的空间

| 内容 | 大小 |
| :--- | :--- |
| 左上角与右下角坐标 | 4 × 8 = 32 字节 |
| 商家 ID 列表 | 最多 100 × 8 = 800 字节 |
| 合计 | 832 字节 |

**表 16-8.** 内部节点的空间

| 内容 | 大小 |
| :--- | :--- |
| 两个角的坐标 | 4 × 8 = 32 字节 |
| 四个子节点的指针 | 4 × 8 = 32 字节 |
| 合计 | 64 字节 |

若每个叶子约有 100 个 ID，叶节点约为 2 亿除以 100，即 200 万。内部节点约为叶节点数的三分之一 [\[19\]](#ref-19)，约 67 万。原文估算为 `200 万 × 832 + 67 万 × 64 ≈ 1.71 GB`。

> **译注**　英文写的是 0.67 million，即约 67 万。这是按叶节点接近满载估算的量级，实际内存还取决于填充率和实现开销。

按原文假设，构建成本约为 `(N/100) × log₂(N/100)`，N 为商家数。两亿家可能需要几分钟。查询时从根走到包含搜索中心的叶子，再按需要扩展到相邻网格，直到有足够候选。

### 四叉树的运维 {#part-13}

启动建树期间服务器不能接流量，宜小批量滚动发布。也可以蓝绿部署 [\[20\]](#ref-20)，但整组新机器同时加载两亿条商家信息会压迫数据库。增删商家后可在集群内分批重建，短时间内不同实例可能提供不同版本。次日生效的约定允许夜间重建，也要防止大量缓存同时失效。实时更新树则会增加并发维护的复杂度。

Yext [\[21\]](#ref-21) 展示了丹佛一带的网格。市中心细分得密，外围单元更大。

**图 16-15.** 丹佛案例的示意重绘，密集区域对应更小的网格

![丹佛案例的示意重绘，密集区域对应更小的网格](/design-notes/cases/ch16/fig-16-15.svg)

### 方案五　Google S2 {#part-14}

Google S2 几何库 [\[22\]](#ref-22) 借助希尔伯特曲线 [\[23\]](#ref-23) 将球面位置映射为一维索引。曲线上相邻的位置保留空间局部性，便于缩小查找范围。可通过交互示例 [\[24\]](#ref-24) 观察曲线。

**图 16-16.** 希尔伯特曲线将网格按连续路径连接起来

![希尔伯特曲线将网格按连续路径连接起来](/design-notes/cases/ch16/fig-16-16.svg)

S2 能以不同层级的单元覆盖不规则区域，适合地理围栏。围栏是围绕现实区域的虚拟边界 [\[25\]](#ref-25)，可以围绕某个点按半径划出，也可以采用学区、社区等已有边界。

**图 16-17.** 用多边形表示关注区域的地理围栏

![用多边形表示关注区域的地理围栏](/design-notes/cases/ch16/fig-16-17.svg)

可以根据用户是否处于区域内触发通知。S2 的区域覆盖算法 [\[26\]](#ref-26) 允许指定最低层级、最高层级和最大单元数，比固定精度更灵活。

### 如何取舍 {#part-15}

**表 16-9.** 原文列举的空间索引实践

| 索引 | 使用示例 |
| :--- | :--- |
| Geohash | Bing Maps [\[27\]](#ref-27)、Redis [\[10\]](#ref-10)、MongoDB [\[28\]](#ref-28)、Lyft [\[29\]](#ref-29) |
| 四叉树 | Yext [\[21\]](#ref-21) |
| Geohash 与四叉树 | Elasticsearch [\[30\]](#ref-30) |
| S2 | Google Maps、Tinder [\[31\]](#ref-31) |

面试时，Geohash 和四叉树更容易讲清楚。Geohash 不需要建树，适合按半径查找。给定精度后不能根据商户密度自动拆格，但更新简单，删除一个商家只需移除相应记录。

**图 16-18.** 从网格 9q8zn 中删除编号为 8 的商家

![从网格 9q8zn 中删除编号为 8 的商家](/design-notes/cases/ch16/fig-16-18.svg)

四叉树实现更复杂，却能按密度改变网格大小，也适合查找最近的 k 个地点。例如旅途中油快用完了，要找最近的 k 个加油站，即使它们超出固定半径也有价值。删除商家时可能需要更新从根到目标叶子的路径。

**图 16-19.** 四叉树更新沿目标分支定位到保存商家 ID 的叶节点

![四叉树更新沿目标分支定位到保存商家 ID 的叶节点](/design-notes/cases/ch16/fig-16-19.svg)

## 第三步　深入设计 {#part-16}

### 扩展数据库 {#part-17}

商家详情体积可能超过单机容量，可以按 business_id 分片。空间索引则选用 Geohash。对于同格多家商户，一种存法是一格一行，business_ids 为 JSON 数组。另一种是一家一行，以 `(geohash, business_id)` 为复合键。

**表 16-10.** 同一网格的多个商家分别占一行

| geohash | business_id |
| :--- | :--- |
| 32feac | 343 |
| 32feac | 347 |
| f3lcad | 112 |
| f3lcad | 113 |

数组方式要读出列表、修改、再写回，并发时还要协调。复合键方案可以直接插入或删除一行，因此选第二种。

先看索引本身多大，再决定是否分片。前面的树约为 1.71 GB，原文估计 Geohash 索引的量级相近，可放入单机工作集。如果 CPU 或网络无法处理全部读取，优先增加读副本。分片要求应用增加路由逻辑，数据能装下时未必值得。

### 是否需要缓存 {#part-18}

读多、数据集相对小，数据库本身可能已在内存中保存工作集。读副本也能增加吞吐。是否再加缓存，应根据基准测试和成本分析决定。

直接用经纬度当缓存键，手机定位误差 [\[32\]](#ref-32) 和用户小幅移动都会造成键变化，即使附近结果几乎没变。使用 Geohash 可以让同一格里的查询复用候选数据。

**表 16-11.** 两种缓存各自的键与值

| 键 | 值 |
| :--- | :--- |
| geohash | 该网格内的商家 ID 列表 |
| business_id | 展示商家所需的完整对象 |

缓存未命中时，执行前缀查询并把结果放入 Redis。

```sql
SELECT business_id FROM geohash_index
WHERE geohash LIKE '9q8zn%'
```

```java
public List<String> getNearbyBusinessIds(String geohash) {
    String cacheKey = hash(geohash);
    List<String> ids = Cache.get(cacheKey);
    if (ids == null) {
        ids = queryByPrefix(geohash);
        Cache.set(cacheKey, ids);
    }
    return ids;
}
```

商家新增、修改或删除后，更新数据库并使相应缓存失效。也可按本章的业务约定，在夜间批量刷新。

针对不同半径，在 Redis 中缓存长度 4、5 和 6 三个层级。每个商家在每一层只属于一个网格。按 8 字节一个 ID、两亿家商户、三种精度计算，值约为 4.8 GB。忽略键及其他开销，原文按约 5 GB 估算。单机能容纳这批 ID，但为可用性与跨洲访问延迟，可以在不同地区分别部署一份。详情缓存另用 business_id 映射到商家对象。

> **译注**　原文缓存段落中的精度顺序和前面的半径表不一致。这里按表和最后的查询示例理解，500 米对应长度 6，1、2 公里对应 5，5、20 公里对应 4。

### 区域、可用区与结果筛选 {#part-19}

多区域和多可用区部署可让美国西部用户访问当地机房，也可以按日本、韩国等地区的实际密度分配容量。部分国家要求数据在当地使用和保存，部署时要遵守相关规定。

**图 16-20.** 近端访问与跨洲访问的延迟示例

![近端访问与跨洲访问的延迟示例](/design-notes/cases/ch16/fig-16-20.svg)

怎样只找正在营业的餐厅？经过空间索引筛选，候选数量已经大幅缩小。只要商家表中有营业时间和类型，补齐商家对象后再按条件过滤即可。

### 最终架构 {#part-20}

**图 16-21.** 附近查询读两类 Redis 缓存，商家服务维护详情和数据库

![附近查询读两类 Redis 缓存，商家服务维护详情和数据库](/design-notes/cases/ch16/fig-16-21.svg)

假设用户在 Yelp 上查找 500 米内的餐厅。客户端提交位置和半径，负载均衡器转给 LBS。选用长度 6，计算当前格和八个邻格。并行读取各格的商家 ID，再批量查询商家信息缓存。计算用户与各商家的距离，过滤并排序，最后返回客户端。

查看商家详情时，商家服务先查详情缓存，未命中才读数据库并回填。新增、更新和删除走单独的商家 API。新增和修改次日生效，因此可用夜间任务刷新缓存。

## 第四步　总结 {#part-21}

本章从二维范围查找讲到均匀网格、Geohash、四叉树和 S2。选择合适的索引后，还要结合数据量决定是否分片，区分候选和详情缓存，并通过多区域部署降低延迟、提高可用性和满足隐私要求。

**图 16-22.** 从需求、索引选型到分布式部署的章节概要

![从需求、索引选型到分布式部署的章节概要](/design-notes/cases/ch16/fig-16-22.svg)

## 参考资料 {#references}

**[1]** [Yelp](https://www.yelp.com/)
{#ref-1 .case-source}

**[2]** [Map tiles by Stamen Design](http://maps.stamen.com/)
{#ref-2 .case-source}

**[3]** [OpenStreetMap](https://www.openstreetmap.org)
{#ref-3 .case-source}

**[4]** [GDPR](https://en.wikipedia.org/wiki/General_Data_Protection_Regulation)
{#ref-4 .case-source}

**[5]** [CCPA](https://en.wikipedia.org/wiki/California_Consumer_Privacy_Act)
{#ref-5 .case-source}

**[6]** [Pagination in the REST API](https://developer.atlassian.com/server/confluence/pagination-in-the-rest-api/)
{#ref-6 .case-source}

**[7]** [Google places API](https://developers.google.com/maps/documentation/places/web-service/search)
{#ref-7 .case-source}

**[8]** [Yelp reservation API](https://docs.developer.yelp.com/docs/reservation)
{#ref-8 .case-source}

**[9]** [Regions and Zones](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html)
{#ref-9 .case-source}

**[10]** [Redis GEOHASH](https://redis.io/commands/GEOHASH)
{#ref-10 .case-source}

**[11]** [POSTGIS](https://postgis.net/)
{#ref-11 .case-source}

**[12]** [Cartesian tiers](http://www.nsshutdown.com/projects/lucene/whitepaper/locallucene_v2.html)
{#ref-12 .case-source}

**[13]** [R-tree](https://en.wikipedia.org/wiki/R-tree)
{#ref-13 .case-source}

**[14]** [Global map in a Geographic Coordinate Reference System](https://bit.ly/3DsjAwg)
{#ref-14 .case-source}

**[15]** [Base32](https://en.wikipedia.org/wiki/Base32)
{#ref-15 .case-source}

**[16]** [Geohash grid aggregation](https://bit.ly/3kKl4e6)
{#ref-16 .case-source}

**[17]** [Geohash](https://www.movable-type.co.uk/scripts/geohash.html)
{#ref-17 .case-source}

**[18]** [Quadtree](https://en.wikipedia.org/wiki/Quadtree)
{#ref-18 .case-source}

**[19]** [How many leaves has a quadtree](https://stackoverflow.com/questions/35976444/how-many-leaves-has-a-quadtree)
{#ref-19 .case-source}

**[20]** [Blue green deployment](https://martinfowler.com/bliki/BlueGreenDeployment.html)
{#ref-20 .case-source}

**[21]** [Yext: Maps and Location Support](https://www.yext.com/platform/features/maps-and-location-support)
{#ref-21 .case-source}

**[22]** [S2](http://s2geometry.io/)
{#ref-22 .case-source}

**[23]** [Hilbert curve](https://en.wikipedia.org/wiki/Hilbert_curve)
{#ref-23 .case-source}

**[24]** [Hilbert mapping](http://bit-player.org/extras/hilbert/hilbert-mapping.html)
{#ref-24 .case-source}

**[25]** [Geo-fence](https://en.wikipedia.org/wiki/Geo-fence)
{#ref-25 .case-source}

**[26]** [Region cover](http://s2geometry.io/devguide/s2cell_hierarchy)
{#ref-26 .case-source}

**[27]** [Bing map](https://bit.ly/30ytSfG)
{#ref-27 .case-source}

**[28]** [MongoDB](https://docs.mongodb.com/manual/tutorial/build-a-2d-index/)
{#ref-28 .case-source}

**[29]** [Geospatial Indexing: The 10 Million QPS Redis Architecture Powering Lyft](https://www.youtube.com/watch?v=cSFWlF96Sds&t=2155s)
{#ref-29 .case-source}

**[30]** [Geo Shape Type](https://www.elastic.co/guide/en/elasticsearch/reference/1.6/mapping-geo-shape-type.html)
{#ref-30 .case-source}

**[31]** [Geosharded Recommendations Part 1: Sharding Approach](https://medium.com/tinder-engineering/geosharded-recommendations-part-1-sharding-approach-d5d54e0ec77a)
{#ref-31 .case-source}

**[32]** [Get the last known location](https://developer.android.com/training/location/retrieve-current#Challenges)
{#ref-32 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>位置与范围 · 5 组</summary>
  <div><ul>
<li><strong>LBS</strong>　根据地理位置提供服务的系统。</li>
<li><strong>经纬度</strong>　用两个角度描述地球上的位置。</li>
<li><strong>半径</strong>　从查询中心到允许边界的距离。</li>
<li><strong>地理围栏</strong>　在真实地图上划出的虚拟边界。</li>
<li><strong>Yelp</strong>　提供本地商家搜索与评价的服务。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>空间索引 · 6 组</summary>
  <div><ul>
<li><strong>Geohash</strong>　把经纬度逐层划分并编码为字符串。</li>
<li><strong>Base32</strong>　用 32 个字符表示编码结果。</li>
<li><strong>四叉树</strong>　把一个区域递归分成四个子区域的树。</li>
<li><strong>叶节点</strong>　不再向下划分、直接保存商家 ID 的节点。</li>
<li><strong>S2</strong>　使用分层单元组织球面位置的几何库。</li>
<li><strong>希尔伯特曲线</strong>　按连续次序穿过二维网格的空间填充曲线。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>存储和发布 · 6 组</summary>
  <div><ul>
<li><strong>复合键</strong>　用多个字段共同标识一行记录。</li>
<li><strong>只读副本</strong>　接收主库复制的数据，承担查询请求。</li>
<li><strong>工作集</strong>　一段时间里系统经常访问的数据。</li>
<li><strong>滚动发布</strong>　每次更新一部分机器。</li>
<li><strong>蓝绿部署</strong>　准备新旧两套环境后切换流量。</li>
<li><strong>可用区</strong>　同一区域中的独立部署位置。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>隐私与数据来源 · 3 组</summary>
  <div><ul>
<li><strong>GDPR</strong>　欧盟《通用数据保护条例》。</li>
<li><strong>CCPA</strong>　《加州消费者隐私法》。</li>
<li><strong>OpenStreetMap</strong>　原文地图所使用的开放地理数据来源。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

查找附近商家时，需要把二维位置转成能高效检索的候选范围，再按真实距离筛选。Geohash、四叉树和 S2 各有不同的分区与更新代价。本章选择 Geohash，把网格中的商家 ID 与商家详情分开缓存，并允许商家信息次日生效。区域部署还要考虑访问延迟、峰值流量与位置隐私。

## 三、按原文顺序梳理的 50 个知识点 {#study-points}

### 附近有哪些地方 {#study-part-1}

[回看译文](#part-1) · [图 16-1](#fig-16-1)
{.study-source}

1. *核心* **查询输入**　用户位置和搜索半径共同确定搜索区域。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **空间范围**　只返回指定半径内的商家。
3. *核心* **更新要求**　新增和修改可以次日生效。
4. *支撑* **移动假设**　用户缓慢移动时不持续刷新。
5. *支撑* **隐私**　位置数据的存储与使用受当地规则约束。

### 粗略估算 {#study-part-3}

[回看译文](#part-3) · [表 16-1](#tbl-16-1)
{.study-source}

6. *支撑* **估算口径**　将每天秒数取整到十万，得到每秒约五千次搜索。

### API 设计 {#study-part-5}

[回看译文](#part-5) · [表 16-2](#tbl-16-2) · [表 16-3](#tbl-16-3)
{.study-source}

7. *核心* **职责划分**　附近搜索与商家详情、管理接口分开。
8. *支撑* **默认半径**　未填写 radius 时默认五千米。
9. *支撑* **结果对象**　列表页和详情页所需字段可能不同。

### 数据模型和服务架构 {#study-part-6}

[回看译文](#part-6) · [图 16-2](#fig-16-2)
{.study-source}

10. *核心* **读多写少**　将详情与空间索引分开组织。
11. *核心* **主从分工**　主库写入，多个副本分担读取。
12. *支撑* **扩缩容**　两个无状态服务可按高峰独立加机器。
13. *支撑* **复制延迟**　次日生效的约定容许短时旧数据。

### 方案一　二维范围搜索 {#study-part-8}

[回看译文](#part-8) · [图 16-3](#fig-16-3) · [图 16-4](#fig-16-4) · [图 16-5](#fig-16-5) · [表 16-4](#tbl-16-4)
{.study-source}

14. *核心* **双范围查询**　两个独立范围都可能选中大量记录。
15. *核心* **空间索引**　用小区域缩小需要检查的数据集合。
16. *支撑* **最终判断**　矩形粗筛后还需验证真实距离。

### 方案二　均匀划分网格 {#study-part-9}

[回看译文](#part-9) · [图 16-6](#fig-16-6)
{.study-source}

17. *核心* **分布不均**　网格尺寸相同不代表每格包含相同数量的商家。

### 方案三　Geohash {#study-part-10}

[回看译文](#part-10) · [图 16-7](#fig-16-7) · [图 16-8](#fig-16-8) · [表 16-5](#tbl-16-5) · [表 16-6](#tbl-16-6)
{.study-source}

18. *核心* **交错编码**　经度和纬度的划分结果交替写入。
19. *核心* **编码长度**　增加字符意味着缩小空间单元。
20. *支撑* **精度选择**　搜索半径较小时采用更长的前缀。
21. *背景* **位置示例**　两个总部的编码共享前缀 9q9。

### 两类边界问题 {#study-part-11}

[回看译文](#part-11) · [图 16-9](#fig-16-9) · [图 16-10](#fig-16-10) · [图 16-11](#fig-16-11) · [图 16-12](#fig-16-12)
{.study-source}

22. *核心* **边界遗漏**　距离很近的点可能没有公共前缀。
23. *核心* **相邻单元**　搜索时还要检查周围网格。
24. *支撑* **不足处理**　严守给定半径或按约定扩大范围。

### 方案四　四叉树 {#study-part-12}

[回看译文](#part-12) · [图 16-13](#fig-16-13) · [图 16-14](#fig-16-14) · [表 16-7](#tbl-16-7) · [表 16-8](#tbl-16-8)
{.study-source}

25. *核心* **停止条件**　区域内商家超过阈值才继续划分。
26. *核心* **叶子内容**　保存边界和商家 ID。
27. *核心* **内部节点**　保存边界和子节点指针。
28. *支撑* **查询路径**　从根定位到叶子再搜索邻区。
29. *支撑* **空间量级**　原文按每叶约一百家估算为 1.71 GB。

### 四叉树的运维 {#study-part-13}

[回看译文](#part-13) · [图 16-15](#fig-16-15)
{.study-source}

30. *核心* **冷启动风险**　多个实例同时建树会给数据库造成压力。
31. *支撑* **滚动更新**　只让部分服务器暂时退出服务。
32. *支撑* **夜间刷新**　同时失效的键可能引起集中回源。

### 方案五　Google S2 {#study-part-14}

[回看译文](#part-14) · [图 16-16](#fig-16-16) · [图 16-17](#fig-16-17)
{.study-source}

33. *核心* **一维表示**　利用空间填充曲线组织位置。
34. *核心* **地理围栏**　用虚拟边界描述需要关注的现实区域。
35. *支撑* **区域覆盖**　控制单元层级和数量来平衡精度与成本。

### 如何取舍 {#study-part-15}

[回看译文](#part-15) · [表 16-9](#tbl-16-9) · [图 16-18](#fig-16-18) · [图 16-19](#fig-16-19)
{.study-source}

36. *核心* **查询目标**　指定半径和最近 k 家是两种不同需求。
37. *核心* **更新成本**　固定编码容易更新，自适应树要维护节点结构。

### 扩展数据库 {#study-part-17}

[回看译文](#part-17) · [表 16-10](#tbl-16-10)
{.study-source}

38. *核心* **详情分片**　按 business_id 分散商家记录。
39. *核心* **索引行设计**　用复合键避免整张 ID 列表反复改写。
40. *支撑* **读取扩展**　数据能装下但读取能力不足时先考虑只读副本。

### 是否需要缓存 {#study-part-18}

[回看译文](#part-18) · [表 16-11](#tbl-16-11)
{.study-source}

41. *核心* **缓存键**　相近的坐标可复用同一个格子的商家集合。
42. *核心* **两类缓存**　一类查候选 ID，另一类补全商家对象。
43. *支撑* **内存估算**　三层 ID 列表按原始数据估约 5 GB。
44. *支撑* **更新策略**　商家变化时使相关缓存失效。

### 区域、可用区与结果筛选 {#study-part-19}

[回看译文](#part-19) · [图 16-20](#fig-16-20)
{.study-source}

45. *支撑* **就近服务**　降低跨洲请求延迟。
46. *支撑* **区域容量**　根据当地访问密度调整。
47. *支撑* **属性过滤**　取齐商家详情后筛选营业时间和类别。

### 最终架构 {#study-part-20}

[回看译文](#part-20) · [图 16-21](#fig-16-21)
{.study-source}

48. *核心* **完整搜索**　先定位网格，再取 ID 和详情，按距离筛选排序。
49. *支撑* **并行读取**　同时查询多个邻格以减少等待。
50. *支撑* **详情回填**　未命中时从数据库加载对象。

## 四、逻辑关系 {#relations}

- 两个范围条件 `--因果-->` 候选过多 `--递进-->` 建立空间索引
- 单格查询 `--因果-->` 可能遗漏跨边界地点 `--递进-->` 查邻格
- 固定精度网格 `--对比-->` 按密度调整的四叉树
- 定位误差 `--因果-->` 坐标键频繁改变 `--递进-->` 按网格缓存
- 网格编码 `--递进-->` 商家 ID `--递进-->` 详情对象 `--递进-->` 距离排序
- 次日生效 `--因果-->` 允许夜间刷新

## 五、易混淆点 {#mixups}

1. **越近的地点共享的前缀一定越长吗？** 跨过分界线的相邻地点甚至可能没有共同前缀。
2. **候选网格中的商家全在半径内吗？** 网格和搜索圆形状不同，还要计算距离。
3. **为什么不用经纬度直接当缓存键？** 手机定位的轻微漂移就会制造许多不同的键。
4. **四叉树能直接替代数据库吗？** 本章把它作为启动时构建的内存索引，持久信息仍由数据库保存。
5. **两亿家商户一定要给索引分片吗？** 详情和空间索引的体积与负载不同，要先测工作集、CPU 和带宽。
6. **最近五家和五公里内的商家一样吗？** 前者限制数量，后者限制距离。

## 六、一句话总结 {#takeaway}

先用空间索引缩小候选集，再查详情、计算距离并排序。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
