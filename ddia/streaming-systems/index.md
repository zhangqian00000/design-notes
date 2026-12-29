# 第 13 章 · 流式系统的哲学

> 数据库只扣款一次，用户点了重试，为什么仍可能发生两次转账？
---

[阅读第 13 章全文 ↗](https://ddia.vonng.com/ch13/)　[原文 Markdown](https://ddia.vonng.com/ch13/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 54 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch13/#sec_future_integration">数据集成</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#id442">通过衍生数据组合专用工具</a>　·　<a href="https://ddia.vonng.com/ch13/#id443">理解数据流</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_derived_vs_transactions">衍生数据与分布式事务</a>　·　<a href="https://ddia.vonng.com/ch13/#id335">全序的局限</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_capture_causality">排序事件以捕获因果关系</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_batch_streaming">批处理与流处理</a>　·　<a href="https://ddia.vonng.com/ch13/#id446">维护衍生状态</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_reprocessing">为应用演化而重新处理数据</a>　·　<a href="https://ddia.vonng.com/ch13/#id338">统一批处理与流处理</a></p>
<p><strong><a href="https://ddia.vonng.com/ch13/#sec_future_unbundling">分拆数据库</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#id447">组合使用数据存储技术</a>　·　<a href="https://ddia.vonng.com/ch13/#id340">创建索引</a>　·　<a href="https://ddia.vonng.com/ch13/#id341">一切的元数据库</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_unbundling_favor">让分拆行得通</a>　·　<a href="https://ddia.vonng.com/ch13/#id448">分拆式系统与集成式系统</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_dataflow">围绕数据流设计应用</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_dataflow_derivation">应用代码作为衍生函数</a>　·　<a href="https://ddia.vonng.com/ch13/#id344">分离应用代码与状态</a>　·　<a href="https://ddia.vonng.com/ch13/#id450">数据流：状态变更与应用代码的相互作用</a>　·　<a href="https://ddia.vonng.com/ch13/#id345">流处理器与服务</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_observing">观察衍生状态</a>　·　<a href="https://ddia.vonng.com/ch13/#id451">物化视图与缓存</a>　·　<a href="https://ddia.vonng.com/ch13/#id347">有状态、可离线的客户端</a>　·　<a href="https://ddia.vonng.com/ch13/#id348">将状态变更推送给客户端</a>　·　<a href="https://ddia.vonng.com/ch13/#id349">端到端事件流</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_read_events">读也是事件</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_unbundled_multi_shard">多分片数据处理</a></p>
<p><strong><a href="https://ddia.vonng.com/ch13/#sec_future_correctness">追求正确性</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#sec_future_end_to_end">数据库的端到端原则</a>　·　<a href="https://ddia.vonng.com/ch13/#id353">恰好一次执行操作</a>　·　<a href="https://ddia.vonng.com/ch13/#id354">抑制重复</a>　·　<a href="https://ddia.vonng.com/ch13/#%E4%BE%8B-13-1-%E4%BB%8E%E4%B8%80%E4%B8%AA%E8%B4%A6%E6%88%B7%E5%90%91%E5%8F%A6%E4%B8%80%E4%B8%AA%E8%B4%A6%E6%88%B7%E9%9D%9E%E5%B9%82%E7%AD%89%E5%9C%B0%E8%BD%AC%E8%B4%A6">例 13-1. 从一个账户向另一个账户非幂等地转账</a>　·　<a href="https://ddia.vonng.com/ch13/#id355">唯一标识请求</a>　·　<a href="https://ddia.vonng.com/ch13/#%E4%BE%8B-13-2-%E4%BD%BF%E7%94%A8%E5%94%AF%E4%B8%80-id-%E6%8A%91%E5%88%B6%E9%87%8D%E5%A4%8D%E8%AF%B7%E6%B1%82">例 13-2. 使用唯一 ID 抑制重复请求</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_e2e_argument">端到端原则</a>　·　<a href="https://ddia.vonng.com/ch13/#id357">在数据系统中应用端到端思维</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_constraints">强制约束</a>　·　<a href="https://ddia.vonng.com/ch13/#id452">唯一性约束需要共识</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_uniqueness_log">基于日志的消息传递中的唯一性</a>　·　<a href="https://ddia.vonng.com/ch13/#id360">多分片请求处理</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_integrity">及时性与完整性</a>　·　<a href="https://ddia.vonng.com/ch13/#id453">数据流系统的正确性</a>　·　<a href="https://ddia.vonng.com/ch13/#id362">宽松解释约束</a>　·　<a href="https://ddia.vonng.com/ch13/#id454">避免协调的数据系统</a>　·　<a href="https://ddia.vonng.com/ch13/#sec_future_verification">信任但验证</a>　·　<a href="https://ddia.vonng.com/ch13/#id455">面对软件缺陷时维护完整性</a>　·　<a href="https://ddia.vonng.com/ch13/#id364">不要盲信承诺</a>　·　<a href="https://ddia.vonng.com/ch13/#id365">为可审计性而设计</a>　·　<a href="https://ddia.vonng.com/ch13/#id456">再谈端到端原则</a>　·　<a href="https://ddia.vonng.com/ch13/#id366">可审计数据系统的工具</a></p>
<p><strong><a href="https://ddia.vonng.com/ch13/#id367">本章小结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch13/#%E8%84%9A%E6%B3%A8">脚注</a>　·　<a href="https://ddia.vonng.com/ch13/#references">参考文献</a></p>
</div>
</details>


<details class="recall">
  <summary>图表与示例 · 2 项</summary>
  <div><p class="ddia-figlinks"><a href="https://ddia.vonng.com/ch13/#fig_future_write_read_paths">图 13-1</a>　<a href="https://ddia.vonng.com/ch13/#fig_future_multi_shard">图 13-2</a></p>
</div>
</details>


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>记录系统</strong>　多个系统出现分歧时，以它保存的事实为准。</li>
<li><strong>衍生数据</strong>　能按规则从其他数据计算出来的索引、统计或视图。</li>
<li><strong>因果顺序</strong>　一个事件依赖另一个事件时，先处理它所依赖的事件。</li>
<li><strong>物化视图</strong>　提前算好并保存的查询结果，底层数据变化时随之更新。</li>
<li><strong>请求标识符</strong>　给一次业务意图分配的编号，重试同一操作时继续使用。</li>
<li><strong>完整性</strong>　数据符合应当始终成立的规则，没有丢失或意外重复。</li>
<li><strong>可审计性</strong>　保留足够的证据，让人能独立核对结果是怎样得到的。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

数据库能让一笔事务原子提交，但客户端重试可能发起第二笔完全合法的事务。要保护用户的一次操作，得让它的身份从发起端传到最终生效的位置。沿着同一条数据流，还可以检查衍生结果能否重建、核对和纠错。

## 三、按原文顺序梳理的 20 个知识点 {#study-points}

### 多个系统听谁的

[回看原文 · 数据集成](https://ddia.vonng.com/ch13/#sec_future_integration)
{.study-source}

1. *核心* **明确来源**　为每类事实指定权威写入位置，让搜索、统计等系统从它接收变更。
2. *支撑* **异步传播**　下游短暂故障时上游可以继续接收更新，读者也可能暂时看到旧结果。
3. *支撑* **事件排序**　跨多个来源建立全序代价很高，先找出哪些操作确实依赖彼此。
4. *支撑* **重新处理**　保留输入后，可以用新规则重建视图，并在核对完成后切换读取。

### 把数据库内部的工作拆开

[回看原文 · 分拆数据库](https://ddia.vonng.com/ch13/#sec_future_unbundling)
{.study-source}

5. *核心* **建索引**　先处理已有数据，再跟进持续到来的写入，与在外部建立新视图有相似之处。
6. *支撑* **组件边界**　把存储、索引和处理逻辑分开后，系统之间需要约定怎样传递变更。
7. *支撑* **应用状态**　将计算逻辑与可恢复的状态分离，便于重新部署处理代码。

### 让变更抵达用户

[回看原文 · 观察衍生状态](https://ddia.vonng.com/ch13/#sec_future_observing)
{.study-source}

8. *核心* **视图与缓存**　维护视图会主动传播变化，按需缓存则要解决何时失效、怎样重新填充。
9. *背景* **离线客户端**　设备可以保留一份本地状态，连接恢复后再接收变更。
10. *支撑* **读取请求**　把读请求也作为事件输入，可以在同一条数据流里安排读取与更新的顺序。

### 谁能认出第二次转账

[回看原文 · 追求正确性](https://ddia.vonng.com/ch13/#sec_future_correctness)
{.study-source}

11. *核心* **响应丢失**　事务提交成功后连接断开，调用者仍不知道钱是否已经转出。
12. *核心* **端到端去重**　客户端重试沿用同一个编号，处理端把去重记录和实际转账放进同一原子操作。
13. *支撑* **边界检查**　只在某一段链路去重，挡不住重复请求从更早的位置重新进入。

### 什么时候必须等一个决定

[回看原文 · 强制约束](https://ddia.vonng.com/ch13/#sec_future_constraints)
{.study-source}

14. *核心* **唯一性**　两个申请者争用同一名称时，需要对谁先占用作出共同决定。
15. *支撑* **按键排序**　把同一名称的请求送到同一日志分片，可按分片顺序处理冲突。
16. *支撑* **跨分片约束**　一项操作同时涉及多个独立分片时，单个分片的顺序无法决定所有约束。

### 结果晚到和结果出错

[回看原文 · 及时性与完整性](https://ddia.vonng.com/ch13/#sec_future_integrity)
{.study-source}

17. *核心* **及时性**　数据已经提交，某个视图稍后才能反映它，这段延迟影响用户何时看见结果。
18. *支撑* **延后检查**　允许事后纠正的业务可以先接收请求，再处理违反约束的情况。

### 怎样知道结果可信

[回看原文 · 信任但验证](https://ddia.vonng.com/ch13/#sec_future_verification)
{.study-source}

19. *核心* **独立核对**　根据输入历史重新计算，并与保存的结果比较，有机会发现长期未暴露的错误。
20. *支撑* **保留证据**　保留变更经过比只保留最终数值更有利于定位哪一步出错。

## 四、逻辑关系 {#relations}

- 提交已经成功但响应丢失 `--因果-->` 客户端可能发起重复操作
- 保留权威输入及转换规则 `--因果-->` 发生错误后可以重新计算并比对结果
- 视图迟迟没更新 `--对比-->` 权威记录本身有误

## 五、易混淆点 {#mixups}

**同样的金额和收款人能用来去重吗？**　用户可能有意连续转两笔相同金额，需要用请求编号区分两次意图。

**读到旧余额就代表钱丢了吗？**　先区分视图尚未追上与转账记录真的缺失，后者涉及完整性。

**异步检查适用于所有约束吗？**　越难撤销、越不能接受事后补偿的决定，越需要在确认之前完成检查。

## 六、一句话总结 {#takeaway}

沿用户操作追踪到最终结果，再用独立证据核对整条路径。
