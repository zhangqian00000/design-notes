# 第 8 章 · 设计短网址系统
# 第 8 章 · 设计短网址系统
[ByteByteGo · Design A URL Shortener](https://bytebytego.com/courses/system-design-interview/design-a-url-shortener)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，我们将探讨一个有趣且经典的系统设计面试问题：设计一个类似 tinyurl 的 URL 缩短服务。</p>
<h2 id="part-1">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h2>
<p>“缩短网址”包含两个方向的操作。先让面试官举一个例子，就能把生成短链接和访问短链接时的行为分清楚。</p>
<h4 id="用户创建和访问短链接时会发生什么">用户创建和访问短链接时，会发生什么？<a class="td-heading-self-link" href="#%e7%94%a8%e6%88%b7%e5%88%9b%e5%bb%ba%e5%92%8c%e8%ae%bf%e9%97%ae%e7%9f%ad%e9%93%be%e6%8e%a5%e6%97%b6%e4%bc%9a%e5%8f%91%e7%94%9f%e4%bb%80%e4%b9%88" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　可以用一个具体网址说明服务怎样工作吗？</p>
<p><strong>面试官</strong>　假设原始网址是 <code>https://www.systeminterview.com/q=chatsystem&amp;c=loggedin&amp;v=v3&amp;l=long</code>。服务为它生成一个短别名 <code>https://tinyurl.com/y7keocwj</code>。用户点击这个别名后，浏览器会被重定向到原来的长网址。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　每天要处理多少次创建请求？</p>
<p><strong>面试官</strong>　每天生成 1 亿条短链接。</p>
</blockquote>
<h4 id="短码能用哪些字符生成后还会变吗">短码能用哪些字符，生成后还会变吗？<a class="td-heading-self-link" href="#%e7%9f%ad%e7%a0%81%e8%83%bd%e7%94%a8%e5%93%aa%e4%ba%9b%e5%ad%97%e7%ac%a6%e7%94%9f%e6%88%90%e5%90%8e%e8%bf%98%e4%bc%9a%e5%8f%98%e5%90%97" aria-label="链接到此标题"></a>
</h4>
<blockquote class="case-interview"><p><strong>候选人</strong>　短链接需要多短？</p>
<p><strong>面试官</strong>　在满足需求的前提下，越短越好。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　短码允许包含哪些字符？</p>
<p><strong>面试官</strong>　可以使用数字 0–9、小写字母 a–z 和大写字母 A–Z。</p>
</blockquote>
<blockquote class="case-interview"><p><strong>候选人</strong>　已经生成的短链接允许删除或修改吗？</p>
<p><strong>面试官</strong>　为了简化问题，先假设不能删除，也不能修改。</p>
</blockquote>
<p>这样一来，每个位置有 62 种选择，而每条映射都要长期保存。要判断短码究竟需要几位，得先估算整个服务周期会积累多少条记录。先把基本用例列出来。</p>
<ul>
<li><strong>创建短链接。</strong> 用户提交长网址，服务为它分配一个较短的别名，保存两者之间的映射。</li>
<li><strong>访问短链接。</strong> 用户点击别名，服务查出原网址，引导浏览器跳转。两条路径都要考虑高可用性、可扩展性和容错能力。</li>
</ul>
<h3 id="part-2">粗略估算<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h3>
<p><strong>先估算每秒请求数。</strong> 每天创建 1 亿条短链接，平均每秒写入约 1 亿 ÷ 24 ÷ 3,600 ≈ <strong>1,160 次</strong>。假设读写比为 10∶1，每秒重定向约为 1,160 × 10 = <strong>11,600 次</strong>。同一个短链接可以被反复点击，所以读请求多于写请求。</p>
<p><strong>再估算要保存多少条映射。</strong> 按服务运行 10 年、每年 365 天计算，记录总量约为 1 亿 × 365 × 10 = <strong>3,650 亿条</strong>。假设每个原网址平均占用 100 字节，仅原网址本身在这 10 年就要占 3,650 亿 × 100 字节 = <strong>36.5 TB</strong>，还没有计入索引和副本。</p>
<p>你和面试官一起逐一梳理假设和计算，这样你们双方才能达成共识。</p>
<h2 id="part-3">第二步　提出总体设计并达成共识<a class="td-heading-self-link" href="#part-3" aria-label="链接到此标题"></a>
</h2>
<p>在本节中，我们将讨论 API 端点、URL 重定向以及 URL 缩短流程。</p>
<h3 id="part-4">端点<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<p>API 端点促进客户端与服务器之间的通信。我们将以 REST 风格设计 API。如果你不熟悉 restful API，可以参考外部材料，例如参考材料 <a href="/design-notes/cases/ch8/#ref-1">[1]</a> 中的材料。URL 缩短器主用需要两个 API 端点。</p>
<ul>
<li>URL 缩短。 要创建新的短 URL，客户端发送一个 POST 请求，其中包含一个参数：原始的长 URL。API 长这样：</li>
</ul>
<div class="td-code td-code--untitled" id="td-code-de483337-fence-0" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="3">
  <div class="td-code__viewport" id="td-code-de483337-fence-0-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">POST api/v1/data/shorten
</span></span><span class="line"><span class="cl">- request parameter: {longUrl: longURLString}
</span></span><span class="line"><span class="cl">- return: shortURL</span></span></code></pre></div></div>
</div>
<ul>
<li>URL 重定向。 要将短 URL 重定向到对应的长 URL，客户端会发送 GET 请求。API 长这样：</li>
</ul>
<div class="td-code td-code--untitled" id="td-code-de483337-fence-1" data-td-code data-td-code-auto-id
     data-td-language="text" data-td-line-count="2">
  <div class="td-code__viewport" id="td-code-de483337-fence-1-viewport" data-td-code-viewport><div class="highlight"><pre tabindex="0" class="chroma"><code class="language-text" data-lang="text"><span class="line"><span class="cl">GET api/v1/shortUrl
</span></span><span class="line"><span class="cl">- return: longURL for HTTP redirection</span></span></code></pre></div></div>
</div>
<h3 id="part-5">重定向<a class="td-heading-self-link" href="#part-5" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch8/#fig-8-1">图 8-1</a> 显示了在浏览器中输入 tinyurl 时会发生什么。一旦服务器收到 tinyurl 请求，它会将短 URL 更改为带有 301 重定向的长 URL。</p>
<figure id="fig-8-1" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-1">
  <img src="/design-notes/cases/ch8/fig-8-1.svg" style="aspect-ratio:auto 698 / 307" alt="响应中的状态码和 Location 字段指明跳转方式与目标" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-1</span> <span class="td-fig-caption">响应中的状态码和 Location 字段指明跳转方式与目标</span></figcaption>
</figure><p>客户端与服务器之间的详细通信如<a href="/design-notes/cases/ch8/#fig-8-2">图 8-2</a> 所示。</p>
<figure id="fig-8-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-2">
  <img src="/design-notes/cases/ch8/fig-8-2.svg" style="aspect-ratio:auto 756 / 316" alt="浏览器先访问短网址服务，再请求目标站点" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-2</span> <span class="td-fig-caption">浏览器先访问短网址服务，再请求目标站点</span></figcaption>
</figure><p>第一次点击时，浏览器都能拿到目标网址。要看清 <strong>301 和 302</strong> 的区别，可以想想第二次点击同一条短链接时，浏览器还会不会来找短网址服务。</p>
<p><strong>301 表示永久重定向。</strong> 浏览器可以缓存这个响应。如果缓存仍然有效，下一次就能直接访问原网址所在的服务器。对希望减少重复请求、降低服务端负载的场景，这很有用。</p>
<p><strong>302 表示临时重定向。</strong> 在没有额外缓存设置时，浏览器通常会再次请求短网址服务，再根据响应跳转。因此如果需要分析点击次数和点击来源，302 往往更合适。</p>
<p>两者都需要根据短网址找到原网址。最直观的实现是用哈希表保存 <code>shortURL → longURL</code> 的映射。先执行 <code>longURL = hashTable.get(shortURL)</code>，再用查到的长网址构造重定向响应。</p>
<h3 id="part-6">缩短<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>假设这个短 URL 长这样：www.tinyurl.com/{hashValue}。为了支持 URL 缩短的使用场景，我们必须找到一个哈希函数 fx，将一个长 URL 映射到 <em>hashValue</em>，如<a href="/design-notes/cases/ch8/#fig-8-3">图 8-3</a> 所示。</p>
<figure id="fig-8-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-3">
  <img src="/design-notes/cases/ch8/fig-8-3.svg" style="aspect-ratio:auto 594 / 112" alt="将长网址映射为短码，再拼接短域名" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-3</span> <span class="td-fig-caption">将长网址映射为短码，再拼接短域名</span></figcaption>
</figure><p>哈希函数必须满足以下要求：</p>
<ul>
<li>
<p>每个 longURL 必须被哈希为一个 hashValue。</p>
</li>
<li>
<p>每个 hashValue 都可以映射回 longURL。</p>
</li>
</ul>
<p>哈希函数的详细设计将在深度分析中进行讨论。</p>
<h2 id="part-7">第三步　深入设计<a class="td-heading-self-link" href="#part-7" aria-label="链接到此标题"></a>
</h2>
<p>到目前为止，我们讨论过 URL 缩短和 URL 重定向的高级设计。在本节中，我们将深入探讨以下内容：数据模型、哈希函数、URL 缩短和 URL 重定向。</p>
<h3 id="part-8">数据模型<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>在高层设计中，所有内容都存储在哈希表中。这是一个很好的起点;然而，这种方法在现实系统中不可行，因为内存资源有限且成本高昂。更好的选择是将 &lt;shortURL、longURL&gt; 映射存储在关系型数据库中。<a href="/design-notes/cases/ch8/#fig-8-4">图 8-4</a> 展示了一个简单的数据库表设计。表格的简化版本包含 3 列：id、shortURL 和 longURL。</p>
<figure id="fig-8-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-4">
  <img src="/design-notes/cases/ch8/fig-8-4.svg" style="aspect-ratio:auto 392 / 224" alt="url 表以 id 为主键，另外两列保存短码和原地址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-4</span> <span class="td-fig-caption">url 表以 id 为主键，另外两列保存短码和原地址</span></figcaption>
</figure><h3 id="怎样把长网址映射成短码">怎样把长网址映射成短码？<a class="td-heading-self-link" href="#%e6%80%8e%e6%a0%b7%e6%8a%8a%e9%95%bf%e7%bd%91%e5%9d%80%e6%98%a0%e5%b0%84%e6%88%90%e7%9f%ad%e7%a0%81" aria-label="链接到此标题"></a>
</h3>
<p>哈希函数用于将一个较长的 URL 哈希成一个短 URL，也称为 hashValue。</p>
<h4 id="part-9">为什么要预留七位短码？<a class="td-heading-self-link" href="#part-9" aria-label="链接到此标题"></a>
</h4>
<p>短码可以使用数字 0–9、小写字母 a–z 和大写字母 A–Z，一共 10 + 26 + 26 = 62 种字符。长度为 n 时最多有 62ⁿ 种组合。我们要在表 1 里找到最小的 n，使 62ⁿ 足以容纳估算出的 3,650 亿条映射。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">长度 n</th>
      <th scope="col" style="text-align: left">容量</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">1</td>
      <td style="text-align: left">62</td>
    </tr>
    <tr>
      <td style="text-align: left">2</td>
      <td style="text-align: left">3,844</td>
    </tr>
    <tr>
      <td style="text-align: left">3</td>
      <td style="text-align: left">238,328</td>
    </tr>
    <tr>
      <td style="text-align: left">4</td>
      <td style="text-align: left">14,776,336</td>
    </tr>
    <tr>
      <td style="text-align: left">5</td>
      <td style="text-align: left">916,132,832</td>
    </tr>
    <tr>
      <td style="text-align: left">6</td>
      <td style="text-align: left">56,800,235,584</td>
    </tr>
    <tr>
      <td style="text-align: left">7</td>
      <td style="text-align: left">3,521,614,606,208，约 3.5 万亿</td>
    </tr>
    <tr>
      <td style="text-align: left">8</td>
      <td style="text-align: left">218,340,105,584,896</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-8-1" class="guide-table-caption"><strong>表 8-1</strong>　短码长度和可用组合数</p>
<p>6 位有 62⁶ ≈ 568 亿种组合，装不下 3,650 亿条映射。增加一位后，62⁷ ≈ 3.52 万亿，容量就够了。因此下面的哈希方案取 7 位。</p>
<p>我们将探讨两种用于 URL 缩短器的哈希函数。第一个是“哈希+碰撞解析”，第二个是“62 基制转换”。让我们逐一看看。</p>
<h4 id="part-10">截取哈希值后，如何处理冲突？<a class="td-heading-self-link" href="#part-10" aria-label="链接到此标题"></a>
</h4>
<p>要缩短一个较长的 URL，我们应该实现一个哈希函数，将一个较长的 URL 哈希成一个 7 字符的字符串。一个简单的解决方案是使用诸如 CRC32、MD5 或 SHA-1 等知名的哈希函数。下表比较了对该 URL 应用不同哈希函数后的哈希结果：</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">函数</th>
      <th scope="col" style="text-align: left">十六进制值</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">CRC32</td>
      <td style="text-align: left">5cb54054</td>
    </tr>
    <tr>
      <td style="text-align: left">MD5</td>
      <td style="text-align: left">5a62509a84df9ee03fe1230b9df8b84e</td>
    </tr>
    <tr>
      <td style="text-align: left">SHA-1</td>
      <td style="text-align: left">0eeae7916c06853901d9ccbefbfcaf4de57ed85b</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-8-2" class="guide-table-caption"><strong>表 8-2</strong>　同一网址的哈希结果</p>
<p>如表 2 所示，即使是最短的哈希值（来自 CRC32）也过长（超过 7 个字符）。我们怎么才能把它缩短一点？</p>
<p>可以先截取哈希值的前 7 个字符。但两个不同的长网址可能拥有相同的前 7 位，这就发生了碰撞。如果候选短码已经被其他网址使用，可以在输入后追加约定的字符串，重新计算哈希值并再次检查，直到找到尚未使用的短码。<a href="/design-notes/cases/ch8/#fig-8-5">图 8-5</a> 展示了这段重试流程。</p>
<figure id="fig-8-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-5">
  <img src="/design-notes/cases/ch8/fig-8-5.svg" style="aspect-ratio:auto 762 / 468" alt="发现候选短码已占用时，修改输入并重新计算" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-5</span> <span class="td-fig-caption">发现候选短码已占用时，修改输入并重新计算</span></figcaption>
</figure><p>每生成一个短码都去数据库查询是否重复，成本会很高。可以用<strong>布隆过滤器</strong> <a href="/design-notes/cases/ch8/#ref-2">[2]</a> 做一次快速判断。这种节省空间的概率型数据结构能回答“确定不存在”或“可能存在”。后一种情况仍需要回到数据库核实。</p>
<h4 id="part-11">把唯一 ID 转换成 Base62 短码<a class="td-heading-self-link" href="#part-11" aria-label="链接到此标题"></a>
</h4>
<p>进制转换保留同一个数的值，只改变它的写法。这里有 62 个可用字符，可以把十进制整数写成更短的 62 进制表示。数字 0 到 9 仍写成自身，10 到 35 对应小写字母 a 到 z，36 到 61 对应大写字母 A 到 Z。</p>
<p>用十进制的 11,157 试一次。11,157 除以 62，商 179，余 59，对应 <code>X</code>。179 再除以 62，商 2，余 55，对应 <code>T</code>。最后的 2 小于 62，直接写成 <code>2</code>。</p>
<p>为什么要倒过来读？第一次得到的是最低位，最后才得到最高位。沿着<a href="/design-notes/cases/ch8/#fig-8-6">图 8-6</a> 从下往上读，就是 <code>2TX</code>。反过来算，2 × 62² + 55 × 62 + 59 也恰好等于 11,157。</p>
<figure id="fig-8-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-6">
  <img src="/design-notes/cases/ch8/fig-8-6.svg" style="aspect-ratio:auto 594 / 336" alt="连续除以 62，把余数从下往上读成 2TX" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-6</span> <span class="td-fig-caption">连续除以 62，把余数从下往上读成 2TX</span></figcaption>
</figure><p>把短码接在域名之后，就得到 <code>https://tinyurl.com/2TX</code>。</p>
<h3 id="part-12">两种方法的比较<a class="td-heading-self-link" href="#part-12" aria-label="链接到此标题"></a>
</h3>
<p>表3展示了两种方法的差异。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">哈希加冲突处理</th>
      <th scope="col" style="text-align: left">Base62 转换</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">短码长度固定</td>
      <td style="text-align: left">长度随 ID 增大而增长</td>
    </tr>
    <tr>
      <td style="text-align: left">无须唯一 ID 生成器</td>
      <td style="text-align: left">依赖唯一 ID 生成器</td>
    </tr>
    <tr>
      <td style="text-align: left">可能发生冲突，需要处理</td>
      <td style="text-align: left">只要 ID 唯一且保留完整编码，就不会重码</td>
    </tr>
    <tr>
      <td style="text-align: left">不依赖顺序 ID，难以推断下一个短码</td>
      <td style="text-align: left">若 ID 逐次加一，下一个短码容易预测，存在安全隐患</td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-8-3" class="guide-table-caption"><strong>表 8-3</strong>　哈希截断与 Base62 转换的比较</p>
<h3 id="part-13">创建一条短链接的完整流程<a class="td-heading-self-link" href="#part-13" aria-label="链接到此标题"></a>
</h3>
<p>作为系统的核心部分之一，我们希望 URL 缩短流程在逻辑上简单且实用。我们的设计采用了 62 基数转换。我们绘制下图（<a href="/design-notes/cases/ch8/#fig-8-7">图 8-7</a>）以展示这一流动过程。</p>
<figure id="fig-8-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-7">
  <img src="/design-notes/cases/ch8/fig-8-7.svg" style="aspect-ratio:auto 594 / 448" alt="先检查长网址是否已存在，只有新网址需要申请 ID" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-7</span> <span class="td-fig-caption">先检查长网址是否已存在，只有新网址需要申请 ID</span></figcaption>
</figure><p>收到 <code>longURL</code> 后，系统先在数据库里查找这条长网址。如果它之前已经转换过，就取出对应的 <code>shortURL</code> 直接返回。对于第一次出现的长网址，先向唯一 ID 生成器申请一个新主键，再把主键转换成 Base62 短码。</p>
<p>以 <code>https://en.wikipedia.org/wiki/Systems_design</code> 为例。假设生成器返回的 ID 是 <code>2009215674938</code>，按上面的字符表转换后，短码为 <code>zn9edcu</code>。把它和域名拼起来就得到了短网址。最后，把 ID、短网址和原始长网址写入同一条记录，表 4 展示了这条映射。</p>
<div class="td-table-scroll td-table-scroll--static">
<table>
  <thead>
    <tr>
      <th scope="col" style="text-align: left">id</th>
      <th scope="col" style="text-align: left">shortURL</th>
      <th scope="col" style="text-align: left">longURL</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align: left">2009215674938</td>
      <td style="text-align: left">zn9edcu</td>
      <td style="text-align: left"><a href="https://en.wikipedia.org/wiki/Systems_design">https://en.wikipedia.org/wiki/Systems_design</a></td>
    </tr>
  </tbody>
</table>
</div>

<p id="tbl-8-4" class="guide-table-caption"><strong>表 8-4</strong>　短网址与原网址的映射</p>
<p>值得一提的是分布式唯一 ID 生成器。其主要功能是生成全球唯一的 ID，用于创建 shortURLs。在高度分布的环境中，实现唯一 ID 生成器具有挑战性。幸运的是，我们已经在“分布式系统中设计唯一 ID 生成器”章节中讨论了几个解决方案。你可以回头看它来回忆。</p>
<h3 id="part-14">点击短链接之后，浏览器怎样找到原网页？<a class="td-heading-self-link" href="#part-14" aria-label="链接到此标题"></a>
</h3>
<p><a href="/design-notes/cases/ch8/#fig-8-8">图 8-8</a> 展示了 URL 重定向的详细设计。由于读取次数多于写值，&lt;shortURL 和 longURL&gt; 映射会存储在缓存中以提升性能。</p>
<figure id="fig-8-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-8">
  <img src="/design-notes/cases/ch8/fig-8-8.svg" style="aspect-ratio:auto 726 / 308" alt="负载均衡器转发请求，Web 服务器先查缓存，再查数据库" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-8</span> <span class="td-fig-caption">负载均衡器转发请求，Web 服务器先查缓存，再查数据库</span></figcaption>
</figure><p>用户点击短链接后，请求先到负载均衡器，再被转交给一台 Web 服务器。服务器用短码查缓存。如果已经有映射，就可以直接拿到原网址，省去一次数据库查询。</p>
<p>如果缓存里没有，服务器会继续查数据库。只有数据库里也找不到时，才需要考虑用户输入的短链接是否无效。查到映射以后，服务器把长网址放进重定向响应，浏览器再向目标站点请求原网页。</p>
<h2 id="wrap-up">第四步　收尾<a class="td-heading-self-link" href="#wrap-up" aria-label="链接到此标题"></a>
</h2>
<p>在本章中，我们讨论了 API 设计、数据模型、哈希函数、URL 缩短和 URL 重定向。</p>
<p>如果面试结束时还有额外时间，这里有几个额外的谈话要点。</p>
<ul>
<li>
<p>速率限制器：我们可能面临的一个潜在安全问题是，恶意用户会发送大量 URL 缩短请求。速率限制器有助于根据 IP 地址或其他过滤规则过滤请求。如果你想回顾一下关于速率限制的知识，请参阅“设计速率限制器”章节。</p>
</li>
<li>
<p>Web 服务器扩展：由于 Web 层是无状态的，可以通过添加或移除 Web 服务器来轻松扩展 Web 层。</p>
</li>
<li>
<p>数据库扩展：数据库复制和分片是常见技术。</p>
</li>
<li>
<p>分析：数据对业务成功日益重要。将分析解决方案集成到 URL 缩短器中，可能有助于回答诸如有多少人点击一个链接等重要问题。他们什么时候点击链接？等等。</p>
</li>
<li>
<p>可用性、一致性和可靠性。这些理念是任何大型系统成功的核心。我们在“从零到百万用户的规模”章节中详细讨论了这些内容，请大家回顾一下这些主题。</p>
</li>
</ul>
<p>恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<h2 id="part-15">参考资料<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h2>
<ol class="case-bib">
<li id="ref-1"><span>[1]</span><div>RESTful API 设计教程<a href="https://www.restapitutorial.com/index.html" target="_blank" rel="noopener noreferrer">https://www.restapitutorial.com/index.html</a></div></li>
<li id="ref-2"><span>[2]</span><div>布隆过滤器的原理与用途<a href="https://en.wikipedia.org/wiki/Bloom_filter" target="_blank" rel="noopener noreferrer">https://en.wikipedia.org/wiki/Bloom_filter</a></div></li>
</ol>

</div>

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>网址与响应 · 5 组</summary>
  <div><ul>
<li><strong>短码</strong>　短域名之后用于识别记录的字符序列。</li>
<li><strong>重定向</strong>　服务端让浏览器转到另一个网址。</li>
<li><strong>Location</strong>　HTTP 响应中指明跳转目标的字段。</li>
<li><strong>REST</strong>　本例用 POST 创建资源，用 GET 发起访问。</li>
<li><strong>读写比</strong>　在同一时间内读请求数与写请求数之比。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>生成与存储 · 6 组</summary>
  <div><ul>
<li><strong>哈希</strong>　把输入映射成一段结果。</li>
<li><strong>冲突</strong>　不同输入得到相同的候选短码。</li>
<li><strong>Base62</strong>　用 62 个不同字符表示整数的编码。</li>
<li><strong>主键</strong>　在数据库表里唯一识别一行记录的字段。</li>
<li><strong>布隆过滤器</strong>　能排除确定不存在的成员，也可能误报存在。</li>
<li><strong>缓存</strong>　保存常用映射，减少重复查库。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

短网址系统要完成两个方向的转换，创建时把长地址映射到短码，访问时根据短码找回原地址。先用十年的记录数确定编码空间，再比较截断哈希与整数转 Base62 的取舍。本章采用全局唯一 ID 和 Base62，并把常用映射放入缓存。重定向状态码还会影响服务端负载和点击统计。

## 三、按原文顺序梳理的 36 个知识点 {#study-points}

### 第一步　理解问题并确定设计范围 {#study-part-1}

[回看译文](#part-1)
{.study-source}

1. *核心* **创建**　根据长地址生成短别名。
2. *核心* **重定向**　根据短别名找到原地址。
3. *支撑* **字符范围**　数字和大小写英文字母共 62 种。
4. *支撑* **生命周期**　暂不考虑修改与删除。

### 粗略估算 {#study-part-2}

[回看译文](#part-2)
{.study-source}

5. *核心* **容量依据**　以十年的累计创建量确定编码空间。
6. *支撑* **写请求**　平均约 1,160 次每秒。
7. *支撑* **读请求**　以十倍读流量得到每秒 11,600 次。
8. *支撑* **存储估计**　只按每条 100 字节估算得到 36.5 TB。

### 两个 API 端点 {#study-part-4}

[回看译文](#part-4)
{.study-source}

9. *核心* **创建接口**　POST 携带原网址。
10. *核心* **访问接口**　GET 根据短码找到跳转目标。

### 网址重定向 {#study-part-5}

[回看译文](#part-5) · [图 8-1](#fig-8-1) · [图 8-2](#fig-8-2)
{.study-source}

11. *核心* **301**　浏览器复用永久跳转结果时可以绕过短网址服务。
12. *核心* **302**　临时跳转有助于保留服务端的点击观测。
13. *支撑* **查找方向**　以短网址为键取出长网址。

### 缩短网址 {#study-part-6}

[回看译文](#part-6) · [图 8-3](#fig-8-3)
{.study-source}

14. *核心* **双向需求**　创建时要得到别名，访问时要能查回原网址。

### 数据模型 {#study-part-8}

[回看译文](#part-8) · [图 8-4](#fig-8-4)
{.study-source}

15. *核心* **持久存储**　关系型数据库保存映射，减少对大容量内存的依赖。
16. *支撑* **三个字段**　主键、短码、长网址各有用途。

### 短码需要多少位 {#study-part-9}

[回看译文](#part-9) · [表 8-1](#tbl-8-1)
{.study-source}

17. *核心* **长度下界**　用需要容纳的记录总数反推字符数。
18. *支撑* **六位上限**　约 568 亿个组合无法装下 3,650 亿条记录。
19. *支撑* **七位上限**　约 3.5 万亿个组合满足容量要求。

### 哈希与冲突处理 {#study-part-10}

[回看译文](#part-10) · [表 8-2](#tbl-8-2) · [图 8-5](#fig-8-5)
{.study-source}

20. *核心* **截断代价**　不同长网址可能得到同一个前缀。
21. *核心* **冲突处理**　追加约定字符串后再试。
22. *支撑* **存在性判断**　先用布隆过滤器排除确定不存在的候选。

### Base62 进制转换 {#study-part-11}

[回看译文](#part-11) · [图 8-6](#fig-8-6)
{.study-source}

23. *核心* **进制转换**　用不同字符表示同一个整数。
24. *核心* **字符表**　字母大小写占据不同数位。
25. *背景* **手算示例**　11157 依次得到余数 59、55、2，逆序读成 2TX。

### 两种方法的比较 {#study-part-12}

[回看译文](#part-12) · [表 8-3](#tbl-8-3)
{.study-source}

26. *核心* **前提**　完整的 Base62 编码依赖唯一整数。
27. *支撑* **可预测性**　顺序分配的 ID 可能暴露下一个短码。

### 创建短网址的完整流程 {#study-part-13}

[回看译文](#part-13) · [图 8-7](#fig-8-7) · [表 8-4](#tbl-8-4)
{.study-source}

28. *核心* **重复提交**　已有长网址直接返回旧短码。
29. *核心* **新记录**　分配 ID、转换进制、写入映射。
30. *背景* **示例主键**　2009215674938 对应 zn9edcu。

### 访问短网址的完整流程 {#study-part-14}

[回看译文](#part-14) · [图 8-8](#fig-8-8)
{.study-source}

31. *核心* **读路径**　优先查缓存，未命中再查数据库。
32. *支撑* **无效输入**　数据库中也找不到映射时才考虑短码有误。

### 第四步　总结 {#study-part-15}

[回看译文](#part-15)
{.study-source}

33. *支撑* **流量控制**　限制异常创建请求。
34. *支撑* **横向扩展**　无状态服务可以增减实例。
35. *支撑* **数据扩展**　采用复制和分片。
36. *支撑* **统计指标**　关注点击人数、时间和来源。

## 四、逻辑关系 {#relations}

- 累计记录数 `--递进-->` 确定编码空间 `--递进-->` 选择短码长度
- 哈希截断 `--因果-->` 可能重码 `--递进-->` 检查并重试
- 已存在的长网址 `--对比-->` 需要新建的长网址
- 唯一 ID `--递进-->` Base62 编码 `--递进-->` 保存映射
- 读多写少 `--因果-->` 缓存热点映射

## 五、易混淆点 {#mixups}

1. **7 位是所有短码的固定长度吗？** 它是容量估算的结果。直接编码较小的 ID 可以更短。
2. **为什么不能直接从哈希值还原网址？** 这里靠保存的映射查回原地址。
3. **Base62 可以直接还原长网址吗？** 解码得到的是 ID，还需要读取对应的数据库记录。
4. **301 和 302 的区别只在速度吗？** 两者表示永久与临时跳转，缓存行为还会影响服务能观测到的点击次数。
5. **缓存没命中就是无效链接吗？** 数据库中可能仍有该记录。
6. **36.5 TB 是完整部署成本吗？** 原文估算只按每条网址 100 字节计算，没有计入其他字段和副本。

## 六、一句话总结 {#takeaway}

用唯一 ID 生成短码，持久保存映射，通过缓存加快跳转。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
