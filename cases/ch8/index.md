# 第 8 章 · 设计短网址系统
# 第 8 章 · 设计短网址系统
[ByteByteGo · Design A URL Shortener](https://bytebytego.com/courses/system-design-interview/design-a-url-shortener)
{.case-original}

[术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

<div class="case-article"><p>在本章中，我们将探讨一个有趣且经典的系统设计面试问题：设计一个类似 tinyurl 的 URL 缩短服务。</p>
<h2 id="part-1">第一步　理解问题，确定设计范围<a class="td-heading-self-link" href="#part-1" aria-label="链接到此标题"></a>
</h2>
<p>系统设计面试问题故意保持开放式。要设计一个精心设计的系统，提出澄清性问题至关重要。</p>
<blockquote>
<p>候选人 ：你能举个例子说明 URL 缩短器是如何工作的吗？<br>
面试官：假设 URL <a href="https://www.systeminterview.com/q=chatsystem&amp;c=loggedin&amp;v=v3&amp;l=long">https://www.systeminterview.com/q=chatsystem&c=loggedin&v=v3&l=long</a> 是原始 URL。您的服务会创建一个长度较短的别名：https://tinyurl.com/y7keocwj。如果你点击别名，它会重定向你到原始 URL。</p>
</blockquote>
<blockquote>
<p>候选人 ：流量是多少？<br>
面试官 ：每天生成 1 亿个 URL。</p>
</blockquote>
<blockquote>
<p>候选人：缩短的 URL 有多长？<br>
面试官 ：尽可能简短。</p>
</blockquote>
<blockquote>
<p>候选人 ：缩短 URL 允许哪些字符？<br>
面试官 ：缩短的 URL 可以由数字（0-9）和字符（a-z、A-Z）组合而成。</p>
</blockquote>
<blockquote>
<p>候选人 ：缩短的网址可以被删除或更新吗？<br>
面试官 ：为了简化起见，我们假设缩短后的网址无法被删除或更新。</p>
</blockquote>
<p>以下是基本的使用场景：</p>
<ul>
<li>
<p>URL 缩短：给定一个较长的 URL =&gt;返回一个更短的 URL</p>
</li>
<li>
<p>URL 重定向：给定较短的 URL =&gt; 重定向到原始 URL</p>
</li>
<li>
<p>高可用性、可扩展性和容错性考量</p>
</li>
</ul>
<h3 id="part-2">粗略估算<a class="td-heading-self-link" href="#part-2" aria-label="链接到此标题"></a>
</h3>
<ul>
<li>
<p>写入操作：每天生成 1 亿个 URL。</p>
</li>
<li>
<p>每秒写入操作次数：1亿 / 24 /3600 = 1160</p>
</li>
<li>
<p>读取操作：假设读操作与写操作的比例为10：1，每秒读取操作：1160 * 10 = 11,600</p>
</li>
<li>
<p>假设 URL 缩短服务将运行 10 年，这意味着我们必须支持 1 亿条 * 365 * 10 = 3650 亿条记录。</p>
</li>
<li>
<p>假设平均 URL 长度为 100。</p>
</li>
<li>
<p>年存储需求：3650 亿 * 100 字节 = 36.5 TB</p>
</li>
</ul>
<p>你和面试官一起逐一梳理假设和计算，这样你们双方才能达成共识。</p>
<p>第二步　提出总体设计并达成共识。</p>
<p>在本节中，我们将讨论 API 端点、URL 重定向以及 URL 缩短流程。</p>
<h3 id="part-4">端点<a class="td-heading-self-link" href="#part-4" aria-label="链接到此标题"></a>
</h3>
<p>API 端点促进客户端与服务器之间的通信。我们将以 REST 风格设计 API。如果您不熟悉 restful API，可以参考外部材料，例如参考材料 <a href="/design-notes/cases/ch8/#ref-1">[1]</a> 中的材料。URL 缩短器主用需要两个 API 端点。</p>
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
  <img src="/design-notes/cases/ch8/fig-8-1.svg" alt="响应中的状态码和 Location 字段指明跳转方式与目标" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-1</span> <span class="td-fig-caption">响应中的状态码和 Location 字段指明跳转方式与目标</span></figcaption>
</figure><p>客户端与服务器之间的详细通信如<a href="/design-notes/cases/ch8/#fig-8-2">图 8-2</a> 所示。</p>
<figure id="fig-8-2" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-2">
  <img src="/design-notes/cases/ch8/fig-8-2.svg" alt="浏览器先访问短网址服务，再请求目标站点" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-2</span> <span class="td-fig-caption">浏览器先访问短网址服务，再请求目标站点</span></figcaption>
</figure><p>这里值得讨论的是301重定向和302重定向。</p>
<p>重定向 。301 重定向表示请求的 URL 被“永久”迁移到长 URL 上。由于该响应被永久重定向，浏览器会缓存响应，后续对同一 URL 的请求不会发送给 URL 缩短服务。相反，请求会直接重定向到长 URL 服务器。</p>
<p>重定向 。302 重定向意味着 URL 会“暂时”移动到长 URL，这意味着后续对同一 URL 的请求将首先发送给 URL 缩短服务。然后，它们会被重定向到长 URL 服务器。</p>
<p>每种重定向方法都有其优缺点。如果优先级是降低服务器负载，使用 301 重定向是合理的，因为只有对同一 URL 的首次请求才会发送给 URL 缩短服务器。不过，如果分析很重要，302 重定向是更好的选择，因为它能更轻松地追踪点击率和点击来源。</p>
<p>实现 URL 重定向最直观的方式是使用哈希表。假设哈希表存储 &lt;shortURL、longURL&gt; 对，URL 重定向可以通过以下方式实现：</p>
<ul>
<li>
<p>获取 longURL： longURL = hashTable.get（shortURL）</p>
</li>
<li>
<p>获取 longURL 后，执行 URL 重定向。</p>
</li>
</ul>
<h3 id="part-6">缩短<a class="td-heading-self-link" href="#part-6" aria-label="链接到此标题"></a>
</h3>
<p>假设这个短 URL 长这样：www.tinyurl.com/{hashValue}。为了支持 URL 缩短的使用场景，我们必须找到一个哈希函数 fx，将一个长 URL 映射到 <em>hashValue</em>，如<a href="/design-notes/cases/ch8/#fig-8-3">图 8-3</a> 所示。</p>
<figure id="fig-8-3" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-3">
  <img src="/design-notes/cases/ch8/fig-8-3.svg" alt="将长网址映射为短码，再拼接短域名" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-3</span> <span class="td-fig-caption">将长网址映射为短码，再拼接短域名</span></figcaption>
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
<h3 id="part-8">Data model 数据模型<a class="td-heading-self-link" href="#part-8" aria-label="链接到此标题"></a>
</h3>
<p>在高层设计中，所有内容都存储在哈希表中。这是一个很好的起点;然而，这种方法在现实系统中不可行，因为内存资源有限且成本高昂。更好的选择是将 &lt;shortURL、longURL&gt; 映射存储在关系型数据库中。<a href="/design-notes/cases/ch8/#fig-8-4">图 8-4</a> 展示了一个简单的数据库表设计。表格的简化版本包含 3 列：id、shortURL 和 longURL。</p>
<figure id="fig-8-4" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-4">
  <img src="/design-notes/cases/ch8/fig-8-4.svg" alt="url 表以 id 为主键，另外两列保存短码和原地址" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-4</span> <span class="td-fig-caption">url 表以 id 为主键，另外两列保存短码和原地址</span></figcaption>
</figure><p>Hash function 哈希函数</p>
<p>哈希函数用于将一个较长的 URL 哈希成一个短 URL，也称为 hashValue。</p>
<p>哈希值长度</p>
<p>hashValue 由 [0-9， a-z， A-Z] 中的字符组成，包含 10 + 26 + 26 = 62 个可能字符。要求出 hashValue 的长度，请求最小 n，使得 62^n ≥ 3650 亿 。系统必须支持多达 3650 亿个 URL，基于估计的实际规模。表 1 显示了 hashValue 的长度以及它可支持的最大 URL 数量。</p>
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

<p>表1</p>
<p>当 n = 7、62 ^ n = ~3.5 万亿时，3.5 万亿已经足够容纳 3650 亿个 URL，因此 hashValue 的长度为 7。</p>
<p>我们将探讨两种用于 URL 缩短器的哈希函数。第一个是“哈希+碰撞解析”，第二个是“62 基制转换”。让我们逐一看看。</p>
<p>哈希 + 碰撞分辨率</p>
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

<p>表2</p>
<p>如表 2 所示，即使是最短的哈希值（来自 CRC32）也过长（超过 7 个字符）。我们怎么才能把它缩短一点？</p>
<p>第一种方法是收集哈希值的前7个字符;然而，这种方法可能导致哈希碰撞。为了解决哈希碰撞，我们可以递归地添加一个新的预定义字符串，直到发现没有新的碰撞。这一过程在<a href="/design-notes/cases/ch8/#fig-8-5">图 8-5</a>中进行了说明。</p>
<figure id="fig-8-5" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-5">
  <img src="/design-notes/cases/ch8/fig-8-5.svg" alt="发现候选短码已占用时，修改输入并重新计算" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-5</span> <span class="td-fig-caption">发现候选短码已占用时，修改输入并重新计算</span></figcaption>
</figure><p>这种方法可以消除碰撞;然而，查询数据库以检查每个请求是否存在 shortURL 是成本高昂的。一种称为光晕滤波器<a href="/design-notes/cases/ch8/#ref-2">[2]</a>的技术可以提升性能。泛光滤波器是一种节省空间的概率技术，用于测试某个元素是否属于某个集合。更多详情请参阅参考资料<a href="/design-notes/cases/ch8/#ref-2">[2]</a>。</p>
<p>改装</p>
<p>基础转换是 URL 缩短器常用的另一种方法。基数转换有助于将同一数字在其不同的数字表示系统之间进行转换。由于 hashValue 有 62 个可能字符，因此采用 62 基制转换。让我们用一个例子来解释转换是如何进行的：将 11157 10 转换为 62 进制表示（在 10 进制系统中 10 ，11157 代表 11157）。</p>
<ul>
<li>
<p>从名字来看，基数 62 是一种使用 62 字符进行编码的方式。映射方式为：0-0、&hellip;、9-9、10-a、11-b、&hellip;、35-z、36-A、&hellip;、61-Z，其中 “a”代表 10，“Z”代表 61，依此类推。</p>
</li>
<li>
<p>在 62 进制表示中。<a href="/design-notes/cases/ch8/#fig-8-6">图 8-6</a> 显示了对话过程。</p>
</li>
</ul>
<figure id="fig-8-6" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-6">
  <img src="/design-notes/cases/ch8/fig-8-6.svg" alt="连续除以 62，把余数从下往上读成 2TX" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-6</span> <span class="td-fig-caption">连续除以 62，把余数从下往上读成 2TX</span></figcaption>
</figure><ul>
<li>因此，短 URL 为 <a href="https://tinyurl.com/">https://tinyurl.com/</a> 2TX</li>
</ul>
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

<p>表3</p>
<p>URL 缩短深度解析</p>
<p>作为系统的核心部分之一，我们希望 URL 缩短流程在逻辑上简单且实用。我们的设计采用了 62 基数转换。我们绘制下图（<a href="/design-notes/cases/ch8/#fig-8-7">图 8-7</a>）以展示这一流动过程。</p>
<figure id="fig-8-7" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-7">
  <img src="/design-notes/cases/ch8/fig-8-7.svg" alt="先检查长网址是否已存在，只有新网址需要申请 ID" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-7</span> <span class="td-fig-caption">先检查长网址是否已存在，只有新网址需要申请 ID</span></figcaption>
</figure><ul>
<li>
<p>LongURL 是输入。</p>
</li>
<li>
<p>系统检查 longURL 是否在数据库中。</p>
</li>
<li>
<p>如果是，说明 longURL 之前已经被转换成 shortURL。在这种情况下，从数据库获取 shortURL 并将其返回给客户端。</p>
</li>
<li>
<p>如果没有，则 longURL 是新的。由唯一 ID 生成器生成一个新的唯一 ID（主键）。</p>
</li>
<li>
<p>将 ID 转换为 shortURL，并采用 62 进制转换。</p>
</li>
<li>
<p>创建一个包含 ID、shortURL 和 longURL 的新数据库行。</p>
</li>
</ul>
<p>为了让流程更容易理解，让我们来看一个具体例子。</p>
<ul>
<li>
<p>假设输入 longURL 为：https://en.wikipedia.org/wiki/Systems_design</p>
</li>
<li>
<p>唯一 ID 生成器返回 ID： 2009215674938。</p>
</li>
<li>
<p>使用基础 62 转换将 ID 转换为 shortURL。ID （2009215674938） 转换为“zn9edcu”。</p>
</li>
<li>
<p>将 ID、shortURL 和 longURL 保存到数据库中，如表 4 所示。</p>
</li>
</ul>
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

<p>表4</p>
<p>值得一提的是分布式唯一 ID 生成器。其主要功能是生成全球唯一的 ID，用于创建 shortURLs。在高度分布的环境中，实现唯一 ID 生成器具有挑战性。幸运的是，我们已经在“分布式系统中设计唯一 ID 生成器”章节中讨论了几个解决方案。你可以回头看它来回忆。</p>
<p>URL 重定向深度解析</p>
<p><a href="/design-notes/cases/ch8/#fig-8-8">图 8-8</a> 展示了 URL 重定向的详细设计。由于读取次数多于写值，&lt;shortURL 和 longURL&gt; 映射会存储在缓存中以提升性能。</p>
<figure id="fig-8-8" class="td-figure td-book-figure td-book-figure--fig case-diagram" data-td-book-kind="fig" data-td-book-num="8-8">
  <img src="/design-notes/cases/ch8/fig-8-8.svg" alt="负载均衡器转发请求，Web 服务器先查缓存，再查数据库" loading="lazy" decoding="async"><figcaption><span class="td-fig-label">图 8-8</span> <span class="td-fig-caption">负载均衡器转发请求，Web 服务器先查缓存，再查数据库</span></figcaption>
</figure><p>URL 重定向的流程总结如下：</p>
<ul>
<li>
<p>用户点击一个短的 URL 链接：https://tinyurl.com/zn9edcu</p>
</li>
<li>
<p>负载均衡器将请求转发到 Web 服务器。</p>
</li>
<li>
<p>如果缓存中已有 shortURL，则直接返回 longURL。</p>
</li>
<li>
<p>如果缓存中不存在 shortURL，请从数据库中获取 longURL。如果数据库中不存在，很可能是用户输入了无效的 shortURL。</p>
</li>
<li>
<p>长 URL 会返回给用户。</p>
</li>
</ul>
<p>第四步　收尾</p>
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
<h2 id="part-15">参考材料<a class="td-heading-self-link" href="#part-15" aria-label="链接到此标题"></a>
</h2>
<p>一个 RESTful 教程：https://www.restapitutorial.com/index.html</p>
<p>布隆过滤器：https://en.wikipedia.org/wiki/Bloom_filter</p>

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
