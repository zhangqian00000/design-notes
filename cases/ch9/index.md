# 第 9 章 · 设计网络爬虫
[ByteByteGo · Design A Web Crawler](https://bytebytego.com/courses/system-design-interview/design-a-web-crawler)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A Web Crawler  设计一个网页爬虫</p>
<p data-word-paragraph="2">In this chapter, we focus on web crawler design: an interesting and classic system design interview question.<br>
在本章中，我们聚焦于网页爬虫设计：一个有趣且经典的系统设计面试问题。</p>
<p data-word-paragraph="3">A web crawler is known as a robot or spider. It is widely used by search engines to discover new or updated content on the web. Content can be a web page, an image, a video, a PDF file, etc. A web crawler starts by collecting a few web pages and then follows links on those pages to collect new content. Figure 1 shows a visual example of the crawl process.<br>
蜘蛛网爬行者被称为机器人或蜘蛛。它被搜索引擎广泛用于发现网络上的新内容或更新内容。内容可以是网页、图片、视频、PDF 文件等。网页爬虫首先收集几个网页，然后点击这些页面上的链接收集新内容。图 1 展示了爬行过程的视觉示例。</p>
<p data-word-paragraph="4">Figure 1  图1</p>
<p data-word-paragraph="5">A crawler is used for many purposes:<br>
爬行车被用于多种用途：</p>
<p data-word-paragraph="6">Search engine indexing: This is the most common use case. A crawler collects web pages to create a local index for search engines. For example, Googlebot is the web crawler behind the Google search engine.<br>
搜索引擎索引：这是最常见的使用场景。爬虫收集网页以创建搜索引擎的本地索引。例如，Googlebot 是谷歌搜索引擎背后的网络爬虫。</p>
<p data-word-paragraph="7">Web archiving: This is the process of collecting information from the web to preserve data for future uses. For instance, many national libraries run crawlers to archive web sites. Notable examples are the US Library of Congress [1] and the EU web archive [2].<br>
网络归档：这是从网络收集信息以保存数据以供未来使用的过程。例如，许多国家图书馆运行爬虫来归档网站。著名的例子包括美国国会图书馆[1]和欧盟网络档案[2]。</p>
<p data-word-paragraph="8">Web mining: The explosive growth of the web presents an unprecedented opportunity for data mining. Web mining helps to discover useful knowledge from the internet. For example, top financial firms use crawlers to download shareholder meetings and annual reports to learn key company initiatives.<br>
网络挖掘：网络的爆炸式增长为数据挖掘带来了前所未有的机遇。网络挖掘有助于从互联网中发现有用的信息。例如，顶级金融公司会使用爬虫下载股东大会和年度报告，以了解公司的关键举措。</p>
<p data-word-paragraph="9">Web monitoring. The crawlers help to monitor copyright and trademark infringements over the Internet. For example, Digimarc [3] utilizes crawlers to discover pirated works and reports.<br>
网络监控。这些爬虫帮助监控互联网上的版权和商标侵权行为。例如，Digimarc [3] 利用爬虫来发现盗版作品和报告。</p>
<p data-word-paragraph="10">The complexity of developing a web crawler depends on the scale we intend to support. It could be either a small school project, which takes only a few hours to complete or a gigantic project that requires continuous improvement from a dedicated engineering team. Thus, we will explore the scale and features to support below.<br>
开发网络爬虫的复杂程度取决于我们打算支持的规模。这既可能是只需几个小时就能完成的小型学校项目，也可能是一个需要专职工程团队持续改进的庞大项目。因此，我们将在下文中探讨规模和需要支持的功能。</p>
<p data-word-paragraph="11">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="12">The basic algorithm of a web crawler is simple:<br>
网页爬虫的基本算法很简单：</p>
<p data-word-paragraph="13">1. Given a set of URLs, download all the web pages addressed by the URLs.<br>
1. 给定一组 URL，下载所有由这些 URL 指向的网页。</p>
<p data-word-paragraph="14">2. Extract URLs from these web pages<br>
2. 从这些网页提取网址</p>
<p data-word-paragraph="15">3. Add new URLs to the list of URLs to be downloaded. Repeat these 3 steps.<br>
3. 将新的 URL 添加到待下载的 URL 列表中。重复这三个步骤。</p>
<p data-word-paragraph="16">Does a web crawler work truly as simple as this basic algorithm? Not exactly. Designing a vastly scalable web crawler is an extremely complex task. It is unlikely for anyone to design a massive web crawler within the interview duration. Before jumping into the design, we must ask questions to understand the requirements and establish design scope:<br>
网页爬虫真的能像这个基本算法一样简单吗？不完全是。设计一个极具可扩展性的网络爬虫是一项极其复杂的任务。在面试期间，几乎不可能有人设计出一个庞大的网络爬虫。在进入设计之前，我们必须提出问题以了解需求并确定设计范围：</p>
<p data-word-paragraph="17">Candidate: What is the main purpose of the crawler? Is it used for search engine indexing, data mining, or something else?<br>
候选人 ：爬虫的主要用途是什么？它被用于搜索引擎索引、数据挖掘，还是别的什么？<br>
Interviewer: Search engine indexing.<br>
采访者 ：搜索引擎索引。</p>
<p data-word-paragraph="18">Candidate: How many web pages does the web crawler collect per month?<br>
候选人 ：爬虫每月收集多少网页？<br>
Interviewer: 1 billion pages.<br>
采访者：10 亿页。</p>
<p data-word-paragraph="19">Candidate: What content types are included? HTML only or other content types such as PDFs and images as well?<br>
候选人 ：包含哪些内容类型？只用 HTML 还是其他内容类型，比如 PDF 和图片？<br>
Interviewer: HTML only.<br>
采访者 ：仅限 HTML。</p>
<p data-word-paragraph="20">Candidate: Shall we consider newly added or edited web pages?<br>
候选人 ：我们是否考虑新增或编辑的网页？<br>
Interviewer: Yes, we should consider the newly added or edited web pages.<br>
采访者 ：是的，我们应该考虑新添加或编辑的网页。</p>
<p data-word-paragraph="21">Candidate: Do we need to store HTML pages crawled from the web?<br>
候选人 ：我们需要存储从网页爬取的 HTML 页面吗？<br>
Interviewer: Yes, up to 5 years<br>
采访者 ：是的，最长可达 5 年</p>
<p data-word-paragraph="22">Candidate: How do we handle web pages with duplicate content?<br>
候选人 ：我们如何处理含有重复内容的网页？<br>
Interviewer: Pages with duplicate content should be ignored.<br>
采访者 ：包含重复内容的页面应被忽略。</p>
<p data-word-paragraph="23">Above are some of the sample questions that you can ask your interviewer. It is important to understand the requirements and clarify ambiguities. Even if you are asked to design a straightforward product like a web crawler, you and your interviewer might not have the same assumptions.<br>
上面是你可以向面试官提问的一些示例问题。理解这些要求并澄清歧义非常重要。即使你被要求设计一个简单的产品，比如一个网页爬虫，你和面试官的假设可能并不相同。</p>
<p data-word-paragraph="24">Beside functionalities to clarify with your interviewer, it is also important to note down the following characteristics of a good web crawler:<br>
除了需要与面试官说明的功能外，还重要的是记下优秀网络爬虫的以下特征：</p>
<p data-word-paragraph="25">Scalability: The web is very large. There are billions of web pages out there. Web crawling should be extremely efficient using parallelization.<br>
可扩展性：网络非常庞大。市面上有数十亿个网页。利用并行技术，网页爬取应该非常高效。</p>
<p data-word-paragraph="26">Robustness: The web is full of traps. Bad HTML, unresponsive servers, crashes, malicious links, etc. are all common. The crawler must handle all those edge cases.<br>
稳健性：网络上充满了陷阱。糟糕的 HTML、服务器响应迟钝、崩溃、恶意链接等等都很常见。爬虫必须处理所有这些边缘情况。</p>
<p data-word-paragraph="27">Politeness: The crawler should not make too many requests to a website within a short time interval.<br>
礼貌：爬虫不应在短时间内对网站发出过多请求。</p>
<p data-word-paragraph="28">Extensibility: The system is flexible so that minimal changes are needed to support new content types. For example, if we want to crawl image files in the future, we should not need to redesign the entire system.<br>
可扩展性：系统灵活，只需最小修改即可支持新内容类型。例如，如果我们将来想爬取图像文件，就不需要重新设计整个系统。</p>
<p data-word-paragraph="29">Back of the envelope estimation<br>
估算到极其有限</p>
<p data-word-paragraph="30">The following estimations are based on many assumptions, and it is important to communicate with the interviewer to be on the same page.<br>
以下估算基于许多假设，与面试官沟通以达成共识非常重要。</p>
<p data-word-paragraph="31">Assume 1 billion web pages are downloaded every month.<br>
假设每个月有10亿个网页被下载。</p>
<p data-word-paragraph="32">QPS: 1,000,000,000 / 30 days / 24 hours / 3600 seconds = ~400 pages per second.<br>
QPS：1,000,000,000 / 30 天 / 24 小时 / 3600 秒 = 每秒 400 ~ 页。</p>
<p data-word-paragraph="33">Peak QPS = 2 * QPS = 800<br>
峰值 QPS = 2 * QPS = 800</p>
<p data-word-paragraph="34">Assume the average web page size is 500k.<br>
假设网页的平均大小为 500k。</p>
<p data-word-paragraph="35">1-billion-page x 500k = 500 TB storage per month. If you are unclear about digital storage units, go through “Power of 2” section in the &quot;Back-of-the-envelope Estimation&quot; chapter again.<br>
10 亿页 x 500k = 每月 500 TB 存储空间。如果你对数字存储单元不清楚，可以再仔细看看“信封背面估算”章节里的“二次幂”部分。</p>
<p data-word-paragraph="36">Assuming data are stored for five years, 500 TB * 12 months * 5 years = 30 PB. A 30 PB storage is needed to store five-year content.<br>
假设数据存储五年，500 TB * 12 个月 * 5 年 = 30 PB。存储五年内容需要 30 PB 的存储空间。</p>
<p data-word-paragraph="37">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="38">Once the requirements are clear, we move on to the high-level design. Inspired by previous studies on web crawling [4] [5], we propose a high-level design as shown in Figure 2.<br>
一旦需求明确，我们就进入高层设计阶段。受以往关于网页爬虫的研究[4][5]启发，我们提出了如图2所示的高级设计方案。</p>
<p data-word-paragraph="39">Figure 2  图2</p>
<p data-word-paragraph="40">First, we explore each design component to understand their functionalities. Then, we examine the crawler workflow step-by-step.<br>
首先，我们会探讨每个设计组件，以了解它们的功能。然后，我们会一步步分析爬虫工作流程。</p>
<p data-word-paragraph="41">Seed URLs  种子 URL</p>
<p data-word-paragraph="42">A web crawler uses seed URLs as a starting point for the crawl process. For example, to crawl all web pages from a university’s website, an intuitive way to select seed URLs is to use the university’s domain name.<br>
网页爬虫以种子 URL 作为爬取过程的起点。例如，要从某所大学的网站上爬取所有网页，选择种子网址的一个直观方法是使用该大学的域名。</p>
<p data-word-paragraph="43">To crawl the entire web, we need to be creative in selecting seed URLs. A good seed URL serves as a good starting point that a crawler can utilize to traverse as many links as possible. The general strategy is to divide the entire URL space into smaller ones. The first proposed approach is based on locality as different countries may have different popular websites. Another way is to choose seed URLs based on topics; for example, we can divide URL space into shopping, sports, healthcare, etc. Seed URL selection is an open-ended question. You are not expected to give the perfect answer. Just think out loud.<br>
要爬取整个网络，我们需要在选择种子 URL 时发挥创造性。一个好的种子 URL 可以作为爬虫尽可能多地遍历链接的良好起点。一般策略是将整个 URL 空间划分为更小的空间。第一种建议的方法基于地区性，因为不同国家可能拥有不同的热门网站。另一种方法是根据主题选择种子 URL;例如，我们可以将 URL 空间划分为购物、体育、医疗保健等。种子 URL 选择是一个开放式问题。你并不被要求给出完美的答案。就大声思考吧。</p>
<p data-word-paragraph="44">URL Frontier</p>
<p data-word-paragraph="45">Most modern web crawlers split the crawl state into two: to be downloaded and already downloaded. The component that stores URLs to be downloaded is called the URL Frontier. You can refer to this as a First-in-First-out (FIFO) queue. For detailed information about the URL Frontier, refer to the deep dive.<br>
大多数现代网页爬虫将爬行状态分为两部分：下载状态和已下载状态。存储要下载 URL 的组件称为 URL Frontier。你可以把这称为先进先出（FIFO）队列。有关 URL 前沿的详细信息，请参阅深度分析。</p>
<p data-word-paragraph="46">HTML Downloader  HTML 下载器</p>
<p data-word-paragraph="47">The HTML downloader downloads web pages from the internet. Those URLs are provided by the URL Frontier.<br>
HTML 下载器会从互联网下载网页。这些 URL 由 URL Frontier 提供。</p>
<p data-word-paragraph="48">DNS Resolver  DNS 解析器</p>
<p data-word-paragraph="49">To download a web page, a URL must be translated into an IP address. The HTML Downloader calls the DNS Resolver to get the corresponding IP address for the URL. For instance, URL www.wikipedia.org is converted to IP address 198.35.26.96 as of 3/5/2019.<br>
要下载网页，必须将 URL 转换为 IP 地址。HTML 下载器调用 DNS 解析器以获取该 URL 的对应 IP 地址。例如，自 2019 年 3 月 5 日起，URL www.wikipedia.org 被转换为 IP 地址 198.35.26.96。</p>
<p data-word-paragraph="50">Content Parser  内容解析器</p>
<p data-word-paragraph="51">After a web page is downloaded, it must be parsed and validated because malformed web pages could provoke problems and waste storage space. Implementing a content parser in a crawl server will slow down the crawling process. Thus, the content parser is a separate component.<br>
网页下载完成后，必须对其进行解析和验证，因为格式不佳的网页可能会引发问题并浪费存储空间。在爬网服务器中实现内容解析器会减慢爬取过程。因此，内容解析器是一个独立组件。</p>
<p data-word-paragraph="52">Content Seen?  看到了内容吗？</p>
<p data-word-paragraph="53">Online research [6] reveals that 29% of the web pages are duplicated contents, which may cause the same content to be stored multiple times. We introduce the “Content Seen?” data structure to eliminate data redundancy and shorten processing time. It helps to detect new content previously stored in the system. To compare two HTML documents, we can compare them character by character. However, this method is slow and time-consuming, especially when billions of web pages are involved. An efficient way to accomplish this task is to compare the hash values of the two web pages [7].<br>
在线研究[6]显示，29%的网页内容是重复的，这可能导致同一内容被多次存储。我们引入了“已见内容？”数据结构，以消除数据冗余并缩短处理时间。它有助于检测系统中此前存储的新内容。要比较两个 HTML 文档，我们可以逐字符比较它们。然而，这种方法既慢又耗时，尤其是在涉及数十亿网页时。完成此项工作的一种高效方法是比较两个网页的哈希值[7]。</p>
<p data-word-paragraph="54">Content Storage  内容存储</p>
<p data-word-paragraph="55">It is a storage system for storing HTML content. The choice of storage system depends on factors such as data type, data size, access frequency, life span, etc. Both disk and memory are used.<br>
它是一种用于存储 HTML 内容的存储系统。存储系统的选择取决于数据类型、数据大小、访问频率、寿命等因素。磁盘和内存同时被使用。</p>
<p data-word-paragraph="56">Most of the content is stored on disk because the data set is too big to fit in memory.<br>
大部分内容存储在磁盘上，因为数据集太大，无法装进内存。</p>
<p data-word-paragraph="57">Popular content is kept in memory to reduce latency.<br>
热门内容会被保留在内存中以降低延迟。</p>
<p data-word-paragraph="58">URL Extractor  URL 提取器</p>
<p data-word-paragraph="59">URL Extractor parses and extracts links from HTML pages. Figure 3 shows an example of a link extraction process. Relative paths are converted to absolute URLs by adding the “https://en.wikipedia.org” prefix.<br>
URL 提取器解析并提取 HTML 页面中的链接。图 3 展示了链路提取过程的一个示例。通过添加 “https://en.wikipedia.org” 前缀，相对路径转换为绝对 URL。</p>
<p data-word-paragraph="60">Figure 3  图3</p>
<p data-word-paragraph="61">URL Filter  URL 过滤器</p>
<p data-word-paragraph="62">The URL filter excludes certain content types, file extensions, error links and URLs in “blacklisted” sites.<br>
URL 过滤器排除了“黑名单”站点中的某些内容类型、文件扩展名、错误链接和 URL。</p>
<p data-word-paragraph="63">URL Seen?  已见的网址？</p>
<p data-word-paragraph="64">“URL Seen?” is a data structure that keeps track of URLs that are visited before or already in the Frontier. “URL Seen?” helps to avoid adding the same URL multiple times as this can increase server load and cause potential infinite loops.<br>
“已见 URL？”是一种数据结构，用于跟踪在前沿地区或已访问的 URL。“URL Seen？”有助于避免重复添加同一个 URL，因为这会增加服务器负载并引发潜在的无限循环。</p>
<p data-word-paragraph="65">Bloom filter and hash table are common techniques to implement the “URL Seen?” component. We will not cover the detailed implementation of the bloom filter and hash table here. For more information, refer to the reference materials [4] [8].<br>
布隆过滤器和哈希表是实现“URL Seen？”组件的常用技术。这里不会详细介绍布隆过滤器和哈希表的具体实现。更多信息请参阅参考材料[4][8]。</p>
<p data-word-paragraph="66">URL Storage  URL 存储</p>
<p data-word-paragraph="67">URL Storage stores already visited URLs.<br>
URL 存储存储已访问过的 URL。</p>
<p data-word-paragraph="68">So far, we have discussed every system component. Next, we put them together to explain the workflow.<br>
到目前为止，我们已经讨论了每一个系统组件。接下来，我们把它们组合起来，解释工作流程。</p>
<p data-word-paragraph="69">Web crawler workflow  Web 爬虫工作流程</p>
<p data-word-paragraph="70">To better explain the workflow step-by-step, sequence numbers are added in the design diagram as shown in Figure 4.<br>
为了更好地分步骤说明工作流程，设计图中添加了序列号，如图4所示。</p>
<p data-word-paragraph="71">Figure 4  图4</p>
<p data-word-paragraph="72">Step 1: Add seed URLs to the URL Frontier<br>
步骤 1：向 URL 前沿添加种子 URL</p>
<p data-word-paragraph="73">Step 2: HTML Downloader fetches a list of URLs from URL Frontier.<br>
步骤 2：HTML Downloader 从 URL Frontier 获取 URL 列表。</p>
<p data-word-paragraph="74">Step 3: HTML Downloader gets IP addresses of URLs from DNS resolver and starts downloading.<br>
步骤 3：HTML 下载器从 DNS 解析器获取 URL 的 IP 地址并开始下载。</p>
<p data-word-paragraph="75">Step 4: Content Parser parses HTML pages and checks if pages are malformed.<br>
步骤 4：内容解析器解析 HTML 页面并检查页面是否格式不佳。</p>
<p data-word-paragraph="76">Step 5: After content is parsed and validated, it is passed to the “Content Seen?” component.<br>
步骤 5：内容解析并验证后，传递给“已见内容”组件。</p>
<p data-word-paragraph="77">Step 6: “Content Seen” component checks if a HTML page is already in the storage.<br>
步骤 6：“已见内容”组件检查 HTML 页面是否已存在于存储中。</p>
<p data-word-paragraph="78">If it is in the storage, this means the same content in a different URL has already been processed. In this case, the HTML page is discarded.<br>
如果它在存储中，这意味着不同 URL 中的相同内容已经被处理过。在这种情况下，HTML 页面会被丢弃。</p>
<p data-word-paragraph="79">If it is not in the storage, the system has not processed the same content before. The content is passed to Link Extractor.<br>
如果不在存储中，说明系统之前未处理过相同内容。内容会传递给链接提取器。</p>
<p data-word-paragraph="80">Step 7: Link extractor extracts links from HTML pages.<br>
步骤 7：链接提取器从 HTML 页面中提取链接。</p>
<p data-word-paragraph="81">Step 8: Extracted links are passed to the URL filter.<br>
步骤 8：提取的链接传递给 URL 过滤器。</p>
<p data-word-paragraph="82">Step 9: After links are filtered, they are passed to the “URL Seen?” component.<br>
步骤 9：链接过滤完成后，会传递给“已见的 URL 组件”。</p>
<p data-word-paragraph="83">Step 10: “URL Seen” component checks if a URL is already in the storage, if yes, it is processed before, and nothing needs to be done.<br>
步骤 10：“URL 已见”组件检查 URL 是否已经在存储中，如果是，则表示之前已处理，无需做任何操作。</p>
<p data-word-paragraph="84">Step 11: If a URL has not been processed before, it is added to the URL Frontier.<br>
步骤 11：如果某个 URL 之前未被处理过，则将其添加到 URL 边界中。</p>
<p data-word-paragraph="85">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="86">Up until now, we have discussed the high-level design. Next, we will discuss the most important building components and techniques in depth:<br>
到目前为止，我们一直在讨论高层设计。接下来，我们将深入讨论最重要的建筑组件和技术：</p>
<p data-word-paragraph="87">Depth-first search (DFS) vs Breadth-first search (BFS)<br>
深度优先搜索（DFS）与广度优先搜索（BFS）</p>
<p data-word-paragraph="88">URL frontier  URL 边界</p>
<p data-word-paragraph="89">HTML Downloader  HTML 下载器</p>
<p data-word-paragraph="90">Robustness  稳健性</p>
<p data-word-paragraph="91">Extensibility  可扩展性</p>
<p data-word-paragraph="92">Detect and avoid problematic content<br>
检测并避免问题内容</p>
<p data-word-paragraph="93">DFS vs BFS  DFS 与 BFS 的比较</p>
<p data-word-paragraph="94">You can think of the web as a directed graph where web pages serve as nodes and hyperlinks (URLs) as edges. The crawl process can be seen as traversing a directed graph from one web page to others. Two common graph traversal algorithms are DFS and BFS. However, DFS is usually not a good choice because the depth of DFS can be very deep.<br>
你可以把网络想象成一个有向图，网页充当节点，而超链接（URL）则是边。爬行过程可以看作是将有向图从一个网页遍历到另一个网页。两种常见的图遍历算法是 DFS 和 BFS。然而，DFS 通常不是个好选择，因为 DFS 的深度可能非常深。</p>
<p data-word-paragraph="95">BFS is commonly used by web crawlers and is implemented by a first-in-first-out (FIFO) queue. In a FIFO queue, URLs are dequeued in the order they are enqueued. However, this implementation has two problems:<br>
BFS 通常被网页爬虫使用，采用先进先出（FIFO）队列实现。在 FIFO 队列中，URL 按其排队顺序被取消排队。然而，这种实现存在两个问题：</p>
<p data-word-paragraph="96">Most links from the same web page are linked back to the same host. In Figure 5, all the links in wikipedia.com are internal links, making the crawler busy processing URLs from the same host (wikipedia.com). When the crawler tries to download web pages in parallel, Wikipedia servers will be flooded with requests. This is considered as “impolite”.<br>
来自同一网页的大多数链接都会被链接回同一个主机。在图 5 中，wikipedia.com 中的所有链接都是内部链接，使爬虫忙于处理来自同一主机（wikipedia.com）的 URL。当爬虫尝试并行下载网页时，维基百科服务器将被大量请求淹没。这被视为“不礼貌”。</p>
<p data-word-paragraph="97">Figure 5  图 5</p>
<p data-word-paragraph="98">Standard BFS does not take the priority of a URL into consideration. The web is large and not every page has the same level of quality and importance. Therefore, we may want to prioritize URLs according to their page ranks, web traffic, update frequency, etc.<br>
标准 BFS 不考虑 URL 的优先级。网络庞大，并非每个页面的质量和重要性都相同。因此，我们可能希望根据 URL 的页面排名、网站流量、更新频率等来排序优先级。</p>
<p data-word-paragraph="99">URL frontier  URL 边界</p>
<p data-word-paragraph="100">URL frontier helps to address these problems. A URL frontier is a data structure that stores URLs to be downloaded. The URL frontier is an important component to ensure politeness, URL prioritization, and freshness. A few noteworthy papers on URL frontier are mentioned in the reference materials [5] [9]. The findings from these papers are as follows:<br>
URL Frontier 有助于解决这些问题。URL 前沿是一种用于存储待下载 URL 的数据结构。URL 前沿是确保礼貌、URL 优先级和新鲜性的重要组成部分。参考资料中提及了几篇关于 URL 前沿的值得注意的论文[5][9]。这些论文的研究结果如下：</p>
<p data-word-paragraph="101">Politeness  礼貌</p>
<p data-word-paragraph="102">Generally, a web crawler should avoid sending too many requests to the same hosting server within a short period. Sending too many requests is considered as “impolite” or even treated as denial-of-service (DOS) attack. For example, without any constraint, the crawler can send thousands of requests every second to the same website. This can overwhelm the web servers.<br>
一般来说，网络爬虫应避免在短时间内向同一托管服务器发送过多请求。发送过多请求被视为“不礼貌”，甚至被视为拒绝服务（DOS）攻击。例如，毫无限制地，爬虫可以每秒向同一网站发送数千个请求。这可能会让网络服务器不堪重负。</p>
<p data-word-paragraph="103">The general idea of enforcing politeness is to download one page at a time from the same host. A delay can be added between two download tasks. The politeness constraint is implemented by maintain a mapping from website hostnames to download (worker) threads. Each downloader thread has a separate FIFO queue and only downloads URLs obtained from that queue. Figure 6 shows the design that manages politeness.<br>
强制礼貌的基本理念是一次从同一主机下载一页。两个下载任务之间可以添加延迟。礼貌约束通过维护从网站主机名到下载（工作）线程的映射来实现。每个下载线程都有独立的 FIFO 队列，只下载从该队列获得的 URL。图 6 展示了管理礼貌的设计。</p>
<p data-word-paragraph="104">Figure 6  图6</p>
<p data-word-paragraph="105">Queue router: It ensures that each queue (b1, b2, … bn) only contains URLs from the same host.<br>
队列路由器：它确保每个队列（b1、b2、...bn）仅包含来自同一主机的 URL。</p>
<p data-word-paragraph="106">Mapping table: It maps each host to a queue.<br>
映射表：它将每个主机映射到队列。</p>
<table class="word-original-table">
<tr>
<td>Host  主持人</td>
<td>Queue  尾巴</td>
</tr>
<tr>
<td>wikipedia.com</td>
<td>b1</td>
</tr>
<tr>
<td>apple.com</td>
<td>b2</td>
</tr>
<tr>
<td>...</td>
<td>...</td>
</tr>
<tr>
<td>nike.com</td>
<td>bn</td>
</tr>
</table>
<p data-word-paragraph="107">Table 1  表1</p>
<p data-word-paragraph="108">FIFO queues b1, b2 to bn: Each queue contains URLs from the same host.<br>
FIFO 队列 b1、b2 到 bn：每个队列包含来自同一主机的 URL。</p>
<p data-word-paragraph="109">Queue selector: Each worker thread is mapped to a FIFO queue, and it only downloads URLs from that queue. The queue selection logic is done by the Queue selector.<br>
队列选择器：每个工作线程都映射到一个 FIFO 队列，并且只从 该队列下载 URL。队列选择逻辑由队列选择器完成。</p>
<p data-word-paragraph="110">Worker thread 1 to N. A worker thread downloads web pages one by one from the same host. A delay can be added between two download tasks.<br>
工作线程 1 到 N。工作线程会从同一主机逐个下载网页。两个下载任务之间可以添加延迟。</p>
<p data-word-paragraph="111">Priority  优先级</p>
<p data-word-paragraph="112">A random post from a discussion forum about Apple products carries very different weight than posts on the Apple home page. Even though they both have the “Apple” keyword, it is sensible for a crawler to crawl the Apple home page first.<br>
一个关于苹果产品的讨论论坛上的随机帖子，其分量与苹果主页上的帖子完全不同。尽管它们都包含“Apple”关键词，但爬虫先爬取苹果主页是合理的。</p>
<p data-word-paragraph="113">We prioritize URLs based on usefulness, which can be measured by PageRank [10], website traffic, update frequency, etc. “Prioritizer” is the component that handles URL prioritization. Refer to the reference materials [5] [10] for in-depth information about this concept.<br>
我们根据有用性来优先排序 URL，这可以通过 PageRank [10]、网站流量、更新频率等来衡量。“Priorityr” 是负责 URL 优先级的组件。有关这一概念的深入信息，请参阅参考资料 [5] [10]。</p>
<p data-word-paragraph="114">Figure 7 shows the design that manages URL priority.<br>
图 7 显示了管理 URL 优先级的设计。</p>
<p data-word-paragraph="115">Figure 7  图7</p>
<p data-word-paragraph="116">Prioritizer: It takes URLs as input and computes the priorities.<br>
优先级：它接收 URL 作为输入并计算优先级。</p>
<p data-word-paragraph="117">Queue f1 to fn: Each queue has an assigned priority. Queues with high priority are selected with higher probability.<br>
队列 f1 到 fn：每个队列都有分配的优先级。优先级高的队列被选中的概率更高。</p>
<p data-word-paragraph="118">Queue selector: Randomly choose a queue with a bias towards queues with higher priority.<br>
队列选择器：随机选择一个偏向优先级更高的队列的队列。</p>
<p data-word-paragraph="119">Figure 8 presents the URL frontier design, and it contains two modules:<br>
图 8 展示了 URL 前沿设计，包含两个模块：</p>
<p data-word-paragraph="120">Front queues: manage prioritization<br>
前列队列：管理优先级</p>
<p data-word-paragraph="121">Back queues: manage politeness<br>
后排队列：管理礼貌</p>
<p data-word-paragraph="122">Figure 8  图8</p>
<p data-word-paragraph="123">Freshness  新鲜度</p>
<p data-word-paragraph="124">Web pages are constantly being added, deleted, and edited. A web crawler must periodically recrawl downloaded pages to keep our data set fresh. Recrawl all the URLs is time-consuming and resource intensive. Few strategies to optimize freshness are listed as follows:<br>
网页不断被添加、删除和编辑。网页爬虫必须定期重新爬取已下载的页面，以保持我们的数据集新鲜。重新爬取所有 URL 既耗时又耗资源。以下列出了几种优化新鲜度的策略：</p>
<p data-word-paragraph="125">Recrawl based on web pages’ update history.<br>
根据网页的更新历史进行重新爬取。</p>
<p data-word-paragraph="126">Prioritize URLs and recrawl important pages first and more frequently.<br>
优先排序 URL，并更频繁地重新抓取重要页面。</p>
<p data-word-paragraph="127">Storage for URL Frontier<br>
用于 URL Frontier 的存储</p>
<p data-word-paragraph="128">In real-world crawl for search engines, the number of URLs in the frontier could be hundreds of millions [4]. Putting everything in memory is neither durable nor scalable. Keeping everything in the disk is undesirable neither because the disk is slow; and it can easily become a bottleneck for the crawl.<br>
在真实的搜索引擎爬取中，前沿地区的 URL 数量可能达到数亿[4]。把所有东西都放进内存既不耐用，也不具备扩展性。把所有东西都放在磁盘里并不理想，也不是因为磁盘太慢;而且这很容易成为爬行的瓶颈。</p>
<p data-word-paragraph="129">We adopted a hybrid approach. The majority of URLs are stored on disk, so the storage space is not a problem. To reduce the cost of reading from the disk and writing to the disk, we maintain buffers in memory for enqueue/dequeue operations. Data in the buffer is periodically written to the disk.<br>
我们采用了混合式教学方法。大多数 URL 存储在磁盘上，因此存储空间不是问题。为了降低从磁盘读取和写入磁盘的成本，我们在内存中保留缓冲区以进行排队/出队列操作。缓冲区中的数据会定期写入磁盘。</p>
<p data-word-paragraph="130">HTML Downloader  HTML 下载器</p>
<p data-word-paragraph="131">The HTML Downloader downloads web pages from the internet using the HTTP protocol. Before discussing the HTML Downloader, we look at Robots Exclusion Protocol first.<br>
HTML 下载器通过 HTTP 协议从互联网下载网页。在讨论 HTML 下载器之前，我们先看看机器人排除协议。</p>
<p data-word-paragraph="132">Robots.txt</p>
<p data-word-paragraph="133">Robots.txt, called Robots Exclusion Protocol, is a standard used by websites to communicate with crawlers. It specifies what pages crawlers are allowed to download. Before attempting to crawl a web site, a crawler should check its corresponding robots.txt first and follow its rules.<br>
Robots.txt，称为机器人排除协议，是网站用来与爬虫通信的标准。它规定了爬虫允许下载哪些页面。在尝试爬取网站之前，爬虫应先检查其对应的 robots.txt 并遵守其规则。</p>
<p data-word-paragraph="134">To avoid repeat downloads of robots.txt file, we cache the results of the file. The file is downloaded and saved to cache periodically. Here is a piece of robots.txt file taken from https://www.amazon.com/robots.txt. Some of the directories like creatorhub are disallowed for Google bot.<br>
为避免文件重复下载，我们会缓存文件的结果 robots.txt。该文件会定期下载并保存到缓存中。这里有一段 robots.txt 文件，取自 https://www.amazon.com/robots.txt。有些目录，比如 creatorhub，是不允许用 Google 机器人的。</p>
<p data-word-paragraph="135">User-agent: Googlebot</p>
<p data-word-paragraph="136">Disallow: /creatorhub/\*</p>
<p data-word-paragraph="137">Disallow: /rss/people/\*/reviews</p>
<p data-word-paragraph="138">Disallow: /gp/pdp/rss/\*/reviews</p>
<p data-word-paragraph="139">Disallow: /gp/cdp/member-reviews/</p>
<p data-word-paragraph="140">Disallow: /gp/aw/cr/</p>
<p data-word-paragraph="141">Besides robots.txt, performance optimization is another important concept we will cover for the HTML downloader.<br>
除了 robots.txt，性能优化也是我们将为 HTML 下载器介绍的另一个重要概念。</p>
<p data-word-paragraph="142">Performance optimization<br>
性能优化</p>
<p data-word-paragraph="143">Below is a list of performance optimizations for HTML downloader.<br>
以下是 HTML 下载器的性能优化列表。</p>
<p data-word-paragraph="144">1. Distributed crawl  1. 分布式爬取</p>
<p data-word-paragraph="145">To achieve high performance, crawl jobs are distributed into multiple servers, and each server runs multiple threads. The URL space is partitioned into smaller pieces; so, each downloader is responsible for a subset of the URLs. Figure 9 shows an example of a distributed crawl.<br>
为了实现高性能，爬取作业被分散到多个服务器，每个服务器运行多个线程。URL 空间被划分为更小的部分;因此，每个下载者对其中一部分 URL 负责。图 9 展示了分布式爬行的一个示例。</p>
<p data-word-paragraph="146">Figure 9  图9</p>
<p data-word-paragraph="147">2. Cache DNS Resolver<br>
2. 缓存 DNS 解析器</p>
<p data-word-paragraph="148">DNS Resolver is a bottleneck for crawlers because DNS requests might take time due to the synchronous nature of many DNS interfaces. DNS response time ranges from 10ms to 200ms. Once a request to DNS is carried out by a crawler thread, other threads are blocked until the first request is completed. Maintaining our DNS cache to avoid calling DNS frequently is an effective technique for speed optimization. Our DNS cache keeps the domain name to IP address mapping and is updated periodically by cron jobs.<br>
DNS Resolver 对爬虫来说是一个瓶颈，因为由于许多 DNS 接口的同步特性，DNS 请求可能耗时。DNS 响应时间范围从 10ms 到 200ms。一旦爬虫线程对 DNS 发出请求，其他线程就会被阻止，直到第一个请求完成。维护我们的 DNS 缓存以避免频繁调用 DNS 是优化速度的有效方法。我们的 DNS 缓存保留域名到 IP 地址的映射，并通过定时任务定期更新。</p>
<p data-word-paragraph="149">3. Locality  3. 地理位置</p>
<p data-word-paragraph="150">Distribute crawl servers geographically. When crawl servers are closer to website hosts, crawlers experience faster download time. Design locality applies to most of the system components: crawl servers, cache, queue, storage, etc.<br>
地理分布爬取服务器。当爬虫服务器靠近网站主机时，爬虫的下载速度会更快。设计局部性适用于大多数系统组件：爬取服务器、缓存、队列、存储等。</p>
<p data-word-paragraph="151">4. Short timeout  4. 短暂停</p>
<p data-word-paragraph="152">Some web servers respond slowly or may not respond at all. To avoid long wait time, a maximal wait time is specified. If a host does not respond within a predefined time, the crawler will stop the job and crawl some other pages.<br>
有些 Web 服务器响应较慢，甚至可能完全无响应。为避免过长等待时间，指定了最大等待时间。如果主机在预先规定的时间内没有响应，爬虫将停止该作业并爬取其他页面。</p>
<p data-word-paragraph="153">Robustness  稳健性</p>
<p data-word-paragraph="154">Besides performance optimization, robustness is also an important consideration. We present a few approaches to improve the system robustness:<br>
除了性能优化，稳健性也是一个重要考虑因素。我们介绍了一些提升系统稳健性的方法：</p>
<p data-word-paragraph="155">Consistent hashing: This helps to distribute loads among downloaders. A new downloader server can be added or removed using consistent hashing. Refer to the &quot;Design consistent hashing&quot; chapter for more details.<br>
一致哈希：这有助于在下载者之间分配负载。可以通过一致的哈希方式添加或移除新的下载服务器。有关详细信息，请参阅“设计一致哈希”章节。</p>
<p data-word-paragraph="156">Save crawl states and data: To guard against failures, crawl states and data are written to a storage system. A disrupted crawl can be restarted easily by loading saved states and data.<br>
保存爬行状态和数据：为防止故障，爬行状态和数据会写入存储系统。中断的爬行可以通过加载已保存的状态和数据轻松重新启动。</p>
<p data-word-paragraph="157">Exception handling: Errors are inevitable and common in a large-scale system. The crawler must handle exceptions gracefully without crashing the system.<br>
异常处理：在大规模系统中，错误不可避免且常见。爬虫必须优雅地处理异常，而不会导致系统崩溃。</p>
<p data-word-paragraph="158">Data validation: This is an important measure to prevent system errors.<br>
数据验证：这是防止系统错误的重要措施。</p>
<p data-word-paragraph="159">Extensibility  可扩展性</p>
<p data-word-paragraph="160">As almost every system evolves, one of the design goals is to make the system flexible enough to support new content types. The crawler can be extended by plugging in new modules. Figure 10 shows how to add new modules.<br>
随着几乎每个系统不断演进，设计目标之一是使系统足够灵活，以支持新的内容类型。爬虫可以通过插入新模块来扩展。图 10 展示了如何添加新模块。</p>
<p data-word-paragraph="161">Figure 10  图10</p>
<p data-word-paragraph="162">PNG Downloader module is plugged-in to download PNG files.<br>
PNG Downloader 模块已插入用于下载 PNG 文件。</p>
<p data-word-paragraph="163">Web Monitor module is added to monitor the web and prevent copyright and trademark infringements.<br>
新增了 Web Monitor 模块，用于监控网络并防止版权和商标侵权。</p>
<p data-word-paragraph="164">Detect and avoid problematic content<br>
检测并避免问题内容</p>
<p data-word-paragraph="165">This section discusses the detection and prevention of redundant, meaningless, or harmful content.<br>
本节讨论了检测和预防冗余、无意义或有害内容的方法。</p>
<p data-word-paragraph="166">1. Redundant content  1. 冗余内容</p>
<p data-word-paragraph="167">As discussed previously, nearly 30% of the web pages are duplicates. Hashes or checksums help to detect duplication [11].<br>
如前所述，近30%的网页是重复的。哈希或校验和有助于检测重复[11]。</p>
<p data-word-paragraph="168">2. Spider traps  2. 蜘蛛陷阱</p>
<p data-word-paragraph="169">A spider trap is a web page that causes a crawler in an infinite loop. For instance, an infinite deep directory structure is listed as follows: http://www.spidertrapexample.com/foo/bar/foo/bar/foo/bar/...<br>
蜘蛛陷阱是一种网页，会让爬虫陷入无限循环。例如，无限深度目录结构如下列出：http://www.spidertrapexample.com/foo/bar/foo/bar/foo/bar/...</p>
<p data-word-paragraph="170">Such spider traps can be avoided by setting a maximal length for URLs. However, no one-size-fits-all solution exists to detect spider traps. Websites containing spider traps are easy to identify due to an unusually large number of web pages discovered on such websites. It is hard to develop automatic algorithms to avoid spider traps; however, a user can manually verify and identify a spider trap, and either exclude those websites from the crawler or apply some customized URL filters.<br>
通过为 URL 设置最大长度，可以避免此类蜘蛛陷阱。然而，目前并不存在放诸四海而皆准的解决方案来检测蜘蛛陷阱。含有蜘蛛陷阱的网站很容易被识别，因为在这些网站上发现了异常多的网页。要开发自动算法来避免蜘蛛陷阱很难;不过，用户可以手动验证并识别蜘蛛陷阱，然后要么将这些网站排除在爬虫之外，要么应用一些自定义的 URL 过滤器。</p>
<p data-word-paragraph="171">3. Data noise  3. 数据噪声</p>
<p data-word-paragraph="172">Some of the contents have little or no value, such as advertisements, code snippets, spam URLs, etc. Those contents are not useful for crawlers and should be excluded if possible.<br>
有些内容几乎没有价值，比如广告、代码片段、垃圾网址等。这些内容对爬虫无用，如果可能的话应予以排除。</p>
<p data-word-paragraph="173">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="174">In this chapter, we first discussed the characteristics of a good crawler: scalability, politeness, extensibility, and robustness. Then, we proposed a design and discussed key components. Building a scalable web crawler is not a trivial task because the web is enormously large and full of traps. Even though we have covered many topics, we still miss many relevant talking points:<br>
在本章中，我们首先讨论了优秀爬虫的特性：可扩展性、礼貌性、可扩展性和稳健性。随后，我们提出了设计方案并讨论了关键组件。构建一个可扩展的网络爬虫并非易事，因为网络庞大且充满陷阱。尽管我们已经涵盖了许多主题，但仍遗漏了许多相关的讨论点：</p>
<p data-word-paragraph="175">Server-side rendering: Numerous websites use scripts like JavaScript, AJAX, etc to generate links on the fly. If we download and parse web pages directly, we will not be able to retrieve dynamically generated links. To solve this problem, we perform server-side rendering (also called dynamic rendering) first before parsing a page [12].<br>
服务器端渲染：许多网站使用 JavaScript、AJAX 等脚本实时生成链接。如果我们直接下载并解析网页，就无法检索动态生成的链接。为解决这个问题，我们首先进行服务器端渲染（也称为动态渲染），然后再解析页面[12]。</p>
<p data-word-paragraph="176">Filter out unwanted pages: With finite storage capacity and crawl resources, an anti-spam component is beneficial in filtering out low quality and spam pages [13] [14].<br>
过滤不需要的页面：由于存储容量有限且可爬取资源有限，反垃圾邮件组件有助于过滤低质量和垃圾页面 [13] [14]。</p>
<p data-word-paragraph="177">Database replication and sharding: Techniques like replication and sharding are used to improve the data layer availability, scalability, and reliability.<br>
数据库复制与分片：复制和分片等技术用于提升数据层的可用性、可扩展性和可靠性。</p>
<p data-word-paragraph="178">Horizontal scaling: For large scale crawl, hundreds or even thousands of servers are needed to perform download tasks. The key is to keep servers stateless.<br>
横向扩展：对于大规模爬取，执行下载任务需要数百甚至数千台服务器。关键是保持服务器无状态。</p>
<p data-word-paragraph="179">Availability, consistency, and reliability: These concepts are at the core of any large system’s success.<br>
可用性、一致性和可靠性：这些概念是任何大型系统成功的核心。</p>
<p data-word-paragraph="180">Analytics: Collecting and analyzing data are important parts of any system because data is key ingredient for fine-tuning.<br>
分析：收集和分析数据是任何系统的重要组成部分，因为数据是微调的关键要素。</p>
<p data-word-paragraph="181">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="182">Reference materials  参考材料</p>
<p data-word-paragraph="183">[1] US Library of Congress: https://www.loc.gov/websites/<br>
[1] 美国国会图书馆：https://www.loc.gov/websites/</p>
<p data-word-paragraph="184">[2] EU Web Archive: http://data.europa.eu/webarchive<br>
[2] 欧盟网络档案馆：http://data.europa.eu/webarchive</p>
<p data-word-paragraph="185">[3] Digimarc: https://www.digimarc.com/products/digimarc-services/piracy-intelligence<br>
[3] 迪格马克：https://www.digimarc.com/products/digimarc-services/piracy-intelligence</p>
<p data-word-paragraph="186">[4] Heydon A., Najork M. Mercator: A scalable, extensible web crawler World Wide Web, 2 (4) (1999), pp. 219-229<br>
[4] Heydon A.， Najork M. Mercator：一种可扩展、可扩展的网络爬虫，《万维网》，2（4）（1999），第 219-229 页</p>
<p data-word-paragraph="187">[5] By Christopher Olston, Marc Najork: Web Crawling.<br>
[5] 作者：Christopher Olston，《Marc Najork：网络爬虫》。<br>
http://infolab.stanford.edu/~olston/publications/crawling_survey.pdf</p>
<p data-word-paragraph="188">[6] 29% Of Sites Face Duplicate Content Issues: https://tinyurl.com/y6tmh55y<br>
[6] 29%的网站面临重复内容问题：https://tinyurl.com/y6tmh55y</p>
<p data-word-paragraph="189">[7] Rabin M.O., et al. Fingerprinting by random polynomials Center for Research in Computing Techn., Aiken Computation Laboratory, Univ. (1981)<br>
[7] Rabin M.O. 等人。《随机多项式指纹识别》 计算技术研究中心，艾肯计算实验室，大学（1981）</p>
<p data-word-paragraph="190">[8] B. H. Bloom, “Space/time trade-offs in hash coding with allowable errors,” Communications of the ACM, vol. 13, no. 7, pp. 422–426, 1970.<br>
[8] B. H. Bloom，《哈希编码中允许错误的空间/时间权衡》，《ACM 通讯》，第 13 卷第 7 期，第 422–426 页，1970 年。</p>
<p data-word-paragraph="191">[9] Donald J. Patterson, Web Crawling:<br>
[9] Donald J. Patterson，《Web Crawling》：</p>
<p data-word-paragraph="192">https://www.ics.uci.edu/~lopes/teaching/cs221W12/slides/Lecture05.pdf</p>
<p data-word-paragraph="193">[10] L. Page, S. Brin, R. Motwani, and T. Winograd, “The PageRank citation ranking: Bringing order to the web,” Technical Report, Stanford University, 1998.<br>
[10] L. Page、S. Brin、R. Motwani 和 T. Winograd，《The PageRank citation ranking： Bringing order to the web》，《技术报告》，斯坦福大学，1998 年。</p>
<p data-word-paragraph="194">[11] Burton Bloom. Space/time trade-offs in hash coding with allowable errors. Communications of the ACM, 13(7), pages 422--426, July 1970.<br>
[11] 伯顿·布鲁姆。哈希编码中允许错误的空间/时间权衡。《ACM 通讯》，13（7），第 422-426 页，1970 年 7 月。</p>
<p data-word-paragraph="195">[12] Google Dynamic Rendering: https://developers.google.com/search/docs/guides/dynamic-rendering<br>
[12] Google 动态渲染：https://developers.google.com/search/docs/guides/dynamic-rendering</p>
<p data-word-paragraph="196">[13] T. Urvoy, T. Lavergne, and P. Filoche, “Tracking web spam with hidden style similarity,” in Proceedings of the 2nd International Workshop on Adversarial Information Retrieval on the Web, 2006.<br>
[13] T. Urvoy、T. Lavergne 和 P. Filoche，《以隐藏风格相似追踪网络垃圾信息》，载于《第二届国际网络对抗性信息检索研讨会论文集》，2006 年。</p>
<p data-word-paragraph="197">[14] H.-T. Lee, D. Leonard, X. Wang, and D. Loguinov, “IRLbot: Scaling to 6 billion pages and beyond,” in Proceedings of the 17th International World Wide Web Conference, 2008.<br>
[14] H.-T.Lee， D. Leonard， X. Wang 和 D. Loguinov，《IRLbot： Scaling to 60 billion pages 及更多》，载于 2008 年第 17 届国际万维网会议论文集。</p>
</div>

## 从链接发现新页面 {#part-1}

网络爬虫也叫机器人或蜘蛛。搜索引擎用它发现新发布或更新的网页、图片、视频和 PDF 文件。它先收集少量页面，再沿页面中的链接寻找新内容。

**图 9-1.** 从起始页出发，沿超链接逐层发现新网址

![从起始页出发，沿超链接逐层发现新网址](/design-notes/cases/ch9/fig-9-1.svg)

常见用途有四类。

- **搜索引擎索引**　下载网页，建立本地索引。Google 搜索使用的爬虫叫 Googlebot。
- **网页归档**　保存网上的信息供将来使用，例如美国国会图书馆 [\[1\]](#ref-1) 与欧盟网络档案馆 [\[2\]](#ref-2)。
- **网络挖掘**　金融公司可以从股东大会资料和年报中了解企业的重要举措。
- **网络监测**　监测版权和商标侵权。例如 Digimarc [\[3\]](#ref-3) 用爬虫发现并报告盗版作品。

小型课程项目几小时就能写完，大规模爬虫可能需要专门的工程团队持续改进。先弄清楚这次要做哪一种。

## 第一步　理解问题并确定设计范围 {#part-2}

基本算法只有三步。给定一组 URL，下载对应页面，从中提取网址，再把新网址加入待下载列表，重复这一过程。面试时间有限，无法把大型爬虫的所有细节都设计完，先明确范围。

**候选人**　目的是搜索引擎索引、数据挖掘，还是其他用途？  
**面试官**　为搜索引擎建立索引。

**候选人**　每月收集多少网页？  
**面试官**　十亿页。

**候选人**　只处理 HTML，还是也包括 PDF 和图片？  
**面试官**　只处理 HTML。

**候选人**　新增和修改过的页面都要考虑吗？  
**面试官**　都要。

**候选人**　下载的 HTML 要保存吗？  
**面试官**　要，最长五年。

**候选人**　遇到重复内容怎么办？  
**面试官**　忽略重复页面。

还要注意四种特性。**规模扩展能力**要求并行抓取海量网页。**健壮性**要求能应付错误 HTML、慢响应、宕机和恶意链接。**礼貌性**要求限制对同一网站的短时请求量。**功能扩展能力**要求将来支持图片等新类型时只改少量模块。

### 粗略估算 {#part-3}

先与面试官确认假设。每月下载十亿页，平均每秒约为 `10 亿 ÷ 30 ÷ 24 ÷ 3,600 ≈ 400` 页。峰值按平均值两倍计算，约为 800 QPS。

平均每页 500 KB，每月约需 500 TB。保留五年，`500 TB × 12 × 5 = 30 PB`。单位换算可以回看[第 2 章](/design-notes/cases/ch2/)。

## 第二步　提出总体设计并达成共识 {#part-4}

参考已有的爬虫研究 [\[4\]](#ref-4)[\[5\]](#ref-5)，先看各组件的分工，再把它们连接起来。

**图 9-2.** 从种子网址到内容存储与链接回流的整体架构

![从种子网址到内容存储与链接回流的整体架构](/design-notes/cases/ch9/fig-9-2.svg)

**种子 URL** 决定从哪里开始。抓取一所大学的网站可以从学校域名开始。面向整个互联网时，需要尽可能覆盖更多链接。可以按地区选不同国家的热门站点，也可以按购物、体育、医疗等主题划分网址空间。这是开放问题，面试时要说出选择的思路。

**待抓取队列（URL Frontier）** 保存尚待下载的网址，和已经访问的网址分开管理。先把它看作先进先出队列，稍后再讨论调度。

**HTML 下载器与 DNS 解析器**　下载器从队列取网址，向 DNS 解析器查询主机的 IP 地址，再下载页面。原文举例，2019 年 3 月 5 日 `www.wikipedia.org` 对应 `198.35.26.96`。

**内容解析器**　解析并验证下载的 HTML，防止格式异常的页面引起错误、浪费存储。单独部署解析组件，减少对下载速度的影响。

**内容去重**　原文引用的研究 [\[6\]](#ref-6) 给出的重复比例为 29%。逐字符比较数十亿份 HTML 成本很高，可以比较页面指纹 [\[7\]](#ref-7)，减少重复存储与处理。

**内容存储**　存储方案取决于内容类型、体积、访问频率和保留时间。大多数 HTML 放在磁盘上，常用内容保留在内存中以降低延迟。

**链接提取器**　解析 HTML 链接。[图 9-3](#fig-9-3) 中把站点前缀 `https://en.wikipedia.org` 加到以斜杠开头的路径前，得到完整网址。

**图 9-3.** 维基百科页面中四条相对路径与对应的绝对网址

![维基百科页面中四条相对路径与对应的绝对网址](/design-notes/cases/ch9/fig-9-3.svg)

**URL 过滤器**　排除不支持的内容类型、文件扩展名、错误链接以及被禁止访问的网站。

**URL 去重与存储**　既要记录访问过的网址，也要检查已经排队的网址，避免重复入队、增加负载甚至陷入循环。常用布隆过滤器和哈希表 [\[4\]](#ref-4)[\[8\]](#ref-8)。URL 存储保存已访问地址。

### 一次完整的抓取流程 {#part-5}

**图 9-4.** 按编号追踪一次下载及新链接重新入队的过程

![按编号追踪一次下载及新链接重新入队的过程](/design-notes/cases/ch9/fig-9-4.svg)

- 1. 将种子 URL 放入待抓取队列。
- 2. HTML 下载器从队列取出一批网址。
- 3. 解析域名，获得 IP 地址并下载页面。
- 4. 内容解析器检查 HTML 是否符合要求。
- 5. 把通过验证的页面交给内容去重组件。
- 6. 查询存储，已处理过相同内容则丢弃，否则保存新内容并交给链接提取器。
- 7. 从 HTML 提取链接。
- 8. 把链接交给 URL 过滤器。
- 9. 把保留的链接交给网址去重组件。
- 10. 查询是否已经处理，若已处理则跳过。
- 11. 把未处理过的网址加入待抓取队列。

## 第三步　深入设计 {#part-6}

### 深度优先与广度优先 {#part-7}

把网页看成节点、链接看成有方向的边，抓取就成了有向图遍历。深度优先搜索（DFS）可能沿一条极深的路径走下去。常见做法是广度优先搜索（BFS），用先进先出队列按入队顺序取出网址。但简单的 BFS 有两个问题。

很多页面的大部分链接都指回同一主机。假如 wikipedia.com 的链接全是站内链接，并行下载就会把大量请求集中到同一台服务器上。

**图 9-5.** 站内链接层层展开，队列中可能连续出现同一台主机

![站内链接层层展开，队列中可能连续出现同一台主机](/design-notes/cases/ch9/fig-9-5.svg)

其次，普通 BFS 不考虑页面的重要性。页面的质量和价值各不相同，可能需要根据 PageRank、流量或更新频率安排优先级。

### 待抓取队列如何控制访问间隔 {#part-8}

调度层负责礼貌性、优先级与新鲜度 [\[5\]](#ref-5)[\[9\]](#ref-9)。短时间内向同一站点发送数千次请求，可能压垮对方，甚至被视作拒绝服务攻击。基本办法是每次只从同一主机下载一页，并在两次下载之间留出间隔。

**图 9-6.** 队列路由器按主机分流，各工作线程按间隔取出网址

![队列路由器按主机分流，各工作线程按间隔取出网址](/design-notes/cases/ch9/fig-9-6.svg)

队列路由器通过映射表把每个主机分配给一个队列。每条后端队列 b1 到 bn 只保存同一主机的网址。

**表 9-1.** 主机与后端队列的映射

| 主机 | 队列 |
| :--- | :--- |
| wikipedia.com | b1 |
| apple.com | b2 |
| … | … |
| nike.com | bn |

队列选择器为工作线程选择 FIFO 队列。每个线程只从分配给它的队列中逐页下载，同一主机的相邻任务可以插入延迟。

### 优先级、新鲜度与队列存储 {#part-9}

同样提到 Apple，苹果官网首页通常比论坛里的随机帖子更值得先抓。优先级计算器使用 PageRank [\[10\]](#ref-10)、网站流量、更新频率等信号 [\[5\]](#ref-5)[\[10\]](#ref-10)。

**图 9-7.** 前端队列按优先级分组，选择器更常抽到高优先级队列

![前端队列按优先级分组，选择器更常抽到高优先级队列](/design-notes/cases/ch9/fig-9-7.svg)

计算器接收 URL 并计算优先级，分别送入 f1 到 fn。选择器带权随机抽取队列，优先级越高，被选中的概率越大。

**图 9-8.** 前端队列决定先抓谁，后端队列控制同一主机的访问频率

![前端队列决定先抓谁，后端队列控制同一主机的访问频率](/design-notes/cases/ch9/fig-9-8.svg)

网页随时会新增、删除或修改。定期重访才能保持数据新鲜，但全量重抓成本很高。可以根据更新历史决定重访时间，也可以让重要页面被更频繁地重访。

待抓取网址可能多达数亿 [\[4\]](#ref-4)。全部放内存，容量和持久性都成问题。每次都访问磁盘，又会让队列成为瓶颈。可以把大部分 URL 保存在磁盘，用内存缓冲入队和出队操作，定期写回磁盘。

### HTML 下载器与 robots.txt {#part-10}

下载器通过 HTTP 取得页面。开始前要先读取站点的 `robots.txt` 并遵守其中的规则。可以缓存解析结果，定期更新，避免反复下载。以下是原文摘录的 Amazon 规则，其中 Googlebot 不可访问 creatorhub 等路径。

```text
User-agent: Googlebot
Disallow: /creatorhub/*
Disallow: /rss/people/*/reviews
Disallow: /gp/pdp/rss/*/reviews
Disallow: /gp/cdp/member-reviews/
Disallow: /gp/aw/cr/
```

### 性能与健壮性 {#part-11}

把网址空间拆成多份，交给多台服务器，每台运行多个下载线程。

**图 9-9.** 待抓取网址分配到多个 HTML 下载器

![待抓取网址分配到多个 HTML 下载器](/design-notes/cases/ch9/fig-9-9.svg)

- **缓存 DNS**　原文给出的 DNS 响应时间为 10 到 200 毫秒。同步查询会引入等待，缓存域名与 IP 的映射并定时刷新可以减少查询。
- **就近部署**　下载服务器尽量靠近目标站点，缓存、队列和存储也可按地域布局。
- **设置超时**　主机长时间不响应就停止本次任务，转去抓取其他页面。

为了让系统经得住故障，可以用[一致性哈希](/design-notes/cases/ch5/)分配负载，便于增减下载服务器。将抓取状态和数据持久化，中断后重新加载。个别异常不能拖垮整个系统，还要验证输入数据。

### 扩展功能与问题内容 {#part-12}

用可插拔模块支持新的内容类型。例如加入 PNG 下载器处理图片，再加入网页监测模块发现版权与商标侵权。

**图 9-10.** 在原有链接提取流程旁加入图片下载与网页监测模块

![在原有链接提取流程旁加入图片下载与网页监测模块](/design-notes/cases/ch9/fig-9-10.svg)

还要识别三类问题。接近三成的重复内容可以用哈希值或校验和检测 [\[11\]](#ref-11)。蜘蛛陷阱会让爬虫发现无穷多的路径，如 `http://www.spidertrapexample.com/foo/bar/foo/bar/foo/bar/...`。限制 URL 长度只能处理部分情形。某个站点出现异常多的网页时，可以人工核验，再排除站点或设置专用过滤规则。广告、代码片段和垃圾网址等低价值噪声也应尽量过滤。

## 第四步　总结 {#part-13}

爬虫要兼顾抓取规模、礼貌性、功能扩展能力和健壮性。面试还可以讨论以下问题。

- JavaScript 和 AJAX 动态生成的链接可能不在下载的 HTML 中。先进行服务端动态渲染，再解析页面 [\[12\]](#ref-12)。
- 通过反垃圾组件过滤低质量页面，节省存储和抓取资源 [\[13\]](#ref-13)[\[14\]](#ref-14)。
- 用复制和分片提高数据层的可用性、可扩展性与可靠性。
- 保持下载服务器无状态，以便扩展到数百或数千台。
- 继续讨论可用性、一致性、可靠性，并收集和分析运行数据来调整系统。

## 参考资料 {#references}

**[1]** [US Library of Congress](https://www.loc.gov/websites/)
{#ref-1 .case-source}

**[2]** [EU Web Archive](http://data.europa.eu/webarchive)
{#ref-2 .case-source}

**[3]** [Digimarc](https://www.digimarc.com/products/digimarc-services/piracy-intelligence)
{#ref-3 .case-source}

**[4]** Heydon A., Najork M. Mercator: A scalable, extensible web crawler World Wide Web, 2 (4) (1999), pp. 219-229
{#ref-4 .case-source}

**[5]** [By Christopher Olston, Marc Najork: Web Crawling.](http://infolab.stanford.edu/~olston/publications/crawling_survey.pdf)
{#ref-5 .case-source}

**[6]** [29% Of Sites Face Duplicate Content Issues](https://tinyurl.com/y6tmh55y)
{#ref-6 .case-source}

**[7]** Rabin M.O., et al. Fingerprinting by random polynomials Center for Research in Computing Techn., Aiken Computation Laboratory, Univ. (1981)
{#ref-7 .case-source}

**[8]** B. H. Bloom, “Space/time trade-offs in hash coding with allowable errors,” Communications of the ACM, vol. 13, no. 7, pp. 422–426, 1970.
{#ref-8 .case-source}

**[9]** [Donald J. Patterson, Web Crawling](https://www.ics.uci.edu/~lopes/teaching/cs221W12/slides/Lecture05.pdf)
{#ref-9 .case-source}

**[10]** L. Page, S. Brin, R. Motwani, and T. Winograd, “The PageRank citation ranking: Bringing order to the web,” Technical Report, Stanford University, 1998.
{#ref-10 .case-source}

**[11]** Burton Bloom. Space/time trade-offs in hash coding with allowable errors. Communications of the ACM, 13(7), pages 422--426, July 1970.
{#ref-11 .case-source}

**[12]** [Google Dynamic Rendering](https://developers.google.com/search/docs/guides/dynamic-rendering)
{#ref-12 .case-source}

**[13]** T. Urvoy, T. Lavergne, and P. Filoche, “Tracking web spam with hidden style similarity,” in Proceedings of the 2nd International Workshop on Adversarial Information Retrieval on the Web, 2006.
{#ref-13 .case-source}

**[14]** H.-T. Lee, D. Leonard, X. Wang, and D. Loguinov, “IRLbot: Scaling to 6 billion pages and beyond,” in Proceedings of the 17th International World Wide Web Conference, 2008.
{#ref-14 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>发现与去重 · 6 组</summary>
  <div><ul>
<li><strong>种子网址</strong>　抓取的第一批入口。</li>
<li><strong>URLFrontier</strong>　等待下载的网址集合。</li>
<li><strong>HTML</strong>　描述网页内容和链接的标记文本。</li>
<li><strong>DNS</strong>　把域名解析到 IP 地址的服务。</li>
<li><strong>内容指纹</strong>　用来快速比较文档的简短值。</li>
<li><strong>Googlebot</strong>　Google 搜索使用的爬虫。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>调度 · 6 组</summary>
  <div><ul>
<li><strong>DFS</strong>　沿一条路径尽可能深入。</li>
<li><strong>BFS</strong>　从起点向外逐层遍历。</li>
<li><strong>FIFO</strong>　先进入队列的任务先出队。</li>
<li><strong>PageRank</strong>　根据网页间的链接关系衡量重要性的算法。</li>
<li><strong>礼貌性</strong>　控制短时间内对同一主机的访问量。</li>
<li><strong>新鲜度</strong>　保存的内容与当前网页接近的程度。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>边界条件 · 4 组</summary>
  <div><ul>
<li><strong>robots.txt</strong>　网站声明爬虫访问规则的文件。</li>
<li><strong>蜘蛛陷阱</strong>　让爬虫沿无穷路径反复探索的页面结构。</li>
<li><strong>超时</strong>　单次操作允许等待的最长时间。</li>
<li><strong>动态渲染</strong>　执行脚本生成页面后再提取内容。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

爬虫从一组种子网址出发，不断下载页面、提取链接并补充待抓取队列。网络规模使调度比单纯遍历更重要，既要优先处理有价值的网页，又要控制对同一主机的压力。网址去重、内容去重和状态持久化分别减少重复调度、重复存储与故障后的重复工作。定期重访和模块扩展让系统能跟上网页与内容类型的变化。

## 三、按原文顺序梳理的 48 个知识点 {#study-points}

### 从链接发现新页面 {#study-part-1}

[回看译文](#part-1) · [图 9-1](#fig-9-1)
{.study-source}

1. *核心* **发现机制**　通过已下载页面的链接扩充抓取范围。
2. *背景* **索引用途**　Googlebot 为搜索引擎收集网页。
3. *背景* **归档用途**　图书馆可以保存历史网页。
4. *背景* **挖掘用途**　从公开报告了解公司动向。
5. *背景* **监测用途**　发现侵权内容。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

6. *核心* **功能范围**　只处理 HTML，覆盖新增和更新页面。
7. *核心* **保留期**　保存五年并忽略重复内容。
8. *支撑* **规模扩展**　并行处理更大的工作量。
9. *支撑* **功能扩展**　以较少改动支持新内容类型。

### 粗略估算 {#study-part-3}

[回看译文](#part-3)
{.study-source}

10. *支撑* **平均负载**　每秒约 400 页。
11. *支撑* **峰值假设**　以两倍平均负载估算。
12. *支撑* **月存储量**　十亿页各占 500 KB 得到 500 TB。
13. *支撑* **五年总量**　六十个月合计 30 PB。

### 第二步　提出总体设计并达成共识 {#study-part-4}

[回看译文](#part-4) · [图 9-2](#fig-9-2) · [图 9-3](#fig-9-3)
{.study-source}

14. *核心* **种子选择**　按地区或主题扩大覆盖面。
15. *核心* **待抓取集合**　区分排队中的地址和已经下载的地址。
16. *核心* **内容去重**　比较页面指纹，处理不同地址对应相同内容的情况。
17. *核心* **网址去重**　同时检查排队记录和历史记录。
18. *支撑* **解析隔离**　让验证工作不占用下载线程。
19. *支撑* **冷热存储**　大部分页面落盘，热门内容放内存。
20. *支撑* **路径补全**　把相对路径还原成可访问的地址。
21. *支撑* **规则过滤**　在调度前排除不合要求的链接。

### 一次完整的抓取流程 {#study-part-5}

[回看译文](#part-5) · [图 9-4](#fig-9-4)
{.study-source}

22. *核心* **回流**　合格的新链接成为下一轮下载的输入。
23. *支撑* **中止条件**　已有相同内容时可以跳过后续提取。

### 深度优先与广度优先 {#study-part-7}

[回看译文](#part-7) · [图 9-5](#fig-9-5)
{.study-source}

24. *核心* **遍历模型**　网页和超链接构成有向图。
25. *核心* **队列局限**　单纯按发现顺序调度会集中访问同一站点。
26. *支撑* **深度问题**　DFS 可能长时间停留在一条路径上。
27. *支撑* **价值差异**　先发现的页面未必更值得先抓。

### 待抓取队列如何控制访问间隔 {#study-part-8}

[回看译文](#part-8) · [图 9-6](#fig-9-6) · [表 9-1](#tbl-9-1)
{.study-source}

28. *核心* **按主机分流**　单条后端队列只存一台主机的网址。
29. *核心* **访问节奏**　同一主机串行下载，并可设置等待时间。
30. *支撑* **映射表**　记录主机与后端队列的对应关系。

### 优先级、新鲜度与队列存储 {#study-part-9}

[回看译文](#part-9) · [图 9-7](#fig-9-7) · [图 9-8](#fig-9-8)
{.study-source}

31. *核心* **前端调度**　根据价值分配优先级。
32. *核心* **后端调度**　按主机控制频率。
33. *核心* **重访策略**　结合历史更新速度与重要性。
34. *支撑* **带权抽取**　高优先级获得更高概率。
35. *支撑* **混合存储**　磁盘负责容量和持久化，内存缓冲频繁操作。

### HTML 下载器与 robots.txt {#study-part-10}

[回看译文](#part-10)
{.study-source}

36. *核心* **站点规则**　访问前检查适用于当前爬虫的限制。
37. *支撑* **规则缓存**　定期刷新文件以减少重复请求。

### 性能与健壮性 {#study-part-11}

[回看译文](#part-11) · [图 9-9](#fig-9-9)
{.study-source}

38. *支撑* **并行下载**　多台机器分别处理一部分地址。
39. *支撑* **解析缓存**　减少重复域名解析。
40. *支撑* **就近部署**　缩短网络距离。
41. *支撑* **超时**　避免慢站点长时间占用线程。
42. *核心* **中断恢复**　重新装载已保存的抓取状态和数据。

### 扩展功能与问题内容 {#study-part-12}

[回看译文](#part-12) · [图 9-10](#fig-9-10)
{.study-source}

43. *支撑* **可插拔组件**　在原流程旁增加专门处理器。
44. *支撑* **陷阱信号**　单个站点产生异常多的链接。
45. *支撑* **噪声过滤**　减少对低价值内容的处理。

### 第四步　总结 {#study-part-13}

[回看译文](#part-13)
{.study-source}

46. *支撑* **动态链接**　先渲染再解析。
47. *支撑* **横向扩容**　把进度移出下载服务器。
48. *支撑* **持续调整**　根据运行数据优化系统。

## 四、逻辑关系 {#relations}

- 种子网址 `--递进-->` 下载解析 `--递进-->` 提取链接 `--递进-->` 新网址入队
- 站内链接密集 `--因果-->` 同主机请求集中 `--递进-->` 按主机串行调度
- 前端优先级队列 `--并列-->` 后端主机队列
- 页面频繁变化 `--因果-->` 缩短重访间隔
- 保存进度 `--因果-->` 故障后可以恢复

## 五、易混淆点 {#mixups}

1. **不同网址一定对应不同内容吗？** 多个地址可能提供相同 HTML，因此要分别做两类去重。
2. **已经访问过为什么还要重抓？** 去重防止无效重复，计划重访负责发现页面更新。
3. **优先级最高就能连续下载吗？** 后端队列还要遵守站点访问间隔。
4. **两个“可扩展”有什么区别？** 一个关注能否应对更大流量，另一个关注能否增加新的处理模块。
5. **设置最大网址长度就能排除所有陷阱吗？** 只能挡住部分路径不断变长的陷阱，还要观察各站点的异常规模。

## 六、一句话总结 {#takeaway}

用分级队列调度抓取，分开处理网址与内容去重，并保留恢复能力。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
