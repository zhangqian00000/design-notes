# 第 14 章 · 设计 YouTube
# 第 14 章 · 设计 YouTube
[ByteByteGo · Design YouTube](https://bytebytego.com/courses/system-design-interview/design-youtube)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><h3 id="part-1">从创作者上传到观众播放<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h3>
<p>在本章中，你被要求设计 YouTube。这个问题的答案也可以应用到其他面试问题上，比如设计像 Netflix 和 Hulu 这样的视频分享平台。<a href="/design-notes/cases/ch14/#fig-14-1">图 14-1</a> 显示了 YouTube 主页。</p>
<figure id="fig-14-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-1">
  <img src="/design-notes/cases/ch14/fig-14-1.svg" style="aspect-ratio:auto 860 / 402" alt="视频首页中的搜索、推荐和播放入口示意" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-1</span> <span class="td-fig-caption">视频首页中的搜索、推荐和播放入口示意</span></figcaption>
</figure><p>YouTube 看起来很简单：内容创作者上传视频，观众点击播放。真的有那么简单吗？其实没有。在这种简单之下，隐藏着许多复杂的技术。让我们来看看 2020 年 YouTube 的一些令人印象深刻的统计数据、人口统计和趣闻 <a href="/design-notes/cases/ch14/#ref-1">[1]</a> <a href="/design-notes/cases/ch14/#ref-2">[2]</a>。</p>
<p>从用户和创作者的规模来看，YouTube 当时有 <strong>20 亿月活跃用户</strong>和 <strong>5,000 万名创作者</strong>，每天的视频观看量达到 <strong>50 亿次</strong>。在美国，73% 的成年人使用 YouTube。平台还提供 80 种语言版本。</p>
<p>再看流量和收入。YouTube 占当时全球移动互联网流量的 37%。仅 2019 年全年，广告收入就达到 151 亿美元，比 2018 年增长 36%。</p>
<p>从这些统计数据来看，我们知道 YouTube 庞大、全球化，并且赚了很多钱。</p>
<h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>如<a href="/design-notes/cases/ch14/#fig-14-1">图 14-1</a> 所示，除了观看视频之外，你还可以在 YouTube 上做更多事情。例如，评论、分享或点赞视频，将视频保存到播放列表，订阅频道等。在 45 或 60 分钟的面试中设计所有内容是不可能的。因此，提出问题以缩小适用范围非常重要。</p>
<h4 id="谁在看视频每天看多久">谁在看视频，每天看多久？<a class="td-heading-self-link" href="#%e8%b0%81%e5%9c%a8%e7%9c%8b%e8%a7%86%e9%a2%91%e6%af%8f%e5%a4%a9%e7%9c%8b%e5%a4%9a%e4%b9%85" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　最重要的功能是什么？</p>
<p><strong>面试官</strong>　用户可以上传视频，也可以观看视频。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　要支持哪些客户端？</p>
<p><strong>面试官</strong>　移动应用、网页浏览器和智能电视。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　每天有多少活跃用户？</p>
<p><strong>面试官</strong>　500 万人。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　平均每位用户每天使用多长时间？</p>
<p><strong>面试官</strong>　30 分钟。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　需要覆盖海外用户吗？</p>
<p><strong>面试官</strong>　需要，相当一部分用户分布在其他国家和地区。</p>
</blockquote>
<p>观看时长决定了要传输多少视频，观众的位置又决定了这些数据要传多远。再从上传者的角度看，同一段视频还可能要在好几种设备上播放。</p>
<h4 id="允许上传什么哪些能力可以复用">允许上传什么，哪些能力可以复用？<a class="td-heading-self-link" href="#%e5%85%81%e8%ae%b8%e4%b8%8a%e4%bc%a0%e4%bb%80%e4%b9%88%e5%93%aa%e4%ba%9b%e8%83%bd%e5%8a%9b%e5%8f%af%e4%bb%a5%e5%a4%8d%e7%94%a8" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　要接受哪些分辨率的视频？</p>
<p><strong>面试官</strong>　大多数常见分辨率和格式都要支持。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　视频需要加密吗？</p>
<p><strong>面试官</strong>　需要。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　单个视频文件有没有大小限制？</p>
<p><strong>面试官</strong>　平台主要面向中小型视频，每个文件最大 1 GB。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　可以使用亚马逊、谷歌或微软现有的云基础设施吗？</p>
<p><strong>面试官</strong>　可以。对大多数公司来说，从头自建所有基础设施都不现实，建议优先利用已有的云服务。</p>
</blockquote>
<p>因此，后面会把上传和播放分开设计。上传者关心文件能多快传完，观众关心不同网络和设备上的播放体验。把双方的需求放在一起，就得到以下设计目标。</p>
<p>对上传者，视频要尽快传完。对观众，移动应用、浏览器和智能电视都要能流畅播放，并允许调整画质。支撑这两条路径的基础设施还要尽可能节省成本，同时满足高可用性、可扩展性和可靠性要求。</p>
<h3 id="part-3">粗略估算<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<p>以下估算依赖一组简化假设，开始计算前应先和面试官确认。尤其要把每天新增的视频量和每天播放的视频量分开。</p>
<p><strong>上传占用多少空间？</strong> 假设每天有 500 万活跃用户，其中 10% 的人每天上传 1 个视频，每个视频平均 300 MB。一天就新增 50 万个视频，原始文件约占 <strong>500 万 × 10% × 300 MB = 150 TB</strong>。</p>
<p><strong>分发要花多少钱？</strong> 再假设每人每天观看 5 个视频，平均每个传输 0.3 GB。即使同一份视频被反复播放，每次分发仍会产生传输费用。按<a href="/design-notes/cases/ch14/#fig-14-2">图 14-2</a> 的 Amazon CloudFront 示例 <a href="/design-notes/cases/ch14/#ref-3">[3]</a>，假设全部流量都在美国，平均每 GB 收费 0.02 美元。</p>
<p>一天播放约 2,500 万次，传输量约 750 万 GB。只计算播放流量，费用就达到 <strong>500 万 × 5 × 0.3 GB × 0.02 美元/GB = 150,000 美元/天</strong>。这里用的是例题的价格假设，实际账单还取决于地区和用量。</p>
<p>从粗略的成本估算来看，我们知道从 CDN 提供视频费用很高。尽管云服务提供商愿意大幅降低大客户的 CDN 成本，但成本仍然相当可观。我们将深入探讨降低加元成本的方法。</p>
<figure id="fig-14-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-2">
  <img src="/design-notes/cases/ch14/fig-14-2.svg" style="aspect-ratio:auto 990 / 456" alt="原文中的 CloudFront 月流量分档，每格为当时的美元每 GB 价格" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-2</span> <span class="td-fig-caption">原文中的 CloudFront 月流量分档，每格为当时的美元每 GB 价格</span></figcaption>
</figure><h2 id="part-4">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>正如之前所讨论的，面试官建议利用现有的云服务，而不是从零开始构建一切。CDN 和 blob 存储是我们将利用的云服务。有些读者可能会问，为什么不自己动手建造一切呢？原因如下：</p>
<ul>
<li>
<p>系统设计面试并不是从零开始构建一切。在有限的时间内，选择合适的技术来正确完成工作比详细解释技术如何工作更重要。比如，提到用来存储源视频的 blob 存储就足够了。谈论 blob 存储的详细设计可能有点过头了。</p>
</li>
<li>
<p>自建能大规模扩展的对象存储和内容分发网络（CDN），成本都很高。前者负责保存文件，后者负责把内容分发到靠近观众的位置。即使是大公司，也经常复用现有基础设施。书中举的例子是 Netflix 使用亚马逊云服务 <a href="/design-notes/cases/ch14/#ref-4">[4]</a>，Facebook 使用 Akamai 的 CDN <a href="/design-notes/cases/ch14/#ref-5">[5]</a>。</p>
</li>
</ul>
<p>在高层面上，系统由三个组成部分组成（见<a href="/design-notes/cases/ch14/#fig-14-3">图 14-3</a>）。</p>
<figure id="fig-14-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-3">
  <img src="/design-notes/cases/ch14/fig-14-3.svg" style="aspect-ratio:auto 696 / 282" alt="客户端向 CDN 请求视频，其他业务请求交给 API 层" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-3</span> <span class="td-fig-caption">客户端向 CDN 请求视频，其他业务请求交给 API 层</span></figcaption>
</figure><p>用户可以从电脑、手机或智能电视打开 YouTube。浏览推荐、注册账号、申请上传地址，以及更新数据库和缓存里的视频资料，这些请求都由 API 服务器处理。等到用户按下播放键，大量的视频数据则从 CDN 直接流向设备。</p>
<p>结合前面确定的需求，我们依次看两条流程。先跟着创作者上传一段视频，看看系统怎样把它处理成可播放的版本。然后换到观众一侧，看看视频怎样通过网络连续播放。</p>
<h3 id="part-5">视频上传流程<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch14/#fig-14-4">图 14-4</a> 展示了视频上传的高级设计。</p>
<figure id="fig-14-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-4">
  <img src="/design-notes/cases/ch14/fig-14-4.svg" style="aspect-ratio:auto 804 / 556" alt="原片、转码产物与元数据分别存储，通过完成事件联系起来" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-4</span> <span class="td-fig-caption">原片、转码产物与元数据分别存储，通过完成事件联系起来</span></figcaption>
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
<p>元数据库：视频元数据存储在元数据库中。它被分片并复制，以满足性能和高可用性需求。</p>
</li>
<li>
<p>元数据缓存：为提升性能，视频元数据和用户对象被缓存。</p>
</li>
<li>
<p>原始存储：blob 存储系统用于存储原始视频。维基百科中关于 blob 存储的一段引文显示：“二进制大型对象（BLOB）是作为单一实体存储在数据库管理系统中的二进制数据集合”<a href="/design-notes/cases/ch14/#ref-6">[6]</a>。</p>
</li>
<li>
<p><strong>转码服务器</strong>根据目标设备和可用带宽，把原始视频处理成不同编码、分辨率和码率的版本，再按播放协议的要求组织视频片段。</p>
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
<p>现在假设你刚选好一个视频，按下了“上传”。客户端有两件可以同时推进的工作。<strong>路径 A</strong> 上传实际的视频文件，<strong>路径 B</strong> 提交描述这个视频的元数据，包括视频 URL、大小、分辨率、格式和上传者信息等。</p>
<h3 id="part-6">路径 A　视频文件怎样变成可播放的内容？<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-5">
  <img src="/design-notes/cases/ch14/fig-14-5.svg" style="aspect-ratio:auto 804 / 556" alt="转码结束后，一路分发文件，另一路处理完成事件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-5</span> <span class="td-fig-caption">转码结束后，一路分发文件，另一路处理完成事件</span></figcaption>
</figure><p><strong>跟着视频文件看。</strong> 从转码服务器出来的是多个画质版本。观众切换清晰度时，实际取回的是相应版本的视频片段。</p>
<figure id="fig-14-5a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-5a">
  <img src="/design-notes/cases/ch14/fig-14-5a.svg" style="aspect-ratio:auto 540 / 180" alt="文件路径，转码结果通过存储和 CDN 到达播放设备。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-5a</span> <span class="td-fig-caption">文件路径，转码结果通过存储和 CDN 到达播放设备。</span></figcaption>
</figure><p><strong>跟着完成事件看。</strong> 事件只需要告诉后台哪项转码已经结束。工作进程据此更新播放状态，这条路径不需要再次搬运大文件。</p>
<figure id="fig-14-5b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-5b">
  <img src="/design-notes/cases/ch14/fig-14-5b.svg" style="aspect-ratio:auto 540 / 180" alt="完成事件路径，工作进程将可播放状态同步到数据库和缓存。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-5b</span> <span class="td-fig-caption">完成事件路径，工作进程将可播放状态同步到数据库和缓存。</span></figcaption>
</figure><p><a href="/design-notes/cases/ch14/#fig-14-5">图 14-5</a> 的起点是原始存储。视频上传到这里以后，转码服务器取回原文件，开始生成适配不同设备的版本。转码完成时，流程分成两条可以并行推进的分支。</p>
<p><strong>一条分支搬运视频。</strong> 转码后的文件先进入专门的存储，再分发到 CDN。观众点击播放时，设备就可以从离自己较近的节点读取视频。</p>
<p><strong>另一条分支更新状态。</strong> 转码服务把完成事件放进完成队列。完成处理程序由一组工作进程组成，它们不断从队列领取事件，把最新状态写入元数据库并同步更新缓存。</p>
<p>最后，服务器通知上传者的客户端，视频已成功上传并准备好播放。这里区分了两个时刻，原文件上传结束时转码可能还在进行，只有后续处理完成，才可以告诉用户视频已经就绪。</p>
<h3 id="part-7">路径 B　视频资料怎样与文件上传同步进行？<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>在文件上传到原始存储时，客户端并行发送请求以更新视频元数据，如<a href="/design-notes/cases/ch14/#fig-14-6">图 14-6</a> 所示。请求包含视频元数据，包括文件名、大小、格式等。API 服务器会更新元数据缓存和数据库。</p>
<figure id="fig-14-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-6">
  <img src="/design-notes/cases/ch14/fig-14-6.svg" style="aspect-ratio:auto 672 / 228" alt="用户提交元数据，API 层更新缓存和数据库" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-6</span> <span class="td-fig-caption">用户提交元数据，API 层更新缓存和数据库</span></figcaption>
</figure><h3 id="part-8">视频流式播放<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>每当你在 YouTube 上观看视频时，它通常会立即开始流媒体播放，你不必等到整个视频下载完毕。下载意味着整个视频被复制到你的设备，而流媒体则意味着你的设备持续接收来自远程源视频的视频流。当你观看流媒体视频时，客户端会一次加载少量数据，这样你可以立即且持续地观看视频。</p>
<p>在讨论视频流流之前，让我们先看看一个重要概念：流媒体协议。这是一种标准化的方式，用于控制视频流数据传输。流行的流媒体协议包括：</p>
<ul>
<li><strong>MPEG-DASH</strong> 中，MPEG 指动态图像专家组，DASH 指基于 HTTP 的动态自适应流媒体传输。</li>
<li><strong>HLS</strong> 是 HTTP Live Streaming 的缩写，也通过 HTTP 传输媒体片段。</li>
<li><strong>HDS</strong> 是 Adobe 提出的 HTTP Dynamic Streaming，即 HTTP 动态流媒体技术。</li>
</ul>
<p>你不需要完全理解甚至记住那些流式协议名称，因为它们是低层次细节，需要特定的领域知识。这里重要的是要明白，不同的流媒体协议支持不同的视频编码和播放播放器。当我们设计视频流媒体服务时，必须选择合适的流媒体协议来支持我们的使用场景。想了解更多关于流式协议的信息，这里有一篇非常优秀的文章<a href="/design-notes/cases/ch14/#ref-7">[7]</a>。</p>
<p>视频直接从 CDN 进行流媒体传输。离你最近的边缘服务器将传输视频。因此，延迟非常低。<a href="/design-notes/cases/ch14/#fig-14-7">图 14-7</a> 展示了视频流媒体的高水平设计。</p>
<figure id="fig-14-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-7">
  <img src="/design-notes/cases/ch14/fig-14-7.svg" style="aspect-ratio:auto 488 / 316" alt="手机、电脑或电视向附近的 CDN 节点请求媒体流" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-7</span> <span class="td-fig-caption">手机、电脑或电视向附近的 CDN 节点请求媒体流</span></figcaption>
</figure><h2 id="part-9">第三步　深入设计<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h2>
<p>在高层设计中，整个系统被分为两部分：视频上传流程和视频流流程。在本节中，我们将通过重要优化对这两种流程进行优化，并介绍错误处理机制。</p>
<h3 id="part-10">为什么上传后还需要转码？<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h3>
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
<p>容器：这就像一个篮子，里面装着视频文件、音频和元数据。你可以通过文件扩展名（如 .avi、.mov 或 .mp4）来判断容器格式。</p>
</li>
<li>
<p>编解码器：这些是压缩和解压算法，旨在缩小视频大小同时保持视频质量。最常用的视频编解码器是 H.264、VP9 和 HEVC。</p>
</li>
</ul>
<h3 id="part-11">用有向无环图组织转码任务<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>转码视频计算量高且耗时。此外，不同的内容创作者可能有不同的视频处理需求。例如，有些内容创作者要求在视频顶部加水印，有些则自行提供缩略图，有些上传高清视频，而另一些则不要求。</p>
<p>为了支持不同的视频处理流水线并保持高度并行性，重要的是增加一定程度的抽象，并让客户端程序员自行定义要执行哪些任务。例如，Facebook 的流媒体视频引擎采用了有向无环图（DAG）编程模型，该模型将任务分阶段定义，以便它们可以顺序或并行执行 <a href="/design-notes/cases/ch14/#ref-8">[8]</a>。在我们的设计中，我们采用类似的 DAG 模型以实现灵活性和并行性。<a href="/design-notes/cases/ch14/#fig-14-8">图 14-8</a> 表示用于视频转码的 DAG。</p>
<figure id="fig-14-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-8">
  <img src="/design-notes/cases/ch14/fig-14-8.svg" style="aspect-ratio:auto 856 / 678" alt="将原片拆为视频、音频与元数据，处理后再合成" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-8</span> <span class="td-fig-caption">将原片拆为视频、音频与元数据，处理后再合成</span></figcaption>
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
<p>水印：覆盖在视频顶部的图像叠加层包含关于你视频的识别信息。</p>
</li>
</ul>
<figure id="fig-14-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-9">
  <img src="/design-notes/cases/ch14/fig-14-9.svg" style="aspect-ratio:auto 636 / 475" alt="同一原片可生成从 360p 到 4K 的多个输出版本" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-9</span> <span class="td-fig-caption">同一原片可生成从 360p 到 4K 的多个输出版本</span></figcaption>
</figure><h3 id="part-12">视频转码架构<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>利用云服务的拟议视频转码架构如<a href="/design-notes/cases/ch14/#fig-14-10">图 14-10</a> 所示。</p>
<figure id="fig-14-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-10">
  <img src="/design-notes/cases/ch14/fig-14-10.svg" style="aspect-ratio:auto 925 / 258" alt="云端转码流程中的六个主要组件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-10</span> <span class="td-fig-caption">云端转码流程中的六个主要组件</span></figcaption>
</figure><p>该架构包含六个主要组件：预处理器、DAG 调度器、资源管理器、工作进程、临时存储以及作为输出的编码视频。让我们仔细看看每个组成部分。</p>
<h3 id="part-13">预处理器<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-11">
  <img src="/design-notes/cases/ch14/fig-14-11.svg" style="aspect-ratio:auto 925 / 258" alt="预处理器位于整个转码流程的起点" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-11</span> <span class="td-fig-caption">预处理器位于整个转码流程的起点</span></figcaption>
</figure><p>预处理器先处理视频分段，再根据配置生成任务依赖图，同时还要缓存分段并保存可供重试的数据。</p>
<p><strong>按画面组分段。</strong> 一组按特定顺序排列的视频帧称为画面组（GOP）。切分时要让片段边界与 GOP 对齐，这样，通常只有几秒钟的片段就能作为独立单元处理。部分旧版移动设备或浏览器无法自行分段，预处理器就要在服务端替它们完成这一步。</p>
<p><strong>生成任务依赖图。</strong> 预处理器读取客户端开发者编写的配置文件，生成 DAG。<a href="/design-notes/cases/ch14/#fig-14-12">图 14-12</a> 把它简化成两个节点和一条边，用来说明一项任务怎样依赖另一项任务。</p>
<figure id="fig-14-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-12">
  <img src="/design-notes/cases/ch14/fig-14-12.svg" style="aspect-ratio:auto 492 / 124" alt="下载任务完成后，转码任务才能取得输入" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-12</span> <span class="td-fig-caption">下载任务完成后，转码任务才能取得输入</span></figcaption>
</figure><p>此 DAG 表示由以下两个配置文件生成（见<a href="/design-notes/cases/ch14/#fig-14-13">图 14-13</a>）：</p>
<figure id="fig-14-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-13">
  <img src="/design-notes/cases/ch14/fig-14-13.svg" style="aspect-ratio:auto 860 / 354" alt="两个任务的配置及输入输出关系，依据文献 \[9\] 重绘" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-13</span> <span class="td-fig-caption">两个任务的配置及输入输出关系，依据文献 <a href="#ref-9">[9]</a> 重绘</span></figcaption>
</figure><p><strong>缓存分段并保留重试数据。</strong> 预处理器缓存分段后的视频，同时把 GOP 和元数据写入临时存储。这样，即使一次编码失败，系统也能利用已保存的输入重新执行，无须从头上传整段视频。</p>
<h3 id="part-14">调度器<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-14">
  <img src="/design-notes/cases/ch14/fig-14-14.svg" style="aspect-ratio:auto 925 / 258" alt="DAG 调度器读取任务依赖，准备可执行阶段" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-14</span> <span class="td-fig-caption">DAG 调度器读取任务依赖，准备可执行阶段</span></figcaption>
</figure><p>DAG 调度器将 DAG 图拆分为任务阶段，并将其放入资源管理器中的任务队列中。<a href="/design-notes/cases/ch14/#fig-14-15">图 14-15</a> 展示了 DAG 调度器工作原理的示例。</p>
<figure id="fig-14-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-15">
  <img src="/design-notes/cases/ch14/fig-14-15.svg" style="aspect-ratio:auto 684 / 468" alt="视频和音频分支各自展开，视频编码与缩略图可以并行" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-15</span> <span class="td-fig-caption">视频和音频分支各自展开，视频编码与缩略图可以并行</span></figcaption>
</figure><p>沿<a href="/design-notes/cases/ch14/#fig-14-15">图 14-15</a> 从左向右看，第一阶段先分离出视频、音频和元数据三路内容。到了第二阶段，视频分支又拆成视频编码和生成缩略图两项任务，音频分支则可以同时进行音频编码。只要各自依赖的输入已经准备好，这些任务就能并行执行。</p>
<h3 id="part-15">资源管理器<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-16" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-16">
  <img src="/design-notes/cases/ch14/fig-14-16.svg" style="aspect-ratio:auto 925 / 258" alt="资源管理器为就绪任务匹配合适的工作进程" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-16</span> <span class="td-fig-caption">资源管理器为就绪任务匹配合适的工作进程</span></figcaption>
</figure><p><a href="/design-notes/cases/ch14/#fig-14-17">图 14-17</a> 里的资源管理器要同时回答三个问题。还有什么工作没做？谁有能力接手？哪些任务正在运行？为此，它维护三个队列和一个任务调度器。</p>
<ul>
<li><strong>任务队列</strong>按优先级保存待执行的任务。</li>
<li><strong>工作进程队列</strong>按优先级记录各个工作进程的资源使用情况，供调度器挑选。</li>
<li><strong>运行队列</strong>记录已经开始的任务，以及每个任务目前由哪个进程执行。</li>
</ul>
<p>任务调度器根据前两个队列选出合适的任务和进程，安排执行后，再用第三个队列跟踪进展。</p>
<figure id="fig-14-17" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-17">
  <img src="/design-notes/cases/ch14/fig-14-17.svg" style="aspect-ratio:auto 738 / 330" alt="调度器从两个优先队列选取任务与执行者，并维护运行记录" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-17</span> <span class="td-fig-caption">调度器从两个优先队列选取任务与执行者，并维护运行记录</span></figcaption>
</figure><p>调度器先从任务队列挑出优先级最高的任务，再到工作进程队列中寻找最适合执行它的空闲进程。选定之后，调度器通知这个进程开始工作。</p>
<p>任务一旦启动，调度器就把任务与执行它的进程配成一对，记录在运行队列里。这样，资源管理器随时能查到“哪台机器正在处理哪一段视频”。等任务完成，再把这条运行记录移除。</p>
<h3 id="part-16">谁来执行具体的处理任务？<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-18" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-18">
  <img src="/design-notes/cases/ch14/fig-14-18.svg" style="aspect-ratio:auto 925 / 258" alt="工作进程实际执行 DAG 定义的任务" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-18</span> <span class="td-fig-caption">工作进程实际执行 DAG 定义的任务</span></figcaption>
</figure><p>工作进程运行 DAG 中定义的任务。不同的工作进程可能执行不同的任务，如<a href="/design-notes/cases/ch14/#fig-14-19">图 14-19</a> 所示。</p>
<figure id="fig-14-19" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-19">
  <img src="/design-notes/cases/ch14/fig-14-19.svg" style="aspect-ratio:auto 522 / 198" alt="水印、编码、缩略图和合成各有专门的处理进程" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-19</span> <span class="td-fig-caption">水印、编码、缩略图和合成各有专门的处理进程</span></figcaption>
</figure><h3 id="part-17">中间结果和最终视频放在哪里？<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<figure id="fig-14-20" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-20">
  <img src="/design-notes/cases/ch14/fig-14-20.svg" style="aspect-ratio:auto 925 / 258" alt="预处理器和工作进程共享中间结果" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-20</span> <span class="td-fig-caption">预处理器和工作进程共享中间结果</span></figcaption>
</figure><p>这里使用多个存储系统。存储系统的选择取决于数据类型、数据大小、访问频率、数据寿命等因素。例如，元数据经常被工作进程访问，且数据大小通常较小。因此，将元数据缓存在内存中是个好主意。对于视频或音频数据，我们会将它们存放在 blob 存储中。在相应的视频处理完成后，临时存储中的数据会被释放出来。</p>
<h4 id="输出编码后的视频">输出编码后的视频<a class="td-heading-self-link" href="#%e8%be%93%e5%87%ba%e7%bc%96%e7%a0%81%e5%90%8e%e7%9a%84%e8%a7%86%e9%a2%91" aria-label="链接到此标题"></a>
</h4>
<figure id="fig-14-21" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-21">
  <img src="/design-notes/cases/ch14/fig-14-21.svg" style="aspect-ratio:auto 925 / 258" alt="编码完成后生成可供分发的视频文件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-21</span> <span class="td-fig-caption">编码完成后生成可供分发的视频文件</span></figcaption>
</figure><p>编码视频是编码流程的最终输出。这里有一个输出示例：funny_720p.mp4。</p>
<h2 id="part-18">系统优化<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h2>
<p>此时，你应该对视频上传流程、视频流流程和视频转码有充分了解。接下来，我们将通过优化系统进行优化，包括速度、安全性和成本节约。</p>
<h3 id="part-19">把视频切成小段并行上传<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h3>
<p>把整个视频作为一个整体上传效率很低。我们可以按共和党阵营将视频拆分成更小的部分，如<a href="/design-notes/cases/ch14/#fig-14-22">图 14-22</a> 所示。</p>
<figure id="fig-14-22" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-22">
  <img src="/design-notes/cases/ch14/fig-14-22.svg" style="aspect-ratio:auto 699 / 112" alt="沿 GOP 边界将原片拆成多个片段" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-22</span> <span class="td-fig-caption">沿 GOP 边界将原片拆成多个片段</span></figcaption>
</figure><p>这使得上一次上传失败时可以快速恢复上传。客户端可以实现由 GOP 分割视频文件的工作，以提升上传速度，如<a href="/design-notes/cases/ch14/#fig-14-23">图 14-23</a> 所示。</p>
<figure id="fig-14-23" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-23">
  <img src="/design-notes/cases/ch14/fig-14-23.svg" style="aspect-ratio:auto 720 / 330" alt="客户端同时把多个图像组传给原始存储" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-23</span> <span class="td-fig-caption">客户端同时把多个图像组传给原始存储</span></figcaption>
</figure><h3 id="part-20">让上传中心靠近用户<a class="td-heading-self-link" href="#part-20" aria-label="链接到此标题"></a>
</h3>
<p>提升上传速度的另一种方法是在全球各地设立多个上传中心（见<a href="/design-notes/cases/ch14/#fig-14-24">图 14-24</a>）。美国用户可以向北美上传中心上传视频，中国用户则可以向亚洲上传中心上传视频。为此，我们使用 CDN 作为上传中心。</p>
<figure id="fig-14-24" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-24">
  <img src="/design-notes/cases/ch14/fig-14-24.svg" style="aspect-ratio:auto 828 / 226" alt="北美、南美、欧洲和亚洲各自提供就近上传入口" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-24</span> <span class="td-fig-caption">北美、南美、欧洲和亚洲各自提供就近上传入口</span></figcaption>
</figure><h3 id="part-21">让不同处理阶段同时工作<a class="td-heading-self-link" href="#part-21" aria-label="链接到此标题"></a>
</h3>
<p>实现低延迟需要大量努力。另一种优化是构建松耦合系统并实现高并行性。</p>
<p>我们的设计需要一些修改以实现高并行度。让我们聚焦一下视频从原始存储传输到 CDN 的流程。流量如<a href="/design-notes/cases/ch14/#fig-14-25">图 14-25</a> 所示，显示输出依赖于前一步的输入。这种依赖使得并行处理变得困难。</p>
<figure id="fig-14-25" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-25">
  <img src="/design-notes/cases/ch14/fig-14-25.svg" style="aspect-ratio:auto 594 / 224" alt="下载、编码、上传三个模块直接相连" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-25</span> <span class="td-fig-caption">下载、编码、上传三个模块直接相连</span></figcaption>
</figure><p><a href="/design-notes/cases/ch14/#fig-14-26">图 14-26</a> 在处理阶段之间加入了消息队列。以前，编码模块要同步等待下载模块交出结果。现在，每下载好一个片段，下载模块就可以把就绪事件放入队列，编码进程则从中领取已经准备好的任务。</p>
<p>同一个片段仍然要先下载才能编码。并行发生在不同片段之间，例如第二段还在下载时，第一段已经可以开始编码。只要队列里有足够多的就绪任务，多个编码进程也能同时工作。</p>
<figure id="fig-14-26" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-26">
  <img src="/design-notes/cases/ch14/fig-14-26.svg" style="aspect-ratio:auto 885 / 234" alt="队列连接各处理模块，让不同片段在不同阶段同时推进" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-26</span> <span class="td-fig-caption">队列连接各处理模块，让不同片段在不同阶段同时推进</span></figcaption>
</figure><h3 id="part-22">用预签名 URL 控制上传权限<a class="td-heading-self-link" href="#part-22" aria-label="链接到此标题"></a>
</h3>
<p>安全性是任何产品最重要的方面之一。为确保只有授权用户将视频上传到正确的位置，我们引入了预签名的 URL，如<a href="/design-notes/cases/ch14/#fig-14-27">图 14-27</a> 所示。</p>
<figure id="fig-14-27" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-27">
  <img src="/design-notes/cases/ch14/fig-14-27.svg" style="aspect-ratio:auto 732 / 316" alt="先向 API 申请指定位置的上传地址，再向对象存储发送文件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-27</span> <span class="td-fig-caption">先向 API 申请指定位置的上传地址，再向对象存储发送文件</span></figcaption>
</figure><p>客户端先向 API 服务器发送 HTTP 请求，申请上传指定对象的权限。服务器把授权写进一个有时效的地址，作为响应返回给客户端。客户端拿到地址以后，就可以直接把视频上传到指定的存储位置。</p>
<p>Amazon S3 把这样的地址叫作<strong>预签名 URL</strong>。其他云厂商也提供类似能力，例如 Microsoft Azure Blob 存储使用的名称是共享访问签名 <a href="/design-notes/cases/ch14/#ref-10">[10]</a>。</p>
<h3 id="part-23">如何保护创作者的视频内容？<a class="td-heading-self-link" href="#part-23" aria-label="链接到此标题"></a>
</h3>
<p>许多内容创作者不愿意在网上发布视频，因为他们担心自己的原创视频会被盗用。为了保护受版权保护的视频，我们可以采取以下三种安全措施之一：</p>
<ul>
<li>
<p>数字版权管理（DRM）系统：三大主要 DRM 系统是 Apple FairPlay、Google Widevine 和 Microsoft PlayReady。</p>
</li>
<li>
<p>AES 加密：你可以对视频进行加密并配置授权策略。加密后的视频将在播放时被解密。这确保只有授权用户才能观看加密视频。</p>
</li>
<li>
<p>视觉水印：这是覆盖在视频上方的图像叠加层，包含视频的识别信息。它可以是你的公司标志或公司名称。</p>
</li>
</ul>
<h3 id="part-24">怎样控制视频分发成本？<a class="td-heading-self-link" href="#part-24" aria-label="链接到此标题"></a>
</h3>
<p>CDN 是我们系统中至关重要的组成部分。它确保全球范围内的快速视频传输。然而，从初步计算来看，我们知道 CDN 成本很高，尤其是在数据量较大的情况下。我们如何降低成本？</p>
<p>以往研究表明，YouTube 视频流遵循长尾分布<a href="/design-notes/cases/ch14/#ref-11">[11]</a><a href="/design-notes/cases/ch14/#ref-12">[12]</a>。这意味着少数热门视频被频繁访问，但许多视频几乎没有观众。基于这一观察，我们实施了一些优化：</p>
<p><a href="/design-notes/cases/ch14/#fig-14-28">图 14-28</a> 给出了一种按热度分配存储和流量的办法。最热门的视频由 CDN 就近分发，其他访问量较小的视频则直接从大容量视频存储服务器提供。</p>
<figure id="fig-14-28" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="14-28">
  <img src="/design-notes/cases/ch14/fig-14-28.svg" style="aspect-ratio:auto 598 / 300" alt="热门视频从 CDN 分发，长尾内容从视频服务器读取" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 14-28</span> <span class="td-fig-caption">热门视频从 CDN 分发，长尾内容从视频服务器读取</span></figcaption>
</figure><p>对于较不热门的内容，我们可能不需要存储许多编码版本的视频。短视频可以按需编码。</p>
<p>有些视频仅在某些地区受欢迎。无需将这些视频分发到其他地区。</p>
<p>像 Netflix 一样搭建自己的 CDN，并与互联网服务提供商（ISP）合作。构建你的 CDN 是一个庞大的项目;不过，这对大型流媒体公司来说可能有道理。ISP 可以是 Comcast、AT&amp;T、Verizon 或其他互联网服务提供商。ISP 遍布全球，且与用户距离很近。通过与 ISP 合作，你可以提升观看体验并降低带宽费用。</p>
<p>所有这些优化都是基于内容受欢迎程度、用户访问模式、视频尺寸等。在进行任何优化之前，分析历史浏览模式非常重要。以下是关于这个话题的一些有趣文章：<a href="/design-notes/cases/ch14/#ref-12">[12]</a> <a href="/design-notes/cases/ch14/#ref-13">[13]</a>。</p>
<h2 id="part-25">错误处理<a class="td-heading-self-link" href="#part-25" aria-label="链接到此标题"></a>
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
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col">出现问题的环节</th>
      <th scope="col">怎样继续处理</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>上传或转码暂时失败</td>
      <td>上传失败时先做有限次数的重试，转码失败则重新执行相应任务。</td>
    </tr>
    <tr>
      <td>客户端无法分段</td>
      <td>旧客户端如果不能按 GOP 边界切分，就上传整个文件，让服务器完成分段。</td>
    </tr>
    <tr>
      <td>预处理器或 DAG 调度器出错</td>
      <td>预处理器失败时重新生成 DAG，调度器失败时重新调度任务。</td>
    </tr>
    <tr>
      <td>资源管理器队列或工作进程不可用</td>
      <td>队列故障时启用副本。进程故障时，把任务交给新的工作进程重试。</td>
    </tr>
    <tr>
      <td>API 服务器下线</td>
      <td>API 层无状态，请求可以改由另一台服务器接手。</td>
    </tr>
    <tr>
      <td>元数据缓存节点下线</td>
      <td>从其他副本读取，并启动新节点替换故障节点。</td>
    </tr>
    <tr>
      <td>元数据库主节点故障</td>
      <td>从副本中选出新的主节点，恢复写入。</td>
    </tr>
    <tr>
      <td>元数据库从节点故障</td>
      <td>先改从其他副本读取，再启动一台数据库服务器替换故障节点。</td>
    </tr>
  </tbody>
</table>
</div>

<h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们介绍了像 YouTube 这样的视频流媒体服务的架构设计。如果面试结束时有额外时间，以下是一些补充点：</p>
<ul>
<li>
<p>扩展 API 层：由于 API 服务器是无状态的，可以轻松地横向扩展 API 层。</p>
</li>
<li>
<p>扩展数据库：你可以讨论数据库复制和分片。</p>
</li>
<li>
<p><strong>如果改做直播呢？</strong> 直播一边录制一边播放，同样需要上传、编码和分发，但观众对延迟更敏感，因而可能需要不同的播放协议。数据本来就以小片段实时到达，对整段文件并行处理的需求相对较低。故障处理也要跟上直播节奏，不能让观众一直等着耗时的恢复操作。</p>
</li>
<li>
<p>视频下架：侵犯版权、色情或其他非法行为的视频将被删除。有些可以被系统在上传过程中发现，而另一些则可能通过用户令牌发现。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-26">参考资料<a class="td-heading-self-link" href="#part-26" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>YouTube 的用户和使用量统计<a href="https://www.omnicoreagency.com/youtube-statistics/" target="_blank" rel="noopener noreferrer">https://www.omnicoreagency.com/youtube-statistics/</a></div></li>
<li id="ref-2"><span>[2]</span><div>YouTube 2019 年用户画像<a href="https://blog.hubspot.com/marketing/youtube-demographics" target="_blank" rel="noopener noreferrer">https://blog.hubspot.com/marketing/youtube-demographics</a></div></li>
<li id="ref-3"><span>[3]</span><div>Amazon CloudFront 定价<a href="https://aws.amazon.com/cloudfront/pricing/" target="_blank" rel="noopener noreferrer">https://aws.amazon.com/cloudfront/pricing/</a></div></li>
<li id="ref-4"><span>[4]</span><div>Netflix 在 AWS 上的架构实践<a href="https://aws.amazon.com/solutions/case-studies/netflix/" target="_blank" rel="noopener noreferrer">https://aws.amazon.com/solutions/case-studies/netflix/</a></div></li>
<li id="ref-5"><span>[5]</span><div>Akamai 内容分发网络<a href="https://www.akamai.com/" target="_blank" rel="noopener noreferrer">https://www.akamai.com/</a></div></li>
<li id="ref-6"><span>[6]</span><div>二进制大对象 BLOB<a href="https://en.wikipedia.org/wiki/Binary_large_object" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Binary_large_object</a></div></li>
<li id="ref-7"><span>[7]</span><div>流媒体传输协议概览<a href="https://www.dacast.com/blog/streaming-protocols/" target="_blank" rel="noopener noreferrer">https://www.dacast.com/blog/streaming-protocols/</a></div></li>
<li id="ref-8"><span>[8]</span><div>Facebook 的分布式视频处理系统 SVE<a href="https://www.cs.princeton.edu/~wlloyd/papers/sve-sosp17.pdf" target="_blank" rel="noopener noreferrer">https://www.cs.princeton.edu/~wlloyd/papers/sve-sosp17.pdf</a></div></li>
<li id="ref-9"><span>[9]</span><div>微博视频处理架构<a href="https://www.upyun.com/opentalk/399.html" target="_blank" rel="noopener noreferrer">https://www.upyun.com/opentalk/399.html</a></div></li>
<li id="ref-10"><span>[10]</span><div>通过共享访问签名委派访问权限<a href="https://docs.microsoft.com/en-us/rest/api/storageservices/delegate-access-with-shared-access-signature" target="_blank" rel="noopener noreferrer">https://docs.microsoft.com/en-us/rest/api/storageservices/delegate-access-with-shared-access-signature</a></div></li>
<li id="ref-11"><span>[11]</span><div>YouTube 早期工程师谈系统扩展<a href="https://www.youtube.com/watch?v=w5WVu624fY8" target="_blank" rel="noopener noreferrer">https://www.youtube.com/watch?v=w5WVu624fY8</a></div></li>
<li id="ref-12"><span>[12]</span><div>基于 YouTube 测量的短视频分享特征研究<a href="https://arxiv.org/pdf/0707.3670.pdf" target="_blank" rel="noopener noreferrer">https://arxiv.org/pdf/0707.3670.pdf</a></div></li>
<li id="ref-13"><span>[13]</span><div>Netflix Open Connect 如何衡量内容热度<a href="https://netflixtechblog.com/content-popularity-for-open-connect-b86d56f613b" target="_blank" rel="noopener noreferrer">https://netflixtechblog.com/content-popularity-for-open-connect-b86d56f613b</a></div></li>
</ol>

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
