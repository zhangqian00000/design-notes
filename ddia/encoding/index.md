# 第 5 章 · 编码与演化

> 新版本多写了一个字段，为什么旧服务只改了姓名，却把新字段弄丢了？
---

[中文原文](https://ddia.vonng.com/ch5/) [章节主旨](#main-idea) [易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 29 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch5/#sec_encoding_formats">编码数据的格式</a></strong></p>
<p><a href="https://ddia.vonng.com/ch5/#id96">特定语言的格式</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_json">JSON、XML 及其二进制变体</a>　·　<a href="https://ddia.vonng.com/ch5/#json-schema">JSON 模式</a>　·　<a href="https://ddia.vonng.com/ch5/#binary-encoding">二进制编码</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_protobuf">Protocol Buffers</a>　·　<a href="https://ddia.vonng.com/ch5/#field-tags-and-schema-evolution">字段标签与模式演化</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_avro">Avro</a>　·　<a href="https://ddia.vonng.com/ch5/#the-writers-schema-and-the-readers-schema">写入者模式与读取者模式</a>　·　<a href="https://ddia.vonng.com/ch5/#schema-evolution-rules">模式演化规则</a>　·　<a href="https://ddia.vonng.com/ch5/#but-what-is-the-writers-schema">但什么是写入者模式？</a>　·　<a href="https://ddia.vonng.com/ch5/#dynamically-generated-schemas">动态生成的模式</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_schemas">模式的优点</a></p>
<p><strong><a href="https://ddia.vonng.com/ch5/#sec_encoding_dataflow">数据流的模式</a></strong></p>
<p><a href="https://ddia.vonng.com/ch5/#sec_encoding_dataflow_db">流经数据库的数据流</a>　·　<a href="https://ddia.vonng.com/ch5/#different-values-written-at-different-times">不同时间写入的不同值</a>　·　<a href="https://ddia.vonng.com/ch5/#archival-storage">归档存储</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_dataflow_rpc">流经服务的数据流：REST 与 RPC</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_web_services">Web 服务</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_problems_with_rpc">远程过程调用（RPC）的问题</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_service_discovery">负载均衡器、服务发现和服务网格</a>　·　<a href="https://ddia.vonng.com/ch5/#data-encoding-and-evolution-for-rpc">RPC 的数据编码与演化</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_dataflow_workflows">持久化执行与工作流</a>　·　<a href="https://ddia.vonng.com/ch5/#durable-execution">持久化执行</a>　·　<a href="https://ddia.vonng.com/ch5/#sec_encoding_dataflow_msg">事件驱动的架构</a>　·　<a href="https://ddia.vonng.com/ch5/#message-brokers">消息代理</a>　·　<a href="https://ddia.vonng.com/ch5/#distributed-actor-frameworks">分布式 actor 框架</a></p>
<p><strong><a href="https://ddia.vonng.com/ch5/#summary">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch5/#%E5%8F%82%E8%80%83%E6%96%87%E7%8C%AE">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 12 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch5/#fig_encoding_preserve_field">图 5-1</a>　<a href="https://ddia.vonng.com/ch5/#fig_encoding_messagepack">图 5-2</a>　<a href="https://ddia.vonng.com/ch5/#fig_encoding_protobuf">图 5-3</a>　<a href="https://ddia.vonng.com/ch5/#fig_encoding_avro">图 5-4</a>　<a href="https://ddia.vonng.com/ch5/#fig_encoding_avro_schemas">图 5-5</a>　<a href="https://ddia.vonng.com/ch5/#fig_encoding_avro_resolution">图 5-6</a>　<a href="https://ddia.vonng.com/ch5/#fig_encoding_workflow">图 5-7</a></p>
<p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch5/#fig_encoding_json_schema">示例 5-1</a>　<a href="https://ddia.vonng.com/ch5/#fig_encoding_json">示例 5-2</a>　<a href="https://ddia.vonng.com/ch5/#fig_open_api_def">示例 5-3</a>　<a href="https://ddia.vonng.com/ch5/#fig_fastapi_def">示例 5-4</a>　<a href="https://ddia.vonng.com/ch5/#fig_temporal_workflow">示例 5-5</a></p>
</div>
</details>


**阅读说明**　每组知识点上方可回到对应原文，正文中的图号和示例号可直接打开原图或代码。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 169 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>版本与进程边界 · 16 组</summary>
  <div><ul>
<li><strong>赫拉克利特</strong>　章首借柏拉图著作中的引文引出变化是常态这一主题。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>数据模式</strong>　描述记录有哪些字段、字段如何解释的约定。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>模式演化</strong>　在已有数据仍被使用时改变这份约定。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>滚动升级</strong>　每次只更新部分实例，逐步替换旧程序。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>回滚</strong>　新版本出现问题时恢复到之前的程序版本。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>向后兼容</strong>　新程序仍看得懂旧程序留下的数据。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>向前兼容</strong>　旧程序能处理由更新版本产生的数据。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>未知字段</strong>　记录实际携带、当前解码程序却没有定义的字段。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>读改写</strong>　先拿旧值，修改其中一部分，再把结果写回。 <a href="/design-notes/ddia/encoding/#read-5-0">详解</a></li>
<li><strong>编码</strong>　把程序正在使用的数据转换为便于保存或发送的字节。 <a href="/design-notes/ddia/encoding/#read-5-1">详解</a></li>
<li><strong>解码</strong>　从字节中读出字段，恢复为本地程序可用的值。 <a href="/design-notes/ddia/encoding/#read-5-1">详解</a></li>
<li><strong>序列化</strong>　本章中是编码的另一种叫法。 <a href="/design-notes/ddia/encoding/#read-5-1">详解</a></li>
<li><strong>反序列化</strong>　把存储或接收到的字节解释为某种数据结构。 <a href="/design-notes/ddia/encoding/#read-5-1">详解</a></li>
<li><strong>指针</strong>　指向当前进程某个内存位置的值。 <a href="/design-notes/ddia/encoding/#read-5-1">详解</a></li>
<li><strong>自包含表示</strong>　不依靠发送进程中的内存地址来找到数据内容的表示。 <a href="/design-notes/ddia/encoding/#read-5-1">详解</a></li>
<li><strong>零拷贝格式</strong>　让程序尽量直接访问编码后的布局，减少另建对象并搬运数据的步骤。 <a href="/design-notes/ddia/encoding/#read-5-1">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>语言、通用格式与验证 · 20 组</summary>
  <div><ul>
<li><strong>Serializable</strong>　Java 内置的对象序列化机制所使用的接口。 <a href="/design-notes/ddia/encoding/#read-5-2">详解</a></li>
<li><strong>pickle</strong>　Python 用来保存和恢复本语言对象的模块。 <a href="/design-notes/ddia/encoding/#read-5-2">详解</a></li>
<li><strong>Marshal</strong>　Ruby 提供的对象编码工具。 <a href="/design-notes/ddia/encoding/#read-5-2">详解</a></li>
<li><strong>Kryo</strong>　Java 生态中的第三方序列化库。 <a href="/design-notes/ddia/encoding/#read-5-2">详解</a></li>
<li><strong>语言绑定</strong>　编码方式依赖某种语言的对象类型或运行环境。 <a href="/design-notes/ddia/encoding/#read-5-2">详解</a></li>
<li><strong>JSON</strong>　以对象、数组和简单值表示数据的文本格式。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>XML</strong>　使用标签和层次表示数据的文本格式。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>CSV</strong>　以行和分隔符表示表格的常见形式。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>Unicode</strong>　用统一编号描述不同文字和符号的标准。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>二进制串</strong>　可以装任意字节、无需符合文本编码的序列。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>双精度浮点数</strong>　用有限的有效位表示很大范围数值的一种格式。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>Base64</strong>　把任意字节转成可由常见文本格式容纳的字符。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>转义</strong>　把数据中与格式符号重合的字符按约定表示出来。 <a href="/design-notes/ddia/encoding/#read-5-3">详解</a></li>
<li><strong>JSON模式</strong>　描述 JSON 值的类型、结构和附加条件的规则。 <a href="/design-notes/ddia/encoding/#read-5-4">详解</a></li>
<li><strong>验证</strong>　检查实际输入是否符合模式。 <a href="/design-notes/ddia/encoding/#read-5-4">详解</a></li>
<li><strong>开放内容模型</strong>　允许对象包含规则没有专门列出的字段。 <a href="/design-notes/ddia/encoding/#read-5-4">详解</a></li>
<li><strong>封闭内容模型</strong>　拒绝规则范围之外的额外字段。 <a href="/design-notes/ddia/encoding/#read-5-4">详解</a></li>
<li><strong>patternProperties</strong>　用属性名匹配的模式决定对相应值施加哪些约束。 <a href="/design-notes/ddia/encoding/#read-5-4">详解</a></li>
<li><strong>additionalProperties</strong>　控制不属于已声明或已匹配属性的额外内容。 <a href="/design-notes/ddia/encoding/#read-5-4">详解</a></li>
<li><strong>正则表达式</strong>　用字符规则描述允许出现的字符串形状。 <a href="/design-notes/ddia/encoding/#read-5-4">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>字段编码与数字标签 · 19 组</summary>
  <div><ul>
<li><strong>MessagePack</strong>　保留类似 JSON 的数据结构，用二进制标记类型和长度。 <a href="/design-notes/ddia/encoding/#read-5-5">详解</a></li>
<li><strong>CBOR、BSON</strong>　本章列出的其他二进制数据表示。 <a href="/design-notes/ddia/encoding/#read-5-5">详解</a></li>
<li><strong>类型标记</strong>　帮助解析器判断接下来应怎样读取的一段信息。 <a href="/design-notes/ddia/encoding/#read-5-5">详解</a></li>
<li><strong>长度前缀</strong>　在内容之前先写长度，让读取者知道从哪里开始下一项。 <a href="/design-notes/ddia/encoding/#read-5-5">详解</a></li>
<li><strong>十六进制</strong>　用 0 到 9 和 A 到 F 表示数值，常用于读字节图。 <a href="/design-notes/ddia/encoding/#read-5-5">详解</a></li>
<li><strong>UTF-8</strong>　将 Unicode 文本写成字节的一种编码。 <a href="/design-notes/ddia/encoding/#read-5-5">详解</a></li>
<li><strong>Protobuf</strong>　Google 开发的基于模式的二进制编码库，正式名称为 Protocol Buffers。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>Thrift</strong>　最初由 Facebook 开发、思路与 Protobuf 相近的框架。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>IDL</strong>　接口定义语言，用独立的描述写出数据或调用的约定。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>代码生成</strong>　用一份模式自动产生不同编程语言使用的数据类型和读写代码。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>字段标签</strong>　给一个字段分配的稳定数字标识。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>线型（wire type）</strong>　规定一段字段值如何在字节流里划分边界的信息。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>变长整数</strong>　视数值所需空间使用一个或多个字节的整数编码。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>ZigZag</strong>　将靠近零的正负数映射为较小的非负整数的办法。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>repeated</strong>　声明同一字段允许带有多个值。 <a href="/design-notes/ddia/encoding/#read-5-6">详解</a></li>
<li><strong>保留编号</strong>　已经使用过、禁止未来再分配给其他含义的标签。 <a href="/design-notes/ddia/encoding/#read-5-7">详解</a></li>
<li><strong>默认值</strong>　某字段在记录里不存在时，读取端按规则采用的值。 <a href="/design-notes/ddia/encoding/#read-5-7">详解</a></li>
<li><strong>截断</strong>　原数值超出较小类型可表达的范围，导致只留下部分信息。 <a href="/design-notes/ddia/encoding/#read-5-7">详解</a></li>
<li><strong>兼容变更</strong>　仍允许指定范围内的旧版和新版正确交换数据的修改。 <a href="/design-notes/ddia/encoding/#read-5-7">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>Avro 模式与兼容性 · 21 组</summary>
  <div><ul>
<li><strong>Avro</strong>　依赖写入者模式来解释紧凑字节的二进制数据格式。 <a href="/design-notes/ddia/encoding/#read-5-8">详解</a></li>
<li><strong>Hadoop</strong>　Avro 最初所属的数据处理项目。 <a href="/design-notes/ddia/encoding/#read-5-8">详解</a></li>
<li><strong>记录类型</strong>　把若干有名称和类型的字段组织成一条记录。 <a href="/design-notes/ddia/encoding/#read-5-8">详解</a></li>
<li><strong>联合类型</strong>　让一个字段明确地从几种允许的类型中选择一种。 <a href="/design-notes/ddia/encoding/#read-5-8">详解</a></li>
<li><strong>写入者模式</strong>　生成当前这批字节时实际采用的字段定义。 <a href="/design-notes/ddia/encoding/#read-5-9">详解</a></li>
<li><strong>读取者模式</strong>　当前程序希望得到的记录结构。 <a href="/design-notes/ddia/encoding/#read-5-9">详解</a></li>
<li><strong>模式解析</strong>　先理解历史字节，再把其中的内容匹配到读取者需要的结构。 <a href="/design-notes/ddia/encoding/#read-5-9">详解</a></li>
<li><strong>字段匹配</strong>　按约定识别不同版本中哪些值表示同一个信息。 <a href="/design-notes/ddia/encoding/#read-5-9">详解</a></li>
<li><strong>可空字段</strong>　类型约定允许该值明确取 null。 <a href="/design-notes/ddia/encoding/#read-5-10">详解</a></li>
<li><strong>别名</strong>　新的读取模式列出过去的字段名，供解析时匹配。 <a href="/design-notes/ddia/encoding/#read-5-10">详解</a></li>
<li><strong>类型提升</strong>　按格式允许的规则把旧类型的值读成另一种可容纳它的类型。 <a href="/design-notes/ddia/encoding/#read-5-10">详解</a></li>
<li><strong>对象容器文件</strong>　在同一个文件头中保存这批 Avro 记录共同使用的模式。 <a href="/design-notes/ddia/encoding/#read-5-11">详解</a></li>
<li><strong>模式版本号</strong>　能定位某个历史模式的简短标识。 <a href="/design-notes/ddia/encoding/#read-5-11">详解</a></li>
<li><strong>模式注册表</strong>　保存各版本定义并提供查找和兼容性检查的服务。 <a href="/design-notes/ddia/encoding/#read-5-11">详解</a></li>
<li><strong>协商</strong>　双方开始交换记录之前先确认采用哪份定义。 <a href="/design-notes/ddia/encoding/#read-5-11">详解</a></li>
<li><strong>动态生成</strong>　从正在使用的数据结构自动生成对应模式。 <a href="/design-notes/ddia/encoding/#read-5-12">详解</a></li>
<li><strong>数据导出</strong>　将源系统的数据复制成供其他系统处理的文件或记录。 <a href="/design-notes/ddia/encoding/#read-5-12">详解</a></li>
<li><strong>ASN.1</strong>　早在 1984 年就已标准化的模式定义语言。 <a href="/design-notes/ddia/encoding/#read-5-13">详解</a></li>
<li><strong>数据库驱动</strong>　把应用程序的调用翻译为具体数据库通信协议的库。 <a href="/design-notes/ddia/encoding/#read-5-13">详解</a></li>
<li><strong>ODBC、JDBC</strong>　供应用访问数据库的常见标准接口。 <a href="/design-notes/ddia/encoding/#read-5-13">详解</a></li>
<li><strong>静态类型检查</strong>　在运行前核对程序使用的数据类型是否合适。 <a href="/design-notes/ddia/encoding/#read-5-13">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>数据库与归档 · 14 组</summary>
  <div><ul>
<li><strong>数据流</strong>　一份数据从产生到被使用所走的路径。 <a href="/design-notes/ddia/encoding/#read-5-14">详解</a></li>
<li><strong>写入者</strong>　选择一种编码把记录交给下游的程序。 <a href="/design-notes/ddia/encoding/#read-5-14">详解</a></li>
<li><strong>读取者</strong>　解释这份记录并使用其内容的程序。 <a href="/design-notes/ddia/encoding/#read-5-14">详解</a></li>
<li><strong>独立部署</strong>　更新一个组件时不要求其他组件同时切换版本。 <a href="/design-notes/ddia/encoding/#read-5-14">详解</a></li>
<li><strong>共享数据库</strong>　多个应用进程通过一处持久化数据间接通信。 <a href="/design-notes/ddia/encoding/#read-5-15">详解</a></li>
<li><strong>并行版本</strong>　同一时刻一部分实例在跑新程序，另一部分仍跑旧程序。 <a href="/design-notes/ddia/encoding/#read-5-15">详解</a></li>
<li><strong>隐式通信</strong>　一个进程先写入记录，另一个进程随后通过读取获得内容。 <a href="/design-notes/ddia/encoding/#read-5-15">详解</a></li>
<li><strong>历史编码</strong>　早期版本写在磁盘上、还没有被转换的字节表示。 <a href="/design-notes/ddia/encoding/#read-5-16">详解</a></li>
<li><strong>数据迁移</strong>　把已有记录批量改写成新结构。 <a href="/design-notes/ddia/encoding/#read-5-16">详解</a></li>
<li><strong>逻辑模式</strong>　数据库当前提供给查询者的统一结构。 <a href="/design-notes/ddia/encoding/#read-5-16">详解</a></li>
<li><strong>物理表示</strong>　一条记录实际保存在介质上的格式。 <a href="/design-notes/ddia/encoding/#read-5-16">详解</a></li>
<li><strong>数据转储</strong>　把某一批或某一时点的数据完整导出。 <a href="/design-notes/ddia/encoding/#read-5-17">详解</a></li>
<li><strong>归档</strong>　一次写好、之后长期保存供查询或恢复的副本。 <a href="/design-notes/ddia/encoding/#read-5-17">详解</a></li>
<li><strong>Parquet</strong>　适合分析查询的列式数据格式。 <a href="/design-notes/ddia/encoding/#read-5-17">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>Web 接口与 RPC · 28 组</summary>
  <div><ul>
<li><strong>客户端</strong>　发起本次调用、请求某项能力的一方。 <a href="/design-notes/ddia/encoding/#read-5-18">详解</a></li>
<li><strong>服务端</strong>　接收请求、执行约定逻辑并给出响应的一方。 <a href="/design-notes/ddia/encoding/#read-5-18">详解</a></li>
<li><strong>服务接口</strong>　服务允许外部执行的操作以及相应输入和输出规则。 <a href="/design-notes/ddia/encoding/#read-5-18">详解</a></li>
<li><strong>封装</strong>　通过限制对外操作，隐藏内部表结构和处理细节。 <a href="/design-notes/ddia/encoding/#read-5-18">详解</a></li>
<li><strong>微服务</strong>　将应用组织为可相对独立部署并互相调用的服务。 <a href="/design-notes/ddia/encoding/#read-5-18">详解</a></li>
<li><strong>请求与响应</strong>　前者提出操作和参数，后者返回处理结果。 <a href="/design-notes/ddia/encoding/#read-5-18">详解</a></li>
<li><strong>Web服务</strong>　本章指使用 HTTP 通信的服务，也可以只供后端程序访问。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>HTTP</strong>　客户端与服务端交换请求和响应的协议。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>REST</strong>　按资源组织接口、使用 HTTP 机制的一种设计风格。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>URL</strong>　表明访问目标的位置与路径。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>端点</strong>　一个具体可调用的服务入口。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>内容协商</strong>　双方确定本次响应使用哪种表示。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>OpenAPI</strong>　用机器可读的文件描述 HTTP 接口和数据结构的规范。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>YAML</strong>　一种可由人编辑的结构化文本格式。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>Swagger</strong>　用于生成、阅读和测试接口说明的工具体系。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>gRPC</strong>　按服务定义生成调用代码的 RPC 框架，通常使用 Protobuf。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>FastAPI</strong>　本章 Python 例子采用的 Web 框架，可从代码生成接口说明。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>Pydantic</strong>　例子中用于声明响应对象字段及其类型的 Python 库。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>SDK</strong>　帮助其他程序接入服务的一组开发接口和工具。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>OAuth</strong>　让一项服务在授权范围内使用另一服务中用户数据的机制。 <a href="/design-notes/ddia/encoding/#read-5-19">详解</a></li>
<li><strong>RPC</strong>　远程过程调用，把向另一台机器发送请求封装为类似函数调用的写法。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
<li><strong>位置透明性</strong>　调用代码尽量不必关心目标是否在本机。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
<li><strong>超时</strong>　等待超过约定期限，调用端决定停止等候。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
<li><strong>重试</strong>　没有得到满意结果后再次发起同一逻辑操作。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
<li><strong>幂等</strong>　重复执行同一逻辑请求与只执行一次产生相同的预期效果。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
<li><strong>去重</strong>　识别已经处理的操作，防止重复产生业务效果。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
<li><strong>EJB、RMI、DCOM</strong>　早期远程调用方案，本章用来讨论语言与平台限制。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
<li><strong>CORBA、SOAP</strong>　本章借这些早期方案说明跨平台设计也可能变得复杂。 <a href="/design-notes/ddia/encoding/#read-5-20">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>服务发现与接口演化 · 17 组</summary>
  <div><ul>
<li><strong>实例</strong>　某个服务正在运行的一份程序。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>地址与端口</strong>　IP 标识网络地址，端口指明该处具体的通信入口。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>服务发现</strong>　根据服务名找出目前可以连接的位置。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>负载均衡</strong>　把到来的工作分配给能够处理它的多个实例。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>DNS</strong>　将域名解析成一个或多个地址的系统。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>注册表</strong>　服务实例登记可用地址和相关信息的地方。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>心跳</strong>　实例定期发出的存活信号。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>元数据</strong>　帮助选择实例的附加信息，例如所在机房和负责的分片。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>服务网格</strong>　把发现、路由及通信管理放到一层共同基础设施里的方案。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>边车</strong>　与应用一起运行、代为处理通信的辅助进程或容器。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>可观测性</strong>　借助调用、延迟与故障等信号了解系统的运行状态。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>Nginx、HAProxy</strong>　可在普通机器上运行的软件负载均衡器。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>Istio、Linkerd</strong>　本章举出的服务网格实现。 <a href="/design-notes/ddia/encoding/#read-5-21">详解</a></li>
<li><strong>可选参数</strong>　旧客户端没有发送时仍可按默认规则处理的参数。 <a href="/design-notes/ddia/encoding/#read-5-22">详解</a></li>
<li><strong>接口版本</strong>　对外约定的一组行为和数据结构的版本标识。 <a href="/design-notes/ddia/encoding/#read-5-22">详解</a></li>
<li><strong>破坏性变更</strong>　会使既有调用方无法继续正常工作的接口改动。 <a href="/design-notes/ddia/encoding/#read-5-22">详解</a></li>
<li><strong>Accept</strong>　请求中用于表明客户端希望收到何种响应表示的 HTTP 标头。 <a href="/design-notes/ddia/encoding/#read-5-22">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>工作流、恢复与重放 · 15 组</summary>
  <div><ul>
<li><strong>工作流</strong>　一组有先后、条件或依赖关系的任务。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>活动（Activity）</strong>　Temporal 给一项可执行任务起的名称。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>BPMN</strong>　用图形表达业务流程、分支与任务顺序的标记法。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>编排器</strong>　决定下一步运行什么、何时运行以及分配给谁。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>执行器</strong>　接受调度并真正运行任务的程序。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>触发器</strong>　启动一次流程的时间条件、外部事件或人工操作。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>Airflow、Dagster、Prefect</strong>　常用于调度数据处理和 ETL 任务的系统。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>Camunda、Orkes</strong>　支持以图形方式表示业务流程的引擎。 <a href="/design-notes/ddia/encoding/#read-5-23">详解</a></li>
<li><strong>持久化执行</strong>　把已执行步骤和结果写入可恢复的历史，中断后据此继续。 <a href="/design-notes/ddia/encoding/#read-5-24">详解</a></li>
<li><strong>Temporal、Restate</strong>　书中举出的持久化工作流系统。 <a href="/design-notes/ddia/encoding/#read-5-24">详解</a></li>
<li><strong>重放</strong>　再次运行流程逻辑，在已完成的步骤上利用历史结果。 <a href="/design-notes/ddia/encoding/#read-5-24">详解</a></li>
<li><strong>恰好一次语义</strong>　在明确的保证范围内，多次尝试仍只留下预期的一次业务效果。 <a href="/design-notes/ddia/encoding/#read-5-24">详解</a></li>
<li><strong>幂等标识</strong>　用同一个唯一值表示同一次逻辑操作的不同尝试。 <a href="/design-notes/ddia/encoding/#read-5-24">详解</a></li>
<li><strong>确定性</strong>　给出相同输入与历史，能作出同样的后续决定。 <a href="/design-notes/ddia/encoding/#read-5-24">详解</a></li>
<li><strong>非确定性</strong>　读取当前时间或重新随机取值等动作，可能让两次执行走向不同分支。 <a href="/design-notes/ddia/encoding/#read-5-24">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>消息与 Actor · 19 组</summary>
  <div><ul>
<li><strong>事件驱动架构</strong>　组件通过发布和处理消息来推动后续工作。 <a href="/design-notes/ddia/encoding/#read-5-25">详解</a></li>
<li><strong>异步通信</strong>　发送方交出消息后可继续执行，无须等接收方处理完成。 <a href="/design-notes/ddia/encoding/#read-5-25">详解</a></li>
<li><strong>消息代理</strong>　在生产方与消费方之间接收、暂存并转交消息的系统。 <a href="/design-notes/ddia/encoding/#read-5-25">详解</a></li>
<li><strong>缓冲</strong>　接收端暂时处理不过来时，先把未完成工作保存起来。 <a href="/design-notes/ddia/encoding/#read-5-25">详解</a></li>
<li><strong>解耦</strong>　让生产者不必依赖每个消费者的地址和运行时机。 <a href="/design-notes/ddia/encoding/#read-5-25">详解</a></li>
<li><strong>队列</strong>　本节指一条消息交给队列中某个消费者处理的分发方式。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>主题</strong>　发布者把消息投到某个名字下，让多个订阅方分别接收。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>生产者</strong>　生成并提交消息的一方。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>消费者</strong>　取出消息并执行业务处理的一方。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>订阅者</strong>　登记自己希望接收某类消息的接收方。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>重新投递</strong>　把此前未确认处理完成的消息再次交给接收者。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>保留期限</strong>　消息进入系统后可供后续读取多长时间。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>AsyncAPI</strong>　描述异步通信接口和消息结构的规范。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>RabbitMQ、NATS、Kafka</strong>　本章列举的消息传递系统，具体行为还要看产品及配置。 <a href="/design-notes/ddia/encoding/#read-5-26">详解</a></li>
<li><strong>Actor</strong>　拥有私有状态、通过收发消息与其他单元合作的执行单元。 <a href="/design-notes/ddia/encoding/#read-5-27">详解</a></li>
<li><strong>邮箱式处理</strong>　同一个参与者依次处理收到的消息。 <a href="/design-notes/ddia/encoding/#read-5-27">详解</a></li>
<li><strong>竞态条件</strong>　结果受到多个执行者访问共享状态的时间顺序影响。 <a href="/design-notes/ddia/encoding/#read-5-27">详解</a></li>
<li><strong>死锁</strong>　多个执行者彼此等待对方释放资源而无法继续。 <a href="/design-notes/ddia/encoding/#read-5-27">详解</a></li>
<li><strong>Akka、Orleans、Erlang/OTP</strong>　用于构建消息驱动并发或分布式应用的框架。 <a href="/design-notes/ddia/encoding/#read-5-27">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:1">文献 1</a></strong>　CWE-502: Deserialization of Untrusted Data</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:2">文献 2</a></strong>　Steve Breen · What Do WebLogic, WebSphere, JBoss, Jenkins, OpenNMS, and Your Application Have in Common? This Vulnerability</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:3">文献 3</a></strong>　Patrick McKenzie · What the Rails Security Issue Means for Your Startup</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:4">文献 4</a></strong>　Brian Goetz · Towards Better Serialization</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:5">文献 5</a></strong>　Eishay Smith · jvm-serializers wiki</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:6">文献 6</a></strong>　XML Is a Poor Copy of S-Expressions</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:7">文献 7</a></strong>　Julia Evans · Examples of floating point problems</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:8">文献 8</a></strong>　Matt Harris · Snowflake: An Update and Some Very Important Information</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:9">文献 9</a></strong>　Yakov Shafranovich · RFC 4180: Common Format and MIME Type for Comma-Separated Values (CSV) Files</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:10">文献 10</a></strong>　Andy Coates · Evolving JSON Schemas - Part I</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:11">文献 11</a></strong>　Pierre Genevès, Nabil Layaïda, and Vincent Quint · Ensuring Query Compatibility with Evolving XML Schemas</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:12">文献 12</a></strong>　Tim Bray · Bits On the Wire</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:13">文献 13</a></strong>　Mark Slee, Aditya Agarwal, and Marc Kwiatkowski · Thrift: Scalable Cross-Language Services Implementation</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:14">文献 14</a></strong>　Martin Kleppmann · Schema Evolution in Avro, Protocol Buffers and Thrift</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:15">文献 15</a></strong>　Doug Cutting, Chad Walters, Jim Kellerman, et al · [PROPOSAL] New Subproject: Avro</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:16">文献 16</a></strong>　Apache Software Foundation · Apache Avro 1.12.0 Specification</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:17">文献 17</a></strong>　Apache Software Foundation · Avro schemas as LL(1) CFG definitions</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:18">文献 18</a></strong>　Tony Hoare · Null References: The Billion Dollar Mistake</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:19">文献 19</a></strong>　Confluent, Inc · Schema Registry Overview</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:20">文献 20</a></strong>　Aditya Auradkar and Tom Quiggle · Introducing Espresso—LinkedIn’s Hot New Distributed Document Store</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:21">文献 21</a></strong>　Jay Kreps · Putting Apache Kafka to Use: A Practical Guide to Building a Stream Data Platform (Part 2)</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:22">文献 22</a></strong>　Gwen Shapira · The Problem of Managing Schemas</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:23">文献 23</a></strong>　John Larmouth · ASN.1 Complete</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:24">文献 24</a></strong>　Burton S. Kaliski Jr · A Layman’s Guide to a Subset of ASN.1, BER, and DER</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:25">文献 25</a></strong>　Jacob Hoffman-Andrews · A Warm Welcome to ASN.1 and DER</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:26">文献 26</a></strong>　Lev Walkin · Question: Extensibility and Dropping Fields</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:27">文献 27</a></strong>　Jacqueline Xu · Online migrations at scale</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:28">文献 28</a></strong>　Geoffrey Litt, Peter van Hardenberg, and Orion Henry · Project Cambria: Translate your data with lenses</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:29">文献 29</a></strong>　Pat Helland · Data on the Outside Versus Data on the Inside</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:30">文献 30</a></strong>　Roy Thomas Fielding · Architectural Styles and the Design of Network-Based Software Architectures</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–51</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:31">文献 31</a></strong>　Roy Thomas Fielding · REST APIs must be hypertext-driven</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:32">文献 32</a></strong>　OpenAPI Specification Version 3.1.0</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:33">文献 33</a></strong>　Michi Henning · The Rise and Fall of CORBA</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:34">文献 34</a></strong>　Pete Lacey · The S Stands for Simple</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:35">文献 35</a></strong>　Stefan Tilkov · Interview: Pete Lacey Criticizes Web Services</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:36">文献 36</a></strong>　Tim Bray · The Loyal WS-Opposition</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:37">文献 37</a></strong>　Andrew D. Birrell and Bruce Jay Nelson · Implementing Remote Procedure Calls</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:38">文献 38</a></strong>　Jim Waldo, Geoff Wyant, Ann Wollrath, and Sam Kendall · A Note on Distributed Computing</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:39">文献 39</a></strong>　Steve Vinoski · Convenience over Correctness</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:40">文献 40</a></strong>　Brandur Leach · Designing robust and predictable APIs with idempotency</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:41">文献 41</a></strong>　Sam Rose · Load Balancing</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:42">文献 42</a></strong>　Troy Hunt · Your API versioning is wrong, which is why I decided to do it 3 different wrong ways</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:43">文献 43</a></strong>　Brandur Leach · APIs as infrastructure: future-proofing Stripe with versioning</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:44">文献 44</a></strong>　Alexandre Alves, Assaf Arkin, Sid Askary, et al · Web Services Business Process Execution Language Version 2.0</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:45">文献 45</a></strong>　What is a Temporal Service?</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:46">文献 46</a></strong>　Stephan Ewen · Why we built Restate</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:47">文献 47</a></strong>　Keith Tenzer and Joshua Smith · Idempotency and Durable Execution</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:48">文献 48</a></strong>　What is a Temporal Workflow?</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:49">文献 49</a></strong>　Jack Kleeman · Solving durable execution’s immutability problem</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:50">文献 50</a></strong>　Srinath Perera · Exploring Event-Driven Architecture: A Beginner’s Guide for Cloud Native Developers</li>
<li><strong><a href="https://ddia.vonng.com/ch5/#fn:51">文献 51</a></strong>　Philip A. Bernstein, Sergey Bykov, Alan Geller, Gabriel Kliot, and Jorgen Thelin · Orleans: Distributed Virtual Actors for Programmability and Scalability</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

程序可以很快换版本，数据库里几年前的记录和迟迟没有升级的手机却还会继续参与读写。选编码时，既要知道接收方怎样解释字节，也要看它碰到缺少或陌生的字段会怎么办。沿数据库、服务接口和消息通道分别标出写入者与读取者，才能判断该检查哪个兼容方向。支付工作流还多了一层要求，更新后的代码必须能接着处理已经开始的操作。

**同一条个人资料，字节花在哪里**

| 编码 | 示例记录大小 | 怎样认出字段 |
| --- | --- | --- |
| 去空白的 JSON | 81 字节 | 每条记录直接写字段名 |
| MessagePack | 66 字节 | 保留名字，用二进制标记类型和长度 |
| Protocol Buffers | 33 字节 | 用模式分配的数字标签识别 |
| Avro | 32 字节 | 根据当时的写入者模式依次解释值 |

## 三、按原文顺序梳理的 311 个知识点 {#study-points}

### 导言 {#read-5-0}

[回看原文 · 导言](https://ddia.vonng.com/ch5/)
{.study-source}

1. *背景* **开篇问题**　软件需求持续改变，数据结构不可能只在项目开始时决定一次。
2. *支撑* **变化形式**　新功能可能新增字段、新增记录种类，也可能只需要改变原有信息的呈现方式。
3. *支撑* **关系模式**　同一张表通常向调用者呈现一致的列定义。
4. *支撑* **读时模式**　一批记录可保留不同形状，读取代码需要识别这些差异。
5. *支撑* **程序同步**　字段发生变化，操作这些字段的程序也要调整。
6. *核心* **部署窗口**　服务端常先替换少数节点，确认正常后再扩大范围。
7. *支撑* **恢复选择**　发布中途出现问题时，旧程序可能需要重新接管已经写入的新数据。
8. *支撑* **用户端差异**　手机上的应用何时更新由用户决定，版本混用可能持续很久。
9. *核心* **向后看**　新代码负责处理旧格式，开发者通常知道旧记录长什么样。
10. *核心* **向前看**　旧代码无法预知未来的字段，因此格式要允许它跳过不认识的部分。
11. *支撑* **[图 5-1](https://ddia.vonng.com/ch5/#fig_encoding_preserve_field) · 第一步**　新程序写入一条带新增字段的记录。
12. *支撑* **第二步**　旧版读取记录，只把自己知道的字段放进对象。
13. *支撑* **第三步**　旧版修改其中一个熟悉的值，再用整个对象覆盖原记录。
14. *核心* **丢失点**　没有修改过的新增字段随重新编码而消失，读取成功掩盖了写回错误。
15. *支撑* **保留策略**　参与写回的旧程序要有办法把不理解的内容原样带回去。

### 编码数据的格式 {#read-5-1}

[回看原文 · 编码数据的格式](https://ddia.vonng.com/ch5/#sec_encoding_formats)
{.study-source}

16. *支撑* **程序内部**　结构体、数组、映射和树为 CPU 的访问与修改服务。
17. *核心* **跨越边界**　内存地址只在特定地址空间里有意义，另一进程拿到地址并没有拿到对象。
18. *支撑* **存储表示**　用适合文件或网络的字节替代对本地对象的直接引用。
19. *支撑* **发送方**　将内存表示转换成字节的工作称为编码。
20. *支撑* **接收方**　根据格式把字节还原成当前环境能理解的值。
21. *背景* **同名术语**　事务章节讨论多个事务执行的先后效果，与对象编码含义不同。
22. *支撑* **直接计算**　第 4 章的某些算子能直接处理压缩数据，无须预先恢复整批对象。
23. *背景* **特殊格式**　Cap’n Proto 和 FlatBuffers 让运行时也能直接访问为存储或传输设计的布局。
24. *支撑* **通用情况**　绝大多数应用仍需明确处理两种表示的来回转换。

### 特定语言的格式 {#read-5-2}

[回看原文 · 特定语言的格式](https://ddia.vonng.com/ch5/#id96)
{.study-source}

25. *支撑* **便利性**　少量代码就能把已有对象保存下来，读取时还原成原来的类。
26. *核心* **迁移代价**　如果长期数据依赖特定语言，改写应用时还得保留处理这种表示的能力。
27. *支撑* **跨组织困难**　对接方使用不同语言时，未必能还原相同的对象和类型。
28. *支撑* **信任边界**　能根据输入恢复任意类的机制不适合直接处理不可信内容。
29. *支撑* **历史版本**　便于恢复当前对象的库未必定义了旧版本如何应对未来变化。
30. *支撑* **计算代价**　转换对象也要消耗 CPU，调用简单不代表计算便宜。
31. *支撑* **字节代价**　原生序列化可能携带较多附加信息，保存结果相当庞大。
32. *支撑* **使用条件**　只在同一环境内短期周转数据，与作为长期交换格式面临的约束很不一样。

### JSON、XML 及其二进制变体 {#read-5-3}

[回看原文 · JSON、XML 及其二进制变体](https://ddia.vonng.com/ch5/#sec_encoding_json)
{.study-source}

33. *支撑* **通用格式**　JSON 与 XML 被多种语言实现，CSV 也常用于数据交换。
34. *支撑* **数字外观**　只看 CSV 一列里的 00123，难以判断它应按数值还是按保留前导零的标识处理。
35. *支撑* **外部约定**　XML 和 CSV 的数字解释经常要依赖额外模式。
36. *支撑* **数字类型**　带引号的数字和数值可以区分，可用精度仍取决于实现。
37. *核心* **大整数**　IEEE 754 双精度超过 2 的 53 次方后，不能再逐个精确表示所有整数。
38. *支撑* **标识风险**　把一个大整数 ID 舍入到相邻值，会改变它指向的对象。
39. *背景* **实际案例**　X 的帖子使用 64 位标识，为照顾 JavaScript 客户端还提供字符串表示。
40. *支撑* **文本边界**　JSON 和 XML 支持文本字符串，原始字节却未必是合法文本。
41. *支撑* **额外开销**　转为可打印字符后还需约定怎样解码，数据通常会增大约三分之一。
42. *支撑* **类型解释**　字符串本身不能说明它究竟是普通文字还是编码过的字节。
43. *支撑* **规范复杂度**　XML 模式和 JSON 模式可表达细致约束，却也提高学习与实现成本。
44. *支撑* **增减列**　如果新增列，旧读取程序必须有策略处理变化的列数或位置。
45. *支撑* **分隔符问题**　值里本身含逗号和换行时，写入方与读取方必须遵守同一种转义约定。

### JSON 模式 {#read-5-4}

[回看原文 · JSON 模式](https://ddia.vonng.com/ch5/#json-schema)
{.study-source}

46. *支撑* **接口用途**　OpenAPI 等规范借 JSON 模式规定请求与响应的数据结构。
47. *支撑* **基本类型**　模式能区分对象、数组、字符串、整数、数值、布尔值和空值。
48. *支撑* **额外条件**　把端口限制到 1 至 65535 之间，比只检查它是整数更严格。
49. *核心* **默认开放**　没有明确关闭额外属性时，列出几个字段并不会禁止所有其他字段。
50. *支撑* **封闭选择**　将 additionalProperties 设为 false 可以拒绝未匹配的属性。
51. *支撑* **[示例 5-1](https://ddia.vonng.com/ch5/#fig_encoding_json_schema) · 映射**　目标是用数字 ID 对应一段文字，但 JSON 对象的键必须是字符串。
52. *支撑* **名称约束**　用首尾锚点和数字字符集合要求整个键都由数字组成。
53. *支撑* **值约束**　对每个匹配的键，继续检查对应值是否是字符串。
54. *核心* **组合条件**　还需禁止其他属性，才能同时排除不符合数字格式的键。
55. *支撑* **表示边界**　即便通过检查，键仍然是字符串，规则只限制了它的写法。

### 二进制编码 {#read-5-5}

[回看原文 · 二进制编码](https://ddia.vonng.com/ch5/#binary-encoding)
{.study-source}

56. *支撑* **动机**　文本版 JSON 虽通常比 XML 简短，但规模较大时仍要考虑字节和解析时间。
57. *支撑* **格式差别**　某些二进制变体可以区分整数和浮点数，或直接携带原始二进制串。
58. *核心* **重复开销**　没有共享字段定义时，每份对象往往还得携带一遍字段名称。
59. *支撑* **[示例 5-2](https://ddia.vonng.com/ch5/#fig_encoding_json) · 比较基准**　同一人的用户名、喜爱数字和兴趣列表用于后续四种编码比较。
60. *支撑* **文本基线**　去除多余空白后，这条 JSON 记录占 81 字节。
61. *支撑* **[图 5-2](https://ddia.vonng.com/ch5/#fig_encoding_messagepack) · 读首字节**　0x83 的高位表明这是小型映射，低位 3 表明有三组键值。
62. *支撑* **容量限制**　超过 15 项无法只用四位表示长度，需要换另一种标记。
63. *支撑* **字段名长度**　0xa8 指示接下来是一段长度为 8 字节的短字符串。
64. *支撑* **字段名内容**　再读八个字节才得到 userName 这个名字。
65. *支撑* **字段值**　0xa6 后面六个字母给出 Martin，这个值连长度标记共七个字节。
66. *支撑* **边界依据**　有了长度，读取者不必搜索字符串结束符。
67. *核心* **大小比较**　MessagePack 在此例占 66 字节，相比 81 字节减少 15 字节。
68. *支撑* **局限**　格式改成二进制仍要保留字段名，所以本例节省的空间有限。

### Protocol Buffers {#read-5-6}

[回看原文 · Protocol Buffers](https://ddia.vonng.com/ch5/#sec_encoding_protobuf)
{.study-source}

69. *核心* **前提**　先用模式描述消息，编码器和解码器才知道数字标签对应的业务字段。
70. *支撑* **工具流程**　模式编译工具为不同语言生成类或结构体，供程序读写记录。
71. *支撑* **数据定义**　示例把用户描述为 Person，名称是字符串，喜爱数字为整数，兴趣可以有多项。
72. *支撑* **[图 5-3](https://ddia.vonng.com/ch5/#fig_encoding_protobuf) · 实际长度**　同一条记录编码后为 33 字节。
73. *支撑* **保留的内容**　字符串仍须写出 UTF-8 字节，需要时也要给出长度。
74. *支撑* **省去的内容**　消息不再一遍遍传输 userName 等字段名。
75. *核心* **识别字段**　示例用 1、2、3 区分三个字段，模式保存编号与名称的对应关系。
76. *支撑* **紧凑前缀**　本例标签较小，字段号和线上的编码类别可放在一个字节里。
77. *支撑* **整数例子**　1337 的数值部分用两个变长编码字节表示。
78. *支撑* **继续标记**　解码器借最高位判断这个数是否还要继续读取下一字节。
79. *核心* **译注的区别**　示例声明的是 int64，正数 0 到 127 可以用一个载荷字节，128 到 16383 需要两个。
80. *支撑* **负数成本**　在 int64 的这种编码下，负数占十个载荷字节，还没计入标签。
81. *支撑* **有符号优化**　负 64 至 63 的单字节区间对应采用 ZigZag 的 sint32 或 sint64。
82. *支撑* **重复字符串**　两个兴趣项可各自带同一字段编号，解析后组成一组值。

### 字段标签与模式演化 {#read-5-7}

[回看原文 · 字段标签与模式演化](https://ddia.vonng.com/ch5/#field-tags-and-schema-evolution)
{.study-source}

83. *支撑* **字段边界**　一条消息由多个编码字段组成，未写出的字段不会占据固定空槽。
84. *核心* **名称与标签**　只看这种二进制表示，字段改名而保持编号时，旧记录仍能被识别。
85. *支撑* **换号代价**　更换编号会让接收者把原字段当成别的内容或陌生字段。
86. *支撑* **新增字段**　应为新含义分配从未使用过的编号。
87. *支撑* **旧读新**　遇到陌生编号时，利用编码类别和长度越过它，继续解析下一项。
88. *支撑* **读后再写**　跳过解释时仍需保留未知内容，才能避免图 5-1 的丢失。
89. *支撑* **新读旧**　旧消息缺少新字段时，读取方可以使用相应默认值。
90. *支撑* **标量缺省**　书中用空字符串和数值零分别说明两类常见默认值。
91. *核心* **删除字段**　除去定义后还要把旧编号列入保留范围。
92. *支撑* **历史冲突**　仍在外部存放的旧字节会带着原编号，重新分配可能让它悄悄变成新含义。
93. *支撑* **整数扩宽**　新读者可以接受原来较窄类型中的数值。
94. *核心* **反向检查**　新程序一旦写出旧整数类型容不下的值，旧读者就可能截断它。
95. *支撑* **检查边界**　可否变更类型既取决于编码规则，也取决于实际写入的值。

### Avro {#read-5-8}

[回看原文 · Avro](https://ddia.vonng.com/ch5/#sec_encoding_avro)
{.study-source}

96. *背景* **来源**　Avro 在 2009 年作为 Hadoop 子项目启动。
97. *支撑* **两套写法**　人可以编辑 Avro IDL，程序也能读写描述同一模式的 JSON。
98. *核心* **没有编号**　字段定义不要求像 Protobuf 那样单独维护数字标签。
99. *支撑* **[图 5-4](https://ddia.vonng.com/ch5/#fig_encoding_avro) · 实际大小**　同一个 Person 例子使用 32 字节，是本次比较中最短的记录。
100. *支撑* **字段次序**　编码器依照模式规定的顺序依次写出值。
101. *支撑* **省略类型**　字节流通常不逐字段重复说明字段名和类型。
102. *支撑* **字符串边界**　长度前缀后跟 UTF-8 内容，读取者要先知道这里应读字符串。
103. *支撑* **整数表示**　整数也能用变长方式存放，具体解释由字段类型决定。
104. *核心* **读取前提**　解码器必须能获得当初写这份字节时使用的模式，否则容易读错边界。

### 写入者模式与读取者模式 {#read-5-9}

[回看原文 · 写入者模式与读取者模式](https://ddia.vonng.com/ch5/#the-writers-schema-and-the-readers-schema)
{.study-source}

105. *核心* **两份定义**　读者既需要知道过去怎样写，也需要知道现在怎样用。
106. *支撑* **[图 5-5](https://ddia.vonng.com/ch5/#fig_encoding_avro_schemas) · 对照**　Protobuf 可以按已知标签解析，Avro 解码还需当时的写入模式。
107. *支撑* **第一步**　依据写入者模式决定接下来读取何种数据、前进多少字节。
108. *支撑* **第二步**　根据读取者模式决定把得到的值放到本地哪一项。
109. *支撑* **[图 5-6](https://ddia.vonng.com/ch5/#fig_encoding_avro_resolution) · 匹配**　解析器根据字段名对应两个版本，不要求双方定义顺序一致。
110. *支撑* **仅写端有**　读者未要求的字段仍按正确长度消耗，结果中可略去。
111. *支撑* **仅读端有**　如果读端多定义了一个字段，旧字节中没有它，需要读端给出默认值。
112. *支撑* **共有字段**　类型相符或可以按规则转换时，把读取到的值交给应用。
113. *核心* **次序辨析**　写入时按顺序落字节，跨版本时按名称协调，两件事同时成立。

### 模式演化规则 {#read-5-10}

[回看原文 · 模式演化规则](https://ddia.vonng.com/ch5/#schema-evolution-rules)
{.study-source}

114. *核心* **新增字段**　新读者面对旧记录拿不到新增值，必须有合适的默认值。
115. *支撑* **缺省示例**　示例中 favoriteNumber 的缺省值为 null。
116. *支撑* **缺少默认值**　新字段无默认值时，读取旧记录可能失败，破坏向后兼容。
117. *核心* **删除字段**　旧读者仍然索要已经删除的字段，能否处理由旧读取模式决定。
118. *支撑* **反向失败**　删除旧版必需且无默认值的字段会破坏向前兼容。
119. *支撑* **显式可空**　要让值合法地取 null，必须在联合类型中包含 null。
120. *支撑* **值与缺失**　一个字段能存空值，不等于读取者遇到字段缺失时知道应填什么。
121. *背景* **版本差异**　译注指出 Avro 1.11.3 对联合类型默认值要求匹配首分支。
122. *核心* **新版规则**　Avro 1.12.0 采用第一个与默认值匹配的分支，匹配项不一定排在第一位。
123. *支撑* **类型改变**　先核实读端是否支持从写入类型到目标类型的转换。
124. *支撑* **改名兼容**　新读者给新字段配置旧名别名，仍可以处理旧数据。
125. *支撑* **反向局限**　旧读者不能预先知道将来的新名，反向读取没有同样保证。
126. *支撑* **增加分支**　新读者能处理旧分支，旧读者却未必能处理新写入的分支。

### 但什么是写入者模式？ {#read-5-11}

[回看原文 · 但什么是写入者模式？](https://ddia.vonng.com/ch5/#but-what-is-the-writers-schema)
{.study-source}

127. *核心* **空间问题**　一条小记录如果每次都带完整模式，省掉的字段名可能还抵不过额外说明。
128. *支撑* **批量文件**　数百万条采用相同模式的记录只需在开头写一份定义。
129. *支撑* **逐条持久化**　同一个数据库里不同时间写入的记录可能用了不同模式。
130. *支撑* **短标记**　在每条记录之前附上版本号，统一保管版本到模式的对应表。
131. *支撑* **读取步骤**　先取版本，再找到对应写入者模式，最后解释剩下的字节。
132. *支撑* **网络连接**　长连接可以在建立通信时交换并约定模式，之后多条消息共享它。
133. *支撑* **标识选择**　版本可以按顺序分配，也可由模式内容计算标识。
134. *支撑* **附加价值**　保存全部版本既有利于记录历史，也有助于发布前检查兼容性。

### 动态生成的模式 {#read-5-12}

[回看原文 · 动态生成的模式](https://ddia.vonng.com/ch5/#dynamically-generated-schemas)
{.study-source}

135. *支撑* **案例目标**　把数据库里的多张表定期导出到分析环境。
136. *支撑* **读取元数据**　导出程序可以先查看每张表有哪些列、各列是什么类型。
137. *核心* **按名生成**　Avro 使用列名和类型就能建立对应字段，不需要另外分配数字编号。
138. *支撑* **表结构变化**　下一次导出时可以依据修改过的表重新生成模式。
139. *支撑* **避免手工维护**　导出器无须单独追踪每一次加列和删列采用了什么步骤。
140. *支撑* **标签难点**　自动生成 Protobuf 时，还需保存列与历史标签之间的稳定对应。
141. *支撑* **编号风险**　只根据当前列次序从头编号，删掉一列可能使后面的字段全部错位。

### 模式的优点 {#read-5-13}

[回看原文 · 模式的优点](https://ddia.vonng.com/ch5/#sec_encoding_schemas)
{.study-source}

142. *支撑* **能力差别**　Protobuf 与 Avro 的模式偏重结构和交换，JSON 模式还可表达更细的值域检查。
143. *背景* **历史先例**　用正式定义描述二进制内容的办法在现代数据系统以前就已出现。
144. *支撑* **专有协议**　许多关系数据库有自己的请求和响应编码，由配套驱动解释。
145. *支撑* **紧凑性**　双方共享结构信息后，可以减少逐条传输字段名称的冗余。
146. *核心* **可核对文档**　实际参与解析的模式比单独维护的说明更容易与真实数据保持一致。
147. *支撑* **发布前检查**　维护历史版本有助于发现某项修改会破坏哪些现有读者。
148. *支撑* **工具支持**　能从模式生成类型与方法，让部分错误提前暴露。
149. *支撑* **演化空间**　有显式模式并不妨碍逐步修改字段，关键在于遵守兼容规则。

### 数据流的模式 {#read-5-14}

[回看原文 · 数据流的模式](https://ddia.vonng.com/ch5/#sec_encoding_dataflow)
{.study-source}

150. *核心* **先标方向**　每经过一个进程边界，先问是谁把内容写成字节、又是谁在另一端解读。
151. *支撑* **版本关系**　兼容讨论的双方是具体读写程序及其模式版本。
152. *支撑* **时间差**　数据可以隔很久才被另一个程序读取，不要求双方同时运行。
153. *支撑* **存储路径**　一个进程今天写入的值可能被未来的程序读取。
154. *支撑* **服务路径**　请求和响应方向相反，客户端与服务端会互换读写角色。
155. *支撑* **工作流路径**　执行中途保存的历史会在任务恢复时重新被读取。
156. *支撑* **消息路径**　发布者和订阅者通过中间系统交接字节。
157. *核心* **独立演进**　兼容性让组织能够分别修改不同的处理组件。

### 流经数据库的数据流 {#read-5-15}

[回看原文 · 流经数据库的数据流](https://ddia.vonng.com/ch5/#sec_encoding_dataflow_db)
{.study-source}

158. *支撑* **正常先后**　写入一定发生在对这份数据的读取之前。
159. *核心* **常见方向**　后部署的代码要读先前保存的记录，因此需要向后兼容。
160. *支撑* **进程差异**　同一张表可能既由新版服务写入，也被尚未更新的服务读取。
161. *核心* **反向需求**　滚动升级让旧读者遇到新写者的结果，因而还要考虑向前兼容。
162. *支撑* **字段穿越**　旧进程如果承担更新功能，保存时必须考虑本地模型没有的字段。
163. *支撑* **发布检验**　分别检查旧写新读、新写旧读和旧版读改写三个过程。

### 不同时间写入的不同值 {#read-5-16}

[回看原文 · 不同时间写入的不同值](https://ddia.vonng.com/ch5/#different-values-written-at-different-times)
{.study-source}

164. *支撑* **时间跨度**　同一数据库里可以同时有五毫秒前和五年前写下的数据。
165. *支撑* **升级速度**　服务端程序几分钟就能替换，历史内容却不会自动跟着改变。
166. *核心* **数据寿命**　只要旧记录仍可能被读取，淘汰旧进程就不等于可以淘汰所有旧格式。
167. *支撑* **大表改写**　完整迁移要处理大量已有字节，成本可能远高于发布代码。
168. *支撑* **加列例子**　新增默认为空的字段时，有些数据库只需调整定义。
169. *支撑* **旧行解释**　缺少该列的历史行在读取时由数据库补出空值。
170. *核心* **统一视角**　查询者看到同一套列，底层却可能混用许多代编码。

### 归档存储 {#read-5-17}

[回看原文 · 归档存储](https://ddia.vonng.com/ch5/#archival-storage)
{.study-source}

171. *支撑* **用途**　快照既可以供恢复使用，也可以作为数据仓库的输入。
172. *核心* **统一时机**　导出本来就要逐条复制，可以顺便把历史记录统一成当前模式。
173. *支撑* **源与副本**　源库保留旧编码，并不妨碍这一次导出的文件采用统一新定义。
174. *支撑* **对象容器**　一次性写成、共享模式的大文件适合 Avro 容器表示。
175. *支撑* **分析布局**　预计后续会反复按少量列聚合时，导出也是生成 Parquet 的机会。

### 流经服务的数据流：REST 与 RPC {#read-5-18}

[回看原文 · 流经服务的数据流：REST 与 RPC](https://ddia.vonng.com/ch5/#sec_encoding_dataflow_rpc)
{.study-source}

176. *核心* **角色按调用确定**　同一程序接收上游请求时是服务器，转向下游查询时又是客户端。
177. *支撑* **请求编码**　客户端把本地参数转成双方约定的请求内容。
178. *支撑* **请求解码**　服务端读出参数，再按自己的业务逻辑处理。
179. *支撑* **响应编码**　服务端把执行结果转换为网络可传输的表示。
180. *支撑* **响应解码**　客户端将收到的信息还原为可直接使用的对象。
181. *支撑* **数据库接口**　获准使用查询语言的调用者往往可以自由组合许多条件。
182. *核心* **业务接口**　服务只开放预先定义好的操作，能够具体限制调用者可以做什么。
183. *支撑* **团队边界**　各团队希望自行部署负责的服务，避免每次更新都约齐所有调用方。
184. *支撑* **版本结果**　独立发布意味着必须容许两端在一段时间内运行不同代的程序。

### Web 服务 {#read-5-19}

[回看原文 · Web 服务](https://ddia.vonng.com/ch5/#sec_web_services)
{.study-source}

185. *支撑* **通信条件**　Web 服务以 HTTP 为基础，调用者不一定是网页。
186. *支撑* **终端调用**　移动应用和浏览器代码都可以通过互联网请求后端。
187. *支撑* **内部调用**　同一组织的服务可以在数据中心内通过 HTTP 协作。
188. *支撑* **外部调用**　支付系统或跨组织的数据访问也会公开 Web 接口。
189. *核心* **资源表示**　用 URL 指出要操作的资源，利用缓存控制、身份认证等 HTTP 能力。
190. *支撑* **调用前提**　知道一个系统采用 REST 仍无法推断出它的全部路径、参数和返回内容。
191. *支撑* **接口定义**　IDL 可以把端点、输入、响应和服务版本写成统一说明。
192. *支撑* **规范选择**　OpenAPI 常说明 JSON 接口，gRPC 则使用 Protobuf 的服务描述语法。
193. *支撑* **[示例 5-3](https://ddia.vonng.com/ch5/#fig_open_api_def) · 入口**　YAML 文件为 /ping 声明 GET 操作。
194. *支撑* **响应定义**　成功响应描述一个对象，其中 message 是准备返回的文字。
195. *支撑* **说明作用**　客户端作者可以不读服务端源代码就知道如何发起调用。
196. *支撑* **框架职责**　路由、认证、指标等公共工作可由框架及其配套组件承担。
197. *核心* **[示例 5-4](https://ddia.vonng.com/ch5/#fig_fastapi_def) · 对照实现**　FastAPI 应用把 GET /ping 交给 Python 中的 ping 函数。
198. *支撑* **数据类**　PongResponse 继承 BaseModel，并为字符串字段 message 设置默认内容。
199. *支撑* **返回模型**　路由的 `response_model` 指出响应应遵循哪一种结构。
200. *支撑* **响应结果**　函数返回默认实例时，客户端收到的 message 是 Pong!。
201. *核心* **代码优先**　FastAPI 可以从路由和模型推导 OpenAPI 说明。
202. *支撑* **定义优先**　gRPC 常先写好服务与消息定义，再生成服务端框架代码。
203. *支撑* **客户端生成**　两条路线都可以从接口描述生成多种语言使用的客户端。
204. *支撑* **其他工具**　接口定义还能支持发布文档、检查变更和交互式测试。

### 远程过程调用（RPC）的问题 {#read-5-20}

[回看原文 · 远程过程调用（RPC）的问题](https://ddia.vonng.com/ch5/#sec_problems_with_rpc)
{.study-source}

205. *背景* **历史**　RPC 在 20 世纪 70 年代已经出现，后来出现过许多不同平台的实现。
206. *支撑* **平台依赖**　一些早期框架与特定语言或厂商平台深度绑定。
207. *支撑* **互操作成本**　支持跨平台并没有自动解决协议复杂度和版本兼容。
208. *核心* **抽象的边界**　远端调用写起来可以像一次函数调用，运行时仍然跨越网络。
209. *支撑* **请求丢失**　发出去的内容可能没有到达服务。
210. *支撑* **响应丢失**　远端完成工作后，返回的数据也可能没到客户端。
211. *支撑* **远端缓慢**　服务可能仍在执行，或者因为过载还在排队。
212. *核心* **结果不明**　超时只能说明没有及时拿到响应，不能据此断定是否执行。
213. *支撑* **重复效果**　第一次已经成功时再次请求，可能产生两笔本来只想做一次的操作。
214. *核心* **安全重试**　需要让相同业务请求可以被识别，或让重复执行本身不改变最终效果。
215. *支撑* **时间差**　顺利时不到一毫秒的调用，在拥塞下可能拖到几秒。
216. *支撑* **对象传递**　本地函数可以接收指针，远程参数要编码，接收方得不到同一块共享内存。
217. *支撑* **大对象风险**　参数越大，编码和传输成本越难忽略。
218. *支撑* **语言差异**　客户端与服务端的数字类型可能无法一一对应，尤其要关注大整数。
219. *支撑* **显式边界**　将网络调用当作状态传输来看，更容易注意失败、重试和表示差异。

### 负载均衡器、服务发现和服务网格 {#read-5-21}

[回看原文 · 负载均衡器、服务发现和服务网格](https://ddia.vonng.com/ch5/#sec_encoding_service_discovery)
{.study-source}

220. *核心* **先找地址**　调用者必须知道可以把请求发到哪里。
221. *支撑* **静态配置**　把主机和端口写入配置可以工作，迁移和扩缩容后却可能过期。
222. *支撑* **多实例**　同一服务运行多个副本既能增加容量，也有助于单实例出故障时继续服务。
223. *核心* **再分流量**　知道若干可用实例后，还要决定这一次连接交给谁。
224. *支撑* **硬件入口**　客户端只连一个统一地址，专用设备把连接分发到后端服务器。
225. *支撑* **软件入口**　Nginx 与 HAProxy 等可以在普通服务器上承担类似工作。
226. *支撑* **域名解析**　一个名字可以解析为多个 IP，建立连接时从中选择。
227. *支撑* **缓存滞后**　DNS 记录可能还在缓存中，旧地址上的服务却已经停止。
228. *核心* **实例注册**　新进程启动时在注册表登记主机、端口和相关属性。
229. *支撑* **维护存活**　实例定期发送心跳，让发现系统更新可用状态。
230. *支撑* **获取列表**　客户端向发现服务查询候选端点，随后直接连接选中的一个。
231. *支撑* **附加条件**　分片归属和数据中心位置可以帮助客户端选择合适实例。
232. *支撑* **网格部署**　负载均衡逻辑可放进客户端库，也可由靠近进程的代理负责。
233. *支撑* **边车路径**　请求先交给调用侧代理，再通过服务侧代理到达目标进程。
234. *支撑* **通信能力**　代理可以统一负责连接保护和证书管理，降低业务代码负担。
235. *支撑* **观测能力**　公共通信层可以统计流量、追踪依赖并记录错误。
236. *背景* **动态环境**　Kubernetes 等环境中的实例变化频繁，可能适合服务网格。
237. *核心* **选择边界**　有特殊分片要求的系统可能要专用方案，简单服务要权衡引入组件的成本。

### RPC 的数据编码与演化 {#read-5-22}

[回看原文 · RPC 的数据编码与演化](https://ddia.vonng.com/ch5/#data-encoding-and-evolution-for-rpc)
{.study-source}

238. *核心* **发布假设**　本节先假定所有服务器先升级，客户端随后再更新。
239. *支撑* **请求方向**　过渡期旧客户端仍发旧请求，新的服务端必须读得懂。
240. *支撑* **响应方向**　新服务端产生的响应要能被仍在使用的旧客户端处理。
241. *核心* **兼容结论**　在这个发布次序下，请求重点检查向后兼容，响应重点检查向前兼容。
242. *支撑* **适用条件**　若新客户端也可能遇到旧服务端，就必须补查相反组合。
243. *支撑* **编码继承**　gRPC 和 Avro RPC 的兼容能力受各自消息格式规则约束。
244. *支撑* **增量变更**　增加可选请求参数或响应字段通常较稳妥，前提是接收方能容忍额外内容。
245. *支撑* **组织边界**　外部用户不受服务提供者统一管理，旧接口可能需要维护很长时间。
246. *支撑* **版本并存**　确实无法兼容时，服务可以同时提供多代 API。
247. *支撑* **指定版本**　客户端可以通过 URL 或 Accept 标头表达希望使用的版本。
248. *支撑* **管理方式**　服务端也可记录每个客户采用哪一版，并单独管理升级时机。

### 持久化执行与工作流 {#read-5-23}

[回看原文 · 持久化执行与工作流](https://ddia.vonng.com/ch5/#sec_encoding_dataflow_workflows)
{.study-source}

249. *核心* **跨服务流程**　一次对用户可见的付款，内部可能由多个服务依次完成。
250. *支撑* **[图 5-7](https://ddia.vonng.com/ch5/#fig_encoding_workflow) · 风险检查**　先向欺诈检测服务提交待处理付款，判断是否继续。
251. *支撑* **扣款**　通过检查后，调用信用卡服务发起扣款。
252. *支撑* **入账**　再由银行服务把相应款项放入账户。
253. *支撑* **依赖条件**　风险检查结果会改变后续是否应当发起扣款。
254. *背景* **不同称呼**　同一层次的工作单元在不同系统里可能叫任务、活动或持久函数。
255. *支撑* **引擎职责**　需要决定任务地点、运行时刻、并发数量和失败后的处理。
256. *支撑* **调度分工**　编排器作安排，执行器完成具体操作。
257. *支撑* **时间启动**　引擎可以按每小时等计划自动开始一次运行。
258. *支撑* **外部启动**　一次 Web 请求或人工操作也可以触发流程。
259. *支撑* **选型线索**　数据导入、图形化业务设计和需要从故障恢复的流程各有不同工具。

### 持久化执行 {#read-5-24}

[回看原文 · 持久化执行](https://ddia.vonng.com/ch5/#durable-execution)
{.study-source}

260. *核心* **中断情形**　信用卡扣款成功后执行器停止，收款账户可能尚未入账。
261. *支撑* **从头再来的风险**　盲目重跑全部步骤可能让原来成功的扣款再次发生。
262. *支撑* **记录历史**　框架在持久存储中保存调用结果和状态变化，作用类似预写日志。
263. *核心* **恢复时复用**　再次遇到已经记下的成功调用，框架可以直接交回历史结果。
264. *支撑* **继续执行**　尚未完成的部分仍需再次安排执行。
265. *支撑* **[示例 5-5](https://ddia.vonng.com/ch5/#fig_temporal_workflow) · 入口**　Temporal 示例用工作流类和运行方法描述支付流程。
266. *支撑* **活动一**　先等待欺诈检查完成，代码片段给单次活动设置 15 秒执行时限。
267. *支撑* **分支**　若检查判断为欺诈，函数返回相应结果，不进入扣款步骤。
268. *支撑* **活动二**　通过检查后再等待信用卡扣款活动，同样有单次执行时限。
269. *支撑* **片段范围**　示例展示了检查和扣款，后续逻辑在代码中省略，不应把它当作完整支付实现。
270. *核心* **外部边界**　支付网关可能已执行扣款，但框架还没来得及持久记录结果。
271. *支撑* **唯一请求**　同一笔扣款的重试必须沿用同一个操作标识，并由外部接口正确去重。
272. *支撑* **调用次序**　回放时系统需要把代码里的调用与过去已经记录的步骤对应起来。
273. *支撑* **变更风险**　交换两次调用的顺序可能使旧执行历史无法被新代码解释。
274. *核心* **版本隔离**　已经开始的流程可继续运行旧定义，新请求再进入新版本。
275. *支撑* **时间与随机数**　系统时钟和随机结果可能让重放走进不同分支。
276. *支撑* **框架支持**　使用工作流框架提供的可重现函数，有助于维持恢复时的确定性。

### 事件驱动的架构 {#read-5-25}

[回看原文 · 事件驱动的架构](https://ddia.vonng.com/ch5/#sec_encoding_dataflow_msg)
{.study-source}

277. *支撑* **通信形态**　需要传递的操作或事实先编码成消息，再交给中间系统。
278. *支撑* **与请求对照**　RPC 常由调用方等待响应，异步发布允许发送方继续做自己的事。
279. *核心* **时间错开**　接收者暂不可用时，代理可以先暂存已经收到的消息。
280. *支撑* **故障恢复**　支持重新投递的代理可把未完成的消息交给恢复后的处理进程。
281. *支撑* **地址关系**　发布者需要找到代理，却无须自己发现每个最终消费者的地址。
282. *支撑* **多方使用**　同一事实可交给多个彼此独立的下游。
283. *支撑* **依赖范围**　发送者按约定发布，之后新加消费者不一定需要改动发布方。
284. *支撑* **回应通道**　如果业务需要结果，可以通过另一条通道把响应发回。

### 消息代理 {#read-5-26}

[回看原文 · 消息代理](https://ddia.vonng.com/ch5/#message-brokers)
{.study-source}

285. *背景* **演进**　消息中间件经历了商业产品、开源实现和云托管服务等多种形态。
286. *核心* **队列分工**　多个消费者竞争同一队列时，正常的一次分发只选其中一个。
287. *核心* **主题分发**　当业务需要多个订阅方独立接收同一消息时，可以按主题发布。
288. *支撑* **配置边界**　产品可以组合多种分发模式，先确定当前配置下谁应当收到消息。
289. *支撑* **消息内容**　代理通常只处理带少量元数据的字节，具体格式由参与方约定。
290. *支撑* **模式协作**　Protobuf、Avro 和 JSON 都能作为消息内容，注册表可以检查不同版本。
291. *支撑* **接口说明**　AsyncAPI 可用于明确异步消息的结构和通信约定。
292. *支撑* **持久化差异**　有些代理写盘以承受重启，保证强度取决于实现和配置。
293. *支撑* **消费后处理**　有的系统确认消费后删除消息，另一些继续保存。
294. *核心* **事件溯源**　如果这条日志承担权威历史，就必须保留重建视图所需的事件。
295. *支撑* **转发风险**　消费者解码后转发到新主题时，也可能遗失当前版本不认识的字段。
296. *支撑* **旧消息**　早先产生的消息积压后，可能由已经升级的消费者处理。

### 分布式 actor 框架 {#read-5-27}

[回看原文 · 分布式 actor 框架](https://ddia.vonng.com/ch5/#distributed-actor-frameworks)
{.study-source}

297. *支撑* **状态归属**　每个 actor 可以代表一个客户或业务实体，状态由自己维护。
298. *核心* **避免共享**　其他 actor 不能直接修改这份私有状态，需要发送消息。
299. *支撑* **处理次序**　单个 actor 一次处理一条消息，框架可独立调度其他 actor。
300. *支撑* **投递前提**　即使在同一进程内，这个模型也允许某些失败导致消息丢失。
301. *支撑* **位置透明**　调用方通过相同的发送方式联系同机或远端 actor。
302. *支撑* **跨机编码**　节点之间的消息仍要变成字节，经网络发送并在另一端解码。
303. *支撑* **模型适应性**　本地模型已经考虑异步和丢失，迁到网络后少了一部分语义落差。
304. *核心* **升级约束**　新旧节点互发消息时，两个方向的编码兼容问题依然存在。

### 总结 {#read-5-28}

[回看原文 · 总结](https://ddia.vonng.com/ch5/#summary)
{.study-source}

305. *核心* **长期选择**　数据格式决定哪些程序、哪些版本能够在未来继续合作。
306. *支撑* **语言专用**　编程语言内置机制方便当前对象保存，却可能增加未来语言迁移成本。
307. *支撑* **通用文本**　JSON、XML 和 CSV 需要额外约定字段类型与变化处理规则。
308. *支撑* **共享模式**　Protobuf 和 Avro 把结构约定从每条记录里抽出，兼顾紧凑性和版本处理。
309. *核心* **检查写回**　解码成功之后，还要验证保存、转发和重放时有没有丢掉信息。
310. *支撑* **沿路径检查**　数据库、服务、工作流和消息各自决定了谁必须兼容谁。
311. *支撑* **发布判断**　只要旧程序、旧记录或未结束的工作仍然存在，就要评估变更新增了什么要求。

## 四、逻辑关系 {#relations}

**版本与进程边界**

- 分批发布 `--因果-->` 新旧代码同时工作 `--因果-->` 需要检查两个读取方向
- 新读旧是向后兼容 `--对比-->` 旧读新是向前兼容
- 内存里的对象 `--递进-->` 可传输的字节 `--递进-->` 接收方能使用的值

**语言、通用格式与验证**

- 存储依赖语言对象 `--因果-->` 历史记录依赖旧运行环境 `--因果-->` 更换语言更困难
- 大整数按浮点数解释 `--因果-->` 部分低位可能丢失 `--因果-->` 标识失真
- 二进制内容转为文本 `--因果-->` 传输兼容性提高 `--因果-->` 额外占用空间
- 按名称匹配属性 `--递进-->` 验证相应字段值 `--递进-->` 拒绝其余不合规属性

**字段编码与数字标签**

- 共享字段定义不足 `--因果-->` 每条记录携带名称 `--因果-->` 二进制化后仍有重复开销
- 模式保存字段含义 `--因果-->` 消息用短编号识别 `--因果-->` 减少字段名的重复传输
- 普通 int64 的负数编码 `--对比-->` sint64 的 ZigZag 编码
- 删除定义但重用旧编号 `--因果-->` 历史字节被赋予新含义 `--因果-->` 解析成功仍可能读错

**Avro 模式与兼容性**

- 字节里省去字段标识 `--因果-->` 解释时依赖准确的写入者模式
- 写入者模式确定怎样拆字节 `--递进-->` 读取者模式确定怎样组装结果
- 新增无默认值字段破坏新读旧 `--对比-->` 删除旧版必需字段破坏旧读新
- 大文件共享文件头 `--并列-->` 数据库逐条标明版本 `--并列-->` 网络连接预先协商
- 数据库列调整 `--因果-->` 重新生成写入者模式 `--因果-->` 导出时保留实际使用的定义
- 模式参与编码 `--并列-->` 模式生成文档和代码 `--并列-->` 历史版本用于兼容检查

**数据库与归档**

- 确定写入者 `--递进-->` 标明读取者 `--递进-->` 比较双方的版本 `--递进-->` 决定兼容方向
- 共享数据库仍有旧实例 `--因果-->` 旧程序可能读取新记录 `--因果-->` 必须检查向前兼容
- 程序部署完成 `--对比-->` 历史数据迁移完成
- 转储必须复制数据 `--因果-->` 可在复制时统一格式 `--因果-->` 后续分析少处理历史差异

**Web 接口与 RPC**

- 客户端编码请求 `--递进-->` 服务解释请求 `--递进-->` 服务编码结果 `--递进-->` 客户端解释响应
- 服务代码生成接口描述 `--对比-->` 接口定义生成代码框架
- 同一接口定义 `--因果-->` 可生成调用代码、文档和测试界面
- 服务完成但响应遗失 `--因果-->` 客户端超时 `--因果-->` 直接重试可能重复生效
- 请求没有送达 `--并列-->` 请求已完成但回包丢失

**服务发现与接口演化**

- 实例启动 `--递进-->` 登记地址并发送心跳 `--递进-->` 客户端获得列表 `--递进-->` 选定实例后连接
- 服务发现回答有哪些可用地址 `--对比-->` 负载均衡决定本次选哪一个
- 实例变化频繁 `--因果-->` 缓存的地址可能已失效 `--因果-->` 调用方需要更新候选列表
- 服务器先升级 `--因果-->` 新服务读取旧请求 `--因果-->` 旧客户端还要能读新响应

**工作流、恢复与重放**

- 风险检查通过 `--递进-->` 信用卡扣款 `--递进-->` 银行账户入账
- 完成活动并记录结果 `--因果-->` 故障后复用历史 `--因果-->` 避免重复执行已确认的工作
- 工作流历史保证内部恢复 `--并列-->` 外部接口按业务标识去重

**消息与 Actor**

- 代理暂存消息 `--因果-->` 收发两端允许错时运行 `--因果-->` 消费者恢复后继续处理
- 同一队列分摊任务 `--对比-->` 多个订阅者分别接收同一事实
- 消息可以长时间保留 `--因果-->` 消费者可能读到历史格式 `--因果-->` 需要向后兼容
- 私有状态 `--并列-->` 异步消息 `--并列-->` 单个参与者依次处理
- 检查新读旧 `--递进-->` 检查旧读新 `--递进-->` 检查修改、转发与重放后的结果

## 五、易混淆点 {#mixups}

**版本与进程边界**

1. **怎么记住向前和向后？**　先站到读程序的位置。新程序回看过去写的记录是向后，旧程序面对未来写的记录是向前。 [回看](#read-5-0)
2. **测试时能把新记录读出来就够了吗？**　还要让旧版改一个已知字段再保存，用新版检查其他字段是否完整。 [回看](#read-5-0)
3. **序列化和事务的可串行化一样吗？**　序列化对象讨论如何表示数据，第 8 章的可串行化讨论并发结果能否等价于逐个执行。 [回看](#read-5-1)

**语言、通用格式与验证**

4. **Python 里很方便的 pickle 适合给 Go 客户端规定接口吗？**　对端需要共同理解的数据约定，直接依赖 Python 对象还原会增加跨语言工作。 [回看](#read-5-2)
5. **只要超过 2 的 53 次方就一定存不准吗？**　超过该边界后失去的是对所有相邻整数的精确表示能力，仍有一些较大整数可以精确表示。 [回看](#read-5-3)
6. **数字 ID 换成字符串有什么用？**　客户端可以逐个字符保留原值，无须先把它装进可能舍入的浮点数。 [回看](#read-5-3)
7. **模式只列了姓名和年龄，出现城市字段必然报错吗？**　默认允许额外属性，是否拒绝还取决于模式有没有明确关闭这项能力。 [回看](#read-5-4)
8. **用正则限定全是数字，键就变整数了吗？**　键的类型仍是字符串，模式只在检查它的字符组成。 [回看](#read-5-4)

**字段编码与数字标签**

9. **示例里的 81、66、33、32 是固定比例吗？**　只适用于这条记录，字段名长度、字段值和重复次数改变后，比例也会变化。 [回看](#read-5-5)
10. **数字 1337 占两字节就是整个字段两字节吗？**　这只是数值部分，还要加用于识别字段的编码信息。 [回看](#read-5-6)
11. **把 int64 换成 sint64 只是换个名字吗？**　两者解释整数载荷的方式不同，不能拿其中一种的范围表解释另一种。 [回看](#read-5-6)
12. **删除字段以后为什么还要占着编号？**　代码里的定义消失了，历史记录、队列和旧客户端中的编号却可能还在使用。 [回看](#read-5-7)
13. **把 32 位扩为 64 位一定安全么？**　新程序读取旧值较容易，反向还要看写出的数字是否超出旧类型的范围。 [回看](#read-5-7)

**Avro 模式与兼容性**

14. **最短的 32 字节包括一整份 Avro 模式吗？**　比较的是这条记录的编码，模式还要通过文件头、注册表或协商传递。 [回看](#read-5-8)
15. **Avro 既按顺序写，为何又能调整字段顺序？**　使用当时的定义先读出字段，再按名字映射进新定义，不能跳过第一步直接按新顺序硬读。 [回看](#read-5-9)
16. **声明可以存 null 就等于指定了缺省值吗？**　可空描述允许写入的取值，默认值描述记录中根本没该字段时如何处理。 [回看](#read-5-10)
17. **Avro 的 null 一定要放联合类型最前面吗？**　这取决于采用的规范版本，译注分别给出了 1.11.3 和 1.12.0 的规则。 [回看](#read-5-10)
18. **数据库已经保存最新模式，为什么还要旧定义？**　版本号只能指出该选哪一份定义，原定义一旦丢失，过去的字节就失去了解释依据。 [回看](#read-5-11)
19. **按列序号生成 Protobuf 标签可以吗？**　只要删列或重排，旧编号就可能被挪给其他字段，必须另行维持历史映射。 [回看](#read-5-12)
20. **没有模式文件是不是更灵活？**　字段约定仍可能藏在应用里，显式模式让双方可以提前发现不兼容的变化。 [回看](#read-5-13)

**数据库与归档**

21. **谁是客户端，谁就永远是写入者吗？**　发请求时客户端编码，收响应时恰好相反。 [回看](#read-5-14)
22. **写入总在读取之前，怎么会出现旧程序读新数据？**　数据有时间先后，处理它的程序版本却未必按发布时间排序。 [回看](#read-5-15)
23. **已经全部升级成功，可以删旧解析逻辑了吗？**　还要检查历史记录是否都已经转换，以及旧归档是否会再次被读入。 [回看](#read-5-16)
24. **归档必须沿用线上库的磁盘布局吗？**　如果导出过程能正确解释原记录，归档可以选更适合后续用途的表示。 [回看](#read-5-17)

**Web 接口与 RPC**

25. **服务端还能当客户端吗？**　订单服务接收手机请求时是服务端，接着调用支付服务时是客户端。 [回看](#read-5-18)
26. **FastAPI 和 OpenAPI 是同一类东西吗？**　FastAPI 用来实现服务，OpenAPI 描述它公开了哪些调用，两者可由框架连接起来。 [回看](#read-5-19)
27. **REST 是不是规定必须传 JSON？**　REST 主要描述如何组织和访问资源，JSON 是常见的数据表示。 [回看](#read-5-19)
28. **有接口说明就有业务服务了吗？**　接口说明给出了输入和输出，实际业务处理仍要由服务端实现。 [回看](#read-5-19)
29. **超时异常和业务拒绝有何区别？**　业务拒绝给出了明确的处理结果，等待超时没有给出这项事实。 [回看](#read-5-20)
30. **加重试就能提高正确性吗？**　读取和重复扣款的后果相差很大，处理写请求时要先确定如何识别同一笔操作。 [回看](#read-5-20)

**服务发现与接口演化**

31. **用了服务发现，请求都要经注册中心转发吗？**　书里的流程是先查可用端点，之后由客户端直接连接选中的实例。 [回看](#read-5-21)
32. **有多个地址就等于流量均匀吗？**　能拿到候选列表只是第一步，具体怎样分配连接由选择策略决定。 [回看](#read-5-21)
33. **微服务一定要装服务网格吗？**　统一的通信管理和监测有收益，部署路径也更复杂，要结合实例变化和运维需要判断。 [回看](#read-5-21)
34. **为什么请求和响应的兼容方向不同？**　同一对新旧程序中，发送请求的是旧客户端，发送响应的却是新服务端，读写角色互换了。 [回看](#read-5-22)
35. **给响应增加字段永远兼容吗？**　采用封闭模式严格校验响应的旧客户端可能拒绝新字段，必须检查实际读者的行为。 [回看](#read-5-22)

**工作流、恢复与重放**

36. **画出 BPMN 流程图就能保证扣款正确吗？**　图规定工作顺序，执行中断后的恢复和外部重复调用还需要单独处理。 [回看](#read-5-23)
37. **框架能重放就保证银行卡不会重复扣款吗？**　外部网关也必须识别同一笔付款。尤其要处理网关成功而本地尚未记下结果的间隙。 [回看](#read-5-24)
38. **重试时每次生成一个新编号更安全吗？**　同一笔业务重试应保持同一标识，换新编号会让接收端把它当成另一笔付款。 [回看](#read-5-24)
39. **两行调用顺序互换为什么也可能出错？**　已有历史按旧顺序保存，重新执行的操作无法再一一对应原来的结果。 [回看](#read-5-24)

**消息与 Actor**

40. **异步发送意味着业务已经完成吗？**　代理接收消息和下游处理成功发生在两个不同阶段。 [回看](#read-5-25)
41. **队列只给一个消费者，就保证只执行一次吗？**　一次分发选一个接收者和失败后会不会再次投递是两个问题。 [回看](#read-5-26)
42. **代理落盘就能用它恢复任意历史状态吗？**　还要检查消费后是否删除以及保存多久。恢复所需事件若已过期，就无法从头重放。 [回看](#read-5-26)
43. **一个 actor 一次处理一条消息，整个系统就只能串行工作吗？**　不同参与者可由框架独立调度，单个参与者的处理次序不等于全局次序。 [回看](#read-5-27)
44. **把编码方案选成 Protobuf 就能以后随便改吗？**　仍须维护字段号、类型范围与未知字段，还要核实实际客户端是否保留了这些信息。 [回看](#read-5-28)

## 六、一句话总结 {#takeaway}

让新旧读写者交叉测试，再检查一次完整的读改写。
