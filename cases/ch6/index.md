# 第 6 章 · 设计键值存储
[ByteByteGo · Design A Key-value Store](https://bytebytego.com/courses/system-design-interview/design-a-key-value-store)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design A Key-value Store  设计一个关键值存储</p>
<p data-word-paragraph="2">A key-value store, also referred to as a key-value database, is a non-relational database. Each unique identifier is stored as a key with its associated value. This data pairing is known as a “key-value” pair.<br>
键值存储，也称为键值数据库，是一种非关系型数据库。每个唯一标识符都作为一个与其关联值的键存储。这种数据配对被称为“键值”对。</p>
<p data-word-paragraph="3">In a key-value pair, the key must be unique, and the value associated with the key can be accessed through the key. Keys can be plain text or hashed values. For performance reasons, a short key works better. What do keys look like? Here are a few examples:<br>
在键值对中，键必须唯一，且与键关联的值可以通过键访问。键可以是纯文本或哈希值。出于性能考虑，短键效果更好。钥匙长什么样？以下是一些例子：</p>
<p data-word-paragraph="4">Plain text key: “last_logged_in_at”<br>
纯文本键：“last_logged_in_at”</p>
<p data-word-paragraph="5">Hashed key: 253DDEC4  哈希密钥：253DDEC4</p>
<p data-word-paragraph="6">The value in a key-value pair can be strings, lists, objects, etc. The value is usually treated as an opaque object in key-value stores, such as Amazon dynamo [1], Memcached [2], Redis [3], etc.<br>
键值对中的值可以是字符串、列表、对象等。在键值存储中，该值通常被视为不透明对象，例如 Amazon dynamo [1]、Memcached [2]、Redis [3] 等。</p>
<p data-word-paragraph="7">Here is a data snippet in a key-value store:<br>
以下是键值存储中的一个数据片段：</p>
<table class="word-original-table">
<tr>
<td>key  关键</td>
<td>value  价值</td>
</tr>
<tr>
<td>145</td>
<td>john</td>
</tr>
<tr>
<td>147</td>
<td>bob  鲍勃</td>
</tr>
<tr>
<td>160</td>
<td>julia  朱莉娅</td>
</tr>
</table>
<p data-word-paragraph="8">Table 1  表1</p>
<p data-word-paragraph="9">In this chapter, you are asked to design a key-value store that supports the following operations:<br>
在本章中，您将被要求设计一个支持以下操作的键值存储：</p>
<p data-word-paragraph="10">- put(key, value) // insert “value” associated with “key”<br>
- put（key， value） // 插入与“key”相关的“value”</p>
<p data-word-paragraph="11">- get(key) // get “value” associated with “key”<br>
- get（key） // 获取与“key”相关的“值”</p>
<p data-word-paragraph="12">Understand the problem and establish design scope<br>
理解问题并确定设计范围</p>
<p data-word-paragraph="13">There is no perfect design. Each design achieves a specific balance regarding the tradeoffs of the read, write, and memory usage. Another tradeoff has to be made was between consistency and availability. In this chapter, we design a key-value store that comprises of the following characteristics:<br>
没有完美的设计。每种设计都在读、写和内存使用方面实现了特定的平衡。另一个必须在一致性和可用性之间做出权衡。在本章中，我们将设计一个包含以下特征的键值存储：</p>
<p data-word-paragraph="14">The size of a key-value pair is small: less than 10 KB.<br>
键值对的大小很小：小于 10 KB。</p>
<p data-word-paragraph="15">Ability to store big data.<br>
存储大数据的能力。</p>
<p data-word-paragraph="16">High availability: The system responds quickly, even during failures.<br>
高可用性：即使在故障发生时，系统也能迅速响应。</p>
<p data-word-paragraph="17">High scalability: The system can be scaled to support large data set.<br>
高可扩展性：系统可扩展以支持大型数据集。</p>
<p data-word-paragraph="18">Automatic scaling: The addition/deletion of servers should be automatic based on traffic.<br>
自动扩展：服务器的添加/删除应根据流量自动进行。</p>
<p data-word-paragraph="19">Tunable consistency.  可调一致性。</p>
<p data-word-paragraph="20">Low latency.  低延迟。</p>
<p data-word-paragraph="21">Single server key-value store<br>
单服务器键值存储</p>
<p data-word-paragraph="22">Developing a key-value store that resides in a single server is easy. An intuitive approach is to store key-value pairs in a hash table, which keeps everything in memory. Even though memory access is fast, fitting everything in memory may be impossible due to the space constraint. Two optimizations can be done to fit more data in a single server:<br>
开发一个位于单台服务器上的键值存储非常简单。一种直观的方法是将键值对存储在哈希表中，这样所有内容都能保存在内存中。尽管内存访问很快，但由于空间限制，要将所有内容塞进内存中可能几乎不可能。可以进行两种优化，以便在单台服务器中容纳更多数据：</p>
<p data-word-paragraph="23">Data compression  数据压缩</p>
<p data-word-paragraph="24">Store only frequently used data in memory and the rest on disk<br>
只将常用数据存储在内存中，其余存储在磁盘上</p>
<p data-word-paragraph="25">Even with these optimizations, a single server can reach its capacity very quickly. A distributed key-value store is required to support big data.<br>
即便经过这些优化，单个服务器也能很快达到其容量。支持大数据需要分布式键值存储。</p>
<p data-word-paragraph="26">Distributed key-value store<br>
分布式键值存储</p>
<p data-word-paragraph="27">A distributed key-value store is also called a distributed hash table, which distributes key-value pairs across many servers. When designing a distributed system, it is important to understand CAP (Consistency, Availability, Partition Tolerance) theorem.<br>
分布式键值存储也称为分布式哈希表，它将键值对分配到多个服务器之间。在设计分布式系统时，理解 CAP（C 向量、A 可保性、P 构件容忍）定理非常重要。</p>
<p data-word-paragraph="28">CAP theorem  CAP 定理</p>
<p data-word-paragraph="29">CAP theorem states it is impossible for a distributed system to simultaneously provide more than two of these three guarantees: consistency, availability, and partition tolerance. Let us establish a few definitions.<br>
CAP 定理指出，分布式系统不可能同时提供这三种保证中的超过两项：一致性、可用性和分区容忍度。让我们先确定几个定义。</p>
<p data-word-paragraph="30">Consistency: consistency means all clients see the same data at the same time no matter which node they connect to.<br>
一致性 ：一致性意味着所有客户端无论连接到哪个节点，都能同时看到相同的数据。</p>
<p data-word-paragraph="31">Availability: availability means any client which requests data gets a response even if some of the nodes are down.<br>
可用性： 可用性意味着任何请求数据的客户端即使部分节点宕机，也会收到响应。</p>
<p data-word-paragraph="32">Partition Tolerance: a partition indicates a communication break between two nodes. Partition tolerance means the system continues to operate despite network partitions.<br>
分区容忍： 分区表示两个节点之间的通信中断。分区容忍意味着系统在存在网络分区的情况下仍能继续运行。</p>
<p data-word-paragraph="33">CAP theorem states that one of the three properties must be sacrificed to support 2 of the 3 properties as shown in Figure 1.<br>
CAP 定理指出，必须牺牲其中一个性质，以支持这三个性质中的两个，如图 1 所示。</p>
<p data-word-paragraph="34">Figure 1  图1</p>
<p data-word-paragraph="35">Nowadays, key-value stores are classified based on the two CAP characteristics they support:<br>
如今，键值存储是根据它们支持的两个 CAP 特性进行分类的：</p>
<p data-word-paragraph="36">CP (consistency and partition tolerance) systems: a CP key-value store supports consistency and partition tolerance while sacrificing availability.<br>
CP（一致性与分区容忍）系统 ：CP 键值存储支持一致性和分区容忍，同时牺牲可用性。</p>
<p data-word-paragraph="37">AP (availability and partition tolerance) systems: an AP key-value store supports availability and partition tolerance while sacrificing consistency.<br>
AP（可用性与分区容忍）系统 ：AP 键值存储支持可用性和分区容忍，同时牺牲一致性。</p>
<p data-word-paragraph="38">CA (consistency and availability) systems: a CA key-value store supports consistency and availability while sacrificing partition tolerance. Since network failure is unavoidable, a distributed system must tolerate network partition. Thus, a CA system cannot exist in real-world applications.<br>
CA（一致性与可用性）系统 ：CA 键值存储在牺牲分区容差的同时，支持一致性和可用性。由于网络故障不可避免，分布式系统必须容忍网络分区。因此，CA 系统无法在现实应用中存在。</p>
<p data-word-paragraph="39">What you read above is mostly the definition part. To make it easier to understand, let us take a look at some concrete examples. In distributed systems, data is usually replicated multiple times. Assume data are replicated on three replica nodes, n1, n2 and n3 as shown in Figure 2.<br>
你上面看到的内容主要是定义部分。为了更容易理解，让我们看看一些具体例子。在分布式系统中，数据通常会被复制多次。假设数据复制到三个副本节点上，n1、n2 和 n3，如图 2 所示。</p>
<p data-word-paragraph="40">Ideal situation  理想位置</p>
<p data-word-paragraph="41">In the ideal world, network partition never occurs. Data written to n1 is automatically replicated to n2 and n3. Both consistency and availability are achieved.<br>
在理想情况下，网络分区永远不会发生。写入 n1 的数据会自动复制到 n2 和 n3。既实现了一致性，也实现了可用性。</p>
<p data-word-paragraph="42">Figure 2  图2</p>
<p data-word-paragraph="43">Real-world distributed systems<br>
现实世界的分布式系统</p>
<p data-word-paragraph="44">In a distributed system, partitions cannot be avoided, and when a partition occurs, we must choose between consistency and availability. In Figure 3, n3 goes down and cannot communicate with n1 and n2. If clients write data to n1 or n2, data cannot be propagated to n3. If data is written to n3 but not propagated to n1 and n2 yet, n1 and n2 would have stale data.<br>
在分布式系统中，分区无法避免，一旦出现分区，我们必须在一致性和可用性之间做出选择。在图 3 中，n3 下沉，无法与 n1 和 n2 通信。如果客户端将数据写入 n1 或 n2，则数据无法传播到 n3。如果数据写入 n3，但尚未传播到 n1 和 n2，n1 和 n2 的数据就会过时。</p>
<p data-word-paragraph="45">Figure 3  图3</p>
<p data-word-paragraph="46">If we choose consistency over availability (CP system), we must block all write operations to n1 and n2 to avoid data inconsistency among these three servers, which makes the system unavailable. Bank systems usually have extremely high consistent requirements. For example, it is crucial for a bank system to display the most up-to-date balance info. If inconsistency occurs due to a network partition, the bank system returns an error before the inconsistency is resolved.<br>
如果我们选择一致性而非可用性（CP 系统），必须阻止对 n1 和 n2 的所有写入操作，以避免这三个服务器之间的数据不一致，从而导致系统无法使用。银行系统通常有非常高且一致的要求。例如，银行系统显示最新的余额信息至关重要。如果由于网络分区导致不一致，银行系统会在不一致问题解决前返回错误。</p>
<p data-word-paragraph="47">However, if we choose availability over consistency (AP system), the system keeps accepting reads, even though it might return stale data. For writes, n1 and n2 will keep accepting writes, and data will be synced to n3 when the network partition is resolved.<br>
然而，如果我们选择可用性而非一致性（AP 系统），系统会持续接受读取，尽管它可能返回过时的数据。对于写入，n1 和 n2 会继续接受写入，当网络分区解析完成时，数据会同步到 n3。</p>
<p data-word-paragraph="48">Choosing the right CAP guarantees that fit your use case is an important step in building a distributed key-value store. You can discuss this with your interviewer and design the system accordingly.<br>
选择适合您用例的 CAP 保证，是构建分布式键值存储的重要一步。你可以和面试官讨论这个问题，并据此设计系统。</p>
<p data-word-paragraph="49">System components  系统组件</p>
<p data-word-paragraph="50">In this section, we will discuss the following core components and techniques used to build a key-value store:<br>
在本节中，我们将讨论构建键值存储所使用的核心组件和技术：</p>
<p data-word-paragraph="51">Data partition  数据分区</p>
<p data-word-paragraph="52">Data replication  数据复制</p>
<p data-word-paragraph="53">Consistency  一致性</p>
<p data-word-paragraph="54">Inconsistency resolution<br>
不一致解决</p>
<p data-word-paragraph="55">Handling failures  处理故障</p>
<p data-word-paragraph="56">System architecture diagram<br>
系统架构示意图</p>
<p data-word-paragraph="57">Write path  写入路径</p>
<p data-word-paragraph="58">Read path  读取路径</p>
<p data-word-paragraph="59">The content below is largely based on three popular key-value store systems: Dynamo [4], Cassandra [5], and BigTable [6].<br>
以下内容主要基于三种流行的键值存储系统：Dynamo [4]、Cassandra [5]和 BigTable [6]。</p>
<p data-word-paragraph="60">Data partition  数据分区</p>
<p data-word-paragraph="61">For large applications, it is infeasible to fit the complete data set in a single server. The simplest way to accomplish this is to split the data into smaller partitions and store them in multiple servers. There are two challenges while partitioning the data:<br>
对于大型应用来说，无法将完整数据集装入单一服务器。实现这一点最简单的方法是将数据拆分成更小的分区，并存储在多个服务器中。在数据划分过程中存在两个挑战：</p>
<p data-word-paragraph="62">Distribute data across multiple servers evenly.<br>
将数据均匀分布到多台服务器之间。</p>
<p data-word-paragraph="63">Minimize data movement when nodes are added or removed.<br>
在添加或移除节点时，尽量减少数据流动。</p>
<p data-word-paragraph="64">Consistent hashing discussed in the previous chapter is a great technique to solve these problems. Let us revisit how consistent hashing works at a high-level.<br>
前一章讨论的一致性哈希是解决这些问题的一种极佳方法。让我们重新探讨一下一致性哈希在高层次上是如何工作的。</p>
<p data-word-paragraph="65">First, servers are placed on a hash ring. In Figure 4, eight servers, represented by s0, s1, …, s7, are placed on the hash ring.<br>
首先，服务器被放置在哈希环上。在图 4 中，八台服务器（由 s0、s1、...、s7 表示）放置在哈希环上。</p>
<p data-word-paragraph="66">Next, a key is hashed onto the same ring, and it is stored on the first server encountered while moving in the clockwise direction. For instance, key0 is stored in s1 using this logic.<br>
接着，将密钥哈希到同一个环上，并在顺时针方向移动时存储在遇到的第一个服务器上。例如，key0 是用这个逻辑存储在 s1 中的。</p>
<p data-word-paragraph="67">Figure 4  图4</p>
<p data-word-paragraph="68">Using consistent hashing to partition data has the following advantages:<br>
使用一致哈希来分区数据具有以下优势：</p>
<p data-word-paragraph="69">Automatic scaling: servers could be added and removed automatically depending on the load.<br>
自动扩展： 服务器可根据负载自动添加或移除。</p>
<p data-word-paragraph="70">Heterogeneity: the number of virtual nodes for a server is proportional to the server capacity. For example, servers with higher capacity are assigned with more virtual nodes.<br>
异构性： 服务器的虚拟节点数量与服务器容量成正比。例如，容量较高的服务器会被分配更多的虚拟节点。</p>
<p data-word-paragraph="71">Data replication  数据复制</p>
<p data-word-paragraph="72">To achieve high availability and reliability, data must be replicated asynchronously over N servers, where N is a configurable parameter. These N servers are chosen using the following logic: after a key is mapped to a position on the hash ring, walk clockwise from that position and choose the first N servers on the ring to store data copies. In Figure 5 (N = 3), key0 is replicated at s1, s2, and s3.<br>
为了实现高可用性和可靠性，数据必须在 N 台服务器上异步复制，其中 N 是一个可配置参数。这些 N 台服务器的选择方式如下：在将密钥映射到哈希环上某一位置后，从该位置顺时针方向行进，并选择环上最早的 N 台服务器来存储数据副本。在图 5（N = 3）中，key0 在 s1、s2 和 s3 处被复制。</p>
<p data-word-paragraph="73">Figure 5  图 5</p>
<p data-word-paragraph="74">With virtual nodes, the first N nodes on the ring may be owned by fewer than N physical servers. To avoid this issue, we only choose unique servers while performing the clockwise walk logic.<br>
对于虚拟节点，环上的前 N 个节点可能由少于 N 个物理服务器拥有。为避免此问题，我们仅在执行顺时针步道逻辑时选择唯一服务器。</p>
<p data-word-paragraph="75">Nodes in the same data center often fail at the same time due to power outages, network issues, natural disasters, etc. For better reliability, replicas are placed in distinct data centers, and data centers are connected through high-speed networks.<br>
同一数据中心中的节点经常因停电、网络问题、自然灾害等原因同时失效。为了提高可靠性，副本被放置在不同的数据中心，并通过高速网络连接数据中心。</p>
<p data-word-paragraph="76">Consistency  一致性</p>
<p data-word-paragraph="77">Since data is replicated at multiple nodes, it must be synchronized across replicas. Quorum consensus can guarantee consistency for both read and write operations. Let us establish a few definitions first.<br>
由于数据在多个节点上复制，因此必须在多个副本之间同步。法定人数共识可以保证读写操作的一致性。让我们先定义几个定义。</p>
<p data-word-paragraph="78">N = The number of replicas<br>
N = 副本数量</p>
<p data-word-paragraph="79">W = A write quorum of size W. For a write operation to be considered as successful, write operation must be acknowledged from W replicas.<br>
W = 写入法定人数为 W。要将写入操作视为成功，写入操作必须从 W 个副本获得确认。</p>
<p data-word-paragraph="80">R = A read quorum of size R. For a read operation to be considered as successful, read operation must wait for responses from at least R replicas.<br>
R = 规模为 R 的读法定人数。要将读取操作视为成功，必须等待至少 R 个副本的响应。</p>
<p data-word-paragraph="81">Consider the following example shown in Figure 6 with N = 3.<br>
考虑图 6 中 N=3 的示例。</p>
<p data-word-paragraph="82">Figure 6 (ACK = acknowledgement)<br>
图 6（ACK = 确认）</p>
<p data-word-paragraph="83">W = 1 does not mean data is written on one server. For instance, with the configuration in Figure 6, data is replicated at s0, s1, and s2. W = 1 means that the coordinator must receive at least one acknowledgment before the write operation is considered as successful. For instance, if we get an acknowledgment from s1, we no longer need to wait for acknowledgements from s0 and s2. A coordinator acts as a proxy between the client and the nodes.<br>
W = 1 并不意味着数据写入在同一台服务器上。例如，在图 6 中的配置中，数据在 s0、s1 和 s2 处被复制。W = 1 表示协调者必须至少收到一次确认，写入操作才被视为成功。例如，如果我们从 s1 收到确认，就不必再等待来自 s0 和 s2 的确认。协调者充当客户端与节点之间的代理角色。</p>
<p data-word-paragraph="84">The configuration of W, R and N is a typical tradeoff between latency and consistency. If W = 1 or R = 1, an operation is returned quickly because a coordinator only needs to wait for a response from any of the replicas. If W or R &gt; 1, the system offers better consistency; however, the query will be slower because the coordinator must wait for the response from the slowest replica.<br>
W、R 和 N 的配置是延迟与一致性之间的典型权衡。如果 W = 1 或 R = 1，则操作会很快返回，因为协调者只需等待任一副本的响应。如果 W 或 R &gt; 1，系统能提供更好的一致性;然而，查询速度会变慢，因为协调者必须等待最慢副本的响应。</p>
<p data-word-paragraph="85">If W + R &gt; N, strong consistency is guaranteed because there must be at least one overlapping node that has the latest data to ensure consistency.<br>
如果 W + R &gt; N，则强一致性是有保证的，因为必须至少存在一个重叠节点，并且拥有最新数据以确保一致性。</p>
<p data-word-paragraph="86">How to configure N, W, and R to fit our use cases? Here are some of the possible setups:<br>
如何配置 N、W 和 R 以适应我们的使用场景？以下是一些可能的设置：</p>
<p data-word-paragraph="87">If R = 1 and W = N, the system is optimized for a fast read.<br>
如果 R = 1 且 W = N，系统就优化为快速读取。</p>
<p data-word-paragraph="88">If W = 1 and R = N, the system is optimized for fast write.<br>
如果 W = 1 且 R = N，系统就为快速写入进行了优化。</p>
<p data-word-paragraph="89">If W + R &gt; N, strong consistency is guaranteed (Usually N = 3, W = R = 2).<br>
如果 W + R &gt; N，则保证强一致性（通常为 N = 3，W = R = 2）。</p>
<p data-word-paragraph="90">If W + R &lt;= N, strong consistency is not guaranteed.<br>
如果 W + R &lt;= N，则不保证强一致性。</p>
<p data-word-paragraph="91">Depending on the requirement, we can tune the values of W, R, N to achieve the desired level of consistency.<br>
根据需求，我们可以调整 W、R、N 的数值，以达到所需的一致性水平。</p>
<p data-word-paragraph="92">Consistency models  一致性模型</p>
<p data-word-paragraph="93">Consistency model is other important factor to consider when designing a key-value store. A consistency model defines the degree of data consistency, and a wide spectrum of possible consistency models exist:<br>
一致性模型是设计关键值存储时需要考虑的另一个重要因素。一致性模型定义了数据一致性的程度，存在广泛的相容性模型：</p>
<p data-word-paragraph="94">Strong consistency: any read operation returns a value corresponding to the result of the most updated write data item. A client never sees out-of-date data.<br>
强一致性：任何读取操作都会返回与最新写入数据项结果相对应的值。客户永远不会看到过时的数据。</p>
<p data-word-paragraph="95">Weak consistency: subsequent read operations may not see the most updated value.<br>
一致性较弱：后续读取操作可能看不到最新值。</p>
<p data-word-paragraph="96">Eventual consistency: this is a specific form of weak consistency. Given enough time, all updates are propagated, and all replicas are consistent.<br>
最终一致性：这是一种弱一致性的具体形式。只要有足够时间，所有更新都会被传播，所有副本都是一致的。</p>
<p data-word-paragraph="97">Strong consistency is usually achieved by forcing a replica not to accept new reads/writes until every replica has agreed on current write. This approach is not ideal for highly available systems because it could block new operations. Dynamo and Cassandra adopt eventual consistency, which is our recommended consistency model for our key-value store. From concurrent writes, eventual consistency allows inconsistent values to enter the system and force the client to read the values to reconcile. The next section explains how reconciliation works with versioning.<br>
强一致性通常通过强制副本在所有副本都同意当前写入前不接受新的读写来实现。这种方法对于高可用系统来说并不理想，因为它可能会阻断新的操作。Dynamo 和 Cassandra 采用了最终一致性模式，这是我们推荐的键值存储一致性模型。通过并发写入，最终一致性允许不一致的值进入系统，迫使客户端读取这些值进行对应。下一节将解释与版本控制相关的对账工作原理。</p>
<p data-word-paragraph="98">Inconsistency resolution: versioning<br>
不一致解决：版本控制</p>
<p data-word-paragraph="99">Replication gives high availability but causes inconsistencies among replicas. Versioning and vector locks are used to solve inconsistency problems. Versioning means treating each data modification as a new immutable version of data. Before we talk about versioning, let us use an example to explain how inconsistency happens:<br>
复制提供高可用性，但会导致副本之间的不一致。版本控制和矢量锁用于解决不一致问题。版本控制意味着将每一次数据修改视为一个新的不可变版本。在讨论版本控制之前，让我们用一个例子来解释不一致是如何发生的：</p>
<p data-word-paragraph="100">As shown in Figure 7, both replica nodes n1 and n2 have the same value. Let us call this value the original value. Server 1 and server 2 get the same value for get(“name”) operation.<br>
如图 7 所示，两个副本节点 n1 和 n2 具有相同的值。我们把这个值称为原始值。服务器 1 和服务器 2 在 get（“name”） 操作中获得相同的值。</p>
<p data-word-paragraph="101">Figure 7  图7</p>
<p data-word-paragraph="102">Next, server 1 changes the name to “johnSanFrancisco”, and server 2 changes the name to “johnNewYork” as shown in Figure 8. These two changes are performed simultaneously. Now, we have conflicting values, called versions v1 and v2.<br>
接着， 服务器 1 将名称更改为“johnSanFrancisco”， 服务器 2 将名称更改为“johnNewYork”，如图 8 所示。这两种变化是同时进行的。现在，我们有冲突的值，分别称为版本 v1 和 v2。</p>
<p data-word-paragraph="103">Figure 8  图8</p>
<p data-word-paragraph="104">In this example, the original value could be ignored because the modifications were based on it. However, there is no clear way to resolve the conflict of the last two versions. To resolve this issue, we need a versioning system that can detect conflicts and reconcile conflicts. A vector clock is a common technique to solve this problem. Let us examine how vector clocks work.<br>
在这个例子中，可以忽略原始值，因为修改是基于它进行的。然而，目前尚无明确方法解决后两个版本的冲突。为了解决这个问题，我们需要一个能够检测冲突并调和冲突的版本控制系统。向量时钟是解决这一问题的常用技术。让我们来看看矢量时钟是如何工作的。</p>
<p data-word-paragraph="105">A vector clock is a [server, version] pair associated with a data item. It can be used to check if one version precedes, succeeds, or in conflict with others.<br>
矢量时钟是与某个数据项关联的 [服务器，版本] 对。它可用于检查某个版本是否优先、成功或与其他版本冲突。</p>
<p data-word-paragraph="106">Assume a vector clock is represented by D([S1, v1], [S2, v2], …, [Sn, vn]), where D is a data item, v1 is a version counter, and s1 is a server number, etc. If data item D is written to server Si, the system must perform one of the following tasks.<br>
假设向量时钟由 D（[S1， v1]， [S2， v2]， ...， [Sn， vn]） 表示，其中 D 是一个数据项，v1 是一个版本计数器，而 s1 是一个服务器编号，依此类推。如果数据项 D 写入服务器 Si，系统必须执行以下任务之一。</p>
<p data-word-paragraph="107">Increment vi if [Si, vi] exists.<br>
如果存在 [Si， vi] 则增量 vi。</p>
<p data-word-paragraph="108">Otherwise, create a new entry [Si, 1].<br>
否则，请创建新条目 [Si， 1]。</p>
<p data-word-paragraph="109">The above abstract logic is explained with a concrete example as shown in Figure 9.<br>
上述抽象逻辑通过图9所示的具体例子加以解释。</p>
<p data-word-paragraph="110">Figure 9  图9</p>
<p data-word-paragraph="111">1. A client writes a data item D1 to the system, and the write is handled by server Sx, which now has the vector clock D1[(Sx, 1)].<br>
1. 客户端向系统写入数据项 D1，写入由服务器 Sx 处理，Sx 现在拥有向量时钟 D1[（Sx， 1）]。</p>
<p data-word-paragraph="112">2. Another client reads the latest D1, updates it to D2, and writes it back. D2 descends from D1 so it overwrites D1. Assume the write is handled by the same server Sx, which now has vector clock D2([Sx, 2]).<br>
2. 另一个客户端读取最新的 D1，将其更新为 D2，然后写回。D2 是从 D1 衍生出来的，所以它会覆盖 D1。假设写入由同一服务器 Sx 处理，该服务器现在拥有向量时钟 D2（[Sx， 2]））。</p>
<p data-word-paragraph="113">3. Another client reads the latest D2, updates it to D3, and writes it back. Assume the write is handled by server Sy, which now has vector clock D3([Sx, 2], [Sy, 1])).<br>
3. 另一个客户端读取最新的 D2，更新为 D3，然后再写回。假设写入由服务器 Sy 处理，其向量时钟为 D3（[Sx， 2]， [Sy， 1]））。</p>
<p data-word-paragraph="114">4. Another client reads the latest D2, updates it to D4, and writes it back. Assume the write is handled by server Sz, which now has D4([Sx, 2], [Sz, 1])).<br>
4. 另一个客户端读取最新的 D2，更新为 D4，然后写回它。假设写入由服务器 Sz 处理，该服务器现在有 D4（[Sx， 2]， [Sz， 1]））。</p>
<p data-word-paragraph="115">5. When another client reads D3 and D4, it discovers a conflict, which is caused by data item D2 being modified by both Sy and Sz. The conflict is resolved by the client and updated data is sent to the server. Assume the write is handled by Sx, which now has D5([Sx, 3], [Sy, 1], [Sz, 1]). We will explain how to detect conflict shortly.<br>
5. 当另一个客户端读取 D3 和 D4 时，发现冲突，这是由于数据项 D2 同时被 Sy 和 Sz 修改引起的。冲突由客户端解决，更新后的数据会发送到服务器。假设写入由 Sx 处理，现在 Sx 具有 D5（[Sx， 3]， [Sy， 1]， [Sz， 1]）。 我们稍后会解释如何发现冲突。</p>
<p data-word-paragraph="116">Using vector clocks, it is easy to tell that a version X is an ancestor (i.e. no conflict) of version Y if the version counters for each participant in the vector clock of Y is greater than or equal to the ones in version X. For example, the vector clock D([s0, 1], [s1, 1])] is an ancestor of D([s0, 1], [s1, 2]). Therefore, no conflict is recorded.<br>
利用向量时钟，如果 Y 的向量时钟中每个参与者的版本计数器大于或等于版本 X 的计数器，那么就很容易判断版本 X 是版本 Y 的祖先（即无冲突）。 例如，向量时钟 D（[s0， 1]， [s1， 1]）] 是 D（[s0， 1]， [s1， 2]） 的祖先。因此，没有任何冲突记录。</p>
<p data-word-paragraph="117">Similarly, you can tell that a version X is a sibling (i.e., a conflict exists) of Y if there is any participant in Y&#x27;s vector clock who has a counter that is less than its corresponding counter in X. For example, the following two vector clocks indicate there is a conflict: D([s0, 1], [s1, 2]) and D([s0, 2], [s1, 1]).<br>
同样，如果 Y 的向量时钟中存在任何一个计数器小于 X 中对应计数器的计数器，那么你就可以判断，版本 X 是 Y 的兄弟节点（即存在冲突）。例如，以下两个向量时钟表示存在冲突：D（[s0， 1]， [s1， 2]） 和 D（[s0， 2]， [s1， 1]）。</p>
<p data-word-paragraph="118">Even though vector clocks can resolve conflicts, there are two notable downsides. First, vector clocks add complexity to the client because it needs to implement conflict resolution logic.<br>
尽管矢量时钟可以解决冲突，但仍有两个显著缺点。首先，向量时钟会给客户端带来复杂性，因为它需要实现冲突解决逻辑。</p>
<p data-word-paragraph="119">Second, the [server: version] pairs in the vector clock could grow rapidly. To fix this problem, we set a threshold for the length, and if it exceeds the limit, the oldest pairs are removed. This can lead to inefficiencies in reconciliation because the descendant relationship cannot be determined accurately. However, based on Dynamo paper [4], Amazon has not yet encountered this problem in production; therefore, it is probably an acceptable solution for most companies.<br>
其次，向量时钟中的 [服务器：版本] 对可能会快速增长。为解决这个问题，我们设定长度阈值，如果超过限制，则移除最早的对。这可能导致调和效率低下，因为无法准确确定后代关系。然而，根据 Dynamo 纸张[4]的数据，亚马逊在生产阶段尚未遇到过这一问题;因此，这对大多数公司来说可能是可接受的解决方案。</p>
<p data-word-paragraph="120">Handling failures  处理故障</p>
<p data-word-paragraph="121">As with any large system at scale, failures are not only inevitable but common. Handling failure scenarios is very important. In this section, we first introduce techniques to detect failures. Then, we go over common failure resolution strategies.<br>
像任何大型大规模系统一样，故障不仅不可避免，而且很常见。处理失败情景非常重要。在本节中，我们首先介绍检测故障的技术。然后，我们会讨论共同的失败解决策略。</p>
<p data-word-paragraph="122">Failure detection  故障检测</p>
<p data-word-paragraph="123">In a distributed system, it is insufficient to believe that a server is down because another server says so. Usually, it requires at least two independent sources of information to mark a server down.<br>
在分布式系统中，仅仅因为另一台服务器说某台服务器宕机，是不够的。通常，要给服务器做标记，至少需要两个独立的信息来源。</p>
<p data-word-paragraph="124">As shown in Figure 10, all-to-all multicasting is a straightforward solution. However, this is inefficient when many servers are in the system.<br>
如图10所示，全对全多播是一个简单的解决方案。然而，当系统中有许多服务器时，这样做效率较低。</p>
<p data-word-paragraph="125">Figure 10  图10</p>
<p data-word-paragraph="126">A better solution is to use decentralized failure detection methods like gossip protocol. Gossip protocol works as follows:<br>
更好的解决方案是使用去中心化的故障检测方法，比如 gossip 协议。八卦协议的工作方式如下：</p>
<p data-word-paragraph="127">Each node maintains a node membership list, which contains member IDs and heartbeat counters.<br>
每个节点维护一个节点成员列表，其中包含成员 ID 和心跳计数器。</p>
<p data-word-paragraph="128">Each node periodically increments its heartbeat counter.<br>
每个节点都会定期递增其心跳计数器。</p>
<p data-word-paragraph="129">Each node periodically sends heartbeats to a set of random nodes, which in turn propagate to another set of nodes.<br>
每个节点定期向一组随机节点发送心跳，这些节点再传播到另一组节点。</p>
<p data-word-paragraph="130">Once nodes receive heartbeats, membership list is updated to the latest info.<br>
一旦节点收到心跳信号，成员列表就会更新为最新信息。</p>
<p data-word-paragraph="131">•If the heartbeat has not increased for more than predefined periods, the member is considered as offline.<br>
•如果心跳未超过预先定义的时间增加，则该成员被视为离线。</p>
<p data-word-paragraph="132">Figure 11  图11</p>
<p data-word-paragraph="133">As shown in Figure 11:<br>
如图11所示：</p>
<p data-word-paragraph="134">Node s0 maintains a node membership list shown on the left side.<br>
节点 s0 维护一个节点成员列表，如左侧所示。</p>
<p data-word-paragraph="135">Node s0 notices that node s2’s (member ID = 2) heartbeat counter has not increased for a long time.<br>
节点 s0 注意到节点 s2（成员 ID = 2）的心跳计数器长时间未增加。</p>
<p data-word-paragraph="136">Node s0 sends heartbeats that include s2’s info to a set of random nodes. Once other nodes confirm that s2’s heartbeat counter has not been updated for a long time, node s2 is marked down, and this information is propagated to other nodes.<br>
节点 s0 会将包含 s2 信息的心跳发送给一组随机节点。一旦其他节点确认 s2 的心跳计数器长时间未更新，s2 就会被标记，并将该信息传播给其他节点。</p>
<p data-word-paragraph="137">Handling temporary failures<br>
处理临时故障</p>
<p data-word-paragraph="138">After failures have been detected through the gossip protocol, the system needs to deploy certain mechanisms to ensure availability. In the strict quorum approach, read and write operations could be blocked as illustrated in the quorum consensus section.<br>
在通过八卦协议检测到故障后，系统需要部署特定机制以确保可用性。在严格的法定人数方法中，读写操作可以被阻止，如法定人数共识部分所示。</p>
<p data-word-paragraph="139">A technique called “sloppy quorum” [4] is used to improve availability. Instead of enforcing the quorum requirement, the system chooses the first W healthy servers for writes and first R healthy servers for reads on the hash ring. Offline servers are ignored.<br>
一种称为“马虎法定人数”[4]的技术用于提高可用性。系统不强制执行法定人数要求，而是选择前 W 个健康服务器进行写入，选择第一个 R 个健康服务器进行哈希环的读取。离线服务器被忽略。</p>
<p data-word-paragraph="140">If a server is unavailable due to network or server failures, another server will process requests temporarily. When the down server is up, changes will be pushed back to achieve data consistency. This process is called hinted handoff. Since s2 is unavailable in Figure 12, reads and writes will be handled by s3 temporarily. When s2 comes back online, s3 will hand the data back to s2.<br>
如果因网络或服务器故障导致服务器不可用，另一台服务器将临时处理请求。当服务器宕机时，更改会被推回以实现数据一致性。这一过程称为提示切换。由于图 12 中 s2 不可用，读写工作暂时由 s3 处理。当 s2 重新上线时，s3 会把数据交还给 s2。</p>
<p data-word-paragraph="141">Figure 12  图12</p>
<p data-word-paragraph="142">Handling permanent failures<br>
处理永久性故障</p>
<p data-word-paragraph="143">Hinted handoff is used to handle temporary failures. What if a replica is permanently unavailable? To handle such a situation, we implement an anti-entropy protocol to keep replicas in sync. Anti-entropy involves comparing each piece of data on replicas and updating each replica to the newest version. A Merkle tree is used for inconsistency detection and minimizing the amount of data transferred.<br>
提示切换用于处理临时故障。如果副本永久无法使用怎么办？为应对这种情况，我们实现了一种反熵协议，以保持副本的同步。反熵涉及比较副本上的每块数据，并将每个副本更新到最新版本。默克尔树用于不一致性检测和最小化传输的数据量。</p>
<p data-word-paragraph="144">Quoted from Wikipedia [7]: “A hash tree or Merkle tree is a tree in which every non-leaf node is labeled with the hash of the labels or values (in case of leaves) of its child nodes. Hash trees allow efficient and secure verification of the contents of large data structures”.<br>
引用自维基百科[7]：“哈希树或默克尔树是一种树，其中每个非叶节点都以其子节点的标签或值（叶节点的例）的哈希值标记。哈希树允许高效且安全地验证大型数据结构的内容。”</p>
<p data-word-paragraph="145">Assuming key space is from 1 to 12, the following steps show how to build a Merkle tree. Highlighted boxes indicate inconsistency.<br>
假设密钥空间为 1 到 12，以下步骤将展示如何构建 Merkle 树。高亮框表示不一致。</p>
<p data-word-paragraph="146">Step 1: Divide key space into buckets (4 in our example) as shown in Figure 13. A bucket is used as the root level node to maintain a limited depth of the tree.<br>
步骤 1：将密钥空间划分为桶（我们示例中为 4 个桶），如图 13 所示。使用桶作为根级节点，以维持树的有限深度。</p>
<p data-word-paragraph="147">Figure 13  图13</p>
<p data-word-paragraph="148">Step 2: Once the buckets are created, hash each key in a bucket using a uniform hashing method (Figure 14).<br>
步骤 2：桶创建后，使用统一的哈希方法对桶中的每个键进行哈希（见图 14）。</p>
<p data-word-paragraph="149">Figure 14  图14</p>
<p data-word-paragraph="150">Step 3: Create a single hash node per bucket (Figure 15).<br>
步骤 3：每个桶创建一个哈希节点（见图 15）。</p>
<p data-word-paragraph="151">Figure 15  图15</p>
<p data-word-paragraph="152">Step 4: Build the tree upwards till root by calculating hashes of children (Figure 16).<br>
步骤 4：通过计算子节点的哈希值向上构建树直到根节点（见图 16）。</p>
<p data-word-paragraph="153">Figure 16  图16</p>
<p data-word-paragraph="154">To compare two Merkle trees, start by comparing the root hashes. If root hashes match, both servers have the same data. If root hashes disagree, then the left child hashes are compared followed by right child hashes. You can traverse the tree to find which buckets are not synchronized and synchronize those buckets only.<br>
要比较两棵默克尔树，首先比较根哈希值。如果根哈希匹配，则两台服务器的数据相同。如果根哈希不一致，则先比较左子哈希，然后比较右子哈希。您可以遍历树状结构，找出哪些桶未同步，并仅同步这些桶。</p>
<p data-word-paragraph="155">Using Merkle trees, the amount of data needed to be synchronized is proportional to the differences between the two replicas, and not the amount of data they contain. In real-world systems, the bucket size is quite big. For instance, a possible configuration is one million buckets per one billion keys, so each bucket only contains 1000 keys.<br>
使用默克尔树，需要同步的数据量与两个副本之间的差异成正比，而非它们所包含的数据量。在现实系统中，铲斗尺寸相当大。例如，一种可能的配置是每十亿个密钥有一百万个桶，因此每个桶只包含 1000 个密钥。</p>
<p data-word-paragraph="156">Handling data center outage<br>
处理数据中心宕机</p>
<p data-word-paragraph="157">Data center outage could happen due to power outage, network outage, natural disaster, etc. To build a system capable of handling data center outage, it is important to replicate data across multiple data centers. Even if a data center is completely offline, users can still access data through the other data centers.<br>
数据中心宕机可能因停电、网络中断、自然灾害等原因而发生。为了构建一个能够应对数据中心宕机的系统，跨多个数据中心复制数据至关重要。即使某个数据中心完全离线，用户仍可通过其他数据中心访问数据。</p>
<p data-word-paragraph="158">System architecture diagram<br>
系统架构示意图</p>
<p data-word-paragraph="159">Now that we have discussed different technical considerations in designing a key-value store, we can shift our focus on the architecture diagram, shown in Figure 17.<br>
既然我们已经讨论了设计关键值存储时的不同技术考量，现在可以将注意力转向图17所示的架构图。</p>
<p data-word-paragraph="160">Figure 17  图17</p>
<p data-word-paragraph="161">Main features of the architecture are listed as follows:<br>
建筑的主要特点如下：</p>
<p data-word-paragraph="162">Clients communicate with the key-value store through simple APIs: get(key) and put(key, value).<br>
客户端通过简单的 API 与键值存储通信：get（key） 和 put（key， value）。</p>
<p data-word-paragraph="163">A coordinator is a node that acts as a proxy between the client and the key-value store.<br>
协调器是一个节点，充当客户端与键值存储之间的代理。</p>
<p data-word-paragraph="164">Nodes are distributed on a ring using consistent hashing.<br>
节点通过一致哈希分布在环上。</p>
<p data-word-paragraph="165">The system is completely decentralized so adding and moving nodes can be automatic.<br>
系统完全去中心化，因此新增和移动节点可以实现自动化。</p>
<p data-word-paragraph="166">Data is replicated at multiple nodes.<br>
数据在多个节点上复制。</p>
<p data-word-paragraph="167">There is no single point of failure as every node has the same set of responsibilities.<br>
没有单一故障点，因为每个节点都有相同的职责。</p>
<p data-word-paragraph="168">As the design is decentralized, each node performs many tasks as presented in Figure 18.<br>
由于设计去中心化，每个节点执行许多任务，如图18所示。</p>
<p data-word-paragraph="169">Figure 18  图18</p>
<p data-word-paragraph="170">Write path  写入路径</p>
<p data-word-paragraph="171">Figure 19 explains what happens after a write request is directed to a specific node. Please note the proposed designs for write/read paths are primary based on the architecture of Cassandra [8].<br>
图 19 解释了写入请求被指向特定节点后会发生什么。请注意，所提议的写/读路径设计主要基于 Cassandra [8] 的架构。</p>
<p data-word-paragraph="172">Figure 19  图19</p>
<p data-word-paragraph="173">1. The write request is persisted on a commit log file.<br>
1. 写入请求被持久化在提交日志文件上。</p>
<p data-word-paragraph="174">2. Data is saved in the memory cache.<br>
2. 数据被保存在内存缓存中。</p>
<p data-word-paragraph="175">3. When the memory cache is full or reaches a predefined threshold, data is flushed to SSTable [9] on disk. Note: A sorted-string table (SSTable) is a sorted list of &lt;key, value&gt; pairs. For readers interested in learning more about SStable, refer to the reference material [9].<br>
3. 当内存缓存满或达到预定义阈值时，数据会被刷新到磁盘上的可 SST 级[9]。注意：排序字符串表（SSTable）是包含&lt;键、值&gt;对的排序列表。对于有兴趣进一步了解 SStable 的读者，请参阅参考资料[9]。</p>
<p data-word-paragraph="176">Read path  读取路径</p>
<p data-word-paragraph="177">After a read request is directed to a specific node, it first checks if data is in the memory cache. If so, the data is returned to the client as shown in Figure 20.<br>
当读取请求被指向某个特定节点后，它首先检查数据是否存在于内存缓存中。如果是这样，数据会如图20所示返回给客户端。</p>
<p data-word-paragraph="178">Figure 20  图20</p>
<p data-word-paragraph="179">If the data is not in memory, it will be retrieved from the disk instead. We need an efficient way to find out which SSTable contains the key. Bloom filter [10] is commonly used to solve this problem.<br>
如果数据不在内存中，则会从磁盘中检索数据。我们需要一种高效的方法来查明哪个 SSTable 包含密钥。布隆滤波器[10]常用于解决这个问题。</p>
<p data-word-paragraph="180">The read path is shown in Figure 21 when data is not in memory.<br>
当数据不在内存中时，读取路径如图21所示。</p>
<p data-word-paragraph="181">Figure 21  图21</p>
<p data-word-paragraph="182">1. The system first checks if data is in memory. If not, go to step 2.<br>
1. 系统首先检查数据是否在内存中。如果没有，就进入第二步。</p>
<p data-word-paragraph="183">2. If data is not in memory, the system checks the bloom filter.<br>
2. 如果数据不在内存中，系统会检查光晕过滤器。</p>
<p data-word-paragraph="184">3. The bloom filter is used to figure out which SSTables might contain the key.<br>
3. 用于确定哪些 SSTable 可能包含密钥。</p>
<p data-word-paragraph="185">4. SSTables return the result of the data set.<br>
4. SSTables 返回数据集的结果。</p>
<p data-word-paragraph="186">5. The result of the data set is returned to the client.<br>
5. 数据集的结果返回给客户端。</p>
<p data-word-paragraph="187">Summary  摘要</p>
<p data-word-paragraph="188">This chapter covers many concepts and techniques. To refresh your memory, the following table summarizes features and corresponding techniques used for a distributed key-value store.<br>
本章涵盖许多概念和技巧。为了让你回忆一下，下表总结了分布式键值存储所采用的功能及其相应技术。</p>
<table class="word-original-table">
<tr>
<td>Goal/Problems  目标/问题</td>
<td>Technique  技术</td>
</tr>
<tr>
<td>Ability to store big data
存储大数据的能力</td>
<td>Use consistent hashing to spread load across servers
使用一致的哈希在服务器间分摊负载</td>
</tr>
<tr>
<td>High availability reads  高可用性读取</td>
<td>Data replication  数据复制<br>
Multi-datacenter setup  多数据中心设置</td>
</tr>
<tr>
<td>Highly available writes  高可用写入</td>
<td>Versioning and conflict resolution with vector clocks
使用向量时钟进行版本控制与冲突解决</td>
</tr>
<tr>
<td>Dataset partition  数据集分区</td>
<td>Consistent Hashing  一致性哈希</td>
</tr>
<tr>
<td>Incremental scalability  增量可扩展性</td>
<td>Consistent Hashing  一致性哈希</td>
</tr>
<tr>
<td>Heterogeneity  异质性</td>
<td>Consistent Hashing  一致性哈希</td>
</tr>
<tr>
<td>Tunable consistency  可调一致性</td>
<td>Quorum consensus  谁的同意</td>
</tr>
<tr>
<td>Handling temporary failures
处理临时故障</td>
<td>Sloppy quorum and hinted handoff
法定人数疏漏与暗示交接</td>
</tr>
<tr>
<td>Handling permanent failures
处理永久性故障</td>
<td>Merkle tree  默克尔树</td>
</tr>
<tr>
<td>Handling data center outage
处理数据中心宕机</td>
<td>Cross-datacenter replication
跨数据中心复制</td>
</tr>
</table>
<p data-word-paragraph="189">Table 2  表2</p>
<p data-word-paragraph="190">Reference materials  参考材料</p>
<p data-word-paragraph="191">[1] Amazon DynamoDB: https://aws.amazon.com/dynamodb/<br>
[1] Amazon DynamoDB：https://aws.amazon.com/dynamodb/</p>
<p data-word-paragraph="192">[2] memcached: https://memcached.org/<br>
[2] memcached：https://memcached.org/</p>
<p data-word-paragraph="193">[3] Redis: https://redis.io/<br>
[3] Redis：https://redis.io/</p>
<p data-word-paragraph="194">[4] Dynamo: Amazon’s Highly Available Key-value Store:<br>
[4] Dynamo：亚马逊高可用性的关键值存储：<br>
https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf</p>
<p data-word-paragraph="195">[5] Cassandra: https://cassandra.apache.org/<br>
[5] 卡珊德拉：https://cassandra.apache.org/</p>
<p data-word-paragraph="196">[6] Bigtable: A Distributed Storage System for Structured Data:<br>
[6] Bigtable：结构化数据分布式存储系统：<br>
https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf</p>
<p data-word-paragraph="197">[7] Merkle tree: https://en.wikipedia.org/wiki/Merkle_tree<br>
[7] Merkle 树：https://en.wikipedia.org/wiki/Merkle_tree</p>
<p data-word-paragraph="198">[8] Cassandra architecture: https://cassandra.apache.org/doc/latest/architecture/<br>
[8] Cassandra 建筑：https://cassandra.apache.org/doc/latest/architecture/</p>
<p data-word-paragraph="199">[9] SStable: https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/<br>
[9] SStable：https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/</p>
<p data-word-paragraph="200">[10] Bloom filter https://en.wikipedia.org/wiki/Bloom_filter<br>
[10] 布隆过滤器 https://en.wikipedia.org/wiki/Bloom_filter</p>
</div>

## 键值对与操作 {#part-1}

键值存储也叫键值数据库，是一种非关系型数据库。每条数据都有一个唯一的标识符，称为键。把键与对应的值放在一起，就得到一个键值对。知道键，就能查到它的值。

键可以是明文，如 `last_logged_in_at`，也可以是哈希值，如 `253DDEC4`。从性能考虑，短键往往更合适。值可以是字符串、列表或对象等。在这里，我们把值当作不透明的对象来处理。Amazon Dynamo [\[1\]](#ref-1)、Memcached [\[2\]](#ref-2) 和 Redis [\[3\]](#ref-3) 都是文中列举的例子。

**表 6-1.** 用编号查找姓名

| 键 | 值 |
| :--- | :--- |
| 145 | john |
| 147 | bob |
| 160 | julia |

本章要设计的存储提供两个操作。

```text
put(key, value)   // 写入与 key 对应的 value
get(key)          // 取出与 key 对应的值
```

## 理解问题并确定设计范围 {#part-2}

没有完美的方案。读性能、写性能和内存占用之间要做取舍，一致性与可用性之间也一样。这里的目标如下。

- 单个键值对小于 10 KB，整体数据量可以很大。
- 具备高可用性，发生故障时仍能迅速响应。
- 能随数据集增长而扩展，并能根据流量自动增减服务器。
- 一致性级别可调，读写延迟低。

### 单机键值存储 {#part-3}

最直观的做法是在内存里放一张哈希表。访问很快，但内存未必装得下全部数据。为了让一台服务器存下更多数据，可以压缩数据，也可以只把常用数据留在内存，其余放到磁盘。即使如此，单机仍可能很快达到容量上限。要支持更大的数据集，就得让多台机器分担。

## 分布式键值存储与 CAP {#part-4}

把键值对分散到多台服务器上，就得到分布式键值存储，也称分布式哈希表。设计之前，先弄清 CAP 定理中三项保证各自的含义。

- **一致性（C）**　无论连到哪个节点，所有客户端在同一时刻看到的数据都相同。
- **可用性（A）**　即使部分节点失效，请求数据的客户端仍能得到响应。
- **分区容忍性（P）**　节点间的通信可能中断，系统在发生网络分区时仍能运行。

CAP 定理指出，三项保证无法同时满足。[图 6-1](#fig-6-1) 把它们两两组合。

**图 6-1.** CAP 的三个维度及其两两组合

![CAP 的三个维度及其两两组合](/design-notes/cases/ch6/fig-6-1.svg)

**CP 系统**保留一致性和分区容忍性，可能牺牲可用性。**AP 系统**保留可用性和分区容忍性，可能返回旧数据。**CA 系统**同时提供一致性与可用性，前提是没有网络分区。真实网络难免出现故障，分布式系统必须考虑分区。

### 三个副本的例子 {#part-5}

假设数据有 n1、n2、n3 三份副本。理想情况下没有网络分区，写到 n1 的数据自动复制到 n2 和 n3，系统同时具备一致性和可用性。

**图 6-2.** 三个节点之间的通信正常

![三个节点之间的通信正常](/design-notes/cases/ch6/fig-6-2.svg)

如果 n3 与另外两台机器失去联系，写给 n1 或 n2 的新值传不到 n3。反过来，如果 n3 已接受一笔尚未传出的写入，n1 和 n2 上的值就过时了。

**图 6-3.** n3 失联，两侧无法同步更新

![n3 失联，两侧无法同步更新](/design-notes/cases/ch6/fig-6-3.svg)

按文中的 CP 方案，为了让三份数据保持一致，暂停 n1 和 n2 的写入。银行很重视余额准确性，发生分区且无法保证一致时，可以先返回错误，等问题解决再恢复。

按 AP 方案，即使可能读到旧值也继续接受读取。n1 和 n2 继续接受写入，等网络恢复再同步到 n3。面试时要和面试官讨论业务需要哪一种保证，再据此设计。

> **译注**　暂停全部写入是本例采用的策略。CAP 定理本身并未要求所有 CP 系统一律停止写入。

## 系统组件 {#part-6}

下面依次讨论分区、复制、一致性、版本冲突、故障处理、整体架构和读写路径。方案主要参考 Dynamo [\[4\]](#ref-4)、Cassandra [\[5\]](#ref-5) 和 Bigtable [\[6\]](#ref-6)。

### 数据分区 {#part-7}

完整数据集无法放进一台服务器时，可以把它拆成较小的分区。难点有两个，一是让数据均匀分布，二是增减节点时尽量少搬数据。回顾[上一章](/design-notes/cases/ch5/)的一致性哈希。

先把 s0 到 s7 这八台服务器放在哈希环上。再把键映射到同一个环，从落点顺时针走，遇到的第一台服务器就负责这个键。因此 key0 落在 s1。

**图 6-4.** 沿哈希环从 key0 顺时针找到 s1

![沿哈希环从 key0 顺时针找到 s1](/design-notes/cases/ch6/fig-6-4.svg)

这种分区方法允许随负载自动增减服务器，也能容纳不同配置的机器。让虚拟节点数与机器容量成正比，容量大的机器就能承担更多分区。

### 数据复制 {#part-8}

为提高可用性和可靠性，把数据异步复制到 N 台服务器。N 可以配置。从键的落点顺时针选前 N 台服务器。N 为 3 时，key0 由 s1、s2、s3 保存。

**图 6-5.** 三份副本分别放在 s1、s2 和 s3

![三份副本分别放在 s1、s2 和 s3](/design-notes/cases/ch6/fig-6-5.svg)

有虚拟节点时，前 N 个位置可能属于同一台物理机。沿环走时要跳过已经选过的机器。同一数据中心内的节点还可能因断电、网络故障或自然灾害一起失效。因此要跨数据中心放置副本，并用高速网络连接各中心。

### 读写需要多少份确认 {#part-9}

数据复制之后，各副本要同步。使用法定数量机制（quorum）时，先约定三个参数。

- `N` 是副本总数。
- `W` 是写成功前至少要收到的副本确认数。
- `R` 是读成功前至少要等到的副本响应数。

**图 6-6.** 协调节点向三个副本发送写入，ACK 表示确认

![协调节点向三个副本发送写入，ACK 表示确认](/design-notes/cases/ch6/fig-6-6.svg)

协调节点在客户端和存储节点之间转发请求。[图 6-6](#fig-6-6) 中 s0、s1、s2 都会收到写入。W 为 1 时，只要 s1 已经确认，就可以向客户端报告成功，无须继续等另外两个节点。

W 或 R 为 1 时，相应操作只等最快的一份响应。提高门槛通常有助于改善一致性，也意味着要等更多副本，延迟可能随之上升。若 `W + R > N`，读集合与已确认写入的集合至少有一个共同节点。原文据此给出几种配置。

- `R = 1，W = N`，优先读速度。
- `W = 1，R = N`，优先写速度。
- `W + R > N`，原文将其列作强一致性配置，常用例子为 `N = 3，W = R = 2`。
- `W + R ≤ N`，无法保证读写集合相交。

> **译注**　这个不等式直接保证的是固定副本集合中的交集。要给出强一致性保证，还要说明系统如何判断最新版本，以及如何处理并发写、失败写和临时替代节点。

### 一致性模型 {#part-10}

强一致性要求每次读都得到最近完成的写入结果。弱一致性允许后续读暂时看不到新值。最终一致性是弱一致性的一种形式，更新有足够时间传播后，各副本会收敛。

实现强一致性的一种办法是在所有副本同意当前写入前阻塞新的读写，这会影响可用性。本章参考 Dynamo 和 Cassandra，选择最终一致性。并发写入可能留下多个不同的值，读到这些值的客户端需要参与合并。

## 用版本解决不一致 {#part-11}

复制提高了可用性，也可能带来分歧。版本控制把每次修改都视作一个新的、不可变的版本。看一个例子，服务器 1 和 2 分别向 n1 和 n2 执行 `get("name")`，都读到原值 john。

**图 6-7.** 两次读取看到相同的初始值 john

![两次读取看到相同的初始值 john](/design-notes/cases/ch6/fig-6-7.svg)

随后，两台服务器同时把姓名改为 johnSanFrancisco 和 johnNewYork，产生了冲突版本 v1、v2。

**图 6-8.** 两次并发写入从同一个版本分叉

![两次并发写入从同一个版本分叉](/design-notes/cases/ch6/fig-6-8.svg)

可以舍弃被覆盖的原值，但仅凭这两个新值无法决定该保留哪一个。系统需要检测并协调冲突。**向量时钟**为数据项保存一组「服务器、版本计数」对，用来识别先后关系和并发分支。

设数据项为 `D([S1, v1], [S2, v2], …, [Sn, vn])`。写入由 Si 处理时，如果已有对应条目，就把 vi 加一，否则新增 `[Si, 1]`。

**图 6-9.** 从 D1 到 D5 的版本演化，D3 和 D4 分别继承 D2

![从 D1 到 D5 的版本演化，D3 和 D4 分别继承 D2](/design-notes/cases/ch6/fig-6-9.svg)

- Sx 处理初次写入，得到 `D1[(Sx, 1)]`。
- 另一个客户端读出 D1，改为 D2，仍由 Sx 写回。`D2[(Sx, 2)]` 继承并覆盖 D1。
- 客户端读出 D2，由 Sy 写入 `D3[(Sx, 2), (Sy, 1)]`。
- 另一客户端也读出 D2，由 Sz 写入 `D4[(Sx, 2), (Sz, 1)]`。
- 后来读取的客户端发现 D3、D4 冲突，合并后交给 Sx，得到 `D5[(Sx, 3), (Sy, 1), (Sz, 1)]`。

比较两个向量时，若 Y 的各项都不小于 X，且至少有一项更大，X 就是 Y 的祖先。例如 `(1, 1)` 先于 `(1, 2)`。而 `(1, 2)` 和 `(2, 1)` 各有一项领先，无法确定先后，两者发生冲突。

向量时钟有两个明显的缺点。其一，客户端要实现合并逻辑。其二，条目可能迅速增多。可以设长度上限，超限时移除最早的条目，但这会让祖先关系更难判断。Dynamo 论文 [\[4\]](#ref-4) 称，当时亚马逊在生产中尚未遇到这个问题，因此这种取舍可能适用于许多公司。

## 处理故障 {#part-12}

大型系统中故障很常见。先看怎样发现故障，再看面对不同故障该怎样恢复。

### 故障检测 {#part-13}

不能仅凭一台服务器的报告就断定另一台服务器宕机，通常至少需要两个独立来源。全员互发消息容易实现，但节点一多，开销就很高。

**图 6-10.** 四个节点两两交换状态

![四个节点两两交换状态](/design-notes/cases/ch6/fig-6-10.svg)

Gossip 协议把检测工作分散给各节点。每个节点维护成员列表，记录成员 ID 和心跳计数。节点定期增加自己的计数，把心跳信息发送给随机选择的若干节点，接收者更新列表并继续传播。某成员的计数超过规定时间没有增加，就会被怀疑离线。

**图 6-11.** s0 的成员表中，s2 的心跳计数长期停在 9908

![s0 的成员表中，s2 的心跳计数长期停在 9908](/design-notes/cases/ch6/fig-6-11.svg)

例如，s0 发现成员 2 的心跳长时间不变，便把含有 s2 状态的消息发给若干随机节点。其他节点确认后标记 s2 离线，再把结果传给其余成员。

### 临时故障 {#part-14}

严格要求原定副本凑齐法定数量时，部分读写会阻塞。宽松法定数量（sloppy quorum）[\[4\]](#ref-4) 沿环跳过离线机器，写时找前 W 台健康服务器，读时找前 R 台。

网络或服务器故障期间，另一台机器临时接管请求。原机器恢复后，代管者把变更交回去，这个过程叫提示移交（hinted handoff）。例如 s2 故障时由 s3 代管，s2 恢复后由 s3 交还。

**图 6-12.** s2 不可用时由 s3 暂存写入，待恢复后移交

![s2 不可用时由 s3 暂存写入，待恢复后移交](/design-notes/cases/ch6/fig-6-12.svg)

> **译注**　原图画出了 s3，但写入箭头仍指向 s2。重绘时按正文把临时写入指向 s3。

### 永久故障 {#part-15}

如果副本永久失效，仅靠等待原节点恢复就不够了。反熵协议比较副本数据，把不一致的部分更新到最新版本。为了快速找出差异并减少传输量，可以使用 Merkle 树。

按维基百科 [\[7\]](#ref-7) 的定义，哈希树又称 Merkle 树，非叶节点保存由子节点标签计算出的哈希值，叶节点对应数据的哈希值。这种结构可以高效地验证大型数据结构的内容。

假设键空间为 1 至 12，下图用高亮表示两台服务器上的差异。

**第一步**　把键空间划为四个桶，用桶限制树的深度。

**图 6-13.** 两台服务器在第三个桶内的键 8 处存在差异

![两台服务器在第三个桶内的键 8 处存在差异](/design-notes/cases/ch6/fig-6-13.svg)

**第二步**　用相同的哈希方法处理每个桶中的键。

**图 6-14.** 两侧逐键计算哈希值

![两侧逐键计算哈希值](/design-notes/cases/ch6/fig-6-14.svg)

**第三步**　为每个桶计算一个汇总哈希。

**图 6-15.** 第三个桶的哈希值分别为 8601 和 7975

![第三个桶的哈希值分别为 8601 和 7975](/design-notes/cases/ch6/fig-6-15.svg)

**第四步**　对各组子节点的哈希值继续计算哈希，一层层向上，直到根节点。

**图 6-16.** 根哈希不同，沿右侧子树定位到第三个桶

![根哈希不同，沿右侧子树定位到第三个桶](/design-notes/cases/ch6/fig-6-16.svg)

比较时先看根。根哈希相同就视为数据一致。否则依次比较左右子节点，沿着不一致的分支向下找，只同步存在差异的桶。这样，传输量主要取决于差异数据的规模。实际配置中可以把十亿个键分成一百万个桶，平均每桶一千个键。

### 数据中心故障 {#part-16}

电力中断、网络故障和自然灾害都可能使整个数据中心离线。通过跨数据中心复制，即使其中一个完全停机，用户仍能从其他中心访问数据。

## 系统架构 {#part-17}

把前面的设计组合起来，就得到 [图 6-17](#fig-6-17) 中的架构。

**图 6-17.** 客户端经 n6 读写，n6 协调 n0、n1 和 n2

![客户端经 n6 读写，n6 协调 n0、n1 和 n2](/design-notes/cases/ch6/fig-6-17.svg)

客户端调用 `get(key)` 和 `put(key, value)`。协调节点在客户端和存储系统之间做代理。节点按照一致性哈希分布在环上，数据复制到多个节点。系统完全去中心化，节点可以自动增减，各节点职责相同，避免了固定的单点故障。

**图 6-18.** 每个节点都承担接口、复制、存储和故障处理等职责

![每个节点都承担接口、复制、存储和故障处理等职责](/design-notes/cases/ch6/fig-6-18.svg)

### 写入路径 {#part-18}

读写路径主要参考 Cassandra 的架构 [\[8\]](#ref-8)。一次写入到达目标节点后，按以下顺序执行。

**图 6-19.** 先追加提交日志，再更新内存，达到阈值后刷盘

![先追加提交日志，再更新内存，达到阈值后刷盘](/design-notes/cases/ch6/fig-6-19.svg)

- 先把请求持久化到提交日志。
- 把数据写进内存缓存。
- 缓存满或达到阈值时，把数据刷到磁盘上的 SSTable [\[9\]](#ref-9)。SSTable 是排序字符串表，保存按键排序的键值对。

### 读取路径 {#part-19}

读请求到达节点后，先查内存缓存。命中时直接返回给客户端。

**图 6-20.** 内存命中，直接返回结果

![内存命中，直接返回结果](/design-notes/cases/ch6/fig-6-20.svg)

内存中没有数据时，需要知道哪些磁盘文件可能包含这个键。布隆过滤器 [\[10\]](#ref-10) 可以帮助缩小查找范围。

**图 6-21.** 内存未命中，借助布隆过滤器筛选候选 SSTable

![内存未命中，借助布隆过滤器筛选候选 SSTable](/design-notes/cases/ch6/fig-6-21.svg)

- 检查内存中有没有所需数据。
- 未命中时检查布隆过滤器。
- 确定哪些 SSTable 可能包含该键。
- 从候选 SSTable 读取结果。
- 把结果返回客户端。

## 小结 {#part-20}

**表 6-2.** 分布式键值存储的目标与技术

| 目标或问题 | 采用的技术 |
| :--- | :--- |
| 海量数据 | 用一致性哈希分散负载 |
| 读高可用 | 复制与多数据中心部署 |
| 写高可用 | 版本控制与向量时钟 |
| 数据分区 | 一致性哈希 |
| 渐进扩容 | 一致性哈希 |
| 机器配置不同 | 一致性哈希与虚拟节点 |
| 可调一致性 | 法定数量机制 |
| 临时故障 | 宽松法定数量和提示移交 |
| 永久故障 | Merkle 树 |
| 机房故障 | 跨数据中心复制 |

## 参考资料 {#references}

**[1]** [Amazon DynamoDB](https://aws.amazon.com/dynamodb/)
{#ref-1 .case-source}

**[2]** [memcached](https://memcached.org/)
{#ref-2 .case-source}

**[3]** [Redis](https://redis.io/)
{#ref-3 .case-source}

**[4]** [Dynamo: Amazon’s Highly Available Key-value Store](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
{#ref-4 .case-source}

**[5]** [Cassandra](https://cassandra.apache.org/)
{#ref-5 .case-source}

**[6]** [Bigtable: A Distributed Storage System for Structured Data](https://static.googleusercontent.com/media/research.google.com/en/archive/bigtable-osdi06.pdf)
{#ref-6 .case-source}

**[7]** [Merkle tree](https://en.wikipedia.org/wiki/Merkle_tree)
{#ref-7 .case-source}

**[8]** [Cassandra architecture](https://cassandra.apache.org/doc/latest/architecture/)
{#ref-8 .case-source}

**[9]** [SStable](https://www.igvita.com/2012/02/06/sstable-and-log-structured-storage-leveldb/)
{#ref-9 .case-source}

**[10]** [Bloom filter](https://en.wikipedia.org/wiki/Bloom_filter)
{#ref-10 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>数据放在哪里 · 5 组</summary>
  <div><ul>
<li><strong>键值对</strong>　一个唯一标识和它指向的数据。</li>
<li><strong>哈希表</strong>　通过键计算查找位置的结构。</li>
<li><strong>分区</strong>　将整体数据拆成若干部分。</li>
<li><strong>副本</strong>　同一数据保存在不同节点上的拷贝。</li>
<li><strong>虚拟节点</strong>　一台机器在哈希环上对应的逻辑位置。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>副本之间如何协作 · 7 组</summary>
  <div><ul>
<li><strong>网络分区</strong>　节点之间的通信中断。</li>
<li><strong>协调节点</strong>　代客户端联系副本并收集响应。</li>
<li><strong>Quorum</strong>　操作成功需要达到的响应门槛。</li>
<li><strong>向量时钟</strong>　各节点的版本计数集合。</li>
<li><strong>Gossip</strong>　通过随机节点接力传播状态的协议。</li>
<li><strong>反熵</strong>　检查副本差异并执行修复的过程。</li>
<li><strong>Merkle树</strong>　逐层汇总子节点哈希的树。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>单机读写 · 3 组</summary>
  <div><ul>
<li><strong>提交日志</strong>　持久记录写入请求的文件。</li>
<li><strong>SSTable</strong>　按键排序的磁盘表。</li>
<li><strong>布隆过滤器</strong>　用很少的空间判断某个键是否可能存在。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

单机哈希表查询很快，容量却受内存限制。把键分散到多台机器后，要决定每个键存在哪些节点、读写要等几份响应，以及副本失联时怎样继续工作。向量时钟记录版本的先后，反熵修复让副本逐渐收敛。最后沿着一次写入和一次读取，看看日志、内存和磁盘怎样配合。

## 三、按原文顺序梳理的 57 个知识点 {#study-points}

### 键值对与操作 {#study-part-1}

[回看译文](#part-1) · [表 6-1](#tbl-6-1)
{.study-source}

1. *核心* **键的唯一性**　同一个键确定要访问的数据项。
2. *核心* **接口**　读与写都以键为入口。
3. *支撑* **值的边界**　存储层可以不解释对象内部的字段。
4. *背景* **示例数据**　用 147 查询可以得到 bob。

### 理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

5. *核心* **单条与总量**　单条数据小于 10 KB，全部数据仍可能超出单机容量。
6. *支撑* **弹性**　根据流量增减机器。
7. *支撑* **可调性**　允许业务选择不同的一致性级别。

### 单机键值存储 {#study-part-3}

[回看译文](#part-3)
{.study-source}

8. *支撑* **压缩**　减少每项占用的空间。
9. *支撑* **冷热分层**　把有限的内存留给常用数据。

### 分布式键值存储与 CAP {#study-part-4}

[回看译文](#part-4) · [图 6-1](#fig-6-1)
{.study-source}

10. *核心* **分区期间**　节点失联时必须决定能否接受过期读。
11. *核心* **CP**　可以拒绝一部分操作来保护一致性。
12. *核心* **AP**　继续服务可能让不同客户端看到不同版本。
13. *支撑* **CA**　的前提 不能靠假设网络永远正常来应对故障。

### 三个副本的例子 {#study-part-5}

[回看译文](#part-5) · [图 6-2](#fig-6-2) · [图 6-3](#fig-6-3)
{.study-source}

14. *背景* **银行余额**　无法确认余额时可先返回错误。
15. *支撑* **双向滞后**　隔离两侧都有可能缺少对方最后的写入。
16. *支撑* **恢复时机**　AP 方案在网络恢复后补齐数据。

### 数据分区 {#study-part-7}

[回看译文](#part-7) · [图 6-4](#fig-6-4)
{.study-source}

17. *核心* **分区目标**　同时考虑负载分布与迁移量。
18. *核心* **查找规则**　顺时针选择第一台服务器。
19. *支撑* **异构机器**　按容量分配虚拟节点。

### 数据复制 {#study-part-8}

[回看译文](#part-8) · [图 6-5](#fig-6-5)
{.study-source}

20. *核心* **副本因子**　N 规定数据要放到多少台不同的机器上。
21. *支撑* **物理去重**　多个虚拟节点可能共用一台机器。
22. *支撑* **故障隔离**　跨机房复制降低同一地点故障的影响。

### 读写需要多少份确认 {#study-part-9}

[回看译文](#part-9) · [图 6-6](#fig-6-6)
{.study-source}

23. *核心* **写门槛**　W 决定何时可以报告写成功。
24. *核心* **读门槛**　R 决定读操作至少等到几份响应。
25. *核心* **交集条件**　两个集合的大小之和超过副本总数时必有重叠。
26. *支撑* **低延迟读**　让写操作等待全部副本。
27. *支撑* **低延迟写**　把等待成本移到读取一侧。
28. *背景* **三副本实例**　三份里写两份、读两份至少重叠一份。

### 一致性模型 {#study-part-10}

[回看译文](#part-10)
{.study-source}

29. *核心* **强一致性**　已完成的写入应能被后续读取观察到。
30. *核心* **最终一致性**　更新传播完毕后副本收敛。
31. *支撑* **代价**　等待所有副本可能阻塞后续请求。

### 用版本解决不一致 {#study-part-11}

[回看译文](#part-11) · [图 6-7](#fig-6-7) · [图 6-8](#fig-6-8) · [图 6-9](#fig-6-9)
{.study-source}

32. *核心* **版本控制**　每次修改产生一个不可变版本。
33. *核心* **写入计数**　已有节点递增，新节点从 1 开始。
34. *核心* **祖先判定**　一个向量逐项不大于另一个且至少一项较小。
35. *核心* **并发判定**　两个方向都存在领先分量。
36. *支撑* **合并**　写回的新版本继承两条分支的计数。
37. *支撑* **截断**　删除早期条目可能丢失因果信息。
38. *背景* **D3**　与 D4 两次修改都基于 D2。

### 故障检测 {#study-part-13}

[回看译文](#part-13) · [图 6-10](#fig-6-10) · [图 6-11](#fig-6-11)
{.study-source}

39. *核心* **交叉确认**　结合多个独立观察判断节点状态。
40. *核心* **Gossip**　随机选取少量节点逐轮传播信息。
41. *支撑* **心跳超时**　判断依据是计数是否在规定时间内增长。

### 临时故障 {#study-part-14}

[回看译文](#part-14) · [图 6-12](#fig-6-12)
{.study-source}

42. *核心* **临时替代**　沿环跳过不可用的副本。
43. *核心* **提示移交**　原节点恢复后把代管变更送回。

### 永久故障 {#study-part-15}

[回看译文](#part-15) · [图 6-13](#fig-6-13) · [图 6-14](#fig-6-14) · [图 6-15](#fig-6-15) · [图 6-16](#fig-6-16)
{.study-source}

44. *核心* **反熵**　对比并修复副本差异。
45. *核心* **构树方向**　从每个桶向上逐层汇总。
46. *核心* **比较方向**　从根向下排除相同的分支。
47. *支撑* **传输粒度**　只同步不一致的桶。
48. *背景* **分桶示例**　十亿个键分到一百万个桶，平均每桶一千个键。

### 数据中心故障 {#study-part-16}

[回看译文](#part-16)
{.study-source}

49. *核心* **异地副本**　整个机房失效时仍有可访问的数据。

### 系统架构 {#study-part-17}

[回看译文](#part-17) · [图 6-17](#fig-6-17) · [图 6-18](#fig-6-18)
{.study-source}

50. *核心* **协调角色**　由存储节点代理一次请求。
51. *核心* **对等架构**　各节点具备相同职责，便于自动增减。

### 写入路径 {#study-part-18}

[回看译文](#part-18) · [图 6-19](#fig-6-19)
{.study-source}

52. *核心* **日志先行**　写入先持久化到提交日志。
53. *核心* **内存更新**　工作集暂存在内存中。
54. *支撑* **刷盘时机**　达到阈值后形成有序磁盘文件。

### 读取路径 {#study-part-19}

[回看译文](#part-19) · [图 6-20](#fig-6-20) · [图 6-21](#fig-6-21)
{.study-source}

55. *核心* **读取顺序**　内存命中时跳过磁盘查找。
56. *核心* **候选过滤**　过滤器排除不可能包含该键的文件。
57. *支撑* **结果确认**　仍需读取候选文件才能得到值。

## 四、逻辑关系 {#relations}

- 单机容量不足 `--因果-->` 分区 `--递进-->` 一致性哈希
- 复制 `--因果-->` 多版本并存 `--递进-->` 向量时钟检测分支
- 严格法定数量 `--对比-->` 跳过失效机器的宽松法定数量
- 临时失联 `--因果-->` 提示移交 `--并列-->` 永久失效时的反熵修复
- 内存未命中 `--因果-->` 筛选 SSTable `--递进-->` 读取候选文件

## 五、易混淆点 {#mixups}

1. **W 等于 1 就只写一台吗？** 协调节点可以同时发给三台，只需等到其中一台确认。
2. **读写集合相交一定能解决并发冲突吗？** 交集提供接触已写副本的机会，版本比较和冲突处理仍要另行设计。
3. **出现一个更小的计数就一定并发吗？** 还要看反方向，两个向量各有领先项才不可比较。
4. **三个虚拟节点能扛住三台机器故障吗？** 它们可能都在同一台物理机上。
5. **Merkle 树和布隆过滤器都用来找键吗？** 前者定位副本差异，后者筛选可能含键的文件。
6. **提示移交和反熵什么时候用？** 前者处理临时代管，后者通过比对修复已经出现的差异。

## 六、一句话总结 {#takeaway}

用哈希环分配数据，用副本容错，用版本和修复机制处理分歧。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
