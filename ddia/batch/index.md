# 第 11 章 · 批处理

> 一夜之间统计几十亿行日志，怎样让失败的任务只重跑必要的部分？
---

[中文原文](https://ddia.vonng.com/ch11/) [章节主旨](#main-idea) [易混点](#mixups)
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


**阅读说明**　每组知识点上方可回到对应原文，点击正文中的图表编号可对照原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 190 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>批处理与可重算输出 · 16 组</summary>
  <div><ul>
<li><strong>高德纳</strong>　章首借他的话说明设计还要经得起不同使用者的实践。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>在线系统</strong>　接到用户请求后及时返回结果的系统。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>查询</strong>　用户向系统提出的数据请求。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>批处理</strong>　对一份边界明确的输入执行作业并产生一份输出。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>离线处理</strong>　工作不直接处在用户等待回答的请求路径中。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>作业</strong>　一次完整的数据处理工作。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>有界输入</strong>　处理范围有终点，最终能读完的输入。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>不可变输入</strong>　本次处理期间保留下来、不被任务就地改写的数据。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>衍生数据</strong>　能从其他输入计算出来的数据。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>时间旅行</strong>　保留旧版本，允许重新访问过去的数据状态。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>容忍人为失误</strong>　误写程序后仍有办法恢复到正确结果。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>吞吐量</strong>　单位时间处理的记录数或数据量。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>流处理</strong>　输入持续到来，任务随变化继续计算。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>数据集成</strong>　把来自不同系统的数据组合成可以共同使用的形式。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>ETL</strong>　从来源提取数据，进行转换，再加载到目标系统。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
<li><strong>MapReduce</strong>　用映射、按键重排和归约完成批量计算的模型。 <a href="/design-notes/ddia/batch/#read-11-0">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>访问日志与命令管道 · 17 组</summary>
  <div><ul>
<li><strong>Unix</strong>　提供大量可组合文本处理工具的操作系统家族。 <a href="/design-notes/ddia/batch/#read-11-1">详解</a></li>
<li><strong>访问日志</strong>　服务器按请求留下的记录。 <a href="/design-notes/ddia/batch/#read-11-1">详解</a></li>
<li><strong>Nginx</strong>　例子中写入访问日志的 Web 服务器。 <a href="/design-notes/ddia/batch/#read-11-1">详解</a></li>
<li><strong>IP地址</strong>　这条日志中用于标明请求来自哪里的网络地址。 <a href="/design-notes/ddia/batch/#read-11-1">详解</a></li>
<li><strong>HTTP状态码</strong>　服务端对请求处理结果给出的数字标记。 <a href="/design-notes/ddia/batch/#read-11-1">详解</a></li>
<li><strong>用户代理</strong>　表明访问程序及版本的一段信息。 <a href="/design-notes/ddia/batch/#read-11-1">详解</a></li>
<li><strong>命令管道</strong>　把一个程序的输出直接用作下一个程序的输入。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>标准输入</strong>　程序默认读取数据的通道。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>标准输出</strong>　程序默认送出结果的通道。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>cat</strong>　依次输出输入文件内容。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>awk</strong>　可以按字段选择并变换文本行的工具。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>sort</strong>　给输入行安排次序的命令。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>uniq</strong>　检查相邻行并合并相同内容的工具。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>head</strong>　只输出开头指定行数。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>数值排序</strong>　把数字按实际大小比较。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>逆序排列</strong>　从较大或靠后的项开始输出。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
<li><strong>URL</strong>　请求的目标地址，这个例子按请求路径统计。 <a href="/design-notes/ddia/batch/#read-11-2">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>散列表与排序 · 10 组</summary>
  <div><ul>
<li><strong>散列表</strong>　通过键快速找到对应值的数据结构。 <a href="/design-notes/ddia/batch/#read-11-3">详解</a></li>
<li><strong>默认计数</strong>　新键第一次出现前，计数从零起步。 <a href="/design-notes/ddia/batch/#read-11-3">详解</a></li>
<li><strong>下标</strong>　程序中定位序列元素的编号。 <a href="/design-notes/ddia/batch/#read-11-3">详解</a></li>
<li><strong>Top·N</strong>　从一批结果选出指标最高的前 N 项。 <a href="/design-notes/ddia/batch/#read-11-3">详解</a></li>
<li><strong>工作集</strong>　计算过程中需要频繁随机访问的数据。 <a href="/design-notes/ddia/batch/#read-11-4">详解</a></li>
<li><strong>内存聚合</strong>　把每组的中间计数放在内存中直接修改。 <a href="/design-notes/ddia/batch/#read-11-4">详解</a></li>
<li><strong>基数</strong>　此处就是互不相同的网址数量。 <a href="/design-notes/ddia/batch/#read-11-4">详解</a></li>
<li><strong>外部排序</strong>　数据超过内存时分批排序，再借助磁盘归并。 <a href="/design-notes/ddia/batch/#read-11-4">详解</a></li>
<li><strong>归并</strong>　从多段已排序结果产生一个完整的有序序列。 <a href="/design-notes/ddia/batch/#read-11-4">详解</a></li>
<li><strong>GNU·Coreutils</strong>　Linux 等系统常用的一组命令行工具。 <a href="/design-notes/ddia/batch/#read-11-4">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文件、分块与对象 · 27 组</summary>
  <div><ul>
<li><strong>批处理框架</strong>　管理数据分配、执行和故障恢复的软件。 <a href="/design-notes/ddia/batch/#read-11-5">详解</a></li>
<li><strong>并行任务</strong>　分开处理部分数据、可以同时执行的工作单位。 <a href="/design-notes/ddia/batch/#read-11-5">详解</a></li>
<li><strong>分布式文件系统</strong>　让多个节点上的数据呈现为统一文件空间。 <a href="/design-notes/ddia/batch/#read-11-5">详解</a></li>
<li><strong>作业编排</strong>　把作业拆成任务并分配资源、监督执行的过程。 <a href="/design-notes/ddia/batch/#read-11-5">详解</a></li>
<li><strong>块设备</strong>　通过编号读写固定大小数据块的存储设备。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>页缓存</strong>　由操作系统留在内存中以便复用的文件内容。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>文件系统</strong>　把文件名和文件偏移映射到实际数据块的组件。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>VFS</strong>　操作系统内部统一不同文件系统访问方式的抽象层。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>ext4与XFS</strong>　常见 Linux 文件系统。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>HDFS</strong>　Hadoop 的分布式文件系统。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>JuiceFS</strong>　书中用于说明较小分块和对象后端的文件系统。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>元数据</strong>　描述文件名、大小、组成和所在位置等信息的数据。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>DataNode</strong>　HDFS 中实际保存数据块的节点。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>NameNode</strong>　HDFS 中负责文件及块映射等元数据的组件。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>FUSE</strong>　让用户空间程序实现文件系统接口的机制。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>POSIX</strong>　许多程序预期文件服务遵守的操作语义。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>NFS</strong>　通过网络提供文件访问的协议。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>NAS</strong>　通过网络供机器共享的文件存储。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>SAN</strong>　让机器通过专用网络访问共享块存储的架构。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>纠删码</strong>　为数据添加一定冗余，使丢失的部分可由其余部分恢复。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>Reed–Solomon</strong>　书中提到的一类纠删编码。 <a href="/design-notes/ddia/batch/#read-11-6">详解</a></li>
<li><strong>对象存储</strong>　按对象键上传和取回整段数据的服务。 <a href="/design-notes/ddia/batch/#read-11-7">详解</a></li>
<li><strong>对象键</strong>　在存储空间中定位一个对象的名字。 <a href="/design-notes/ddia/batch/#read-11-7">详解</a></li>
<li><strong>前缀</strong>　一批对象键共有的开头部分。 <a href="/design-notes/ddia/batch/#read-11-7">详解</a></li>
<li><strong>S3</strong>　亚马逊的对象存储服务，其接口也被许多其他服务采用。 <a href="/design-notes/ddia/batch/#read-11-7">详解</a></li>
<li><strong>存算分离</strong>　存储资源与运行作业的计算资源可以独立调整。 <a href="/design-notes/ddia/batch/#read-11-7">详解</a></li>
<li><strong>数据局部性</strong>　尽量把任务放在已经存有输入数据的位置。 <a href="/design-notes/ddia/batch/#read-11-7">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>任务编排与资源分配 · 21 组</summary>
  <div><ul>
<li><strong>任务执行器</strong>　在具体机器上启动和管理任务的组件。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>资源管理器</strong>　记录集群有何资源及其占用情况的组件。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>调度器</strong>　根据任务需求和资源情况决定去哪里执行。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>YARN</strong>　Hadoop 的集群资源管理框架。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>Kubernetes</strong>　编排容器工作负载的平台。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>NodeManager</strong>　YARN 在每台工作机器上管理执行的组件。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>kubelet</strong>　Kubernetes 中负责节点上容器运行的代理。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>cgroups</strong>　Linux 用于统计和约束一组进程资源用量的机制。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>ApplicationMaster</strong>　YARN 中处理一项应用专有协调工作的组件。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>Operator</strong>　在 Kubernetes 中实现应用特定管理逻辑的组件。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>容器镜像</strong>　将运行程序及需要的环境组织成可部署单元。 <a href="/design-notes/ddia/batch/#read-11-8">详解</a></li>
<li><strong>成组调度</strong>　一组相互依赖的任务要一起取得足够资源才开工。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>饥饿</strong>　某项工作长期等不到足够资源。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>抢占</strong>　中断已运行任务，腾出资源给其他任务。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>死锁</strong>　不同工作各占有部分资源又都在等对方让出资源。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>装箱问题</strong>　把不同大小和需求的任务安排进容量有限的机器。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>启发式方法</strong>　在难以求得最优解时快速寻找可用方案。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>FIFO</strong>　先到的作业先获得处理机会。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>DRF</strong>　主导资源公平，兼顾不同作业最紧缺的资源份额。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>配额</strong>　一个用户或作业组可以使用的资源额度。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
<li><strong>NP难</strong>　本节用来说明寻找最优任务分配在一般情形下很困难。 <a href="/design-notes/ddia/batch/#read-11-9">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>工作流与失败恢复 · 14 组</summary>
  <div><ul>
<li><strong>工作流</strong>　多项作业按输入输出关系组成的一次处理流程。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>DAG</strong>　有向无环图，箭头表示依赖且不会沿箭头回到原点。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>上游</strong>　为当前步骤提供输入的步骤。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>下游</strong>　使用当前步骤输出的后续工作。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>背压</strong>　下游处理不及，让上游减速或停下来。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>中间结果</strong>　由一道计算产生、供后面继续计算的内容。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>工作流调度器</strong>　跟踪各项作业的依赖、执行进度和失败状态。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>Airflow、Dagster与Prefect</strong>　书中用于编排数据工作流的工具。 <a href="/design-notes/ddia/batch/#read-11-10">详解</a></li>
<li><strong>竞价实例</strong>　云平台可回收、通常成本较低的计算资源。 <a href="/design-notes/ddia/batch/#read-11-11">详解</a></li>
<li><strong>任务重试</strong>　对未完成的那一份工作重新执行。 <a href="/design-notes/ddia/batch/#read-11-11">详解</a></li>
<li><strong>计算血缘</strong>　说明某份中间结果由哪些输入和步骤得来。 <a href="/design-notes/ddia/batch/#read-11-11">详解</a></li>
<li><strong>溢写</strong>　内存不够时把临时结果写到本地磁盘。 <a href="/design-notes/ddia/batch/#read-11-11">详解</a></li>
<li><strong>检查点</strong>　为恢复保存的一份阶段性状态。 <a href="/design-notes/ddia/batch/#read-11-11">详解</a></li>
<li><strong>局部重算</strong>　利用尚在的输入和中间结果，只恢复丢失的部分。 <a href="/design-notes/ddia/batch/#read-11-11">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>MapReduce 与数据流 · 20 组</summary>
  <div><ul>
<li><strong>计算模型</strong>　描述输入记录怎样变成输出的抽象。 <a href="/design-notes/ddia/batch/#read-11-12">详解</a></li>
<li><strong>执行引擎</strong>　真正安排计算、数据传输与恢复的组件。 <a href="/design-notes/ddia/batch/#read-11-12">详解</a></li>
<li><strong>编程接口</strong>　应用向引擎描述处理逻辑的方式。 <a href="/design-notes/ddia/batch/#read-11-12">详解</a></li>
<li><strong>记录</strong>　一次交给处理函数的输入单位，例如一行日志。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>输入分片</strong>　一项读取任务要负责的那部分数据。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>Mapper</strong>　从输入记录提取零个或多个键值对的函数。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>Reducer</strong>　对同一键的所有值执行汇总等处理的函数。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>键值对</strong>　由分组依据和需要计算的内容组成的二元数据。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>回调函数</strong>　使用者定义逻辑，由框架选择何时调用的函数。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>迭代器</strong>　每次提供下一项值的访问方式。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>归约</strong>　把一批相关值结合成结果。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>易并行任务</strong>　各输入可以独立处理、几乎不必相互协调的计算。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>Parquet</strong>　适合分析数据的列式文件格式。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>Avro</strong>　可以保存结构化记录和相关模式信息的格式。 <a href="/design-notes/ddia/batch/#read-11-13">详解</a></li>
<li><strong>数据流引擎</strong>　把多个计算步骤连接成执行图并共同调度的系统。 <a href="/design-notes/ddia/batch/#read-11-14">详解</a></li>
<li><strong>算子</strong>　执行筛选、映射、分组或连接等某一步工作的组件。 <a href="/design-notes/ddia/batch/#read-11-14">详解</a></li>
<li><strong>算子融合</strong>　把可以连续执行的几步放在一个任务里处理。 <a href="/design-notes/ddia/batch/#read-11-14">详解</a></li>
<li><strong>流水执行</strong>　上游已有部分结果时下游就开始工作。 <a href="/design-notes/ddia/batch/#read-11-14">详解</a></li>
<li><strong>JVM</strong>　运行 Java 等程序的虚拟机环境。 <a href="/design-notes/ddia/batch/#read-11-14">详解</a></li>
<li><strong>Dryad与Nephele</strong>　早期探索更通用数据流执行方式的系统。 <a href="/design-notes/ddia/batch/#read-11-14">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>混洗、连接与分组 · 16 组</summary>
  <div><ul>
<li><strong>混洗</strong>　让数据从原来的分布变成按目标键重新分组的过程。 <a href="/design-notes/ddia/batch/#read-11-15">详解</a></li>
<li><strong>目标分片</strong>　本条中间记录接下来要去的那组任务。 <a href="/design-notes/ddia/batch/#read-11-15">详解</a></li>
<li><strong>映射任务</strong>　读取一份输入并运行多次 mapper 的执行单元。 <a href="/design-notes/ddia/batch/#read-11-15">详解</a></li>
<li><strong>归约任务</strong>　负责一个目标分区里许多键的任务。 <a href="/design-notes/ddia/batch/#read-11-15">详解</a></li>
<li><strong>有序段</strong>　已经按键排好次序的一批本地数据。 <a href="/design-notes/ddia/batch/#read-11-15">详解</a></li>
<li><strong>归并排序</strong>　合并多份有序输入，得到共同的有序输出。 <a href="/design-notes/ddia/batch/#read-11-15">详解</a></li>
<li><strong>混洗服务</strong>　专门接收、保留或转发跨任务中间数据的服务。 <a href="/design-notes/ddia/batch/#read-11-15">详解</a></li>
<li><strong>活动事件</strong>　记录用户某次操作的事实。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>点击流</strong>　按用户活动留下的访问和点击记录。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>用户画像</strong>　保存用户出生日期等属性的数据集。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>JOIN</strong>　按共同字段把不同来源的相关记录配在一起。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>GROUP·BY</strong>　按指定字段把记录分组后分别计算。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>连接键</strong>　用来判断两边记录能否匹配的属性。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>排序合并连接</strong>　先把相关记录按连接键聚齐和排序，再顺序配对。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>二次排序</strong>　主分组键相同的记录再按另一项规则排列。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
<li><strong>年龄分布</strong>　各个年龄段分别有多少人的统计结果。 <a href="/design-notes/ddia/batch/#read-11-16">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>查询、数据框与管道 · 23 组</summary>
  <div><ul>
<li><strong>声明式查询</strong>　描述希望得到什么结果，由引擎选择执行方法。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>关系算子</strong>　处理表的筛选、连接和聚合等步骤。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>Hive与Trino</strong>　可对大规模数据执行 SQL 的工具。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>Pig</strong>　用逐步组合关系操作来表达数据处理流程的语言。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>Morel</strong>　受 Pig 影响的一种查询语言。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>JMESPath与JsonPath</strong>　面向 JSON 结构的查询表达方式。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>Gremlin</strong>　用于图遍历和图查询的语言。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>云数据仓库</strong>　在云环境运行、面向分析查询的数据系统。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>PageRank</strong>　需要反复更新图中节点分值的算法。 <a href="/design-notes/ddia/batch/#read-11-17">详解</a></li>
<li><strong>数据框</strong>　让程序用带列名的表格对象组织一连串数据变换。 <a href="/design-notes/ddia/batch/#read-11-18">详解</a></li>
<li><strong>客户端计算</strong>　在提交作业的一侧直接完成计算。 <a href="/design-notes/ddia/batch/#read-11-18">详解</a></li>
<li><strong>服务端计算</strong>　由远端执行引擎完成大规模工作。 <a href="/design-notes/ddia/batch/#read-11-18">详解</a></li>
<li><strong>Apache·Arrow</strong>　可让不同程序共享列式内存数据的一套格式。 <a href="/design-notes/ddia/batch/#read-11-18">详解</a></li>
<li><strong>Daft</strong>　支持程序化数据框和多种执行位置的处理框架。 <a href="/design-notes/ddia/batch/#read-11-18">详解</a></li>
<li><strong>批次运行</strong>　每次针对确定范围完成一轮工作。 <a href="/design-notes/ddia/batch/#read-11-19">详解</a></li>
<li><strong>周期计算</strong>　按固定业务周期重复生成结果。 <a href="/design-notes/ddia/batch/#read-11-19">详解</a></li>
<li><strong>ELT</strong>　先把抽取的数据加载到目的地，再在目的地做变换。 <a href="/design-notes/ddia/batch/#read-11-20">详解</a></li>
<li><strong>数据管道</strong>　从获取原始数据到形成可用结果的多个处理步骤。 <a href="/design-notes/ddia/batch/#read-11-20">详解</a></li>
<li><strong>数据源</strong>　提供输入记录的系统。 <a href="/design-notes/ddia/batch/#read-11-20">详解</a></li>
<li><strong>数据接收端</strong>　保存输出的目标位置。 <a href="/design-notes/ddia/batch/#read-11-20">详解</a></li>
<li><strong>数据网格</strong>　强调由了解数据的业务团队参与提供数据。 <a href="/design-notes/ddia/batch/#read-11-20">详解</a></li>
<li><strong>数据契约</strong>　让生产者和使用者明确所提供数据的约定。 <a href="/design-notes/ddia/batch/#read-11-20">详解</a></li>
<li><strong>数据编织</strong>　借助统一工具和元数据帮助跨来源管理与使用数据。 <a href="/design-notes/ddia/batch/#read-11-20">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分析与机器学习 · 18 组</summary>
  <div><ul>
<li><strong>数据湖仓</strong>　将文件存储中的大量数据与仓库式分析管理结合。 <a href="/design-notes/ddia/batch/#read-11-21">详解</a></li>
<li><strong>OLAP</strong>　面向扫描、分组和汇总的分析处理。 <a href="/design-notes/ddia/batch/#read-11-21">详解</a></li>
<li><strong>预聚合</strong>　提前计算常见维度的汇总值。 <a href="/design-notes/ddia/batch/#read-11-21">详解</a></li>
<li><strong>即席查询</strong>　为临时提出的具体问题执行查询。 <a href="/design-notes/ddia/batch/#read-11-21">详解</a></li>
<li><strong>数据集市</strong>　面向某类使用者或问题预先整理的数据集合。 <a href="/design-notes/ddia/batch/#read-11-21">详解</a></li>
<li><strong>多维数据集</strong>　按若干维度保存汇总结果的结构。 <a href="/design-notes/ddia/batch/#read-11-21">详解</a></li>
<li><strong>BI工具</strong>　把分析结果做成图表、报表和交互查询的工具。 <a href="/design-notes/ddia/batch/#read-11-21">详解</a></li>
<li><strong>特征工程</strong>　从原始记录产生模型可以使用的输入。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>训练</strong>　用数据调整模型参数的过程。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>模型权重</strong>　训练后供实际计算使用的参数。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>批量推理</strong>　用已有模型对一组输入集中生成预测。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>BSP</strong>　批量同步并行，让许多计算单元按轮次并行并在轮次间同步。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>Pregel</strong>　Google 提出的一种图处理模型。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>分词</strong>　把文本拆成模型处理的基本单元。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>嵌入</strong>　把输入表示成可供模型计算的向量。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>微调</strong>　以已有模型为起点继续训练以适应任务。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>Ray</strong>　可组织分布式计算和机器学习工作的一套工具。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
<li><strong>交互式笔记本</strong>　在同一文档中交替运行代码、查看结果并保留说明的环境。 <a href="/design-notes/ddia/batch/#read-11-22">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>结果发布与批量加载 · 8 组</summary>
  <div><ul>
<li><strong>外部副作用</strong>　任务直接改变了框架不能统一撤回的外部状态。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
<li><strong>批量导入</strong>　把准备好的大批数据或存储文件集中装入目标系统。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
<li><strong>原子切换</strong>　从完整旧版一次切换到完整新版。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
<li><strong>流缓冲</strong>　在生产与消费之间持久接住大批量连续写入。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
<li><strong>DMZ</strong>　在两个网络环境间设置的隔离区域。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
<li><strong>SST文件</strong>　已按键组织好的有序存储文件。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
<li><strong>混合加载</strong>　结合整体版本切换与日常增量更新。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
<li><strong>Venice</strong>　本节用于说明整批更新与增量服务结合的系统。 <a href="/design-notes/ddia/batch/#read-11-23">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:1">文献 1</a></strong>　Nathan Marz · How to Beat the CAP Theorem</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:2">文献 2</a></strong>　Molly Bartlett Dishman and Martin Fowler · Agile Architecture</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:3">文献 3</a></strong>　Jeffrey Dean and Sanjay Ghemawat · MapReduce: Simplified Data Processing on Large Clusters</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:4">文献 4</a></strong>　Shivnath Babu and Herodotos Herodotou · Massively Parallel Databases and MapReduce Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:5">文献 5</a></strong>　David J. DeWitt and Michael Stonebraker · MapReduce: A Major Step Backwards</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:6">文献 6</a></strong>　Henry Robinson · The Elephant Was a Trojan Horse: On the Death of Map-Reduce at Google</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:7">文献 7</a></strong>　Urs Hölzle · R.I.P. MapReduce. After having served us well since 2003, today we removed the remaining internal codebase for good</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:8">文献 8</a></strong>　Adam Drake · Command-Line Tools Can Be 235x Faster than Your Hadoop Cluster</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:9">文献 9</a></strong>　sort: Sort text files</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:10">文献 10</a></strong>　Michael Ovsiannikov, Silvius Rus, Damian Reeves, Paul Sutter, Sriram Rao, and Jim Kelly · The Quantcast File System</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:11">文献 11</a></strong>　Andrew Wang, Zhe Zhang, Kai Zheng, Uma Maheswara G., and Vinayakumar B · Introduction to HDFS Erasure Coding in Apache Hadoop</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:12">文献 12</a></strong>　Andy Warfield · Building and operating a pretty big storage system called S3</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:13">文献 13</a></strong>　Vinod Kumar Vavilapalli et al. · Apache Hadoop YARN: Yet Another Resource Negotiator</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:14">文献 14</a></strong>　Richard M. Karp · Reducibility Among Combinatorial Problems</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:15">文献 15</a></strong>　J. D. Ullman · NP-Complete Scheduling Problems</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:16">文献 16</a></strong>　Gilad David Maayan · The complete guide to spot instances on AWS, Azure and GCP</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:17">文献 17</a></strong>　Abhishek Verma, Luis Pedrosa, Madhukar Korupolu, David Oppenheimer, Eric Tune, and John Wilkes · Large-Scale Cluster Management at Google with Borg</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:18">文献 18</a></strong>　Matei Zaharia, Mosharaf Chowdhury, Tathagata Das, Ankur Dave, Justin Ma, Murphy McCauley, Michael J. Franklin, Scott Shenker, and Ion Stoica · Resilient Distributed Datasets: A Fault-Tolerant Abstraction for In-Memory Cluster Computing</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:19">文献 19</a></strong>　Paris Carbone, Stephan Ewen, Seif Haridi, Asterios Katsifodimos, Volker Markl, and Kostas Tzoumas · Apache Flink™: Stream and Batch Processing in a Single Engine</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:20">文献 20</a></strong>　Mark Grover, Ted Malaska, Jonathan Seidman, and Gwen Shapira · Hadoop Application Architectures</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:21">文献 21</a></strong>　Jules S. Damji, Brooke Wenig, Tathagata Das, and Denny Lee · Learning Spark, 2nd Edition</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:22">文献 22</a></strong>　Michael Isard, Mihai Budiu, Yuan Yu, Andrew Birrell, and Dennis Fetterly · Dryad: Distributed Data-Parallel Programs from Sequential Building Blocks</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:23">文献 23</a></strong>　Daniel Warneke and Odej Kao · Nephele: Efficient Parallel Data Processing in the Cloud</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:24">文献 24</a></strong>　Hossein Ahmadi · In-memory query execution in Google BigQuery</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:25">文献 25</a></strong>　Tom White · Hadoop: The Definitive Guide</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:26">文献 26</a></strong>　Fabian Hüske · Peeking into Apache Flink’s Engine Room</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:27">文献 27</a></strong>　Mostafa Mokhtar · Hive 0.14 Cost Based Optimizer (CBO) Technical Overview</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:28">文献 28</a></strong>　Michael Armbrust, Reynold S. Xin, Cheng Lian, Yin Huai, Davies Liu, Joseph K. Bradley, Xiangrui Meng, Tomer Kaftan, Michael J. Franklin, Ali Ghodsi, and Matei Zaharia · Spark SQL: Relational Data Processing in Spark</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:29">文献 29</a></strong>　Kaya Kupferschmidt · Spark vs Pandas, part 2 – Spark</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:30">文献 30</a></strong>　Ammar Chalifah · Tracking payments at scale</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–45</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:31">文献 31</a></strong>　Nafi Ahmet Turgut, Hamza Akyıldız, Hasan Burak Yel, Mehmet İkbal Özmen, Mutlu Polatcan, Pinar Baki, and Esra Kayabali · Demand forecasting at Getir built with Amazon Forecast</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:32">文献 32</a></strong>　Jason (Siyu) Zhu · Enhancing homepage feed relevance by harnessing the power of large corpus sparse ID embeddings</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:33">文献 33</a></strong>　Avery Ching, Sital Kedia, and Shuojie Wang · Apache Spark @Scale: A 60 TB+ production use case</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:34">文献 34</a></strong>　Edward Kim · How ACH works: A developer perspective — Part 1</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:35">文献 35</a></strong>　Zhamak Dehghani · How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:36">文献 36</a></strong>　Chris Riccomini · What the Heck is a Data Mesh?!</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:37">文献 37</a></strong>　Chad Sanderson, Mark Freeman, B. E. Schmidt · Data Contracts</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:38">文献 38</a></strong>　Daniel Abadi · Data Fabric vs. Data Mesh: What’s the Difference?</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:39">文献 39</a></strong>　Michael Armbrust, Ali Ghodsi, Reynold Xin, and Matei Zaharia · Lakehouse: A New Generation of Open Platforms that Unify Data Warehousing and Advanced Analytics</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:40">文献 40</a></strong>　Leslie G. Valiant · A Bridging Model for Parallel Computation</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:41">文献 41</a></strong>　Stephan Ewen, Kostas Tzoumas, Moritz Kaufmann, and Volker Markl · Spinning Fast Iterative Data Flows</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:42">文献 42</a></strong>　Grzegorz Malewicz, Matthew H. Austern, Aart J. C. Bik, James C. Dehnert, Ilan Horn, Naty Leiser, and Grzegorz Czajkowski · Pregel: A System for Large-Scale Graph Processing</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:43">文献 43</a></strong>　Richard MacManus · OpenAI Chats about Scaling LLMs at Anyscale’s Ray Summit</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:44">文献 44</a></strong>　Jay Kreps · Why Local State is a Fundamental Primitive in Stream Processing</li>
<li><strong><a href="https://ddia.vonng.com/ch11/#fn:45">文献 45</a></strong>　Félix GV · Open Sourcing Venice – LinkedIn’s Derived Data Platform</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

要找出一天访问量最高的五个页面，先得把同一网址的请求数清，再按次数排名。日志放到几千台机器后，算法仍要回答同一个问题，代价却可能集中在搬运记录、等待资源和失败重算上。批处理把输入固定下来、另外生成输出，因此可以重跑，也可以保留旧版。最后还要决定怎样把整批结果交给在线系统，避免用户看到只更新了一半的数据。

**从一条访问日志追到最终排名**

| 这一步想得到什么 | 单机工具 | 分布式处理中的对应动作 |
| --- | --- | --- |
| 请求的网址 | awk 取第七列 | mapper 从每条输入提取键 |
| 同一网址的全部请求 | 第一次 sort 把相同值放在一起 | 混洗把同键记录发往同一处理任务 |
| 每个网址各有多少次 | uniq -c | reducer 按键汇总 |
| 次数最多的五项 | 按数值逆序，再取前五行 | 把计数结果交给下一轮排序和筛选 |

## 三、按原文顺序梳理的 301 个知识点 {#study-points}

### 导言 {#read-11-0}

[回看原文 · 导言](https://ddia.vonng.com/ch11/)
{.study-source}

1. *背景* **章首引题**　看一种设计能否在其他人反复试验时仍然成立。
2. *支撑* **请求路径**　在线 API 往往按单个请求计算响应时间。
3. *支撑* **批作业路径**　交给作业一批数据，完成后再取计算结果。
4. *支撑* **典型输入**　文件、数据库快照和训练数据都能形成批次。
5. *核心* **不可变约定**　处理程序只读原输入，把结果放到新的位置。
6. *支撑* **可重做**　输入和代码仍在就可以重新生成衍生结果。
7. *支撑* **修复程序**　把错误代码改回后重跑，能恢复本应生成的输出。
8. *支撑* **直接切回**　若保留上一次完成的输出，还能重新指向那一版。
9. *支撑* **与在线修改的差别**　已经原地写坏的业务数据通常不会因回退应用代码而复原。
10. *支撑* **实验价值**　同一组文件允许不同程序分别尝试新的计算。
11. *支撑* **失败影响**　一次实验失败时可以放弃它的独立结果。
12. *支撑* **等待成本**　上游整项作业未完成，下游可能还不能使用它。
13. *核心* **全量成本**　输入只变一个字节也可能需要重算整个数据集。
14. *支撑* **时长范围**　一次作业可以持续几分钟、几小时甚至几天。
15. *支撑* **触发方式**　可以固定每天运行一次，也可以按需执行。
16. *支撑* **衡量方式**　处理大规模数据时尤其看单位时间能完成多少工作。
17. *支撑* **流的区别**　流程序处理完现有数据后继续等待后面的输入。
18. *支撑* **数据集成**　跨系统抽取和转换是批处理的重要用途。
19. *背景* **历史**　2004 年 Google 的 MapReduce 论文推动了这条处理路线。
20. *背景* **开源实践**　Hadoop 将相关思路带到更多集群。
21. *支撑* **框架演进**　Spark 和 Flink 保留分片并行思路，同时改进缓存和执行。
22. *支撑* **调度演进**　从早期 Oozie、Azkaban 到 Airflow 等工具，作业依赖需要统一管理。
23. *支撑* **存储演进**　分布式文件系统、对象存储和云数仓都可承载批数据。

### 使用 Unix 工具的批处理 {#read-11-1}

[回看原文 · 使用 Unix 工具的批处理](https://ddia.vonng.com/ch11/#sec_batch_unix)
{.study-source}

24. *支撑* **记录粒度**　一行对应一次请求，后续统计要先决定一行算什么。
25. *支撑* **时刻**　原文样本发生在 UTC 2025 年 6 月 27 日 17 时 55 分 11 秒。
26. *支撑* **来源**　客户端地址是 216.58.210.78。
27. *支撑* **身份**　日志中用户位置的短横线表示没有已认证用户名。
28. *支撑* **目标**　所请求的资源路径是 /css/typography.css。
29. *支撑* **状态**　200 表示服务器成功处理请求。
30. *支撑* **响应大小**　这一行记录了 3,377 字节。
31. *支撑* **客户端**　浏览器信息中可以看到 Chrome 137。
32. *核心* **统计口径**　静态资源同样产生请求，因此需要判断排行榜要不要纳入它们。
33. *背景* **工业用途**　广告与支付系统同样需要处理大规模事件日志。

### 简单日志分析 {#read-11-2}

[回看原文 · 简单日志分析](https://ddia.vonng.com/ch11/#sec_batch_log_analysis)
{.study-source}

34. *支撑* **目标**　从整个日志中找出被请求次数最多的五个目标。
35. *支撑* **第一步**　用 cat 读取访问日志。
36. *支撑* **输入替代**　也可直接把日志文件名交给 awk。
37. *支撑* **第二步**　awk 默认按连续空白分字段。
38. *支撑* **字段选择**　对样本格式第七个字段正好对应请求目标。
39. *支撑* **第三步**　第一次 sort 按目标文本排序。
40. *支撑* **排序作用**　原来相隔很远的同一路径现在挨在一起。
41. *核心* **第四步**　uniq -c 把连续相同行缩成一行，把出现次数写到前面。
42. *支撑* **相邻要求**　如果没有先按网址聚在一起，同一个网址会被数成几组。
43. *支撑* **第五步**　第二次排序把行首计数当数字比较。
44. *支撑* **方向**　-r 让请求最多的排在前面。
45. *支撑* **第六步**　head -n 5 只取前五项。
46. *支撑* **读输出**　样本中 /favicon.ico 共 4,189 次，排第一。
47. *支撑* **第五项**　样式表 /css/typography.css 有 915 次也在榜上。
48. *支撑* **过滤变体**　可以在提取时排除以 .css 结尾的目标。
49. *支撑* **更换问题**　取第一个字段就能把计数对象改为客户端 IP。
50. *背景* **工具扩展**　sed、grep、xargs 等也可以参与组合。

### 命令链与自定义程序 {#read-11-3}

[回看原文 · 命令链与自定义程序](https://ddia.vonng.com/ch11/#sec_batch_custom_program)
{.study-source}

51. *支撑* **程序方案**　用 Python 的映射保存网址到次数的对应关系。
52. *支撑* **逐行输入**　每次只处理一个请求。
53. *核心* **编号区别**　awk 的第七项在从零计数的 Python 数组中下标为 6。
54. *支撑* **累加动作**　第一次出现时从零加到一，之后只更新原计数。
55. *支撑* **最终排序**　所有行处理完毕后根据计数排序。
56. *支撑* **输出范围**　只输出排名最靠前的五对网址和计数。
57. *支撑* **计算差别**　散列表在读入时已经按键聚合，不必先把全部行按网址排序。

### 排序与内存聚合 {#read-11-4}

[回看原文 · 排序与内存聚合](https://ddia.vonng.com/ch11/#id275)
{.study-source}

58. *支撑* **决定变量**　同样大小的日志，重复模式不同就可能适合不同算法。
59. *核心* **散列表空间**　计数表大小主要随不同网址数增长。
60. *支撑* **重复案例**　同一个网址出现一百万次，仍然只需一个键和一个计数。
61. *背景* **量级**　判断时可先看全部不同网址及计数能否放进约 1 GB 内存。
62. *支撑* **内存充足时**　直接查表可省掉一次对所有原始记录的排序。
63. *支撑* **高基数情况**　不同键多到装不下时，反复随机访问会变得昂贵。
64. *支撑* **外排办法**　把能放进内存的一批行排好后写成有序段。
65. *支撑* **最终合并**　顺序读出有序段并逐步合并。
66. *支撑* **流式计数**　输入已经按键排列时，计数器只要记当前键和累计次数。
67. *背景* **工程优化**　GNU sort 等成熟工具能使用多核和磁盘处理大文件。

### 分布式系统中的批处理 {#read-11-5}

[回看原文 · 分布式系统中的批处理](https://ddia.vonng.com/ch11/#sec_batch_distributed)
{.study-source}

68. *支撑* **单机边界**　Unix 工具可处理很大文件，但处理器、磁盘和可用时间仍有上限。
69. *支撑* **扩展存储**　数据分布在多台机器时需要一致的读取入口。
70. *支撑* **扩展计算**　要把工作分到多个 CPU 和多台机器。
71. *支撑* **统一管理**　还要处理多项作业争资源及个别机器失效。
72. *核心* **分工**　存储层负责找到数据，编排层负责找到能运行任务的地方。

### 分布式文件系统 {#read-11-6}

[回看原文 · 分布式文件系统](https://ddia.vonng.com/ch11/#sec_batch_dfs)
{.study-source}

73. *支撑* **本地层次**　存储设备按块读写。
74. *支撑* **缓存角色**　内存中的页缓存能避免重复访问底层设备。
75. *支撑* **文件抽象**　操作系统记录某个文件由哪些块组成。
76. *支撑* **统一入口**　VFS 使应用可通过相似接口使用多种实际文件系统。
77. *核心* **分布式延伸**　文件依旧拆块，块却可以在不同节点上。
78. *支撑* **块大小比较**　ext4 例子是 4,096 字节，JuiceFS 例子是 4 MB，HDFS 默认 128 MB。
79. *支撑* **元数据比例**　同样一个 PB 级数据集，块越大要维护的块条目越少。
80. *支撑* **寻道比例**　每次定位后连续传输更多内容，定位开销占比下降。
81. *核心* **算例**　900 MB 按 128 MB 切，先得到七个完整块。
82. *支撑* **尾块**　七乘 128 是 896，剩余 4 MB 形成第八块。
83. *支撑* **空间解释**　第八块不一定要在底层占满一个 128 MB 文件。
84. *支撑* **数据节点**　各机器上的存储进程保存并提供具体块内容。
85. *支撑* **接口差别**　HDFS 客户端有专门接口，其他实现也可借现有对象存储保存数据。
86. *支撑* **元数据节点**　要有服务记录文件和存放位置的映射。
87. *背景* **系统实例**　Hadoop 使用 NameNode，其他实现也可能把元数据放进专门数据库。
88. *支撑* **兼容途径**　提供 FUSE 或 NFS 接口能够让现有应用按文件路径访问。
89. *支撑* **架构区分**　无共享架构由普通联网节点共同存储块，NAS 或 SAN 则强调共享存储设备。
90. *支撑* **故障应对**　使用多台机器保存冗余信息来覆盖机器和磁盘故障。
91. *支撑* **局部性收益**　多个副本还让调度器能在多台有输入的机器中选择。
92. *支撑* **空间选择**　可复制整块，也可采用纠删码等办法降低冗余占用。

### 对象存储 {#read-11-7}

[回看原文 · 对象存储](https://ddia.vonng.com/ch11/#id277)
{.study-source}

93. *背景* **实现例子**　除 S3 外还有 Google Cloud Storage、Azure Blob 与 Swift。
94. *支撑* **接口选择**　程序可直接使用对象 API，也可通过文件系统适配层访问。
95. *支撑* **寻址对象**　整个对象有一个键，键里可以含斜杠和日期。
96. *支撑* **层次外观**　名字看起来像文件路径，不意味着底层一定存在逐级目录。
97. *支撑* **前缀列举**　具有共同开头的一批键可用于组织某天或某月的数据。
98. *支撑* **更新方式**　通常要考虑对象整体替换与文件原地修改的区别。
99. *支撑* **例外**　部分服务还提供追加等扩展能力。
100. *支撑* **规模取向**　对象和分布式文件系统传统上适合 MB 到 GB 量级的大块读取。
101. *支撑* **键值比较**　普通键值数据库更常针对 KB 级值和频繁低延迟读写优化。
102. *支撑* **服务变化**　S3 Express One Zone 等也在扩展小对象频繁访问能力。
103. *核心* **部署差异**　HDFS 可把工作调到本地数据旁，远程对象存储则便于按需要单独分配计算资源。

### 分布式作业编排 {#read-11-8}

[回看原文 · 分布式作业编排](https://ddia.vonng.com/ch11/#id278)
{.study-source}

104. *支撑* **作业描述**　编排系统首先要明确要执行的任务及数量。
105. *支撑* **资源请求**　说明每个任务需要的 CPU、内存和可能的 GPU。
106. *支撑* **任务身份**　提供作业标识以跟踪进度和输出。
107. *支撑* **数据位置**　标明输入输出和访问所需的授权。
108. *支撑* **执行环境**　需要知道实际程序、依赖及运行方式。
109. *核心* **执行器职责**　接收分配结果，在本机开始或停止工作。
110. *支撑* **运行限制**　可利用 cgroups 控制任务占用，减少相互干扰。
111. *支撑* **资源视图**　Resource Manager 汇集哪些节点可用、还有多少资源。
112. *支撑* **协调状态**　资源管理本身也可能依赖可恢复的协调服务。
113. *核心* **放置决策**　调度器必须把任务的多项需求和具体机器匹配。
114. *支撑* **约束例子**　集群有空 CPU 并不代表相同机器上有需要的 GPU。
115. *支撑* **分层决策**　有些需求只有应用自身知道，通用调度器不能独立决定。
116. *背景* **例子**　按查询流量扩大读副本数可借应用专用的调度逻辑。

### 资源分配 {#read-11-9}

[回看原文 · 资源分配](https://ddia.vonng.com/ch11/#id279)
{.study-source}

117. *核心* **调度目标**　利用率和公平性不总能同时最好。
118. *支撑* **供给**　五台节点合计 160 个可用 CPU 核。
119. *支撑* **需求**　两项作业各想用 100 核，总需求 200。
120. *支撑* **平均分配**　各先跑 80 个任务，两项都还有 20 个待执行。
121. *支撑* **分批补齐**　有任务结束后用释放的核继续做剩余部分。
122. *核心* **成组路线**　第一项先拿齐 100 个核。
123. *支撑* **闲置算例**　此时还余 60 个核，不够让另一个百核组整体启动。
124. *支撑* **适用前提**　能独立完成的任务与必须相互通信的任务需要不同放置策略。
125. *支撑* **慢慢预留**　把空闲核留下等凑齐会降低当前利用率。
126. *支撑* **相互预留**　两个作业各拿走一部分又都无法开工时可能死锁。
127. *支撑* **完全不留**　其他小作业可能不断拿走刚空出来的核。
128. *支撑* **饥饿结果**　需要一次凑齐大量资源的作业可能长期无法启动。
129. *支撑* **抢占方案**　停止一些运行中任务可以给等待者腾空间。
130. *支撑* **抢占代价**　已经完成但尚未保存的工作可能要重做。
131. *支撑* **求解困难**　多种资源与放置约束让精确最优化变得困难。
132. *支撑* **工程办法**　FIFO、DRF、优先级、配额和装箱策略反映不同目标。

### 工作流调度 {#read-11-10}

[回看原文 · 工作流调度](https://ddia.vonng.com/ch11/#sec_batch_workflows)
{.study-source}

133. *支撑* **依赖表示**　用节点表示作业，箭头从产出者指向使用者。
134. *支撑* **启动条件**　需要多个输入时，先确定各个上游都已经成功产生结果。
135. *支撑* **独立部分**　没有相互依赖的分支可以并行推进。
136. *支撑* **作业边界**　数据常通过文件或对象交接，任务之间不必一直同时存活。
137. *支撑* **异构组合**　一项作业可以用 Spark 写文件，另一项由 Python 或 Trino 继续。
138. *支撑* **Unix对照**　小缓冲区的管道要求上下游在一段时间内共同运行。
139. *支撑* **管道背压**　缓冲已满，生产者必须等消费者取走内容。
140. *支撑* **批次差异**　落盘交接的作业可以隔很久再启动下游，却要保留中间数据。
141. *核心* **调度分工**　单作业调度器决定怎样完成本作业，工作流调度器管理多项作业何时开始和重试。
142. *背景* **规模**　原文指出常见数据管道可能包含 50 至 100 项作业。
143. *支撑* **组织依赖**　多团队共用彼此输出时，一处故障会影响别人的下游计划。

### 故障处理 {#read-11-11}

[回看原文 · 故障处理](https://ddia.vonng.com/ch11/#id281)
{.study-source}

144. *支撑* **大规模影响**　运行几小时又横跨许多机器时，碰到个别故障的可能性增加。
145. *支撑* **资源回收**　竞价或可抢占机器可能在任务完成前被收回。
146. *核心* **清理步骤**　放弃失败尝试留下的非完整输出。
147. *支撑* **转移执行**　在其他可用机器上重新运行该任务。
148. *支撑* **粒度收益**　一个并行任务失败不应强迫整批从头再来。
149. *支撑* **依赖难点**　如果后继任务已经使用了丢失的中间数据，就要找回相应部分。
150. *支撑* **MapReduce办法**　作业交接时先把中间结果可靠存入分布式文件系统。
151. *支撑* **代价**　完整写回会多次读写和复制大量数据。
152. *支撑* **Spark办法**　优先留内存，必要时溢写本地磁盘。
153. *支撑* **恢复依据**　Spark 追踪怎样算出这些结果，丢失时可以重算。
154. *支撑* **Flink办法**　用阶段性的任务状态快照为恢复提供起点。
155. *核心* **条件**　原输入仍在且重新执行不会制造新的外部影响，局部重试才容易处理。

### 批处理模型 {#read-11-12}

[回看原文 · 批处理模型](https://ddia.vonng.com/ch11/#id431)
{.study-source}

156. *支撑* **层级转换**　从怎样分机器转到每台机器上究竟算什么。
157. *支撑* **两条路线**　MapReduce 有固定的处理顺序，数据流引擎允许连接更多算子。
158. *核心* **接口区别**　同一个引擎可以同时接受 SQL、数据框和底层回调。
159. *支撑* **学习价值**　MapReduce 虽逐渐被替代，仍能清楚展示分组和数据搬运。

### MapReduce {#read-11-13}

[回看原文 · MapReduce](https://ddia.vonng.com/ch11/#sec_batch_mapreduce)
{.study-source}

160. *支撑* **输入材料**　可以是 HDFS 文件或对象存储中的数据。
161. *支撑* **划记录**　文本日志常按行切，结构化文件由相应格式解析器读出记录。
162. *支撑* **第一步**　框架对每条输入调用映射函数。
163. *支撑* **映射自由**　可以发出多个结果，也可以过滤本条并不输出。
164. *支撑* **日志映射**　把访问路径当作键，把一次访问作为待累计的贡献。
165. *支撑* **第二步**　框架按输出键重新分配并组织中间记录。
166. *核心* **第三步**　同一网址的所有值交到同一个归约调用中。
167. *支撑* **第四步**　归约结果写成输出文件。
168. *支撑* **归约输入**　一次拿到一个键及其对应值的迭代器。
169. *支撑* **归约输出**　程序可计算次数、选择需要的字段或写出多条结果。
170. *支撑* **分工**　开发者编写 mapper 和 reducer，数据分配由框架负责。
171. *支撑* **排名问题**　获得每个网址的计数后，还没有按访问次数排序。
172. *支撑* **多轮办法**　把第一项作业的结果作为第二项作业输入，改用计数作为排序依据。
173. *支撑* **单条并行**　映射阶段通常不需要知道其他输入记录。
174. *支撑* **重组必要**　归约所需的同键数据可能原来散落在许多文件里。
175. *背景* **函数背景**　模型沿用了函数式编程中 map、reduce 等操作的名字。

### 数据流引擎 {#read-11-14}

[回看原文 · 数据流引擎](https://ddia.vonng.com/ch11/#sec_batch_dataflow)
{.study-source}

176. *支撑* **动机**　一串固定的 map 和 reduce 阶段会强制做一些本来不需要的工作。
177. *支撑* **图的表达**　Spark、Flink 等可把不同种类算子直接连接起来。
178. *支撑* **高层入口**　连接与分组不用都手工翻成底层回调。
179. *核心* **避免排序**　只有确实需要重排时才支付相关代价。
180. *支撑* **相邻算子**　map 和 filter 等不改变分片的步骤可以合并。
181. *支撑* **减少复制**　合并后中间记录不必来回传递。
182. *支撑* **全局视图**　事先知道依赖能帮助调度器选择执行地点。
183. *支撑* **同机机会**　把生产者和消费者放到同一台机器，可以通过本地缓冲传递。
184. *支撑* **中间状态**　用内存或本地磁盘替代重复写远程多副本文件。
185. *支撑* **提前启动**　下游输入一旦足够就能开始，不必处处设置整阶段屏障。
186. *支撑* **进程复用**　新算子可复用现有进程，减少每次启动 JVM 的开销。
187. *支撑* **表达能力**　仍可以完成原来用多项 MapReduce 作业表达的计算。

### 混洗数据 {#read-11-15}

[回看原文 · 混洗数据](https://ddia.vonng.com/ch11/#sec_shuffle)
{.study-source}

188. *支撑* **规模原因**　数据量可以大到单机无法处理，重排只靠本地 sort 不够。
189. *核心* **混洗含义**　数据按下一步需要的键搬运，相同的键必须送到同一组。
190. *支撑* **[图 11-1](https://ddia.vonng.com/ch11/#fig_batch_mapreduce) · 三进三出**　输入有 m1、m2、m3，输出由 r1、r2、r3 负责。
191. *支撑* **映射数量**　由输入分片数量决定各自要启动的任务。
192. *支撑* **归约数量**　可由作业配置，未必等于映射数量。
193. *支撑* **关键要求**　两个 mapper 输出相同键时必须选择同一个目标 reducer。
194. *支撑* **本地拆分**　每个 mapper 为不同 reducer 准备各自的中间文件。
195. *支撑* **沿一条线读**　m1 发往 r2 的那份，只含第一个输入中由第二个输出分区负责的键。
196. *支撑* **沿一列读**　r2 还要取 m2 和 m3 中属于自己的那部分。
197. *支撑* **本地排序**　每一段在发往后继任务前按键排好。
198. *支撑* **跨机拉取**　reducer 从各个已完成 mapper 取得属于自己的段。
199. *核心* **归并动作**　把多段有序记录合并，同键记录最终相邻。
200. *支撑* **按键回调**　每个键只触发一次 reducer 调用，可逐个取得该组所有值。
201. *支撑* **准备下一组**　完成本组后继续处理分配到该任务的其他键。
202. *支撑* **写输出**　每个 reduce 任务顺序写入自己的结果文件。
203. *支撑* **结果分片**　三个输出文件共同组成结果集。
204. *支撑* **现代改进**　一些引擎尽量将中间数据留在内存或专门服务中。
205. *支撑* **恢复益处**　复制混洗数据还可减少失败时重新运行上游的需要。

### JOIN 与 GROUP BY {#read-11-16}

[回看原文 · JOIN 与 GROUP BY](https://ddia.vonng.com/ch11/#sec_batch_join)
{.study-source}

206. *支撑* **[图 11-2](https://ddia.vonng.com/ch11/#fig_batch_join_example) · 左侧来源**　访问记录有用户 ID、网址和事件信息。
207. *支撑* **右侧来源**　用户画像通过用户 ID 找到出生日期。
208. *支撑* **业务问题**　希望知道每个网址的访问者年龄分布。
209. *支撑* **缺口**　活动日志单独不足以给出出生日期。
210. *核心* **第一次选键**　两类输入都以用户 ID 发出中间记录。
211. *支撑* **标明来源**　归约时要分清手里的值是画像还是访问事件。
212. *支撑* **[图 11-3](https://ddia.vonng.com/ch11/#fig_batch_join_reduce) · 按用户归并**　同一个人的画像和所有页面访问都到达相同处理任务。
213. *支撑* **二次排序**　让画像先到，同一用户的活动再按时间顺序出现。
214. *支撑* **局部保存**　reducer 读第一条时先把出生日期记在本地。
215. *支撑* **逐条处理**　后续每次访问都能配上这个生日。
216. *支撑* **输出格式**　这一轮得到访问网址与访问者出生信息。
217. *核心* **第二次选键**　下一项作业改用网址分组，让不同用户对同一页面的访问相遇。
218. *支撑* **归约统计**　在每个网址的组内统计年龄分布。
219. *支撑* **分组共性**　两轮都靠把同键记录聚齐，但第一轮补充属性，第二轮计算汇总。

### 查询语言 {#read-11-17}

[回看原文 · 查询语言](https://ddia.vonng.com/ch11/#sec_batch_query_lanauges)
{.study-source}

220. *支撑* **抽象需求**　规模很大时手写所有底层步骤费力，也妨碍引擎选择更好的计划。
221. *支撑* **SQL优势**　关系查询可以直接表达很多连接、分组和转换。
222. *支撑* **生态优势**　已有大量分析工具、用户和 ETL 软件熟悉这种语言。
223. *支撑* **共同接口**　Hive、Trino、Spark、Flink 等都提供 SQL 相关能力。
224. *支撑* **逐步表达**　Pig 和数据框让使用者把复杂变换拆成若干步。
225. *支撑* **特定数据**　JSON 路径和图遍历可用各自的语言。
226. *背景* **过去差别**　传统数仓侧重专用设施上的 SQL，早期分布式批框架强调可编程性。
227. *支撑* **趋同之一**　批框架支持 SQL、Parquet 和优化的列式执行。
228. *支撑* **趋同之二**　云数仓扩大处理能力，也提供程序化接口。
229. *背景* **产品例子**　BigQuery DataFrames 和 Snowpark 让程序与仓库查询结合。
230. *核心* **表达边界**　反复迭代的图算法、复杂训练和非关系型多模态数据未必适合 SQL。
231. *支撑* **布局边界**　逐行定制计算也不总适合列式布局。
232. *支撑* **选择条件**　比较成本、现有工具、开发便利性与负载形态。
233. *支撑* **组织规模**　小团队可能一套引擎就够，大团队常同时使用几种。

### 数据框 {#read-11-18}

[回看原文 · 数据框](https://ddia.vonng.com/ch11/#id287)
{.study-source}

234. *支撑* **接口目的**　把表格处理嵌入常用编程语言。
235. *支撑* **与SQL联系**　许多筛选、连接和聚合作用相近。
236. *支撑* **表达差异**　通过一系列方法组装变换，便于与程序其他逻辑结合。
237. *支撑* **执行位置**　本地写出方法调用不意味着数据都被拉到笔记本。
238. *背景* **Daft选择**　小规模工作可本地做，较大工作可交给服务端。
239. *支撑* **统一表示**　Arrow 让客户端和执行端可以共享相同的列式数据模型。

### 批处理用例 {#read-11-19}

[回看原文 · 批处理用例](https://ddia.vonng.com/ch11/#sec_batch_output)
{.study-source}

240. *支撑* **传统应用**　会计和库存核算天然会按周期处理一批记录。
241. *支撑* **制造场景**　需求规划需要汇总已经收集到的业务数据。
242. *支撑* **数字服务**　电商、媒体与推荐等业务会批量生成后续使用的数据。
243. *支撑* **金融系统**　大量后台计算也按批次执行。
244. *支撑* **分类**　下面按搬运、分析、训练与给在线系统供数分别讨论。

### 提取—转换—加载（ETL） {#read-11-20}

[回看原文 · 提取—转换—加载（ETL）](https://ddia.vonng.com/ch11/#sec_batch_etl_usage)
{.study-source}

245. *支撑* **提取**　从业务数据库或文件中取得待处理的数据集。
246. *支撑* **ETL顺序**　清洗、整理后再交给目标系统。
247. *支撑* **ELT顺序**　原始数据先进入目标环境，由那里的引擎负责变换。
248. *支撑* **批处理优势**　每个步骤都有明确输入输出，容易重跑和调试。
249. *支撑* **失败管理**　暂时异常先由调度器重试。
250. *支撑* **持续失败**　多次失败后标记具体步骤，帮助查明工作流卡在哪里。
251. *背景* **集成实例**　Airflow 能连接 MySQL、PostgreSQL、Snowflake、Spark 等不同系统。
252. *支撑* **组织变化**　过去往往由一支数据工程团队集中管理。
253. *支撑* **发布协作**　标准和工具让了解业务的团队也能维护并提供数据。
254. *支撑* **引擎共享**　数据变换与后续查询可以共用 SparkSQL、Trino、DuckDB 等工具。

### 分析 {#read-11-21}

[回看原文 · 分析](https://ddia.vonng.com/ch11/#sec_batch_olap)
{.study-source}

255. *支撑* **扫描负载**　OLAP 常读取大量列和行后才得出少量统计结果。
256. *支撑* **共享计算**　转换数据的批引擎也可以直接执行这些统计。
257. *支撑* **湖仓组织**　开放表格式和元数据目录帮助管理文件上的表。
258. *支撑* **预计算路线**　把经常使用的结果预聚合成数据集市或多维数据集。
259. *支撑* **服务位置**　结果可以在仓库中查询，也可推送到 Druid、Pinot 等系统。
260. *支撑* **临时路线**　分析师根据刚才的结果不断修改下一次查询。
261. *核心* **响应要求**　即席分析虽然处理有界数据，用户仍在等待这一轮返回。
262. *背景* **界面例子**　Tableau、Power BI、Looker、Superset 可以连接后端查询引擎。

### 机器学习 {#read-11-22}

[回看原文 · 机器学习](https://ddia.vonng.com/ch11/#id290)
{.study-source}

263. *支撑* **输入准备**　从大量历史记录中提取模型所需的特征。
264. *支撑* **训练边界**　训练集是输入，生成的模型权重是输出。
265. *支撑* **应用阶段**　使用已有模型集中生成一批分类或预测。
266. *背景* **框架能力**　Spark MLlib 和 FlinkML 等提供特征、统计和分类工具。
267. *支撑* **应用例子**　推荐与排序都依赖大量离线处理。
268. *支撑* **图计算**　把图上许多节点的计算分成一轮轮并行工作。
269. *背景* **图工具**　Giraph、GraphX、Gelly 都支持相关模型。
270. *支撑* **大模型准备**　从网页等大规模资料中提取可用内容。
271. *支撑* **清洗处理**　过滤较差的内容及重复部分。
272. *支撑* **表示转换**　对文本分词，按处理任务生成需要的数值表示。
273. *支撑* **训练之后**　可以面向专门任务微调。
274. *背景* **任务编排**　Kubeflow、Flyte、Ray 用于组织机器学习过程。
275. *背景* **工程实例**　书中提到 OpenAI 在 ChatGPT 训练中使用 Ray。
276. *支撑* **工具衔接**　这些框架与 PyTorch、TensorFlow、XGBoost 等库结合。
277. *支撑* **交互探索**　Jupyter 或 Hex 的单元格可以把说明、Python 和 SQL 放在一起。

### 对外提供衍生数据 {#read-11-23}

[回看原文 · 对外提供衍生数据](https://ddia.vonng.com/ch11/#sec_batch_serving_derived)
{.study-source}

278. *支撑* **直接办法**　每生成一行就调用在线数据库写接口。
279. *支撑* **往返代价**　大量逐条请求的速度可能比批处理本身慢几个数量级。
280. *支撑* **并发冲击**　许多工作节点同时写入会挤占线上查询资源。
281. *核心* **失败暴露**　任务还没完成，外部用户可能看到部分新值。
282. *支撑* **重试风险**　第一次尝试写进外部的值不会随任务失败自动消失。
283. *支撑* **批内保证**　框架可以隐藏自己管理的失败输出，但未必能撤回外部写入。
284. *支撑* **中间路线**　先把结果送入 Kafka 等流系统。
285. *支撑* **写入优势**　流系统善于吸收高吞吐的顺序写。
286. *支撑* **速度解耦**　下游可以按自己承受的速度消费。
287. *支撑* **扇出能力**　一批数据能供应索引、分析和其他目标。
288. *支撑* **网络边界**　流服务也可部署在批处理和生产网络之间的隔离区域。
289. *核心* **仍需发布协议**　经过流只解决传输，不自动保证整批同时可见。
290. *支撑* **完成通知**　批作业完成后明确通知下游何时可以发布。
291. *支撑* **消费要求**　收到通知前将暂存结果对普通查询隐藏，类似读已提交。
292. *支撑* **另一条路**　在批环境中先生成可直接加载的存储文件。
293. *背景* **导入工具**　TiDB Lightning、Pinot、Druid 等有专门的批量装载手段。
294. *支撑* **版本收益**　准备完整数据集后更容易一次切换。
295. *支撑* **增量问题**　反复重建整个库不利于少量更新。
296. *支撑* **混合做法**　Venice 等既能接受逐行更新，也能切换整个数据集。

### 本章小结 {#read-11-24}

[回看原文 · 本章小结](https://ddia.vonng.com/ch11/#id292)
{.study-source}

297. *核心* **边界判断**　先明确这次要读完的输入范围。
298. *支撑* **代价判断**　再找哪些步骤改变分组键并跨节点搬运。
299. *支撑* **恢复判断**　查明中间结果放在哪里以及能否重算。
300. *支撑* **服务判断**　结果怎样完整地交给真正使用它的人。
301. *支撑* **下一步**　如果输入没有终点，处理就不能靠等到文件结束才给答案。

## 四、逻辑关系 {#relations}

**批处理与可重算输出**

- 保留原输入 `--因果-->` 可以重算 `--因果-->` 错误版本可以替换
- 在线请求看响应时间 `--对比-->` 大批量工作更关心吞吐

**访问日志与命令管道**

- 一次请求形成一行记录 `--递进-->` 按目标字段确定统计对象
- 先按网址排好 `--递进-->` 合并相邻项并计数 `--递进-->` 按次数逆序 `--递进-->` 取前五

**散列表与排序**

- 读取网址 `--递进-->` 查找该键的计数 `--递进-->` 递增 `--递进-->` 排序所有不同网址
- 大量重复的少数网址 `--因果-->` 工作集小 `--因果-->` 内存计数有优势
- 散列表按不同键占空间 `--对比-->` 排序后只维护当前连续组

**文件、分块与对象**

- 文件分布到多机 `--并列-->` 任务分配到多机 `--因果-->` 需要同时协调输入与资源
- 增大块尺寸 `--因果-->` 减少块数 `--因果-->` 减少元数据和相对寻道成本
- 找到文件的块映射 `--递进-->` 联系数据节点 `--递进-->` 读取对应内容
- 键的公共前缀模拟分组 `--对比-->` 本地目录有独立的文件系统语义

**任务编排与资源分配**

- 应用提出需求 `--递进-->` 调度器匹配资源 `--递进-->` 节点执行器启动任务
- 先保留资源 `--因果-->` 可能降低利用率
- 从不预留 `--因果-->` 大作业反复被小任务抢占机会 `--因果-->` 可能饥饿

**工作流与失败恢复**

- 前置作业完成 `--递进-->` 结果可供使用 `--递进-->` 调度依赖它的作业
- 管道用缓冲和背压连接 `--对比-->` 工作流用持久结果跨时间交接
- 持久保存中间结果 `--对比-->` 保留计算过程以便重算
- 丢掉失败尝试 `--递进-->` 更换执行节点 `--递进-->` 重新生成对应分片

**MapReduce 与数据流**

- 读入记录 `--递进-->` 发出键值对 `--递进-->` 按键重排 `--递进-->` 逐组处理 `--递进-->` 生成结果文件
- 单条映射可独立并行 `--对比-->` 按键归约需要先汇合同键输入
- 保持分片不变的相邻步骤 `--因果-->` 融合为单项任务 `--因果-->` 减少中间复制

**混洗、连接与分组**

- m1、m2、m3 各找出属于 r2 的部分 `--递进-->` r2 拉取 `--递进-->` 归并 `--递进-->` 逐键计算
- 输入分片数决定映射任务数 `--对比-->` 输出并行度可另设
- 按用户连接生日与访问 `--递进-->` 按网址重新分组 `--递进-->` 计算各网址访客年龄分布
- 先发出画像行 `--因果-->` 后续事件可以逐条使用同一生日

**查询、数据框与管道**

- SQL 描述关系结果 `--对比-->` 底层程序表达复杂非关系计算
- 程序定义表格变换 `--递进-->` 执行引擎选择执行位置 `--递进-->` 返回所需结果
- 数据集成 `--并列-->` 分析查询 `--并列-->` 机器学习 `--并列-->` 生成在线服务所需的数据
- 提取后先转换再加载 `--对比-->` 提取后先加载再转换

**分析与机器学习**

- 固定仪表盘提前汇总 `--对比-->` 探索性分析按问题即时查询
- 准备特征 `--递进-->` 训练并保存模型 `--递进-->` 用同一模型批量推理

**结果发布与批量加载**

- 任务已经部分写到在线库 `--因果-->` 任务失败后重试 `--因果-->` 外部可能看见重复或半成品
- 写入流缓冲 `--递进-->` 下游暂存 `--递进-->` 收到完成信号 `--递进-->` 让完整结果可见
- 初始化快速装载 `--对比-->` 日常逐项更新
- 固定输入 `--递进-->` 并行计算 `--递进-->` 按键交换和汇总 `--递进-->` 可靠发布

## 五、易混淆点 {#mixups}

**批处理与可重算输出**

1. **批处理等于晚上跑脚本吗？**　关键在于本次输入有没有边界、产物怎样生成，定时运行只是一种触发方法。 [回看](#read-11-0)
2. **把代码回滚就能修复昨天的数据吗？**　要么切回保留的正确产物，要么用保留的输入重新计算。 [回看](#read-11-0)

**访问日志与命令管道**

3. **这条日志一定代表用户读了一篇文章吗？**　它请求的是 CSS 文件，用请求数代替文章阅读量前要先筛选。 [回看](#read-11-1)
4. **为什么同一个命令链要排两次序？**　第一次按地址分组，第二次按每组得到的次数排名。 [回看](#read-11-2)
5. **能不能在计数前就用 head 留五行？**　那只统计日志开头的五次请求，无法知道整份日志里谁最常出现。 [回看](#read-11-2)

**散列表与排序**

6. **Python 的下标 6 为什么不是第六项？**　第一个元素的下标是零，所以第七项对应 6。 [回看](#read-11-3)
7. **日志比内存大就不能用散列表吗？**　可以逐行读，真正要估算的是不同网址和计数器占多少空间。 [回看](#read-11-4)
8. **排序怎么反而可能更省内存？**　有序段可以留在磁盘，归并时不用把所有键的可更新状态同时保存在内存里。 [回看](#read-11-4)

**文件、分块与对象**

9. **900 MB 文件有八块，为什么不一定占 1,024 MB？**　分布式的块是高层划分，最后一个块可以只保存剩下的 4 MB。 [回看](#read-11-6)
10. **NameNode 是存放全部文件内容的地方吗？**　它主要维护名称和块映射，大块内容由数据节点提供。 [回看](#read-11-6)
11. **路径里有年月日就是真目录吗？**　对象存储可以只把它当作键的一部分，按开头筛选仍能得到分组效果。 [回看](#read-11-7)

**任务编排与资源分配**

12. **调度器自己在所有机器上跑用户代码吗？**　放置决策和在具体节点启动进程由不同角色承担。 [回看](#read-11-8)
13. **160 核平分成 80 和 80 为什么不一定最好？**　若一项作业的 100 个任务必须一起工作，双方都只拿到 80 就可能谁也无法推进。 [回看](#read-11-9)
14. **死锁和饥饿如何区分？**　前者是彼此占有并等待，后者可以是其他作业一直成功，只有某项工作反复等不到资源。 [回看](#read-11-9)

**工作流与失败恢复**

15. **Spark 自带调度器，为什么还会用 Airflow？**　一份 Spark 作业只占整个数据管道的一步，其他步骤可能运行在不同系统。 [回看](#read-11-10)
16. **节点失效只需要再点一次启动吗？**　先检查哪些中间结果随机器丢失、下游读过哪些结果以及外部是否已有副作用。 [回看](#read-11-11)

**MapReduce 与数据流**

17. **SQL 和 Spark 是只能选一个的两种方案吗？**　可以把 SQL 交给 Spark 的执行引擎。 [回看](#read-11-12)
18. **每条日志都要调用一次 reducer 吗？**　mapper 面向一条输入，reducer 面向一个分组键及它的全部值。 [回看](#read-11-13)
19. **算出了每个网址的访问次数，为什么还需要下一轮？**　第一轮按网址聚集，排名的依据却是访问次数。 [回看](#read-11-13)
20. **数据流引擎就不做混洗了吗？**　按新键分组仍要搬运记录，优化的是可以省掉的阶段。 [回看](#read-11-14)

**混洗、连接与分组**

21. **三个 mapper 和三个 reducer 是否一一对应？**　每个 mapper 都可能产生发往三个 reducer 的数据，r2 也要收集三个来源。 [回看](#read-11-15)
22. **一个 reducer 任务只算一个键吗？**　一个任务可以处理许多不同键，归约函数才是按单个键调用。 [回看](#read-11-15)
23. **为什么不第一轮直接按网址分组？**　画像表里没有访问网址，先用两边都有的用户 ID 才能把生日接过来。 [回看](#read-11-16)
24. **二次排序和第二轮按网址混洗相同吗？**　二次排序只改变一个用户组内的先后，第二轮混洗会改变哪些记录归为一组。 [回看](#read-11-16)

**查询、数据框与管道**

25. **批处理能写 SQL，就和云数仓完全相同了吗？**　能力有重叠，成本、执行模型以及对特殊计算的支持仍有差异。 [回看](#read-11-17)
26. **数据框一定要能完整装进本机内存吗？**　要看采用哪套引擎，分布式数据框可以由远端分片执行。 [回看](#read-11-18)
27. **ETL 任务失败就要手工把整条管道再跑一次吗？**　调度器可以先重试失败步骤，是否重跑上游取决于它的输入是否还能用。 [回看](#read-11-20)

**分析与机器学习**

28. **批处理只讲吞吐，什么时候也要看延迟？**　分析师边看边改查询时，一轮要等多久会直接影响下一步探索。 [回看](#read-11-21)
29. **训练和批量推理都处理一批数据，产物有什么不同？**　训练更新模型参数，推理使用已有参数生成输入对应的结果。 [回看](#read-11-22)

**结果发布与批量加载**

30. **结果都放进 Kafka 就天然全有或全无了吗？**　还得传递完成标志，并让接收者在完整结果准备好前暂不公开。 [回看](#read-11-23)
31. **批处理框架承诺任务效果只生效一次，为什么外部库仍可能重复？**　直接请求外部数据库绕开了框架管理结果文件的提交过程。 [回看](#read-11-23)
32. **如果日志持续追加，排名要随时更新怎么办？**　本章按一批日志算出结果，持续接收新事件和更新排名进入下一章的流处理。 [回看](#read-11-24)

## 六、一句话总结 {#takeaway}

批处理以固定输入生成可重算的输出，分布式代价在搬运、调度和恢复。
