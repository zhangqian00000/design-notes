# 第 14 章 · 做正确的事情

> 推荐系统决定了用户能看见什么，还能用点击率来证明它猜得准吗？
---

[阅读第 14 章全文 ↗](https://ddia.vonng.com/ch14/)　[原文 Markdown](https://ddia.vonng.com/ch14/index.md)　[章节主旨](#main-idea)　[易混点](#mixups)
{.ddia-links}

<details class="recall">
  <summary>原文目录 · 14 个小节</summary>
  <div><p><strong><a href="https://ddia.vonng.com/ch14/#id369">预测分析</a></strong></p>
<p><a href="https://ddia.vonng.com/ch14/#id370">偏见与歧视</a>　·　<a href="https://ddia.vonng.com/ch14/#id371">责任与问责</a>　·　<a href="https://ddia.vonng.com/ch14/#id372">反馈循环</a></p>
<p><strong><a href="https://ddia.vonng.com/ch14/#id373">隐私与追踪</a></strong></p>
<p><a href="https://ddia.vonng.com/ch14/#id374">监视</a>　·　<a href="https://ddia.vonng.com/ch14/#id375">同意与选择自由</a>　·　<a href="https://ddia.vonng.com/ch14/#id457">隐私与数据使用</a>　·　<a href="https://ddia.vonng.com/ch14/#id376">数据资产与权力</a>　·　<a href="https://ddia.vonng.com/ch14/#id377">回顾工业革命</a>　·　<a href="https://ddia.vonng.com/ch14/#sec_future_legislation">立法与自律</a></p>
<p><strong><a href="https://ddia.vonng.com/ch14/#id594">总结</a></strong></p>
<p><a href="https://ddia.vonng.com/ch14/#%E8%84%9A%E6%B3%A8">脚注</a>　·　<a href="https://ddia.vonng.com/ch14/#references">参考文献</a></p>
</div>
</details>


## 一、术语速查 {#review}

<details class="recall">
  <summary>展开 7 个术语</summary>
  <div><ul>
<li><strong>预测分析</strong>　根据过去的数据推测未来结果，例如估计一笔贷款的违约风险。</li>
<li><strong>偏见</strong>　数据、规则或判断系统性地偏向某些人或情况。</li>
<li><strong>代理变量</strong>　与某个特征相关、可能间接透露该特征的其他信息。</li>
<li><strong>问责</strong>　决定造成后果时，可以查清谁需要说明原因并负责纠正。</li>
<li><strong>反馈循环</strong>　模型改变了现实，改变后的现实又成为下一轮模型的输入。</li>
<li><strong>隐私</strong>　人们希望有关自己的信息在合适的范围和情境中被使用。</li>
<li><strong>数据最小化</strong>　围绕明确目的，仅收集和处理实现该目的所必要的数据。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

预测结果会影响人的机会，也会决定系统下一次能收集到哪些数据。评价系统要看错误由谁承担、当事人能否申诉，还要问收集的数据后来怎样被使用。工程师在选择保留哪些信息时，已经参与了这些决定。

## 三、按原文顺序梳理的 15 个知识点 {#study-points}

### 预测会不会改变未来的数据

[回看原文 · 预测分析](https://ddia.vonng.com/ch14/#id369)
{.study-source}

1. *核心* **从群体到个人**　群体中观察到的规律不能确定某个具体的人会做什么。
2. *支撑* **历史偏差**　用过去的决定训练模型，过去的不公平可能随数据一起保留下来。
3. *支撑* **间接识别**　移除一个敏感字段，其他相关信息仍可能让模型作出类似区分。
4. *支撑* **错误的代价**　同样的预测错误，落在贷款、保险和内容推荐上，对个人的影响很不一样。
5. *核心* **申诉途径**　当事人需要有机会解释特殊情况、更正错误，并让有权改变决定的人复核。
6. *背景* **推荐反馈**　用户只能从已展示的内容中选择，点击记录也受此前排序的影响。

### 数据从哪里来，又流向哪里

[回看原文 · 隐私与追踪](https://ddia.vonng.com/ch14/#id373)
{.study-source}

7. *核心* **看见收集者**　把一次数据收集放回真实场景，问清楚谁在观察谁、能观察多久。
8. *支撑* **同意的条件**　离开一项服务代价很高时，接受条款难以说明用户认同所有后续用途。
9. *支撑* **使用情境**　愿意向某群人分享一件事，不代表愿意让其他组织拿它作另一种判断。
10. *支撑* **权力差异**　收集者能利用许多人的长期记录形成判断，被观察的人却很难了解或纠正这些判断。

### 从工业革命回看技术选择

[回看原文 · 回顾工业革命](https://ddia.vonng.com/ch14/#id377)
{.study-source}

11. *核心* **收益与代价**　技术提高生产能力的同时，代价可能落在难以影响决策的人身上。
12. *背景* **制度变化**　工业发展伴随的劳动与公共利益问题也推动了社会规则的调整。

### 立法以外的工程责任

[回看原文 · 立法与自律](https://ddia.vonng.com/ch14/#sec_future_legislation)
{.study-source}

13. *核心* **目的限制**　开始收集前先说清用途，后续处理也要检查是否与最初目的相容。
14. *支撑* **必要范围**　一项功能只需部分信息，技术上能保留更多也不能说明收集更多就合理。
15. *支撑* **职业判断**　工程人员知道系统能做什么，也能在设计阶段提出对受影响者的顾虑。

## 四、逻辑关系 {#relations}

- 推荐改变用户能看见的选项 `--因果-->` 下一批点击数据受到此前推荐影响
- 数据被转用于另一个情境 `--因果-->` 最初的分享意愿无法说明新用途也被接受
- 系统整体的准确率 `--对比-->` 不同人群承担错误的代价

## 五、易混淆点 {#mixups}

**预测准确率高就一定公平吗？**　总体数字无法说明哪些人承担了更多错误，以及一次错误会造成多大损失。

**删掉敏感字段就能消除歧视吗？**　历史决策和相关特征仍可能保留原有偏差。

**用户公开过信息就不再关心隐私吗？**　分享对象、使用目的和传播范围都会影响当事人的判断。

## 六、一句话总结 {#takeaway}

做出自动化决定之前，先想清谁承担错误、谁能纠正错误。
