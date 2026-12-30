# 第 14 章 · 设计 YouTube
# 第 14 章 · 设计 YouTube
[ByteByteGo · Design YouTube](https://bytebytego.com/courses/system-design-interview/design-youtube)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，你被要求设计 YouTube。这个问题的答案也可以应用到其他面试问题上，比如设计像 Netflix 和 Hulu 这样的视频分享平台。<a href="/design-notes/cases/ch14/#fig-14-1">图 14-1</a> 显示了 YouTube 主页。</p>
<figure id="fig-14-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-1">
  <img src="/design-notes/cases/ch14/fig-14-1.svg" alt="视频首页中的搜索、推荐和播放入口示意" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-1</span> <span class="td-fig-caption">视频首页中的搜索、推荐和播放入口示意</span></figcaption>
</figure><p>YouTube 看起来很简单：内容创作者上传视频，观众点击播放。真的有那么简单吗？其实没有。在这种简单之下，隐藏着许多复杂的技术。让我们来看看 2020 年 YouTube 的一些令人印象深刻的统计数据、人口统计和趣闻 <a href="/design-notes/cases/ch14/#ref-1">[1]</a> <a href="/design-notes/cases/ch14/#ref-2">[2]</a>。</p>
<ul>
<li>
<p>月活跃用户总数：20 亿。</p>
</li>
<li>
<p>每天观看视频数量：50 亿。</p>
</li>
<li>
<p>的美国成年人使用 YouTube。</p>
</li>
<li>
<p>YouTube 上有五千万创作者</p>
</li>
<li>
<p>年全年广告收入为 151 亿美元，比 2018 年增长 36%。</p>
</li>
<li>
<p>YouTube 占了所有移动互联网流量的 37%。</p>
</li>
<li>
<p>YouTube 提供 80 种不同语言版本。</p>
</li>
</ul>
<p>从这些统计数据来看，我们知道 YouTube 庞大、全球化，并且赚了很多钱。</p>
<h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>如<a href="/design-notes/cases/ch14/#fig-14-1">图 14-1</a> 所示，除了观看视频之外，你还可以在 YouTube 上做更多事情。例如，评论、分享或点赞视频，将视频保存到播放列表，订阅频道等。在 45 或 60 分钟的面试中设计所有内容是不可能的。因此，提出问题以缩小适用范围非常重要。</p>
<blockquote>
<p>候选人：哪些特征重要？<br>
面试官：上传视频并观看视频的能力。</p>
</blockquote>
<blockquote>
<p>候选人：我们需要支持哪些客户？<br>
面试官：移动应用、网页浏览器和智能电视。</p>
</blockquote>
<blockquote>
<p>候选人：我们每天有多少活跃用户？<br>
面试官：500 万</p>
</blockquote>
<blockquote>
<p>候选人：产品每天平均花费多少时间？<br>
面试官：30 分钟。</p>
</blockquote>
<blockquote>
<p>候选人：我们需要支持国际用户吗？<br>
面试官：是的，很大一部分用户是国际用户。</p>
</blockquote>
<blockquote>
<p>候选人：支持哪些视频分辨率？<br>
面试官：系统接受大多数视频分辨率和格式。</p>
</blockquote>
<blockquote>
<p>候选人：需要加密吗？<br>
面试官：是的</p>
</blockquote>
<blockquote>
<p>候选人：视频有文件大小要求吗？<br>
面试官：我们的平台专注于中小型视频。允许的最大视频大小为 1GB。</p>
</blockquote>
<blockquote>
<p>候选人：我们能否利用亚马逊、谷歌或 Microsoft 提供的现有云基础设施？<br>
面试官：这是个很好的问题。对大多数公司来说，从零开始构建一切并不现实，建议利用现有的云服务。</p>
</blockquote>
<p>在本章中，我们重点设计具备以下功能的视频流媒体服务：</p>
<ul>
<li>
<p>快速上传视频的能力</p>
</li>
<li>
<p>流畅的视频流</p>
</li>
<li>
<p>可更改视频质量</p>
</li>
<li>
<p>低基础设施成本</p>
</li>
<li>
<p>高可用性、可扩展性和可靠性要求</p>
</li>
<li>
<p>支持的客户端：移动应用、网页浏览器和智能电视</p>
</li>
</ul>
<h3 id="part-3">粗略估算<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<p>以下估算基于许多假设，因此与面试官沟通以确保她意见一致非常重要。</p>
<ul>
<li>
<p>假设该产品拥有 500 万日活跃用户（DAU）。</p>
</li>
<li>
<p>用户每天观看 5 个视频。</p>
</li>
<li>
<p>的用户每天上传 1 个视频。</p>
</li>
<li>
<p>假设视频平均大小为 300 MB。</p>
</li>
<li>
<p>每日所需总存储空间：500 万 * 10% * 300 MB = 150TB</p>
</li>
<li>
<p>费用。</p>
</li>
<li>
<p>当云 CDN 提供视频时，你需要为从 CDN 传输的数据付费。</p>
</li>
<li>
<p>让我们使用亚马逊的 CDN CloudFront 来估算成本（见<a href="/design-notes/cases/ch14/#fig-14-2">图 14-2</a>）<a href="/design-notes/cases/ch14/#ref-3">[3]</a>。假设 100%的交通服务来自美国。平均每 GB 成本为 0.02 美元。为了简化起见，我们只计算视频流媒体的成本。</p>
</li>
<li>
<p>每天 500 万 * 5 个视频 * 0.3GB * 150,000。</p>
</li>
</ul>
<p>从粗略的成本估算来看，我们知道从 CDN 提供视频费用很高。尽管云服务提供商愿意大幅降低大客户的 CDN 成本，但成本仍然相当可观。我们将深入探讨降低加元成本的方法。</p>
<figure id="fig-14-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-2">
  <img src="/design-notes/cases/ch14/fig-14-2.svg" alt="原文中的 CloudFront 月流量分档，每格为当时的美元每 GB 价格" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-2</span> <span class="td-fig-caption">原文中的 CloudFront 月流量分档，每格为当时的美元每 GB 价格</span></figcaption>
</figure><p>第二步　提出总体设计并达成共识。</p>
<p>正如之前所讨论的，面试官建议利用现有的云服务，而不是从零开始构建一切。CDN 和 blob 存储是我们将利用的云服务。有些读者可能会问，为什么不自己动手建造一切呢？原因如下：</p>
<ul>
<li>
<p>系统设计面试并不是从零开始构建一切。在有限的时间内，选择合适的技术来正确完成工作比详细解释技术如何工作更重要。比如，提到用来存储源视频的 blob 存储就足够了。谈论 blob 存储的详细设计可能有点过头了。</p>
</li>
<li>
<p>构建可扩展的 Blob 存储（CDN）极其复杂且成本高昂。即使是像 Netflix 或 Facebook 这样的大公司，也不是所有东西都自己开发的。Netflix 利用亚马逊的云服务<a href="/design-notes/cases/ch14/#ref-4">[4]</a>，而 Facebook 则使用 Akamai 的 CDN <a href="/design-notes/cases/ch14/#ref-5">[5]</a>。</p>
</li>
</ul>
<p>在高层面上，系统由三个组成部分组成（见<a href="/design-notes/cases/ch14/#fig-14-3">图 14-3</a>）。</p>
<figure id="fig-14-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-3">
  <img src="/design-notes/cases/ch14/fig-14-3.svg" alt="客户端向 CDN 请求视频，其他业务请求交给 API 层" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-3</span> <span class="td-fig-caption">客户端向 CDN 请求视频，其他业务请求交给 API 层</span></figcaption>
</figure><p>客户端：您可以在电脑、手机和智能电视上观看 YouTube。</p>
<p>视频存储在 CDN 中。当你按下播放时，视频会从 CDN 中流式传输。</p>
<p>API 服务器：除了视频流之外，其他所有内容都通过 API 服务器。这包括推荐信息流、生成视频上传 URL、更新元数据数据库和缓存、用户注册等。</p>
<p>在问答环节中，面试官对两种流程表现出兴趣：</p>
<ul>
<li>
<p>视频上传流程</p>
</li>
<li>
<p>视频流式播放</p>
</li>
</ul>
<p>我们将探讨每个项目的高层次设计。</p>
<h3 id="part-5">视频上传流程<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch14/#fig-14-4">图 14-4</a> 展示了视频上传的高级设计。</p>
<figure id="fig-14-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-4">
  <img src="/design-notes/cases/ch14/fig-14-4.svg" alt="原片、转码产物与元数据分别存储，通过完成事件联系起来" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-4</span> <span class="td-fig-caption">原片、转码产物与元数据分别存储，通过完成事件联系起来</span></figcaption>
</figure><p>它由以下组成部分组成：</p>
<ul>
<li>
<p>用户：用户在电脑、手机或智能电视等设备上观看 YouTube。</p>
</li>
<li>
<p>负载均衡器：负载均衡器在 API 服务器之间均匀分配请求。</p>
</li>
<li>
<p>API 服务器：所有用户请求都通过 API 服务器，视频流除外。</p>
</li>
<li>
<p>元数据数据库：视频元数据存储在元数据数据库中。它被分片并复制，以满足性能和高可用性需求。</p>
</li>
<li>
<p>元数据缓存：为提升性能，视频元数据和用户对象被缓存。</p>
</li>
<li>
<p>原始存储：blob 存储系统用于存储原始视频。维基百科中关于 blob 存储的一段引文显示：“二进制大型对象（BLOB）是作为单一实体存储在数据库管理系统中的二进制数据集合”<a href="/design-notes/cases/ch14/#ref-6">[6]</a>。</p>
</li>
<li>
<p>服务器转码：视频转码也称为视频编码。它是将视频格式转换为其他格式（MPEG、HLS 等）的过程，这些格式为不同设备和带宽能力提供最佳视频流。</p>
</li>
<li>
<p>转码存储：这是一种存储转码视频文件的 blob 存储。</p>
</li>
<li>
<p>视频缓存在 CDN 中。当你点击播放按钮时，视频会从 CDN 中流式传输。</p>
</li>
<li>
<p>完成队列：这是一个消息队列，用于存储有关视频转码完成事件的信息。</p>
</li>
<li>
<p>完成处理程序：由一组工作程序组成，用于从完成队列中提取事件数据并更新元数据缓存和数据库。</p>
</li>
</ul>
<p>既然我们分别了解了每个部分，接下来让我们来看看视频上传流程是如何运作的。流程被拆分为两个并行运行的进程。</p>
<p>a. 上传实际视频。</p>
<p>b. 更新视频元数据。元数据包含视频 URL、尺寸、分辨率、格式、用户信息等信息。</p>
<p>流程 a：上传实际视频</p>
<figure id="fig-14-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-5">
  <img src="/design-notes/cases/ch14/fig-14-5.svg" alt="转码结束后，一路分发文件，另一路处理完成事件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-5</span> <span class="td-fig-caption">转码结束后，一路分发文件，另一路处理完成事件</span></figcaption>
</figure><p><a href="/design-notes/cases/ch14/#fig-14-5">图 14-5</a> 展示了如何上传实际视频。解释如下所示：</p>
<p>视频上传到原始存储。</p>
<p>转码服务器从原始存储中获取视频并开始转码。</p>
<p>转码完成后，将并行执行以下两个步骤：</p>
<ul>
<li>
<p>转码后的视频会被发送到转码后的存储中。</p>
</li>
<li>
<p>完成事件的转码会排队到完成队列中。</p>
</li>
</ul>
<p>转码后的视频分发给 CDN。</p>
<p>完成处理程序包含大量工作程序，持续从队列中提取事件数据。</p>
<p>和 3b.1.b.完成处理程序在视频转码完成后更新元数据数据库和缓存。</p>
<p>服务器通知客户端视频已成功上传并已准备好进行流媒体播放。</p>
<h3 id="part-7">流程 b：更新元数据<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>在文件上传到原始存储时，客户端并行发送请求以更新视频元数据，如<a href="/design-notes/cases/ch14/#fig-14-6">图 14-6</a> 所示。请求包含视频元数据，包括文件名、大小、格式等。API 服务器会更新元数据缓存和数据库。</p>
<figure id="fig-14-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-6">
  <img src="/design-notes/cases/ch14/fig-14-6.svg" alt="用户提交元数据，API 层更新缓存和数据库" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-6</span> <span class="td-fig-caption">用户提交元数据，API 层更新缓存和数据库</span></figcaption>
</figure><h3 id="part-8">视频流式播放<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>每当你在 YouTube 上观看视频时，它通常会立即开始流媒体播放，你不必等到整个视频下载完毕。下载意味着整个视频被复制到你的设备，而流媒体则意味着你的设备持续接收来自远程源视频的视频流。当你观看流媒体视频时，客户端会一次加载少量数据，这样你可以立即且持续地观看视频。</p>
<p>在讨论视频流流之前，让我们先看看一个重要概念：流媒体协议。这是一种标准化的方式，用于控制视频流数据传输。流行的流媒体协议包括：</p>
<ul>
<li>
<p>代表“动态影像专家组”，DASH 代表“基于 HTTP 的动态自适应流媒体”。</p>
</li>
<li>
<p>代表“HTTP Live Streaming”（HTTP Live Streaming）。</p>
</li>
<li>
<p>Adobe HTTP 动态流媒体（HDS）。</p>
</li>
</ul>
<p>你不需要完全理解甚至记住那些流式协议名称，因为它们是低层次细节，需要特定的领域知识。这里重要的是要明白，不同的流媒体协议支持不同的视频编码和播放播放器。当我们设计视频流媒体服务时，必须选择合适的流媒体协议来支持我们的使用场景。想了解更多关于流式协议的信息，这里有一篇非常优秀的文章<a href="/design-notes/cases/ch14/#ref-7">[7]</a>。</p>
<p>视频直接从 CDN 进行流媒体传输。离你最近的边缘服务器将传输视频。因此，延迟非常低。<a href="/design-notes/cases/ch14/#fig-14-7">图 14-7</a> 展示了视频流媒体的高水平设计。</p>
<figure id="fig-14-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-7">
  <img src="/design-notes/cases/ch14/fig-14-7.svg" alt="手机、电脑或电视向附近的 CDN 节点请求媒体流" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-7</span> <span class="td-fig-caption">手机、电脑或电视向附近的 CDN 节点请求媒体流</span></figcaption>
</figure><h2 id="part-9">第三步　深入设计<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h2>
<p>在高层设计中，整个系统被分为两部分：视频上传流程和视频流流程。在本节中，我们将通过重要优化对这两种流程进行优化，并介绍错误处理机制。</p>
<p>Video transcoding 视频转码</p>
<p>当你录制视频时，设备（通常是手机或相机）会给视频文件赋予特定的格式。如果你希望视频在其他设备上流畅播放，必须将视频编码为兼容的比特率和格式。比特率是比特随时间被处理的速率。更高的码率通常意味着更高的视频质量。高码率流需要更多的处理能力和快速的互联网速度。</p>
<p>视频转码之所以重要，有以下原因：</p>
<ul>
<li>
<p>原始视频会占用大量存储空间。一段长达一小时、以每秒 60 帧录制的高清视频可能占用几百 GB 的空间。</p>
</li>
<li>
<p>许多设备和浏览器只支持特定类型的视频格式。因此，出于兼容性考虑，将视频编码成不同格式非常重要。</p>
</li>
<li>
<p>为了确保用户在保持流畅播放的同时观看高质量视频，建议向网络带宽较高的用户提供高分辨率视频，向带宽较低的用户提供低分辨率视频。</p>
</li>
<li>
<p>网络状况可能会变化，尤其是在移动设备上。为了确保视频能够连续播放，根据网络状况自动或手动切换视频质量对于流畅的用户体验至关重要。</p>
</li>
</ul>
<p>目前有多种编码格式可供选择;然而，大多数都包含两个部分：</p>
<ul>
<li>
<p>容器：这就像一个篮子，里面装着视频文件、音频和元数据。您可以通过文件扩展名（如 .avi、.mov 或 .mp4）来判断容器格式。</p>
</li>
<li>
<p>编解码器：这些是压缩和解压算法，旨在缩小视频大小同时保持视频质量。最常用的视频编解码器是 H.264、VP9 和 HEVC。</p>
</li>
</ul>
<p>有向无环图（DAG）模型</p>
<p>转码视频计算量高且耗时。此外，不同的内容创作者可能有不同的视频处理需求。例如，有些内容创作者要求在视频顶部加水印，有些则自行提供缩略图，有些上传高清视频，而另一些则不要求。</p>
<p>为了支持不同的视频处理流水线并保持高度并行性，重要的是增加一定程度的抽象，并让客户端程序员自行定义要执行哪些任务。例如，Facebook 的流媒体视频引擎采用了有向无环图（DAG）编程模型，该模型将任务分阶段定义，以便它们可以顺序或并行执行 <a href="/design-notes/cases/ch14/#ref-8">[8]</a>。在我们的设计中，我们采用类似的 DAG 模型以实现灵活性和并行性。<a href="/design-notes/cases/ch14/#fig-14-8">图 14-8</a> 表示用于视频转码的 DAG。</p>
<figure id="fig-14-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-8">
  <img src="/design-notes/cases/ch14/fig-14-8.svg" alt="将原片拆为视频、音频与元数据，处理后再合成" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-8</span> <span class="td-fig-caption">将原片拆为视频、音频与元数据，处理后再合成</span></figcaption>
</figure><p>在<a href="/design-notes/cases/ch14/#fig-14-8">图 14-8</a> 中，原始视频被分为视频、音频和元数据。以下是一些可以应用于视频文件的任务：</p>
<ul>
<li>
<p>检查：确保视频质量良好且无畸形。</p>
</li>
<li>
<p>视频编码：视频会被转换以支持不同的分辨率、编码格式、码率等。<a href="/design-notes/cases/ch14/#fig-14-9">图 14-9</a> 展示了视频编码文件的示例。</p>
</li>
<li>
<p>缩略图。缩略图可以由用户上传，也可以由系统自动生成。</p>
</li>
<li>
<p>水印：覆盖在视频顶部的图像叠加层包含关于您视频的识别信息。</p>
</li>
</ul>
<figure id="fig-14-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-9">
  <img src="/design-notes/cases/ch14/fig-14-9.svg" alt="同一原片可生成从 360p 到 4K 的多个输出版本" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-9</span> <span class="td-fig-caption">同一原片可生成从 360p 到 4K 的多个输出版本</span></figcaption>
</figure><h3 id="part-12">视频转码架构<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>利用云服务的拟议视频转码架构如<a href="/design-notes/cases/ch14/#fig-14-10">图 14-10</a> 所示。</p>
<figure id="fig-14-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-10">
  <img src="/design-notes/cases/ch14/fig-14-10.svg" alt="云端转码流程中的六个主要组件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-10</span> <span class="td-fig-caption">云端转码流程中的六个主要组件</span></figcaption>
</figure><p>该架构包含六个主要组件：预处理器、DAG 调度器、资源管理器、任务工作者、临时存储以及作为输出的编码视频。让我们仔细看看每个组成部分。</p>
<h3 id="part-13">Preprocessor 预处理器<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-11">
  <img src="/design-notes/cases/ch14/fig-14-11.svg" alt="预处理器位于整个转码流程的起点" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-11</span> <span class="td-fig-caption">预处理器位于整个转码流程的起点</span></figcaption>
</figure><p>预处理器有 4 项职责：</p>
<p>视频分割。视频流被分割或进一步细分为更小的图片组（GOP）对准。GOP 是一个按特定顺序排列的帧群或帧块。每个区块是一个独立可玩的单元，通常只有几秒钟。</p>
<p>一些老旧的移动设备或浏览器可能不支持视频分割。针对老客户，预处理器按 GOP 对齐分屏视频。</p>
<p>生成。处理器根据客户端程序员编写的配置文件生成 DAG。<a href="/design-notes/cases/ch14/#fig-14-12">图 14-12</a> 是一个简化的 DAG 表示，包含 2 个节点和 1 条边：</p>
<figure id="fig-14-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-12">
  <img src="/design-notes/cases/ch14/fig-14-12.svg" alt="下载任务完成后，转码任务才能取得输入" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-12</span> <span class="td-fig-caption">下载任务完成后，转码任务才能取得输入</span></figcaption>
</figure><p>此 DAG 表示由以下两个配置文件生成（见<a href="/design-notes/cases/ch14/#fig-14-13">图 14-13</a>）：</p>
<figure id="fig-14-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-13">
  <img src="/design-notes/cases/ch14/fig-14-13.svg" alt="两个任务的配置及输入输出关系，依据文献 \[9\] 重绘" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-13</span> <span class="td-fig-caption">两个任务的配置及输入输出关系，依据文献 <a href="#ref-9">[9]</a> 重绘</span></figcaption>
</figure><p>缓存数据。预处理器是用于分段视频的缓存。为了提高可靠性，预处理器将 GOP 和元数据存储在临时存储中。如果视频编码失败，系统可以使用持久化数据进行重试操作。</p>
<h3 id="part-14">调度器<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-14">
  <img src="/design-notes/cases/ch14/fig-14-14.svg" alt="DAG 调度器读取任务依赖，准备可执行阶段" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-14</span> <span class="td-fig-caption">DAG 调度器读取任务依赖，准备可执行阶段</span></figcaption>
</figure><p>DAG 调度器将 DAG 图拆分为任务阶段，并将其放入资源管理器中的任务队列中。<a href="/design-notes/cases/ch14/#fig-14-15">图 14-15</a> 展示了 DAG 调度器工作原理的示例。</p>
<figure id="fig-14-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-15">
  <img src="/design-notes/cases/ch14/fig-14-15.svg" alt="视频和音频分支各自展开，视频编码与缩略图可以并行" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-15</span> <span class="td-fig-caption">视频和音频分支各自展开，视频编码与缩略图可以并行</span></figcaption>
</figure><p>如<a href="/design-notes/cases/ch14/#fig-14-15">图 14-15</a> 所示，原始视频分为三个阶段：第一阶段：视频、音频和元数据。视频文件在第二阶段进一步分为两个任务：视频编码和缩略图。音频文件需要音频编码作为第二阶段任务的一部分。</p>
<h3 id="part-15">Resource manager 资源管理器<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-16" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-16">
  <img src="/design-notes/cases/ch14/fig-14-16.svg" alt="资源管理器为就绪任务匹配合适的工作进程" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-16</span> <span class="td-fig-caption">资源管理器为就绪任务匹配合适的工作进程</span></figcaption>
</figure><p>资源管理者负责管理资源分配的效率。它包含 3 个队列和一个任务调度器，如<a href="/design-notes/cases/ch14/#fig-14-17">图 14-17</a> 所示。</p>
<ul>
<li>
<p>任务队列：这是一个优先级队列，包含待执行的任务。</p>
</li>
<li>
<p>工作队列：这是一个优先级队列，包含工作者利用情况信息。</p>
</li>
<li>
<p>运行队列：包含当前运行任务及执行这些任务的工人的信息。</p>
</li>
<li>
<p>任务调度器：它选择最优的任务/工作者，并指示所选任务工作者执行该任务。</p>
</li>
</ul>
<figure id="fig-14-17" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-17">
  <img src="/design-notes/cases/ch14/fig-14-17.svg" alt="调度器从两个优先队列选取任务与执行者，并维护运行记录" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-17</span> <span class="td-fig-caption">调度器从两个优先队列选取任务与执行者，并维护运行记录</span></figcaption>
</figure><p>资源管理器的工作原理如下：</p>
<ul>
<li>
<p>任务调度器从任务队列中获取最高优先级的任务。</p>
</li>
<li>
<p>任务调度器会从工作队列中获取最优的任务工作者来运行该任务。</p>
</li>
<li>
<p>任务调度器指示所选任务工作者运行该任务。</p>
</li>
<li>
<p>任务调度器会绑定任务/工作者信息并将其放入运行队列。</p>
</li>
<li>
<p>任务调度器会在作业完成后从运行队列中移除该作业。</p>
</li>
</ul>
<p>Task workers 任务工作者</p>
<figure id="fig-14-18" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-18">
  <img src="/design-notes/cases/ch14/fig-14-18.svg" alt="工作进程实际执行 DAG 定义的任务" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-18</span> <span class="td-fig-caption">工作进程实际执行 DAG 定义的任务</span></figcaption>
</figure><p>任务工作者运行 DAG 中定义的任务。不同的任务工作者可能执行不同的任务，如<a href="/design-notes/cases/ch14/#fig-14-19">图 14-19</a> 所示。</p>
<figure id="fig-14-19" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-19">
  <img src="/design-notes/cases/ch14/fig-14-19.svg" alt="水印、编码、缩略图和合成各有专门的处理进程" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-19</span> <span class="td-fig-caption">水印、编码、缩略图和合成各有专门的处理进程</span></figcaption>
</figure><p>Temporary storage 临时存储</p>
<figure id="fig-14-20" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-20">
  <img src="/design-notes/cases/ch14/fig-14-20.svg" alt="预处理器和工作进程共享中间结果" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-20</span> <span class="td-fig-caption">预处理器和工作进程共享中间结果</span></figcaption>
</figure><p>这里使用多个存储系统。存储系统的选择取决于数据类型、数据大小、访问频率、数据寿命等因素。例如，元数据经常被工作人员访问，且数据大小通常较小。因此，将元数据缓存在内存中是个好主意。对于视频或音频数据，我们会将它们存放在 blob 存储中。在相应的视频处理完成后，临时存储中的数据会被释放出来。</p>
<p>Encoded video 编码视频</p>
<figure id="fig-14-21" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-21">
  <img src="/design-notes/cases/ch14/fig-14-21.svg" alt="编码完成后生成可供分发的视频文件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-21</span> <span class="td-fig-caption">编码完成后生成可供分发的视频文件</span></figcaption>
</figure><p>编码视频是编码流程的最终输出。这里有一个输出示例：funny_720p.mp4。</p>
<h2 id="part-18">System optimizations 系统优化<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h2>
<p>此时，你应该对视频上传流程、视频流流程和视频转码有充分了解。接下来，我们将通过优化系统进行优化，包括速度、安全性和成本节约。</p>
<p>速度优化：并行化视频上传</p>
<p>把整个视频作为一个整体上传效率很低。我们可以按共和党阵营将视频拆分成更小的部分，如<a href="/design-notes/cases/ch14/#fig-14-22">图 14-22</a> 所示。</p>
<figure id="fig-14-22" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-22">
  <img src="/design-notes/cases/ch14/fig-14-22.svg" alt="沿 GOP 边界将原片拆成多个片段" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-22</span> <span class="td-fig-caption">沿 GOP 边界将原片拆成多个片段</span></figcaption>
</figure><p>这使得上一次上传失败时可以快速恢复上传。客户端可以实现由 GOP 分割视频文件的工作，以提升上传速度，如<a href="/design-notes/cases/ch14/#fig-14-23">图 14-23</a> 所示。</p>
<figure id="fig-14-23" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-23">
  <img src="/design-notes/cases/ch14/fig-14-23.svg" alt="客户端同时把多个图像组传给原始存储" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-23</span> <span class="td-fig-caption">客户端同时把多个图像组传给原始存储</span></figcaption>
</figure><p>速度优化：将上传中心设置在用户附近</p>
<p>提升上传速度的另一种方法是在全球各地设立多个上传中心（见<a href="/design-notes/cases/ch14/#fig-14-24">图 14-24</a>）。美国用户可以向北美上传中心上传视频，中国用户则可以向亚洲上传中心上传视频。为此，我们使用 CDN 作为上传中心。</p>
<figure id="fig-14-24" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-24">
  <img src="/design-notes/cases/ch14/fig-14-24.svg" alt="北美、南美、欧洲和亚洲各自提供就近上传入口" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-24</span> <span class="td-fig-caption">北美、南美、欧洲和亚洲各自提供就近上传入口</span></figcaption>
</figure><p>速度优化：并行性无处不在</p>
<p>实现低延迟需要大量努力。另一种优化是构建松耦合系统并实现高并行性。</p>
<p>我们的设计需要一些修改以实现高并行度。让我们聚焦一下视频从原始存储传输到 CDN 的流程。流量如<a href="/design-notes/cases/ch14/#fig-14-25">图 14-25</a> 所示，显示输出依赖于前一步的输入。这种依赖使得并行处理变得困难。</p>
<figure id="fig-14-25" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-25">
  <img src="/design-notes/cases/ch14/fig-14-25.svg" alt="下载、编码、上传三个模块直接相连" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-25</span> <span class="td-fig-caption">下载、编码、上传三个模块直接相连</span></figcaption>
</figure><p>为了使系统更松耦合，我们引入了如<a href="/design-notes/cases/ch14/#fig-14-26">图 14-26</a> 所示的消息队列。让我们用一个例子来解释消息队列如何使系统耦合更松散。</p>
<ul>
<li>
<p>在引入消息队列之前，编码模块必须等待下载模块的输出。</p>
</li>
<li>
<p>在引入消息队列后，编码模块无需再等待下载模块的输出。如果消息队列中存在事件，编码模块可以并行执行这些任务。</p>
</li>
</ul>
<figure id="fig-14-26" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-26">
  <img src="/design-notes/cases/ch14/fig-14-26.svg" alt="队列连接各处理模块，让不同片段在不同阶段同时推进" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-26</span> <span class="td-fig-caption">队列连接各处理模块，让不同片段在不同阶段同时推进</span></figcaption>
</figure><p>安全性优化：预签名上传 URL</p>
<p>安全性是任何产品最重要的方面之一。为确保只有授权用户将视频上传到正确的位置，我们引入了预签名的 URL，如<a href="/design-notes/cases/ch14/#fig-14-27">图 14-27</a> 所示。</p>
<figure id="fig-14-27" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-27">
  <img src="/design-notes/cases/ch14/fig-14-27.svg" alt="先向 API 申请指定位置的上传地址，再向对象存储发送文件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-27</span> <span class="td-fig-caption">先向 API 申请指定位置的上传地址，再向对象存储发送文件</span></figcaption>
</figure><p>上传流程的更新如下：</p>
<p>客户端向 API 服务器发送 HTTP 请求，获取预签名的 URL，从而获得对 URL 中所识别对象的访问权限。“预签名 URL”一词用于上传文件到 Amazon S3。其他云服务提供商可能会使用不同的名称。例如，Microsoft Azure Blob 存储支持同样的功能，但称之为“共享访问签名”<a href="/design-notes/cases/ch14/#ref-10">[10]</a>。</p>
<p>服务器会以预签名的 URL 进行响应。</p>
<p>客户端收到回复后，使用预签名的 URL 上传视频。</p>
<p>安全优化：保护您的视频</p>
<p>许多内容创作者不愿意在网上发布视频，因为他们担心自己的原创视频会被盗用。为了保护受版权保护的视频，我们可以采取以下三种安全措施之一：</p>
<ul>
<li>
<p>数字版权管理（DRM）系统：三大主要 DRM 系统是 Apple FairPlay、Google Widevine 和 Microsoft PlayReady。</p>
</li>
<li>
<p>AES 加密：您可以对视频进行加密并配置授权策略。加密后的视频将在播放时被解密。这确保只有授权用户才能观看加密视频。</p>
</li>
<li>
<p>视觉水印：这是覆盖在视频上方的图像叠加层，包含视频的识别信息。它可以是你的公司标志或公司名称。</p>
</li>
</ul>
<p>节省成本的优化</p>
<p>CDN 是我们系统中至关重要的组成部分。它确保全球范围内的快速视频传输。然而，从初步计算来看，我们知道 CDN 成本很高，尤其是在数据量较大的情况下。我们如何降低成本？</p>
<p>以往研究表明，YouTube 视频流遵循长尾分布<a href="/design-notes/cases/ch14/#ref-11">[11]</a><a href="/design-notes/cases/ch14/#ref-12">[12]</a>。这意味着少数热门视频被频繁访问，但许多视频几乎没有观众。基于这一观察，我们实施了一些优化：</p>
<p>仅播放来自 CDN 的最热门视频以及我们大容量存储视频服务器中的其他视频（见<a href="/design-notes/cases/ch14/#fig-14-28">图 14-28</a>）。</p>
<figure id="fig-14-28" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-28">
  <img src="/design-notes/cases/ch14/fig-14-28.svg" alt="热门视频从 CDN 分发，长尾内容从视频服务器读取" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-28</span> <span class="td-fig-caption">热门视频从 CDN 分发，长尾内容从视频服务器读取</span></figcaption>
</figure><p>对于较不热门的内容，我们可能不需要存储许多编码版本的视频。短视频可以按需编码。</p>
<p>有些视频仅在某些地区受欢迎。无需将这些视频分发到其他地区。</p>
<p>像 Netflix 一样搭建自己的 CDN，并与互联网服务提供商（ISP）合作。构建你的 CDN 是一个庞大的项目;不过，这对大型流媒体公司来说可能有道理。ISP 可以是 Comcast、AT&amp;T、Verizon 或其他互联网服务提供商。ISP 遍布全球，且与用户距离很近。通过与 ISP 合作，您可以提升观看体验并降低带宽费用。</p>
<p>所有这些优化都是基于内容受欢迎程度、用户访问模式、视频尺寸等。在进行任何优化之前，分析历史浏览模式非常重要。以下是关于这个话题的一些有趣文章：<a href="/design-notes/cases/ch14/#ref-12">[12]</a> <a href="/design-notes/cases/ch14/#ref-13">[13]</a>。</p>
<h2 id="part-25">Error handling 错误处理<a class="td-heading-self-link" href="#part-25" aria-label="链接到此标题"></a>
</h2>
<p>对于大型系统来说，系统错误是不可避免的。要构建高度容错的系统，我们必须优雅地处理错误并迅速恢复。存在两种类型的错误：</p>
<ul>
<li>
<p>可恢复错误。对于可恢复的错误，比如视频片段未能转码，一般思路是重复尝试该操作几次。如果任务持续失败且系统认为无法恢复，则会向客户端返回一个正确的错误代码。</p>
</li>
<li>
<p>无法恢复的错误。对于无法恢复的错误，例如视频格式畸形，系统会停止与视频相关的运行任务，并将正确的错误代码返回给客户端。</p>
</li>
</ul>
<p>每个系统组件的典型错误由以下操作手册涵盖：</p>
<ul>
<li>
<p>上传错误：重试几次。</p>
</li>
<li>
<p>分割视频错误：如果旧版本客户端无法按 GOP 对齐分割视频，整个视频会传递给服务器。拆分视频的工作是在服务器端完成的。</p>
</li>
<li>
<p>转码错误：重试。</p>
</li>
<li>
<p>预处理器错误：重新生成 DAG 图。</p>
</li>
<li>
<p>DAG 调度器错误：重新调度任务。</p>
</li>
<li>
<p>资源管理器队列下架：使用副本。</p>
</li>
<li>
<p>任务工作者故障：在新工作者上重试该任务。</p>
</li>
<li>
<p>API 服务器宕机：API 服务器是无状态的，因此请求会被导向到另一台 API 服务器。</p>
</li>
<li>
<p>元数据缓存服务器宕机：数据被复制多次。如果一个节点宕机，你仍然可以访问其他节点获取数据。我们可以启动一个新的缓存服务器来替换死掉的那个。</p>
</li>
<li>
<p>元数据数据库服务器宕机：</p>
</li>
<li>
<p>主人倒下了。如果主人倒下，就提拔其中一名奴隶担任新主人。</p>
</li>
<li>
<p>奴隶倒下了。如果有从机宕机，你可以用另一个从机读取，并启动另一台数据库服务器来替换死机。</p>
</li>
</ul>
<p>第四步　收尾</p>
<p>在本章中，我们介绍了像 YouTube 这样的视频流媒体服务的架构设计。如果面试结束时有额外时间，以下是一些补充点：</p>
<ul>
<li>
<p>扩展 API 层：由于 API 服务器是无状态的，可以轻松地横向扩展 API 层。</p>
</li>
<li>
<p>扩展数据库：你可以讨论数据库复制和分片。</p>
</li>
<li>
<p>直播：指的是视频实时录制和播出的过程。虽然我们的系统并非专为直播设计，但直播和非直播有一些相似之处：两者都需要上传、编码和直播。显著的区别包括：</p>
</li>
<li>
<p>直播对延迟的要求更高，所以可能需要不同的流媒体协议。</p>
</li>
<li>
<p>直播对并行性的要求较低，因为小块数据已经在实时处理中。</p>
</li>
<li>
<p>直播需要不同的错误处理方法。任何耗时过长的错误处理都是不可接受的。</p>
</li>
<li>
<p>视频下架：侵犯版权、色情或其他非法行为的视频将被删除。有些可以被系统在上传过程中发现，而另一些则可能通过用户令牌发现。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-26">参考材料<a class="td-heading-self-link" href="#part-26" aria-label="链接到此标题"></a>
</h2>
<p>按数据：</p>
<p>年 YouTube 人口统计：</p>
<div class="td-code td-code--untitled" id="td-code-5d1054bb-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-5d1054bb-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://blog.hubspot.com/marketing/youtube-demographics</span></span></code></pre></div></div>
</div>
<p>定价：</p>
<p>在 AWS 上：https://aws.amazon.com/solutions/case-studies/netflix/</p>
<p>主页：https://www.akamai.com/</p>
<p>二进制大型对象：</p>
<p>以下是你需要了解的关于流媒体协议的内容：</p>
<p>规模的分布式视频处理：</p>
<p><span id="ref-9">[9]</span> <a href="https://www.upyun.com/opentalk/399.html">微博视频处理架构（中文）</a></p>
<p>使用共享访问签名委托访问权限：</p>
<p>早期员工的 YouTube 扩展性演讲：</p>
<p>理解互联网短视频分享的特征：一项基于 YouTube 的测量研究。</p>
<p>的内容受欢迎程度：</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>媒体文件 · 6 组</summary>
  <div><ul>
<li><strong>原片</strong>　创作者上传、尚未加工的视频。</li>
<li><strong>转码</strong>　把输入转换为适合其他设备和带宽的版本。</li>
<li><strong>分辨率</strong>　画面的像素尺寸。</li>
<li><strong>码率</strong>　每单位时间需要传输的数据量。</li>
<li><strong>GOP</strong>　按一定顺序排列的一组视频帧。</li>
<li><strong>缩略图</strong>　用于预览视频的静态画面。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>任务调度 · 5 组</summary>
  <div><ul>
<li><strong>DAG</strong>　用有方向且不形成环的连接表示任务依赖。</li>
<li><strong>调度器</strong>　决定任务何时就绪或交给谁执行。</li>
<li><strong>工作进程</strong>　执行实际处理任务的程序。</li>
<li><strong>元数据</strong>　描述文件名称、大小和格式等属性的信息。</li>
<li><strong>BLOB</strong>　作为整体保存的二进制数据。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分发与授权 · 7 组</summary>
  <div><ul>
<li><strong>CDN</strong>　把内容放到靠近观众的节点。</li>
<li><strong>HLS</strong>　苹果的 HTTP 流媒体传输协议。</li>
<li><strong>DASH</strong>　基于 HTTP 的动态自适应流媒体方式。</li>
<li><strong>预签名URL</strong>　预先获得指定资源操作授权的地址。</li>
<li><strong>DRM</strong>　管理数字内容使用权限的系统。</li>
<li><strong>ISP</strong>　向用户提供网络接入的运营商。</li>
<li><strong>长尾</strong>　少量视频拥有很大播放量，大量视频很少被观看。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

视频平台有两条主要路径，创作者上传原片，观众从边缘节点播放适合当前网络的版本。转码把原片加工成多种格式和清晰度，通过有向无环图表达任务依赖，允许独立任务并行执行。上传分段与队列减少等待，预签名地址控制写入权限。视频热度呈长尾分布，因此分发和编码成本也要按实际观看模式优化。

## 三、按原文顺序梳理的 57 个知识点 {#study-points}

### 从上传和播放看视频平台 {#study-part-1}

[回看译文](#part-1) · [图 14-1](#fig-14-1)
{.study-source}

1. *背景* **平台规模**　原文的历史统计用来说明全球视频服务的规模。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **功能范围**　聚焦上传和点播。
3. *核心* **文件限制**　输入视频最大 1 GB。
4. *核心* **终端**　兼顾移动应用、浏览器和电视。
5. *支撑* **业务规模**　题设按五百万日活和人均半小时计算。

### 粗略估算 {#study-part-3}

[回看译文](#part-3) · [图 14-2](#fig-14-2)
{.study-source}

6. *核心* **存储口径**　按新增上传量估算每天 150 TB。
7. *核心* **分发口径**　按播放次数和每次传输字节数估算。
8. *支撑* **每日播放量**　五百万用户每人五次，共两千五百万次。
9. *背景* **单价假设**　按每 GB 两美分计算约每天 15 万美元。

### 第二步　提出总体设计并达成共识 {#study-part-4}

[回看译文](#part-4) · [图 14-3](#fig-14-3)
{.study-source}

10. *核心* **播放路径**　CDN 负责向终端传输媒体。
11. *核心* **业务路径**　API 提供推荐、上传地址和元数据操作。

### 视频上传流程 {#study-part-5}

[回看译文](#part-5) · [图 14-4](#fig-14-4)
{.study-source}

12. *核心* **状态分离**　原片、可播放文件和描述信息分开保存。
13. *支撑* **完成队列**　用转码完成事件触发元数据更新。
14. *支撑* **缓存用途**　加速读取视频与用户信息。

### 路径 A　上传视频文件 {#study-part-6}

[回看译文](#part-6) · [图 14-5](#fig-14-5)
{.study-source}

15. *核心* **转码完成**　两条分支分别负责文件分发和状态更新。
16. *支撑* **可播放提示**　上传接口最终向客户端报告处理结果。

### 路径 B　更新元数据 {#study-part-7}

[回看译文](#part-7) · [图 14-6](#fig-14-6)
{.study-source}

17. *支撑* **并行操作**　不必等全部文件传完才提交描述信息。

### 视频流式播放 {#study-part-8}

[回看译文](#part-8) · [图 14-7](#fig-14-7)
{.study-source}

18. *核心* **播放起点**　客户端取得足够的数据即可开始播放。
19. *核心* **协议选择**　需要同时考虑编码与播放器兼容性。
20. *支撑* **就近交付**　边缘节点缩短内容传输距离。

### 为什么需要转码 {#study-part-10}

[回看译文](#part-10)
{.study-source}

21. *核心* **体积控制**　压缩能减少存储和传输量。
22. *核心* **终端适配**　不同浏览器和设备支持的格式有差异。
23. *核心* **网络适配**　随带宽变化切换清晰度。
24. *支撑* **容器**　组织音视频与元数据。
25. *支撑* **编解码器**　决定如何压缩与解压。

### 用有向无环图组织任务 {#study-part-11}

[回看译文](#part-11) · [图 14-8](#fig-14-8) · [图 14-9](#fig-14-9) · [图 14-10](#fig-14-10)
{.study-source}

26. *核心* **依赖表达**　任务图决定哪些步骤可以同时执行。
27. *支撑* **视频检查**　提前发现格式与质量异常。
28. *支撑* **编码输出**　同一视频可对应多个分辨率和码率。
29. *支撑* **附加处理**　水印和缩略图可按需求组合。

### 预处理器 {#study-part-13}

[回看译文](#part-13) · [图 14-11](#fig-14-11) · [图 14-12](#fig-14-12) · [图 14-13](#fig-14-13)
{.study-source}

30. *核心* **对齐切分**　以可独立处理的图像组为边界。
31. *核心* **配置建图**　从任务描述生成有先后关系的处理流程。
32. *支撑* **兼容旧端**　设备无法切分时交给服务端。
33. *支撑* **中间状态**　暂存分段数据和元信息。

### DAG 调度器 {#study-part-14}

[回看译文](#part-14) · [图 14-14](#fig-14-14) · [图 14-15](#fig-14-15)
{.study-source}

34. *核心* **阶段调度**　依据依赖关系把可执行任务放入队列。

### 资源管理器 {#study-part-15}

[回看译文](#part-15) · [图 14-16](#fig-14-16) · [图 14-17](#fig-14-17)
{.study-source}

35. *核心* **资源调度**　决定由哪个执行者运行当前任务。
36. *支撑* **任务队列**　保存待运行任务。
37. *支撑* **进程队列**　反映执行者利用情况。
38. *支撑* **运行队列**　记录已分派的任务及执行者。

### 工作进程 {#study-part-16}

[回看译文](#part-16) · [图 14-18](#fig-14-18) · [图 14-19](#fig-14-19)
{.study-source}

39. *支撑* **分工**　按任务类型组织执行能力。

### 临时存储与输出 {#study-part-17}

[回看译文](#part-17) · [图 14-20](#fig-14-20) · [图 14-21](#fig-14-21)
{.study-source}

40. *核心* **存储选择**　高频小数据进内存，大块媒体进对象存储。
41. *支撑* **生命周期**　处理完成就释放对应临时数据。

### 并行分段上传 {#study-part-19}

[回看译文](#part-19) · [图 14-22](#fig-14-22) · [图 14-23](#fig-14-23)
{.study-source}

42. *核心* **分段收益**　片段可并行传输，失败时缩小重传范围。

### 让上传中心靠近用户 {#study-part-20}

[回看译文](#part-20) · [图 14-24](#fig-14-24)
{.study-source}

43. *支撑* **距离优化**　缩短客户端到上传入口的网络路径。

### 让处理阶段并行 {#study-part-21}

[回看译文](#part-21) · [图 14-25](#fig-14-25) · [图 14-26](#fig-14-26)
{.study-source}

44. *核心* **流水线**　不同片段的下载与编码可以重叠。

### 预签名上传地址 {#study-part-22}

[回看译文](#part-22) · [图 14-27](#fig-14-27)
{.study-source}

45. *核心* **授权路径**　API 负责授权，文件直接传到指定存储位置。

### 保护视频内容 {#study-part-23}

[回看译文](#part-23)
{.study-source}

46. *支撑* **内容保护**　版权管理与加密控制使用权限。
47. *支撑* **可见水印**　在画面中保留视频识别信息。

### 控制分发成本 {#study-part-24}

[回看译文](#part-24) · [图 14-28](#fig-14-28)
{.study-source}

48. *核心* **按热度分发**　优先把高频内容放上 CDN。
49. *核心* **按需编码**　低热度视频减少预生成版本。
50. *支撑* **地域差异**　只在热门地区布置内容。
51. *支撑* **基础设施选择**　大型平台可评估与网络运营商合作。

### 错误处理 {#study-part-25}

[回看译文](#part-25)
{.study-source}

52. *核心* **可恢复错误**　有限重试并准备切换执行者。
53. *核心* **不可恢复错误**　停止关联任务，向客户端报告原因。
54. *支撑* **调度恢复**　重建任务图或重新调度。
55. *支撑* **存储恢复**　利用其他副本并补充失效节点。

### 第四步　总结 {#study-part-26}

[回看译文](#part-26)
{.study-source}

56. *支撑* **直播时限**　实时播放限制了可接受的等待与恢复时间。
57. *支撑* **内容管理**　上传检测与后续举报相结合。

## 四、逻辑关系 {#relations}

- 终端和带宽不同 `--因果-->` 多版本转码
- 任务依赖 `--递进-->` 划分阶段 `--递进-->` 分配执行进程
- 原片上传 `--并列-->` 元数据更新
- 分段上传 `--因果-->` 减少失败时的重传量
- 播放量长尾分布 `--因果-->` 按热度分配 CDN 资源
- 直播时限 `--对比-->` 点播处理时间

## 五、易混淆点 {#mixups}

1. **原片上传结束就可以播放吗？** 转码、存储和分发还可能没有完成。
2. **扩展名能直接说明编码吗？** 扩展名通常提示容器，编解码算法是另一个维度。
3. **DAG 调度器和资源管理器都做什么？** 前者处理任务依赖，后者给就绪的任务分配执行者。
4. **有了消息队列还能跳过依赖吗？** 编码仍需要对应片段的下载结果，队列让多个片段的处理可以重叠。
5. **每天新增 150 TB 就是每天的观看流量吗？** 存储按上传计算，分发按观看次数计算。
6. **所有内容都要预先做完所有画质吗？** 低热度短视频可以考虑按需编码。

## 六、一句话总结 {#takeaway}

分段上传与并行转码缩短等待，按热度和地域分发视频。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
