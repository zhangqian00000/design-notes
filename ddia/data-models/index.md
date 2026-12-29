# 第 3 章 · 数据模型与查询语言

> 一份简历很好读，为什么改个学校名称却要更新几万份简历？
---

[阅读第 3 章全文 ↗](https://ddia.vonng.com/ch3/)　[原文 Markdown](https://ddia.vonng.com/ch3/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)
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


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>关系</strong>　按统一的列组织记录，能用共同字段把多张表接起来。</li>
<li><strong>文档</strong>　把同一个对象及其子项保存成一棵嵌套的树。</li>
<li><strong>规范化</strong>　让一个事实有明确的维护位置，别处引用它。</li>
<li><strong>属性图</strong>　顶点和边都能携带属性，例如一条就职关系上可以记录入职日期。</li>
<li><strong>事件溯源</strong>　把发生过的变更作为事实保存，按顺序重建状态。</li>
<li><strong>CQRS</strong>　让接收修改的模型与回答查询的模型各自适配任务。</li>
<li><strong>数据框</strong>　按行列组织、列有名称的数据结构，常用于分析中的筛选、分组与计算。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

简历里的工作经历属于一个人，学校却由很多人共享。前者适合随简历一起读写，后者需要考虑改名时如何同步。选模型时，先找出哪些数据会一起变化，再看最常见的查询要沿哪些关系走。

## 三、按原文顺序梳理的 14 个知识点 {#study-points}

### 从简历看数据归属

[回看原文 · 关系模型与文档模型](https://ddia.vonng.com/ch3/#sec_datamodels_history)
{.study-source}

1. *核心* **数据的层次**　应用把人和经历表示成对象，数据库再把这些对象表示成表、文档或图。
2. *背景* **对象关系映射**　ORM 能代写常用查询，也可能把一次列表读取变成一次主查询加每行一次关联查询。
3. *支撑* **一对多**　一份简历里的经历常一起展示，嵌套能少做拼接。
4. *支撑* **多对多**　多人就读同一学校，一人也能读过多所学校，独立标识比反复复制校名更容易维护。
5. *支撑* **规范化的代价**　减少冗余以后，展示完整页面可能需要连接表，或让应用分几次取数。
6. *背景* **分析模型**　事实表记录销售等事件，维度表补充商品、门店等描述，维度再拆分会增加连接层次。
7. *支撑* **模式演化**　把字段解释推迟到读取时，应用仍得处理旧数据缺少字段的情况。

### 关系要走多少层

[回看原文 · 图数据模型](https://ddia.vonng.com/ch3/#sec_datamodels_graph)
{.study-source}

8. *核心* **属性图查询**　当“位于”关系可以跨越不同层级时，用路径描述比事先指定连接次数更自然。
9. *支撑* **递归 SQL**　公共表表达式可以逐层扩展上一轮得到的结果，直到没有新结果。
10. *支撑* **三元组**　把事实拆为主语、谓语、宾语，SPARQL 用共享变量组合多条事实。
11. *支撑* **规则与接口**　Datalog 用规则推导关系，GraphQL 让调用者说明希望取回的字段，底层存储可以不同。

### 保存状态还是保存变更

[回看原文 · 事件溯源与 CQRS](https://ddia.vonng.com/ch3/#sec_datamodels_events)
{.study-source}

12. *核心* **可重建的视图**　同一串事件可以生成当前余额，也能生成一段时间内的流水。
13. *支撑* **读写分工**　当读侧视图异步更新时，需要交代用户提交变更后何时能看到新结果。

### 分析数据的形状

[回看原文 · 数据框、矩阵与数组](https://ddia.vonng.com/ch3/#sec_datamodels_dataframes)
{.study-source}

14. *核心* **有序与位置**　数据框可按列操作，矩阵和数组更适合按维度、下标及连续区间访问。

## 四、逻辑关系 {#relations}

- 共享事实被多处复制 `--因果-->` 一次更名需要更新多个位置
- 保留变更历史 `--因果-->` 可以按新的查询需求重建视图
- 嵌入一对多的经历 `--对比-->` 引用多人共享的学校

## 五、易混淆点 {#mixups}

**读时模式意味着没有模式吗？**　读取程序仍得知道字段的含义，还要决定怎样解释缺失值。

**用了图查询语言就得换数据库吗？**　递归 SQL 也能走路径，要比较的是表达难度、访问方式和代价。

**事件溯源和 CQRS 能分开用吗？**　前者决定保存什么事实，后者决定怎样划分读写职责，解决的问题不同。

## 六、一句话总结 {#takeaway}

先看哪些事实一起变、哪些关系经常查，再选数据模型。
