# 第 5 章 · 编码与演化

> 新版本多写了一个字段，为什么旧服务只改了姓名，却把新字段弄丢了？
---

[阅读第 5 章全文 ↗](https://ddia.vonng.com/ch5/)　[原文 Markdown](https://ddia.vonng.com/ch5/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)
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


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>编码</strong>　把内存中的结构转换成可存储或传输的字节。</li>
<li><strong>向后兼容</strong>　新程序能够读取旧程序写出的数据。</li>
<li><strong>向前兼容</strong>　旧程序能够读取新程序写出的数据。</li>
<li><strong>字段标签</strong>　Protocol Buffers 用来在字节流里识别字段的数字编号。</li>
<li><strong>模式解析</strong>　Avro 按写入时和读取时的两份模式，把旧值映射到读者期望的字段。</li>
<li><strong>RPC</strong>　一个程序请求另一进程执行操作，并等待或异步接收结果。</li>
<li><strong>持久化执行</strong>　保存工作流的进度，使程序重启后能够接着推进。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

一次升级常常要让不同版本共存。能成功解码只是第一关，旧程序读完再写回时，还要保留自己看不懂的信息。把数据从写入者一路跟到最终读取者，才能看全兼容性要求。

## 三、按原文顺序梳理的 16 个知识点 {#study-points}

### 从格式看版本变化

[回看原文 · 编码数据的格式](https://ddia.vonng.com/ch5/#sec_encoding_formats)
{.study-source}

1. *核心* **滚动升级**　不同实例不会在同一瞬间完成升级，一段时间内两种方向的数据交换都可能出现。
2. *背景* **语言专属格式**　使用方便，却常把存储数据的寿命绑在特定语言、类定义或运行库上。
3. *支撑* **文本格式**　跨语言交换时要检查大整数精度、二进制字段和缺省值的解释。
4. *支撑* **JSON Schema**　可以限定字段类型和必填项，兼容策略仍需要生产者与消费者共同遵守。

### 两种二进制格式

[回看原文 · Protocol Buffers](https://ddia.vonng.com/ch5/#sec_encoding_protobuf)
{.study-source}

5. *核心* **编号的稳定性**　修改字段名称时保留原有编号，删除字段后不要让其编号指向新含义。
6. *支撑* **跳过未知字段**　编码里提供识别值边界所需的信息，旧读者才能跨过陌生字段。
7. *支撑* **Avro 的取舍**　数据中省去逐字段标签，读取时必须找得到与该记录匹配的写入者模式。
8. *支撑* **默认值的方向**　读取模式中新增的字段在旧记录里不存在，读者需要有填充值的办法。
9. *支撑* **模式的来源**　批量文件可在文件头保存模式，逐条存储时可用模式编号关联注册表。

### 数据跨过哪些边界

[回看原文 · 数据流的模式](https://ddia.vonng.com/ch5/#sec_encoding_dataflow)
{.study-source}

10. *核心* **数据库**　旧数据可能比产生它的程序活得更久，迁移时要考虑历史记录。
11. *核心* **读改写**　旧服务能忽略新字段，重新编码时却可能丢掉它，尤其要检查对象转换过程。
12. *支撑* **远程调用**　请求超时后，调用者不一定知道远端是否已执行，重试要考虑重复效果。
13. *背景* **服务发现**　服务名与实际运行实例之间需要映射，实例上线和退出会使映射变化。
14. *支撑* **持久化工作流**　恢复进度可以减少手工补偿，外部动作仍需考虑重试。
15. *支撑* **消息传递**　代理能让发送与接收错开时间，旧消息也就可能落到新版消费者手中。
16. *背景* **Actor**　各参与者靠消息协作，跨机器时同样得约定消息格式与版本。

## 四、逻辑关系 {#relations}

- 服务滚动升级 `--因果-->` 新旧读写者暂时共存
- 消息可以积压或重放 `--因果-->` 消费者需要理解历史版本
- 新程序读历史数据 `--对比-->` 旧程序读新数据

## 五、易混淆点 {#mixups}

**改字段名和改编号一样吗？**　在 Protobuf 二进制格式里，字段编号承担识别作用，使用字段名的 JSON 接口还要单独检查。

**能读就是兼容吗？**　还要看修改、转发、写回之后，其他读者依赖的信息是否完整。

**本地函数和 RPC 的超时有何不同？**　RPC 可能已经在远端完成，丢失的是返回消息，不能据此断言操作失败。

## 六、一句话总结 {#takeaway}

让新旧读写者交叉测试，再检查一次完整的读改写。
