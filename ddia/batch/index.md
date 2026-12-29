# 第 11 章 · 批处理

> 一夜之间统计几十亿行日志，怎样让失败的任务只重跑必要的部分？
---

[阅读第 11 章全文 ↗](https://ddia.vonng.com/ch11/)　[原文 Markdown](https://ddia.vonng.com/ch11/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 26 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch11/#sec_batch_unix">使用 Unix 工具的批处理</a></strong></p>
<p><a href="https://ddia.vonng.com/ch11/#sec_batch_log_analysis">简单日志分析</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_batch_custom_program">命令链与自定义程序</a>　·　<a href="https://ddia.vonng.com/ch11/#id275">排序与内存聚合</a></p>
<p><strong><a href="https://ddia.vonng.com/ch11/#sec_batch_distributed">分布式系统中的批处理</a></strong></p>
<p><a href="https://ddia.vonng.com/ch11/#sec_batch_dfs">分布式文件系统</a>　·　<a href="https://ddia.vonng.com/ch11/#id277">对象存储</a>　·　<a href="https://ddia.vonng.com/ch11/#id278">分布式作业编排</a>　·　<a href="https://ddia.vonng.com/ch11/#id279">资源分配</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_batch_workflows">工作流调度</a>　·　<a href="https://ddia.vonng.com/ch11/#id281">故障处理</a></p>
<p><strong><a href="https://ddia.vonng.com/ch11/#id431">批处理模型</a></strong></p>
<p><a href="https://ddia.vonng.com/ch11/#sec_batch_mapreduce">MapReduce</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_batch_dataflow">数据流引擎</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_shuffle">混洗数据</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_batch_join">JOIN 与 GROUP BY</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_batch_query_lanauges">查询语言</a>　·　<a href="https://ddia.vonng.com/ch11/#id287">数据框</a></p>
<p><strong><a href="https://ddia.vonng.com/ch11/#sec_batch_output">批处理用例</a></strong></p>
<p><a href="https://ddia.vonng.com/ch11/#sec_batch_etl_usage">提取—转换—加载（ETL）</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_batch_olap">分析</a>　·　<a href="https://ddia.vonng.com/ch11/#id290">机器学习</a>　·　<a href="https://ddia.vonng.com/ch11/#sec_batch_serving_derived">对外提供衍生数据</a></p>
<p><strong><a href="https://ddia.vonng.com/ch11/#id292">本章小结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch11/#%E8%84%9A%E6%B3%A8">脚注</a>　·　<a href="https://ddia.vonng.com/ch11/#references">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 3 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch11/#fig_batch_mapreduce">图 11-1</a>　<a href="https://ddia.vonng.com/ch11/#fig_batch_join_example">图 11-2</a>　<a href="https://ddia.vonng.com/ch11/#fig_batch_join_reduce">图 11-3</a></p>
</div>
</details>


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>批作业</strong>　对一组有界输入执行计算，输出另一组数据。</li>
<li><strong>对象存储</strong>　通过对象名称访问一整份内容，常用于存放大型输入和结果文件。</li>
<li><strong>调度器</strong>　决定任务何时运行、在哪运行以及能使用哪些资源。</li>
<li><strong>MapReduce</strong>　先把输入映射为键值对，再按键聚合的一种计算模型。</li>
<li><strong>混洗</strong>　将不同任务中的记录按目标分区重新分配，通常涉及网络传输。</li>
<li><strong>数据流图</strong>　用节点表示运算，用边表示各步之间的数据依赖。</li>
<li><strong>ETL</strong>　提取源数据、按规则变换，再装入目标系统。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

批处理以一份有边界的输入为起点，目标是产出完整的新数据集。从命令行到分布式引擎，分组前常常要把同一键的数据放到一起。真正影响成本的，往往是要搬多少数据，以及失败后要重做多少工作。

## 三、按原文顺序梳理的 15 个知识点 {#study-points}

### 从单机日志开始

[回看原文 · 使用 Unix 工具的批处理](https://ddia.vonng.com/ch11/#sec_batch_unix)
{.study-source}

1. *核心* **先提取字段再分组**　统计热门路径时，只保留每行里和路径相关的字段，可以减少后面要处理的数据。
2. *支撑* **排序计数**　相同路径排到一起后，顺序扫描就能统计每组有几条。
3. *支撑* **内存聚合**　不同键的数量较少时，可用散列表边读边计数，无须先排序全部输入。
4. *支撑* **外部排序**　数据放不进内存时，可以先排好各个小段，再归并为一个有序结果。

### 数据与计算分开调度

[回看原文 · 分布式系统中的批处理](https://ddia.vonng.com/ch11/#sec_batch_distributed)
{.study-source}

5. *核心* **分布式文件系统**　文件拆成块并分布到不同节点，任务可以尽量靠近数据运行。
6. *支撑* **对象存储**　工作节点可以独立扩缩，扫描时要考虑网络传输与对象访问的开销。
7. *支撑* **依赖与资源**　上游完成和下游拿到足够资源是两件事，调度器都要管理。
8. *支撑* **失败恢复**　不可变输入和可重算的中间结果，让局部任务重试更容易。

### 分散在多台机器上的记录怎样分组

[回看原文 · 批处理模型](https://ddia.vonng.com/ch11/#id431)
{.study-source}

9. *核心* **映射与归约**　映射阶段提取键值，归约阶段消费同一键对应的一组值。
10. *支撑* **数据流引擎**　相邻的局部算子可以连续执行，减少每一步之间都落盘的代价。
11. *支撑* **连接与分组**　两个大输入按同一连接键重分区后，可在对应分区内配对。
12. *支撑* **查询优化器**　声明式查询说明希望得到什么，优化器负责选择具体执行步骤。
13. *支撑* **数据框**　用按列选择、过滤和分组等操作描述计算，底层引擎可据此安排并行任务。

### 批处理结果给谁用

[回看原文 · 批处理用例](https://ddia.vonng.com/ch11/#sec_batch_output)
{.study-source}

14. *核心* **分析与训练**　同样的数据准备步骤可以服务报表、特征构建和模型训练。
15. *支撑* **在线服务**　批作业可预先生成查询所需的索引或推荐结果，再交给在线系统读取。

## 四、逻辑关系 {#relations}

- 按键分组但数据分散在多机 `--因果-->` 需要重新分区或选择其他连接办法
- 保留输入与可重算依赖 `--因果-->` 失败后可以只重做受影响的部分
- 逐条更新内存计数 `--对比-->` 排序后扫描同一组记录

## 五、易混淆点 {#mixups}

**批处理一定要等到晚上吗？**　是否有界取决于输入，作业也可以每几分钟运行一次。

**多加机器总能缩短时间吗？**　上游作业未完成，或混洗已经耗满网络时，添加工作节点的收益会受限。

**任务能重试就不会产生重复结果吗？**　任务重跑还要考虑输出如何提交，尤其不能无条件重复累加外部计数。

## 六、一句话总结 {#takeaway}

先找需要分组或连接的步骤，再安排分区、重算和结果交付。
