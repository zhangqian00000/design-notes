# 第 13 章 · 设计搜索自动补全系统
[ByteByteGo · Design A Search Autocomplete System](https://bytebytego.com/courses/system-design-interview/design-a-search-autocomplete-system)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A Search Autocomplete System<br>
设计搜索自动补全系统</p>
<p data-word-paragraph="2">When searching on Google or shopping at Amazon, as you type in the search box, one or more matches for the search term are presented to you. This feature is referred to as autocomplete, typeahead, search-as-you-type, or incremental search. Figure 1 presents an example of a Google search showing a list of autocompleted results when “dinner” is typed into the search box. Search autocomplete is an important feature of many products. This leads us to the interview question: design a search autocomplete system, also called “design top k” or “design top k most searched queries”.<br>
在谷歌搜索或亚马逊购物时，当你在搜索框中输入时，系统会显示一个或多个匹配该搜索词的匹配对象。此功能被称为自动补全、提前输入、边输入边搜索或增量搜索。图 1 展示了 Google 搜索中当在搜索框中输入“dinner”时，显示自动填写结果列表的示例。搜索自动补全是许多产品的重要功能。这就引出了面试问题：设计一个搜索自动补全系统，也称为“设计前 k 条”或“设计最热门搜索查询”。</p>
<p data-word-paragraph="3">Figure 1  图1</p>
<p data-word-paragraph="4">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="5">The first step to tackle any system design interview question is to ask enough questions to clarify requirements. Here is an example of candidate-interviewer interaction:<br>
应对任何系统设计面试问题的第一步，就是问足够多的问题来澄清需求。以下是候选人与面试官互动的一个示例：</p>
<p data-word-paragraph="6">Candidate: Is the matching only supported at the beginning of a search query or in the middle as well?<br>
候选人：匹配只支持在搜索查询开头，还是在搜索查询中间也支持？<br>
Interviewer: Only at the beginning of a search query.<br>
采访者 ：仅在搜索查询开头。</p>
<p data-word-paragraph="7">Candidate: How many autocomplete suggestions should the system return?<br>
候选人 ：系统应返回多少个自动补全建议？<br>
Interviewer: 5  采访者 ：5</p>
<p data-word-paragraph="8">Candidate: How does the system know which 5 suggestions to return?<br>
候选人 ：系统如何判断要回复哪 5 个建议？<br>
Interviewer: This is determined by popularity, decided by the historical query frequency.<br>
采访者：这取决于受欢迎程度，也取决于历史查询频率。</p>
<p data-word-paragraph="9">Candidate: Does the system support spell check?<br>
候选人 ：系统支持拼写检查吗？<br>
Interviewer: No, spell check or autocorrect is not supported.<br>
采访者 ：不支持拼写检查或自动更正。</p>
<p data-word-paragraph="10">Candidate: Are search queries in English?<br>
候选人 ：搜索查询是用英语进行的吗？<br>
Interviewer: Yes. If time allows at the end, we can discuss multi-language support.<br>
采访者 ：是的。如果时间允许，最后我们可以讨论多语言支持。</p>
<p data-word-paragraph="11">Candidate: Do we allow capitalization and special characters?<br>
候选人 ：我们允许使用大写和特殊字符吗？<br>
Interviewer: No, we assume all search queries have lowercase alphabetic characters.<br>
采访者 ：不，我们假设所有搜索查询都包含小写字母。</p>
<p data-word-paragraph="12">Candidate: How many users use the product?<br>
候选人：有多少用户使用该产品？<br>
Interviewer: 10 million DAU.<br>
采访者 ：1000 万 DAU。</p>
<p data-word-paragraph="13">Requirements  要求</p>
<p data-word-paragraph="14">Here is a summary of the requirements:<br>
以下是要求的摘要：</p>
<p data-word-paragraph="15">Fast response time: As a user types a search query, autocomplete suggestions must show up fast enough. An article about Facebook’s autocomplete system [1] reveals that the system needs to return results within 100 milliseconds. Otherwise it will cause stuttering.<br>
快速响应时间：当用户输入搜索查询时，自动补全建议必须足够快地显示。一篇关于 Facebook 自动补全系统的文章[1]显示，该系统需要在 100 毫秒内返回结果。否则会导致卡顿。</p>
<p data-word-paragraph="16">Relevant: Autocomplete suggestions should be relevant to the search term.<br>
相关性：自动补全建议应与搜索词相关。</p>
<p data-word-paragraph="17">Sorted: Results returned by the system must be sorted by popularity or other ranking models.<br>
已排序：系统返回的结果必须按受欢迎程度或其他排名模型进行排序。</p>
<p data-word-paragraph="18">Scalable: The system can handle high traffic volume.<br>
可扩展性：系统能够处理高流量。</p>
<p data-word-paragraph="19">Highly available: The system should remain available and accessible when part of the system is offline, slows down, or experiences unexpected network errors.<br>
高可用：当系统部分离线、运行速度变慢或出现意外网络错误时，系统应保持可用和可访问性。</p>
<p data-word-paragraph="20">Back of the envelope estimation<br>
估算到极其有限</p>
<p data-word-paragraph="21">Assume 10 million daily active users (DAU).<br>
假设每日活跃用户（DAU）为 1000 万。</p>
<p data-word-paragraph="22">An average person performs 10 searches per day.<br>
普通人每天进行10次搜索。</p>
<p data-word-paragraph="23">20 bytes of data per query string:<br>
每个查询字符串 20 字节的数据：</p>
<p data-word-paragraph="24">Assume we use ASCII character encoding. 1 character = 1 byte<br>
假设我们使用 ASCII 字符编码。1 个字符 = 1 字节</p>
<p data-word-paragraph="25">Assume a query contains 4 words, and each word contains 5 characters on average.<br>
假设查询包含 4 个单词，每个单词平均包含 5 个字符。</p>
<p data-word-paragraph="26">That is 4 x 5 = 20 bytes per query.<br>
也就是每查询 4 x 5 = 20 字节。</p>
<p data-word-paragraph="27">For every character entered into the search box, a client sends a request to the backend for autocomplete suggestions. On average, 20 requests are sent for each search query. For example, the following 6 requests are sent to the backend by the time you finish typing “dinner”.<br>
对于搜索框中输入的每个字符，客户端都会向后台发送自动补全建议请求。平均每个搜索查询会发送20个请求。例如，当你输入“晚餐”时，接下来的 6 个请求都会被发送到后端。</p>
<p data-word-paragraph="28">search?q=d  search？q=d</p>
<p data-word-paragraph="29">search?q=di  search？q=di</p>
<p data-word-paragraph="30">search?q=din  search？q=din</p>
<p data-word-paragraph="31">search?q=dinn  search？q=dinn</p>
<p data-word-paragraph="32">search?q=dinne  Search？Q=dinne</p>
<p data-word-paragraph="33">search?q=dinner  搜索？Q=晚餐</p>
<p data-word-paragraph="34">~24,000 query per second (QPS) = 10,000,000 users * 10 queries / day * 20 characters / 24 hours / 3600 seconds.<br>
~每秒 24,000 次查询（QPS）= 10,000,000 名用户 * 10 次/天 * 20 个字符 / 24 小时 / 3600 秒。</p>
<p data-word-paragraph="35">Peak QPS = QPS * 2 = ~48,000<br>
峰值 QPS = QPS * 2 = ~48,000</p>
<p data-word-paragraph="36">Assume 20% of the daily queries are new. 10 million * 10 queries / day * 20 byte per query * 20% = 0.4 GB. This means 0.4GB of new data is added to storage daily.<br>
假设每日查询中有 20%是新查询。1000 万次 * 10 次查询/天 * 每次查询 20 字节 * 20% = 0.4 GB。这意味着每天会新增 0.4GB 的数据到存储中。</p>
<p data-word-paragraph="37">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="38">At the high-level, the system is broken down into two:<br>
在高层面，系统分为两个部分：</p>
<p data-word-paragraph="39">Data gathering service: It gathers user input queries and aggregates them in real-time. Real-time processing is not practical for large data sets; however, it is a good starting point. We will explore a more realistic solution in deep dive.<br>
数据收集服务：它收集用户输入的查询并实时汇总。对于大型数据集，实时处理并不实用;不过，这是一个不错的起点。我们将深入探讨一个更现实的解决方案。</p>
<p data-word-paragraph="40">Query service: Given a search query or prefix, return 5 most frequently searched terms.<br>
查询服务：给定搜索查询或前缀，返回 5 个最常被搜索的词。</p>
<p data-word-paragraph="41">Data gathering service  数据收集服务</p>
<p data-word-paragraph="42">Let us use a simplified example to see how data gathering service works. Assume we have a frequency table that stores the query string and its frequency as shown in Figure 2. In the beginning, the frequency table is empty. Later, users enter queries “twitch”, “twitter”, “twitter,” and “twillo” sequentially. Figure 2 shows how the frequency table is updated.<br>
让我们用一个简化的例子来了解数据收集服务是如何运作的。假设我们有一个频率表，用于存储查询字符串及其频率，如图 2 所示。一开始，频率表是空的。之后，用户依次输入“twitch”、“twitter”、“twitter”和“twillo”等查询。图 2 显示了频率表的更新方式。</p>
<p data-word-paragraph="43">Figure 2  图2</p>
<p data-word-paragraph="44">Query service  查询服务</p>
<p data-word-paragraph="45">Assume we have a frequency table as shown in Table 1. It has two fields.<br>
假设我们有一个频率表，如表1所示。它有两个字段。</p>
<p data-word-paragraph="46">Query: it stores the query string.<br>
查询：它存储查询字符串。</p>
<p data-word-paragraph="47">Frequency: it represents the number of times a query has been searched.<br>
频率：表示查询被搜索的次数。</p>
<table class="word-original-table">
<tr>
<td>Query  查询</td>
<td>Frequency  频率</td>
</tr>
<tr>
<td>twitter  推特</td>
<td>35</td>
</tr>
<tr>
<td>twitch  抽搐</td>
<td>29</td>
</tr>
<tr>
<td>twilight  暮光</td>
<td>25</td>
</tr>
<tr>
<td>twin peak  双峰</td>
<td>21</td>
</tr>
<tr>
<td>twitch prime</td>
<td>18</td>
</tr>
<tr>
<td>twitter search  推特搜索</td>
<td>14</td>
</tr>
<tr>
<td>twillo  特威洛</td>
<td>10</td>
</tr>
<tr>
<td>twin peak sf  旧金山双峰酒店</td>
<td>8</td>
</tr>
</table>
<p data-word-paragraph="48">Table 1  表1</p>
<p data-word-paragraph="49">When a user types “tw” in the search box, the following top 5 searched queries are displayed (Figure 3), assuming the frequency table is based on Table 1.<br>
当用户在搜索框中输入“tw”时，会显示以下搜索前 5 条查询（见图 3），前提是频率表基于表 1。</p>
<p data-word-paragraph="50">Figure 3  图3</p>
<p data-word-paragraph="51">To get top 5 frequently searched queries, execute the following SQL query:<br>
要获取前 5 个最常被搜索的查询，请执行以下 SQL 查询：</p>
<p data-word-paragraph="52">Figure 4  图4</p>
<p data-word-paragraph="53">This is an acceptable solution when the data set is small. When it is large, accessing the database becomes a bottleneck. We will explore optimizations in deep dive.<br>
当数据集较小时，这是一种可接受的解决方案。当数据库规模较大时，访问数据库就成为瓶颈。我们将深入探讨优化方法。</p>
<p data-word-paragraph="54">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="55">In the high-level design, we discussed data gathering service and query service. The high-level design is not optimal, but it serves as a good starting point. In this section, we will dive deep into a few components and explore optimizations as follows:<br>
在高层设计中，我们讨论了数据采集服务和查询服务。高层设计并非最优，但作为一个不错的起点。在本节中，我们将深入探讨几个组件，并探讨以下优化方法：</p>
<p data-word-paragraph="56">Trie data structure  Trie 数据结构</p>
<p data-word-paragraph="57">Data gathering service  数据收集服务</p>
<p data-word-paragraph="58">Query service  查询服务</p>
<p data-word-paragraph="59">Scale the storage  扩展存储空间</p>
<p data-word-paragraph="60">Trie operations  Trie 行动</p>
<p data-word-paragraph="61">Trie data structure  Trie 数据结构</p>
<p data-word-paragraph="62">Relational databases are used for storage in the high-level design. However, fetching the top 5 search queries from a relational database is inefficient. The data structure trie (prefix tree) is used to overcome the problem. As trie data structure is crucial for the system, we will dedicate significant time to design a customized trie. Please note that some of the ideas are from articles [2] and [3].<br>
在高层设计中，关系型数据库用于存储。然而，从关系型数据库中获取前 5 个搜索查询效率较低。数据结构 trie（前缀树）被用来克服这个问题。由于 trie 数据结构对系统至关重要，我们将投入大量时间设计一个定制化的 trie。请注意，部分观点来自文章[2]和[3]。</p>
<p data-word-paragraph="63">Understanding the basic trie data structure is essential for this interview question. However, this is more of a data structure question than a system design question. Besides, many online materials explain this concept. In this chapter, we will only discuss an overview of the trie data structure and focus on how to optimize the basic trie to improve response time.<br>
理解基本的 trie 数据结构对于本面试问题至关重要。不过，这更多是数据结构问题，而非系统设计问题。此外，许多在线资料也解释了这一概念。在本章中，我们只会概述 trie 数据结构，并重点讨论如何优化基本 trie 以提升响应时间。</p>
<p data-word-paragraph="64">Trie (pronounced “try”) is a tree-like data structure that can compactly store strings. The name comes from the word retrieval, which indicates it is designed for string retrieval operations. The main idea of trie consists of the following:<br>
Trie（发音为“try”）是一种树状数据结构，能够紧凑地存储字符串。名称来源于单词 retrieval，表明它专为字符串检索操作设计。trie 的主要理念包括以下几点：</p>
<p data-word-paragraph="65">A trie is a tree-like data structure.<br>
trie 是一种树状数据结构。</p>
<p data-word-paragraph="66">The root represents an empty string.<br>
根节点表示一个空字符串。</p>
<p data-word-paragraph="67">Each node stores a character and has 26 children, one for each possible character. To save space, we do not draw empty links.<br>
每个节点存储一个字符，拥有26个子节点，每个子节点对应一个可能的字符。为了节省空间，我们不会画空链接。</p>
<p data-word-paragraph="68">Each tree node represents a single word or a prefix string.<br>
每个树节点代表一个单词或一个前缀字符串。</p>
<p data-word-paragraph="69">Figure 5 shows a trie with search queries “tree”, “try”, “true”, “toy”, “wish”, “win”. Search queries are highlighted with a thicker border.<br>
图 5 显示了一个带有搜索词“tree”、“try”、“true”、“toy”、“wish”、“win”的 trie。搜索查询会用更粗的边框突出显示。</p>
<p data-word-paragraph="70">Figure 5  图 5</p>
<p data-word-paragraph="71">Basic trie data structure stores characters in nodes. To support sorting by frequency, frequency info needs to be included in nodes. Assume we have the following frequency table.<br>
基本的 trie 数据结构将字符存储在节点中。为了支持按频率排序，需要在节点中包含频率信息。假设我们有以下频率表。</p>
<table class="word-original-table">
<tr>
<td>Query  查询</td>
<td>Frequency  频率</td>
</tr>
<tr>
<td>tree  树</td>
<td>10</td>
</tr>
<tr>
<td>try  试试</td>
<td>29</td>
</tr>
<tr>
<td>true  确实如此</td>
<td>35</td>
</tr>
<tr>
<td>toy  玩具</td>
<td>14</td>
</tr>
<tr>
<td>wish  愿望</td>
<td>25</td>
</tr>
<tr>
<td>win  胜利</td>
<td>50</td>
</tr>
</table>
<p data-word-paragraph="72">Table 2  表2</p>
<p data-word-paragraph="73">After adding frequency info to nodes, updated trie data structure is shown in Figure 6.<br>
在向节点添加频率信息后，更新后的 trie 数据结构如图 6 所示。</p>
<p data-word-paragraph="74">Figure 6  图6</p>
<p data-word-paragraph="75">How does autocomplete work with trie? Before diving into the algorithm, let us define some terms.<br>
自动补全如何与 trie 一起工作？在深入算法之前，让我们先定义一些术语。</p>
<p data-word-paragraph="76">p: length of a prefix<br>
p：前缀长度</p>
<p data-word-paragraph="77">n: total number of nodes in a trie<br>
n：trie 内节点总数</p>
<p data-word-paragraph="78">c: number of children of a given node<br>
c：给定节点的子节点数量</p>
<p data-word-paragraph="79">Steps to get top k most searched queries are listed below:<br>
以下是获取搜索次数最多的前 k 查询的步骤：</p>
<p data-word-paragraph="80">1. Find the prefix. Time complexity: O(p).<br>
1. 找到前缀。时间复杂度：O（p）。</p>
<p data-word-paragraph="81">2. Traverse the subtree from the prefix node to get all valid children. A child is valid if it can form a valid query string. Time complexity: O(c)<br>
2. 从前缀节点遍历子树以获取所有有效子节点。如果子项能够构成有效的查询字符串，则该子节点为有效。时间复杂度：O（c）</p>
<p data-word-paragraph="82">3. Sort the children and get top k. Time complexity: O(clogc)<br>
3. 把孩子分好，排在前列。 时间复杂度：O（clogc）</p>
<p data-word-paragraph="83">Let us use an example as shown in Figure 7 to explain the algorithm. Assume k equals to 2 and a user types “tr” in the search box. The algorithm works as follows:<br>
让我们用图 7 所示的例子来解释算法。假设 k 等于 2，用户在搜索框中输入“tr”。该算法的工作原理如下：</p>
<p data-word-paragraph="84">Step 1: Find the prefix node “tr”.<br>
步骤 1：找到前缀节点“tr”。</p>
<p data-word-paragraph="85">Step 2: Traverse the subtree to get all valid children. In this case, nodes [tree: 10], [true: 35], [try: 29] are valid.<br>
步骤 2：遍历子树以获取所有有效子节点。在这种情况下，节点 [tree： 10]、[true： 35]、[try： 29] 是有效的。</p>
<p data-word-paragraph="86">Step 3: Sort the children and get top 2. [true: 35] and [try: 29] are the top 2 queries with prefix “tr”.<br>
步骤 3：把孩子分好，选出前两名。[true： 35] 和 [try： 29] 是前缀为“tr”的前两个查询。</p>
<p data-word-paragraph="87">Figure 7  图7</p>
<p data-word-paragraph="88">The time complexity of this algorithm is the sum of time spent on each step mentioned above: O(p) + O(c) + O(clogc)<br>
该算法的时间复杂度为上述每一步所花费时间的总和：O（p） + O（c） + O（clogc）</p>
<p data-word-paragraph="89">The above algorithm is straightforward. However, it is too slow because we need to traverse the entire trie to get top k results in the worst-case scenario. Below are two optimizations:<br>
上述算法很简单。不过，它太慢了，因为在最坏情况下，我们需要走遍整个尝试才能获得顶尖 k 的结果。以下是两个优化方案：</p>
<p data-word-paragraph="90">1. Limit the max length of a prefix<br>
1. 限制前缀的最大长度</p>
<p data-word-paragraph="91">2. Cache top search queries at each node<br>
2. 在每个节点缓存顶级搜索查询</p>
<p data-word-paragraph="92">Let us look at these optimizations one by one.<br>
让我们逐一来看这些优化。</p>
<p data-word-paragraph="93">Limit the max length of a prefix<br>
限制前缀的最大长度</p>
<p data-word-paragraph="94">Users rarely type a long search query into the search box. Thus, it is safe to say p is a small integer number, say 50. If we limit the length of a prefix, the time complexity for “Find the prefix” can be reduced from O(p) to O(small constant), aka O(1).<br>
用户很少在搜索框中输入长篇搜索查询。因此，可以安全地说 p 是一个小整数，比如 50。如果我们限制前缀的长度，“查找前缀”的时间复杂度可以从 O（p） 缩减到 O（小常数）， 也就是 O（1）。</p>
<p data-word-paragraph="95">Cache top search queries at each node<br>
在每个节点缓存顶级搜索查询</p>
<p data-word-paragraph="96">To avoid traversing the whole trie, we store top k most frequently used queries at each node. Since 5 to 10 autocomplete suggestions are enough for users, k is a relatively small number. In our specific case, only the top 5 search queries are cached.<br>
为了避免遍历整个 tri，我们在每个节点存储了最常用的前 k 个查询。由于 5 到 10 个自动补全建议对用户来说就足够了，k 是一个相对较小的数字。在我们的具体案例中，只有前 5 个搜索查询被缓存。</p>
<p data-word-paragraph="97">By caching top search queries at every node, we significantly reduce the time complexity to retrieve the top 5 queries. However, this design requires a lot of space to store top queries at every node. Trading space for time is well worth it as fast response time is very important.<br>
通过在每个节点缓存顶级搜索查询，我们大大降低了检索前5条查询所需的时间复杂度。然而，这种设计需要大量空间来在每个节点存储顶级查询。用时间换取空间非常值得，因为快速响应时间非常重要。</p>
<p data-word-paragraph="98">Figure 8 shows the updated trie data structure. Top 5 queries are stored on each node. For example, the node with prefix “be” stores the following: [best: 35, bet: 29, bee: 20, be: 15, beer: 10].<br>
图 8 显示了更新后的 trie 数据结构。每个节点上存储了前 5 个查询。例如，前缀为“be”的节点存储以下内容：[best： 35， bet： 29， bee： 20， be： 15， beer： 10]。</p>
<p data-word-paragraph="99">Figure 8  图8</p>
<p data-word-paragraph="100">Let us revisit the time complexity of the algorithm after applying those two optimizations:<br>
在应用上述两项优化后，让我们重新审视算法的时间复杂度：</p>
<p data-word-paragraph="101">1. Find the prefix node. Time complexity: O(1)<br>
1. 找到前缀节点。时间复杂度：O（1）</p>
<p data-word-paragraph="102">2. Return top k. Since top k queries are cached, the time complexity for this step is O(1).<br>
2. 返回顶部 k。由于顶 k 个查询被缓存，这一步的时间复杂度为 O（1）。</p>
<p data-word-paragraph="103">As the time complexity for each of the steps is reduced to O(1), our algorithm takes only O(1) to fetch top k queries.<br>
由于每个步骤的时间复杂度被简化为 O（1）， 我们的算法只需 O（1） 就能获取顶 k 个查询。</p>
<p data-word-paragraph="104">Data gathering service  数据收集服务</p>
<p data-word-paragraph="105">In our previous design, whenever a user types a search query, data is updated in real-time. This approach is not practical for the following two reasons:<br>
在我们之前的设计中，每当用户输入搜索查询时，数据都会实时更新。这种方法并不实际，原因如下：</p>
<p data-word-paragraph="106">Users may enter billions of queries per day. Updating the trie on every query significantly slows down the query service.<br>
用户每天可能输入数十亿次查询。对每个查询更新试用会显著拖慢查询服务的速度。</p>
<p data-word-paragraph="107">Top suggestions may not change much once the trie is built. Thus, it is unnecessary to update the trie frequently.<br>
顶级推荐在构建后可能变化不大。因此，无需频繁更新 trie。</p>
<p data-word-paragraph="108">To design a scalable data gathering service, we examine where data comes from and how data is used. Real-time applications like Twitter require up to date autocomplete suggestions. However, autocomplete suggestions for many Google keywords might not change much on a daily basis.<br>
为了设计一个可扩展的数据收集服务，我们会考察数据的来源以及数据的使用方式。像 Twitter 这样的实时应用需要最新的自动补全建议。然而，许多谷歌关键词的自动补全建议在日常变化可能不大。</p>
<p data-word-paragraph="109">Despite the differences in use cases, the underlying foundation for data gathering service remains the same because data used to build the trie is usually from analytics or logging services.<br>
尽管使用场景不同，数据收集服务的基本基础依然不变，因为构建数据数据通常来自分析或日志服务。</p>
<p data-word-paragraph="110">Figure 9 shows the redesigned data gathering service. Each component is examined one by one.<br>
图9显示了重新设计的数据收集服务。每个组成部分都会逐一审视。</p>
<p data-word-paragraph="111">Figure 9  图9</p>
<p data-word-paragraph="112">Analytics Logs. It stores raw data about search queries. Logs are append-only and are not indexed. Table 3 shows an example of the log file.<br>
分析日志。 它存储关于搜索查询的原始数据。日志仅为追加，不进行索引。表 3 展示了日志文件的一个示例。</p>
<table class="word-original-table">
<tr>
<td>query  查询</td>
<td>time  时间</td>
</tr>
<tr>
<td>tree  树</td>
<td>2019-10-01 22:01:01</td>
</tr>
<tr>
<td>try  试试</td>
<td>2019-10-01 22:01:05</td>
</tr>
<tr>
<td>tree  树</td>
<td>2019-10-01 22:01:30</td>
</tr>
<tr>
<td>toy  玩具</td>
<td>2019-10-01 22:02:22</td>
</tr>
<tr>
<td>tree  树</td>
<td>2019-10-02 22:02:42</td>
</tr>
<tr>
<td>try  试试</td>
<td>2019-10-03 22:03:03</td>
</tr>
</table>
<p data-word-paragraph="113">Table 3  表3</p>
<p data-word-paragraph="114">Aggregators. The size of analytics logs is usually very large, and data is not in the right format. We need to aggregate data so it can be easily processed by our system.<br>
聚合器。 分析日志的大小通常非常庞大，而且数据格式不正确。我们需要汇总数据，以便系统能轻松处理。</p>
<p data-word-paragraph="115">Depending on the use case, we may aggregate data differently. For real-time applications such as Twitter, we aggregate data in a shorter time interval as real-time results are important. On the other hand, aggregating data less frequently, say once per week, might be good enough for many use cases. During an interview session, verify whether real-time results are important. We assume trie is rebuilt weekly.<br>
根据使用场景，我们可能会以不同的方式汇总数据。对于像 Twitter 这样的实时应用，我们会在更短的时间间隔内汇总数据，因为实时结果非常重要。另一方面，较少聚合数据，比如每周一次，对于许多应用场景来说可能已经足够。在面试过程中，核实实时结果是否重要。我们假设 trie 每周都会重建一次。</p>
<p data-word-paragraph="116">Aggregated Data.  汇总数据。</p>
<p data-word-paragraph="117">Table 4 shows an example of aggregated weekly data. “time” field represents the start time of a week. “frequency” field is the sum of the occurrences for the corresponding query in that week.<br>
表4展示了汇总周数据的一个示例。“时间”字段表示一周的开始时间。“频率”字段是该周对应查询出现次数的总和。</p>
<table class="word-original-table">
<tr>
<td>query  查询</td>
<td>time  时间</td>
<td>frequency  频率</td>
</tr>
<tr>
<td>tree  树</td>
<td>2019-10-01</td>
<td>12000</td>
</tr>
<tr>
<td>tree  树</td>
<td>2019-10-08</td>
<td>15000</td>
</tr>
<tr>
<td>tree  树</td>
<td>2019-10-15</td>
<td>9000</td>
</tr>
<tr>
<td>toy  玩具</td>
<td>2019-10-01</td>
<td>8500</td>
</tr>
<tr>
<td>toy  玩具</td>
<td>2019-10-08</td>
<td>6256</td>
</tr>
<tr>
<td>toy  玩具</td>
<td>2019-10-15</td>
<td>8866</td>
</tr>
</table>
<p data-word-paragraph="118">Table 4  表4</p>
<p data-word-paragraph="119">Workers. Workers are a set of servers that perform asynchronous jobs at regular intervals. They build the trie data structure and store it in Trie DB.<br>
工人。 工作者是一组服务器，它们在固定时间间隔执行异步作业。他们构建 trie 数据结构并将其存储在 Trie DB 中。</p>
<p data-word-paragraph="120">Trie Cache. Trie Cache is a distributed cache system that keeps trie in memory for fast read. It takes a weekly snapshot of the DB.<br>
Trie Cache。Trie 缓存是一种分布式缓存系统，将 trie 保存在内存中以实现快速读取。它每周都会对数据库进行快照。</p>
<p data-word-paragraph="121">Trie DB. Trie DB is the persistent storage. Two options are available to store the data:<br>
试着 DB。Trie DB 是持久存储。有两种存储方式用于存储数据：</p>
<p data-word-paragraph="122">1. Document store: Since a new trie is built weekly, we can periodically take a snapshot of it, serialize it, and store the serialized data in the database. Document stores like MongoDB [4] are good fits for serialized data.<br>
1. 文档存储：由于每周都会构建新 trie，我们可以定期对其进行快照，将其序列化，并将序列化的数据存储在数据库中。像 MongoDB [4] 这样的文档存储非常适合序列化数据。</p>
<p data-word-paragraph="123">2. Key-value store: A trie can be represented in a hash table form [4] by applying the following logic:<br>
2. 键值存储：通过应用以下逻辑，可以用哈希表形式[4]表示一个 trie：</p>
<p data-word-paragraph="124">Every prefix in the trie is mapped to a key in a hash table.<br>
tri 中的每个前缀都映射到哈希表中的一个键。</p>
<p data-word-paragraph="125">Data on each trie node is mapped to a value in a hash table.<br>
每个 trie 节点上的数据都映射到哈希表中的某个值。</p>
<p data-word-paragraph="126">Figure 10 shows the mapping between the trie and hash table.<br>
图 10 显示了 trie 表与哈希表之间的映射。</p>
<p data-word-paragraph="127">Figure 10  图10</p>
<p data-word-paragraph="128">In Figure 10, each trie node on the left is mapped to the &lt;key, value&gt; pair on the right. If you are unclear how key-value stores work, refer to the &quot;Design a key-value store&quot; chapter.<br>
在图 10 中，左侧的每个 trie 节点映射到右侧的 &lt;key 值 &gt; 对。如果您不清楚键值存储的工作原理，请参阅“设计键值存储”章节。</p>
<p data-word-paragraph="129">Query service  查询服务</p>
<p data-word-paragraph="130">In the high-level design, query service calls the database directly to fetch the top 5 results. Figure 11 shows the improved design as previous design is inefficient.<br>
在高层设计中，查询服务直接调用数据库以获取前 5 个结果。图11显示了改进的设计，因为之前的设计效率低下。</p>
<p data-word-paragraph="131">Figure 11  图11</p>
<p data-word-paragraph="132">1. A search query is sent to the load balancer.<br>
1. 向负载均衡器发送搜索查询。</p>
<p data-word-paragraph="133">2. The load balancer routes the request to API servers.<br>
2. 负载均衡器将请求路由到 API 服务器。</p>
<p data-word-paragraph="134">3. API servers get trie data from Trie Cache and construct autocomplete suggestions for the client.<br>
3. API 服务器从 Trie 缓存获取 trie 数据，并为客户端构建自动补全建议。</p>
<p data-word-paragraph="135">4. In case the data is not in Trie Cache, we replenish data back to the cache. This way, all subsequent requests for the same prefix are returned from the cache. A cache miss can happen when a cache server is out of memory or offline.<br>
4. 如果数据不在 Trie 缓存中，我们会将数据补充回缓存。这样，所有此后对同一前缀的请求都会从缓存中返回。缓存未命中可能发生在缓存服务器内存不足或离线时。</p>
<p data-word-paragraph="136">Query service requires lightning-fast speed. We propose the following optimizations:<br>
查询服务需要极其快速的速度。我们提出以下优化方案：</p>
<p data-word-paragraph="137">AJAX request. For web applications, browsers usually send AJAX requests to fetch autocomplete results. The main benefit of AJAX is that sending/receiving a request/response does not refresh the whole web page.<br>
AJAX 请求。对于 Web 应用程序，浏览器通常会发送 AJAX 请求以获取自动补全结果。AJAX 的主要优势在于发送/接收请求/响应不会刷新整个网页。</p>
<p data-word-paragraph="138">Browser caching. For many applications, autocomplete search suggestions may not change much within a short time. Thus, autocomplete suggestions can be saved in browser cache to allow subsequent requests to get results from the cache directly. Google search engine uses the same cache mechanism. Figure 12 shows the response header when you type “system design interview” on the Google search engine. As you can see, Google caches the results in the browser for 1 hour. Please note: “private” in cache-control means results are intended for a single user and must not be cached by a shared cache. “max-age=3600” means the cache is valid for 3600 seconds, aka, an hour.<br>
浏览器缓存。对于许多应用程序来说，自动补全搜索建议在短时间内可能变化不大。因此，自动补全建议可以保存在浏览器缓存中，以便后续请求直接从缓存获取结果。谷歌搜索引擎使用相同的缓存机制。图 12 显示了在谷歌搜索引擎输入“system design interview”时的响应头。如你所见，谷歌会在浏览器中缓存结果 1 小时。请注意：“cache-control”中的“私有”意味着结果仅供单个用户使用，不得通过共享缓存缓存。“max-age=3600”表示缓存有效期为 3600 秒，即一小时。</p>
<p data-word-paragraph="139">Figure 12  图12</p>
<p data-word-paragraph="140">Data sampling: For a large-scale system, logging every search query requires a lot of processing power and storage. Data sampling is important. For instance, only 1 out of every N requests is logged by the system.<br>
数据采样：对于大型系统来说，记录每一个搜索查询都需要大量处理能力和存储空间。数据抽样很重要。例如，系统记录的只有每 N 个请求中只有 1 个。</p>
<p data-word-paragraph="141">Trie operations  Trie 行动</p>
<p data-word-paragraph="142">Trie is a core component of the autocomplete system. Let us look at how trie operations (create, update, and delete) work.<br>
Trie 是自动补全系统的核心组件。让我们来看看 tri 操作（创建、更新和删除）是如何工作的。</p>
<p data-word-paragraph="143">Create  创建</p>
<p data-word-paragraph="144">Trie is created by workers using aggregated data. The source of data is from Analytics Log/DB.<br>
Trie 由工作人员利用汇总数据创建。数据来源来自 Analytics Log/DB。</p>
<p data-word-paragraph="145">Update  更新</p>
<p data-word-paragraph="146">There are two ways to update the trie.<br>
更新 tri 有两种方式。</p>
<p data-word-paragraph="147">Option 1: Update the trie weekly. Once a new trie is created, the new trie replaces the old one.<br>
选项一：每周更新 trie。一旦新尝试创建，新的尝试就会取代旧的。</p>
<p data-word-paragraph="148">Option 2: Update individual trie node directly. We try to avoid this operation because it is slow. However, if the size of the trie is small, it is an acceptable solution. When we update a trie node, its ancestors all the way up to the root must be updated because ancestors store top queries of children. Figure 13 shows an example of how the update operation works. On the left side, the search query “beer” has the original value 10. On the right side, it is updated to 30. As you can see, the node and its ancestors have the “beer” value updated to 30.<br>
选项二：直接更新单个 trie 节点。我们尽量避免这项行动，因为它很慢。然而，如果 tri 的大小较小，则这是一个可接受的解决方案。当我们更新一个 trie 节点时，必须更新其一直到根节点的祖先节点，因为祖节点会存储子节点的顶层查询。图 13 展示了更新操作的工作原理示例。在左侧，搜索查询“beer”的原始值为 10。右侧更新为 30。如你所见，该节点及其祖先节点的“啤酒”值更新为 30。</p>
<p data-word-paragraph="149">Figure 13  图13</p>
<p data-word-paragraph="150">Delete  删除</p>
<p data-word-paragraph="151">We have to remove hateful, violent, sexually explicit, or dangerous autocomplete suggestions. We add a filter layer (Figure 14) in front of the Trie Cache to filter out unwanted suggestions. Having a filter layer gives us the flexibility of removing results based on different filter rules. Unwanted suggestions are removed physically from the database asynchronically so the correct data set will be used to build trie in the next update cycle.<br>
我们必须删除充满仇恨、暴力、性露骨或危险的自动补全建议。我们在 Trie 缓存前添加一层过滤层（见图 14），以过滤不需要的建议。拥有滤波层让我们能够根据不同的过滤规则灵活地去除结果。不需要的建议会以异步方式从数据库中物理移除，以便使用正确的数据集在下一次更新周期中构建 trie。</p>
<p data-word-paragraph="152">Figure 14  图14</p>
<p data-word-paragraph="153">Scale the storage  扩展存储空间</p>
<p data-word-paragraph="154">Now that we have developed a system to bring autocomplete queries to users, it is time to solve the scalability issue when the trie grows too large to fit in one server.<br>
既然我们已经开发出一套系统，可以向用户提供自动补全查询，那么当 tri 变得过大无法容纳在一台服务器时，是时候解决可扩展性问题了。</p>
<p data-word-paragraph="155">Since English is the only supported language, a naive way to shard is based on the first character. Here are some examples.<br>
由于英语是唯一支持的语言，简单的分片方式是基于第一个字符。以下是一些例子。</p>
<p data-word-paragraph="156">If we need two servers for storage, we can store queries starting with ‘a’ to ‘m’ on the first server, and ‘n’ to ‘z’ on the second server.<br>
如果需要两台服务器作为存储，我们可以在第一台服务器上存储以“a”到“m”开头的查询，在第二台服务器上存储“n”到“z”的查询。</p>
<p data-word-paragraph="157">If we need three servers, we can split queries into ‘a’ to ‘i’, ‘j’ to ‘r’ and ‘s’ to ‘z’.<br>
如果需要三台服务器，可以将查询拆分为“a”到“&#x27;&#x27;、&#x27;&#x27;到 &#x27;r&#x27;和&#x27;s&#x27;到 &#x27;z&#x27;。</p>
<p data-word-paragraph="158">Following this logic, we can split queries up to 26 servers because there are 26 alphabetic characters in English. Let us define sharding based on the first character as first level sharding. To store data beyond 26 servers, we can shard on the second or even at the third level. For example, data queries that start with ‘a’ can be split into 4 servers: ‘aa-ag’, ‘ah-an’, ‘ao-au’, and ‘av-az’.<br>
按照这个逻辑，我们可以将查询分割到最多 26 个服务器，因为英文中有 26 个字母字符。我们先把基于第一个角色的分片定义为一级分片。为了存储超过 26 台服务器的数据，我们可以在第二层甚至第三层分片。例如，以 &#x27;a&#x27; 开头的数据查询可以被拆分为 4 个服务器：&#x27;aa-ag&#x27;、&#x27;ah-an&#x27;、&#x27;ao-au&#x27; 和 &#x27;av-az&#x27;。</p>
<p data-word-paragraph="159">At the first glance this approach seems reasonable, until you realize that there are a lot more words that start with the letter ‘c’ than ‘x’. This creates uneven distribution.<br>
乍一看，这种做法似乎合理，但你会发现以字母“c”开头的词远多于“x”。这造成了不均匀的分布。</p>
<p data-word-paragraph="160">To mitigate the data imbalance problem, we analyze historical data distribution pattern and apply smarter sharding logic as shown in Figure 15. The shard map manager maintains a lookup database for identifying where rows should be stored. For example, if there are a similar number of historical queries for ‘s’ and for ‘u’, ‘v’, ‘w’, ‘x’, ‘y’ and ‘z’ combined, we can maintain two shards: one for ‘s’ and one for ‘u’ to ‘z’.<br>
为缓解数据失衡问题，我们分析了历史数据分布模式，并应用更智能的分片逻辑，如图 15 所示。分片映射管理器维护一个查找数据库，用于识别行应存储的位置。例如，如果对“s”和“u”、“v”、“w”、“x”、“y”和“z”的历史查询数量相近，我们可以维护两个分片：一个用于“s”，一个用于“u”到“z”。</p>
<p data-word-paragraph="161">Figure 15  图15</p>
<p data-word-paragraph="162">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="163">After you finish the deep dive, your interviewer might ask you some follow up questions.<br>
在你完成深度分析后，面试官可能会问你一些后续问题。</p>
<p data-word-paragraph="164">Interviewer: How do you extend your design to support multiple languages?<br>
采访者：你如何将设计扩展到支持多种语言？</p>
<p data-word-paragraph="165">To support other non-English queries, we store Unicode characters in trie nodes. If you are not familiar with Unicode, here is the definition: “an encoding standard covers all the characters for all the writing systems of the world, modern and ancient” [5].<br>
为了支持其他非英语查询，我们将 Unicode 字符存储在 trie 节点中。如果你不熟悉 Unicode，这里有定义：“编码标准涵盖了世界上所有书写系统的所有字符，无论现代还是古代”[5]。</p>
<p data-word-paragraph="166">Interviewer: What if top search queries in one country are different from others?<br>
采访者：如果一个国家的热门搜索查询与其他国家不同，会怎样？</p>
<p data-word-paragraph="167">In this case, we might build different tries for different countries. To improve the response time, we can store tries in CDNs.<br>
在这种情况下，我们可能会为不同国家构建不同的试球。为了提高响应速度，我们可以将尝试存储在 CDN 中。</p>
<p data-word-paragraph="168">Interviewer: How can we support the trending (real-time) search queries?<br>
采访者：我们如何支持热门（实时）搜索查询？</p>
<p data-word-paragraph="169">Assuming a news event breaks out, a search query suddenly becomes popular. Our original design will not work because:<br>
假设有新闻事件爆发，某个搜索查询会突然变得流行起来。我们的原始设计无法奏效，因为：</p>
<p data-word-paragraph="170">Offline workers are not scheduled to update the trie yet because this is scheduled to run on weekly basis.<br>
离线工作者尚未安排更新 tri，因为该 tri 是按周运行的。</p>
<p data-word-paragraph="171">Even if it is scheduled, it takes too long to build the trie.<br>
即使已经排程了，构建试点也太耗时。</p>
<p data-word-paragraph="172">Building a real-time search autocomplete is complicated and is beyond the scope of this course so we will only give a few ideas:<br>
构建实时搜索自动补全很复杂，超出本课程的范围，因此我们只提供一些想法：</p>
<p data-word-paragraph="173">Reduce the working data set by sharding.<br>
通过分片来减少工作数据集。</p>
<p data-word-paragraph="174">Change the ranking model and assign more weight to recent search queries.<br>
更改排名模型，并为最近的搜索查询赋予更多权重。</p>
<p data-word-paragraph="175">Data may come as streams, so we do not have access to all the data at once. Streaming data means data is generated continuously. Stream processing requires a different set of systems: Apache Hadoop MapReduce [6], Apache Spark Streaming [7], Apache Storm [8], Apache Kafka [9], etc. Because all those topics require specific domain knowledge, we are not going into detail here.<br>
数据可能以流的形式出现，因此我们无法一次性访问所有数据。流式数据意味着数据是持续生成的。流处理需要另一套系统：Apache Hadoop MapReduce [6]、Apache Spark Streaming [7]、Apache Storm [8]、Apache Kafka [9]等。由于所有这些主题都需要特定的领域知识，我们在这里不展开详细讨论。</p>
<p data-word-paragraph="176">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="177">Reference materials  参考材料</p>
<p data-word-paragraph="178">[1] The Life of a Typeahead Query:<br>
[1] 预打查询的生命周期：<br>
https://www.facebook.com/notes/facebook-engineering/the-life-of-a-typeahead-query/389105248919/</p>
<p data-word-paragraph="179">[2] How We Built Prefixy: A Scalable Prefix Search Service for Powering Autocomplete:<br>
[2] 我们如何构建 Prefixy：一个用于驱动自动补全的可扩展前缀搜索服务：<br>
https://medium.com/@prefixyteam/how-we-built-prefixy-a-scalable-prefix-search-service-for-powering-autocomplete-c20f98e2eff1</p>
<p data-word-paragraph="180">[3] Prefix Hash Tree An Indexing Data Structure over Distributed Hash Tables:<br>
[3] 前缀哈希树：一种基于分布式哈希表的索引数据结构：<br>
https://people.eecs.berkeley.edu/~sylvia/papers/pht.pdf</p>
<p data-word-paragraph="181">[4] MongoDB wikipedia: https://en.wikipedia.org/wiki/MongoDB<br>
[4] MongoDB 维基百科：https://en.wikipedia.org/wiki/MongoDB</p>
<p data-word-paragraph="182">[5] Unicode frequently asked questions: https://www.unicode.org/faq/basic_q.html<br>
[5] Unicode 常见问题：https://www.unicode.org/faq/basic_q.html</p>
<p data-word-paragraph="183">[6] Apache hadoop: https://hadoop.apache.org/<br>
[6] Apache hadoop：https://hadoop.apache.org/</p>
<p data-word-paragraph="184">[7] Spark streaming: https://spark.apache.org/streaming/<br>
[7] Spark 流媒体：https://spark.apache.org/streaming/</p>
<p data-word-paragraph="185">[8] Apache storm: https://storm.apache.org/<br>
[8] 阿帕奇风暴：https://storm.apache.org/</p>
<p data-word-paragraph="186">[9] Apache kafka: https://kafka.apache.org/documentation/<br>
[9] 阿帕奇卡夫卡：https://kafka.apache.org/documentation/</p>
</div>

## 输入一个词时会发生什么 {#part-1}

在 Google 搜索或到 Amazon 购物时，输入几个字符，搜索框下方就会显示匹配的建议。这个功能也叫 typeahead、边输入边搜索或增量搜索。类似的面试题还有返回前 k 项、查找最热门搜索词。

**图 13-1.** 输入 dinner 时搜索框显示的候选列表

![输入 dinner 时搜索框显示的候选列表](/design-notes/cases/ch13/fig-13-1.svg)

## 第一步　理解问题并确定设计范围 {#part-2}

**候选人**　能匹配查询词中间的内容吗？  
**面试官**　只匹配开头。

**候选人**　返回多少条建议？  
**面试官**　5 条。

**候选人**　怎样决定是哪五条？  
**面试官**　按热度排列，热度由历史查询频次决定。

**候选人**　需要拼写检查吗？  
**面试官**　不做拼写检查或自动纠错。

**候选人**　只支持英文吗？  
**面试官**　是，有时间再讨论多语言。

**候选人**　允许大写和特殊字符吗？  
**面试官**　先假设只有小写英文字母。

**候选人**　用户规模多大？  
**面试官**　一千万日活跃用户。

建议要足够快。Facebook 的相关文章 [\[1\]](#ref-1) 提到，超过 100 毫秒就可能让输入显得卡顿。结果要与输入相关，按热度或其他模型排序。系统还要承受高流量，部分节点离线、变慢或发生网络错误时仍可用。

### 粗略估算 {#part-3}

假设一千万日活用户每人每天搜索 10 次。按 ASCII 一个字符一字节计算，一条查询平均 4 个单词、每词 5 个字符，粗略算作 20 字节。

如果每输入一个字符就发送一次请求，平均一次搜索会产生 20 次补全请求。例如输入 dinner 会依次发出六次请求。

```text
search?q=d
search?q=di
search?q=din
search?q=dinn
search?q=dinne
search?q=dinner
```

按原文取整，`10,000,000 × 10 × 20 ÷ 24 ÷ 3,600 ≈ 24,000 QPS`。峰值按两倍计算，约 48,000 QPS。若每天 20% 的搜索词是新增的，新增文本量为 `1,000 万 × 10 × 20 字节 × 20% = 0.4 GB`。

> **译注**　直接相除约为每秒 23,148 次。24,000 是原文的粗略估计。存储计算使用完整搜索词的数量，不能再乘一次逐字符请求数。

## 第二步　提出总体设计并达成共识 {#part-4}

把系统分成数据收集和在线查询两部分。先尝试实时更新频次表，等数据量增大后再改进。查询服务根据搜索词或前缀找出出现次数最多的五项。

### 数据收集 {#part-5}

一开始频次表是空的。依次搜索 twitch、twitter、twitter、twillo。首次出现时建立记录，已有记录则将频次加一。

**图 13-2.** 四次搜索后，twitter 出现两次，另外两个词各一次

![四次搜索后，twitter 出现两次，另外两个词各一次](/design-notes/cases/ch13/fig-13-2.svg)

### 查询服务 {#part-6}

表中 query 存放搜索词，frequency 记录搜索次数。

**表 13-1.** 用于补全的查询词与历史频次

| Query | Frequency |
| :--- | :--- |
| twitter | 35 |
| twitch | 29 |
| twilight | 25 |
| twin peak | 21 |
| twitch prime | 18 |
| twitter search | 14 |
| twillo | 10 |
| twin peak sf | 8 |

输入 tw，按表里的次数取前五项。

**图 13-3.** 前缀 tw 对应的五条热门建议

![前缀 tw 对应的五条热门建议](/design-notes/cases/ch13/fig-13-3.svg)

可以用如下 SQL 完成筛选和排序。

**图 13-4.** 通过前缀匹配、频次降序和 LIMIT 5 得到建议

![通过前缀匹配、频次降序和 LIMIT 5 得到建议](/design-notes/cases/ch13/fig-13-4.svg)

```sql
SELECT * FROM frequency_table
WHERE query LIKE 'tw%'
ORDER BY frequency DESC
LIMIT 5
```

数据少时这样做就够了。随着数据规模扩大，反复查询数据库会成为瓶颈。

## 第三步　深入设计 {#part-7}

### 前缀树的结构 {#part-8}

为提高检索速度，用前缀树（Trie）替代反复查表。下面部分思路参考文献 [\[2\]](#ref-2)[\[3\]](#ref-3)。Trie 读作 try，名称来自 retrieval，适合紧凑地存放和检索字符串。

根节点表示空字符串。每个非根节点对应一个字符，本题最多有 26 个子节点。沿根到某个节点的路径，能读出一个前缀或完整的词。图中省略空链接，用颜色标出完整词。示例包含 tree、try、true、toy、wish 和 win。

**图 13-5.** 共享前缀的词沿同一条路径向下延伸

![共享前缀的词沿同一条路径向下延伸](/design-notes/cases/ch13/fig-13-5.svg)

基本结构只有字符。为了按热度排序，再把频次记录到相应的完整词节点。

**表 13-2.** 六个示例查询词的搜索次数

| Query | Frequency |
| :--- | :--- |
| tree | 10 |
| try | 29 |
| true | 35 |
| toy | 14 |
| wish | 25 |
| win | 50 |

**图 13-6.** 在完整词的节点上标注搜索次数

![在完整词的节点上标注搜索次数](/design-notes/cases/ch13/fig-13-6.svg)

### 如何找出前 k 项 {#part-9}

用 p 表示前缀长度，n 表示树中节点总数，c 表示原文所说的待考察子节点数。基本算法分三步。

- 沿字符找到前缀节点，耗时 O(p)。
- 遍历它的子树，收集能构成完整搜索词的节点，原文记作 O(c)。
- 按频次排序，选出前 k 项，原文记作 O(c log c)。

若输入 tr，k 为 2，先找到 tr，再收集 tree（10）、true（35）、try（29），排序后返回 true 和 try。

**图 13-7.** 沿 t、tr 定位，遍历子树后按频次选出前两项

![沿 t、tr 定位，遍历子树后按频次选出前两项](/design-notes/cases/ch13/fig-13-7.svg)

原文把三步合为 `O(p) + O(c) + O(c log c)`。当输入很短时，最坏可能遍历整棵树。

> **译注**　这里不能把 c 只理解成直接子节点数。更细地记，若实际访问 m 个子树节点，找到 r 个完整词，全部排序的成本是 `O(p + m + r log r)`。

### 限制前缀长度并缓存热门查询 {#part-10}

用户很少输入极长的查询，可把 p 的上限设为 50。查找路径因此有了固定上限。再在每个节点预存最热门的 k 项，省去遍历与排序。通常 5 到 10 条建议就足够，本题取 5 条。

**图 13-8.** 为每个前缀保存一份候选榜单，读取时不再遍历全部后代

![为每个前缀保存一份候选榜单，读取时不再遍历全部后代](/design-notes/cases/ch13/fig-13-8.svg)

这样做会占用额外内存，却能缩短在线请求的处理时间。在前缀最大长度和 k 都固定时，原文把定位和读取都视为 O(1)。若把这两个量作为变量，定位和取出 k 条记录仍需 O(p + k)。

## 数据收集服务 {#part-11}

每次查询都更新树会拖慢读取。每天可能有数十亿次输入，而不少前缀的最佳结果长期稳定。Twitter 等实时应用要求建议很新，普通搜索词的结果可能几天都没有明显变化。两者都可从分析日志中取数据。

**图 13-9.** 追加日志经过聚合和异步建树，生成持久快照并加载到缓存

![追加日志经过聚合和异步建树，生成持久快照并加载到缓存](/design-notes/cases/ch13/fig-13-9.svg)

**分析日志**只追加原始搜索记录，不建立索引。

**表 13-3.** 包含查询词和发生时间的原始日志

| query | time |
| :--- | :--- |
| tree | 2019-10-01 22:01:01 |
| try | 2019-10-01 22:01:05 |
| tree | 2019-10-01 22:01:30 |
| toy | 2019-10-01 22:02:22 |
| tree | 2019-10-02 22:02:42 |
| try | 2019-10-03 22:03:03 |

**聚合器**把海量原始记录整理成便于处理的形式。实时业务要缩短聚合间隔。对其他业务，每周聚合一次可能就够了。面试时先确认实时性要求。这里假设每周重建一次树。

汇总数据的 time 表示一周的起点，frequency 表示这个词在该周的总次数。

**表 13-4.** 按周汇总的查询数据

| query | time | frequency |
| :--- | :--- | :--- |
| tree | 2019-10-01 | 12000 |
| tree | 2019-10-08 | 15000 |
| tree | 2019-10-15 | 9000 |
| toy | 2019-10-01 | 8500 |
| toy | 2019-10-08 | 6256 |
| toy | 2019-10-15 | 8866 |

**后台工作进程**定期异步读取聚合结果，构造前缀树，写入持久存储。**Trie 缓存**是分布式内存缓存，每周从数据库加载一次快照，供在线服务快速读取。

**Trie 数据库**有两种存储方式。可以把整棵树定期快照、序列化，存入 MongoDB [\[4\]](#ref-4) 等文档数据库。也可以把每个前缀作为键，节点上的数据作为值，转成哈希表。

**图 13-10.** 前缀 b、be、bee 等分别对应自己的键值记录

![前缀 b、be、bee 等分别对应自己的键值记录](/design-notes/cases/ch13/fig-13-10.svg)

每个树节点都可以映射为一对键值，具体可回看[第 6 章](/design-notes/cases/ch6/)。

## 查询服务 {#part-12}

改进后的查询服务优先访问 Trie 缓存。

**图 13-11.** 请求经负载均衡器和 API 服务器到达缓存，未命中时回源

![请求经负载均衡器和 API 服务器到达缓存，未命中时回源](/design-notes/cases/ch13/fig-13-11.svg)

- 客户端把输入发送给负载均衡器。
- 负载均衡器将请求路由到 API 服务器。
- API 服务器从缓存中读取候选并构造建议。
- 缓存可能因内存不足或机器下线而未命中。此时从数据库取回数据并回填，后续对同一前缀的查询即可命中。

Web 应用可以用 AJAX 在不刷新整页的情况下取回建议。若结果短时间内不太变化，可以直接缓存到浏览器。原文给出 Google 搜索 system design interview 时的响应头。

**图 13-12.** private 限制共享缓存，max\-age 为 3600 秒

![private 限制共享缓存，max\-age 为 3600 秒](/design-notes/cases/ch13/fig-13-12.svg)

`private` 表示结果供单个用户使用，共享缓存不得保存。`max-age=3600` 表示有效期一小时。最后，大规模系统记录每次查询的成本很高，可以采样，例如每 N 个请求只记录一个。

## 前缀树的创建、更新和删除 {#part-13}

**创建**由后台进程完成，使用来自日志或分析数据库的聚合数据。

**更新**有两种办法。按周构建新树，完成后替换旧树。也可以直接修改单个节点，但这通常只适合小树，因为祖先节点也可能缓存了这个词，需要一路检查到根。例如 beer 的频次从 10 增长到 30，相关前缀的榜单都要随之调整。

**图 13-13.** beer 从 10 次增加到 30 次，祖先节点的候选顺序也随之变化

![beer 从 10 次增加到 30 次，祖先节点的候选顺序也随之变化](/design-notes/cases/ch13/fig-13-13.svg)

**删除**要处理包含仇恨、暴力、露骨或危险内容的建议。先在缓存与 API 之间加一层过滤，按规则立即屏蔽，再从数据库异步删除，使下一次构建使用清理后的数据。

**图 13-14.** 过滤层在候选送达 API 服务器之前检查内容

![过滤层在候选送达 API 服务器之前检查内容](/design-notes/cases/ch13/fig-13-14.svg)

## 扩展存储 {#part-14}

单机放不下整棵树时，可以先按首字母分片。两台服务器按 a 至 m、n 至 z 划分。三台按 a 至 i、j 至 r、s 至 z 划分。一级分片最多分出 26 份。还可以继续按第二、第三个字母拆分，例如 a 下再分 aa 至 ag、ah 至 an、ao 至 au、av 至 az。

字母范围等长未必意味着词数相近。例如 c 开头的词比 x 开头的多。根据历史分布，让分片映射管理器维护查找表。若 s 开头的查询量与 u 到 z 合计相近，可让 s 独占一片，u 至 z 共用一片。

**图 13-15.** 先查分片映射，再到对应数据库获取前缀数据

![先查分片映射，再到对应数据库获取前缀数据](/design-notes/cases/ch13/fig-13-15.svg)

## 第四步　总结与延伸 {#part-15}

**如何支持多语言？** 在节点中保存 Unicode 字符。Unicode [\[5\]](#ref-5) 是覆盖世界上多种古今书写系统的字符编码标准。

**各国热门搜索不同怎么办？** 可以分国家建立前缀树，并在 CDN 中存放数据以加快访问。

**如何捕捉突发热点？** 每周一次的后台任务可能还没启动，即使立刻启动，重建整棵树也太慢。可通过分片缩小工作集，调整排名模型，提高近期查询的权重。流式数据持续产生，不能假设一次拿到全部输入。原文列出可进一步研究的技术，包括 Hadoop MapReduce [\[6\]](#ref-6)、Spark Streaming [\[7\]](#ref-7)、Storm [\[8\]](#ref-8) 和 Kafka [\[9\]](#ref-9)。

## 参考资料 {#references}

**[1]** [The Life of a Typeahead Query](https://www.facebook.com/notes/facebook-engineering/the-life-of-a-typeahead-query/389105248919/)
{#ref-1 .case-source}

**[2]** [How We Built Prefixy: A Scalable Prefix Search Service for Powering Autocomplete](https://medium.com/@prefixyteam/how-we-built-prefixy-a-scalable-prefix-search-service-for-powering-autocomplete-c20f98e2eff1)
{#ref-2 .case-source}

**[3]** [Prefix Hash Tree An Indexing Data Structure over Distributed Hash Tables](https://people.eecs.berkeley.edu/~sylvia/papers/pht.pdf)
{#ref-3 .case-source}

**[4]** [MongoDB wikipedia](https://en.wikipedia.org/wiki/MongoDB)
{#ref-4 .case-source}

**[5]** [Unicode frequently asked questions](https://www.unicode.org/faq/basic_q.html)
{#ref-5 .case-source}

**[6]** [Apache hadoop](https://hadoop.apache.org/)
{#ref-6 .case-source}

**[7]** [Spark streaming](https://spark.apache.org/streaming/)
{#ref-7 .case-source}

**[8]** [Apache storm](https://storm.apache.org/)
{#ref-8 .case-source}

**[9]** [Apache kafka](https://kafka.apache.org/documentation/)
{#ref-9 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>查找结构 · 5 组</summary>
  <div><ul>
<li><strong>前缀</strong>　从字符串首字符开始的一段连续内容。</li>
<li><strong>Trie</strong>　多个字符串共享开头路径的树。</li>
<li><strong>根节点</strong>　表示空字符串的起点。</li>
<li><strong>词频</strong>　完整查询在统计周期内出现的次数。</li>
<li><strong>TopK</strong>　按某项指标排在最前面的 k 条结果。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>收集与存储 · 5 组</summary>
  <div><ul>
<li><strong>追加日志</strong>　新事件按到达顺序写到末尾。</li>
<li><strong>聚合</strong>　将大量记录按词和时间窗口汇总。</li>
<li><strong>快照</strong>　保存某个时刻的完整数据状态。</li>
<li><strong>序列化</strong>　把内存结构转成便于存储和传输的形式。</li>
<li><strong>分片</strong>　将数据按规则分到多个存储节点。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>在线服务 · 4 组</summary>
  <div><ul>
<li><strong>AJAX</strong>　网页不整体刷新就能与服务器交换数据的方式。</li>
<li><strong>回填</strong>　从数据库取出缺少的数据并写入缓存。</li>
<li><strong>采样</strong>　只收集部分请求作为统计样本。</li>
<li><strong>Unicode</strong>　用统一编码表示多种文字的标准。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

用户每输入一个字符，都可能触发一次补全请求。直接按前缀查表再按频次排序容易成为瓶颈，因此把常用候选预先保存在前缀树节点上。离线任务聚合日志并重建索引，在线服务通过缓存读取结果。面对实时热点和不同语言地区，更新频率与分片策略也要相应改变。

## 三、按原文顺序梳理的 42 个知识点 {#study-points}

### 输入一个词时会发生什么 {#study-part-1}

[回看译文](#part-1) · [图 13-1](#fig-13-1)
{.study-source}

1. *核心* **触发条件**　随着用户输入变化，系统不断给出新建议。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **匹配规则**　只考虑以输入内容开头的词。
3. *核心* **排序规则**　按历史频次取前五条。
4. *核心* **响应目标**　尽量在 100 毫秒内返回。
5. *支撑* **范围限制**　先处理小写英文，不做纠错。
6. *支撑* **可用性**　部分服务异常仍应能返回建议。

### 粗略估算 {#study-part-3}

[回看译文](#part-3)
{.study-source}

7. *核心* **请求放大**　每次搜索平均触发 20 次补全。
8. *核心* **新增数据**　每天约增加 0.4 GB 查询文本。
9. *支撑* **峰值估计**　在原文平均估算上乘二。
10. *背景* **dinner**　六个字符对应六次前缀查询。

### 数据收集 {#study-part-5}

[回看译文](#part-5) · [图 13-2](#fig-13-2)
{.study-source}

11. *核心* **计数**　按完整搜索词维护出现次数。

### 查询服务 {#study-part-6}

[回看译文](#part-6) · [表 13-1](#tbl-13-1) · [图 13-3](#fig-13-3) · [图 13-4](#fig-13-4)
{.study-source}

12. *核心* **查询步骤**　先按前缀筛选，再按频次降序截取结果。
13. *背景* **示例结果**　twitter 排第一，twitch prime 排第五。

### 前缀树的结构 {#study-part-8}

[回看译文](#part-8) · [图 13-5](#fig-13-5) · [表 13-2](#tbl-13-2) · [图 13-6](#fig-13-6)
{.study-source}

14. *核心* **共享路径**　同一前缀只需表示一次。
15. *核心* **词尾标记**　路径可能只是前缀，也可能对应完整查询。
16. *支撑* **分支上限**　小写英文模型下每个节点最多有 26 个子节点。
17. *支撑* **频次信息**　在完整查询对应的节点记录热度。

### 如何找出前 k 项 {#study-part-9}

[回看译文](#part-9) · [图 13-7](#fig-13-7)
{.study-source}

18. *核心* **定位**　沿前缀的字符逐层查找。
19. *核心* **枚举**　遍历子树找出有效查询。
20. *核心* **排序**　对候选词按频次降序排列。
21. *背景* **tr**　示例 true 的 35 次和 try 的 29 次排在 tree 的 10 次前面。

### 限制前缀长度并缓存热门查询 {#study-part-10}

[回看译文](#part-10) · [图 13-8](#fig-13-8)
{.study-source}

22. *核心* **空间换时间**　预存每个前缀的热门候选。
23. *核心* **常数条件**　前缀长度和返回条数都有固定上限。

### 数据收集服务 {#study-part-11}

[回看译文](#part-11) · [图 13-9](#fig-13-9) · [表 13-3](#tbl-13-3) · [表 13-4](#tbl-13-4) · [图 13-10](#fig-13-10)
{.study-source}

24. *核心* **更新周期**　由业务允许的候选滞后程度决定。
25. *核心* **构建链路**　原始日志按周期聚合，再由后台任务建树。
26. *支撑* **原始记录**　保存查询词和发生时间。
27. *支撑* **汇总记录**　按查询词和周起点累计次数。
28. *支撑* **持久化**　可以保存整树快照或逐前缀保存。
29. *支撑* **读取加速**　将快照装入分布式内存缓存。

### 查询服务 {#study-part-12}

[回看译文](#part-12) · [图 13-11](#fig-13-11) · [图 13-12](#fig-13-12)
{.study-source}

30. *核心* **缓存回填**　未命中时从持久层加载，供后续相同前缀复用。
31. *支撑* **AJAX**　局部更新建议列表。
32. *支撑* **浏览器缓存**　在有效期内复用结果。
33. *支撑* **采样**　降低收集与保存日志的开销。

### 前缀树的创建、更新和删除 {#study-part-13}

[回看译文](#part-13) · [图 13-13](#fig-13-13) · [图 13-14](#fig-13-14)
{.study-source}

34. *核心* **全量替换**　完成新树后再切换。
35. *核心* **单点更新**　检查沿途祖先的缓存。
36. *核心* **删除策略**　先过滤结果，再异步清理持久数据。

### 扩展存储 {#study-part-14}

[回看译文](#part-14) · [图 13-15](#fig-13-15)
{.study-source}

37. *核心* **分片层级**　首字母不够时进一步使用后续字母。
38. *核心* **负载均衡**　依据实际历史分布决定前缀范围。
39. *支撑* **路由管理**　用映射表维护前缀与存储分片之间的关系。

### 第四步　总结与延伸 {#study-part-15}

[回看译文](#part-15)
{.study-source}

40. *支撑* **语言支持**　允许节点表示 Unicode 字符。
41. *支撑* **区域差异**　不同地区独立建树。
42. *核心* **实时热度**　缩短处理周期并提高近期请求的排名权重。

## 四、逻辑关系 {#relations}

- 逐字符请求 `--因果-->` 补全流量大于完整搜索量
- 前缀定位 `--递进-->` 枚举子树 `--递进-->` 排序选取
- 更多节点缓存 `--对比-->` 更少在线计算
- 日志聚合 `--递进-->` 异步建树 `--递进-->` 更新快照
- 词频改变 `--因果-->` 祖先候选也可能变化
- 字母分布不均 `--因果-->` 按历史数据调整分片

## 五、易混淆点 {#mixups}

1. **前缀相同的词都要返回吗？** 只保留频次最高的五个。
2. **26 个子节点意味着只用检查 26 个词吗？** 后代还可能继续分叉，需要遍历整个相关子树。
3. **O(1) 是无条件的吗？** 原文固定了最长输入和结果数量，并预存了每个前缀的热门列表。
4. **查询频次能按输入字符数统计吗？** 一次完整搜索可能触发多次补全，二者的统计口径不同。
5. **为什么删词后还要改数据库？** 只在响应阶段过滤，下一轮离线建树仍可能读到这个词。
6. **每周更新适合突发新闻吗？** 热点上升快，需要更及时地收集、聚合和调整排名。

## 六、一句话总结 {#takeaway}

离线计算每个前缀的热门候选，在线沿树定位并直接读取。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
