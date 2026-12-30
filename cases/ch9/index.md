# 第 9 章 · 设计网络爬虫
[ByteByteGo · Design A Web Crawler](https://bytebytego.com/courses/system-design-interview/design-a-web-crawler)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}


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
