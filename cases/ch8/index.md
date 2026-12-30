# 第 8 章 · 设计短网址系统
[ByteByteGo · Design A URL Shortener](https://bytebytego.com/courses/system-design-interview/design-a-url-shortener)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A URL Shortener  设计 URL 缩短器</p>
<p data-word-paragraph="2">In this chapter, we will tackle an interesting and classic system design interview question: designing a URL shortening service like tinyurl.<br>
在本章中，我们将探讨一个有趣且经典的系统设计面试问题：设计一个类似 tinyurl 的 URL 缩短服务。</p>
<p data-word-paragraph="3">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="4">System design interview questions are intentionally left open-ended. To design a well-crafted system, it is critical to ask clarification questions.<br>
系统设计面试问题故意保持开放式。要设计一个精心设计的系统，提出澄清性问题至关重要。</p>
<p data-word-paragraph="5">Candidate: Can you give an example of how a URL shortener work?<br>
候选人 ：你能举个例子说明 URL 缩短器是如何工作的吗？<br>
Interviewer: Assume URL https://www.systeminterview.com/q=chatsystem&amp;c=loggedin&amp;v=v3&amp;l=long is the original URL. Your service creates an alias with shorter length: https://tinyurl.com/y7keocwj. If you click the alias, it redirects you to the original URL.<br>
面试者：假设 URL https://www.systeminterview.com/q=chatsystem&amp;c=loggedin&amp;v=v3&amp;l=long 是原始 URL。您的服务会创建一个长度较短的别名：https://tinyurl.com/y7keocwj。如果你点击别名，它会重定向你到原始 URL。</p>
<p data-word-paragraph="6">Candidate: What is the traffic volume?<br>
候选人 ：流量是多少？<br>
Interviewer: 100 million URLs are generated per day.<br>
采访者 ：每天生成 1 亿个 URL。</p>
<p data-word-paragraph="7">Candidate: How long is the shortened URL?<br>
候选人：缩短的 URL 有多长？<br>
Interviewer: As short as possible.<br>
采访者 ：尽可能简短。</p>
<p data-word-paragraph="8">Candidate: What characters are allowed in the shortened URL?<br>
候选人 ：缩短 URL 允许哪些字符？<br>
Interviewer: Shortened URL can be a combination of numbers (0-9) and characters (a-z, A-Z).<br>
采访者 ：缩短的 URL 可以由数字（0-9）和字符（a-z、A-Z）组合而成。</p>
<p data-word-paragraph="9">Candidate: Can shortened URLs be deleted or updated?<br>
候选人 ：缩短的网址可以被删除或更新吗？<br>
Interviewer: For simplicity, let us assume shortened URLs cannot be deleted or updated.<br>
采访者 ：为了简化起见，我们假设缩短后的网址无法被删除或更新。</p>
<p data-word-paragraph="10">Here are the basic use cases:<br>
以下是基本的使用场景：</p>
<p data-word-paragraph="11">URL shortening: given a long URL =&gt; return a much shorter URL<br>
URL 缩短：给定一个较长的 URL =&gt;返回一个更短的 URL</p>
<p data-word-paragraph="12">URL redirecting: given a shorter URL =&gt; redirect to the original URL<br>
URL 重定向：给定较短的 URL =&gt; 重定向到原始 URL</p>
<p data-word-paragraph="13">High availability, scalability, and fault tolerance considerations<br>
高可用性、可扩展性和容错性考量</p>
<p data-word-paragraph="14">Back of the envelope estimation<br>
估算到极其有限</p>
<p data-word-paragraph="15">Write operation: 100 million URLs are generated per day.<br>
写入操作：每天生成 1 亿个 URL。</p>
<p data-word-paragraph="16">Write operation per second: 100 million / 24 /3600 = 1160<br>
每秒写入操作次数：1亿 / 24 /3600 = 1160</p>
<p data-word-paragraph="17">Read operation: Assuming ratio of read operation to write operation is 10:1, read operation per second: 1160 * 10 = 11,600<br>
读取操作：假设读操作与写操作的比例为10：1，每秒读取操作：1160 * 10 = 11,600</p>
<p data-word-paragraph="18">Assuming the URL shortener service will run for 10 years, this means we must support 100 million * 365 * 10 = 365 billion records.<br>
假设 URL 缩短服务将运行 10 年，这意味着我们必须支持 1 亿条 * 365 * 10 = 3650 亿条记录。</p>
<p data-word-paragraph="19">Assume average URL length is 100.<br>
假设平均 URL 长度为 100。</p>
<p data-word-paragraph="20">Storage requirement over 10 years: 365 billion * 100 bytes = 36.5 TB<br>
10 年存储需求：3650 亿 * 100 字节 = 36.5 TB</p>
<p data-word-paragraph="21">It is important for you to walk through the assumptions and calculations with your interviewer so that both of you are on the same page.<br>
你和面试官一起逐一梳理假设和计算，这样你们双方才能达成共识。</p>
<p data-word-paragraph="22">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="23">In this section, we discuss the API endpoints, URL redirecting, and URL shortening flows.<br>
在本节中，我们将讨论 API 端点、URL 重定向以及 URL 缩短流程。</p>
<p data-word-paragraph="24">API Endpoints  API 端点</p>
<p data-word-paragraph="25">API endpoints facilitate the communication between clients and servers. We will design the APIs REST-style. If you are unfamiliar with restful API, you can consult external materials, such as the one in the reference material [1]. A URL shortener primary needs two API endpoints.<br>
API 端点促进客户端与服务器之间的通信。我们将以 REST 风格设计 API。如果您不熟悉 restful API，可以参考外部材料，例如参考材料 [1] 中的材料。URL 缩短器主用需要两个 API 端点。</p>
<p data-word-paragraph="26">URL shortening. To create a new short URL, a client sends a POST request, which contains one parameter: the original long URL. The API looks like this:<br>
URL 缩短。 要创建新的短 URL，客户端发送一个 POST 请求，其中包含一个参数：原始的长 URL。API 长这样：</p>
<p data-word-paragraph="27">POST api/v1/data/shorten</p>
<p data-word-paragraph="28">- request parameter: {longUrl: longURLString}</p>
<p data-word-paragraph="29">- return: shortURL</p>
<p data-word-paragraph="30">URL redirecting. To redirect a short URL to the corresponding long URL, a client sends a GET request. The API looks like this:<br>
URL 重定向。 要将短 URL 重定向到对应的长 URL，客户端会发送 GET 请求。API 长这样：</p>
<p data-word-paragraph="31">GET api/v1/shortUrl</p>
<p data-word-paragraph="32">- return: longURL for HTTP redirection</p>
<p data-word-paragraph="33">URL redirecting  URL 重定向</p>
<p data-word-paragraph="34">Figure 1 shows what happens when you enter a tinyurl onto the browser. Once the server receives a tinyurl request, it changes the short URL to the long URL with 301 redirect.<br>
图 1 显示了在浏览器中输入 tinyurl 时会发生什么。一旦服务器收到 tinyurl 请求，它会将短 URL 更改为带有 301 重定向的长 URL。</p>
<p data-word-paragraph="35">Figure 1  图1</p>
<p data-word-paragraph="36">The detailed communication between clients and servers is shown in Figure 2.<br>
客户端与服务器之间的详细通信如图 2 所示。</p>
<p data-word-paragraph="37">Figure 2  图2</p>
<p data-word-paragraph="38">One thing worth discussing here is 301 redirect vs 302 redirect.<br>
这里值得讨论的是301重定向和302重定向。</p>
<p data-word-paragraph="39">301 redirect. A 301 redirect shows that the requested URL is “permanently” moved to the long URL. Since it is permanently redirected, the browser caches the response, and subsequent requests for the same URL will not be sent to the URL shortening service. Instead, requests are redirected to the long URL server directly.<br>
301 重定向 。301 重定向表示请求的 URL 被“永久”迁移到长 URL 上。由于该响应被永久重定向，浏览器会缓存响应，后续对同一 URL 的请求不会发送给 URL 缩短服务。相反，请求会直接重定向到长 URL 服务器。</p>
<p data-word-paragraph="40">302 redirect. A 302 redirect means that the URL is “temporarily” moved to the long URL, meaning that subsequent requests for the same URL will be sent to the URL shortening service first. Then, they are redirected to the long URL server.<br>
302 重定向 。302 重定向意味着 URL 会“暂时”移动到长 URL，这意味着后续对同一 URL 的请求将首先发送给 URL 缩短服务。然后，它们会被重定向到长 URL 服务器。</p>
<p data-word-paragraph="41">Each redirection method has its pros and cons. If the priority is to reduce the server load, using 301 redirect makes sense as only the first request of the same URL is sent to URL shortening servers. However, if analytics is important, 302 redirect is a better choice as it can track click rate and source of the click more easily.<br>
每种重定向方法都有其优缺点。如果优先级是降低服务器负载，使用 301 重定向是合理的，因为只有对同一 URL 的首次请求才会发送给 URL 缩短服务器。不过，如果分析很重要，302 重定向是更好的选择，因为它能更轻松地追踪点击率和点击来源。</p>
<p data-word-paragraph="42">The most intuitive way to implement URL redirecting is to use hash tables. Assuming the hash table stores &lt;shortURL, longURL&gt; pairs, URL redirecting can be implemented by the following:<br>
实现 URL 重定向最直观的方式是使用哈希表。假设哈希表存储 &lt;shortURL、longURL&gt; 对，URL 重定向可以通过以下方式实现：</p>
<p data-word-paragraph="43">Get longURL: longURL = hashTable.get(shortURL)<br>
获取 longURL： longURL = hashTable.get（shortURL）</p>
<p data-word-paragraph="44">Once you get the longURL, perform the URL redirect.<br>
获取 longURL 后，执行 URL 重定向。</p>
<p data-word-paragraph="45">URL shortening  URL 缩短</p>
<p data-word-paragraph="46">Let us assume the short URL looks like this: www.tinyurl.com/{hashValue}. To support the URL shortening use case, we must find a hash function fx that maps a long URL to the *hashValue*, as shown in Figure 3.<br>
假设这个短 URL 长这样：www.tinyurl.com/{hashValue}。为了支持 URL 缩短的使用场景，我们必须找到一个哈希函数 fx，将一个长 URL 映射到 *hashValue*，如图 3 所示。</p>
<p data-word-paragraph="47">Figure 3  图3</p>
<p data-word-paragraph="48">The hash function must satisfy the following requirements:<br>
哈希函数必须满足以下要求：</p>
<p data-word-paragraph="49">Each longURL must be hashed to one hashValue.<br>
每个 longURL 必须被哈希为一个 hashValue。</p>
<p data-word-paragraph="50">Each hashValue can be mapped back to the longURL.<br>
每个 hashValue 都可以映射回 longURL。</p>
<p data-word-paragraph="51">Detailed design for the hash function is discussed in deep dive.<br>
哈希函数的详细设计将在深度分析中进行讨论。</p>
<p data-word-paragraph="52">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="53">Up until now, we have discussed the high-level design of URL shortening and URL redirecting. In this section, we dive deep into the following: data model, hash function, URL shortening and URL redirecting.<br>
到目前为止，我们讨论过 URL 缩短和 URL 重定向的高级设计。在本节中，我们将深入探讨以下内容：数据模型、哈希函数、URL 缩短和 URL 重定向。</p>
<p data-word-paragraph="54">Data model  数据模型</p>
<p data-word-paragraph="55">In the high-level design, everything is stored in a hash table. This is a good starting point; however, this approach is not feasible for real-world systems as memory resources are limited and expensive. A better option is to store &lt;shortURL, longURL&gt; mapping in a relational database. Figure 4 shows a simple database table design. The simplified version of the table contains 3 columns: id, shortURL, longURL.<br>
在高层设计中，所有内容都存储在哈希表中。这是一个很好的起点;然而，这种方法在现实系统中不可行，因为内存资源有限且成本高昂。更好的选择是将 &lt;shortURL、longURL&gt; 映射存储在关系型数据库中。图 4 展示了一个简单的数据库表设计。表格的简化版本包含 3 列：id、shortURL 和 longURL。</p>
<p data-word-paragraph="56">Figure 4  图4</p>
<p data-word-paragraph="57">Hash function  哈希函数</p>
<p data-word-paragraph="58">Hash function is used to hash a long URL to a short URL, also known as hashValue.<br>
哈希函数用于将一个较长的 URL 哈希成一个短 URL，也称为 hashValue。</p>
<p data-word-paragraph="59">Hash value length  哈希值长度</p>
<p data-word-paragraph="60">The hashValue consists of characters from [0-9, a-z, A-Z], containing 10 + 26 + 26 = 62 possible characters. To figure out the length of hashValue, find the smallest n such that 62^n ≥ 365 billion. The system must support up to 365 billion URLs based on the back of the envelope estimation. Table 1 shows the length of hashValue and the corresponding maximal number of URLs it can support.<br>
hashValue 由 [0-9， a-z， A-Z] 中的字符组成，包含 10 + 26 + 26 = 62 个可能字符。要求出 hashValue 的长度，请求最小 n，使得 62^n ≥ 3650 亿 。系统必须支持多达 3650 亿个 URL，基于估计的实际规模。表 1 显示了 hashValue 的长度以及它可支持的最大 URL 数量。</p>
<table class="word-original-table">
<tr>
<td>n</td>
<td>Maximal number of URLs  最大 URL 数量</td>
</tr>
<tr>
<td>1</td>
<td>62^1 = 62</td>
</tr>
<tr>
<td>2</td>
<td>62^2 = 3,844</td>
</tr>
<tr>
<td>3</td>
<td>62^3 = 238,328</td>
</tr>
<tr>
<td>4</td>
<td>62^ 4 = 14,776,336</td>
</tr>
<tr>
<td>5</td>
<td>62^5 = 916,132,832</td>
</tr>
<tr>
<td>6</td>
<td>62^6 = 56,800,235,584</td>
</tr>
<tr>
<td>7</td>
<td>62^7 = 3,521,614,606,208 = ~3.5 trillion
62^7 = 3,521,614,606,208 = ~3.5 万亿</td>
</tr>
<tr>
<td>8</td>
<td>62^8 = 218,340,105,584,896</td>
</tr>
</table>
<p data-word-paragraph="61">Table 1  表1</p>
<p data-word-paragraph="62">When n = 7, 62 ^ n = ~3.5 trillion, 3.5 trillion is more than enough to hold 365 billion URLs, so the length of hashValue is 7.<br>
当 n = 7、62 ^ n = ~3.5 万亿时，3.5 万亿已经足够容纳 3650 亿个 URL，因此 hashValue 的长度为 7。</p>
<p data-word-paragraph="63">We will explore two types of hash functions for a URL shortener. The first one is “hash + collision resolution”, and the second one is “base 62 conversion.” Let us look at them one by one.<br>
我们将探讨两种用于 URL 缩短器的哈希函数。第一个是“哈希+碰撞解析”，第二个是“62 基制转换”。让我们逐一看看。</p>
<p data-word-paragraph="64">Hash + collision resolution<br>
哈希 + 碰撞分辨率</p>
<p data-word-paragraph="65">To shorten a long URL, we should implement a hash function that hashes a long URL to a 7-character string. A straightforward solution is to use well-known hash functions like CRC32, MD5, or SHA-1. The following table compares the hash results after applying different hash functions on this URL:<br>
要缩短一个较长的 URL，我们应该实现一个哈希函数，将一个较长的 URL 哈希成一个 7 字符的字符串。一个简单的解决方案是使用诸如 CRC32、MD5 或 SHA-1 等知名的哈希函数。下表比较了对该 URL 应用不同哈希函数后的哈希结果：<br>
https://en.wikipedia.org/wiki/Systems_design</p>
<table class="word-original-table">
<tr>
<td>Hash function  哈希函数</td>
<td>Hash value (Hexadecimal)  哈希值（十六进制）</td>
</tr>
<tr>
<td>CRC32</td>
<td>5cb54054</td>
</tr>
<tr>
<td>MD5</td>
<td>5a62509a84df9ee03fe1230b9df8b84e</td>
</tr>
<tr>
<td>SHA-1</td>
<td>0eeae7916c06853901d9ccbefbfcaf4de57ed85b</td>
</tr>
</table>
<p data-word-paragraph="66">Table 2  表2</p>
<p data-word-paragraph="67">As shown in Table 2, even the shortest hash value (from CRC32) is too long (more than 7 characters). How can we make it shorter?<br>
如表 2 所示，即使是最短的哈希值（来自 CRC32）也过长（超过 7 个字符）。我们怎么才能把它缩短一点？</p>
<p data-word-paragraph="68">The first approach is to collect the first 7 characters of a hash value; however, this method can lead to hash collisions. To resolve hash collisions, we can recursively append a new predefined string until no more collision is discovered. This process is explained in Figure 5.<br>
第一种方法是收集哈希值的前7个字符;然而，这种方法可能导致哈希碰撞。为了解决哈希碰撞，我们可以递归地添加一个新的预定义字符串，直到发现没有新的碰撞。这一过程在图5中进行了说明。</p>
<p data-word-paragraph="69">Figure 5  图 5</p>
<p data-word-paragraph="70">This method can eliminate collision; however, it is expensive to query the database to check if a shortURL exists for every request. A technique called bloom filters [2] can improve performance. A bloom filter is a space-efficient probabilistic technique to test if an element is a member of a set. Refer to the reference material [2] for more details.<br>
这种方法可以消除碰撞;然而，查询数据库以检查每个请求是否存在 shortURL 是成本高昂的。一种称为光晕滤波器[2]的技术可以提升性能。泛光滤波器是一种节省空间的概率技术，用于测试某个元素是否属于某个集合。更多详情请参阅参考资料[2]。</p>
<p data-word-paragraph="71">Base 62 conversion  Base 62 改装</p>
<p data-word-paragraph="72">Base conversion is another approach commonly used for URL shorteners. Base conversion helps to convert the same number between its different number representation systems. Base 62 conversion is used as there are 62 possible characters for hashValue. Let us use an example to explain how the conversion works: convert 1115710 to base 62 representation (1115710 represents 11157 in a base 10 system).<br>
基础转换是 URL 缩短器常用的另一种方法。基数转换有助于将同一数字在其不同的数字表示系统之间进行转换。由于 hashValue 有 62 个可能字符，因此采用 62 基制转换。让我们用一个例子来解释转换是如何进行的：将 11157 10 转换为 62 进制表示（在 10 进制系统中 10 ，11157 代表 11157）。</p>
<p data-word-paragraph="73">From its name, base 62 is a way of using 62 characters for encoding. The mappings are: 0-0, ..., 9-9, 10-a, 11-b, ..., 35-z, 36-A, ..., 61-Z, where ‘a’ stands for 10, ‘Z’ stands for 61, etc.<br>
从名字来看，基数 62 是一种使用 62 字符进行编码的方式。映射方式为：0-0、...、9-9、10-a、11-b、...、35-z、36-A、...、61-Z，其中 “a”代表 10，“Z”代表 61，依此类推。</p>
<p data-word-paragraph="74">1115710 = 2 x 622 + 55 x 621 + 59 x 620 = [2, 55, 59] -&gt; [2, T, X] in base 62 representation. Figure 6 shows the conversation process.<br>
11157 10  = 2 x 62 2  + 55 x 62 1 + 59 x 62 0  = [2， 55， 59] -&gt; [2， T， X]，在 62 进制表示中。图 6 显示了对话过程。</p>
<p data-word-paragraph="75">Figure 6  图6</p>
<p data-word-paragraph="76">Thus, the short URL is https://tinyurl.com/2TX<br>
因此，短 URL 为 https://tinyurl.com/ 2TX</p>
<p data-word-paragraph="77">Comparison of the two approaches<br>
两种方法的比较</p>
<p data-word-paragraph="78">Table 3 shows the differences of the two approaches.<br>
表3展示了两种方法的差异。</p>
<table class="word-original-table">
<tr>
<td>Hash + collision resolution
哈希 + 碰撞分辨率</td>
<td>Base 62 conversion  Base 62 改装</td>
</tr>
<tr>
<td>Fixed short URL length.  修正了短 URL 长度。</td>
<td>Short URL length is not fixed. It goes up with the ID.
短 URL 长度并不固定。它会和身份证一起上去。</td>
</tr>
<tr>
<td>Does not need a unique ID generator.
不需要唯一 ID 生成器。</td>
<td>This option depends on a unique ID generator.
此选项依赖于唯一 ID 生成器。</td>
</tr>
<tr>
<td>Collision is possible and needs to be resolved.
碰撞是可能的，需要解决。</td>
<td>Collision is not possible because ID is unique.
碰撞是不可能的，因为 ID 是唯一的。</td>
</tr>
<tr>
<td>It’s not possible to figure out the next available short URL because it doesn’t depend on ID.
无法确定下一个可用的短 URL，因为它不依赖于 ID。</td>
<td>It is easy to figure out what is the next available short URL if ID increments by 1 for a new entry. This can be a security concern.
如果新条目的 ID 增加 1，你很容易推算出下一个可用的短 URL。这可能是一个安全隐患。</td>
</tr>
</table>
<p data-word-paragraph="79">Table 3  表3</p>
<p data-word-paragraph="80">URL shortening deep dive<br>
URL 缩短深度解析</p>
<p data-word-paragraph="81">As one of the core pieces of the system, we want the URL shortening flow to be logically simple and functional. Base 62 conversion is used in our design. We build the following diagram (Figure 7) to demonstrate the flow.<br>
作为系统的核心部分之一，我们希望 URL 缩短流程在逻辑上简单且实用。我们的设计采用了 62 基数转换。我们绘制下图（图 7）以展示这一流动过程。</p>
<p data-word-paragraph="82">Figure 7  图7</p>
<p data-word-paragraph="83">longURL is the input.<br>
LongURL 是输入。</p>
<p data-word-paragraph="84">The system checks if the longURL is in the database.<br>
系统检查 longURL 是否在数据库中。</p>
<p data-word-paragraph="85">If it is, it means the longURL was converted to shortURL before. In this case, fetch the shortURL from the database and return it to the client.<br>
如果是，说明 longURL 之前已经被转换成 shortURL。在这种情况下，从数据库获取 shortURL 并将其返回给客户端。</p>
<p data-word-paragraph="86">If not, the longURL is new. A new unique ID (primary key) Is generated by the unique ID generator.<br>
如果没有，则 longURL 是新的。由唯一 ID 生成器生成一个新的唯一 ID（主键）。</p>
<p data-word-paragraph="87">Convert the ID to shortURL with base 62 conversion.<br>
将 ID 转换为 shortURL，并采用 62 进制转换。</p>
<p data-word-paragraph="88">Create a new database row with the ID, shortURL, and longURL.<br>
创建一个包含 ID、shortURL 和 longURL 的新数据库行。</p>
<p data-word-paragraph="89">To make the flow easier to understand, let us look at a concrete example.<br>
为了让流程更容易理解，让我们来看一个具体例子。</p>
<p data-word-paragraph="90">Assuming the input longURL is: https://en.wikipedia.org/wiki/Systems_design<br>
假设输入 longURL 为：https://en.wikipedia.org/wiki/Systems_design</p>
<p data-word-paragraph="91">Unique ID generator returns ID: 2009215674938.<br>
唯一 ID 生成器返回 ID： 2009215674938。</p>
<p data-word-paragraph="92">Convert the ID to shortURL using the base 62 conversion. ID (2009215674938) is converted to “zn9edcu”.<br>
使用基础 62 转换将 ID 转换为 shortURL。ID （2009215674938） 转换为“zn9edcu”。</p>
<p data-word-paragraph="93">Save ID, shortURL, and longURL to the database as shown in Table 4.<br>
将 ID、shortURL 和 longURL 保存到数据库中，如表 4 所示。</p>
<table class="word-original-table">
<tr>
<td>id</td>
<td>shortURL</td>
<td>longURL</td>
</tr>
<tr>
<td>2009215674938</td>
<td>zn9edcu</td>
<td>https://en.wikipedia.org/wiki/Systems_design</td>
</tr>
</table>
<p data-word-paragraph="94">Table 4  表4</p>
<p data-word-paragraph="95">The distributed unique ID generator is worth mentioning. Its primary function is to generate globally unique IDs, which are used for creating shortURLs. In a highly distributed environment, implementing a unique ID generator is challenging. Luckily, we have already discussed a few solutions in the “Design A Unique ID Generator in Distributed Systems” chapter. You can refer back to it to refresh your memory.<br>
值得一提的是分布式唯一 ID 生成器。其主要功能是生成全球唯一的 ID，用于创建 shortURLs。在高度分布的环境中，实现唯一 ID 生成器具有挑战性。幸运的是，我们已经在“分布式系统中设计唯一 ID 生成器”章节中讨论了几个解决方案。你可以回头看它来回忆。</p>
<p data-word-paragraph="96">URL redirecting deep dive<br>
URL 重定向深度解析</p>
<p data-word-paragraph="97">Figure 8 shows the detailed design of the URL redirecting. As there are more reads than writes, &lt;shortURL, longURL&gt; mapping is stored in a cache to improve performance.<br>
图 8 展示了 URL 重定向的详细设计。由于读取次数多于写值，&lt;shortURL 和 longURL&gt; 映射会存储在缓存中以提升性能。</p>
<p data-word-paragraph="98">Figure 8  图8</p>
<p data-word-paragraph="99">The flow of URL redirecting is summarized as follows:<br>
URL 重定向的流程总结如下：</p>
<p data-word-paragraph="100">A user clicks a short URL link: https://tinyurl.com/zn9edcu<br>
用户点击一个短的 URL 链接：https://tinyurl.com/zn9edcu</p>
<p data-word-paragraph="101">The load balancer forwards the request to web servers.<br>
负载均衡器将请求转发到 Web 服务器。</p>
<p data-word-paragraph="102">If a shortURL is already in the cache, return the longURL directly.<br>
如果缓存中已有 shortURL，则直接返回 longURL。</p>
<p data-word-paragraph="103">If a shortURL is not in the cache, fetch the longURL from the database. If it is not in the database, it is likely a user entered an invalid shortURL.<br>
如果缓存中不存在 shortURL，请从数据库中获取 longURL。如果数据库中不存在，很可能是用户输入了无效的 shortURL。</p>
<p data-word-paragraph="104">The longURL is returned to the user.<br>
长 URL 会返回给用户。</p>
<p data-word-paragraph="105">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="106">In this chapter, we talked about the API design, data model, hash function, URL shortening, and URL redirecting.<br>
在本章中，我们讨论了 API 设计、数据模型、哈希函数、URL 缩短和 URL 重定向。</p>
<p data-word-paragraph="107">If there is extra time at the end of the interview, here are a few additional talking points.<br>
如果面试结束时还有额外时间，这里有几个额外的谈话要点。</p>
<p data-word-paragraph="108">Rate limiter: A potential security problem we could face is that malicious users send an overwhelmingly large number of URL shortening requests. Rate limiter helps to filter out requests based on IP address or other filtering rules. If you want to refresh your memory about rate limiting, refer to the “Design a rate limiter” chapter.<br>
速率限制器：我们可能面临的一个潜在安全问题是，恶意用户会发送大量 URL 缩短请求。速率限制器有助于根据 IP 地址或其他过滤规则过滤请求。如果你想回顾一下关于速率限制的知识，请参阅“设计速率限制器”章节。</p>
<p data-word-paragraph="109">Web server scaling: Since the web tier is stateless, it is easy to scale the web tier by adding or removing web servers.<br>
Web 服务器扩展：由于 Web 层是无状态的，可以通过添加或移除 Web 服务器来轻松扩展 Web 层。</p>
<p data-word-paragraph="110">Database scaling: Database replication and sharding are common techniques.<br>
数据库扩展：数据库复制和分片是常见技术。</p>
<p data-word-paragraph="111">Analytics: Data is increasingly important for business success. Integrating an analytics solution to the URL shortener could help to answer important questions like how many people click on a link? When do they click the link? etc.<br>
分析：数据对业务成功日益重要。将分析解决方案集成到 URL 缩短器中，可能有助于回答诸如有多少人点击一个链接等重要问题。他们什么时候点击链接？等等。</p>
<p data-word-paragraph="112">Availability, consistency, and reliability. These concepts are at the core of any large system’s success. We discussed them in detail in the &quot;Scale From Zero To Millions Of Users&quot; chapter, please refresh your memory on these topics.<br>
可用性、一致性和可靠性。这些理念是任何大型系统成功的核心。我们在“从零到百万用户的规模”章节中详细讨论了这些内容，请大家回顾一下这些主题。</p>
<p data-word-paragraph="113">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="114">Reference materials  参考材料</p>
<p data-word-paragraph="115">[1] A RESTful Tutorial: https://www.restapitutorial.com/index.html<br>
[1] 一个 RESTful 教程：https://www.restapitutorial.com/index.html</p>
<p data-word-paragraph="116">[2] Bloom filter: https://en.wikipedia.org/wiki/Bloom_filter<br>
[2] 泛光滤镜：https://en.wikipedia.org/wiki/Bloom_filter</p>
</div>

## 第一步　理解问题并确定设计范围 {#part-1}

设计一个类似 TinyURL 的短网址服务，是一道经典的系统设计面试题。这类问题有意留下了许多细节，先通过提问明确边界。

**候选人**　能举例说明它怎样工作吗？  
**面试官**　原地址为 `https://www.systeminterview.com/q=chatsystem&c=loggedin&v=v3&l=long`，服务为它生成短别名 `https://tinyurl.com/y7keocwj`。点击别名就会跳到原地址。

**候选人**　流量有多大？  
**面试官**　每天生成一亿条短网址。

**候选人**　短网址要多长？  
**面试官**　越短越好。

**候选人**　短码能用哪些字符？  
**面试官**　数字 0 到 9、英文小写字母 a 到 z 和大写字母 A 到 Z。

**候选人**　可以删除或修改吗？  
**面试官**　为简化问题，先假设都不允许。

基本用例是输入长网址得到短网址，以及访问短网址跳转到原网址。还要考虑高可用性、可扩展性和容错。

### 粗略估算 {#part-2}

- 每天写入一亿条，平均每秒写入 `100,000,000 ÷ 24 ÷ 3,600 ≈ 1,160` 条。
- 假设读写比为 10∶1，每秒约读 `1,160 × 10 = 11,600` 次。
- 按运行十年计算，累计 `1 亿 × 365 × 10 = 3,650 亿` 条。
- 假设原网址平均长度为 100，按每条 100 字节估算，十年需要 `3,650 亿 × 100 字节 = 36.5 TB`。

把假设和计算过程讲给面试官听，确保双方使用同一套口径。

## 第二步　提出总体设计并达成共识 {#part-3}

先确定 API，再分别看访问与生成短网址的流程。

### 两个 API 端点 {#part-4}

客户端通过 API 和服务器通信。这里采用 REST 风格 [\[1\]](#ref-1)，主要需要两个端点。创建时发送 POST 请求，唯一的参数是原来的长网址。

```text
POST api/v1/data/shorten
请求参数  {longUrl: longURLString}
返回      shortURL
```

跳转时，客户端发送 GET 请求。服务端查找长网址，用它构造 HTTP 重定向响应。

```text
GET api/v1/shortUrl
返回      用于 HTTP 重定向的 longURL
```

### 网址重定向 {#part-5}

把 TinyURL 短网址输入浏览器后，服务器收到请求，通过 301 响应把浏览器引向长网址。

**图 8-1.** 响应中的状态码和 Location 字段指明跳转方式与目标

![响应中的状态码和 Location 字段指明跳转方式与目标](/design-notes/cases/ch8/fig-8-1.svg)

客户端与两台服务器之间的交互见 [图 8-2](#fig-8-2)。

**图 8-2.** 浏览器先访问短网址服务，再请求目标站点

![浏览器先访问短网址服务，再请求目标站点](/design-notes/cases/ch8/fig-8-2.svg)

这里要比较两种重定向。

**301 永久重定向**表示资源已永久移到长网址。浏览器可以缓存响应，再次访问同一个短网址时就可能直接向原站发请求，减轻短网址服务器的负担。

**302 临时重定向**表示资源暂时移到长网址。按本例的缓存假设，下一次访问仍先到短网址服务，再去原站。需要统计点击次数和来源时，302 更便于观察每次访问。

最简单的实现是用哈希表保存 `<shortURL, longURL>`。先执行 `longURL = hashTable.get(shortURL)`，取出原地址，再进行重定向。

### 缩短网址 {#part-6}

假设短网址形如 `www.tinyurl.com/{hashValue}`。需要一个函数 fx，把长网址映射成其中的短码。

**图 8-3.** 将长网址映射为短码，再拼接短域名

![将长网址映射为短码，再拼接短域名](/design-notes/cases/ch8/fig-8-3.svg)

每个长网址应当对应一个短码。给定短码，也必须能找到原地址。下一步讨论怎样实现这种映射。

## 第三步　深入设计 {#part-7}

接下来讨论数据模型、短码生成函数，以及创建和跳转的具体步骤。

### 数据模型 {#part-8}

全部数据都放在哈希表中容易理解，但内存容量有限且价格高。更实际的做法是把映射存入关系型数据库。简化后的表包含 id、shortURL、longURL 三列。

**图 8-4.** url 表以 id 为主键，另外两列保存短码和原地址

![url 表以 id 为主键，另外两列保存短码和原地址](/design-notes/cases/ch8/fig-8-4.svg)

### 短码需要多少位 {#part-9}

短码共有 `10 + 26 + 26 = 62` 种字符。根据前面的十年估计，需要找到满足 `62ⁿ ≥ 3,650 亿` 的最小整数 n。

**表 8-1.** 短码长度与最多可表示的网址数量

| 长度 n | 容量 |
| :--- | :--- |
| 1 | 62 |
| 2 | 3,844 |
| 3 | 238,328 |
| 4 | 14,776,336 |
| 5 | 916,132,832 |
| 6 | 56,800,235,584 |
| 7 | 3,521,614,606,208，约 3.5 万亿 |
| 8 | 218,340,105,584,896 |

6 位不够，7 位约能表示 3.5 万亿种组合，已经足够。下面比较哈希加冲突处理与 Base62 进制转换两种做法。

### 哈希与冲突处理 {#part-10}

要把长网址变成 7 个字符，可以先尝试 CRC32、MD5 或 SHA-1。以下是针对 `https://en.wikipedia.org/wiki/Systems_design` 的原文示例。

**表 8-2.** 不同函数输出的十六进制结果

| 函数 | 十六进制值 |
| :--- | :--- |
| CRC32 | 5cb54054 |
| MD5 | 5a62509a84df9ee03fe1230b9df8b84e |
| SHA-1 | 0eeae7916c06853901d9ccbefbfcaf4de57ed85b |

连最短的 CRC32 结果也超过 7 个字符。截取前 7 个字符可以缩短结果，但不同网址可能得到同一短码。遇到冲突，就在输入后追加预先约定的字符串并重算，直到找到可用短码。

**图 8-5.** 发现候选短码已占用时，修改输入并重新计算

![发现候选短码已占用时，修改输入并重新计算](/design-notes/cases/ch8/fig-8-5.svg)

每次请求都要访问数据库检查短码是否存在，成本很高。布隆过滤器 [\[2\]](#ref-2) 是一种节省空间的概率型集合查询结构，可以用来减少查询次数。

### Base62 进制转换 {#part-11}

进制转换改变同一个数的表示方式。这里有 62 种字符，所以采用 62 进制。字符表的顺序为 `0–9、a–z、A–Z`，其中 a 代表 10，b 代表 11，z 代表 35，A 代表 36，Z 代表 61。

以十进制的 11157 为例，`11157 = 2 × 62² + 55 × 62¹ + 59 × 62⁰`。三个数位 2、55、59 分别对应 2、T、X。

**图 8-6.** 连续除以 62，把余数从下往上读成 2TX

![连续除以 62，把余数从下往上读成 2TX](/design-notes/cases/ch8/fig-8-6.svg)

因此短网址为 `https://tinyurl.com/2TX`。

### 两种方法的比较 {#part-12}

**表 8-3.** 截断哈希与 Base62 的取舍

| 哈希加冲突处理 | Base62 转换 |
| :--- | :--- |
| 短码长度固定 | 长度随 ID 增大而增长 |
| 无须唯一 ID 生成器 | 依赖唯一 ID 生成器 |
| 可能发生冲突，需要处理 | 只要 ID 唯一且保留完整编码，就不会重码 |
| 不依赖顺序 ID，难以推断下一个短码 | 若 ID 逐次加一，下一个短码容易预测，存在安全隐患 |

### 创建短网址的完整流程 {#part-13}

我们采用 Base62，尽量让创建流程保持简单。

**图 8-7.** 先检查长网址是否已存在，只有新网址需要申请 ID

![先检查长网址是否已存在，只有新网址需要申请 ID](/design-notes/cases/ch8/fig-8-7.svg)

- 接收长网址。
- 在数据库中查询该长网址。
- 如果已有记录，取出原先的短网址返回。
- 否则让唯一 ID 生成器分配一个新主键。
- 把该 ID 编成 Base62 短码。
- 将 ID、短码和长网址写入一行新记录。

例如，输入 `https://en.wikipedia.org/wiki/Systems_design`，生成器返回 `2009215674938`，转成 Base62 得到 `zn9edcu`。数据库保存如下记录。

**表 8-4.** 一次创建得到的持久化记录

| id | shortURL | longURL |
| :--- | :--- | :--- |
| 2009215674938 | zn9edcu | https://en.wikipedia.org/wiki/Systems_design |

生成器负责提供全局唯一 ID。在高度分布式的环境中实现这一点并不容易，可以回看[第 7 章](/design-notes/cases/ch7/)中比较过的几种方案。

### 访问短网址的完整流程 {#part-14}

读流量远大于写流量，适合把短网址到长网址的映射放入缓存。

**图 8-8.** 负载均衡器转发请求，Web 服务器先查缓存，再查数据库

![负载均衡器转发请求，Web 服务器先查缓存，再查数据库](/design-notes/cases/ch8/fig-8-8.svg)

- 用户点击 `https://tinyurl.com/zn9edcu`。
- 负载均衡器把请求转给 Web 服务器。
- 缓存命中就直接取得长网址。
- 未命中则查数据库。如果库里也没有，用户很可能输入了无效短网址。
- 把长网址作为跳转目标返回给用户。

## 第四步　总结 {#part-15}

本章讨论了接口、数据模型、短码生成、创建和重定向。面试还有时间时，可以继续讨论以下问题。

- **限流**　按 IP 或其他规则过滤大量恶意创建请求，见[第 4 章](/design-notes/cases/ch4/)。
- **Web 层扩展**　服务器无状态，可以按需增减。
- **数据库扩展**　常用手段包括复制与分片。
- **访问分析**　记录有多少人点击链接、何时点击等信息。
- **可用性、一致性与可靠性**　这些问题贯穿大型系统设计，参见[第 1 章](/design-notes/cases/ch1/)。

## 参考资料 {#references}

**[1]** [A RESTful Tutorial](https://www.restapitutorial.com/index.html)
{#ref-1 .case-source}

**[2]** [Bloom filter](https://en.wikipedia.org/wiki/Bloom_filter)
{#ref-2 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>网址与响应 · 5 组</summary>
  <div><ul>
<li><strong>短码</strong>　短域名之后用于识别记录的字符序列。</li>
<li><strong>重定向</strong>　服务端让浏览器转到另一个网址。</li>
<li><strong>Location</strong>　HTTP 响应中指明跳转目标的字段。</li>
<li><strong>REST</strong>　本例用 POST 创建资源，用 GET 发起访问。</li>
<li><strong>读写比</strong>　在同一时间内读请求数与写请求数之比。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>生成与存储 · 6 组</summary>
  <div><ul>
<li><strong>哈希</strong>　把输入映射成一段结果。</li>
<li><strong>冲突</strong>　不同输入得到相同的候选短码。</li>
<li><strong>Base62</strong>　用 62 个不同字符表示整数的编码。</li>
<li><strong>主键</strong>　在数据库表里唯一识别一行记录的字段。</li>
<li><strong>布隆过滤器</strong>　能排除确定不存在的成员，也可能误报存在。</li>
<li><strong>缓存</strong>　保存常用映射，减少重复查库。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

短网址系统要完成两个方向的转换，创建时把长地址映射到短码，访问时根据短码找回原地址。先用十年的记录数确定编码空间，再比较截断哈希与整数转 Base62 的取舍。本章采用全局唯一 ID 和 Base62，并把常用映射放入缓存。重定向状态码还会影响服务端负载和点击统计。

## 三、按原文顺序梳理的 36 个知识点 {#study-points}

### 第一步　理解问题并确定设计范围 {#study-part-1}

[回看译文](#part-1)
{.study-source}

1. *核心* **创建**　根据长地址生成短别名。
2. *核心* **重定向**　根据短别名找到原地址。
3. *支撑* **字符范围**　数字和大小写英文字母共 62 种。
4. *支撑* **生命周期**　暂不考虑修改与删除。

### 粗略估算 {#study-part-2}

[回看译文](#part-2)
{.study-source}

5. *核心* **容量依据**　以十年的累计创建量确定编码空间。
6. *支撑* **写请求**　平均约 1,160 次每秒。
7. *支撑* **读请求**　以十倍读流量得到每秒 11,600 次。
8. *支撑* **存储估计**　只按每条 100 字节估算得到 36.5 TB。

### 两个 API 端点 {#study-part-4}

[回看译文](#part-4)
{.study-source}

9. *核心* **创建接口**　POST 携带原网址。
10. *核心* **访问接口**　GET 根据短码找到跳转目标。

### 网址重定向 {#study-part-5}

[回看译文](#part-5) · [图 8-1](#fig-8-1) · [图 8-2](#fig-8-2)
{.study-source}

11. *核心* **301**　浏览器复用永久跳转结果时可以绕过短网址服务。
12. *核心* **302**　临时跳转有助于保留服务端的点击观测。
13. *支撑* **查找方向**　以短网址为键取出长网址。

### 缩短网址 {#study-part-6}

[回看译文](#part-6) · [图 8-3](#fig-8-3)
{.study-source}

14. *核心* **双向需求**　创建时要得到别名，访问时要能查回原网址。

### 数据模型 {#study-part-8}

[回看译文](#part-8) · [图 8-4](#fig-8-4)
{.study-source}

15. *核心* **持久存储**　关系型数据库保存映射，减少对大容量内存的依赖。
16. *支撑* **三个字段**　主键、短码、长网址各有用途。

### 短码需要多少位 {#study-part-9}

[回看译文](#part-9) · [表 8-1](#tbl-8-1)
{.study-source}

17. *核心* **长度下界**　用需要容纳的记录总数反推字符数。
18. *支撑* **六位上限**　约 568 亿个组合无法装下 3,650 亿条记录。
19. *支撑* **七位上限**　约 3.5 万亿个组合满足容量要求。

### 哈希与冲突处理 {#study-part-10}

[回看译文](#part-10) · [表 8-2](#tbl-8-2) · [图 8-5](#fig-8-5)
{.study-source}

20. *核心* **截断代价**　不同长网址可能得到同一个前缀。
21. *核心* **冲突处理**　追加约定字符串后再试。
22. *支撑* **存在性判断**　先用布隆过滤器排除确定不存在的候选。

### Base62 进制转换 {#study-part-11}

[回看译文](#part-11) · [图 8-6](#fig-8-6)
{.study-source}

23. *核心* **进制转换**　用不同字符表示同一个整数。
24. *核心* **字符表**　字母大小写占据不同数位。
25. *背景* **手算示例**　11157 依次得到余数 59、55、2，逆序读成 2TX。

### 两种方法的比较 {#study-part-12}

[回看译文](#part-12) · [表 8-3](#tbl-8-3)
{.study-source}

26. *核心* **前提**　完整的 Base62 编码依赖唯一整数。
27. *支撑* **可预测性**　顺序分配的 ID 可能暴露下一个短码。

### 创建短网址的完整流程 {#study-part-13}

[回看译文](#part-13) · [图 8-7](#fig-8-7) · [表 8-4](#tbl-8-4)
{.study-source}

28. *核心* **重复提交**　已有长网址直接返回旧短码。
29. *核心* **新记录**　分配 ID、转换进制、写入映射。
30. *背景* **示例主键**　2009215674938 对应 zn9edcu。

### 访问短网址的完整流程 {#study-part-14}

[回看译文](#part-14) · [图 8-8](#fig-8-8)
{.study-source}

31. *核心* **读路径**　优先查缓存，未命中再查数据库。
32. *支撑* **无效输入**　数据库中也找不到映射时才考虑短码有误。

### 第四步　总结 {#study-part-15}

[回看译文](#part-15)
{.study-source}

33. *支撑* **流量控制**　限制异常创建请求。
34. *支撑* **横向扩展**　无状态服务可以增减实例。
35. *支撑* **数据扩展**　采用复制和分片。
36. *支撑* **统计指标**　关注点击人数、时间和来源。

## 四、逻辑关系 {#relations}

- 累计记录数 `--递进-->` 确定编码空间 `--递进-->` 选择短码长度
- 哈希截断 `--因果-->` 可能重码 `--递进-->` 检查并重试
- 已存在的长网址 `--对比-->` 需要新建的长网址
- 唯一 ID `--递进-->` Base62 编码 `--递进-->` 保存映射
- 读多写少 `--因果-->` 缓存热点映射

## 五、易混淆点 {#mixups}

1. **7 位是所有短码的固定长度吗？** 它是容量估算的结果。直接编码较小的 ID 可以更短。
2. **为什么不能直接从哈希值还原网址？** 这里靠保存的映射查回原地址。
3. **Base62 可以直接还原长网址吗？** 解码得到的是 ID，还需要读取对应的数据库记录。
4. **301 和 302 的区别只在速度吗？** 两者表示永久与临时跳转，缓存行为还会影响服务能观测到的点击次数。
5. **缓存没命中就是无效链接吗？** 数据库中可能仍有该记录。
6. **36.5 TB 是完整部署成本吗？** 原文估算只按每条网址 100 字节计算，没有计入其他字段和副本。

## 六、一句话总结 {#takeaway}

用唯一 ID 生成短码，持久保存映射，通过缓存加快跳转。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
