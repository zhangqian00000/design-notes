# 第 15 章 · 设计 Google Drive
# 第 15 章 · 设计 Google Drive
[ByteByteGo · Design Google Drive](https://bytebytego.com/courses/system-design-interview/design-google-drive)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p><span id="part-1"></span></p>
<p>近年来，Google Drive、Dropbox、Microsoft OneDrive 和 Apple iCloud 等云存储服务已经十分普及。这一章的面试题是设计一套像 Google Drive 这样的云盘系统。</p>
<p>先回想一下你平时怎样使用云盘。你可以把文档、照片、视频和其他文件存到云端，随后在电脑、手机或平板上打开它们，还能把文件分享给朋友、家人和同事 <a href="/design-notes/cases/ch15/#ref-1">[1]</a>。<a href="/design-notes/cases/ch15/#fig-15-1">图 15-1</a> 和<a href="/design-notes/cases/ch15/#fig-15-2">图 15-2</a> 分别展示了 Google Drive 的网页端和移动端。虽然两块屏幕上的布局不同，用户却希望看到同一批文件，以及每个文件的最新版本。</p>
<figure id="fig-15-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-1">
  <img src="/design-notes/cases/ch15/fig-15-1.svg" style="aspect-ratio:auto 638 / 320" alt="网页端的文件列表、所有者和修改时间" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-1</span> <span class="td-fig-caption">网页端的文件列表、所有者和修改时间</span></figcaption>
</figure><figure id="fig-15-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-2">
  <img src="/design-notes/cases/ch15/fig-15-2.svg" style="aspect-ratio:auto 364 / 464" alt="移动端的文件与文件夹列表" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-2</span> <span class="td-fig-caption">移动端的文件与文件夹列表</span></figcaption>
</figure><h2 id="part-2">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h2>
<p>如果把 Google Drive 的所有功能都纳入讨论，一个小时的面试很快就会耗在细节上。动手画图之前，我们先向面试官确认几个问题。</p>
<blockquote>
<p><strong>候选人</strong>　哪些功能最重要？<br>
<strong>面试官</strong>　上传和下载文件、文件同步，以及变更通知。</p>
</blockquote>
<blockquote>
<p><strong>候选人</strong>　需要支持移动应用、网页应用，还是两者都要支持？<br>
<strong>面试官</strong>　两者都要支持。</p>
</blockquote>
<blockquote>
<p><strong>候选人</strong>　支持哪些文件格式？<br>
<strong>面试官</strong>　任何类型的文件都可以。</p>
</blockquote>
<blockquote>
<p><strong>候选人</strong>　文件需要加密吗？<br>
<strong>面试官</strong>　需要。保存到存储系统中的文件必须加密。</p>
</blockquote>
<blockquote>
<p><strong>候选人</strong>　单个文件有大小限制吗？<br>
<strong>面试官</strong>　有，最大为 10 GB。</p>
</blockquote>
<blockquote>
<p><strong>候选人</strong>　产品的用户规模有多大？<br>
<strong>面试官</strong>　每天有 1,000 万活跃用户，也就是 1,000 万 DAU。</p>
</blockquote>
<p>根据这些回答，可以把用户最常做的事情串成一个过程。用户把文件拖进云盘就完成了添加，之后既可以把它下载到本地，也可以让云盘自动同步到其他设备。文件改过几次之后，用户还可以查看修订历史，或把它分享给朋友、家人和同事。当文件被编辑、删除，或者有人向自己共享文件时，用户会收到相应的通知。</p>
<p>这里要划清一个边界。<strong>把保存后的文件同步到多台设备</strong>属于本章的范围。Google 文档那样的多人实时协作编辑，还得处理几个人同时修改同一段文字的问题，超出了这次设计的范围。</p>
<p>功能明确后，还要考虑用户会在什么情况下对云盘失去信任。如果文件存进去却找不回来，系统的<strong>可靠性</strong>就出了问题。如果每次保存都要等很久才能在另一台设备上看到结果，用户也会逐渐失去耐心。与此同时，频繁地传输整个文件还会消耗大量带宽，对于使用移动数据套餐的用户尤其如此。因此，<strong>同步速度</strong>和<strong>带宽用量</strong>要放在一起考虑。</p>
<p>随着用户增多，系统还要具备<strong>可扩展性</strong>，能够承受持续增长的流量。即使部分服务器离线、响应变慢，或网络突然出现故障，其余部分也应该尽量维持服务，这就是对<strong>高可用性</strong>的要求。</p>
<h3 id="part-3">粗略估算<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h3>
<p>假设系统有 5,000 万注册用户，其中每天有 1,000 万人使用云盘。每位注册用户都能获得 10 GB 免费空间。再假设每位日活跃用户平均每天上传 2 个文件，平均文件大小为 500 KB，读写请求之比为 1∶1。</p>
<p>估算容量和估算请求量时，用到的用户数并不相同。所有注册用户都有存储配额，所以要用 5,000 万人来算总分配空间。估算一天会发生多少次上传时，则应使用当天活跃的 1,000 万人。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">要估算的量</th>
      <th scope="col" style="text-align: left">计算方法</th>
      <th scope="col" style="text-align: left">估算结果</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">总分配空间</td>
      <td style="text-align: left">5,000 万 × 10 GB</td>
      <td style="text-align: left">500 PB</td>
    </tr>
    <tr>
      <td style="text-align: left">平均每秒上传请求数</td>
      <td style="text-align: left">1,000 万 × 2 ÷ 24 ÷ 3,600</td>
      <td style="text-align: left">约 240 QPS</td>
    </tr>
    <tr>
      <td style="text-align: left">峰值上传请求数</td>
      <td style="text-align: left">按平均值的两倍估算</td>
      <td style="text-align: left">约 480 QPS</td>
    </tr>
  </tbody>
</table>
</div>

<p>这里的 500 PB 是给所有用户分配的额度，实际占用量取决于大家上传了多少文件。QPS 指每秒请求数。按上式直接计算，平均每秒约有 231.5 次上传请求。本章沿用原文的粗估值 240，再据此取峰值 480。</p>
<h2 id="part-4">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h2>
<p>要理解一套能服务数百万用户的云盘为什么需要这么多组件，可以先从一台服务器开始。每当这个简单的版本遇到一个具体问题，我们就找出瓶颈，再决定要把哪部分工作拆出去。这样也能把前面几章讨论的负载均衡、分片和复制放到同一个场景里理解。</p>
<h3 id="part-5">从一台服务器开始<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p>第一版只需要三样东西。一台 Web 服务器负责接收上传和处理下载，一个数据库记录用户资料、登录信息和文件信息等元数据，另外还要留出 <strong>1 TB 的磁盘空间</strong>来保存用户上传的文件。</p>
<p>花上几个小时，我们就可以在同一台机器上搭好 Apache Web 服务器和 MySQL 数据库，再建立一个名为 <code>drive/</code> 的目录，作为所有上传文件的根目录。接下来要解决的第一个问题是，如果两个用户都上传了一份同名文件，服务器怎样分清它们？</p>
<p>我们在 <code>drive/</code> 下给每个用户建立一个独立的目录，称为<strong>命名空间</strong>。用户上传的所有文件都放在自己的命名空间里，服务器保留原来的文件名。这样，只要把命名空间和文件相对于该目录的路径拼起来，就能唯一定位一个文件或文件夹。<a href="/design-notes/cases/ch15/#fig-15-3">图 15-3</a> 左侧是根目录，右侧则展示了展开后的用户目录。</p>
<figure id="fig-15-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-3">
  <img src="/design-notes/cases/ch15/fig-15-3.svg" style="aspect-ratio:auto 849 / 294" alt="展开 drive 根目录，三个用户的文件分别放入各自目录" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-3</span> <span class="td-fig-caption">展开 drive 根目录，三个用户的文件分别放入各自目录</span></figcaption>
</figure><h3 id="part-6">三个主要 API<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>目录结构确定以后，再站在客户端的角度想一想。用户需要把一份文件传上去，之后能按路径把它取回来，还可能想知道它以前改过哪些地方。对应到后端，就是上传文件、下载文件和查询修订历史这三个接口。</p>
<h4 id="upload-file">1. 将文件上传到 Google 云端硬盘<a class="td-heading-self-link" href="#upload-file" aria-label="链接到此标题"></a>
</h4>
<p>小文件通常一次就能传完，使用<strong>简单上传</strong>即可。文件越大，网络在传输途中中断的可能性就越高。如果每次中断都要从头来过，前面传过的数据就白传了。这时更适合使用<strong>可恢复上传</strong>，也就是断点续传。</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://api.example.com/files/upload?uploadType=resumable</span></span></code></pre></div></div>
</div>
<p>示例中的 <code>uploadType=resumable</code> 指定了上传方式，<code>data</code> 则是要传输的本地文件。整个过程分为三步 <a href="/design-notes/cases/ch15/#ref-2">[2]</a>。</p>
<ol>
<li>客户端先发送初始请求，取得本次可恢复上传使用的 URL。</li>
<li>拿到地址后，客户端开始传输文件，同时跟踪上传进度。</li>
<li>如果网络中断，客户端在连接恢复后就可以从中断处继续上传。</li>
</ol>
<h4 id="download-file">2. 从 Google Drive 下载文件<a class="td-heading-self-link" href="#download-file" aria-label="链接到此标题"></a>
</h4>
<p>假设你要下载一份保存在 <code>recipes/soup</code> 目录里的菜谱。云盘已经知道当前登录的是哪位用户，客户端还需要通过 <code>path</code> 告诉它，这位用户要取的是哪个文件。</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://api.example.com/files/download</span></span></code></pre></div></div>
</div>
<p>示例参数如下。</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-2" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="3">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-2-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;path&#34;</span><span class="p">:</span> <span class="s2">&#34;/recipes/soup/best_soup.txt&#34;</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<h4 id="list-revisions">3. 获取文件修订<a class="td-heading-self-link" href="#list-revisions" aria-label="链接到此标题"></a>
</h4>
<p>如果想查看这份菜谱的修订历史，文件路径保持不变，但要改用查询修订记录的接口。</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-3" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="1">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-3-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">https://api.example.com/files/list_revisions</span></span></code></pre></div></div>
</div>
<p>下面的示例参数中，<code>path</code> 仍然指向同一份菜谱，新增的 <code>limit</code> 用来限制返回的修订记录数。这里填入 20，表示最多返回 20 条记录。它只限制这次查询返回多少条，并不决定云盘一共保留多少个版本。</p>
<div class="td-code td-code--untitled" id="td-code-31b72e6c-fence-4" data-td-code data-td-code-auto-id
     data-td-language="json" data-td-line-count="4">
  <div class="td-code__viewport" id="td-code-31b72e6c-fence-4-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-json" data-lang="json"><span class="line"><span class="cl"><span class="p">{</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;path&#34;</span><span class="p">:</span> <span class="s2">&#34;/recipes/soup/best_soup.txt&#34;</span><span class="p">,</span>
</span></span><span class="line"><span class="cl">  <span class="nt">&#34;limit&#34;</span><span class="p">:</span> <span class="mi">20</span>
</span></span><span class="line"><span class="cl"><span class="p">}</span></span></span></code></pre></div></div>
</div>
<p>这三个接口都要求用户通过身份验证，并使用 HTTPS 保护客户端和后端服务器之间的传输。原文沿用安全套接字层（SSL）这一称呼，现代 HTTPS 通常使用 TLS。传输中的保护和前面提到的文件落盘加密，分别覆盖文件在网络上传递和在存储系统中保存的两个阶段。</p>
<h3 id="part-7">单台服务器装满以后怎么办？<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h3>
<p>随着上传的文件越来越多，某天你终于收到了一条磁盘空间不足的告警。打开监控一看，<a href="/design-notes/cases/ch15/#fig-15-4">图 15-4</a> 中那块 1 TB 的分区只剩下 <strong>10 MB</strong> 可用了。</p>
<figure id="fig-15-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-4">
  <img src="/design-notes/cases/ch15/fig-15-4.svg" style="aspect-ratio:auto 618 / 163" alt="总容量 1 TB 的分区只剩 10 MB" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-4</span> <span class="td-fig-caption">总容量 1 TB 的分区只剩 10 MB</span></figcaption>
</figure><p>用户已经无法正常上传文件，眼下最紧迫的任务是把容量扩展出去。一个直接的办法是按用户 ID 分片，把不同用户的数据分散到多台存储服务器上。比如<a href="/design-notes/cases/ch15/#fig-15-5">图 15-5</a> 中有四台服务器，就可以用 <code>user_id</code> 除以 4 的余数，决定一个用户的文件放在哪台机器上。</p>
<figure id="fig-15-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-5">
  <img src="/design-notes/cases/ch15/fig-15-5.svg" style="aspect-ratio:auto 796 / 235" alt="对 user\_id 取模，将用户分到四台服务器" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-5</span> <span class="td-fig-caption">对 user_id 取模，将用户分到四台服务器</span></figcaption>
</figure><p>你熬了一夜，完成数据库分片，又盯着监控看了一阵，上传终于恢复正常。这时还有一个问题让你睡不着觉。假如其中一台存储服务器坏了，恰好放在那台机器上的文件还能找回来吗？分片解决了容量问题，却没有给同一份文件多留一份副本。</p>
<p>你向身边做后端的朋友 Frank 请教。他提到 Netflix、Airbnb 等公司都使用 Amazon S3。按照 AWS 的介绍，Amazon Simple Storage Service（Amazon S3）是一项对象存储服务，提供业界领先的可扩展性、数据可用性、安全性和性能 <a href="/design-notes/cases/ch15/#ref-3">[3]</a>。你决定先研究一下它怎样保存副本，再判断它是否适合这套云盘。</p>
<p>研究之后，你决定用 S3 保存文件。S3 用<strong>存储桶</strong>容纳对象，可以先把它想象成文件系统中用来收纳文件的文件夹。AWS 把设有数据中心的不同地理范围称为<strong>区域</strong>。如<a href="/design-notes/cases/ch15/#fig-15-6">图 15-6</a> 所示，既可以在同一区域内复制对象，也可以跨区域复制。把冗余副本放在不同区域，可以在某一区域不可用时从别处取回数据，降低丢失文件的风险。</p>
<figure id="fig-15-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-6">
  <img src="/design-notes/cases/ch15/fig-15-6.svg" style="aspect-ratio:auto 628 / 220" alt="同区域复制与跨区域复制的区别" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-6</span> <span class="td-fig-caption">同区域复制与跨区域复制的区别</span></figcaption>
</figure><p>把文件交给 S3 之后，你终于能安心睡个好觉了。为了避免类似的故障再次影响所有用户，还要沿着请求经过的路径，看看哪些工作仍然集中在同一台机器上。</p>
<p><strong>先分散入口流量。</strong> 在 Web 服务器前加入负载均衡器，让它把请求分配给可用的服务器。如果其中一台宕机，负载均衡器就把流量转给其他机器。有了这个入口，我们也可以随着流量变化增加或移除 Web 服务器。</p>
<p><strong>再把数据库和文件存储独立出来。</strong> 把元数据数据库从原来的服务器迁出，并为它配置复制和分片，既能降低单点故障的风险，也方便继续扩容。文件内容则由 S3 保存，分别复制到两个地理区域，以提高可用性和持久性。</p>
<p>经过这几次改动，Web 服务、元数据数据库和文件存储终于可以分开扩展。<a href="/design-notes/cases/ch15/#fig-15-7">图 15-7</a> 展示了这时的设计。</p>
<figure id="fig-15-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-7">
  <img src="/design-notes/cases/ch15/fig-15-7.svg" style="aspect-ratio:auto 636 / 252" alt="入口均衡流量，API 层分别访问元数据库和文件存储" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-7</span> <span class="td-fig-caption">入口均衡流量，API 层分别访问元数据库和文件存储</span></figcaption>
</figure><h3 id="part-8">两个人同时修改同一个文件怎么办？<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>文件能可靠保存以后，还要处理多个设备之间的<strong>同步冲突</strong>。假设两个人分别打开了同一份文件，各自在本地修改，然后几乎同时保存。如果服务器直接用后到的内容覆盖先到的版本，其中一个人的修改就可能消失。文件夹也可能遇到类似的问题。</p>
<p>本章采用的规则是，服务器先处理的版本先成功，随后处理的版本会被标记为发生冲突。<a href="/design-notes/cases/ch15/#fig-15-8">图 15-8</a> 中，用户 1 和用户 2 都提交了更新，服务器先处理了用户 1 的请求，因此用户 1 的修改正常保存，用户 2 则收到冲突提示。</p>
<figure id="fig-15-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-8">
  <img src="/design-notes/cases/ch15/fig-15-8.svg" style="aspect-ratio:auto 684 / 382" alt="服务器先处理了用户 1 的版本，用户 2 的修改出现冲突" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-8</span> <span class="td-fig-caption">服务器先处理了用户 1 的版本，用户 2 的修改出现冲突</span></figcaption>
</figure><p>接下来，系统把两个副本都展示给用户 2。一份是用户 2 尚未合并的本地副本，另一份是服务器上已经保存的最新版本。就像<a href="/design-notes/cases/ch15/#fig-15-9">图 15-9</a> 展示的那样，用户 2 可以比较后合并两份内容，也可以选择保留其中一版，用它覆盖另一版。</p>
<figure id="fig-15-9" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-9">
  <img src="/design-notes/cases/ch15/fig-15-9.svg" style="aspect-ratio:auto 789 / 176" alt="保留服务器版本和用户 2 的冲突副本" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-9</span> <span class="td-fig-caption">保留服务器版本和用户 2 的冲突副本</span></figcaption>
</figure><p>如果两个人需要一边输入一边看到对方的修改，保持文档同步就更复杂了。对这类实时协作问题感兴趣，可以继续阅读差分同步的文章和演讲 <a href="/design-notes/cases/ch15/#ref-4">[4]</a> <a href="/design-notes/cases/ch15/#ref-5">[5]</a>。接下来，我们仍然讨论文件保存后如何同步到其他设备。</p>
<h3 id="part-9">整体架构：手机上传一份菜谱，电脑怎样收到它？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h3>
<p>假设你用手机上传了前面那份菜谱，电脑也登录了同一个账号。过了一会儿，电脑的文件列表里出现了 <code>best_soup.txt</code>，旁边却还写着“正在上传”。既然文件名已经出现了，为什么还不能打开？</p>
<p>要回答这个问题，可以把<a href="/design-notes/cases/ch15/#fig-15-10">图 15-10</a> 拆开来看。手机同时发出了两个请求，一个用来<a href="/design-notes/cases/ch15/#fig-15-10a">登记文件信息</a>，另一个用来<a href="/design-notes/cases/ch15/#fig-15-10b">传送文件内容</a>。电脑之所以能看到进度，是因为它还在<a href="/design-notes/cases/ch15/#fig-15-10c">等候变更通知</a>。下文把手机称为<strong>客户端 1</strong>，把电脑称为<strong>客户端 2</strong>，这样就能和后面的时序图对上。</p>
<h4 id="fig-15-10">文件名为什么能先出现在目录里？<a class="td-heading-self-link" href="#fig-15-10" aria-label="链接到此标题"></a>
</h4>
<p>用户可以从浏览器或移动应用访问云盘。以手机上的这次上传为例，客户端先要告诉系统文件叫什么、应该放在哪个目录下。这个请求经过<strong>负载均衡器</strong>，由它从一组 API 服务器中选出一台来处理。这样一来，许多用户同时访问云盘时，请求就能分散到多台服务器上。</p>
<figure id="fig-15-10a" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-10a">
  <img src="/design-notes/cases/ch15/fig-15-10a.svg" style="aspect-ratio:auto 540 / 332" alt="手机的登记请求经过负载均衡器到达 API 服务器，后者将文件记录写入元数据数据库，也可以从缓存读取常用信息。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-10a</span> <span class="td-fig-caption">登记文件信息。目录里可以先有一条记录，上传状态仍是“待处理”。</span></figcaption>
</figure><p><strong>API 服务器</strong>负责验证身份、管理用户资料、更新文件信息等工作。它会在元数据数据库中登记这份菜谱，把上传状态设为“待处理”。这里说的<strong>元数据</strong>，指的是用来描述文件的信息。例如，文件名和路径告诉我们去哪儿找这份菜谱，版本号用来区分不同的修订，对应的数据块和排列顺序则决定了怎样拼回这一版文件。</p>
<p>因此，电脑只要查到目录记录，就能显示文件名，无须先把菜谱全文下载回来。为了让经常访问的目录打开得更快，系统还会把一部分常用信息放进<strong>元数据缓存</strong>。数据库保存用户、文件、版本和数据块的记录，菜谱里写了哪些食材、各放多少，则要看另一条路径。</p>
<h4 id="drive-content">文件内容最终存在哪里？<a class="td-heading-self-link" href="#drive-content" aria-label="链接到此标题"></a>
</h4>
<p>登记文件信息的同时，手机把文件内容发给<strong>分块服务器</strong>。分块服务器把文件切成较小的数据块，逐块压缩、加密，再把它们作为独立对象写入云存储。这样，即使用户上传的是一个很大的视频，API 服务器也无须接收和转发整段视频。</p>
<figure id="fig-15-10b" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-10b">
  <img src="/design-notes/cases/ch15/fig-15-10b.svg" style="aspect-ratio:auto 540 / 332" alt="手机向分块服务器发送文件，数据块写入 S3。上传完成后，回调经负载均衡器到达 API 服务器，长期不访问的历史数据可另行归档。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-10b</span> <span class="td-fig-caption">保存文件内容。实线表示本次上传和完成回调，虚线表示日后可能发生的归档。</span></figcaption>
</figure><p>这里有两个容易混淆的概念。<strong>分块</strong>说的是应用怎样拆分和重建文件，<strong>对象存储</strong>说的是拆开以后怎么保存。以本章采用的 Amazon S3 为例，云盘把每一块单独存成一个对象，并在元数据库里记录块的哈希值和顺序。哈希值可以用来识别块的内容，顺序则告诉客户端哪一块排在前面。缺了顺序，即便取回了所有块，也不一定能还原出原文件。</p>
<p>块要切多大呢？本章参考 Dropbox 的做法，把单块大小的上限设为 <strong>4 MB</strong> <a href="/design-notes/cases/ch15/#ref-6">[6]</a>。一份很短的菜谱可能只占一块，大文件则可能对应成百上千个块。至于几个月甚至几年都没人访问的历史版本，还可以把相关数据转入成本更低的<strong>冷存储</strong>。归档是后续的存储策略，用户不必等它完成才能打开新文件。</p>
<h4 id="drive-notification">电脑怎么知道上传已经结束？<a class="td-heading-self-link" href="#drive-notification" aria-label="链接到此标题"></a>
</h4>
<p>文件内容写入云存储后，云存储会向 API 服务器发回一条完成消息。这个由存储端主动发起的请求就叫<strong>完成回调</strong>。API 服务器据此把上传状态改为“已上传”。可是，电脑屏幕上还显示着先前的状态，它怎么知道该刷新了？</p>
<figure id="fig-15-10c" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-10c">
  <img src="/design-notes/cases/ch15/fig-15-10c.svg" style="aspect-ratio:auto 540 / 370" alt="API 服务器发布变更事件。电脑在线时通过长轮询收到响应，离线时由离线备份队列暂存变更记录。" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-10c</span> <span class="td-fig-caption">跨设备通知。在线设备收到变更提醒，离线设备重新连接后补取更新。</span></figcaption>
</figure><p><strong>通知服务</strong>采用发布与订阅的方式。有人添加、编辑或删除文件时，系统发布一条变更事件，通知服务把消息送到需要知道这件事的设备。在线的电脑会预先发出一个请求，等有变化时服务器再作答，这种做法叫<strong>长轮询</strong>。如果电脑恰好关机，离线备份队列会暂存变更信息，等它重新上线后再同步。</p>
<p>回到开头那份菜谱。电脑第一次收到的是“有个文件正在上传”，第二次收到的才是“这个版本已经传完了”。这两条通知都很短，里面不需要装下整份菜谱。电脑接下来要先查明该下载哪个版本，再去取回组成这个版本的数据块。</p>
<h2 id="part-10">第三步　深入设计<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h2>
<p>现在我们知道，一次看似简单的拖放操作，背后牵涉到文件记录、数据块和设备通知。下面先看分块服务器怎样节省带宽，再看元数据数据库怎样记住每个版本，接着沿上传和下载的时序图走一遍完整流程。最后，我们再讨论通知方式、存储成本和故障恢复。</p>
<h3 id="part-11">分块服务器怎样减少传输量？<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h3>
<p>一份很小的菜谱，整份重传也花不了多少时间。可要是换成一份经常修改的大文件，每改一处就把整个文件重新上传，带宽很快就会被占满。分块服务器可以从两个方面减少传输量。<strong>增量同步</strong>决定哪些块需要传，<strong>压缩</strong>则决定每个块实际要传多少字节。</p>
<p>第一次上传文件时，还没有旧版本可供复用。分块服务器会按<a href="/design-notes/cases/ch15/#fig-15-11">图 15-11</a> 的顺序处理收到的文件。</p>
<figure id="fig-15-11" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-11">
  <img src="/design-notes/cases/ch15/fig-15-11.svg" style="aspect-ratio:auto 792 / 336" alt="分块、压缩、加密和上传的顺序" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-11</span> <span class="td-fig-caption">分块、压缩、加密和上传的顺序</span></figcaption>
</figure><p>分块服务器先把文件切成较小的数据块，再根据内容类型选择压缩算法。比如，文本可以使用 gzip 或 bzip2，图片和视频则需要选用适合它们的算法。压缩完成后，服务器对每一块分别加密，最后把加密后的块上传到云存储。这样，云端保存的每个块都经过了加密处理。</p>
<p>第二次上传时，情况就不同了。系统可以用同步算法找出与旧版本相比发生变化的块，只传这些块。这种做法叫<strong>增量同步（delta sync）</strong>，也常称为差量同步，相关算法可以参看 rsync 和 librsync 的资料 <a href="/design-notes/cases/ch15/#ref-7">[7]</a> <a href="/design-notes/cases/ch15/#ref-8">[8]</a>。</p>
<figure id="fig-15-12" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-12">
  <img src="/design-notes/cases/ch15/fig-15-12.svg" style="aspect-ratio:auto 714 / 376" alt="十个块中只有第 2 和第 5 块发生改变" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-12</span> <span class="td-fig-caption">十个块中只有第 2 和第 5 块发生改变</span></figcaption>
</figure><p>以<a href="/design-notes/cases/ch15/#fig-15-12">图 15-12</a> 为例，文件一共分成十块。用户这次编辑只改动了第 2 块和第 5 块，所以分块服务器只需向云存储上传这两块，其余八块可以沿用旧版本的内容。新版本仍然包含完整的十块，只是此次经过网络传输的块少了。压缩再进一步缩小这两块的体积，两项优化就能同时节省带宽。</p>
<h3 id="part-12">怎样让不同设备查到同一个版本？<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>假如手机上的上传已经完成，电脑也收到了完成通知，打开目录却仍显示“待处理”，用户就会怀疑文件到底有没有传好。为了避免这种情况，本章要求元数据数据库和缓存提供<strong>强一致性</strong>。只要一次更新已经成功提交，随后查询同一条记录的设备就应当读到更新后的状态。</p>
<p>这里要区分两件事。电脑离线时，本地副本暂时落后是可能的。可当它重新联网、主动去查询最新版本时，服务器不能因为这次恰好读到了旧缓存，就把过期的版本当成最新版本返回。</p>
<p>在本章考虑的缓存方案中，如果副本之间只保证最终一致，各副本就可能在短时间内给出不同结果。因此，一方面要让缓存主节点和副本对外提供一致的数据，另一方面要在写入数据库时使相关旧缓存失效，避免后续请求继续使用过期记录。具体实现还要处理并发读写，单靠一次删除缓存的操作并不能保证所有请求都读到最新值。</p>
<p>本章选择关系型数据库来管理元数据，主要看重它原生支持的事务特性，即原子性、一致性、隔离性和持久性，合称 <strong>ACID</strong> <a href="/design-notes/cases/ch15/#ref-9">[9]</a>。例如，新增版本记录和更新文件指向的最新版本，可以放在同一笔事务里。如果改用默认不提供所需事务保证的 NoSQL 数据库，就得在同步逻辑中补足相应的保证。</p>
<h3 id="part-13">元数据表怎样把文件和数据块关联起来？<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>只看一个文件名，很难回答“是谁在什么设备上改了它”或者“上一个版本由哪些块组成”。<a href="/design-notes/cases/ch15/#fig-15-13">图 15-13</a> 给出了一份简化的数据库设计，只画出与这些问题有关的主要表和字段。读图时，可以先找到中间的文件表，再沿着连线向两边看。</p>
<figure id="fig-15-13" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-13">
  <img src="/design-notes/cases/ch15/fig-15-13.svg" style="aspect-ratio:auto 908 / 581" alt="用户、设备、工作区、文件、版本与块之间的关系" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-13</span> <span class="td-fig-caption">用户、设备、工作区、文件、版本与块之间的关系</span></figcaption>
</figure><p><strong>先确定文件属于谁。</strong> 用户表 <code>user</code> 保存用户名、电子邮件、头像等基本信息。一个用户可以登录多台设备，设备表 <code>device</code> 会把这些设备分别关联到用户。移动端收发推送通知还会用到 <code>push_id</code>，这个字段在简图中省略了。</p>
<p><strong>再确定文件放在哪儿。</strong> 前面单机版用命名空间表示用户的根目录。到了这张图里，可以从工作区表 <code>workspace</code> 找到所属用户，再结合文件表 <code>file</code> 中的 <code>workspace_id</code> 和相对路径定位文件。文件表还保存当前文件的名称、最近修改时间以及最新版本号等信息。</p>
<p><strong>最后确定要读取哪一版。</strong> 文件表指向最新版本，文件版本表 <code>file_version</code> 则保留历次修订。每次修订都会留下独立记录，已写入的历史行保持只读，以免后来的一次保存改坏早先的记录。版本表中的 <code>device_id</code> 还能说明这次修改来自哪台设备。</p>
<p>找到目标版本后，就可以用版本 ID 查询数据块表 <code>block</code>，再依照 <code>block_order</code> 排列各块。无论用户要打开最新文件，还是恢复昨天的版本，重建方法都相同。区别在于选中了哪条版本记录，以及这条记录对应哪些数据块。</p>
<h3 id="part-14">上传流程：为什么电脑会收到两次通知？<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p>现在把三张分图放在一起，看看手机上传 <code>best_soup.txt</code> 时，电脑上发生了什么。在<a href="/design-notes/cases/ch15/#fig-15-14">图 15-14</a> 中，左边两列分别是手机和电脑，右边几列是参与这次上传的服务。每条横向箭头表示一次消息传递，沿箭头看，就能知道谁在向谁发请求。</p>
<figure id="fig-15-14" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-14">
  <img src="/design-notes/cases/ch15/fig-15-14.svg" style="aspect-ratio:auto 1232 / 778" alt="上传元数据和实际文件并行进行，完成回调推动状态更新" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-14</span> <span class="td-fig-caption">上传元数据和实际文件并行进行，完成回调推动状态更新</span></figcaption>
</figure><p>读这张图时，最容易误会的是两组箭头的先后关系。为了画得清楚，图中把它们分成了上下两组。实际上，<strong>手机在开始上传时就并行发出了两个请求</strong>。上半部分的 ①–④ 负责登记文件，下半部分的 A–F 负责传送内容并确认完成。手机不需要等电脑收到第一条通知才开始传文件。</p>
<h4 id="先让其他设备知道有这样一份文件">①–④　先让其他设备知道有这样一份文件<a class="td-heading-self-link" href="#%e5%85%88%e8%ae%a9%e5%85%b6%e4%bb%96%e8%ae%be%e5%a4%87%e7%9f%a5%e9%81%93%e6%9c%89%e8%bf%99%e6%a0%b7%e4%b8%80%e4%bb%bd%e6%96%87%e4%bb%b6" aria-label="链接到此标题"></a>
</h4>
<p>手机把新文件的名称、路径等信息提交给 API 服务器（①）。API 服务器随即把这条记录写入元数据数据库，并将上传状态设为<strong>待处理</strong>（②）。之所以要保留这个中间状态，是因为登记一条记录很快，而传完一个大文件可能需要很长时间。</p>
<p>这条记录写好后，系统就把“正在添加文件”这一变化交给通知服务（③）。通知服务随即告诉电脑，手机正在上传一份新文件（④）。到这一步，电脑已经可以显示文件名和“正在上传”的提示，但还不能假定云端有一份完整可读的新版本。</p>
<h4 id="ab与此同时手机把文件内容送往云端">A–B　与此同时，手机把文件内容送往云端<a class="td-heading-self-link" href="#ab%e4%b8%8e%e6%ad%a4%e5%90%8c%e6%97%b6%e6%89%8b%e6%9c%ba%e6%8a%8a%e6%96%87%e4%bb%b6%e5%86%85%e5%ae%b9%e9%80%81%e5%be%80%e4%ba%91%e7%ab%af" aria-label="链接到此标题"></a>
</h4>
<p>与登记请求并行的另一个请求带着菜谱的实际内容，接收方是分块服务器（A）。分块服务器收到文件后，按照<a href="/design-notes/cases/ch15/#fig-15-11">图 15-11</a> 中的顺序切分、压缩和加密，再把处理好的块写入云存储（B）。如果这时网络很慢，电脑就可能在一段时间里一直看到“正在上传”。</p>
<h4 id="cf等云存储确认写完再通知电脑下载">C–F　等云存储确认写完，再通知电脑下载<a class="td-heading-self-link" href="#cf%e7%ad%89%e4%ba%91%e5%ad%98%e5%82%a8%e7%a1%ae%e8%ae%a4%e5%86%99%e5%ae%8c%e5%86%8d%e9%80%9a%e7%9f%a5%e7%94%b5%e8%84%91%e4%b8%8b%e8%bd%bd" aria-label="链接到此标题"></a>
</h4>
<p>文件上传完成后，云存储向 API 服务器发起<strong>完成回调</strong>（C）。这条消息确认了本次上传的数据块已经写好。图中为突出处理顺序，省略了<a href="/design-notes/cases/ch15/#fig-15-10b">图 15-10b</a> 里的负载均衡器。</p>
<p>收到确认后，API 服务器把元数据数据库里的状态从“待处理”改成<strong>已上传</strong>（D）。这次状态变化再次传给通知服务（E），通知服务才向电脑发出第二条消息，说明文件已经完整上传（F）。电脑现在可以去查询这个版本，并下载需要的数据块了。</p>
<p>如果你后来在手机上修改了菜谱，系统仍然沿用这套流程。变化在于这一次有了可供比较的旧版本，分块服务器可以复用没有改动的块。至于电脑怎样把新旧数据块组合成最新文件，就要接着看下载流程。</p>
<h3 id="part-15">下载流程：收到通知后，怎样拼回文件？<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h3>
<p>手机新增或修改文件后，电脑需要先知道有了新版本。如果电脑一直在线，通知服务会及时告诉它有文件发生了变化。如果电脑当时离线，系统会先把变更信息暂存起来，等电脑重新上线后再由它主动拉取。无论电脑之前是否在线，接下来都要回答同一个问题。<strong>这次该下载哪些块，又该按什么顺序把它们拼起来？</strong></p>
<figure id="fig-15-15" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="15-15">
  <img src="/design-notes/cases/ch15/fig-15-15.svg" style="aspect-ratio:auto 1098 / 712" alt="客户端 2 获取变更清单后下载新块并重建文件" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 15-15</span> <span class="td-fig-caption">客户端 2 获取变更清单后下载新块并重建文件</span></figcaption>
</figure><p><a href="/design-notes/cases/ch15/#fig-15-15">图 15-15</a> 从电脑收到通知的那一刻开始，只保留了下载所需的主要组件。顺着图中的九条消息，可以把整个过程分成三个阶段。</p>
<p><strong>①　得知变更。</strong> 通知服务告诉客户端 2，另一台设备已经更新了文件。这里接着上一张图的 F 来读就很清楚了，手机的上传刚刚结束，电脑的下载才要开始。</p>
<p><strong>②–⑤　查出这次修改了什么。</strong> 电脑向 API 服务器请求最新的变更信息（②）。API 服务器去元数据数据库查询（③），数据库把相关版本记录返回给 API 服务器（④），再由 API 服务器把元数据送回电脑（⑤）。有了这些信息，电脑才知道目标版本由哪些块组成、它们的排列顺序，以及本地还缺哪些块。</p>
<p><strong>⑥–⑨　取回缺少的块，重建文件。</strong> 电脑向分块服务器请求所需的数据块（⑥）。分块服务器向云存储读取对应的对象（⑦），云存储把这些块返回给分块服务器（⑧），最后由分块服务器把新块交给电脑。电脑收齐后按元数据记录的顺序重建文件（⑨）。</p>
<p>再看<a href="/design-notes/cases/ch15/#fig-15-12">图 15-12</a> 的十块文件。假设电脑已经保存了完整的上一版，而新版本只改动了第 2 块和第 5 块，那么电脑只需取回这两个新块，再把它们放回原来的位置。换成一台从没下载过这个文件的新电脑，它就得取回组成这一版的全部十块。两台电脑最后看到的文件相同，实际下载的数据量却可以相差很大。</p>
<h3 id="part-16">通知服务为什么选长轮询？<a class="td-heading-self-link" href="#part-16" aria-label="链接到此标题"></a>
</h3>
<p>如果电脑迟迟不知道手机已经修改了文件，用户就可能在旧版本上继续编辑，等到保存时才遇到同步冲突。为了缩短这段时间，云盘需要在文件被添加、修改或删除时，尽快把变化告诉其他相关设备。</p>
<p>一种做法是<strong>长轮询</strong>，Dropbox 的资料也介绍了这种方式 <a href="/design-notes/cases/ch15/#ref-10">[10]</a>。电脑先向通知服务发出请求，询问有没有新变化。如果暂时没有，服务器就保留这个请求，等检测到变化再返回响应。另一种做法是 <strong>WebSocket</strong>，它在客户端和服务器之间维持一条持久连接，双方都可以随时发送消息。</p>
<p>两种方案都能传递通知。这里选择长轮询，主要有两个原因。首先，单看文件变更通知，业务消息主要从服务端流向设备。设备上传文件和查询版本都有各自的接口，无须通过通知连接反向发送这些内容。其次，和聊天场景里频繁来回的消息相比，本章假设云盘通知相对稀疏，也很少在短时间内集中到达，因此没有必要专门为它维持双向消息通道。</p>
<p>一次长轮询有两种结束方式。如果收到了变更响应，电脑就按<a href="/design-notes/cases/ch15/#part-15">下载流程</a>向 API 服务器查询最新元数据。如果等到超时仍然没有变化，这一轮等待也会结束。无论是哪一种情况，客户端都会立即发起下一次长轮询，继续等候后续的文件变更。</p>
<h3 id="part-17">如何保留历史版本，又节省存储空间？<a class="td-heading-self-link" href="#part-17" aria-label="链接到此标题"></a>
</h3>
<p>用户希望能找回误改的文件，系统又需要在多个数据中心保留副本来应对故障。如果每次保存都在每个数据中心存一份完整文件，存储空间很快就会耗尽。降低成本可以从三个不同的问题入手。</p>
<p><strong>哪些内容已经存过了？</strong> 在同一账号内，系统可以根据数据块的哈希值识别重复内容。本章的简化方案把哈希值相同的块视为相同块。这样，多个版本可以引用同一份未改动的数据，无须为每次保存都复制一遍。对前面那个十块文件来说，新旧两版可以共用其中的八块。</p>
<p><strong>哪些版本值得长期保留？</strong> 一种办法是设置版本数量上限，达到上限后，用最新版本替换最旧版本。另一种办法是根据版本的价值决定保留哪些修订。一份频繁编辑的文档，短时间内可能保存超过 1,000 次。如果每一次微小改动都永久保留，用户很难从中找到真正需要的版本。可以优先保留较新的修订，再通过实验确定适合的保留数量。</p>
<p><strong>留下来的数据放在哪里更合算？</strong> 有些历史版本已经几个月甚至几年没人打开，但用户仍然希望将来能够找回。对于这些低频访问的数据，可以像<a href="/design-notes/cases/ch15/#fig-15-10b">图 15-10b</a> 中的虚线所示，把它们迁往 Amazon S3 Glacier 等冷存储 <a href="/design-notes/cases/ch15/#ref-11">[11]</a>，从而降低长期保存的成本。</p>
<h3 id="part-18">故障处理：哪一步会中断，谁来接手？<a class="td-heading-self-link" href="#part-18" aria-label="链接到此标题"></a>
</h3>
<p>在大规模系统中，迟早会有机器或服务出现故障。面试官如果问“这时怎么办”，可以沿着刚才的上传和下载路径逐段检查。先看请求能不能到达服务器，再看文件和版本记录是否可用，最后检查另一台设备还能不能收到通知。</p>
<h4 id="请求进不来或文件只传了一半">请求进不来，或文件只传了一半<a class="td-heading-self-link" href="#%e8%af%b7%e6%b1%82%e8%bf%9b%e4%b8%8d%e6%9d%a5%e6%88%96%e6%96%87%e4%bb%b6%e5%8f%aa%e4%bc%a0%e4%ba%86%e4%b8%80%e5%8d%8a" aria-label="链接到此标题"></a>
</h4>
<p>两台<strong>负载均衡器</strong>会定期向对方发送心跳信号，表明自己仍在运行。如果备用节点在约定时间内一直收不到主节点的心跳，就会判定主节点发生故障，转而接管流量。</p>
<p>请求通过入口后，处理方式取决于发生故障的服务。<strong>API 服务器</strong>本身不保存会话状态，因此负载均衡器可以把后续请求转给其他可用实例。如果出问题的是<strong>分块服务器</strong>，其他分块服务器就要接手尚未完成或仍在等待的任务。</p>
<p>假如服务器本身工作正常，却无法从某个区域的<strong>云存储</strong>读取文件，系统还可以尝试从其他区域取回副本。这就是前面把 S3 存储桶跨区域复制的用处。</p>
<h4 id="文件还在目录或版本记录却查不到">文件还在，目录或版本记录却查不到<a class="td-heading-self-link" href="#%e6%96%87%e4%bb%b6%e8%bf%98%e5%9c%a8%e7%9b%ae%e5%bd%95%e6%88%96%e7%89%88%e6%9c%ac%e8%ae%b0%e5%bd%95%e5%8d%b4%e6%9f%a5%e4%b8%8d%e5%88%b0" aria-label="链接到此标题"></a>
</h4>
<p>如果发生故障的是<strong>元数据缓存</strong>，可以先从其他缓存副本读取数据，同时启动一台新的缓存服务器，替换出故障的节点。读取时仍然要遵守前面讨论过的版本一致性要求。</p>
<p>如果发生故障的是<strong>元数据数据库</strong>，则要区分主库和从库。主库宕机时，需要选出一个从库提升为新主库，接管写入，再补充一个新的从库。如果只是某个从库宕机，可以先把读请求转到其他可用的从库，再增加一台数据库服务器恢复原有的副本数量。</p>
<h4 id="文件已经上传其他设备却没有收到通知">文件已经上传，其他设备却没有收到通知<a class="td-heading-self-link" href="#%e6%96%87%e4%bb%b6%e5%b7%b2%e7%bb%8f%e4%b8%8a%e4%bc%a0%e5%85%b6%e4%bb%96%e8%ae%be%e5%a4%87%e5%8d%b4%e6%b2%a1%e6%9c%89%e6%94%b6%e5%88%b0%e9%80%9a%e7%9f%a5" aria-label="链接到此标题"></a>
</h4>
<p>每台在线设备都在向通知服务器发起长轮询。根据 Dropbox 在 2012 年的分享 <a href="/design-notes/cases/ch15/#ref-6">[6]</a>，当时一台机器就能维持超过 100 万条连接。一旦这台机器宕机，它所维护的长轮询连接会同时中断，客户端只能改连其他通知服务器。</p>
<p>这里的难点在于，<strong>维持一百万条已有连接和短时间内重新建立一百万条连接，所需的处理能力并不相同</strong>。即使其他服务器最终能容纳这些设备，也很难让所有设备在同一瞬间完成重连。因此，恢复通知能力可能比切换一台无状态 API 服务器慢得多。</p>
<p>离线设备也需要考虑。离线备份队列本身会保留多个副本，如果当前队列不可用，负责读取变更的消费者可能需要重新订阅备用队列，才能继续处理积压的记录。</p>
<h2 id="part-19">第四步　收尾<a class="td-heading-self-link" href="#part-19" aria-label="链接到此标题"></a>
</h2>
<p>回到开头那份菜谱。手机上传时，一条请求登记文件信息，另一条请求负责把文件内容写入云端。等上传完成，通知服务通过长轮询提醒电脑，电脑再查询新版本并取回所需的数据块。把<strong>元数据管理</strong>和<strong>文件同步</strong>分开设计，再用通知把两者衔接起来，就能同时考虑三个目标：设备查询到一致的版本，网络只传必要的数据，其他设备尽快看到变化。</p>
<p>系统设计面试里很少有一种适合所有公司的方案。不同团队面对的约束不同，面试结束前如果还有几分钟，可以再讨论两个选择，看看改变一处设计会给其他部分带来什么影响。</p>
<p><strong>能否让客户端直接把文件传到云存储？</strong> 目前的方案要先把文件传给分块服务器，再由它写入云存储。改成客户端直传，文件只需经过一次到云存储的传输，上传速度可能更快。代价是 iOS、Android 和 Web 端都要各自实现分块、压缩和加密逻辑，既增加开发和维护工作，也更容易出现各平台处理不一致的问题。客户端还可能被篡改，因此把加密逻辑完全交给客户端，也会带来新的安全顾虑。集中在分块服务器上处理，可以让各个平台共用同一套实现。</p>
<p><strong>设备是否在线，一定要由通知服务判断吗？</strong> 如果只有通知服务关心设备状态，把这项功能放在一起很自然。等到其他服务也需要知道用户是否在线时，就可以把这部分逻辑独立成<strong>在线状态服务（presence service）</strong>。以后其他服务也能直接查询在线状态，无须各自再维护一套判断逻辑。</p>
<p>走到这里，恭喜你完成了这一章的设计。试着合上时序图，想一想，为什么电脑上已经能看见文件名，却还要再等一次通知才能下载？如果你能把两个请求、一次完成回调和两次通知连起来讲清楚，就已经能解释这套云盘设计的核心流程了。</p>
<h2 id="references">参考资料<a class="td-heading-self-link" href="#references" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>Google 云端硬盘<a href="https://www.google.com/drive/" target="_blank" rel="noopener noreferrer">https://www.google.com/drive/</a></div></li>
<li id="ref-2"><span>[2]</span><div>Google Drive API 文件上传指南<a href="https://developers.google.com/drive/api/v2/manage-uploads" target="_blank" rel="noopener noreferrer">https://developers.google.com/drive/api/v2/manage-uploads</a></div></li>
<li id="ref-3"><span>[3]</span><div>Amazon S3 对象存储<a href="https://aws.amazon.com/s3" target="_blank" rel="noopener noreferrer">https://aws.amazon.com/s3</a></div></li>
<li id="ref-4"><span>[4]</span><div>差分同步的原理<a href="https://neil.fraser.name/writing/sync/" target="_blank" rel="noopener noreferrer">https://neil.fraser.name/writing/sync/</a></div></li>
<li id="ref-5"><span>[5]</span><div>差分同步演讲视频<a href="https://www.youtube.com/watch?v=S2Hp_1jqpY8" target="_blank" rel="noopener noreferrer">https://www.youtube.com/watch?v=S2Hp_1jqpY8</a></div></li>
<li id="ref-6"><span>[6]</span><div>Dropbox 如何扩展系统规模<a href="https://youtu.be/PE4gwstWhmc" target="_blank" rel="noopener noreferrer">https://youtu.be/PE4gwstWhmc</a></div></li>
<li id="ref-7"><span>[7]</span><div>Tridgell 与 Mackerras 的 rsync 算法论文（1996 年）</div></li>
<li id="ref-8"><span>[8]</span><div>Librsync 增量同步库<a href="https://github.com/librsync/librsync" target="_blank" rel="noopener noreferrer">https://github.com/librsync/librsync</a></div></li>
<li id="ref-9"><span>[9]</span><div>数据库事务的 ACID 特性<a href="https://en.wikipedia.org/wiki/ACID" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/ACID</a></div></li>
<li id="ref-10"><span>[10]</span><div>Dropbox 安全白皮书<a href="https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf" target="_blank" rel="noopener noreferrer">https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf</a></div></li>
<li id="ref-11"><span>[11]</span><div>Amazon S3 Glacier 归档存储<a href="https://aws.amazon.com/glacier/faqs/" target="_blank" rel="noopener noreferrer">https://aws.amazon.com/glacier/faqs/</a></div></li>
</ol>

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
4. *支撑* **历史管理**　用户可以查看修订历史，也能和其他人分享文件。
5. *支撑* **范围排除**　不设计多人实时协同编辑。
6. *支撑* **带宽要求**　减少不必要的移动流量。

### 粗略估算 {#study-part-3}

[回看译文](#part-3)
{.study-source}

7. *核心* **配额**　5,000 万名注册用户每人分配 10 GB，总配额为 500 PB。
8. *核心* **上传量**　1,000 万名日活跃用户每天各上传两次，合计每天 2,000 万次上传。
9. *支撑* **峰值假设**　按原文粗估，平均每秒 240 次上传，峰值取两倍，即每秒 480 次。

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
14. *支撑* **下载参数**　`path` 指出要下载的文件在当前用户目录中的位置。
15. *支撑* **修订查询**　`limit` 限制一次查询返回的记录数，版本保留策略另行决定。
16. *支撑* **传输保护**　所有 API 要求认证和 HTTPS。

### 单机装满之后 {#study-part-7}

[回看译文](#part-7) · [图 15-4](#fig-15-4) · [图 15-5](#fig-15-5) · [图 15-6](#fig-15-6) · [图 15-7](#fig-15-7)
{.study-source}

17. *核心* **容量扩展**　分片将不同用户的数据放到不同机器。
18. *核心* **可靠性**　复制为同一数据保留多份拷贝。
19. *支撑* **区域容错**　一个区域不可用时，可以从另一个区域的副本读取文件。
20. *支撑* **Web 层扩展**　负载均衡器将请求分给可用实例，方便按流量增减服务器。

### 同步冲突 {#study-part-8}

[回看译文](#part-8) · [图 15-8](#fig-15-8) · [图 15-9](#fig-15-9)
{.study-source}

21. *核心* **冲突判定**　以服务器处理顺序决定哪一版先成功。
22. *支撑* **用户选择**　保留两个副本，允许合并或覆盖。

### 整体架构 {#study-part-9}

[回看译文](#part-9) · [图 15-10a](#fig-15-10a) · [图 15-10b](#fig-15-10b) · [图 15-10c](#fig-15-10c)
{.study-source}

23. *核心* **按块保存**　每个数据块在 S3 中单独存成一个对象，元数据记录重建时的排列顺序。
24. *核心* **元数据**　文件描述与实际内容分开管理，因此目录里可能先出现一条“待处理”的记录。
25. *支撑* **块大小**　参考 Dropbox 的做法，单块上限为 4 MB，较小的文件可以只占一块。
26. *支撑* **离线补偿**　设备关机期间，离线备份队列暂存变更信息，等它重新上线后补取。

### 分块服务器 {#study-part-11}

[回看译文](#part-11) · [图 15-11](#fig-15-11) · [图 15-12](#fig-15-12)
{.study-source}

27. *核心* **增量同步**　比较前后两个版本，只传输发生改变的数据块。
28. *核心* **压缩**　根据文件类型选择算法，减少每个待传块的字节数。
29. *支撑* **操作顺序**　切分后先压缩，再加密并上传。
30. *背景* **十块实例**　只改第 2 块和第 5 块时，可以复用其余八块。

### 强一致性要求 {#study-part-12}

[回看译文](#part-12)
{.study-source}

31. *核心* **版本可见性**　元数据的权威记录和缓存需要协调更新。
32. *支撑* **缓存失效**　数据库写入新状态后，需要让旧缓存失效，避免设备继续读到旧版本。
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

37. *核心* **两条路径**　手机一边登记文件信息（①–④），一边发送内容（A–F）。完成回调让两条路径重新衔接。
38. *核心* **状态转换**　文件块上传完成后由回调推动状态从待处理变为已上传。
39. *支撑* **通知时点**　第一次通知表示文件正在上传，第二次通知才表示该版本可以下载。

### 下载流程 {#study-part-15}

[回看译文](#part-15) · [图 15-15](#fig-15-15)
{.study-source}

40. *核心* **下载顺序**　先查询版本和块顺序，再取回本地缺少的块，最后按序拼回文件。
41. *支撑* **离线设备**　重新上线时主动拉取累积变化。

### 通知服务 {#study-part-16}

[回看译文](#part-16)
{.study-source}

42. *核心* **选择依据**　低频、单向的文件事件适合长轮询。
43. *支撑* **续接**　一次长轮询收到响应或超时后，客户端立即发出下一次请求，继续等待变化。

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
