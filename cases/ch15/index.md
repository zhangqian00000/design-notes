# 第 15 章 · 设计 Google Drive
# 第 15 章 · 设计 Google Drive
[ByteByteGo · Design Google Drive](https://bytebytego.com/courses/system-design-interview/design-google-drive)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p><span id="part-1"></span></p>
<p>近年来，Google Drive、Dropbox、Microsoft OneDrive 和 Apple iCloud 等云存储服务变得非常流行。在本章中，你被要求设计 Google Drive。</p>
<p>在进入设计之前，让我们先花点时间了解一下 Google Drive。Google 云端硬盘是一款文件存储与同步服务，帮助您将文档、照片、视频及其他文件存储到云端。你可以在任何电脑、智能手机和平板电脑上访问你的文件。您可以轻松与朋友、家人和同事共享这些文件<a href="/design-notes/cases/ch15/#ref-1">[1]</a>。<a href="/design-notes/cases/ch15/#fig-15-1">图 15-1</a> 和<a href="/design-notes/cases/ch15/#fig-15-2">图 15-2</a> 分别展示了 Google Drive 在浏览器和移动应用上的样子。</p>
<figure id="fig-15-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-1">
  <img src="/design-notes/cases/ch15/fig-15-1.svg" alt="网页端的文件列表、所有者和修改时间" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-1</span> <span class="td-fig-caption">网页端的文件列表、所有者和修改时间</span></figcaption>
</figure><figure id="fig-15-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-2">
  <img src="/design-notes/cases/ch15/fig-15-2.svg" alt="移动端的文件与文件夹列表" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-2</span> <span class="td-fig-caption">移动端的文件与文件夹列表</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>设计 Google Drive 是一个大型项目，因此提出问题以缩小范围非常重要。</p>
<blockquote>
<p>候选人 ：最重要的特征是什么？<br>
面试官：上传和下载文件、文件同步和通知。</p>
</blockquote>
<blockquote>
<p>候选人 ：这是移动应用、网页应用，还是两者兼有？<br>
面试官 ：两者都有。</p>
</blockquote>
<blockquote>
<p>候选人 ：支持的文件格式有哪些？<br>
面试官 ：任何文件类型。</p>
</blockquote>
<blockquote>
<p>候选人 ：文件需要加密吗？<br>
面试官 ：是的，存储中的文件必须加密。</p>
</blockquote>
<blockquote>
<p>候选人 ：有文件大小限制吗？<br>
面试官 ：是的，文件必须是 10 GB 或更小。</p>
</blockquote>
<blockquote>
<p>候选人 ：这款产品有多少用户？<br>
面试官 ：1000 万日活跃用户（DAU）。</p>
</blockquote>
<p>本章重点介绍以下特征：</p>
<ul>
<li>
<p>添加文件。添加文件最简单的方式是将文件拖放到 Google 云端硬盘。</p>
</li>
<li>
<p>Download files. 下载文件。</p>
</li>
<li>
<p>跨多设备同步文件。当文件添加到一个设备时，它会自动同步到其他设备。</p>
</li>
<li>
<p>参见文件修订。</p>
</li>
<li>
<p>与您的朋友、家人和同事共享文件</p>
</li>
<li>
<p>当文件被编辑、删除或与您共享时发送通知。</p>
</li>
</ul>
<p>本章未讨论的功能包括：</p>
<ul>
<li>Google 文档编辑与协作。Google 文档允许多人同时编辑同一份文档。这超出了我们的设计范围。</li>
</ul>
<p>除了澄清需求外，理解非功能性需求也很重要：</p>
<ul>
<li>
<p>可靠性。可靠性对存储系统极为重要。数据丢失是不可接受的。</p>
</li>
<li>
<p>快速同步。如果文件同步耗时过长，用户会变得不耐烦并放弃该产品。</p>
</li>
<li>
<p>带宽使用。如果某个产品占用大量不必要的网络带宽，用户会感到不满意，尤其是当他们使用移动数据套餐时。</p>
</li>
<li>
<p>可扩展性。系统应能应对大量流量。</p>
</li>
<li>
<p>高可用性。当部分服务器离线、运行速度变慢或出现突发网络错误时，用户仍应能使用该系统。</p>
</li>
</ul>
<h3 id="part-3">粗略估算<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<ul>
<li>
<p>假设该应用有 5000 万注册用户和 1000 万 DAU。</p>
</li>
<li>
<p>用户可获得 10GB 免费空间。</p>
</li>
<li>
<p>假设用户每天上传 2 个文件。平均文件大小为 500 KB。</p>
</li>
<li>
<p>读写比例为1：1。</p>
</li>
<li>
<p>总分配空间：5000 万 * 10 GB = 500 Petabyte</p>
</li>
<li>
<p>上传 API 的 QPS：1000 万 * 2 次上传 / 24 小时 / 3600 秒 = ~ 240</p>
</li>
<li>
<p>峰值 QPS = QPS * 2 = 480</p>
</li>
</ul>
<h2 id="part-4">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>我们不会从一开始展示高层设计图，而是采用稍有不同的方法。我们先从一个简单的方法开始：在单一服务器上构建所有内容。然后，逐步扩展以支持数百万用户。通过完成这个练习，它会让你重新回忆课程中涉及的一些重要主题。</p>
<h3 id="part-5">从一台服务器开始<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>让我们先从如下列出的单台服务器配置开始：</p>
<ul>
<li>
<p>用于上传和下载文件的 Web 服务器。</p>
</li>
<li>
<p>一个数据库，用于跟踪元数据，比如用户数据、登录信息、文件信息等。</p>
</li>
<li>
<p>用于存储文件的存储系统。我们为存储文件分配了 1TB 的存储空间。</p>
</li>
</ul>
<p>我们花了几个小时搭建一个 Apache Web 服务器、一个 MySql 数据库，以及一个名为 drive/ 的目录作为根目录，用来存储上传的文件。在驱动器/ 目录下，有一个目录列表，称为命名空间。每个命名空间包含该用户的所有上传文件。服务器上的文件名与原始文件名保持不变。每个文件或文件夹可以通过连接命名空间和相对路径来唯一标识。</p>
<p><a href="/design-notes/cases/ch15/#fig-15-3">图 15-3</a> 展示了左侧 /drive 目录的样子，右侧则是展开视图的示例。</p>
<figure id="fig-15-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-3">
  <img src="/design-notes/cases/ch15/fig-15-3.svg" alt="展开 drive 根目录，三个用户的文件分别放入各自目录" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-3</span> <span class="td-fig-caption">展开 drive 根目录，三个用户的文件分别放入各自目录</span></figcaption>
</figure><h3 id="part-6">三个主要 API<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>这些 API 是什么样的？我们主要需要三个 API：上传文件、下载文件和获取文件修订。</p>
<h4 id="upload-file">1. 将文件上传到 Google 云端硬盘<a class="td-heading-self-link" href="#upload-file" aria-label="链接到此标题"></a>
</h4>
<p>支持两种上传类型：</p>
<ul>
<li>
<p>简单上传。当文件大小较小时，请使用此上传类型。</p>
</li>
<li>
<p>可续上传。当文件大小较大且网络中断的可能性较高时，请使用此上传类型。</p>
</li>
</ul>
<p>以下是可恢复上传 API 的一个示例：</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://api.example.com/files/upload?uploadType=resumable</span></span></code></pre></div></div>
</div>
<p>参数：</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">uploadType=resumable</span></span></code></pre></div></div>
</div>
<ul>
<li><code>data</code>：要上传的本地文件。</li>
</ul>
<p>可恢复上传通过以下三个步骤实现 <a href="/design-notes/cases/ch15/#ref-2">[2]</a>：</p>
<ul>
<li>
<p>发送初始请求以获取可恢复的 URL。</p>
</li>
<li>
<p>上传数据并监控上传状态。</p>
</li>
<li>
<p>如果上传受到干扰，请继续上传。</p>
</li>
</ul>
<h4 id="download-file">2. 从 Google Drive 下载文件<a class="td-heading-self-link" href="#download-file" aria-label="链接到此标题"></a>
</h4>
<p>示例 API：</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-2" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://api.example.com/files/download</span></span></code></pre></div></div>
</div>
<p>参数：</p>
<ul>
<li><code>path</code>：下载文件路径。</li>
</ul>
<p>示例参数：</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-3" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="3">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;path&#34;</span><span class="p">:</span> <span class="s2">&#34;/recipes/soup/best_soup.txt&#34;</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<h4 id="list-revisions">3. 获取文件修订<a class="td-heading-self-link" href="#list-revisions" aria-label="链接到此标题"></a>
</h4>
<p>示例 API：</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-4" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-4-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://api.example.com/files/list_revisions</span></span></code></pre></div></div>
</div>
<p>参数：</p>
<ul>
<li>
<p><code>path</code>：您想要获取修订历史的文件路径。</p>
</li>
<li>
<p><code>limit</code>：返回的最大修订次数。</p>
</li>
</ul>
<p>示例参数：</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-5" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="4">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-5-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;path&#34;</span><span class="p">:</span> <span class="s2">&#34;/recipes/soup/best_soup.txt&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;limit&#34;</span><span class="p">:</span> <span class="mi">20</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<p>所有 API 都需要用户认证并使用 HTTPS。安全套接字层（SSL）保护客户端与后端服务器之间的数据传输。</p>
<h3 id="part-7">远离单一服务器<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>随着更多文件上传，最终你会收到“空间满满”的警报，如<a href="/design-notes/cases/ch15/#fig-15-4">图 15-4</a>所示。</p>
<figure id="fig-15-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-4">
  <img src="/design-notes/cases/ch15/fig-15-4.svg" alt="总容量 1 TB 的分区只剩 10 MB" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-4</span> <span class="td-fig-caption">总容量 1 TB 的分区只剩 10 MB</span></figcaption>
</figure><p>只剩 10 MB 的存储空间了！这是紧急情况，因为用户已经无法上传文件了。我首先想到的解决方案是对数据进行分片，这样数据就存储在多个存储服务器上。<a href="/design-notes/cases/ch15/#fig-15-5">图 15-5</a> 展示了基于 user_id 的分片示例。</p>
<figure id="fig-15-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-5">
  <img src="/design-notes/cases/ch15/fig-15-5.svg" alt="对 user\_id 取模，将用户分到四台服务器" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-5</span> <span class="td-fig-caption">对 user_id 取模，将用户分到四台服务器</span></figcaption>
</figure><p>你熬夜设置数据库分片并密切监控。一切又恢复了顺畅的状态。您已扑灭了火灾，但仍担心存储服务器故障可能导致的数据丢失。你打听一下，你的后端专家朋友 Frank 告诉你，很多领先公司，比如 Netflix 和 Airbnb，都用 Amazon S3 做存储。“Amazon 简单存储服务（Amazon S3）是一款对象存储服务，提供业界领先的可扩展性、数据可用性、安全性和性能”<a href="/design-notes/cases/ch15/#ref-3">[3]</a>。你决定做些调查，看看这是否适合你。</p>
<p>经过大量阅读，你对 S3 存储系统有了较好的理解，并决定将文件存储在 S3 中。Amazon S3 支持同区域复制和跨区域复制。区域是指亚马逊云服务（AWS）设有数据中心的地理区域。如<a href="/design-notes/cases/ch15/#fig-15-6">图 15-6</a> 所示，数据可以在同一区域（左侧）和横区域（右侧）上复制。冗余文件存储在多个区域，以防止数据丢失并确保可用性。桶就像文件系统中的一个文件夹。</p>
<figure id="fig-15-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-6">
  <img src="/design-notes/cases/ch15/fig-15-6.svg" alt="同区域复制与跨区域复制的区别" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-6</span> <span class="td-fig-caption">同区域复制与跨区域复制的区别</span></figcaption>
</figure><p>在将文件放入 S3 后，你终于可以安心睡个好觉，不用担心数据丢失。为了防止类似问题在未来再次发生，你决定进一步研究可以改进的领域。以下是你能找到的一些领域：</p>
<ul>
<li>
<p>负载均衡器：添加负载均衡器以分配网络流量。负载均衡器确保流量分布均匀，如果 Web 服务器宕机，它会重新分配流量。</p>
</li>
<li>
<p>Web 服务器：添加负载均衡器后，可以根据流量负载轻松新增或移除更多 Web 服务器。</p>
</li>
<li>
<p>元数据数据库：将数据库移出服务器以避免单点故障。与此同时，建立数据复制和分片功能，以满足可用性和可扩展性要求。</p>
</li>
<li>
<p>文件存储：Amazon S3 用于文件存储。为确保可用性和耐久性，文件会在两个不同的地理区域复制。</p>
</li>
</ul>
<p>应用上述改进后，您已成功将 Web 服务器、元数据数据库和文件存储从单一服务器中解耦。更新后的设计如<a href="/design-notes/cases/ch15/#fig-15-7">图 15-7</a> 所示。</p>
<figure id="fig-15-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-7">
  <img src="/design-notes/cases/ch15/fig-15-7.svg" alt="入口均衡流量，API 层分别访问元数据库和文件存储" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-7</span> <span class="td-fig-caption">入口均衡流量，API 层分别访问元数据库和文件存储</span></figcaption>
</figure><h3 id="part-8">Sync conflicts 同步冲突<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>对于像 Google Drive 这样的大型存储系统，同步冲突时不时会发生。当两个用户同时修改同一个文件或文件夹时，会发生冲突。我们如何解决这场冲突？我们的策略是：第一个被处理的版本获胜，之后处理的版本获得冲突。<a href="/design-notes/cases/ch15/#fig-15-8">图 15-8</a> 展示了同步冲突的一个示例。</p>
<figure id="fig-15-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-8">
  <img src="/design-notes/cases/ch15/fig-15-8.svg" alt="用户 1 的版本先提交，用户 2 的修改出现冲突" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-8</span> <span class="td-fig-caption">用户 1 的版本先提交，用户 2 的修改出现冲突</span></figcaption>
</figure><p>在<a href="/design-notes/cases/ch15/#fig-15-8">图 15-8</a> 中，用户 1 和用户 2 尝试同时更新同一个文件，但我们的系统首先处理的是用户 1 的文件。用户 1 的更新操作顺利完成，但用户 2 遇到同步冲突。我们该如何解决用户2的冲突？我们的系统会同时呈现同一文件的两个副本：用户 2 的本地副本和服务器上的最新版本（见<a href="/design-notes/cases/ch15/#fig-15-9">图 15-9</a>）。用户 2 可以选择合并两个文件，或用另一个版本覆盖其中一个版本。</p>
<figure id="fig-15-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-9">
  <img src="/design-notes/cases/ch15/fig-15-9.svg" alt="保留服务器版本和用户 2 的冲突副本" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-9</span> <span class="td-fig-caption">保留服务器版本和用户 2 的冲突副本</span></figcaption>
</figure><p>当多个用户同时编辑同一文档时，保持文档同步是很困难的。感兴趣的读者应参考参考资料<a href="/design-notes/cases/ch15/#ref-4">[4]</a><a href="/design-notes/cases/ch15/#ref-5">[5]</a>。</p>
<h3 id="part-9">High-level design 高层次设计<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch15/#fig-15-10">图 15-10</a>展示了所提议的高级设计。让我们来审视系统的每个组成部分。</p>
<figure id="fig-15-10" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-10">
  <img src="/design-notes/cases/ch15/fig-15-10.svg?v=3a079fd05a" alt="云盘整体架构分层：客户端层、访问与业务层、元数据与同步控制面、文件内容数据面以及云对象存储和冷存储" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-10</span> <span class="td-fig-caption">云盘整体架构分层：客户端层、访问与业务层、元数据与同步控制面、文件内容数据面以及云对象存储和冷存储</span></figcaption>
</figure><div class="case-architecture-note">
<strong>读图要点</strong>
<ul>
<li><strong>控制面</strong>负责用户、路径、版本和块顺序等元数据，元数据库不保存文件字节。</li>
<li><strong>数据面</strong>负责把文件拆成块，压缩、加密后写入对象存储，读取时按元数据中的顺序重建文件。</li>
<li><strong>同步面</strong>通过通知服务告诉其他设备有变更，离线设备则从队列补取变更。</li>
</ul>
</div>
<p>用户 ：用户通过浏览器或移动应用使用该应用。</p>
<p>块服务器： 块服务器会把块上传到云存储。块存储，也称为块级存储，是一种在云端环境中存储数据文件的技术。一个文件可以被拆分成多个区块，每个区块都有独特的哈希值，存储在我们的元数据数据库中。每个块被当作独立对象，存储在我们的存储系统（S3）中。要重建文件，块会按特定顺序连接。至于块大小，我们以 Dropbox 为参考：它将块的最大大小设置为 4MB <a href="/design-notes/cases/ch15/#ref-6">[6]</a>。</p>
<p>云存储： 文件被拆分成更小的块，存储在云存储中。</p>
<p>冷藏： 冷存储是一种计算机系统，用于存储非活动数据，这意味着文件在很长时间内不会被访问。</p>
<p>负载均衡器 ：负载均衡器在 API 服务器之间均匀分配请求。</p>
<p>API 服务器： 它们几乎负责除上传流程之外的所有事情。API 服务器用于用户身份验证、管理用户资料、更新文件元数据等。</p>
<p>元数据数据库： 它存储用户、文件、块、版本等元数据。请注意，文件存储在云端，元数据数据库仅包含元数据。</p>
<p>元数据缓存 ：部分元数据被缓存以实现快速检索。</p>
<p>通知服务 ：这是一种发布/订阅系统，允许在特定事件发生时将数据从通知服务传输到客户端。在我们的具体案例中，通知服务会在文件在其他地方添加/编辑/移除时通知相关客户，以便他们提取最新更改。</p>
<p>离线备份队列 ：如果客户端处于离线状态且无法提取最新文件更改，离线备份队列会存储这些信息，以便在客户端在线时同步更改。</p>
<p>我们已经从高层次讨论过 Google Drive 的设计。其中一些组件较为复杂，值得仔细考察;我们将在深入分析中详细讨论这些问题。</p>
<h2 id="part-10">第三步　深入设计<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h2>
<p>在本节中，我们将详细探讨以下内容：分块服务器、元数据数据库、上传流程、下载流程、通知服务、节省存储空间以及故障处理。</p>
<h3 id="part-11">Block servers 分块服务器<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>对于经常更新的大文件，每次更新发送整个文件会消耗大量带宽。为最小化传输的网络流量，提出了两种优化方案：</p>
<ul>
<li>
<p>三角洲同步。当文件被修改时，只有修改过的块会被同步，而不是使用同步算法<a href="/design-notes/cases/ch15/#ref-7">[7]</a> <a href="/design-notes/cases/ch15/#ref-8">[8]</a>对整个文件进行同步。</p>
</li>
<li>
<p>压缩。对块施加压缩可以显著减少数据大小。因此，块会根据文件类型使用压缩算法进行压缩。例如，gzip 和 bzip2 用于压缩文本文件。压缩图片和视频需要不同的压缩算法。</p>
</li>
</ul>
<p>在我们的系统中，区块服务器负责上传文件的繁重工作。块服务器通过将客户端传递的文件拆分成块，压缩每个块并加密来处理文件。与其上传整个文件到存储系统，只传输修改过的块。</p>
<p><a href="/design-notes/cases/ch15/#fig-15-11">图 15-11</a> 显示了添加新文件时块服务器的工作方式。</p>
<figure id="fig-15-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-11">
  <img src="/design-notes/cases/ch15/fig-15-11.svg" alt="分块、压缩、加密和上传的顺序" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-11</span> <span class="td-fig-caption">分块、压缩、加密和上传的顺序</span></figcaption>
</figure><ul>
<li>
<p>文件被拆分成更小的块。</p>
</li>
<li>
<p>每个块都采用压缩算法进行压缩。</p>
</li>
<li>
<p>为确保安全性，每个区块在发送到云存储前都会进行加密。</p>
</li>
<li>
<p>区块会上传到云存储。</p>
</li>
</ul>
<p><a href="/design-notes/cases/ch15/#fig-15-12">图 15-12</a> 展示了差异同步，也就是说只有修改过的块才会被传输到云存储。标注出来的“区块 2”和“区块 5”代表已更改的区块。使用 delta sync 时，只有这两个块会上传到云存储。</p>
<figure id="fig-15-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-12">
  <img src="/design-notes/cases/ch15/fig-15-12.svg" alt="十个块中只有第 2 和第 5 块发生改变" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-12</span> <span class="td-fig-caption">十个块中只有第 2 和第 5 块发生改变</span></figcaption>
</figure><p>分块服务器通过提供差异同步和压缩功能，让我们节省网络流量。</p>
<h3 id="part-12">高一致性要求<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>我们的系统天生要求高度一致性。不同客户端同时以不同方式显示文件是不可接受的。系统需要为元数据缓存层和数据库层提供强一致性。</p>
<p>内存缓存默认采用最终一致性模型，这意味着不同的副本可能拥有不同的数据。为了实现强有力的一致性，我们必须确保以下几点：</p>
<ul>
<li>
<p>缓存副本和主缓存中的数据是一致的。</p>
</li>
<li>
<p>在数据库写入时使缓存失效，以确保缓存和数据库保持相同的值。</p>
</li>
</ul>
<p>在关系型数据库中实现强一致性很容易，因为它保留了 ACID（原子性、一致性、隔离、耐久性）属性<a href="/design-notes/cases/ch15/#ref-9">[9]</a>。然而，NoSQL 数据库默认不支持 ACID 属性。ACID 属性必须通过程序化方式集成到同步逻辑中。在我们的设计中，我们选择关系型数据库，因为 ACID 本身就已得到支持。</p>
<h3 id="part-13">Metadata database 元数据数据库<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch15/#fig-15-13">图 15-13</a> 展示了数据库架构的设计。请注意，这是一个高度简化的版本，因为它只包含最重要的表格和有趣的字段。</p>
<figure id="fig-15-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-13">
  <img src="/design-notes/cases/ch15/fig-15-13.svg" alt="用户、设备、工作区、文件、版本与块之间的关系" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-13</span> <span class="td-fig-caption">用户、设备、工作区、文件、版本与块之间的关系</span></figcaption>
</figure><p>用户 ：用户表包含用户的基本信息，如用户名、电子邮件、头像等。</p>
<p>设备 ：设备表存储设备信息。Push_id 用于发送和接收移动推送通知。请注意，一个用户可以拥有多个设备。</p>
<p>命名空间 ：命名空间是用户的根目录。</p>
<p>文件： 文件表存储与最新文件相关的所有内容。</p>
<p>它存储文件的版本历史。现有行为只读，以保持文件修订历史的完整性。</p>
<p>块 ：它存储与文件块相关的一切。任何版本的文件都可以通过按正确顺序连接所有块来重建。</p>
<h3 id="part-14">Upload flow 上传流程<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>让我们来讨论一下当客户端上传文件时会发生什么。为了更好地理解流动，我们绘制了如<a href="/design-notes/cases/ch15/#fig-15-14">图 15-14</a>所示的序列图。</p>
<figure id="fig-15-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-14">
  <img src="/design-notes/cases/ch15/fig-15-14.svg" alt="上传元数据和实际文件并行进行，完成回调推动状态更新" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-14</span> <span class="td-fig-caption">上传元数据和实际文件并行进行，完成回调推动状态更新</span></figcaption>
</figure><p>在<a href="/design-notes/cases/ch15/#fig-15-14">图 15-14</a> 中，有两个请求是同时发送的：添加文件元数据并将文件上传到云存储。这两个请求都来自客户端 1。</p>
<p>添加文件元数据</p>
<p>客户端 1 发送请求，要求添加新文件的元数据。</p>
<p>将新文件元数据存储在元数据数据库中，并将文件上传状态更改为“待处理”。</p>
<p>通知通知服务正在添加新文件。</p>
<p>通知服务通知相关客户端（客户端2）文件正在上传。</p>
<p>将文件上传到云存储</p>
<p>客户端 1 将文件内容上传到块服务器。</p>
<p>块服务器将文件分块成块，对这些块进行压缩、加密，然后上传到云存储。</p>
<p>文件上传后，云存储会触发上传完成回调。请求会发送到 API 服务器。</p>
<p>元数据数据库中的文件状态更改为“已上传”。</p>
<p>通知通知服务文件状态已更改为“已上传”。</p>
<p>通知服务通知相关客户端（客户端2）文件已完全上传。</p>
<p>当文件被编辑时，流程是类似的，因此我们不会重复。</p>
<h3 id="part-15">Download flow 下载流程<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>当文件在其他地方被添加或编辑时，下载流程会被触发。客户端如何知道文件是被其他客户端添加或编辑的？客户可以通过两种方式了解：</p>
<ul>
<li>
<p>如果客户端 A 在线，而文件被另一客户端更改，通知服务会通知客户端 A 某处发生了更改，因此需要提取最新数据。</p>
</li>
<li>
<p>如果客户端 A 离线且文件被其他客户端更改，数据将被保存到缓存中。当离线客户端重新上线时，它会拉取最新的更改。</p>
</li>
</ul>
<p>一旦客户端知道文件已被更改，它首先通过 API 服务器请求元数据，然后下载模块来构建文件。<a href="/design-notes/cases/ch15/#fig-15-15">图 15-15</a> 显示了详细的流动情况。注意，由于空间限制，图中仅显示最重要的组件。</p>
<figure id="fig-15-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-15">
  <img src="/design-notes/cases/ch15/fig-15-15.svg" alt="客户端 2 获取变更清单后下载新块并重建文件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-15</span> <span class="td-fig-caption">客户端 2 获取变更清单后下载新块并重建文件</span></figcaption>
</figure><p>通知服务通知客户端2文件在其他地方被更改。</p>
<p>一旦客户端 2 知道有新更新可用，就会发送请求以获取元数据。</p>
<p>服务器调用 metadata DB 以获取更改的元数据。</p>
<p>元数据返回给 API 服务器。</p>
<p>客户端2获取元数据。</p>
<p>客户端收到元数据后，会向块服务器发送请求以下载块。</p>
<p>先从云存储下载块，服务器先下载块。</p>
<p>云存储将区块返回给区块服务器。</p>
<p>客户端2下载所有新块以重建文件。</p>
<h3 id="part-16">Notification service 通知服务<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<p>为保持文件一致性，本地执行的文件任何变异都需要通知其他客户端以减少冲突。通知服务就是为实现这一目的而设计的。在高层面，通知服务允许在事件发生时将数据传输给客户端。以下是几个选项：</p>
<ul>
<li>
<p>长轮询。Dropbox 使用长轮询 <a href="/design-notes/cases/ch15/#ref-10">[10]</a>。</p>
</li>
<li>
<p>在客户端和服务器之间提供持久连接。沟通是双向的。</p>
</li>
</ul>
<p>尽管两种方式都有效，我们选择长调，原因如下：</p>
<ul>
<li>
<p>通知服务的通信并非双向的。服务器会将文件更改的信息发送给客户端，但反过来则不会。</p>
</li>
<li>
<p>WebSocket 适用于实时双向通信，例如聊天应用。对于 Google Drive，通知发送频率较低且没有数据突发。</p>
</li>
</ul>
<p>在长轮询中，每个客户端都建立与通知服务的长轮询连接。如果检测到文件有更改，客户端将关闭长轮询连接。关闭连接意味着客户端必须连接到元数据服务器以下载最新更改。收到响应或达到连接超时后，客户端会立即发送新的请求以保持连接开启。</p>
<h3 id="part-17">节省存储空间<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<p>为了支持文件版本历史并确保可靠性，同一文件的多个版本会存储在多个数据中心。通过频繁备份所有文件修订，存储空间可以迅速被填满。为降低存储成本，提出了三种技术：</p>
<ul>
<li>
<p>去重数据块。在账户层面消除冗余的块，是节省空间的简单方法。如果两个块的哈希值相同，则它们是相同的。</p>
</li>
<li>
<p>采用智能数据备份策略。可以应用两种优化策略：</p>
</li>
<li>
<p>设置限制：我们可以为存储的版本数量设置上限。如果达到限制，将以新版本替换最旧版本。</p>
</li>
<li>
<p>只保留有价值的版本：有些文件可能会经常被编辑。例如，为一份经过大量修改的文档保存所有编辑版本，可能意味着该文件在短时间内被保存超过1000次。为了避免不必要的副本，我们可以限制保存版本的数量。我们更重视最新版本。多做实验有助于确定保存的最佳版本数量。</p>
</li>
<li>
<p>将很少使用的数据迁移到冷存储。冷数据是指几个月甚至几年都没有激活的数据。像亚马逊 S3 冰川<a href="/design-notes/cases/ch15/#ref-11">[11]</a>这样的冷存储比 S3 便宜得多。</p>
</li>
</ul>
<h3 id="part-18">Failure Handling 故障处理<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p>大规模系统中可能发生故障，我们必须采用设计策略来应对这些故障。你的面试官可能会对你如何处理以下系统故障感兴趣：</p>
<ul>
<li>
<p>负载均衡器故障：如果负载均衡器发生故障，次级服务器会激活并接收流量。负载均衡器通常通过心跳（heartbeat）来相互监控，心跳是负载均衡器之间定期发送的信号。如果负载均衡器一段时间内未发送心跳信号，则视为失败。</p>
</li>
<li>
<p>分块服务器失败：如果块服务器发生故障，其他服务器会接收未完成或待处理的作业。</p>
</li>
<li>
<p>云存储故障：S3 存储桶在不同区域被复制多次。如果某一区域文件不可用，可以从不同区域获取文件。</p>
</li>
<li>
<p>API 服务器故障：这是一个无状态服务。如果某个 API 服务器发生故障，流量会被负载均衡器重定向到其他 API 服务器。</p>
</li>
<li>
<p>元数据缓存失败：元数据缓存服务器会被复制多次。如果一个节点宕机，你仍然可以访问其他节点获取数据。我们将启动一个新的缓存服务器来替换故障的缓存服务器。</p>
</li>
<li>
<p>元数据数据库故障。</p>
</li>
<li>
<p>主节点倒下：如果主节点倒下，提升其中一个奴隶作为新主，并启用一个新的从属节点。</p>
</li>
<li>
<p>从属服务器：如果某个从服务器宕机，你可以使用另一个从服务器进行读取操作，并引入另一台数据库服务器来替换故障的服务器。</p>
</li>
<li>
<p>通知服务失败：每个在线用户都与通知服务器保持长时间轮询连接。因此，每个通知服务器都连接着许多用户。根据 2012 年 Dropbox 演讲<a href="/design-notes/cases/ch15/#ref-6">[6]</a>，每台机器开启的连接超过 100 万个。如果服务器宕机，所有长轮询连接都会丢失，因此客户端必须重新连接到另一台服务器。即使一台服务器可以保持许多连接开放，它也无法一次性重新连接所有丢失的连接。重新联系所有失去的客户是一个相对缓慢的过程。</p>
</li>
<li>
<p>离线备份队列失败：队列会被复制多次。如果某个队列失败，该队列的使用者可能需要重新订阅备份队列。</p>
</li>
</ul>
<h2 id="part-19">第四步　收尾<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们提出了一个支持 Google Drive 的系统设计。强烈的稳定性、低网络带宽和快速同步的结合使设计变得有趣。我们的设计包含两个流程：管理文件元数据和文件同步。通知服务是该系统的另一个重要组成部分。它通过长时间轮询来让客户端及时掌握文件变更情况。</p>
<p>就像任何系统设计面试问题一样，没有完美的解决方案。每家公司都有其独特的限制，你必须设计一套符合这些限制的系统。了解设计和技术选择的权衡非常重要。如果还剩几分钟，你们可以讨论不同的设计选择。</p>
<p>例如，我们可以直接从客户端上传文件到云存储，而无需通过块服务器。这种方法的优点是可以加快文件上传速度，因为文件只需传输一次到云存储。在我们的设计中，文件先传输到块服务器，然后再传输到云存储。然而，这种新方法也存在一些缺点：</p>
<ul>
<li>
<p>首先，必须在不同平台（iOS、Android、Web）上实现相同的分块、压缩和加密逻辑。它容易出错，需要大量工程投入。在我们的设计中，所有这些逻辑都集中在一个地方实现：区块服务器。</p>
</li>
<li>
<p>其次，由于客户端很容易被黑客攻击或操控，在客户端实现加密逻辑并不理想。</p>
</li>
</ul>
<p>系统的另一个有趣演进是将在线/离线逻辑迁移到独立服务中。我们就把它称作“在场服务”吧。通过将在线状态服务从通知服务器中迁移，在线/离线功能可以轻松地与其他服务进行整合。</p>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="references">参考材料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<p>上传文件数据：https://developers.google.com/drive/api/v2/manage-uploads</p>
<p>差分同步 <a href="https://neil.fraser.name/writing/sync/">https://neil.fraser.name/writing/sync/</a></p>
<p>差分同步 YouTube 演讲：https://www.youtube.com/watch?v=S2Hp_1jqpY8</p>
<p>我们如何扩展 Dropbox 的规模：https://youtu.be/PE4gwstWhmc</p>
<p>算法。</p>
<p>（无日期）。检索于 2015 年 4 月 18 日，来自 <a href="https://github.com/librsync/librsync">https://github.com/librsync/librsync</a></p>
<p>酸：https://en.wikipedia.org/wiki/ACID</p>
<p>安全白皮书：</p>
<p>亚马逊 S3 冰川：https://aws.amazon.com/glacier/faqs/</p>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>文件与版本 · 5 组</summary>
  <div><ul>
<li><strong>命名空间</strong>　区分用户文件目录的范围。</li>
<li><strong>相对路径</strong>　从用户根目录开始定位文件的路径。</li>
<li><strong>元数据</strong>　说明文件位置、大小、版本和块顺序的信息。</li>
<li><strong>历史版本</strong>　某次修订后的文件状态。</li>
<li><strong>冲突副本</strong>　并发修改时额外保留的本地版本。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>传输 · 5 组</summary>
  <div><ul>
<li><strong>数据块</strong>　文件拆分后能单独存取的内容。</li>
<li><strong>增量同步</strong>　只交换与之前版本相比发生变化的数据。</li>
<li><strong>断点续传</strong>　中断后从已有进度继续上传。</li>
<li><strong>完成回调</strong>　存储服务告知 API 文件传输已结束的请求。</li>
<li><strong>长轮询</strong>　服务端等到出现变化或超时再返回。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>可靠性与成本 · 6 组</summary>
  <div><ul>
<li><strong>对象存储</strong>　将数据作为独立对象保存的服务。</li>
<li><strong>S3</strong>　Amazon 提供的对象存储服务。</li>
<li><strong>冷存储</strong>　面向长期少访问数据的低成本存储。</li>
<li><strong>复制</strong>　为同一数据保存多份拷贝。</li>
<li><strong>分片</strong>　把不同数据分散到多台机器上。</li>
<li><strong>去重</strong>　让相同的数据块可以共用存储。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

网盘要可靠地保存文件，也要让其他设备尽快看见变更。把文件内容拆成独立数据块，把版本、路径和块顺序交给元数据库管理，就能只传输发生变化的部分。在线客户端通过长轮询获知变化，离线设备重连后补取更新。版本保留和跨区域复制增强可靠性，也需要配合去重和冷存储控制成本。

## 三、按原文顺序梳理的 52 个知识点 {#study-points}

### 文件存储与同步 {#study-part-1}

[回看译文](#part-1) · [图 15-1](#fig-15-1) · [图 15-2](#fig-15-2)
{.study-source}

1. *核心* **核心用途**　在多个设备上存取、同步和分享同一批文件。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **上传边界**　支持任意文件格式，大小不超过 10 GB。
3. *核心* **一致体验**　各设备能看到最新版本和变更通知。
4. *支撑* **历史管理**　可查看修订并分享文件。
5. *支撑* **范围排除**　不设计多人实时协同编辑。
6. *支撑* **带宽要求**　减少不必要的移动流量。

### 粗略估算 {#study-part-3}

[回看译文](#part-3)
{.study-source}

7. *核心* **配额**　用注册用户总数乘每人可用空间。
8. *核心* **流量**　用活跃用户数和每人上传次数计算。
9. *支撑* **峰值假设**　按平均值的两倍预估。

### 从一台服务器开始 {#study-part-5}

[回看译文](#part-5) · [图 15-3](#fig-15-3)
{.study-source}

10. *核心* **命名空间**　给每个用户提供独立的根目录。
11. *核心* **路径定位**　用命名空间与相对路径标识文件。
12. *背景* **最小部署**　Apache、MySQL 和一块 1 TB 文件空间。

### 三个主要 API {#study-part-6}

[回看译文](#part-6)
{.study-source}

13. *核心* **断点续传**　先申请地址，再传输和记录进度，中断后继续。
14. *支撑* **下载参数**　path 定位目标文件。
15. *支撑* **修订查询**　limit 控制返回的历史版本数。
16. *支撑* **传输保护**　所有 API 要求认证和 HTTPS。

### 单机装满之后 {#study-part-7}

[回看译文](#part-7) · [图 15-4](#fig-15-4) · [图 15-5](#fig-15-5) · [图 15-6](#fig-15-6) · [图 15-7](#fig-15-7)
{.study-source}

17. *核心* **容量扩展**　分片将不同用户的数据放到不同机器。
18. *核心* **可靠性**　复制为同一数据保留多份拷贝。
19. *支撑* **区域容错**　跨区域副本能够应对更大范围的故障。
20. *支撑* **Web**　扩展 负载均衡器将请求分给可用实例。

### 同步冲突 {#study-part-8}

[回看译文](#part-8) · [图 15-8](#fig-15-8) · [图 15-9](#fig-15-9)
{.study-source}

21. *核心* **冲突判定**　以服务器处理顺序决定哪一版先成功。
22. *支撑* **用户选择**　保留两个副本，允许合并或覆盖。

### 整体架构 {#study-part-9}

[回看译文](#part-9) · [图 15-10](#fig-15-10)
{.study-source}

23. *核心* **块存储**　每个块是独立对象，元数据保留组织顺序。
24. *核心* **元数据**　文件内容与文件描述分开管理。
25. *支撑* **块大小**　参考实现每块最多 4 MB。
26. *支撑* **离线补偿**　客户端离线时先保留变更事件。

### 分块服务器 {#study-part-11}

[回看译文](#part-11) · [图 15-11](#fig-15-11) · [图 15-12](#fig-15-12)
{.study-source}

27. *核心* **差量传输**　减少需要发送的块数。
28. *核心* **压缩**　减少每个待传块的大小。
29. *支撑* **操作顺序**　切分后先压缩，再加密并上传。
30. *背景* **十块实例**　未变化的八个块不用重传。

### 强一致性要求 {#study-part-12}

[回看译文](#part-12)
{.study-source}

31. *核心* **版本可见性**　元数据的权威记录和缓存需要协调更新。
32. *支撑* **缓存失效**　数据库更新后旧缓存不能继续当作最新版。
33. *支撑* **事务选择**　依据所需的 ACID 保证选择元数据库。

### 元数据表 {#study-part-13}

[回看译文](#part-13) · [图 15-13](#fig-15-13)
{.study-source}

34. *核心* **版本历史**　每次修订都保留独立记录。
35. *核心* **重建条件**　要同时知道文件版本、所属块和块次序。
36. *支撑* **用户设备**　一名用户可以对应多条设备记录。

### 上传流程 {#study-part-14}

[回看译文](#part-14) · [图 15-14](#fig-15-14)
{.study-source}

37. *核心* **两条路径**　元数据写入与文件传输同时启动。
38. *核心* **状态转换**　文件块上传完成后由回调推动状态从待处理变为已上传。
39. *支撑* **通知时点**　接收设备可以分别获知上传开始和结束。

### 下载流程 {#study-part-15}

[回看译文](#part-15) · [图 15-15](#fig-15-15)
{.study-source}

40. *核心* **下载顺序**　先获得最新元数据，再定位和获取新块。
41. *支撑* **离线设备**　重新上线时主动拉取累积变化。

### 通知服务 {#study-part-16}

[回看译文](#part-16)
{.study-source}

42. *核心* **选择依据**　低频、单向的文件事件适合长轮询。
43. *支撑* **续接**　响应或超时后立即发起下一轮等待。

### 节省存储空间 {#study-part-17}

[回看译文](#part-17)
{.study-source}

44. *核心* **块去重**　多个版本可以复用相同内容。
45. *核心* **版本策略**　设数量上限或筛选有价值的修订。
46. *支撑* **冷数据**　长期没有访问的对象可转到低成本存储。

### 故障处理 {#study-part-18}

[回看译文](#part-18)
{.study-source}

47. *核心* **服务恢复**　无状态流量可改道，有状态连接需要重建。
48. *核心* **数据库恢复**　主库故障要提升副本，从库故障可先改读。
49. *支撑* **队列恢复**　备用队列可能需要消费者重新订阅。
50. *背景* **连接规模**　维持百万连接和瞬间新建百万连接的成本不同。

### 第四步　总结 {#study-part-19}

[回看译文](#part-19)
{.study-source}

51. *核心* **直传取舍**　减少传输环节，同时增加多平台实现与维护成本。
52. *支撑* **服务复用**　把在线状态独立出来供其他服务使用。

## 四、逻辑关系 {#relations}

- 文件频繁修改 `--因果-->` 全量上传代价高 `--递进-->` 增量同步
- 分块 `--递进-->` 压缩 `--递进-->` 加密 `--递进-->` 上传
- 上传内容 `--并列-->` 注册元数据
- 完成回调 `--递进-->` 更新版本状态 `--递进-->` 通知其他设备
- 下载元数据 `--递进-->` 取回新块 `--递进-->` 依序重建
- 历史可恢复性 `--对比-->` 版本占用空间

## 五、易混淆点 {#mixups}

1. **文件上限和块上限是多少？** 题设单文件不超过 10 GB，参考实现每块不超过 4 MB。
2. **断点续传就是增量同步吗？** 前者恢复中断的上传，后者只传不同版本之间发生变化的块。
3. **分片能代替备份吗？** 分片负责分散容量，保存副本才能在部分存储失败时提供另一份数据。
4. **收到文件变更通知就能打开了吗？** 先看状态是否已上传，再获取元数据和所需的块。
5. **两个用户同时保存会丢掉后一个版本吗？** 本章保留冲突副本，由用户决定合并还是覆盖。
6. **为什么聊天用 WebSocket，网盘用长轮询？** 聊天双方频繁收发，网盘通知通常只需低频告知客户端有变化。

## 六、一句话总结 {#takeaway}

分块保存内容，按版本同步变化，用通知协调多台设备。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
