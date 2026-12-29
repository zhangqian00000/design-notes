# 第 3 章 · 数据模型与查询语言

> 一份简历很好读，为什么改个学校名称却要更新几万份简历？
---

[中文原文](https://ddia.vonng.com/ch3/) [章节主旨](#main-idea) [易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 27 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch3/#sec_datamodels_history">关系模型与文档模型</a></strong></p>
<p><a href="https://ddia.vonng.com/ch3/#sec_datamodels_document">对象关系不匹配</a>　·　<a href="https://ddia.vonng.com/ch3/#object-relational-mapping-orm">对象关系映射（ORM）</a>　·　<a href="https://ddia.vonng.com/ch3/#the-document-data-model-for-one-to-many-relationships">用于一对多关系的文档数据模型</a>　·　<a href="https://ddia.vonng.com/ch3/#sec_datamodels_normalization">规范化、反规范化与连接</a>　·　<a href="https://ddia.vonng.com/ch3/#trade-offs-of-normalization">规范化的权衡</a>　·　<a href="https://ddia.vonng.com/ch3/#denormalization-in-the-social-networking-case-study">社交网络案例研究中的反规范化</a>　·　<a href="https://ddia.vonng.com/ch3/#sec_datamodels_many_to_many">多对一与多对多关系</a>　·　<a href="https://ddia.vonng.com/ch3/#sec_datamodels_analytics">星型与雪花型：分析模式</a>　·　<a href="https://ddia.vonng.com/ch3/#sec_datamodels_document_summary">何时使用哪种模型</a>　·　<a href="https://ddia.vonng.com/ch3/#sec_datamodels_schema_flexibility">文档模型中的模式灵活性</a>　·　<a href="https://ddia.vonng.com/ch3/#sec_datamodels_document_locality">读写的数据局部性</a>　·　<a href="https://ddia.vonng.com/ch3/#query-languages-for-documents">文档的查询语言</a>　·　<a href="https://ddia.vonng.com/ch3/#convergence-of-document-and-relational-databases">文档和关系数据库的融合</a></p>
<p><strong><a href="https://ddia.vonng.com/ch3/#sec_datamodels_graph">图数据模型</a></strong></p>
<p><a href="https://ddia.vonng.com/ch3/#id56">属性图</a>　·　<a href="https://ddia.vonng.com/ch3/#id57">Cypher 查询语言</a>　·　<a href="https://ddia.vonng.com/ch3/#id58">SQL 中的图查询</a>　·　<a href="https://ddia.vonng.com/ch3/#id59">三元组存储与 SPARQL</a>　·　<a href="https://ddia.vonng.com/ch3/#the-rdf-data-model">RDF 数据模型</a>　·　<a href="https://ddia.vonng.com/ch3/#the-sparql-query-language">SPARQL 查询语言</a>　·　<a href="https://ddia.vonng.com/ch3/#id62">Datalog：递归关系查询</a>　·　<a href="https://ddia.vonng.com/ch3/#id63">GraphQL</a></p>
<p><strong><a href="https://ddia.vonng.com/ch3/#sec_datamodels_events">事件溯源与 CQRS</a></strong></p>
<p><strong><a href="https://ddia.vonng.com/ch3/#sec_datamodels_dataframes">数据框、矩阵与数组</a></strong></p>
<p><strong><a href="https://ddia.vonng.com/ch3/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch3/#%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 23 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch3/#fig_obama_relational">图 3-1</a>　<a href="https://ddia.vonng.com/ch3/#fig_json_tree">图 3-2</a>　<a href="https://ddia.vonng.com/ch3/#fig_datamodels_m2m_rel">图 3-3</a>　<a href="https://ddia.vonng.com/ch3/#fig_datamodels_many_to_many">图 3-4</a>　<a href="https://ddia.vonng.com/ch3/#fig_dwh_schema">图 3-5</a>　<a href="https://ddia.vonng.com/ch3/#fig_datamodels_graph">图 3-6</a>　<a href="https://ddia.vonng.com/ch3/#fig_datalog_naive">图 3-7</a>　<a href="https://ddia.vonng.com/ch3/#fig_event_sourcing">图 3-8</a>　<a href="https://ddia.vonng.com/ch3/#fig_dataframe_to_matrix">图 3-9</a></p>
<p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch3/#fig_obama_json">示例 3-1</a>　<a href="https://ddia.vonng.com/ch3/#fig_datamodels_m2m_json">示例 3-2</a>　<a href="https://ddia.vonng.com/ch3/#fig_graph_sql_schema">示例 3-3</a>　<a href="https://ddia.vonng.com/ch3/#fig_cypher_create">示例 3-4</a>　<a href="https://ddia.vonng.com/ch3/#fig_cypher_query">示例 3-5</a>　<a href="https://ddia.vonng.com/ch3/#fig_graph_sql_query">示例 3-6</a>　<a href="https://ddia.vonng.com/ch3/#fig_graph_n3_triples">示例 3-7</a>　<a href="https://ddia.vonng.com/ch3/#fig_graph_n3_shorthand">示例 3-8</a>　<a href="https://ddia.vonng.com/ch3/#fig_graph_rdf_xml">示例 3-9</a>　<a href="https://ddia.vonng.com/ch3/#fig_sparql_query">示例 3-10</a>　<a href="https://ddia.vonng.com/ch3/#fig_datalog_triples">示例 3-11</a>　<a href="https://ddia.vonng.com/ch3/#fig_datalog_query">示例 3-12</a>　<a href="https://ddia.vonng.com/ch3/#fig_graphql_query">示例 3-13</a>　<a href="https://ddia.vonng.com/ch3/#fig_graphql_response">示例 3-14</a></p>
</div>
</details>


**阅读说明**　每组知识点上方可回到对应原文，正文中的图号和示例号可直接打开原图或代码。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 193 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>模型、查询与历史 · 22 组</summary>
  <div><ul>
<li><strong>维特根斯坦</strong>　章首引用《逻辑哲学论》，借语言和思考的关系引出建模。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>数据模型</strong>　规定用什么表示事物、怎样表达联系、能怎样操作它们。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>抽象</strong>　只向上一层暴露需要使用的概念，藏起实现细节。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>API</strong>　程序对外提供的一组操作，调用者按约定使用它。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>对象</strong>　程序里用来表示某个人或某件事的一组相关数据和操作。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>查询语言</strong>　表达从数据中找什么、怎么算结果的一套写法。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>声明式查询</strong>　描述结果必须满足的条件，把执行步骤留给系统。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>算法</strong>　为了得到结果而规定的一系列操作。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>查询优化器</strong>　数据库中为查询选择执行方法的部分。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>并行执行</strong>　让多个处理器或多台机器同时承担一项计算的不同部分。 <a href="/design-notes/ddia/data-models/#read-3-0">详解</a></li>
<li><strong>Edgar Codd</strong>　1970 年提出关系模型的研究者。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>关系</strong>　把同类事实按共同字段组织起来，通常用表来理解。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>元组</strong>　一条记录，在表里对应一行。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>SQL</strong>　操作关系数据的常用语言，能表达筛选、连接和聚合。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>层次模型</strong>　把记录按上下级组织成树。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>网状模型</strong>　使用记录之间的连接来表达关联的一类早期模型。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>RDBMS</strong>　以关系表为基础来存储、查询和管理数据的软件。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>NewSQL</strong>　希望在扩展处理规模的同时保留关系模型与事务保证的系统。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>NoSQL</strong>　涵盖多种数据库设计的一种统称。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>文档模型</strong>　把属于一个整体的内容存成可以嵌套的记录。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>JSON</strong>　通过键值、数组和基础值表示数据的文本格式。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
<li><strong>XML</strong>　用有层次的标签组织内容的格式。 <a href="/design-notes/ddia/data-models/#read-3-1">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>对象、文档与连接 · 27 组</summary>
  <div><ul>
<li><strong>阻抗不匹配</strong>　代码处理的是嵌套对象，数据库返回的却是多张表的行，两边不能原样互换。 <a href="/design-notes/ddia/data-models/#read-3-2">详解</a></li>
<li><strong>转换层</strong>　负责在程序对象和存储表示之间来回整理数据的代码。 <a href="/design-notes/ddia/data-models/#read-3-2">详解</a></li>
<li><strong>ORM</strong>　把表中的行与程序对象相互转换的工具。 <a href="/design-notes/ddia/data-models/#read-3-3">详解</a></li>
<li><strong>ActiveRecord 与 Hibernate</strong>　本章举出的两种 ORM 框架。 <a href="/design-notes/ddia/data-models/#read-3-3">详解</a></li>
<li><strong>OLTP</strong>　面向日常业务操作的事务处理，例如保存一条评论。 <a href="/design-notes/ddia/data-models/#read-3-3">详解</a></li>
<li><strong>样板代码</strong>　每类记录都要重复写、结构相近的转换代码。 <a href="/design-notes/ddia/data-models/#read-3-3">详解</a></li>
<li><strong>N+1 查询</strong>　一次取回 N 项后又针对每一项单独发一次查询。 <a href="/design-notes/ddia/data-models/#read-3-3">详解</a></li>
<li><strong>缓存</strong>　暂存取回的结果，后续请求有机会直接复用。 <a href="/design-notes/ddia/data-models/#read-3-3">详解</a></li>
<li><strong>模式迁移</strong>　把已经在用的数据结构逐步改成新版本的过程。 <a href="/design-notes/ddia/data-models/#read-3-3">详解</a></li>
<li><strong>LinkedIn</strong>　简历案例取材于这个职业社交网站的个人资料。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>主键</strong>　唯一认出一条记录的字段或字段组合。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>外键</strong>　保存在一张表里、指向另一条记录的标识。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>一对多</strong>　一个对象拥有数量不定的子项，例如一个人有多段工作经历。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>一对少</strong>　子项数通常很小的一对多关系。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>嵌入</strong>　把子项的实际内容放进父记录。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>数组</strong>　按位置排列的一串值，可用来表示多段经历。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>局部性</strong>　经常一起用的数据存放得近，读取时能少跑几个地方。 <a href="/design-notes/ddia/data-models/#read-3-4">详解</a></li>
<li><strong>实体</strong>　具有独立身份、能被多处引用的事物，例如学校。 <a href="/design-notes/ddia/data-models/#read-3-5">详解</a></li>
<li><strong>规范化</strong>　让一项事实有明确的维护位置，其他地方通过引用使用它。 <a href="/design-notes/ddia/data-models/#read-3-5">详解</a></li>
<li><strong>反规范化</strong>　为了方便读取，在额外位置保存同一事实或计算结果。 <a href="/design-notes/ddia/data-models/#read-3-5">详解</a></li>
<li><strong>连接（JOIN）</strong>　按共同字段匹配记录，再把需要的内容放在一起。 <a href="/design-notes/ddia/data-models/#read-3-5">详解</a></li>
<li><strong>本地化</strong>　根据读者的语言显示相应名称。 <a href="/design-notes/ddia/data-models/#read-3-5">详解</a></li>
<li><strong>应用端连接</strong>　应用先取一批 ID，再向其他数据源取回细节并拼装结果。 <a href="/design-notes/ddia/data-models/#read-3-5">详解</a></li>
<li><strong>衍生数据</strong>　由已有记录计算得到、跟随原记录更新的数据。 <a href="/design-notes/ddia/data-models/#read-3-6">详解</a></li>
<li><strong>冗余</strong>　同一信息在多个位置重复存在。 <a href="/design-notes/ddia/data-models/#read-3-6">详解</a></li>
<li><strong>原子事务</strong>　一组修改要么一并生效，要么都不生效。 <a href="/design-notes/ddia/data-models/#read-3-6">详解</a></li>
<li><strong>一致性风险</strong>　读者从不同位置获得同一事实的互相冲突的版本。 <a href="/design-notes/ddia/data-models/#read-3-6">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>时间线、关联与数仓 · 19 组</summary>
  <div><ul>
<li><strong>X（原 Twitter）</strong>　本章沿用第 2 章的首页时间线案例。 <a href="/design-notes/ddia/data-models/#read-3-7">详解</a></li>
<li><strong>物化时间线</strong>　提前计算某位读者首页应该出现的帖子列表。 <a href="/design-notes/ddia/data-models/#read-3-7">详解</a></li>
<li><strong>补全 ID（hydration）</strong>　通过标识取回页面实际要展示的内容。 <a href="/design-notes/ddia/data-models/#read-3-7">详解</a></li>
<li><strong>预计算</strong>　在收到读取请求以前完成部分查询工作。 <a href="/design-notes/ddia/data-models/#read-3-7">详解</a></li>
<li><strong>多对一</strong>　很多人可指向同一所学校，从每次就读经历看只有一个所属学校。 <a href="/design-notes/ddia/data-models/#read-3-8">详解</a></li>
<li><strong>多对多</strong>　双方都能对应多条对方记录。 <a href="/design-notes/ddia/data-models/#read-3-8">详解</a></li>
<li><strong>关联表</strong>　把两端 ID 和这段关系的属性放在同一行。 <a href="/design-notes/ddia/data-models/#read-3-8">详解</a></li>
<li><strong>二级索引</strong>　用主键以外的属性建立的查找入口。 <a href="/design-notes/ddia/data-models/#read-3-8">详解</a></li>
<li><strong>集合</strong>　文档数据库里放置一类文档的容器。 <a href="/design-notes/ddia/data-models/#read-3-8">详解</a></li>
<li><strong>数据仓库</strong>　为跨时间、跨业务的汇总分析准备的数据集合。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>ETL</strong>　从业务系统抽取数据，转换成所需结构，再装入分析系统。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>维度建模</strong>　先选出要统计的事件，再列出观察它的角度。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>事实表</strong>　用一行记录一次确定粒度的业务事件。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>维度表</strong>　描述事件涉及的商品、商店或日期等对象。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>SKU</strong>　用来区分可售商品规格的库存单位。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>度量</strong>　能用于计算的值，例如销售额或成本。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>星型模式</strong>　一张中心事实表直接关联多张维度表。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>雪花模式</strong>　把维度再拆成更细的表并相互引用。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
<li><strong>OBT</strong>　把常用的维度描述也放进同一张大表。 <a href="/design-notes/ddia/data-models/#read-3-9">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>模式、局部性与查询 · 27 组</summary>
  <div><ul>
<li><strong>拆散（shredding）</strong>　把一棵嵌套结构中的各类子项拆到不同表里。 <a href="/design-notes/ddia/data-models/#read-3-10">详解</a></li>
<li><strong>分数索引</strong>　给相邻元素留出可继续插入的排序值。 <a href="/design-notes/ddia/data-models/#read-3-10">详解</a></li>
<li><strong>链表</strong>　让元素记住相邻元素的 ID，由引用串起先后。 <a href="/design-notes/ddia/data-models/#read-3-10">详解</a></li>
<li><strong>模式（schema）</strong>　约定一条数据可能包含哪些字段和什么类型。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>隐式模式</strong>　代码依赖某种格式，数据库却不一定检查它。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>读时模式</strong>　使用记录时再解释它的结构。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>写时模式</strong>　保存记录前就按约定验证结构。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>异构数据</strong>　同一集合里并存多种字段结构。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>回填</strong>　为已经存在的历史行补上新字段的值。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>NULL</strong>　SQL 中表示缺少已知值的标记。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>在线迁移</strong>　表仍在服务时逐步改变结构或内容。 <a href="/design-notes/ddia/data-models/#read-3-11">详解</a></li>
<li><strong>存储局部性</strong>　需要一起读的字节在介质上的位置彼此靠近。 <a href="/design-notes/ddia/data-models/#read-3-12">详解</a></li>
<li><strong>BSON</strong>　MongoDB 使用的一种二进制文档编码。 <a href="/design-notes/ddia/data-models/#read-3-12">详解</a></li>
<li><strong>磁盘寻道</strong>　机械硬盘把读写部件移动到目标位置的过程。 <a href="/design-notes/ddia/data-models/#read-3-12">详解</a></li>
<li><strong>交错存储</strong>　把父记录及相关子记录放在相邻位置。 <a href="/design-notes/ddia/data-models/#read-3-12">详解</a></li>
<li><strong>列族</strong>　宽列模型里用于组合相关列的单位。 <a href="/design-notes/ddia/data-models/#read-3-12">详解</a></li>
<li><strong>Spanner 与 Bigtable</strong>　前者举例说明关系表可交错存放，后者展示列族组织方式。 <a href="/design-notes/ddia/data-models/#read-3-12">详解</a></li>
<li><strong>键值访问</strong>　提供一个键，取出它对应的整份值。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>XPath</strong>　在 XML 树中定位节点的路径表达式。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>XQuery</strong>　处理 XML 数据的查询语言。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>JSON Pointer</strong>　按路径指出 JSON 中的一个位置。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>JSONPath</strong>　在 JSON 中按路径和条件选取内容。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>聚合管道</strong>　把筛选、分组、计算等操作串成若干阶段。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>分组</strong>　让一组键值相同的记录进入同一组。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>聚合</strong>　对一组记录求和、计数或算出其他汇总结果。 <a href="/design-notes/ddia/data-models/#read-3-13">详解</a></li>
<li><strong>查询算子</strong>　查询语言提供的一步操作，例如筛选或连接。 <a href="/design-notes/ddia/data-models/#read-3-14">详解</a></li>
<li><strong>非简单域</strong>　Codd 早期模型中允许一个字段本身容纳嵌套关系的概念。 <a href="/design-notes/ddia/data-models/#read-3-14">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>图结构与路径查询 · 32 组</summary>
  <div><ul>
<li><strong>图</strong>　用顶点保存事物，用边保存它们之间的关系。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>顶点（节点）</strong>　图中能作为关系一端的对象。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>边</strong>　连接两个顶点的一项关系。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>路径</strong>　从一个顶点沿若干条边到达另一个顶点的路线。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>跳数</strong>　沿路径经过的边数。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>邻接表</strong>　在每个顶点旁记录它直接相连的顶点。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>邻接矩阵</strong>　行列都对应顶点，用交叉位置表示两点是否相连。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>PageRank</strong>　利用网页间的链接关系估计页面重要性的算法。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>知识图谱</strong>　用可查询的关系记录人、机构、地点等实体的事实。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>Wikidata</strong>　提供结构化知识的公共项目。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>Lucy 与 Alain</strong>　贯穿本章图查询的两个人物，用来演示出生地、婚姻和居住地。 <a href="/design-notes/ddia/data-models/#read-3-15">详解</a></li>
<li><strong>属性图</strong>　允许在顶点和边上保存键值属性的图。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>标签</strong>　标记顶点种类或关系类别的名称。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>属性</strong>　贴在一个对象或关系上的具体信息，例如姓名。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>尾顶点</strong>　有向边发出的起点。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>头顶点</strong>　有向边指向的终点。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>出边与入边</strong>　从当前点发出的边叫出边，指向当前点的边叫入边。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>遍历</strong>　沿关系一步步访问相关对象。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>Neo4j、Memgraph、KùzuDB</strong>　本章列举的属性图系统。 <a href="/design-notes/ddia/data-models/#read-3-16">详解</a></li>
<li><strong>Cypher</strong>　用路径图案来声明要匹配哪些点和边的查询语言。 <a href="/design-notes/ddia/data-models/#read-3-17">详解</a></li>
<li><strong>openCypher</strong>　从 Neo4j 的查询语言发展而来的开放规范。 <a href="/design-notes/ddia/data-models/#read-3-17">详解</a></li>
<li><strong>模式匹配</strong>　用一段带条件的图形描述寻找满足条件的节点组合。 <a href="/design-notes/ddia/data-models/#read-3-17">详解</a></li>
<li><strong>变量绑定</strong>　让查询中的名字代表当前匹配到的对象。 <a href="/design-notes/ddia/data-models/#read-3-17">详解</a></li>
<li><strong>变长路径</strong>　一条查询允许沿同类边走不同步数。 <a href="/design-notes/ddia/data-models/#read-3-17">详解</a></li>
<li><strong>匿名顶点</strong>　只要求存在、不在其他条件里重复引用的顶点。 <a href="/design-notes/ddia/data-models/#read-3-17">详解</a></li>
<li><strong>递归公用表表达式（CTE）</strong>　SQL 中能在定义里引用自身、逐层扩展结果的临时命名查询。 <a href="/design-notes/ddia/data-models/#read-3-18">详解</a></li>
<li><strong>种子集合</strong>　递归开始时已经确定的第一批记录。 <a href="/design-notes/ddia/data-models/#read-3-18">详解</a></li>
<li><strong>交集</strong>　同时属于两个集合的元素。 <a href="/design-notes/ddia/data-models/#read-3-18">详解</a></li>
<li><strong>环</strong>　沿有向边走若干步又回到出发点的路径。 <a href="/design-notes/ddia/data-models/#read-3-18">详解</a></li>
<li><strong>广度优先</strong>　先找同一距离的点，再扩展下一层。 <a href="/design-notes/ddia/data-models/#read-3-18">详解</a></li>
<li><strong>深度优先</strong>　先沿一条路继续向前，再回来探索其他分支。 <a href="/design-notes/ddia/data-models/#read-3-18">详解</a></li>
<li><strong>GQL</strong>　面向图模式匹配的语言，本章提到它与 SQL 标准的发展关系。 <a href="/design-notes/ddia/data-models/#read-3-18">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>三元组、规则与接口 · 31 组</summary>
  <div><ul>
<li><strong>三元组</strong>　把事实写成“谁、有什么关系、指向什么”三部分。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>主语</strong>　这条事实描述的对象。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>谓语</strong>　指明属性名或关系种类。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>宾语</strong>　可以是一个具体值，也可以是另一个对象。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>字面量</strong>　直接写出的数字或字符串等值。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>Turtle</strong>　一种可读性较好的三元组书写格式。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>空白节点</strong>　在局部用名字区分、没有全局标识的节点。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>语义网</strong>　希望让网络上的数据也能被计算机按共同规则理解和交换的尝试。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>链接数据</strong>　让不同来源的数据能够借标识互相关联。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>本体</strong>　对领域中的概念和联系作出明确约定的一套词汇。 <a href="/design-notes/ddia/data-models/#read-3-19">详解</a></li>
<li><strong>RDF</strong>　资源描述框架，用三元组描述资源及其联系。 <a href="/design-notes/ddia/data-models/#read-3-20">详解</a></li>
<li><strong>URI</strong>　让不同程序能够指明同一项资源或概念的标识符。 <a href="/design-notes/ddia/data-models/#read-3-20">详解</a></li>
<li><strong>命名空间</strong>　为一组名称划定范围，避免与其他来源的同名概念混淆。 <a href="/design-notes/ddia/data-models/#read-3-20">详解</a></li>
<li><strong>前缀</strong>　用一个短名称代替反复出现的标识符开头。 <a href="/design-notes/ddia/data-models/#read-3-20">详解</a></li>
<li><strong>RDF/XML</strong>　用 XML 写出 RDF 数据的一种表示法。 <a href="/design-notes/ddia/data-models/#read-3-20">详解</a></li>
<li><strong>SPARQL</strong>　用图模式查询 RDF 数据的语言，读音近似英语 sparkle。 <a href="/design-notes/ddia/data-models/#read-3-21">详解</a></li>
<li><strong>属性路径</strong>　把要连续经过的多个谓语写成一条路径。 <a href="/design-notes/ddia/data-models/#read-3-21">详解</a></li>
<li><strong>共享变量</strong>　在几条条件里重复使用同一个名字，让它们约束同一对象。 <a href="/design-notes/ddia/data-models/#read-3-21">详解</a></li>
<li><strong>Datalog</strong>　通过已知事实和规则推导新关系的声明式语言。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>Prolog</strong>　逻辑编程语言，本章借它说明 Datalog 的语法来源。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>事实</strong>　一条已经知道为真的记录。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>规则</strong>　给出一组条件，匹配成功就能推出一条结论。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>递归</strong>　允许一条规则继续使用自己此前得出的结果。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>虚拟表</strong>　可像普通表一样查询，但内容由规则推导。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>基例</strong>　递归不用依赖自己就能成立的起始情形。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>传递推导</strong>　若某州属于某国、该国属于某洲，就能推知该州属于该洲。 <a href="/design-notes/ddia/data-models/#read-3-22">详解</a></li>
<li><strong>GraphQL</strong>　客户端从服务已公开的字段中选择想要的返回结构的查询语言。 <a href="/design-notes/ddia/data-models/#read-3-23">详解</a></li>
<li><strong>REST 与 gRPC</strong>　本章用作服务内部通信方式的例子。 <a href="/design-notes/ddia/data-models/#read-3-23">详解</a></li>
<li><strong>授权</strong>　判断这个请求者有没有权利读取指定内容。 <a href="/design-notes/ddia/data-models/#read-3-23">详解</a></li>
<li><strong>限流</strong>　控制一定时间内允许处理的请求量。 <a href="/design-notes/ddia/data-models/#read-3-23">详解</a></li>
<li><strong>嵌套响应</strong>　把一条消息的作者、回复对象等内容按层次放在同一份结果中。 <a href="/design-notes/ddia/data-models/#read-3-23">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>事件与读模型 · 18 组</summary>
  <div><ul>
<li><strong>事件日志</strong>　把已发生的事情按照约定顺序逐条保存的记录。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>命令</strong>　希望系统执行的请求，仍有可能被拒绝。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>事件</strong>　业务已经认可并发生的事实。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>仅追加</strong>　后续变化通过写入新记录表达。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>不可变</strong>　已经记下的事实通常不随当前状态改变而改写。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>权威数据源</strong>　重建或纠正其他结果时所依据的原始记录。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>事件溯源</strong>　以事件历史为依据，依次处理它们得到当前状态。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>CQRS</strong>　命令查询责任分离，允许更新数据与查询数据使用各自适合的表示。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>投影（读模型）</strong>　为某一种读取需要整理出来的结果。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>物化视图</strong>　把计算出的查询结果实际保存下来，便于反复读取。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>重放</strong>　按原有次序重新处理一段事件记录。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>领域驱动设计（DDD）</strong>　围绕业务概念组织软件的设计思路，本章两个术语来自这一社区。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>审计日志</strong>　用来追查何时发生了什么的历史记录。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>外部副作用</strong>　处理数据时还对外界产生的影响，例如发送一封邮件。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>GDPR</strong>　本章以这项欧洲数据保护法规说明个人数据删除要求。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>EventStoreDB、MartenDB 与 Axon</strong>　本章提及的事件存储或事件应用相关工具。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>状态机复制</strong>　让多个副本从相同起点按相同顺序执行确定的操作，以便得到相同状态。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
<li><strong>Kafka</strong>　书中举例说明可以用消息代理保存日志，再由流处理器更新视图。 <a href="/design-notes/ddia/data-models/#read-3-24">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分析、矩阵与其他模型 · 17 组</summary>
  <div><ul>
<li><strong>数据框</strong>　带列名的二维数据结构，便于一批一批地整理和计算数据。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>pandas 与 R</strong>　本章列举的两种常用数据分析工具。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>Spark、Dask 与 ArcticDB</strong>　支持用数据框组织或处理数据的系统。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>数据整理</strong>　反复筛选、重排、转换数据，使之适合当前分析。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>矩阵</strong>　按行和列排列的数值，本例两个轴分别是用户与电影。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>数据透视</strong>　把一列中的不同取值展开成横向的多个列名。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>稀疏</strong>　大部分位置都没有观测值，只有少量格子真正有数据。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>多维数组</strong>　按一个或多个坐标定位元素的结构。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>独热编码</strong>　为每个选项分配一列，用 0 或 1 标记是否取该值。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>线性代数</strong>　研究向量、矩阵及其运算的数学工具。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>数组数据库</strong>　专门存取大规模多维数组的系统，例如 TileDB。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>栅格</strong>　在规则排列的格点上记录测量值。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>时间序列</strong>　按时间先后记录的观测结果，例如资产价格。 <a href="/design-notes/ddia/data-models/#read-3-25">详解</a></li>
<li><strong>序列相似性搜索</strong>　在长序列集合里寻找近似匹配项。 <a href="/design-notes/ddia/data-models/#read-3-26">详解</a></li>
<li><strong>账本</strong>　以一笔笔价值变动为中心组织财务记录的模型。 <a href="/design-notes/ddia/data-models/#read-3-26">详解</a></li>
<li><strong>复式记账</strong>　一笔交易在相应账户上分别记录配对的变化。 <a href="/design-notes/ddia/data-models/#read-3-26">详解</a></li>
<li><strong>全文检索</strong>　根据文档正文中的词语查找相关内容。 <a href="/design-notes/ddia/data-models/#read-3-26">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:1">文献 1</a></strong>　Jamie Brandon · Unexplanations: query optimization works because sql is declarative</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:2">文献 2</a></strong>　Joseph M. Hellerstein · The Declarative Imperative: Experiences and Conjectures in Distributed Logic</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:3">文献 3</a></strong>　Edgar F. Codd · A Relational Model of Data for Large Shared Data Banks</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:4">文献 4</a></strong>　Michael Stonebraker and Joseph M. Hellerstein · What Goes Around Comes Around</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:5">文献 5</a></strong>　Markus Winand · Modern SQL: Beyond Relational</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:6">文献 6</a></strong>　Martin Fowler · OrmHate</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:7">文献 7</a></strong>　Vlad Mihalcea · N+1 query problem with JPA and Hibernate</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:8">文献 8</a></strong>　Jens Schauder · This is the Beginning of the End of the N+1 Problem: Introducing Single Query Loading</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:9">文献 9</a></strong>　William Zola · 6 Rules of Thumb for MongoDB Schema Design</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:10">文献 10</a></strong>　Sidney Andrews and Christopher McClister · Data modeling in Azure Cosmos DB</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:11">文献 11</a></strong>　Raffi Krikorian · Timelines at Scale</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:12">文献 12</a></strong>　Ralph Kimball and Margy Ross · The Data Warehouse Toolkit: The Definitive Guide to Dimensional Modeling</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:13">文献 13</a></strong>　Michael Kaminsky · Data warehouse modeling: Star schema vs. OBT</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:14">文献 14</a></strong>　Joe Nelson · User-defined Order in SQL</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:15">文献 15</a></strong>　Evan Wallace · Realtime Editing of Ordered Sequences</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:16">文献 16</a></strong>　David Greenspan · Implementing Fractional Indexing</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:17">文献 17</a></strong>　Martin Fowler · Schemaless Data Structures</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:18">文献 18</a></strong>　Amr Awadallah · Schema-on-Read vs. Schema-on-Write</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:19">文献 19</a></strong>　Martin Odersky · The Trouble with Types</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:20">文献 20</a></strong>　Conrad Irwin · MongoDB—Confessions of a PostgreSQL Lover</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:21">文献 21</a></strong>　Percona Toolkit Documentation: pt-online-schema-change</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:22">文献 22</a></strong>　Shlomi Noach · gh-ost: GitHub’s Online Schema Migration Tool for MySQL</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:23">文献 23</a></strong>　Shayon Mukherjee · pg-osc: Zero downtime schema changes in PostgreSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:24">文献 24</a></strong>　Carlos Pérez-Aradros Herce · Introducing pgroll: zero-downtime, reversible, schema migrations for Postgres</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:25">文献 25</a></strong>　James C. Corbett et al. · Spanner: Google’s Globally-Distributed Database</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:26">文献 26</a></strong>　Donald K. Burleson · Reduce I/O with Oracle Cluster Tables</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:27">文献 27</a></strong>　Fay Chang, Jeffrey Dean, Sanjay Ghemawat, Wilson C. Hsieh, Deborah A. Wallach, Mike Burrows, Tushar Chandra, Andrew Fikes, and Robert E. Gruber · Bigtable: A Distributed Storage System for Structured Data</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:28">文献 28</a></strong>　Priscilla Walmsley · XQuery, 2nd Edition</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:29">文献 29</a></strong>　Paul C. Bryan, Kris Zyp, and Mark Nottingham · JavaScript Object Notation (JSON) Pointer</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:30">文献 30</a></strong>　Stefan Gössner, Glyn Normington, and Carsten Bormann · JSONPath: Query Expressions for JSON</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–60</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:31">文献 31</a></strong>　Michael Stonebraker and Andrew Pavlo · What Goes Around Comes Around… And Around…</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:32">文献 32</a></strong>　Lawrence Page, Sergey Brin, Rajeev Motwani, and Terry Winograd · The PageRank Citation Ranking: Bringing Order to the Web</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:33">文献 33</a></strong>　Nathan Bronson, Zach Amsden, George Cabrera, Prasad Chakka, Peter Dimov, Hui Ding, Jack Ferris, Anthony Giardullo, Sachin Kulkarni, Harry Li, Mark Marchukov, Dmitri Petrov, Lovro Puzar, Yee Jiun Song, and Venkat Venkataramani · TAO: Facebook’s Distributed Data Store for the Social Graph</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:34">文献 34</a></strong>　Natasha Noy, Yuqing Gao, Anshu Jain, Anant Narayanan, Alan Patterson, and Jamie Taylor · Industry-Scale Knowledge Graphs: Lessons and Challenges</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:35">文献 35</a></strong>　Xiyang Feng, Guodong Jin, Ziyi Chen, Chang Liu, and Semih Salihoğlu · KÙZU Graph Database Management System</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:36">文献 36</a></strong>　Maciej Besta, Emanuel Peter, Robert Gerstenberger, Marc Fischer, Michał Podstawski, Claude Barthels, Gustavo Alonso, Torsten Hoefler · Demystifying Graph Databases: Analysis and Taxonomy of Data Organization, System Designs, and Graph Queries</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:37">文献 37</a></strong>　Apache TinkerPop 3.6.3 Documentation</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:38">文献 38</a></strong>　Nadime Francis, Alastair Green, Paolo Guagliardo, Leonid Libkin, Tobias Lindaaker, Victor Marsault, Stefan Plantikow, Mats Rydberg, Petra Selmer, and Andrés Taylor · Cypher: An Evolving Query Language for Property Graphs</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:39">文献 39</a></strong>　Emil Eifrem · Twitter correspondence</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:40">文献 40</a></strong>　Francesco Tisiot · Explore the new SEARCH and CYCLE features in PostgreSQL® 14</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:41">文献 41</a></strong>　Gaurav Goel · Understanding Hierarchies in Oracle</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:42">文献 42</a></strong>　Alin Deutsch et al. · Graph Pattern Matching in GQL and SQL/PGQ</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:43">文献 43</a></strong>　Alastair Green · SQL… and now GQL</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:44">文献 44</a></strong>　Alin Deutsch, Yu Xu, and Mingxi Wu · Seamless Syntactic and Semantic Integration of Query Primitives over Relational and Graph Data in GSQL</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:45">文献 45</a></strong>　Oskar van Rest, Sungpack Hong, Jinha Kim, Xuming Meng, and Hassan Chafi · PGQL: a property graph query language</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:46">文献 46</a></strong>　Amazon Web Services · Neptune Graph Data Model</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:47">文献 47</a></strong>　Cognitect · Datomic Data Model</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:48">文献 48</a></strong>　David Beckett and Tim Berners-Lee · Turtle – Terse RDF Triple Language</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:49">文献 49</a></strong>　Sinclair Target · Whatever Happened to the Semantic Web?</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:50">文献 50</a></strong>　Gavin Mendel-Gleason · The Semantic Web is Dead – Long Live the Semantic Web!</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:51">文献 51</a></strong>　Manu Sporny · JSON-LD and Why I Hate the Semantic Web</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:52">文献 52</a></strong>　University of Michigan Library · Biomedical Ontologies and Controlled Vocabularies</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:53">文献 53</a></strong>　Facebook · The Open Graph protocol</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:54">文献 54</a></strong>　Matt Haughey · Everything you ever wanted to know about unfurling but were afraid to ask /or/ How to make your site previews look amazing in Slack</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:55">文献 55</a></strong>　W3C RDF Working Group · Resource Description Framework (RDF)</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:56">文献 56</a></strong>　Steve Harris, Andy Seaborne, and Eric Prud’hommeaux · SPARQL 1.1 Query Language</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:57">文献 57</a></strong>　Todd J. Green, Shan Shan Huang, Boon Thau Loo, and Wenchao Zhou · Datalog and Recursive Query Processing</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:58">文献 58</a></strong>　Stefano Ceri, Georg Gottlob, and Letizia Tanca · What You Always Wanted to Know About Datalog (And Never Dared to Ask)</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:59">文献 59</a></strong>　Serge Abiteboul, Richard Hull, and Victor Vianu · Foundations of Databases</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:60">文献 60</a></strong>　Scott Meyer, Andrew Carter, and Andrew Rodriguez · LIquid: The soul of a new graph database, Part 2</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 61–69</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:61">文献 61</a></strong>　Matt Bessey · Why, after 6 years, I’m over GraphQL</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:62">文献 62</a></strong>　Dominic Betts, Julián Domínguez, Grigori Melnik, Fernando Simonazzi, and Mani Subramanian · Exploring CQRS and Event Sourcing</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:63">文献 63</a></strong>　Greg Young · CQRS and Event Sourcing</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:64">文献 64</a></strong>　Greg Young · CQRS Documents</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:65">文献 65</a></strong>　Devin Petersohn, Stephen Macke, Doris Xin, William Ma, Doris Lee, Xiangxi Mo, Joseph E. Gonzalez, Joseph M. Hellerstein, Anthony D. Joseph, and Aditya Parameswaran · Towards Scalable Dataframe Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:66">文献 66</a></strong>　Stavros Papadopoulos, Kushal Datta, Samuel Madden, and Timothy Mattson · The TileDB Array Data Storage Manager</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:67">文献 67</a></strong>　Florin Rusu · Multidimensional Array Data Management</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:68">文献 68</a></strong>　Ed Targett · Bloomberg, Man Group team up to develop open source “ArcticDB” database</li>
<li><strong><a href="https://ddia.vonng.com/ch3/#fn:69">文献 69</a></strong>　Dennis A. Benson, Ilene Karsch-Mizrachi, David J. Lipman, James Ostell, and David L. Wheeler · GenBank</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

同一份简历，读者想看完整经历，公司想找出所有校友，维护人员还要统一更新校徽。这三种操作把我们引向嵌入、关联和索引三种不同的设计。关系变得复杂之后，要看查询究竟要走几步，以及这些步数事先能不能确定。要保留业务过程，可以把事件按顺序记下来，再按问题生成视图。做分析时，还要把记录整理成计算所需的行、列和维度。

**从问题倒推数据形状**

| 想回答的问题 | 先找到什么 | 还要付出什么代价 |
| --- | --- | --- |
| 这个人做过哪些工作？ | 简历里嵌入的职位列表 | 按公司反查时要能搜索列表内部 |
| 公司换了徽标，哪里要改？ | 组织 ID 指向的那一条记录 | 显示简历时要按 ID 取回徽标 |
| 谁出生在美国、现居欧洲？ | 同一人的出生和居住两条路径 | 两地的行政区划深度可能不同 |
| 谁曾报名后来又取消？ | 按序保存的两次业务事件 | 只留当前名单会失去这段历史 |
| 哪些用户给同一部电影打过分？ | 评分矩阵中对应电影的一列 | 必须区分缺失值和真实评分 |

## 三、按原文顺序梳理的 322 个知识点 {#study-points}

### 导言 {#read-3-0}

[回看原文 · 导言](https://ddia.vonng.com/ch3/)
{.study-source}

1. *背景* **开篇引语**　1922 年的引文提醒我们，手头的表达工具会影响我们能想到什么解法。
2. *核心* **模型的影响**　选择如何表达数据，同时也决定了哪些问题写起来顺手。
3. *核心* **层间表示**　读一个模型时可以追问，下层拿什么来表示这一层的对象？
4. *支撑* **业务层**　人员、组织和资金流动等现实概念要先变成应用能操作的结构。
5. *支撑* **接口层**　应用借助 API 暴露操作，复杂系统还会在这些接口上再建接口。
6. *支撑* **持久化层**　同一份业务信息可以写成文档、关系表或一组顶点和边。
7. *支撑* **存储层**　数据库把逻辑记录排成内存、磁盘和网络中的字节。
8. *背景* **硬件层**　电流、光脉冲或磁场又在更低一层表示字节。
9. *支撑* **分工**　应用作者能使用表，通常无需了解存储引擎怎样安排每个字节。
10. *核心* **声明式的边界**　用户写出筛选条件和结果如何分组，数据库决定怎样得到它。
11. *支撑* **执行计划**　索引选择、连接算法和先处理哪部分都可能改变。
12. *支撑* **实现可替换**　引擎改进后，同一句查询也有机会执行得更快。
13. *支撑* **并行机会**　只要能保持结果含义，引擎可以把部分计算分散到多个核心或机器上。

### 关系模型与文档模型 {#read-3-1}

[回看原文 · 关系模型与文档模型](https://ddia.vonng.com/ch3/#sec_datamodels_history)
{.study-source}

14. *背景* **历史起点**　Codd 在 1970 年用关系与元组描述数据，今天更常说表与行。
15. *核心* **行的次序**　模型没有为一张表中的元组指定固定先后顺序。
16. *背景* **落地过程**　关系模型起初因实现效率受到质疑，到 20 世纪 80 年代中期已广泛使用。
17. *背景* **早期竞争**　层次和网状模型曾经流行，后来关系系统取得优势。
18. *背景* **其他尝试**　对象数据库和 XML 数据库也曾受到关注，但适用范围有限。
19. *背景* **NoSQL 兴起**　2010 年代的多类产品分别强调新模型、灵活模式、扩展性和开源。
20. *背景* **NewSQL**　一些系统尝试在保留关系模型和事务保证的同时扩展容量。
21. *核心* **文档的延续**　JSON 文档获得普及，后来关系数据库也加入了相应能力。

### 对象关系不匹配 {#read-3-2}

[回看原文 · 对象关系不匹配](https://ddia.vonng.com/ch3/#sec_datamodels_document)
{.study-source}

22. *核心* **对象变行**　内存里的一个对象可能对应多张表，保存时要把它拆到合适的位置。
23. *支撑* **读取方向**　取回表中的结果后，程序还要重新组装成对象。
24. *背景* **术语来历**　电子学里两个电路接口不匹配会影响信号传输，作者借这个词描述模型衔接的困难。

### 对象关系映射（ORM） {#read-3-3}

[回看原文 · 对象关系映射（ORM）](https://ddia.vonng.com/ch3/#object-relational-mapping-orm)
{.study-source}

25. *核心* **自动映射的边界**　使用 ORM 仍要理解生成的关系结构和对象结构。
26. *支撑* **分析者的视角**　分析任务常直接面对表，模型设计会影响另一批使用者。
27. *支撑* **工具覆盖面**　同一套映射很难同时覆盖搜索引擎、图数据库和事务库。
28. *支撑* **生成的表**　对代码方便的表设计可能很难用 SQL 直接分析。
29. *支撑* **定制成本**　为了控制表和查询而配置大量特例，会抵消少写代码的好处。
30. *支撑* **评论列表**　第一条查询拿到 N 条评论，每条里只带作者 ID。
31. *核心* **隐式开销**　在循环里逐条访问作者姓名，可能再发 N 次用户查询。
32. *核心* **合并取数**　可以在查询评论时连接用户表，一次返回所需姓名。
33. *支撑* **加载策略**　在 ORM 中可能要显式要求同时加载作者，避免逐条触发查询。
34. *支撑* **分工建议**　常规读写适合自动映射，复杂查询仍可以直接写 SQL。
35. *支撑* **附加收益**　某些 ORM 能缓存查询结果并协助管理数据库结构变更。

### 用于一对多关系的文档数据模型 {#read-3-4}

[回看原文 · 用于一对多关系的文档数据模型](https://ddia.vonng.com/ch3/#the-document-data-model-for-one-to-many-relationships)
{.study-source}

36. *核心* **[图 3-1](https://ddia.vonng.com/ch3/#fig_obama_relational) · 定位个人资料**　先在用户表找到唯一的 `user_id`，再追踪其他表中指向它的外键。
37. *支撑* **单值字段**　名和姓各出现一次，适合放在用户表的列里。
38. *支撑* **重复字段**　每人工作次数不同，用独立的职位表就不用预设职位列数。
39. *支撑* **不同子表**　教育经历和联系方式各自增减，各有一组指向用户的行。
40. *支撑* **[示例 3-1](https://ddia.vonng.com/ch3/#fig_obama_json) · 根对象**　改成 JSON 后，姓名和地区 ID 都能直接挂在个人资料上。
41. *支撑* **嵌套列表**　职位和学校分别写成数组，数组元素还能带开始和结束年份。
42. *核心* **保留下来的差异**　JSON 接近应用对象，但仍有类型和编码方面的限制。
43. *支撑* **多表读取**　想还原整页资料，需要多个查询或能拼回多张表的连接。
44. *支撑* **整份获取**　一次读取文档就有机会得到渲染页面所需的大部分数据。
45. *支撑* **[图 3-2](https://ddia.vonng.com/ch3/#fig_json_tree) · 树根**　以人作根，职位、教育和联系信息分属不同分支。
46. *核心* **数量边界**　简历通常只有少量职位，适合作为一对少处理。
47. *支撑* **反例**　名人帖下的评论可能非常多，全部塞入一份文档会使这份记录过大。

### 规范化、反规范化与连接 {#read-3-5}

[回看原文 · 规范化、反规范化与连接](https://ddia.vonng.com/ch3/#sec_datamodels_normalization)
{.study-source}

48. *支撑* **自由文本**　用户输入什么就保留什么，适用于无需统一解释的标签。
49. *支撑* **标准列表**　下拉选择或自动补全能让不同用户使用同一套地区名称。
50. *支撑* **拼写一致**　统一来源减少同一地名因拼法不同而被拆成多组的情况。
51. *支撑* **消除歧义**　Washington 可能指州也可能指特区，独立标识能分开两者。
52. *支撑* **集中更名**　城市改名只改地区实体，引用者不必跟着改写。
53. *支撑* **多语言展示**　一个地区 ID 可以根据浏览者语言显示不同名称。
54. *支撑* **层次搜索**　记录地区归属后，搜美国东海岸也能匹配华盛顿特区。
55. *核心* **稳定身份**　最适合作标识的值不承载容易变化的业务含义。
56. *核心* **副本风险**　一个可变名称重复写入多处，漏改任意一处都会造成分歧。
57. *支撑* **读取代价**　存 ID 省去了重复描述，显示给人的时候仍需把它还原成名称。
58. *支撑* **数据库执行**　支持连接的引擎能直接把地区名拼到个人资料上。
59. *支撑* **文档连接**　在 MongoDB 中可以通过 `$lookup` 按共同字段匹配另一个集合。
60. *支撑* **程序执行**　存储层缺少合适的连接时，查询方要自己查找并合并数据。

### 规范化的权衡 {#read-3-6}

[回看原文 · 规范化的权衡](https://ddia.vonng.com/ch3/#trade-offs-of-normalization)
{.study-source}

61. *核心* **字段级选择**　同一份文档可以用地区 ID，也可以直接保存组织名称。
62. *支撑* **增加徽标**　如果每份简历保存图片 URL，学校换图时要找齐所有引用旧图的简历。
63. *支撑* **抽取组织**　把学校建成实体后，名称、徽标和简介可以在学校记录上一起维护。
64. *核心* **读写取舍**　单处维护通常简化写入，多处预存结果可能减少读时连接。
65. *支撑* **磁盘代价**　每份文档都多保存的字段会随引用数量一起增长。
66. *支撑* **维护流程**　把复制出来的字段视为衍生数据，就得说明原值改变时谁来更新。
67. *支撑* **中途崩溃**　若更新了一半副本就停止，用户可能看到两个版本的徽标。
68. *支撑* **事务范围**　相关更新能被同一个原子事务覆盖时，半完成的问题更容易处理。
69. *支撑* **工作负载**　频繁改动的业务记录常受益于规范化，批量生成的分析数据更能接受冗余。
70. *支撑* **规模判断**　中小系统往往应先考虑简单的规范化设计，再根据实际代价引入副本。

### 社交网络案例研究中的反规范化 {#read-3-7}

[回看原文 · 社交网络案例研究中的反规范化](https://ddia.vonng.com/ch3/#denormalization-in-the-social-networking-case-study)
{.study-source}

71. *支撑* **时间线回顾**　第 2 章中可以读取时计算关注关系，也可以发帖时为读者预先生成列表。
72. *核心* **反规范化的范围**　时间线提前存好的是哪些帖子属于谁的首页。
73. *支撑* **列表条目**　帖子 ID、作者 ID 和少量转帖回复信息就能描述一项。
74. *支撑* **第一次补全**　拿帖子 ID 取正文、点赞数和回复数。
75. *支撑* **第二次补全**　拿作者 ID 取当前用户名、头像等资料。
76. *支撑* **更新频率**　热门帖子统计持续变化，复制到所有人的列表会放大每次更新。
77. *核心* **连接的种类**　按已知 ID 批量补资料，比重新求整份关注关系和排序结果更容易扩展。
78. *支撑* **混合策略**　先找出昂贵的计算，再决定哪部分预存，哪些字段继续共享。

### 多对一与多对多关系 {#read-3-8}

[回看原文 · 多对一与多对多关系](https://ddia.vonng.com/ch3/#sec_datamodels_many_to_many)
{.study-source}

79. *核心* **[图 3-3](https://ddia.vonng.com/ch3/#fig_datamodels_m2m_rel) · 看两端**　一个人可在多个机构任职，一家机构也可先后雇用许多人。
80. *支撑* **中间记录**　职位记录既能指出人和组织，又能携带该次任职的信息。
81. *支撑* **[示例 3-2](https://ddia.vonng.com/ch3/#fig_datamodels_m2m_json) · 留下引用**　在职位对象里保存组织 ID，组织自己的资料可以独立变化。
82. *支撑* **[图 3-4](https://ddia.vonng.com/ch3/#fig_datamodels_many_to_many) · 文档边界**　每个虚线框可以单独保存，跨框的线代表仍要解析的引用。
83. *支撑* **正向查询**　读简历得到任职过的组织列表。
84. *支撑* **反向查询**　从某组织出发，要找所有曾在这里工作的人。
85. *支撑* **双写隐患**　两边各记一份列表时，新建或移除关系都要同步两份。
86. *核心* **关系存一次**　可以只写一条任职关系，再分别为用户 ID 和组织 ID 建索引。
87. *支撑* **数组内部的索引**　文档结构需要能索引职位数组内的组织字段，反向查找才方便。

### 星型与雪花型：分析模式 {#read-3-9}

[回看原文 · 星型与雪花型：分析模式](https://ddia.vonng.com/ch3/#sec_datamodels_analytics)
{.study-source}

88. *核心* **分析的起点**　先明确一行记什么，后面才能判断该数行、数人还是算金额。
89. *支撑* **数据来源**　事务系统为完成交易设计表，ETL 可以另行生成方便分析的表示。
90. *支撑* **[图 3-5](https://ddia.vonng.com/ch3/#fig_dwh_schema) · 中心表**　食品零售案例里，买下一件商品形成一条销售事实。
91. *支撑* **换个场景**　网站的事实可以是一条浏览记录或一次点击。
92. *支撑* **明细价值**　先保留每件商品的记录，以后仍能按不同口径汇总。
93. *支撑* **空间后果**　长期积累的交易明细可能占据数 PB 存储。
94. *支撑* **数值列**　售价与进价给利润率计算提供输入。
95. *支撑* **维度键**　事实表还用外键指出这件商品在什么时间、哪家店售出。
96. *支撑* **商品维度**　一种商品只需一条说明，内含 SKU、品牌、分类、包装等属性。
97. *支撑* **时间维度**　日期表可标出公共假期，便于比较平日与节假日销售。
98. *核心* **星型的形状**　沿中心表的外键一步就能找到每个直接维度。
99. *核心* **雪花的分叉**　商品表还可用独立 ID 引用品牌和类别，此时查询可能要多走一层。
100. *支撑* **易用性**　少一层连接通常更容易让分析人员自己写查询。
101. *支撑* **表宽**　事实表可超过百列，商店维度也可能收录面积、开业时间等大量特征。
102. *支撑* **基数**　许多条商品销售事实可以对应同一商品或同一家店。
103. *支撑* **购物篮**　买三种商品可记三行，共享顾客、时间与门店，行数就不等于交易数。
104. *核心* **一张大表**　预先把维度连接到明细，查询时省去匹配步骤，代价是描述信息反复存储。
105. *支撑* **历史记录**　已经发生的交易通常很少修改，重复字段的维护压力因而较小。

### 何时使用哪种模型 {#read-3-10}

[回看原文 · 何时使用哪种模型](https://ddia.vonng.com/ch3/#sec_datamodels_document_summary)
{.study-source}

106. *核心* **聚合边界**　数据自然成树且经常整棵读取时，嵌入减少拆分和组装。
107. *支撑* **独立寻址**　想单独引用某段经历时，稳定的职位 ID 比某用户列表的第二项更可靠。
108. *支撑* **共享关系**　多对一和多对多查询频繁时，擅长连接的模型更方便。
109. *支撑* **用户排序**　拖动任务改变的是业务顺序，JSON 数组本身就有位置。
110. *支撑* **整数排序号**　在相邻的整数位置间插入，可能需要为后续元素重排编号。
111. *支撑* **替代办法**　链表记录相邻关系，分数索引则在两个排序值之间选新值。

### 文档模型中的模式灵活性 {#read-3-11}

[回看原文 · 文档模型中的模式灵活性](https://ddia.vonng.com/ch3/#sec_datamodels_schema_flexibility)
{.study-source}

112. *支撑* **字段不固定**　同属一个集合的文档可能拥有不同的键，客户端不能假定每个键都存在。
113. *核心* **约束搬到哪里**　应用访问某字段时已在假定一种结构，即使数据库没写出这份约定。
114. *支撑* **写入检查**　传统关系模式可在记录进入数据库前拒绝不符合结构的值。
115. *支撑* **类比**　读时解释类似运行时类型检查，写时约束则类似更早的静态检查。
116. *支撑* **姓名改版**　过去只存全名，新程序希望分别访问名与姓。
117. *支撑* **新写法**　新写入的文档直接带分开的字段。
118. *支撑* **旧记录**　读到只有全名的文档时，示例代码尝试从中取出名。
119. *核心* **兼容责任**　每一处读旧资料的代码都得知道旧格式如何处理。
120. *支撑* **关系表第一步**　先用 ALTER TABLE 增加允许为空的新列。
121. *支撑* **关系表第二步**　再用 UPDATE 从旧列计算新值，具体字符串函数因数据库而异。
122. *支撑* **成本差异**　加列有时只动元数据，回填全部记录却需要逐行写入。
123. *支撑* **列类型变动**　部分变更需要复制整张大表，迁移窗口要考虑数据量。
124. *支撑* **在线工具**　后台迁移能减少停机，但不会消除大表改写的工作量。
125. *支撑* **折中做法**　关系表也能先加空列，读取时发现缺值再按旧字段解释。
126. *支撑* **适合延后解释**　对象种类太多，或格式受外部系统控制时，很难预先统一所有列。
127. *支撑* **适合提前检查**　本来就应该结构一致的数据，可以用数据库模式记录并强制这种约定。

### 读写的数据局部性 {#read-3-12}

[回看原文 · 读写的数据局部性](https://ddia.vonng.com/ch3/#sec_datamodels_document_locality)
{.study-source}

128. *支撑* **常见布局**　文档可编码成一段连续的 JSON、XML 或二进制内容。
129. *核心* **整页读取**　同一页需要大部分字段时，集中读取可以省去多次索引查找。
130. *支撑* **零碎读取**　只看一个字段却要加载大文档，局部性收益会被多读的数据抵消。
131. *支撑* **小修改的代价**　部分存储实现会为更新一个字段而重写整份文档。
132. *支撑* **设计边界**　对于频繁小改的对象，宜控制单份文档的大小。
133. *支撑* **关系系统也能靠近**　Spanner 可让子表行交错放在父记录附近。
134. *背景* **其他实现**　Oracle 的多表索引集群表也能把相关记录集中起来。
135. *背景* **宽列路线**　Bigtable、HBase 和 Accumulo 借列族管理哪些数据经常一起存取。

### 文档的查询语言 {#read-3-13}

[回看原文 · 文档的查询语言](https://ddia.vonng.com/ch3/#query-languages-for-documents)
{.study-source}

136. *核心* **能力有层次**　有些文档库只支持按键取整份值，有些还能查内部字段或跨集合处理。
137. *支撑* **文档路径**　XQuery 等工具可以组合多个文档的内容，并输出 XML。
138. *支撑* **定位字段**　对 JSON 文档内部内容的定位可借助 JSON Pointer 或 JSONPath。
139. *支撑* **报告目标**　观察者想知道每个日历月一共看到了多少条鲨鱼。
140. *支撑* **筛选**　SQL 的 WHERE 和管道的 `$match` 先排除其他动物。
141. *支撑* **月初时间**　PostgreSQL 用 `date_trunc` 把同月的观察时间对齐到同一月初。
142. *支撑* **年月组合**　MongoDB 例子用年份和月份共同分组，避免跨年同月混在一起。
143. *核心* **计量单位**　每条观察记录可能包含多只动物，必须对数量求和。
144. *支撑* **表达能力**　示例两种写法得到同一份报告，管道的整体表达范围与 SQL 的一个子集相近。

### 文档和关系数据库的融合 {#read-3-14}

[回看原文 · 文档和关系数据库的融合](https://ddia.vonng.com/ch3/#convergence-of-document-and-relational-databases)
{.study-source}

145. *支撑* **关系吸收文档**　表里能放 JSON，对其中的属性还能查询和建索引。
146. *支撑* **文档吸收关系**　一些文档库逐步支持连接、二级索引和声明式查询。
147. *核心* **组合使用**　同一系统既能用外键管理共享实体，也能将变化较多的局部属性保留为文档。
148. *背景* **早期设想**　Codd 已讨论过让一行中的某个值本身成为一张关系表。

### 图数据模型 {#read-3-15}

[回看原文 · 图数据模型](https://ddia.vonng.com/ch3/#sec_datamodels_graph)
{.study-source}

149. *核心* **转向图的原因**　当查询要跨越多种关系，且路径层数不固定时，直接描述路径会更自然。
150. *支撑* **社交图**　用人作顶点、相识关系作边。
151. *支撑* **网页图**　从一个页面指向另一个页面的超链接带有方向。
152. *支撑* **交通网**　交叉口表示为点，连接两地的公路或铁路表示为边。
153. *支撑* **最短路**　导航问题可以转化为在图中寻找合适的路径。
154. *背景* **网页排名**　PageRank 利用链接结构帮助决定搜索结果次序。
155. *支撑* **邻接表的用途**　需要逐步沿边扩展时，可以直接列举当前顶点的邻居。
156. *支撑* **邻接矩阵的用途**　把有边和无边记成 1 和 0，便于转成矩阵计算。
157. *支撑* **同质图**　一张网页图里所有顶点都属于网页这一类。
158. *支撑* **异质图**　人、地点、签到和评论可以出现在同一张图中。
159. *支撑* **知识来源**　搜索引擎既可从文本抽取事实，也可利用已经结构化的知识。
160. *支撑* **两种表达**　本章用属性图和三元组分别描述同一批联系。
161. *核心* **[图 3-6](https://ddia.vonng.com/ch3/#fig_datamodels_graph) · 人物**　Lucy 生于爱达荷州，Alain 来自法国圣洛，两人结婚后都住在伦敦。
162. *支撑* **地理关系**　人与地点之间有出生和居住关系，地点之间还有逐层包含关系。

### 属性图 {#read-3-16}

[回看原文 · 属性图](https://ddia.vonng.com/ch3/#id56)
{.study-source}

163. *支撑* **顶点身份**　每个顶点有唯一标识，可用标签区分人和地点。
164. *支撑* **顶点信息**　顶点既有自己的属性，又能找到入边和出边。
165. *支撑* **边的身份**　边也可拥有独立标识，并记录起点与终点。
166. *支撑* **边的含义**　相同两端之间的出生与居住可用不同关系标签区分。
167. *支撑* **边上属性**　属于某段关系的说明可以直接写在那条边上。
168. *核心* **[示例 3-3](https://ddia.vonng.com/ch3/#fig_graph_sql_schema) · 两张表**　顶点表保存对象，边表用两列外键指向两端顶点。
169. *支撑* **从起点找**　按尾顶点建索引，可以快速取出这个点发出的边。
170. *支撑* **从终点找**　按头顶点建索引，能反过来找到谁指向当前点。
171. *核心* **灵活关联**　图允许给不同类别的对象增加联系，无须预先为每一层行政区划设置一列。
172. *支撑* **区划差异**　美国的州与县、法国的大区与省可以用同类包含边表达。
173. *支撑* **模型演化**　新增过敏原和食物节点后，原有人物可以继续复用。
174. *支撑* **进一步推导**　沿人到过敏原、食物到成分的关系，可判断某种食物是否适合该人。

### Cypher 查询语言 {#read-3-17}

[回看原文 · Cypher 查询语言](https://ddia.vonng.com/ch3/#id57)
{.study-source}

175. *背景* **语言来源**　Cypher 最初服务于 Neo4j，后来也被其他图系统采用。
176. *支撑* **[示例 3-4](https://ddia.vonng.com/ch3/#fig_cypher_create) · 建点**　CREATE 中给地点和人物标明类型，并附上名称等属性。
177. *支撑* **局部名字**　idaho 这样的符号用于当前语句连接顶点，名字本身不会自动存成属性。
178. *支撑* **建边**　箭头从爱达荷州指向美国，WITHIN 表达前者属于后者。
179. *核心* **[示例 3-5](https://ddia.vonng.com/ch3/#fig_cypher_query) · 目标**　要找同时满足出生在美国境内、现在居住在欧洲境内的同一个人。
180. *支撑* **出生路径**　从 person 沿 `BORN_IN` 到出生地，再向上找美国。
181. *支撑* **居住路径**　从同一个 person 沿 `LIVES_IN` 到现居地，再向上找欧洲。
182. *核心* **零跳的意义**　如果记录直接指向美国，无须再走一条包含边。
183. *支撑* **多跳的意义**　如果只记录城市，就要继续查上级地区直至目标。
184. *支撑* **返回字段**　找到符合条件的点后只取它的姓名。
185. *支撑* **人优先**　可以先扫描人，分别检查两条路径。
186. *支撑* **地点优先**　也能利用名称索引定位美国和欧洲，沿入边反查人。
187. *核心* **结果与计划**　两种路线遵守同一组条件，查询文本不必规定实际从哪里开始。

### SQL 中的图查询 {#read-3-18}

[回看原文 · SQL 中的图查询](https://ddia.vonng.com/ch3/#id58)
{.study-source}

188. *支撑* **固定深度**　如果事先知道只有两层关系，可以在 SQL 中明确写出每一次连接。
189. *核心* **层数未知**　行政区划路径深浅不一，预先写死连接次数会漏掉匹配。
190. *背景* **SQL:1999**　递归公用表表达式为这种变长遍历提供了写法。
191. *支撑* **[示例 3-6](https://ddia.vonng.com/ch3/#fig_graph_sql_query) · 起点**　取名称为美国的地点，将它放入美国境内地点集合。
192. *支撑* **扩展集合**　沿 WITHIN 的入边找下属地区，继续把下一级加入集合。
193. *支撑* **欧洲集合**　以欧洲为起点，独立重复同样的扩展过程。
194. *支撑* **找出生者**　在美国集合内，沿出生边反向找到人。
195. *支撑* **找居民**　在欧洲集合内，沿居住边反向找到人。
196. *核心* **取交集**　用人的标识连接两批结果，保留同时满足两个条件者。
197. *支撑* **结果检验**　Lucy 的出生地和现居地分别通过检查，Alain 的出生地不在美国。
198. *支撑* **写法对照**　书中同题 Cypher 用 4 行，SQL 用 31 行，比较的是表达长度。
199. *支撑* **环与遍历**　遇到可能成环的数据，还要考虑重复访问和遍历顺序。
200. *背景* **其他方案**　Oracle 提供层次查询，书中也提到借鉴多种图语言的标准化方向。

### 三元组存储与 SPARQL {#read-3-19}

[回看原文 · 三元组存储与 SPARQL](https://ddia.vonng.com/ch3/#id59)
{.study-source}

201. *核心* **三部分读法**　在“Jim 喜欢香蕉”里，Jim 是主语，喜欢是谓语，香蕉是宾语。
202. *支撑* **属性事实**　Lucy 的出生年份是数字，这条记录描述人物的属性。
203. *支撑* **关系事实**　Lucy 的配偶指向另一个人，这条记录可画成一条边。
204. *支撑* **与属性图对照**　属性图把属性和边分开，三元组可以用同一种形式表达二者。
205. *背景* **额外元数据**　Neptune 可以另记图 ID，Datomic 还记录事务和增删信息。
206. *支撑* **[示例 3-7](https://ddia.vonng.com/ch3/#fig_graph_n3_triples) · 同一节点**　用同一局部标识分别说明 Lucy 的类型、姓名和出生地。
207. *支撑* **名称范围**　文件里用来认出同一节点的名字，离开该文件不一定有意义。
208. *支撑* **[示例 3-8](https://ddia.vonng.com/ch3/#fig_graph_n3_shorthand) · 省略主语**　用分号串起同一主体的多个陈述，得到的事实没有改变。
209. *背景* **历史动因**　21 世纪初的语义网设想推动了机器可读数据的标准化。
210. *背景* **后续应用**　JSON-LD、医学本体和 Wikidata 等沿用了其中的一些思路。
211. *背景* **链接预览**　页面通过 Open Graph 提供信息，聊天应用可以据此展开链接。
212. *支撑* **内部建模**　即便完全不对外交换数据，也能在应用内部用三元组表达关系。

### RDF 数据模型 {#read-3-20}

[回看原文 · RDF 数据模型](https://ddia.vonng.com/ch3/#the-rdf-data-model)
{.study-source}

213. *核心* **模型与格式**　同一组 RDF 事实可以用不同文本写法传输。
214. *支撑* **[示例 3-9](https://ddia.vonng.com/ch3/#fig_graph_rdf_xml) · 对照写法**　参看示例 3-8 逐项找出地点、姓名和出生关系，标签增多没有增加人物。
215. *支撑* **跨来源合并**　两个机构可能都使用 within 一词，却各自规定了不同的含义。
216. *核心* **命名隔离**　为同名谓语配上不同的完整 URI，合并后仍能分清来源。
217. *支撑* **标识用途**　看上去像网址的命名空间不要求一定能打开成网页。
218. *支撑* **短写法**　文件开头声明映射，后续使用简短的前缀和局部名。

### SPARQL 查询语言 {#read-3-21}

[回看原文 · SPARQL 查询语言](https://ddia.vonng.com/ch3/#the-sparql-query-language)
{.study-source}

219. *背景* **先后关系**　SPARQL 出现得更早，Cypher 的模式匹配借鉴了它。
220. *核心* **[示例 3-10](https://ddia.vonng.com/ch3/#fig_sparql_query) · 三个条件**　同一人物必须有姓名，出生地可追溯到美国，居住地可追溯到欧洲。
221. *支撑* **变量记法**　问号引出变量，例如 `?person` 把三条陈述中的人关联起来。
222. *支撑* **路径拼接**　斜杠连接相继经过的关系，从出生地可以继续追踪上级地区。
223. *支撑* **重复次数**　within 后的星号允许包含关系出现零次或多次。
224. *支撑* **属性匹配**　姓名也作为谓语匹配，因此路径末尾能直接约束地点名称。
225. *背景* **适用系统**　Neptune、Jena 和其他三元组系统支持这类查询。

### Datalog：递归关系查询 {#read-3-22}

[回看原文 · Datalog：递归关系查询](https://ddia.vonng.com/ch3/#id62)
{.study-source}

226. *背景* **研究背景**　Datalog 源自 20 世纪 80 年代的研究，擅长组合复杂的递归查询。
227. *核心* **模型归属**　它的基础是关系模型，图遍历是适合用它表达的一类问题。
228. *支撑* **[示例 3-11](https://ddia.vonng.com/ch3/#fig_datalog_triples) · 地点事实**　地点 ID、名称和类型可以组成一行已知事实。
229. *支撑* **包含事实**　另一组二元关系记录哪一个地区直接位于哪一个地区内。
230. *支撑* **人物事实**　人物 ID 把姓名、出生地和现居地连在一起。
231. *支撑* **[示例 3-12](https://ddia.vonng.com/ch3/#fig_datalog_query) · 读规则**　先看分隔符右边需要哪些匹配，再看左边产生哪条记录。
232. *支撑* **绑定**　一条人物事实能让对应变量分别取到 100 和 Lucy。
233. *支撑* **变量复用**　同一变量在两项条件中必须取相同值，起到连接作用。
234. *支撑* **忽略字段**　不关心地点类别时，可用下划线占据这个参数的位置。
235. *核心* **规则一**　每个地点先与自己的地名建立对应，处理零层包含的情况。
236. *核心* **规则二**　已知上级地点属于某地，就把这一结论传给直接下级。
237. *支撑* **[图 3-7](https://ddia.vonng.com/ch3/#fig_datalog_naive) · 第一轮**　从北美这条地点记录得到北美属于北美。
238. *支撑* **第二轮**　读取美国属于北美的直接关系，得到美国在北美的结论。
239. *支撑* **第三轮**　把美国的结果用于爱达荷州，推出爱达荷州也在北美。
240. *支撑* **收敛**　对这组有限的包含关系重复推导，直到不再增加新的地点组合。
241. *支撑* **规则三**　把人物事实与出生、居住和逐层包含的结果组合成迁移关系。
242. *支撑* **规则四**　固定出生范围为美国、居住范围为欧洲，只返回匹配人物的名字。
243. *支撑* **答案**　对图中的两个人运行这组规则，得到 Lucy。
244. *核心* **规则复用**　把地理包含单独定义好，出生地和居住地就可以使用同一套推导。

### GraphQL {#read-3-23}

[回看原文 · GraphQL](https://ddia.vonng.com/ch3/#id63)
{.study-source}

245. *核心* **服务边界**　客户端在接口许可范围内选择字段，服务器负责把要求变成后端查询。
246. *支撑* **界面演进**　已经公开的字段可由客户端按需组合，不必为每种界面再建单独的接口。
247. *支撑* **内部调用**　一次 GraphQL 请求可能被转换成多次内部服务访问。
248. *支撑* **成本控制**　服务端仍要管理权限、流量以及单个查询的开销。
249. *支撑* **递归限制**　客户端不能自行编写前面那种任意深度的递归查询。
250. *支撑* **搜索能力**　想直接搜索从美国移居欧洲的人，需要服务方先提供相应能力。
251. *支撑* **[示例 3-13](https://ddia.vonng.com/ch3/#fig_graphql_query) · 频道**　群聊客户端只取有权查看的频道及其名称。
252. *支撑* **条数范围**　每个频道分别请求最近 50 条消息。
253. *支撑* **消息细节**　时间、正文、发送者姓名和头像满足主要展示需求。
254. *支撑* **回复上下文**　对回复另取原消息正文和发送者姓名，便于读者理解上下文。
255. *核心* **[示例 3-14](https://ddia.vonng.com/ch3/#fig_graphql_response) · 结果形状**　对照请求与响应，可以逐层找到被选中的字段。
256. *支撑* **按需增加头像**　若接口已支持原作者头像，客户端可把该字段加入回复部分。
257. *支撑* **重复的价值**　被回复的原消息可能已经排在最近 50 条之外，直接附上内容能少一次请求。
258. *核心* **存储独立**　服务端完全可以只保存发送者和原消息 ID，返回时再组装嵌套 JSON。

### 事件溯源与 CQRS {#read-3-24}

[回看原文 · 事件溯源与 CQRS](https://ddia.vonng.com/ch3/#sec_datamodels_events)
{.study-source}

259. *核心* **读写矛盾**　便于接收业务变更的结构，未必方便回答每一种展示问题。
260. *支撑* **既有先例**　数据仓库通过 ETL 另建分析表示，同一份信息本就能采用多种形态。
261. *支撑* **写端选择**　每次操作形成一条带时间和业务属性的记录，再追加到末尾。
262. *支撑* **会议案例**　个人可直接购票，公司也可以先包下一批座位再分配给个人。
263. *支撑* **预留名额**　赞助商、讲者和志愿者可能占用部分位置。
264. *支撑* **容量会变**　取消预订会释放座位，更换场地又可能改变总容量。
265. *核心* **剩余座位**　只数已提交的个人报名表，无法覆盖批量占位和容量变化。
266. *支撑* **[图 3-8](https://ddia.vonng.com/ch3/#fig_event_sourcing) · 入口**　先把开放报名、报名成功、取消等变化写进同一事件历史。
267. *支撑* **预订投影**　依次应用变更，为每笔预订整理最新状态。
268. *支撑* **仪表盘投影**　汇总事件后为会议组织者生成所需图表。
269. *支撑* **胸牌投影**　另一条处理路径可按有效报名信息生成打印文件。
270. *核心* **事件溯源的选择**　用什么作为最终依据，答案是已确认的事件历史。
271. *核心* **读写分工**　CQRS 允许分别设计写入结构和查询结构。
272. *支撑* **命令到达**　用户提出订座请求时，这次预订仍可能失败。
273. *支撑* **验证位置**　应先检查座位是否充足，在成功执行后才写入已预订事件。
274. *支撑* **消费者职责**　投影可以因技术问题需要重试，但不能自行否决已经成立的业务事实。
275. *支撑* **命名习惯**　用“已预订”这样的过去时把事实与请求区分开。
276. *支撑* **取消的含义**　后续取消改变当前有效性，却不会抹掉曾预订过这件事。
277. *支撑* **事实表比较**　星型事实表各行遵循同一套列，日志可混合属性不同的事件。
278. *核心* **顺序要求**　先预订再取消与先取消再预订会导向不同结果。
279. *支撑* **保留原因**　“预订已取消”比单看几张表的字段改变更容易解释业务动机。
280. *支撑* **可重建性**　同一处理逻辑按同一顺序读取相同事件，应能恢复原来的视图。
281. *支撑* **修复计算**　如果错误出在视图逻辑，可以修正代码后重算。
282. *支撑* **多种存储**　读模型可以与日志共库，也可以分别选用适合各自查询的存储。
283. *支撑* **内存视图**　只要重启时能恢复，有些投影可以只保留在内存里。
284. *支撑* **新增需求**　过去事件已包含所需事实时，可以事后补建一种新视图。
285. *支撑* **事件演进**　新事件允许增加属性，处理程序仍要能解释早期记录。
286. *支撑* **纠错边界**　书中讨论排除误记事件再重算的做法，这和日常取消预订需要分开处理。
287. *支撑* **审计价值**　有顺序的业务记录能帮助追溯状态如何形成。
288. *核心* **外部输入**　若重算时使用今天的汇率，旧交易就可能算出与当初不同的金额。
289. *支撑* **固定依据**　需要复现历史计算时，要让当时采用的汇率也能从历史记录中找回。
290. *支撑* **个人数据**　按用户独立保存的日志较容易整体移除，多人共同相关的事件则更难处理。
291. *支撑* **删除与重建**　把个人信息移出事件等方案也会影响能否完整重算旧视图。
292. *核心* **副作用**　重新生成报名名单时，不应把过去发过的每封确认邮件再发一次。
293. *支撑* **存储实现**　通用数据库也能保存事件，专用产品只是实现选择之一。
294. *支撑* **流处理路线**　可借 Kafka 保存事件，再用流处理器维护视图。
295. *支撑* **分布式难点**　依赖同一事件序列的各个投影必须遵守日志的处理顺序。

### 数据框、矩阵与数组 {#read-3-25}

[回看原文 · 数据框、矩阵与数组](https://ddia.vonng.com/ch3/#sec_datamodels_dataframes)
{.study-source}

296. *支撑* **工作负载**　数据框和矩阵更常服务分析、机器学习和科学计算。
297. *支撑* **常用环境**　数据科学家可以在 R、pandas 等环境中逐步整理输入。
298. *支撑* **批量变换**　同一个函数可以应用到许多行，还能按条件筛选一部分记录。
299. *支撑* **分组计算**　按若干列分组，再计算其他列的汇总值。
300. *支撑* **交互方式**　分析者常按一系列命令逐步改变手里的数据副本。
301. *支撑* **副本用途**　个人探索时可以反复调整本地数据，得到结果后再分享。
302. *核心* **形状转换**　数据框能把按记录排列的表逐步转换成算法需要的矩阵。
303. *支撑* **[图 3-9](https://ddia.vonng.com/ch3/#fig_dataframe_to_matrix) · 输入**　一次评分把用户、电影和 1 至 5 分的评分联系起来。
304. *支撑* **纵轴**　每名用户在矩阵中占一行。
305. *支撑* **横轴**　每部电影对应一列，交叉格存放这名用户对这部电影的评分。
306. *核心* **空格含义**　没有评分记录只表示未知，不能直接解释为最低评分。
307. *支撑* **维度增长**　电影数量可以带来成千上万列，用普通关系表逐列定义不方便。
308. *支撑* **稀疏性**　并非每个人都看过每部电影，大量坐标没有观测值。
309. *支撑* **日期处理**　图中省去了日期，需要数值时可以把日期按比例变换。
310. *支撑* **分类字段**　电影类型这样的离散类别不能直接参与常规矩阵数值运算。
311. *核心* **独热表示**　为每种类型各设一列，用对应位置的 1 表示所属类别。
312. *支撑* **计算用途**　整理好的数值可以参加矩阵运算，作为电影推荐等任务的输入。
313. *支撑* **科学数组**　医学影像、天文观测和地理栅格数据都可以按多个坐标存放。
314. *支撑* **金融数据**　资产价格和成交记录还能按时间顺序组织成数据框。

### 总结 {#read-3-26}

[回看原文 · 总结](https://ddia.vonng.com/ch3/#summary)
{.study-source}

315. *核心* **模型选择**　共同读取的树、需要跨越的路径和需要运算的矩阵，对表示方式的要求不同。
316. *支撑* **表达与实现**　用表可以存图，但变长遍历在不同语言里的表达难度相差很大。
317. *支撑* **专门化**　系统会为常见模型优化查询语言和存储布局。
318. *支撑* **融合趋势**　同一个数据库也可能同时支持关系、文档和图操作。
319. *支撑* **写读分开**　日志方便追加，持续更新的读模型便于回答具体问题。
320. *支撑* **约束位置**　数据库没有强制结构时，应用往往仍对字段有所假设。
321. *背景* **其他需求**　近似序列检索、账本与全文搜索还会引出不同的专用设计。
322. *支撑* **衔接下一章**　逻辑表示选好之后，第 4 章继续追问磁盘上的字节怎样安排才能高效读写。

## 四、逻辑关系 {#relations}

**模型、查询与历史**

- 业务对象 `--递进-->` 通用模型 `--递进-->` 字节表示 `--递进-->` 物理信号

**对象、文档与连接**

- 一批评论只带作者 ID `--因果-->` 逐条加载作者 `--因果-->` 数据库收到 N+1 次查询
- 常规字段转换 `--并列-->` 缓存结果与管理模式迁移
- 有限的子项经常整批读取 `--因果-->` 嵌入一份文档 `--因果-->` 减少跨表查找
- 按用户 ID 拼接子表 `--对比-->` 按根文档取回嵌套列表
- 稳定的地区标识 `--因果-->` 名称与身份分离 `--因果-->` 更名时只维护一处
- 写入只改一个事实 `--对比-->` 读取时要找回关联信息
- 重复存储徽标地址 `--因果-->` 更换徽标要改许多记录 `--因果-->` 中途失败可能只改了一部分

**时间线、关联与数仓**

- 预存首页成员关系 `--并列-->` 读取时补全当前内容
- 多对多关系 `--因果-->` 双向检索需求 `--因果-->` 为同一组关系提供不同索引
- 逐件记录销售 `--因果-->` 保留未来分组的自由 `--因果-->` 事实表持续增长
- 星型直接连维度 `--对比-->` 雪花型再连子维度

**模式、局部性与查询**

- 数组下标记录当前位置 `--对比-->` 独立 ID 记录对象身份
- 新增姓名列 `--因果-->` 历史行缺值 `--因果-->` 批量回填或读取时兼容
- 外部来源随时改格式 `--因果-->` 读取方要识别不同版本
- 整份资料一起读取 `--对比-->` 只改大文档里的一个字段
- 只更新一个字段却要重写整份文档 `--因果-->` 小修改也可能产生大量写入
- 筛选鲨鱼 `--递进-->` 按年月分组 `--递进-->` 累加观察到的数量

**图结构与路径查询**

- 同一人物关联出生地和居住地 `--因果-->` 沿两条地理路径检验条件
- 邻接表列出相邻节点 `--对比-->` 邻接矩阵按坐标表达连接
- 从人沿出边验证 `--对比-->` 从地点沿入边反查
- 筛选出生在美国的人 `--并列-->` 筛选现居欧洲的人
- 递归得到包含地点 `--递进-->` 沿人物关系反查 `--递进-->` 按人物标识取交集

**三元组、规则与接口**

- 宾语为字面值 `--对比-->` 宾语为另一个节点
- 同名谓语可能含义不同 `--因果-->` 引入命名空间 `--因果-->` 合并后仍可区分
- Cypher 的变长边 `--对比-->` SPARQL 的属性路径
- 地点自身成立 `--递进-->` 直接下级继承 `--递进-->` 重复推导全部后代
- 响应内嵌回复正文 `--因果-->` 旧消息不在当前页也能展示 `--因果-->` 减少客户端补查
- 客户端少发补查请求 `--对比-->` 响应中可能重复出现同一条消息

**事件与读模型**

- 订座命令 `--递进-->` 检查余量 `--递进-->` 预订已确认 `--递进-->` 更新预订投影
- 由事件生成预订状态 `--并列-->` 由事件生成图表和胸牌
- 重放时读取今天的汇率 `--因果-->` 历史输入发生变化 `--因果-->` 重算结果不再可复现
- 排除误写事件并重算 `--对比-->` 保留历史并追加取消事件

**分析、矩阵与其他模型**

- 逐条电影评分 `--递进-->` 按用户与电影透视 `--递进-->` 用于数值计算的稀疏矩阵
- 日期缩放为数值 `--并列-->` 离散类型展开成指示列
- 文档围绕整体组织 `--对比-->` 图围绕可遍历的关系组织
- 逻辑模型 `--递进-->` 查询需要 `--递进-->` 存储与索引设计

## 五、易混淆点 {#mixups}

**模型、查询与历史**

1. **SQL 写在最前面的操作一定先执行吗？**　优化器可以调整执行顺序，前提是仍满足查询声明的语义。 [回看](#read-3-0)
2. **声明式查询不需要算法吗？**　算法仍然要执行，选择索引和连接方法的工作交给数据库完成。 [回看](#read-3-0)
3. **NoSQL 能说明一种数据库如何存数据吗？**　这个称呼涵盖的产品差异很大，还要看它用键值、文档还是其他结构。 [回看](#read-3-1)

**对象、文档与连接**

4. **循环只写了一行，为什么会慢？**　点开对象属性可能触发数据库访问。要看实际发出的查询次数。 [回看](#read-3-3)
5. **用了 ORM 就能不学表设计吗？**　生成的表仍会被底层数据库和分析人员直接使用，字段和查询设计都会影响他们。 [回看](#read-3-3)
6. **所有一对多都应该嵌入吗？**　职位通常只有几项，热门帖子的评论却会持续增加。要看子项数量和读取范围。 [回看](#read-3-4)
7. **用了 ID 就一定规范化了吗？**　假如每份简历还复制了学校的现用徽标，徽标仍有多份副本要维护。 [回看](#read-3-5)
8. **名称也唯一，为何还需要 ID？**　唯一性只解决此刻怎样区分，稳定标识还能让将来的更名不牵连每一条引用。 [回看](#read-3-5)
9. **反规范化一定更快吗？**　要分开计入读时省去的查找和写时多出的同步工作，还得考虑失败后的修复。 [回看](#read-3-6)

**时间线、关联与数仓**

10. **有物化首页为何还需要连接？**　已经算好了看哪些帖子，仍得查每条帖子的最新内容和作者资料。 [回看](#read-3-7)
11. **拼接结果一定由数据库完成吗？**　服务按帖子和用户 ID 分别取回信息再拼接，也是在做连接。 [回看](#read-3-7)
12. **双向查询要求写两份关系吗？**　可以只保存一次任职事实，用不同的检索入口分别从人和公司出发。 [回看](#read-3-8)
13. **销售表有一千行就有一千笔订单吗？**　图中的一行代表一件售出商品，同一笔购买可以留下多行。 [回看](#read-3-9)
14. **雪花模式是把所有东西塞进一张大表吗？**　雪花继续拆分维度，OBT 却把维度描述预先放回明细，两者方向相反。 [回看](#read-3-9)

**模式、局部性与查询**

15. **一条引用能用数组下标吗？**　下标标记当前位置，拖动排序后原位置可能指向另一个对象。 [回看](#read-3-10)
16. **加列很快就意味着迁移很快吗？**　修改字段定义与重写已有的每一行是两份不同的工作。 [回看](#read-3-11)
17. **写时模式可以兼容旧数据吗？**　可以先允许新增列为空，读到空值再采用旧字段，待数据逐步补齐后调整约束。 [回看](#read-3-11)
18. **关系表天生比文档分散吗？**　表如何关联属于逻辑设计，父子行在磁盘上靠多近还取决于物理布局。 [回看](#read-3-12)
19. **为什么不能直接 COUNT？**　同一天的一次观察可能发现多条鲨鱼，数记录得到的是观察次数。 [回看](#read-3-13)
20. **按月份分组只取月份数字行吗？**　把不同年份的一月合为一组会改变报告口径，原例用日历月保留了年份。 [回看](#read-3-13)

**图结构与路径查询**

21. **图里所有顶点必须属于一类吗？**　同一个图里可以同时有人、城市和食物，标签帮助区分类型。 [回看](#read-3-15)
22. **把有向边反着查会不会改掉它的方向？**　沿入边查询只改变查找起点，存下来的出生或居住关系仍然有方向。 [回看](#read-3-16)
23. **为什么不能要求至少走一条 WITHIN？**　出生地有可能已经写到国家这一级，强制多走一步会排除有效记录。 [回看](#read-3-17)
24. **查询能证明一次直接跨国搬迁吗？**　查询只检验出生地和现居地，无法给出中途还曾在哪些地方生活。 [回看](#read-3-17)
25. **SQL 行数更多就能证明运行更慢吗？**　行数体现表达复杂度，运行时间还要看索引和执行计划。 [回看](#read-3-18)

**三元组、规则与接口**

26. **三元组的宾语必须是另一个顶点吗？**　出生年份可以是具体数值，配偶才需要指向另一个人。 [回看](#read-3-19)
27. **写成 XML 就换了数据模型吗？**　Turtle 与 RDF/XML 可以表示相同的 RDF 三元组，变化发生在书写格式。 [回看](#read-3-20)
28. **两条路径都能找到结果就够了吗？**　两条路径还要绑定到同一个人，否则可能把甲的出生地和乙的现居地拼到一起。 [回看](#read-3-21)
29. **规则一为什么要让北美属于自己？**　先把零跳包含纳入结果，规则二才有第一批可以使用的记录。 [回看](#read-3-22)
30. **Datalog 的事实和规则有什么区别？**　“爱达荷州在美国”可以直接记下，“爱达荷州在北美”则可以通过地点规则推出。 [回看](#read-3-22)
31. **GraphQL 的名字里有 Graph，就得配图数据库吗？**　它规定客户端可以问什么，服务端能从关系表、文档或图中组织答案。 [回看](#read-3-23)

**事件与读模型**

32. **事件溯源等于 CQRS 吗？**　前者规定以哪些事实为准，后者区分读写两侧的职责。两项决定可以分别讨论。 [回看](#read-3-24)
33. **有了最终名单能还原谁取消过吗？**　从未报名和报名后取消的人都不在名单中，只有保留变化过程才能区分。 [回看](#read-3-24)
34. **视图能重建，所有操作都能重做吗？**　重新算名单是计算，重新发确认信会再次影响外部用户，两者必须区别对待。 [回看](#read-3-24)
35. **订座被拒绝也要写成座位已预订吗？**　只有通过业务验证的预订才成立，不能让读模型事后自行撤销一笔无效预订。 [回看](#read-3-24)
36. **星型事实表与事件日志都存历史，可以直接互换吗？**　星型事实通常共享一套列，日志里的事件形状可以不同，先后次序还可能决定结果。 [回看](#read-3-24)

**分析、矩阵与其他模型**

37. **独热编码和评分矩阵是同一件事吗？**　前者表达类别是否成立，后者在用户与电影的交叉位置保存评分。 [回看](#read-3-25)
38. **评分矩阵里的空格能直接算作零分吗？**　例子中评分范围是 1 到 5，没打过分并没有给出这个人喜欢或讨厌该片的证据。 [回看](#read-3-25)
39. **选对数据模型是否就能保证快速查询？**　模型决定怎样描述问题，访问哪些页、查几次索引还与第 4 章的存储结构有关。 [回看](#read-3-26)
40. **数据框就是数据库表吗？**　两者都能分组筛选，数据框还常作为个人整理数据的中间结构，能逐步改变形状来适配数值运算。 [回看](#read-3-26)

## 六、一句话总结 {#takeaway}

先看哪些事实一起变、哪些关系经常查，再选数据模型。
