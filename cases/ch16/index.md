# 第 16 章 · 设计附近地点搜索服务
[ByteByteGo · Proximity Service](https://bytebytego.com/courses/system-design-interview/proximity-service)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}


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
