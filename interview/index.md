# 面经八股
先用 30 秒回答，再点开题目核对。遇到追问，试着从项目里找一个具体例子。

## 后端基础

<details class="recall">
  <summary>Python · async 和 await 为什么能提高并发？</summary>
  <div><p>协程等待尚未完成的异步操作时，可以把执行权交还给事件循环。等待模型返回的这段时间，服务还能处理其他请求。</p>
<p><strong>追问</strong>　在 FastAPI 异步路由中调用同步阻塞函数会怎样？</p>
<p>如果它阻塞事件循环线程，同一循环里的其他协程也会被拖慢。优先使用异步客户端，阻塞式 I/O 可以交给有并发上限的线程池。</p>
<p><a href="/design-notes/projects/devsupport/">结合客服系统分析响应延迟</a></p>
</div>
</details>


<details class="recall">
  <summary>Go · 两个 goroutine 并行检索，用户退出了怎么办？</summary>
  <div><p>把请求的 context 传给两个检索任务以及下游客户端。请求取消时，任务通过 ctx.Done() 感知取消，停止等待或计算并释放资源。</p>
<p><strong>追问</strong>　调用 cancel() 后，两个任务一定立即退出吗？</p>
<p>取消是协作式的。下游如果不检查取消信号，仍可能继续运行。发送结果到通道时也要能响应取消，避免接收方退出后永久阻塞。</p>
<p><a href="/design-notes/projects/interview/">看面试助手的双路检索</a></p>
</div>
</details>


<details class="recall">
  <summary>数据库 · 连接池满了，直接调大上限行不行？</summary>
  <div><p>先看取连接等待时长、活跃连接数和事务时长。如果业务在事务中等待外部模型，优先缩短连接占用时间。盲目扩池可能把压力转移到数据库。</p>
<p><strong>追问</strong>　4 个进程，每个进程的连接上限为 10，一共多少？</p>
<p>每个进程独立建池、没有额外溢出时，最多 40 条。还要为其他服务、后台任务和维护操作留余量。</p>
<p><a href="/design-notes/projects/oncall/">看连接池告警排查流程</a></p>
</div>
</details>


## 项目与系统设计

<details class="recall">
  <summary>分布式系统 · 接口超时重试，如何避免重复创建工单？</summary>
  <div><p>同一次操作重试时复用请求 ID，数据库给用户 ID 和请求 ID 增加联合唯一约束。相同参数重复提交返回原结果，同一个 ID 对应不同参数时拒绝。</p>
<p><strong>追问</strong>　工单只写入一次，通知也一定只发送一次吗？</p>
<p>通知可能在发送成功后、确认之前被重投。可以用事务消息表保存待发事件，再由下游按事件 ID 去重。</p>
<p><a href="/design-notes/ddia/transactions/">看事务与幂等的故障实验</a></p>
</div>
</details>


<details class="recall">
  <summary>AI Agent · 已有全文搜索，为什么还要 RAG？</summary>
  <div><p>全文检索可以找到相关文档。RAG 在召回之后把证据交给模型，按用户问题组织答案并给出出处。查明确的错误码时，精确查询可能更直接。</p>
<p><strong>追问</strong>　怎么知道是检索出了问题，还是模型答错了？</p>
<p>先看标注的手册是否进入前 K 条，再检查有效片段是否进入上下文，最后核对回答与引用是否一致。三步分别定位召回、上下文处理和生成问题。</p>
<p><a href="/design-notes/projects/oncall/">看运维知识库的评测设计</a></p>
</div>
</details>


<details class="recall">
  <summary>性能优化 · 工具描述减少 85%，费用也减少 85% 吗？</summary>
  <div><p>不一定。假设原来工具描述占输入的 20%，这一部分减少 85%，其余输入不变，总输入只减少 17%。</p>
<p><strong>追问</strong>　还要看哪些成本？</p>
<p>要统计额外的工具选择轮次、输出 Token、缓存计费及任务成功率。比较同一批任务的每次成功成本更有意义。</p>
<p><a href="/design-notes/projects/mewcode/">看 Mewcode 的上下文管理</a></p>
</div>
</details>


## 面经与错题


<p>复盘时可以按这个顺序回忆：面试官问了什么、自己卡在哪里、下次怎么用项目经历回答。</p>
