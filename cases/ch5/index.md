# 第 5 章 · 设计一致性哈希
[ByteByteGo · Design Consistent Hashing](https://bytebytego.com/courses/system-design-interview/design-consistent-hashing)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design Consistent Hashing<br>
设计一致哈希</p>
<p data-word-paragraph="2">To achieve horizontal scaling, it is important to distribute requests/data efficiently and evenly across servers. Consistent hashing is a commonly used technique to achieve this goal. But first, let us take an in-depth look at the problem.<br>
为了实现横向扩展，重要的是要高效且均匀地在服务器间分发请求/数据。一致性哈希是实现这一目标的常用技术。但首先，让我们深入探讨这个问题。</p>
<p data-word-paragraph="3">The rehashing problem  重叠问题</p>
<p data-word-paragraph="4">If you have n cache servers, a common way to balance the load is to use the following hash method:<br>
如果你有 n 个缓存服务器，一种常见的负载平衡方式是使用以下哈希方法：</p>
<p data-word-paragraph="5">serverIndex = hash(key) % N, where N is the size of the server pool.<br>
serverIndex = 哈希（密钥）% N，其中 N 是服务器池的大小。</p>
<p data-word-paragraph="6">Let us use an example to illustrate how it works. As shown in Table 1, we have 4 servers and 8 string keys with their hashes.<br>
让我们用一个例子来说明它是如何运作的。如表1所示，我们有4台服务器和8个字符串键及其哈希值。</p>
<table class="word-original-table">
<tr>
<td>key  关键</td>
<td>hash  哈希</td>
<td>hash % 4  哈希 % 4</td>
</tr>
<tr>
<td>key0</td>
<td>18358617</td>
<td>1</td>
</tr>
<tr>
<td>key1</td>
<td>26143584</td>
<td>0</td>
</tr>
<tr>
<td>key2</td>
<td>18131146</td>
<td>2</td>
</tr>
<tr>
<td>key3</td>
<td>35863496</td>
<td>0</td>
</tr>
<tr>
<td>key4</td>
<td>34085809</td>
<td>1</td>
</tr>
<tr>
<td>key5</td>
<td>27581703</td>
<td>3</td>
</tr>
<tr>
<td>key6</td>
<td>38164978</td>
<td>2</td>
</tr>
<tr>
<td>key7</td>
<td>22530351</td>
<td>3</td>
</tr>
</table>
<p data-word-paragraph="7">Table 1  表1</p>
<p data-word-paragraph="8">To fetch the server where a key is stored, we perform the modular operation f(key) % 4. For instance, hash(key0) % 4 = 1 means a client must contact server 1 to fetch the cached data. Figure 1 shows the distribution of keys based on Table 1.<br>
要获取存储密钥的服务器，我们执行模块化操作 f（key） % 4。例如，hash（key0） % 4 = 1 表示客户端必须联系服务器 1 获取缓存数据。图 1 显示了基于表 1 的密钥分布情况。</p>
<p data-word-paragraph="9">Figure 1  图1</p>
<p data-word-paragraph="10">This approach works well when the size of the server pool is fixed, and the data distribution is even. However, problems arise when new servers are added, or existing servers are removed. For example, if server 1 goes offline, the size of the server pool becomes 3. Using the same hash function, we get the same hash value for a key. But applying modular operation gives us different server indexes because the number of servers is reduced by 1. We get the results as shown in Table 2 by applying hash % 3:<br>
当服务器池大小固定且数据分布均匀时，这种方法效果良好。然而，当添加新服务器或移除现有服务器时，就会出现问题。例如，如果服务器 1 离线，服务器池的大小将变为 3。使用相同的哈希函数，我们得到的密钥哈希值相同。但应用模块化操作会让我们得到不同的服务器索引，因为服务器数量减少了 1。通过应用哈希 % 3，我们得到如表 2 所示的结果：</p>
<table class="word-original-table">
<tr>
<td>key  关键</td>
<td>hash  哈希</td>
<td>hash % 3  哈希 % 3</td>
</tr>
<tr>
<td>key0</td>
<td>18358617</td>
<td>0</td>
</tr>
<tr>
<td>key1</td>
<td>26143584</td>
<td>0</td>
</tr>
<tr>
<td>key2</td>
<td>18131146</td>
<td>1</td>
</tr>
<tr>
<td>key3</td>
<td>35863496</td>
<td>2</td>
</tr>
<tr>
<td>key4</td>
<td>34085809</td>
<td>1</td>
</tr>
<tr>
<td>key5</td>
<td>27581703</td>
<td>0</td>
</tr>
<tr>
<td>key6</td>
<td>38164978</td>
<td>1</td>
</tr>
<tr>
<td>key7</td>
<td>22530351</td>
<td>0</td>
</tr>
</table>
<p data-word-paragraph="11">Table 2  表2</p>
<p data-word-paragraph="12">Figure 2 shows the new distribution of keys based on Table 2.<br>
图 2 显示了基于表 2 的新密钥分布情况。</p>
<p data-word-paragraph="13">Figure 2  图2</p>
<p data-word-paragraph="14">As shown in Figure 2, most keys are redistributed, not just the ones originally stored in the offline server (server 1). This means that when server 1 goes offline, most cache clients will connect to the wrong servers to fetch data. This causes a storm of cache misses. Consistent hashing is an effective technique to mitigate this problem.<br>
如图2所示，大多数密钥会被重新分配，而不仅仅是最初存储在离线服务器（服务器1）中的密钥。这意味着当服务器1离线时，大多数缓存客户端会连接到错误的服务器来获取数据。这会导致一连串缓存未命中。一致的哈希是缓解这一问题的有效方法。</p>
<p data-word-paragraph="15">Consistent hashing  一致哈希</p>
<p data-word-paragraph="16">Quoted from Wikipedia: &quot;Consistent hashing is a special kind of hashing such that when a hash table is re-sized and consistent hashing is used, only k/n keys need to be remapped on average, where k is the number of keys, and n is the number of slots. In contrast, in most traditional hash tables, a change in the number of array slots causes nearly all keys to be remapped [1]”.<br>
引用自维基百科：“一致性哈希是一种特殊类型的哈希，当哈希表重新调整大小并使用一致哈希时，平均仅需重新映射 k/n 键，其中 k 是键数，n 是槽数。相比之下，在大多数传统哈希表中，数组槽数的变化几乎会导致所有键被重新映射[1]。</p>
<p data-word-paragraph="17">Hash space and hash ring<br>
哈希空间与哈希环</p>
<p data-word-paragraph="18">Now we understand the definition of consistent hashing, let us find out how it works. Assume SHA-1 is used as the hash function f, and the output range of the hash function is: x0, x1, x2, x3, …, xn. In cryptography, SHA-1’s hash space goes from 0 to 2^160 - 1. That means x0 corresponds to 0, xn corresponds to 2^160 – 1, and all the other hash values in the middle fall between 0 and 2^160 - 1. Figure 3 shows the hash space.<br>
现在我们已经了解了一致性哈希的定义，让我们来了解一下它是如何工作的。假设 SHA-1 作为哈希函数 f，哈希函数的输出范围为：x0， x1， x2， x3， ...， xn。在密码学中，SHA-1 的哈希空间范围从 0 到 2^160 - 1。这意味着 x0 对应于 0，xn 对应于 2^160 – 1，而中间的其他哈希值则落在 0 到 2^160 - 1 之间。图 3 显示了哈希空间。</p>
<p data-word-paragraph="19">Figure 3  图3</p>
<p data-word-paragraph="20">By collecting both ends, we get a hash ring as shown in Figure 4:<br>
通过收集两端，我们得到如图4所示的哈希环：</p>
<p data-word-paragraph="21">Figure 4  图4</p>
<p data-word-paragraph="22">Hash servers  哈希服务器</p>
<p data-word-paragraph="23">Using the same hash function f, we map servers based on server IP or name onto the ring. Figure 5 shows that 4 servers are mapped on the hash ring.<br>
使用相同的哈希函数 f，我们根据服务器 IP 或名称将服务器映射到环上。图 5 显示哈希环上映射了 4 台服务器。</p>
<p data-word-paragraph="24">Figure 5  图 5</p>
<p data-word-paragraph="25">Hash keys  哈希键</p>
<p data-word-paragraph="26">One thing worth mentioning is that hash function used here is different from the one in “the rehashing problem,” and there is no modular operation. As shown in Figure 6, 4 cache keys (key0, key1, key2, and key3) are hashed onto the hash ring<br>
值得一提的是，这里使用的哈希函数与“重哈希问题”中的函数不同，且没有模块化操作。如图 6 所示，4 个缓存键（key0、key1、key2 和 key3）被哈希到哈希环上</p>
<p data-word-paragraph="27">Figure 6  图6</p>
<p data-word-paragraph="28">Server lookup  服务器查询</p>
<p data-word-paragraph="29">To determine which server a key is stored on, we go clockwise from the key position on the ring until a server is found. Figure 7 explains this process. Going clockwise, key0 is stored on server 0; key1 is stored on server 1; key2 is stored on server 2 and key3 is stored on server 3.<br>
为了确定密钥存储在哪个服务器上，我们从环上的密钥位置顺时针方向移动，直到找到服务器。图 7 解释了这一过程。顺时针方向，key0 存储在服务器 0 上;key1 存储在服务器 1 上; 密钥 2 存储在服务器 2 上， 密钥 3 存储在服务器 3 上。</p>
<p data-word-paragraph="30">Figure 7  图7</p>
<p data-word-paragraph="31">Add a server  添加服务器</p>
<p data-word-paragraph="32">Using the logic described above, adding a new server will only require redistribution of a fraction of keys.<br>
按照上述逻辑，添加新服务器只需重新分配部分密钥即可。</p>
<p data-word-paragraph="33">In Figure 8, after a new server 4 is added, only key0 needs to be redistributed. k1, k2, and k3 remain on the same servers. Let us take a close look at the logic. Before server 4 is added, key0 is stored on server 0. Now, key0 will be stored on server 4 because server 4 is the first server it encounters by going clockwise from key0’s position on the ring. The other keys are not redistributed based on consistent hashing algorithm.<br>
在图 8 中，在新增一台服务器 4 之后，只需要重新分配密钥 0。K1、K2 和 K3 仍位于同一服务器上。让我们仔细看看其中的逻辑。在添加服务器 4 之前，key0 存储在服务器 0 上。现在，key0 会存储在服务器 4 上，因为服务器 4 是它从环上 key0 位置顺时针方向移动时遇到的第一个服务器。其他密钥则不基于一致的哈希算法进行重新分布。</p>
<p data-word-paragraph="34">Figure 8  图8</p>
<p data-word-paragraph="35">Remove a server  移除服务器</p>
<p data-word-paragraph="36">When a server is removed, only a small fraction of keys require redistribution with consistent hashing. In Figure 9, when server 1 is removed, only key1 must be remapped to server 2. The rest of the keys are unaffected.<br>
当服务器被移除时，只有极少数密钥需要通过一致的哈希进行重新分发。在图 9 中，当移除服务器 1 时，只需将密钥 1 重新映射到服务器 2。其余的密钥不受影响。</p>
<p data-word-paragraph="37">Figure 9  图9</p>
<p data-word-paragraph="38">Two issues in the basic approach<br>
基本方法中的两个问题</p>
<p data-word-paragraph="39">The consistent hashing algorithm was introduced by Karger et al. at MIT [1]. The basic steps are:<br>
一致哈希算法由 Karger 等人在麻省理工学院（MIT）[1] 提出。基本步骤如下：</p>
<p data-word-paragraph="40">Map servers and keys on to the ring using a uniformly distributed hash function.<br>
通过均匀分布的哈希函数将服务器和密钥映射到环上。</p>
<p data-word-paragraph="41">To find out which server a key is mapped to, go clockwise from the key position until the first server on the ring is found.<br>
要确定密钥映射到哪台服务器，请从密钥位置顺时针方向移动，直到找到环上的第一个服务器。</p>
<p data-word-paragraph="42">Two problems are identified with this approach. First, it is impossible to keep the same size of partitions on the ring for all servers considering a server can be added or removed. A partition is the hash space between adjacent servers. It is possible that the size of the partitions on the ring assigned to each server is very small or fairly large. In Figure 10, if s1 is removed, s2’s partition (highlighted with the bidirectional arrows) is twice as large as s0 and s3’s partition.<br>
这种方法发现了两个问题。首先，考虑到服务器可以新增或移除，环形上不可能保持相同的分区大小。分区是相邻服务器之间的哈希空间。环上分配给每个服务器的分区大小可能非常小或相当大。在图 10 中，如果移除 s1，则 s2 的划分（用双向箭头标示）的划分是 s0 和 s3 划分的两倍。</p>
<p data-word-paragraph="43">Figure 10  图10</p>
<p data-word-paragraph="44">Second, it is possible to have a non-uniform key distribution on the ring. For instance, if servers are mapped to positions listed in Figure 11, most of the keys are stored on server 2. However, server 1 and server 3 have no data.<br>
其次，环上的密钥分布可能不均匀。例如，如果服务器映射到图 11 中列出的位置，大部分密钥存储在服务器 2 上。然而， 服务器 1 和服务器 3 没有数据。</p>
<p data-word-paragraph="45">Figure 11  图11</p>
<p data-word-paragraph="46">A technique called virtual nodes or replicas is used to solve these problems.<br>
一种称为虚拟节点或副本的技术用于解决这些问题。</p>
<p data-word-paragraph="47">Virtual nodes  虚拟节点</p>
<p data-word-paragraph="48">A virtual node refers to the real node, and each server is represented by multiple virtual nodes on the ring. In Figure 12, both server 0 and server 1 have 3 virtual nodes. The 3 is arbitrarily chosen; and in real-world systems, the number of virtual nodes is much larger. Instead of using s0, we have s0_0, s0_1, and s0_2 to represent server 0 on the ring. Similarly, s1_0, s1_1, and s1_2 represent server 1 on the ring. With virtual nodes, each server is responsible for multiple partitions. Partitions (edges) with label s0 are managed by server 0. On the other hand, partitions with label s1 are managed by server 1.<br>
虚拟节点指的是真实节点，每个服务器由环上的多个虚拟节点表示。在图 12 中， 服务器 0 和服务器 1 各有 3 个虚拟节点。3 是任意选择的;而在现实系统中，虚拟节点的数量要多得多。我们不用 s0，而是用 s0_0、s0_1 和 s0_2 来表示环上的服务器 0。同样，s1_0、s1_1 和 s1_2 代表环形上的第一服务器。对于虚拟节点，每个服务器负责多个分区。标签为 s0 的分区（边）由服务器 0 管理。另一方面，标签为 s1 的分区由服务器 1 管理。</p>
<p data-word-paragraph="49">Figure 12  图12</p>
<p data-word-paragraph="50">To find which server a key is stored on, we go clockwise from the key’s location and find the first virtual node encountered on the ring. In Figure 13, to find out which server k0 is stored on, we go clockwise from k0’s location and find virtual node s1_1, which refers to server 1.<br>
为了查找密钥存储在哪一台服务器上，我们从密钥所在的位置顺时针方向移动，找到环上遇到的第一个虚拟节点。在图 13 中，为了确定存储在哪台服务器 k0 上，我们从 k0 的位置顺时针方向移动，找到虚拟节点 s1_1，它指的是服务器 1。</p>
<p data-word-paragraph="51">Figure 13  图13</p>
<p data-word-paragraph="52">As the number of virtual nodes increases, the distribution of keys becomes more balanced. This is because the standard deviation gets smaller with more virtual nodes, leading to balanced data distribution. Standard deviation measures how data are spread out. The outcome of an experiment carried out by online research [2] shows that with one or two hundred virtual nodes, the standard deviation is between 5% (200 virtual nodes) and 10% (100 virtual nodes) of the mean. The standard deviation will be smaller when we increase the number of virtual nodes. However, more spaces are needed to store data about virtual nodes. This is a tradeoff, and we can tune the number of virtual nodes to fit our system requirements.<br>
随着虚拟节点数量的增加，密钥的分布变得更加均衡。这是因为随着虚拟节点的增加，标准差会变小，从而实现数据分布的平衡。标准差衡量的是数据的分布方式。一项通过在线研究[2]进行的实验结果显示，在拥有一两百个虚拟节点时，标准差在平均值的5%（200个虚拟节点）到10%（100个虚拟节点）之间。当虚拟节点数量增加时，标准差会更小。然而，存储虚拟节点数据需要更多空间。这是一个权衡，我们可以根据系统需求调整虚拟节点数量。</p>
<p data-word-paragraph="53">Find affected keys  查找受影响的密钥</p>
<p data-word-paragraph="54">When a server is added or removed, a fraction of data needs to be redistributed. How can we find the affected range to redistribute the keys?<br>
当服务器被添加或移除时，需要重新分发一部分数据。我们如何找到受影响的范围来重新分配密钥？</p>
<p data-word-paragraph="55">In Figure 14, server 4 is added onto the ring. The affected range starts from s4 (newly added node) and moves anticlockwise around the ring until a server is found (s3). Thus, keys located between s3 and s4 need to be redistributed to s4.<br>
在图 14 中， 服务器 4 被添加到环上。受影响的范围从 s4（新添加节点）开始，逆时针绕环方向移动，直到找到服务器（s3）。因此，位于 s3 和 s4 之间的密钥需要重新分配到 s4。</p>
<p data-word-paragraph="56">Figure 14  图14</p>
<p data-word-paragraph="57">When a server (s1) is removed as shown in Figure 15, the affected range starts from s1 (removed node) and moves anticlockwise around the ring until a server is found (s0). Thus, keys located between s0 and s1 must be redistributed to s2.<br>
当服务器（s1）被移除时，如图 15 所示，受影响的范围从 s1（已移除的节点）开始，逆时针绕环移动，直到找到服务器（s0）。因此，位于 s0 和 s1 之间的键必须重新分配到 s2。</p>
<p data-word-paragraph="58">Figure 15  图15</p>
<p data-word-paragraph="59">Wrap up  总结</p>
<p data-word-paragraph="60">In this chapter, we had an in-depth discussion about consistent hashing, including why it is needed and how it works. The benefits of consistent hashing include:<br>
在本章中，我们深入讨论了一致性哈希，包括为什么需要它以及它是如何工作的。一致性哈希的好处包括：</p>
<p data-word-paragraph="61">Minimized keys are redistributed when servers are added or removed.<br>
在新增或移除服务器时，最小化的密钥会重新分配。</p>
<p data-word-paragraph="62">It is easy to scale horizontally because data are more evenly distributed.<br>
由于数据分布更均匀，横向扩展很容易。</p>
<p data-word-paragraph="63">Mitigate hotspot key problem. Excessive access to a specific shard could cause server overload. Imagine data for Katy Perry, Justin Bieber, and Lady Gaga all end up on the same shard. Consistent hashing helps to mitigate the problem by distributing the data more evenly.<br>
缓解热点密钥问题。对特定分片的过度访问可能导致服务器过载。想象一下，凯蒂·佩里、贾斯汀·比伯和 Lady Gaga 的数据都集中在同一个分片上。一致的哈希有助于通过更均匀地分配数据来缓解这一问题。</p>
<p data-word-paragraph="64">Consistent hashing is widely used in real-world systems, including some notable ones:<br>
一致哈希在现实系统中被广泛使用，包括一些著名系统：</p>
<p data-word-paragraph="65">Partitioning component of Amazon’s Dynamo database [3]<br>
亚马逊 Dynamo 数据库的分区组件 [3]</p>
<p data-word-paragraph="66">Data partitioning across the cluster in Apache Cassandra [4]<br>
Apache Cassandra [4] 中集群间的数据分区</p>
<p data-word-paragraph="67">Discord chat application [5]<br>
Discord 聊天应用 [5]</p>
<p data-word-paragraph="68">Akamai content delivery network [6]<br>
Akamai 内容分发网络 [6]</p>
<p data-word-paragraph="69">Maglev network load balancer [7]<br>
磁悬浮网络负载均衡器 [7]</p>
<p data-word-paragraph="70">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="71">Reference materials  参考材料</p>
<p data-word-paragraph="72">[1] Consistent hashing:  [1] 一致性哈希：<br>
https://en.wikipedia.org/wiki/Consistent_hashing</p>
<p data-word-paragraph="73">[2] Consistent Hashing:  [2] 一致性哈希：<br>
https://tom-e-white.com/2007/11/consistent-hashing.html</p>
<p data-word-paragraph="74">[3] Dynamo: Amazon’s Highly Available Key-value Store:<br>
[3] Dynamo：亚马逊高可用性键值存储：<br>
https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf</p>
<p data-word-paragraph="75">[4] Cassandra - A Decentralized Structured Storage System:<br>
[4] Cassandra - 去中心化结构化存储系统：<br>
http://www.cs.cornell.edu/Projects/ladis2009/papers/Lakshman-ladis2009.PDF</p>
<p data-word-paragraph="76">[5] How Discord Scaled Elixir to 5,000,000 Concurrent Users:<br>
[5] Discord 如何将 Elixir 扩展到 5,000,000 名同时用户：<br>
https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users</p>
<p data-word-paragraph="77">[6] CS168: The Modern Algorithmic Toolbox Lecture #1: Introduction and Consistent Hashing:<br>
[6] CS168：现代算法工具箱讲座 #1：导论与一致性哈希：<br>
http://theory.stanford.edu/~tim/s16/l/l1.pdf</p>
<p data-word-paragraph="78">[7] Maglev: A Fast and Reliable Software Network Load Balancer:<br>
[7] 磁悬浮：一款快速可靠的软件网络负载均衡器：<br>
https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/44824.pdf</p>
</div>

要实现横向扩展，关键是把请求和数据高效、均匀地分配到各台服务器上。**一致性哈希（consistent hashing）** 是一种常用的办法。我们先仔细看看它要解决什么问题。
{#purpose}

## 重新哈希的问题 {#rehashing}

假设你有 `N` 台缓存服务器，一种常见的负载均衡方法是按下面的公式选择服务器。

```text
serverIndex = hash(key) % N
```

其中，`N` 是服务器池里的服务器数量。

举个例子。假设有 4 台服务器和 8 个字符串键。[表 5-1](#tbl-5-1)列出了各个键的哈希值和对应的服务器索引。

**表 5-1.** 服务器池中有 4 台机器，哈希值除以 4 的余数就是服务器索引。

| 键 | 哈希值 | 哈希值 % 4 |
|:---|---:|---:|
| key0 | 18358617 | 1 |
| key1 | 26143584 | 0 |
| key2 | 18131146 | 2 |
| key3 | 35863496 | 0 |
| key4 | 34085809 | 1 |
| key5 | 27581703 | 3 |
| key6 | 38164978 | 2 |
| key7 | 22530351 | 3 |

用 `f` 表示哈希函数。想知道某个键存在哪台服务器上，就计算 `f(key) % 4`。例如，`hash(key0) % 4 = 1`，所以客户端要联系服务器 1 才能取到缓存数据。[图 5-1](#fig-5-1)展示了根据[表 5-1](#tbl-5-1)得到的键分布。

**图 5-1.** 索引 0 到 3 分别对应服务器 0 到 3，每台服务器分到两个键。

![索引 0 到 3 分别对应服务器 0 到 3，每台服务器分到两个键。](/design-notes/cases/ch5/fig-5-1.svg)

只要服务器池大小固定、数据分布均匀，这种方法就很管用。但一旦加入新服务器，或者移走现有的服务器，问题就来了。

假设服务器 1 下线，服务器池就只剩下 3 台机器。哈希函数没变，同一个键算出的哈希值也没变。但服务器数量少了 1，用它做除数，取余得到的服务器索引就可能改变。[表 5-2](#tbl-5-2)列出了对 3 取余的结果。
{#pool-change}

**表 5-2.** 服务器 1 下线后，对原来的哈希值重新取余，得到 3 台在用服务器的索引。

| 键 | 哈希值 | 哈希值 % 3 |
|:---|---:|---:|
| key0 | 18358617 | 0 |
| key1 | 26143584 | 0 |
| key2 | 18131146 | 1 |
| key3 | 35863496 | 2 |
| key4 | 34085809 | 1 |
| key5 | 27581703 | 0 |
| key6 | 38164978 | 1 |
| key7 | 22530351 | 0 |

[图 5-2](#fig-5-2)展示了根据[表 5-2](#tbl-5-2)得到的新分布。

**图 5-2.** 服务器 1 下线后，索引 0、1、2 分别指向服务器 0、2、3。红色标出了换了服务器的键。

![服务器 1 下线后，索引 0、1、2 分别指向服务器 0、2、3。红色标出了换了服务器的键。](/design-notes/cases/ch5/fig-5-2.svg)

从[图 5-2](#fig-5-2)可以看到，多数键都被重新分配了，受影响的范围远远超出原来存放在下线服务器 1 上的那些键。这意味着服务器 1 一下线，大量缓存客户端就会到错误的服务器上取数据，引发大规模的缓存未命中。要缓解这个问题，一致性哈希很有效。

> **译注**　表里的索引是当前服务器列表中的位置。以 `key4` 为例，两张表算出的索引都是 1，但这个位置原来是服务器 1，现在是服务器 2。反过来，`key2` 的索引从 2 变成 1，实际负责它的始终是服务器 2。

## 一致性哈希 {#consistent-hashing}

维基百科给出了这样的定义 [\[1\]](#ref-1)。

> 一致性哈希是一种特殊的哈希方法。使用这种方法时，调整哈希表大小，平均只需要重新映射 `k/n` 个键，其中 `k` 是键的数量，
` 是槽位数。作为对照，在大多数传统哈希表中，数组槽位数一变动，几乎所有键都要重新映射。

### 哈希空间与哈希环 {#hash-ring}

了解了定义，我们再来看它是怎样工作的。假设使用 SHA-1 作为哈希函数 `f`，把可能的输出依次记作 x₀、x₁、x₂、x₃、…、xₙ。SHA-1 的哈希空间从 0 到 2¹⁶⁰ − 1。也就是说，x₀ 对应 0，xₙ 对应 2¹⁶⁰ − 1，其他所有哈希值都在两者之间。[图 5-3](#fig-5-3)展示了这段哈希空间。

**图 5-3.** 从 x₀ 到 xₙ，哈希值按从小到大的顺序排列。

![从 x₀ 到 xₙ，哈希值按从小到大的顺序排列。](/design-notes/cases/ch5/fig-5-3.svg)

把两端首尾相接，就得到[图 5-4](#fig-5-4)所示的哈希环。

**图 5-4.** 哈希空间首尾相接。从最大值再往前走，就回到最小值。

![哈希空间首尾相接。从最大值再往前走，就回到最小值。](/design-notes/cases/ch5/fig-5-4.svg)

### 把服务器映射到环上 {#servers}

使用同一个哈希函数 `f`，根据服务器的 IP 地址或名称，把服务器映射到环上。[图 5-5](#fig-5-5)展示了 4 台服务器在哈希环上的位置。

**图 5-5.** 用服务器标识计算位置。图中的 s0 到 s3 分别代表服务器 0 到 3。

![用服务器标识计算位置。图中的 s0 到 s3 分别代表服务器 0 到 3。](/design-notes/cases/ch5/fig-5-5.svg)

### 把键映射到环上 {#keys}

值得注意的是，这里使用的哈希函数和[重新哈希的问题](#rehashing)一节中的函数不同，也没有按服务器数量取模这一步。[图 5-6](#fig-5-6)把 4 个缓存键 `key0`、`key1`、`key2` 和 `key3` 映射到了哈希环上。

**图 5-6.** 空心圆表示键，实心圆表示服务器。两者落在同一个哈希空间里。

![空心圆表示键，实心圆表示服务器。两者落在同一个哈希空间里。](/design-notes/cases/ch5/fig-5-6.svg)

### 查找服务器 {#lookup}

要确定一个键存在哪台服务器上，从这个键在环上的位置出发，沿**顺时针**方向走，直到遇到第一台服务器。[图 5-7](#fig-5-7)展示了查找过程。顺时针看过去，`key0` 存在服务器 0 上，`key1` 存在服务器 1 上，`key2` 存在服务器 2 上，`key3` 存在服务器 3 上。

**图 5-7.** 从每个键出发，沿箭头找到顺时针遇到的第一台服务器。

![从每个键出发，沿箭头找到顺时针遇到的第一台服务器。](/design-notes/cases/ch5/fig-5-7.svg)

### 增加一台服务器 {#add-server}

按刚才的查找规则，新增一台服务器只需要重新分配一部分键。

在[图 5-8](#fig-5-8)中，加入服务器 4 后，只有 `key0` 需要重新分配。`k1`、`k2` 和 `k3` 仍然留在原来的服务器上。仔细看一下，加入服务器 4 之前，`key0` 存放在服务器 0 上。现在从 `key0` 的位置沿顺时针走，首先遇到的是服务器 4，所以 `key0` 改由服务器 4 存储。按一致性哈希算法，其他键的归属都不变。

**图 5-8.** 新增 s4 后，k0 顺时针先遇到 s4。虚线表示原来通往 s0 的路径。

![新增 s4 后，k0 顺时针先遇到 s4。虚线表示原来通往 s0 的路径。](/design-notes/cases/ch5/fig-5-8.svg)

### 移除一台服务器 {#remove-server}

同样，使用一致性哈希时，移除一台服务器也只需要重新分配少量键。[图 5-9](#fig-5-9)中，移除服务器 1 后，只有 `key1` 必须重新映射到服务器 2，其余键都不受影响。

**图 5-9.** s1 下线后，k1 沿顺时针继续查找，遇到的第一台在用服务器是 s2。

![s1 下线后，k1 沿顺时针继续查找，遇到的第一台在用服务器是 s2。](/design-notes/cases/ch5/fig-5-9.svg)

## 基本方案的两个问题 {#problems}

一致性哈希算法由麻省理工学院（MIT）的卡格尔（Karger）等人提出 [\[1\]](#ref-1)。基本步骤如下。

1. 选用输出分布均匀的哈希函数，把服务器和键都映射到环上。
2. 要找出某个键归哪台服务器，就从键的位置顺时针走，找到环上的第一台服务器。

这种做法有两个问题。

**第一，服务器随时可能增减，很难让所有服务器的分区始终一样大。** 分区（partition）就是环上两台相邻服务器之间的那段哈希空间。一台服务器分到的区间可能很小，也可能相当大。在[图 5-10](#fig-5-10)中，移除 `s1` 后，`s2` 的分区（双向箭头所标的范围）就变成了 `s0` 或 `s3` 分区的两倍大。

**图 5-10.** s1 原先负责的区间并入 s2。现在 s2 管半圈，s0 和 s3 各管四分之一圈。

![s1 原先负责的区间并入 s2。现在 s2 管半圈，s0 和 s3 各管四分之一圈。](/design-notes/cases/ch5/fig-5-10.svg)

**第二，键在环上的分布可能不均匀。** 例如，如果服务器落在[图 5-11](#fig-5-11)所示的位置，大多数键就会存在服务器 2 上，而服务器 1 和服务器 3 上一条数据也没有。

**图 5-11.** 圆环上共有 5 个键，其中 4 个由 s2 负责，s1 和 s3 没有分到键。

![圆环上共有 5 个键，其中 4 个由 s2 负责，s1 和 s3 没有分到键。](/design-notes/cases/ch5/fig-5-11.svg)

为了解决这两个问题，可以引入一种叫作**虚拟节点（virtual nodes）** 的技术，原文也称其为副本（replicas）。

## 虚拟节点 {#virtual-nodes}

虚拟节点指向一个真实节点，每台服务器在环上由多个虚拟节点代表。[图 5-12](#fig-5-12)中的服务器 0 和服务器 1 各有 3 个虚拟节点。这里随手选了 3 这个数，现实系统中虚拟节点的数量要多得多。

现在，服务器 0 在环上有了 `s0_0`、`s0_1` 和 `s0_2` 三个位置，取代了原来单独的 `s0`。同理，`s1_0`、`s1_1` 和 `s1_2` 代表服务器 1。有了虚拟节点，每台服务器就能负责多个分区。标着 `s0` 的弧段由服务器 0 管理，标着 `s1` 的弧段由服务器 1 管理。

**图 5-12.** 两台物理服务器各占据三个位置，每台服务器负责分散在环上的多段区间。

![两台物理服务器各占据三个位置，每台服务器负责分散在环上的多段区间。](/design-notes/cases/ch5/fig-5-12.svg)

要查找一个键存在哪台服务器上，从键的位置出发，沿顺时针找到遇到的第一个虚拟节点。以[图 5-13](#fig-5-13)为例，从 `k0` 顺时针出发，先遇到 `s1_1`。它指向服务器 1，因此 `k0` 存在服务器 1 上。

**图 5-13.** 从 k0 先查到虚拟节点 s1\_1，再由它找到实际存储数据的服务器 1。

![从 k0 先查到虚拟节点 s1\_1，再由它找到实际存储数据的服务器 1。](/design-notes/cases/ch5/fig-5-13.svg)

随着虚拟节点增多，键的分布趋于均衡。这是因为虚拟节点越多，标准差通常越小，数据分配也就越均衡。标准差衡量的是数据的离散程度。
{#balance}

一项公开实验 [\[2\]](#ref-2) 表明，设置 100 到 200 个虚拟节点时，标准差大约为均值的 5% 到 10%。其中，100 个虚拟节点时约为 10%，200 个时约为 5%。继续增加虚拟节点，标准差还会下降。不过，存储虚拟节点的信息也需要更多空间。两者之间有取舍，可以根据系统需求来调整虚拟节点的数量。

## 找出受影响的键 {#affected-keys}

增加或移除服务器时，有一部分数据要重新分配。怎样确定哪些键落在需要重新分配的范围内？

### 新增服务器时 {#affected-add}

如[图 5-14](#fig-5-14)所示，服务器 4 加入了哈希环。从新节点 `s4` 出发，沿**逆时针**方向走，直到找到一台服务器，也就是 `s3`。因此，位于 `s3` 和 `s4` 之间的键要重新分配给 `s4`。

**图 5-14.** 从新增的 s4 逆时针找到 s3。高亮弧段里的键原归 s0，现在交给 s4。

![从新增的 s4 逆时针找到 s3。高亮弧段里的键原归 s0，现在交给 s4。](/design-notes/cases/ch5/fig-5-14.svg)

### 移除服务器时 {#affected-remove}

在[图 5-15](#fig-5-15)中，服务器 `s1` 被移除了。从 `s1` 原来的位置逆时针走，直到遇到一台服务器，也就是 `s0`。因此，位于 `s0` 和 `s1` 之间的键必须重新分配给 `s2`。

**图 5-15.** 从 s1 原来的位置逆时针找到 s0，确定受影响的区间。顺时针方向的 s2 接管这段区间。

![从 s1 原来的位置逆时针找到 s0，确定受影响的区间。顺时针方向的 s2 接管这段区间。](/design-notes/cases/ch5/fig-5-15.svg)

## 总结 {#wrap-up}

本章深入讨论了一致性哈希，解释了为什么需要它，以及它怎样工作。它有以下好处。

- 服务器增加或移除时，尽量减少需要重新分配的键。
- 数据分布更加均匀，系统更容易横向扩展。
- 缓解热点键问题。对某个分片的访问过于集中，可能使服务器过载。想象一下，如果凯蒂·佩里（Katy Perry）、贾斯汀·比伯（Justin Bieber）和 Lady Gaga 的数据都落在同一个分片上，会发生什么？一致性哈希通过让数据分布得更均匀，帮助缓解这个问题。

> **译注**　这个例子中有多个热门用户，各自对应不同的键。把它们分散开能减轻单个分片的压力。若所有请求都访问同一个键，按本章的查找规则，它们仍会找到同一台服务器。

一致性哈希在实际系统中应用广泛。几个知名的例子包括以下系统。

- 亚马逊 Dynamo 数据库的分区组件 [\[3\]](#ref-3)
- Apache Cassandra 集群中的数据分区 [\[4\]](#ref-4)
- 聊天应用 Discord [\[5\]](#ref-5)
- Akamai 内容分发网络 [\[6\]](#ref-6)
- Maglev 网络负载均衡器 [\[7\]](#ref-7)

恭喜你读到这里！给自己一点掌声吧，干得好！

## 参考资料 {#references}

**[1]** [Consistent hashing](https://en.wikipedia.org/wiki/Consistent_hashing)
{#ref-1 .case-source}

**[2]** [Consistent Hashing](https://tom-e-white.com/2007/11/consistent-hashing.html)
{#ref-2 .case-source}

**[3]** [Dynamo: Amazon’s Highly Available Key-value Store](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
{#ref-3 .case-source}

**[4]** [Cassandra - A Decentralized Structured Storage System](http://www.cs.cornell.edu/Projects/ladis2009/papers/Lakshman-ladis2009.PDF)
{#ref-4 .case-source}

**[5]** [How Discord Scaled Elixir to 5,000,000 Concurrent Users](https://discord.com/blog/how-discord-scaled-elixir-to-5-000-000-concurrent-users)
{#ref-5 .case-source}

**[6]** [CS168: The Modern Algorithmic Toolbox Lecture #1: Introduction and Consistent Hashing](http://theory.stanford.edu/~tim/s16/l/l1.pdf)
{#ref-6 .case-source}

**[7]** [Maglev: A Fast and Reliable Software Network Load Balancer](https://static.googleusercontent.com/media/research.google.com/en/pubs/archive/44824.pdf)
{#ref-7 .case-source}

## 一、术语、人物与事件 {#review}

共 53 组词条。按主题展开查阅，标有【补充】的内容解释原文没有展开的基础概念。

<details class="recall">
  <summary>从键到服务器 · 16 组</summary>
  <div><ul>
<li><strong>横向扩展</strong> （Horizontal scaling） 增加服务器，让更多机器一起存放数据、处理请求。</li>
<li><strong>负载均衡</strong>　把工作量分配给多台服务器，尽量避免少数服务器忙不过来。</li>
<li><strong>缓存服务器</strong>　保存可供后续请求快速取用的数据的机器。</li>
<li><strong>缓存客户端</strong>　根据键找出应访问的缓存服务器，再向它读取数据的程序。</li>
<li><strong>服务器池</strong>　一组当前可用的服务器。公式中的 <code>N</code> 表示这组服务器的数量。</li>
<li><strong>键</strong> （Key） 识别一份数据所用的标识，例如 <code>key0</code>。这里讨论的是缓存中的键。</li>
<li><strong>字符串键</strong>　用一串字符表示的键，文中的 8 个键都属于这一类。</li>
<li><strong>哈希函数</strong> （Hash function） 给定一个键，按固定规则计算出一个数。相同输入在同一函数下得到相同结果。</li>
<li><strong>哈希值</strong> （Hash） 哈希函数输出的数值。例子中 <code>key0</code> 对应 18358617。</li>
<li><strong>取模</strong> （Modulo） 这里指求非负整数相除后的余数。<code>17 % 4</code> 等于 1。</li>
<li><strong>服务器索引</strong> （Server index） 服务器在当前列表中的位置，从 0 开始编号。列表变动后，同一位置可以换成另一台机器。</li>
<li><strong>物理服务器编号</strong>　标识某一台实际机器的编号。服务器 2 即使移到列表的第 1 号位置，仍然是服务器 2。</li>
<li><strong>映射</strong> （Mapping） 建立对应关系，例如从一个键确定负责它的服务器。</li>
<li><strong>重新哈希</strong> （Rehashing） 本章指服务器数量变化后，需要重新确定许多键的归属。原始哈希值可能并没有变。</li>
<li><strong>缓存未命中</strong> （Cache miss） 到目标缓存服务器上查找，却没有找到要的数据。</li>
<li><strong>缓存未命中风暴</strong>　大量请求在短时间内集中读不到缓存。原文例子里的原因是许多键换了目标服务器。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>哈希空间、环和查找方向 · 16 组</summary>
  <div><ul>
<li><strong>一致性哈希</strong>　通过稳定的环上位置确定归属，增减节点时只改变部分键到服务器的映射。</li>
<li><strong>哈希表</strong> （Hash table） 【补充】使用键的哈希结果来定位存储位置的数据结构。</li>
<li><strong>槽位</strong> （Slot） 哈希表中可用于定位数据的位置。定义里的
` 指槽位数量。</li>
<li><strong><code>k/n</code></strong>　原文描述的平均重映射键数。<code>k</code> 是键总数，
` 是槽位数。</li>
<li><strong>SHA-1</strong>　本章用来演示地址空间的哈希函数，输出长度为 160 位。</li>
<li><strong>哈希空间</strong> （Hash space） 函数所有可能输出组成的范围。本例从 0 到 2¹⁶⁰ − 1。</li>
<li><strong>哈希环</strong> （Hash ring） 把按顺序排列的哈希空间首尾相接，走过最大值后又回到最小值。</li>
<li><strong>x₀ 与 xₙ</strong>　分别表示示意图中的最小和最大哈希值。</li>
<li><strong>服务器标识</strong>　可用来代表一台服务器的名称或 IP 地址。把标识交给哈希函数就能得到环上的位置。</li>
<li><strong>节点</strong> （Node） 在本章基本方案中，环上代表一台服务器的位置。</li>
<li><strong><code>s0</code> 与 <code>k0</code></strong>　<code>s0</code> 表示服务器 0，<code>k0</code> 表示键 <code>key0</code>。下标相同不代表两者一定对应。</li>
<li><strong>顺时针查找</strong>　沿钟表指针转动的方向，从键出发找到第一个有效节点。</li>
<li><strong>前驱与后继</strong>　【补充】按本章方向，从一个节点逆时针遇到的相邻节点是前驱，顺时针遇到的是后继。</li>
<li><strong>分区</strong> （Partition） 两个相邻服务器节点之间的一段哈希空间。按本章规则由顺时针方向的下一台服务器管理。</li>
<li><strong>重映射</strong> （Remapping） 重新决定某个键应由哪台服务器负责。</li>
<li><strong>受影响范围</strong>　增减服务器时归属会发生改变的那一段哈希空间。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>虚拟节点与均衡程度 · 12 组</summary>
  <div><ul>
<li><strong>均匀分布</strong>　哈希结果大体散布在整个空间里。少量具体节点仍可能彼此靠得很近。</li>
<li><strong>数据倾斜</strong>　不同机器分到的数据量差异很大。例如一台存了 4 个键，另两台一个也没有。</li>
<li><strong>真实节点</strong>　实际保存和处理数据的物理服务器。</li>
<li><strong>虚拟节点</strong> （Virtual node） 真实服务器在环上的一个代表。一个真实节点可以有多个这样的代表。</li>
<li><strong>副本</strong> （Replica） 本章用这个词指环上的虚拟节点。在这个语境中，它描述一个额外的位置。</li>
<li><strong><code>s1_1</code></strong>　服务器 1 的一个虚拟节点。定位到它后，仍由服务器 1 处理请求。</li>
<li><strong>均值</strong> （Mean） 【补充】把总量除以份数得到的平均水平，例如所有服务器平均负责多少个键。</li>
<li><strong>标准差</strong> （Standard deviation） 衡量数据偏离平均水平的程度。标准差越小，说明各项数值彼此越接近。</li>
<li><strong>相对标准差</strong>　【补充】标准差除以均值所得的比例。文中的 5% 和 10% 都是相对于均值说的。</li>
<li><strong>虚拟节点信息</strong>　记录各虚拟节点的位置及其对应真实服务器的数据，节点增多会占用更多空间。</li>
<li><strong>分片</strong> （Shard） 拆分后由部分服务器负责的一份数据。本章用它解释访问集中问题。</li>
<li><strong>热点键与热点分片</strong>　前者指一个键被频繁访问，后者指某个分片承担了过多请求。多个热门键落在一起也可能形成热点分片。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>人物、实验与应用 · 9 组</summary>
  <div><ul>
<li><strong>卡格尔与麻省理工学院</strong>　本章把一致性哈希算法的提出归于 MIT 的卡格尔（Karger）等研究者。</li>
<li><strong>虚拟节点实验</strong>　文献 2 比较了不同虚拟节点数量下分布的波动。原文摘录了 100 个和 200 个节点的结果。</li>
<li><strong>凯蒂·佩里、贾斯汀·比伯和 Lady Gaga</strong>　原书假设这三位名人的数据都落在同一分片上，用来说明多份热门数据集中的风险。</li>
<li><strong>Dynamo</strong>　亚马逊的键值数据库。原书以它的分区组件为例。</li>
<li><strong>Apache Cassandra</strong>　文中采用一致性哈希在集群内划分数据的系统。</li>
<li><strong>集群</strong> （Cluster） 【补充】共同承担一项服务的多台机器。</li>
<li><strong>Discord</strong>　本章列出的聊天应用案例，文献 5 讨论其如何支持大量并发用户。</li>
<li><strong>Akamai 与 CDN</strong>　Akamai 是原书列出的内容分发网络案例。CDN 把内容分布到不同地点，方便用户就近获取。</li>
<li><strong>Maglev</strong>　原书列举的网络负载均衡器，用于把网络流量分配给后端机器。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

按服务器数量取余时，移除一台机器就可能改变大量键的归属，引发集中的缓存未命中。一致性哈希把服务器和键放在同一个环上，从键出发顺时针查找第一台服务器。这样，增减节点时只有局部区间内的键需要重新分配。让每台真实服务器在环上占多个位置，可以改善分布，但也要为这些虚拟节点保留更多信息。

## 三、按原文顺序梳理的 94 个知识点 {#study-points}

「核心」标出关键判断，「支撑」解释推导和步骤，「背景」保留原文的例子与出处。每组都可以跳回对应的译文或配图。

### 四台服务器时怎样找数据 {#study-rehashing}

[回看译文 · 对服务器数取余](#rehashing)　·　[图 5-1](#fig-5-1)
{.study-source}

1. *核心* **扩展目标**　横向扩展要求把请求和数据高效、均匀地分配到服务器上。
2. *支撑* **初始条件**　缓存服务器池中共有 `N` 台机器。
3. *核心* **传统映射**　先算键的哈希值，再对 `N` 取余，得到服务器索引。
4. *支撑* **索引范围**　对 4 取余时只有 0、1、2、3 四种结果。
5. *背景* **数据集**　例子采用 4 台服务器和 8 个字符串键。
6. *支撑* **一次定位**　`18358617 % 4 = 1`，客户端去服务器 1 读取 `key0`。
7. *支撑* **初始分布**　服务器 0 管 `key1` 和 `key3`，服务器 1 管 `key0` 和 `key4`。
8. *支撑* **其余分布**　服务器 2 管 `key2` 和 `key6`，服务器 3 管 `key5` 和 `key7`。
9. *核心* **适用条件**　池大小固定且数据均匀时，简单取模能很好地分摊负载。

### 一台下线为什么影响多台 {#study-pool-change}

[回看译文 · 缩容后的键分布](#pool-change)　·　[图 5-2](#fig-5-2)
{.study-source}

10. *核心* **变化来源**　新增和移除服务器都会改变取模使用的除数。
11. *支撑* **缩容条件**　移除服务器 1 后，可用机器从 4 台减到 3 台。
12. *核心* **不变的量**　同一个键使用同一个哈希函数，原始哈希值保持不变。
13. *核心* **变化的量**　除数从 4 变成 3，同一个哈希值可能算出不同的余数。
14. *核心* **索引重排**　新列表的 0、1、2 号位置指向服务器 0、2、3。
15. *支撑* **服务器 0**　新分布中，`key0`、`key1`、`key5` 和 `key7` 都指向服务器 0。
16. *支撑* **服务器 2**　索引为 1 的 `key2`、`key4` 和 `key6` 现在都指向服务器 2。
17. *支撑* **服务器 3**　只有 `key3` 的新余数是 2，它由服务器 3 负责。
18. *核心* **同一索引换机器**　`key4` 两次余数都是 1，实际机器却从服务器 1 变成了服务器 2。
19. *核心* **不同索引同一机器**　`key2` 和 `key6` 的余数从 2 变成 1，但仍在服务器 2 上。
20. *支撑* **实际变化集合**　比较两幅图，换机器的是 `key0`、`key3`、`key4`、`key5`、`key7`。
21. *核心* **连带影响**　下线服务器只负责两个键，却有五个键改变了物理归属。
22. *核心* **缓存未命中风暴**　大量客户端按新规则寻址时，新的目标机器上可能没有原先缓存的数据。
23. *核心* **改进目标**　一致性哈希通过缩小重映射范围，缓解集中的缓存未命中。

### 平均会有多少键改变归属 {#study-consistent-hashing}

[回看译文 · 一致性哈希的定义](#consistent-hashing)
{.study-source}

24. *支撑* **定义中的键数**　`k` 表示需要分配的键总数。
25. *支撑* **定义中的槽位**　
` 表示可选槽位的数量。
26. *核心* **平均迁移量**　原文用 `k/n` 描述调整时平均需要重新映射的键数。
27. *核心* **传统哈希表对照**　大多数传统哈希表改变槽位数后，几乎所有键都可能要重新定位。

### 怎样把一条数轴变成环 {#study-hash-ring}

[回看译文 · 哈希空间](#hash-ring)　·　[图 5-3](#fig-5-3)　·　[图 5-4](#fig-5-4)
{.study-source}

28. *背景* **函数选择**　原文用 SHA-1 作为哈希函数 `f` 说明映射空间。
29. *支撑* **下界**　最小的输出值 x₀ 是 0。
30. *支撑* **上界**　最大的输出值 xₙ 是 2¹⁶⁰ − 1。
31. *支撑* **中间位置**　其余输出都落在上下界之间，按大小依次排列。
32. *核心* **首尾相接**　把线性哈希空间的两端接起来就得到了环。
33. *核心* **跨过端点**　从最大值再沿原方向前进，就回到最小值。

### 谁先放上环，谁再上环 {#study-servers}

[回看译文 · 服务器位置](#servers)　·　[图 5-5](#fig-5-5)　·　[把键映射到环上](#keys)　·　[图 5-6](#fig-5-6)
{.study-source}

34. *核心* **机器标识**　服务器可以用 IP 地址或名称来标识。
35. *核心* **服务器映射**　给服务器标识应用函数 `f`，得到它在环上的位置。
36. *支撑* **节点数量**　图 5-5 中 4 台服务器各对应 1 个位置。
37. *核心* **键的映射**　把缓存键放在与服务器相同的哈希空间中。
38. *支撑* **示例键**　图 5-6 把 `key0` 到 `key3` 简写为 `k0` 到 `k3`。
39. *核心* **区别于取余**　本章的环上定位不再对当前服务器数量做取模运算。

### 从一个键出发怎么选机器 {#study-lookup}

[回看译文 · 顺时针查找](#lookup)　·　[图 5-7](#fig-5-7)
{.study-source}

40. *核心* **起点**　先计算键的位置，从这个位置开始查找。
41. *核心* **方向**　沿顺时针前进，遵循所有键都使用的同一规则。
42. *核心* **终点**　遇到第一台可用服务器就停止，忽略途中其他键的位置。
43. *支撑* **前两个键**　在图 5-7 的布局中，`k0` 先遇到 `s0`，`k1` 先遇到 `s1`。
44. *支撑* **后两个键**　沿同样的方向，`k2` 归 `s2`，`k3` 归 `s3`。

### 新增一台和移除一台各会影响谁 {#study-add-server}

[回看译文 · 新增节点](#add-server)　·　[图 5-8](#fig-5-8)　·　[移除一台服务器](#remove-server)　·　[图 5-9](#fig-5-9)
{.study-source}

45. *核心* **新增的影响**　只有顺时针查找时会先遇到新节点的键需要重新分配。
46. *支撑* **加入前**　`k0` 沿顺时针遇到的第一台服务器是 `s0`。
47. *支撑* **加入后**　`s4` 落在 `k0` 与 `s0` 之间，先于 `s0` 被找到。
48. *核心* **不受影响的键**　`k1`、`k2`、`k3` 的第一个可用节点都没有改变。
49. *核心* **移除的影响**　删除服务器只要求原来由它负责的键重新定位。
50. *支撑* **接管过程**　`s1` 下线后，`k1` 沿顺时针找到下一个可用节点 `s2`。
51. *支撑* **保留原归属**　图 5-9 中 `k0`、`k2` 和 `k3` 都还在各自原来的服务器上。

### 少搬数据为什么仍会分布不均 {#study-problems}

[回看译文 · 两个基本问题](#problems)　·　[图 5-10](#fig-5-10)　·　[图 5-11](#fig-5-11)
{.study-source}

52. *背景* **提出者**　原书将这套算法归于 MIT 的卡格尔等人。
53. *核心* **基本过程**　用均匀分布的哈希函数映射服务器和键，再按顺时针确定归属。
54. *核心* **分区含义**　环上相邻两台服务器之间的哈希空间组成一个分区。
55. *核心* **第一类问题**　服务器随时增减，难以让所有分区的大小始终相同。
56. *支撑* **原始格局**　图 5-10 的四个原始服务器位置平均分布，各对应四分之一圈。
57. *支撑* **下线后的格局**　`s1` 下线，`s2` 负责的区间扩大到半圈。
58. *支撑* **分区比较**　`s2` 的分区是 `s0` 或 `s3` 的两倍大。
59. *核心* **第二类问题**　环上的实际键可能分布不均，不同服务器拿到的键数相差很大。
60. *支撑* **极端例子**　图 5-11 中 5 个键有 4 个归 `s2`，`s1` 和 `s3` 都没有键。
61. *核心* **改善办法**　用多个虚拟节点代表一台机器，让一台机器分管多段哈希空间。

### 虚拟节点怎样对应真实机器 {#study-virtual-nodes}

[回看译文 · 虚拟节点和查找](#virtual-nodes)　·　[图 5-12](#fig-5-12)　·　[图 5-13](#fig-5-13)
{.study-source}

62. *核心* **映射方向**　一个虚拟节点指向一台真实服务器，一台服务器可以有多个虚拟节点。
63. *背景* **演示规模**　图中为两台物理服务器各取 3 个虚拟节点，实际系统通常更多。
64. *支撑* **服务器 0**　`s0_0`、`s0_1`、`s0_2` 分别代表它在环上的三个位置。
65. *支撑* **服务器 1**　`s1_0`、`s1_1`、`s1_2` 都指向同一台服务器 1。
66. *核心* **管理单元**　一台真实服务器管理多个分区，负责的弧段可以彼此分离。
67. *支撑* **读图方法**　图 5-12 中，弧段的标签表示该段归哪台真实服务器管理。
68. *核心* **第一步定位**　从键出发顺时针查找，遇到的第一个虚拟节点决定归属。
69. *核心* **第二步定位**　通过虚拟节点与真实节点的对应关系找到目标服务器。
70. *支撑* **查找示例**　图 5-13 中从 `k0` 先找到 `s1_1`，再定位到服务器 1。

### 怎样衡量分配是否均衡 {#study-balance}

[回看译文 · 标准差与存储开销](#balance)
{.study-source}

71. *核心* **虚拟节点数量**　每台机器在环上的代表增多，键分配通常更均衡。
72. *支撑* **标准差含义**　标准差衡量数据的离散程度，越小说明分配结果越接近均值。
73. *背景* **实验之一**　文献 2 的实验中，100 个虚拟节点时标准差约为均值的 10%。
74. *背景* **实验之二**　200 个虚拟节点时，标准差约为均值的 5%。
75. *核心* **空间代价**　虚拟节点越多，需要保存的位置和映射信息就越多。
76. *核心* **参数取舍**　根据系统对均衡程度和存储开销的要求选取数量。

### 先确定范围，再确定接收方 {#study-affected-keys}

[回看译文 · 受影响的键](#affected-keys)　·　[图 5-14](#fig-5-14)　·　[图 5-15](#fig-5-15)
{.study-source}

77. *核心* **定位目的**　增减节点后，先找出哪些键的归属可能改变。
78. *核心* **增加时的起点**　从新增服务器 `s4` 在环上的位置出发。
79. *支撑* **逆向找边界**　从 `s4` 逆时针遇到的第一台服务器是 `s3`。
80. *核心* **新增后的归属**　`s3` 与 `s4` 之间的键从原来的 `s0` 转交给 `s4`。
81. *核心* **移除时的起点**　从被移除服务器 `s1` 原来的位置出发。
82. *支撑* **确定原分区**　从原位置逆时针遇到 `s0`，由此圈定原来归 `s1` 的区间。
83. *核心* **移除后的归属**　`s0` 与 `s1` 之间的键沿顺时针方向交给 `s2`。
84. *核心* **区分两个方向**　逆时针寻找受影响区间的另一端，顺时针确定负责数据的服务器。

### 收益与真实系统中的用法 {#study-wrap-up}

[回看译文 · 总结与应用](#wrap-up)
{.study-source}

85. *核心* **减少重新分配**　增减服务器时只需调整部分键的位置。
86. *核心* **横向扩展**　更均匀的数据分布让系统更容易增加服务器。
87. *支撑* **访问压力**　过多请求落在同一分片上会使负责它的服务器过载。
88. *背景* **热点案例**　三个热门用户的数据集中在一处分片，会让这个分片承担大量访问。
89. *核心* **热点缓解**　将多个热门键分散到不同机器上，可以减轻集中访问带来的压力。
90. *背景* **Dynamo**　亚马逊在数据库的分区组件中使用了一致性哈希。
91. *背景* **Cassandra**　Apache Cassandra 在集群内划分数据时使用了这项技术。
92. *背景* **Discord**　聊天应用是原书列出的另一类实例。
93. *背景* **Akamai**　内容分发网络也可以用到一致性哈希。
94. *背景* **Maglev**　原书最后列出的是网络负载均衡器。

## 四、逻辑关系 {#relations}

### 从取模到哈希环

- 服务器 1 下线 `--因果-->` 除数从 4 变为 3 `--递进-->` 重新计算服务器索引
- 哈希值不变 `--对比-->` 余数和索引对应的机器都可能改变
- 目标机器改变 `--因果-->` 客户端在新位置找不到原有缓存 `--递进-->` 大量缓存未命中
- 对服务器数量取余 `--对比-->` 在固定哈希空间中顺时针查找
- 服务器标识映射到环上 `--并列-->` 缓存键映射到同一个环上

### 如何确定键的去向

- 从键出发 `--递进-->` 顺时针遇到第一个有效节点 `--递进-->` 得到负责的服务器
- s4 加入 k0 与 s0 之间 `--因果-->` k0 改由 s4 负责
- s1 下线 `--因果-->` k1 顺时针继续找到 s2
- 查找数据归属时顺时针走 `--对比-->` 从变动位置找原分区边界时逆时针走

### 为什么引入虚拟节点

- 分区大小不相等 `--并列-->` 各分区内的键数不相等
- 一台真实机器对应多个虚拟节点 `--因果-->` 一台机器可以管理多段分散的区间
- k0 遇到 s1_1 `--递进-->` 查到它代表的服务器 1
- 增加虚拟节点通常能降低分布的标准差 `--对比-->` 维护更多位置会占用额外空间

## 五、易混淆点 {#mixups}

### 用两张表检查取模

1. **服务器减少后，是哈希函数变了吗？** 表 5-1 和表 5-2 每一行的哈希值都相同。发生变化的是取余时的除数，以及服务器列表。
2. **怎么知道一个键有没有换机器？** 先用余数找到列表位置，再比较新旧两个位置上的物理服务器编号。只比较余数会得出错误结论。
3. **为什么 `key4` 两次余数都是 1，却换了机器？** 原来的列表为 `[0, 1, 2, 3]`，新列表为 `[0, 2, 3]`。索引 1 由服务器 1 换成了服务器 2。
4. **为什么 `key2` 的余数变了，却还在原机器上？** 原列表下标 2 和新列表下标 1 恰好都指向服务器 2。
5. **服务器 1 原来只存两个键，怎么有五个键换了机器？** 除了 `key0`、`key4`，原来在服务器 0 上的 `key3` 以及服务器 3 上的 `key5`、`key7` 也更换了目标。
6. **缓存未命中说明数据已经丢失了吗？** 这个例子只说明客户端去新机器上没有查到缓存。仅凭一次未命中，不能断定旧机器上的数据已被删除。

### 用哈希环检查查找方向

7. **`k0` 一定属于 `s0` 吗？** 看顺时针遇到谁。图 5-8 中新加入的 `s4` 就先于 `s0` 被找到。
8. **离键最近的服务器就负责这个键吗？** 查找方向固定为顺时针。即使逆时针方向的服务器更近，也不参与本次选择。
9. **找键和找迁移范围为什么方向相反？** 找归属要顺时针找接收节点。找受影响区间时已经知道变动位置，要从那里逆时针找区间的另一端。
10. **移除 `s1` 后，明明找到了 `s0`，为什么由 `s2` 接收？** `s0` 标明原区间的起点。区间里的键按顺时针规则找到的下一个有效节点是 `s2`。
11. **图 5-8 和图 5-9 要连续看吗？** 两图分别以原来的四台服务器为起点，一张演示增加，一张演示移除。图 5-9 没有保留图 5-8 新增的 `s4`。
12. **平均 `k/n` 是每次都要移动的固定数量吗？** 平均值只描述整体规律。某次实际要移动多少键，取决于受影响的弧段中落了多少键。

### 均衡的含义

13. **分区大一倍，键数就一定多一倍吗？** 弧长描述的是哈希空间，键数要看具体落点。图 5-10 展示弧长差异，图 5-11 展示键数差异。
14. **三个虚拟节点代表三份数据吗？** 这里表示同一台真实服务器在环上有三个位置。原文没有据此为每个键保存三份数据。
15. **`s1_1` 是另一台服务器吗？** 它和 `s1_0`、`s1_2` 都指向真实服务器 1。
16. **实验里的 5% 是要迁移的键占 5% 吗？** 5% 表示标准差约为均值的 5%，描述分布的离散程度。
17. **虚拟节点越多越好吗？** 增加虚拟节点通常让分布更均衡，也要占用更多空间来保存映射信息。
18. **同一个热门键能靠增加虚拟节点自动分散吗？** 一个键沿顺时针仍找到同一个归属节点。名人案例展示的是把多个不同的热门键分散到不同分片。

## 六、一句话总结 {#takeaway}

沿环顺时针找归属，增减节点只迁移局部的键，用虚拟节点改善均衡。

[返回译文开头](#purpose)　·　[回到术语速查](#review)
