# 深入理解 AI Agent
<div class="ab-book"><div><div class="ab-kicker">李博杰 著　 /　 中文版 3.0</div><h2>设计原理与工程实践</h2><p>客服答应下个月减免费用，助手该在什么时候告诉用户，事情已经办好了？从这张账单出发，读懂智能体怎样决策、行动和核对结果。</p><a class="ab-start" href="./intro/">从前言开始读　→</a></div><img src="./loop.svg" alt="智能体根据环境观测选择动作，再接收新的反馈" width="216" height="174"></div>

<div class="ab-totals"><span><b>10</b> 章正文</span><span><b>115</b> 幅插图</span><span><b>111</b> 个实验</span><span><b>96</b> 道思考题</span></div>

## 起点与全书地图 {#part-1}

<div class="ab-list">
<div><a class="ab-entry" href="./intro/"><span>前言</span><div><strong>本书的使命与阅读路线</strong><small>从一张电话账单看助手要替人办好哪些事。</small></div></a><div class="ab-jump"><a href="./intro/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./ch1/"><span>01</span><div><strong>AI Agent 入门</strong><small>模型怎样观察环境、调用工具，再根据结果决定下一步？</small></div></a><div class="ab-jump"><a href="./ch1/#questions">10 题</a><a href="./ch1/#review">梳理</a></div></div>
</div>

## 构建能完成任务的智能体 {#part-2}

<div class="ab-list">
<div><a class="ab-entry" href="./ch2/"><span>02</span><div><strong>上下文工程</strong><small>哪些信息要放进这一轮请求，哪些可以等到需要时再取？</small></div></a><div class="ab-jump"><a href="./ch2/#questions">9 题</a><a href="./ch2/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./ch3/"><span>03</span><div><strong>用户记忆和知识库</strong><small>隔了几周，助手如何找到上次的约定和这次适用的政策？</small></div></a><div class="ab-jump"><a href="./ch3/#questions">9 题</a><a href="./ch3/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./ch4/"><span>04</span><div><strong>工具</strong><small>一封邮件，从查找到发送，怎样界定工具的能力和权限？</small></div></a><div class="ab-jump"><a href="./ch4/#questions">4 题</a><a href="./ch4/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./ch5/"><span>05</span><div><strong>Coding Agent 与通用 Agent</strong><small>从搜索、修改、测试，到让代码成为完成各类任务的工具。</small></div></a><div class="ab-jump"><a href="./ch5/#questions">9 题</a><a href="./ch5/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./ch6/"><span>06</span><div><strong>交互：观测与动作空间的扩展</strong><small>用户插话、收到新邮件或屏幕变化时，助手如何接着工作？</small></div></a><div class="ab-jump"><a href="./ch6/#questions">14 题</a><a href="./ch6/#review">梳理</a></div></div>
</div>

## 评估与改进 {#part-3}

<div class="ab-list">
<div><a class="ab-entry" href="./ch7/"><span>07</span><div><strong>Agent 的评估</strong><small>一次成功能说明什么？怎样定位失败、比较成本并验证改动？</small></div></a><div class="ab-jump"><a href="./ch7/#questions">10 题</a><a href="./ch7/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./ch8/"><span>08</span><div><strong>模型后训练</strong><small>示范、探索与奖励，分别怎样改变模型下一次的选择？</small></div></a><div class="ab-jump"><a href="./ch8/#questions">13 题</a><a href="./ch8/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./ch9/"><span>09</span><div><strong>Agent 的持续进化</strong><small>把运行经验写入知识、指令、程序或参数，如何检验效果？</small></div></a><div class="ab-jump"><a href="./ch9/#questions">7 题</a><a href="./ch9/#review">梳理</a></div></div>
</div>

## 协作与展望 {#part-4}

<div class="ab-list">
<div><a class="ab-entry" href="./ch10/"><span>10</span><div><strong>多 Agent 协作</strong><small>如何划分任务、交接证据、解决冲突，并判断何时可以停？</small></div></a><div class="ab-jump"><a href="./ch10/#questions">11 题</a><a href="./ch10/#review">梳理</a></div></div>
<div><a class="ab-entry" href="./afterword/"><span>后记</span><div><strong>回到 Agent = LLM + 上下文 + 工具</strong><small>回到账单案例，重看实时交互、持续学习和本版更新。</small></div></a><div class="ab-jump"><a href="./afterword/#review">梳理</a></div></div>
</div>

## 版本与来源 {#credits}

《深入理解 AI Agent：设计原理与工程实践》由李博杰撰写，本站采用 [原书仓库](https://github.com/bojieli/ai-agent-book) 的 [中文 3.0 版书稿](https://github.com/bojieli/ai-agent-book/tree/2531d2b58129fb6d625ddcb6f924e068b8fcd076/book)，随书提供 [Apache License 2.0 全文](./license.txt)。

本站调整了排版、矢量图配色和图文索引，将[配套参考答案](https://github.com/bojieli/ai-agent-book/blob/2531d2b58129fb6d625ddcb6f924e068b8fcd076/book/reference-answers.md)放在对应思考题下。原书注明，参考答案由 AI 生成，经人工略作审校。各篇末尾的「章节梳理」由本站另行整理。

---

本节页面：

- [前言](/design-notes/agent/intro/)
- [第 1 章 · AI Agent 入门](/design-notes/agent/ch1/)
- [第 2 章 · 上下文工程](/design-notes/agent/ch2/)
- [第 3 章 · 用户记忆和知识库](/design-notes/agent/ch3/)
- [第 4 章 · 工具](/design-notes/agent/ch4/)
- [第 5 章 · Coding Agent 与通用 Agent](/design-notes/agent/ch5/)
- [第 6 章 · 交互：观测与动作空间的扩展](/design-notes/agent/ch6/)
- [第 7 章 · Agent 的评估](/design-notes/agent/ch7/)
- [第 8 章 · 模型后训练](/design-notes/agent/ch8/)
- [第 9 章 · Agent 的持续进化](/design-notes/agent/ch9/)
- [第 10 章 · 多 Agent 协作](/design-notes/agent/ch10/)
- [后记：回到 Agent = LLM + 上下文 + 工具](/design-notes/agent/afterword/)
