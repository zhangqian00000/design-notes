# 第 14 章 · 做正确的事情

> 推荐系统决定了用户能看见什么，还能用点击率来证明它猜得准吗？
---

[中文原文](https://ddia.vonng.com/ch14/) [章节主旨](#main-idea) [易混点](#mixups)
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


**阅读说明**　每组知识点上方可回到对应原文。核心、支撑、背景表示复习优先级。

## 一、术语、人物与事件 {#review}

共 125 组词条。展开主题查词，点击词条后的「详解」回到本页对应小节。

<details class="recall">
  <summary>预测的目的与代价 · 19 组</summary>
  <div><ul>
<li><strong>Vinay·Uday·Prabhu</strong>　与 Abeba Birhane 合写了章首所引的 2020 年文章，反思大规模训练数据的代价。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>Abeba·Birhane</strong>　章首引文的共同作者，提醒读者现实中的不公也会进入训练材料。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>皮洛士式胜利</strong>　代价大到让人怀疑是否值得的胜利，这里用来追问扩充数据集的代价。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>计算机视觉</strong>　让计算机分析图像等视觉信息的研究领域。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>AI</strong>　人工智能，本章着重讨论通过数据学习并作出预测的系统。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>伦理</strong>　如何判断一种做法是否合宜、会怎样影响他人。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>人的尊严</strong>　把每个人当作应受尊重、有自己的需要和选择的人。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>ACM《伦理与职业行为准则》</strong>　为计算从业者面对职业选择时提供指导的一份准则。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>非预期后果</strong>　原本没有打算造成，却随系统使用实际发生的影响。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>相关各方</strong>　参与决策或受到决策影响的人和组织。 <a href="/design-notes/ddia/ethics/#read-14-0">详解</a></li>
<li><strong>预测分析</strong>　用已有记录估计将来可能出现的结果。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>自动化决策</strong>　根据数据和规则，让程序作出批准、拒绝等选择。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>再犯风险</strong>　估计曾被定罪的人未来再次犯罪的可能性。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>贷款违约</strong>　借款人没有按约定履行还款义务。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>保险索赔</strong>　被保险人因约定情形向保险方申请赔付。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>风险标签</strong>　依据某些资料把人或交易划为不同风险等级。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>算法监狱</strong>　一个人因反复被系统拒绝，生活中许多重要机会都被封住的处境。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>无罪推定</strong>　在罪名得到证明前，不能把一个人当作已被定罪。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
<li><strong>申诉</strong>　让受到决定影响的人有机会指出错误、要求重新审查。 <a href="/design-notes/ddia/ethics/#read-14-1">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>偏见、责任与问责 · 25 组</summary>
  <div><ul>
<li><strong>偏见</strong>　对某些人或群体形成的系统性倾向，可能存在于个人判断和制度之中。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>歧视</strong>　因群体特征等原因让人受到不公平的区别对待。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>制度性偏见</strong>　长期做法沉淀到制度中，即使没有人明说也会延续的不公平。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>训练数据</strong>　供模型寻找模式、学习预测规则的样本。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>机器学习</strong>　从过去的样本归纳规则，再用于新情况。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>相关性</strong>　两个特征往往一起出现或变化，原因还需要另外判断。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>反歧视法</strong>　限制依据某些个人特征区别对待他人的法律，不同地方的规定有差异。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>受保护特征</strong>　受到相应反歧视规则保护的个人属性，例如族裔、性别或信仰。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>间接指标</strong>　表面上记录另一件事，却能透露某种敏感属性的信息。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>邮政编码</strong>　按地理区域划分的地址信息，在本章例子中可能间接反映居住者的族裔。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>IP地址</strong>　网络通信使用的地址，在特定环境下也可能透露所在地区。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>外推</strong>　从已经见过的情况推测尚未发生或未见过的情况。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>道德想象力</strong>　设想比既有做法更公平的未来，并判断应该如何改变。 <a href="/design-notes/ddia/ethics/#read-14-2">详解</a></li>
<li><strong>责任</strong>　对自己参与的决定及其后果负有义务。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>问责</strong>　决定受到质疑时，能找到需要解释、回应并承担后果的人或机构。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>救济</strong>　当事人受损后有渠道争取纠正或补救。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>司法审查</strong>　本章用法官要求说明决策经过的场景，讨论自动化决定能否受审视。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>信用评级机构</strong>　汇集借贷等资料并参与评估信用的组织。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>信用评分</strong>　用一个分数概括与信用有关的资料。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>透明度</strong>　受到决定影响的人能在多大程度上了解依据和判断过程。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>刻板印象</strong>　把某类人身上常见或想象中的特点直接套到一个人身上。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>社会经济阶层</strong>　与经济状况、社会位置等有关的群体划分。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>概率分布</strong>　描述不同结果各有多大可能的一种统计表示。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>平均预期寿命</strong>　关于一群人寿命的统计量，不能给出某个人确切的寿命。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
<li><strong>掠夺性经营</strong>　抓住处境困难者的弱点，向其推销可能进一步损害利益的产品。 <a href="/design-notes/ddia/ethics/#read-14-3">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>反馈循环与系统思维 · 8 组</summary>
  <div><ul>
<li><strong>推荐系统</strong>　根据以往信息推测用户可能感兴趣的内容，并决定展示什么。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
<li><strong>回音室</strong>　人反复接触已有立场相近的信息，很少看到其他观点。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
<li><strong>社会极化</strong>　群体之间的意见和立场越来越分离。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
<li><strong>反馈循环</strong>　一轮决定改变现实，改变后的现实又成为下一轮决定的输入。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
<li><strong>自我强化</strong>　某种变化通过后续作用继续扩大最初的差异。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
<li><strong>算法定价</strong>　让程序依据市场等信息调整价格。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
<li><strong>合谋</strong>　经营者之间的行为相互配合，削弱本应存在的竞争。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
<li><strong>系统思维</strong>　将程序、组织、使用者以及他们对结果的反应放在一起分析。 <a href="/design-notes/ddia/ethics/#read-14-4">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>行为追踪与监视 · 16 组</summary>
  <div><ul>
<li><strong>行为追踪</strong>　在用户完成其他任务时，同时记录点击、购买或浏览等活动。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>点击率</strong>　在展示的选项中，被点击的比例。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>共同购买记录</strong>　描述哪些商品经常由顾客一起买下的资料。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>A/B测试</strong>　把不同版本交给不同用户，观察行为差异。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>用户流程分析</strong>　查看用户依次完成哪些步骤，在哪些地方停下来。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>用户画像</strong>　汇总多种信息，对一个人的兴趣、行为和特征作出描述。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>广告主</strong>　出钱购买广告展示机会的组织或个人。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>监视</strong>　持续观察并记录人的活动，本章尤其关注观察者利用信息服务自身利益的情形。 <a href="/design-notes/ddia/ethics/#read-14-5">详解</a></li>
<li><strong>思想实验</strong>　改变一种说法或假设，观察原来容易忽略的问题。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
<li><strong>群体监视</strong>　能在大范围内持续观察许多人活动的做法。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
<li><strong>云端语音识别</strong>　通过联网服务分析设备采集的声音并识别语言。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
<li><strong>行踪信息</strong>　反映一个人在哪里出现过、怎样移动的记录。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
<li><strong>边缘化群体</strong>　在现有权力关系下更容易受到排除或伤害的人群。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
<li><strong>承保条件</strong>　保险机构决定是否提供保障时附加的要求。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
<li><strong>可穿戴设备</strong>　佩戴在身上的联网设备，例如智能手表与健身追踪器。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
<li><strong>推断信息</strong>　从原始观测中分析出来、用户未必直接提供的信息。 <a href="/design-notes/ddia/ethics/#read-14-6">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>同意和实际选择 · 11 组</summary>
  <div><ul>
<li><strong>同意</strong>　在了解情况并有选择余地时，对具体使用作出明确许可。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>服务条款</strong>　服务提供者提出的使用条件。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>隐私政策</strong>　说明收集哪些个人资料以及打算如何使用、保存等事项的文件。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>知情</strong>　当事人了解自己在允许谁做什么。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>衍生数据集</strong>　对已有资料进行组合、计算或推断后生成的数据。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>GDPR</strong>　欧盟《通用数据保护条例》，本节据此讨论有效同意等问题。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>撤回同意</strong>　当事人后来收回此前给出的许可。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>合法利益</strong>　原文举出的另一种个人数据处理依据，在特定条件下可涉及防范欺诈等目的。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>网络效应</strong>　使用同一个服务的人越多，它对其他使用者就可能越有价值。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>退出成本</strong>　停用一项服务时可能损失的交往、工作机会或其他利益。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
<li><strong>游戏化机制</strong>　采用游戏中的激励方式吸引使用者持续回来。 <a href="/design-notes/ddia/ethics/#read-14-7">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>隐私、数据资产与权力 · 16 组</summary>
  <div><ul>
<li><strong>隐私</strong>　本章把它解释为个人能决定在什么情境下向谁透露哪些信息、允许怎样使用。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>自主权</strong>　当事人可以依据自己的意愿作出选择。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>情境</strong>　同一条信息出现时所处的关系、场合和具体目的。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>广告定向</strong>　通过一组特征挑选会看到某则广告的人。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>重新识别</strong>　把原本没有直接标出姓名的资料重新关联到具体个人。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>可见性设置</strong>　控制其他用户可以看到哪些内容的选项。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>内部分析</strong>　服务方在自己的系统中对所持资料进行处理和推断。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>职业保密义务</strong>　医生、律师等受伦理和制度约束，对受托信息的使用负有责任。 <a href="/design-notes/ddia/ethics/#read-14-8">详解</a></li>
<li><strong>数据废气</strong>　把用户活动附带产生的记录比作本来会被丢掉的副产品。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
<li><strong>数据资产</strong>　能为持有者带来商业价值的信息。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
<li><strong>数据经纪商</strong>　购入、汇总、推断和转售个人资料的机构。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
<li><strong>用户注意力</strong>　原文用眼球数量指有多少人关注或使用服务。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
<li><strong>有毒资产</strong>　批评者用来形容既有价值又会带来长期风险的数据。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
<li><strong>数据泄露</strong>　资料流向原来无权取得它的人或机构。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
<li><strong>权力不对称</strong>　一方掌握另一方的大量情况，自己却很少受到对方审视。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
<li><strong>公民自由</strong>　人们在社会生活中应享有、不应被任意干预的自由。 <a href="/design-notes/ddia/ethics/#read-14-9">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>工业化、立法与自律 · 14 组</summary>
  <div><ul>
<li><strong>信息时代</strong>　互联网、数字存储、计算与自动化深刻改变社会生活的时期。 <a href="/design-notes/ddia/ethics/#read-14-10">详解</a></li>
<li><strong>工业革命</strong>　本节用来对照信息时代的历史进程，技术发展带来增长，也带来污染与劳动问题。 <a href="/design-notes/ddia/ethics/#read-14-10">详解</a></li>
<li><strong>劳动保护</strong>　通过安全要求和劳动规则降低工人承受的风险。 <a href="/design-notes/ddia/ethics/#read-14-10">详解</a></li>
<li><strong>童工</strong>　儿童被雇用劳动，本章特别提到危险而低薪的矿井工作。 <a href="/design-notes/ddia/ethics/#read-14-10">详解</a></li>
<li><strong>Bruce·Schneier</strong>　章中引用他把数据积累与工业污染相比较的观点。 <a href="/design-notes/ddia/ethics/#read-14-10">详解</a></li>
<li><strong>污染类比</strong>　用生产带来的长期环境代价，说明信息系统持续产生资料也需要管理和处置。 <a href="/design-notes/ddia/ethics/#read-14-10">详解</a></li>
<li><strong>数据保护法</strong>　对个人资料如何取得、处理和使用提出要求的法律。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
<li><strong>目的限定</strong>　先说清收集目的，后续处理不得与这一目的不相容。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
<li><strong>数据最小化</strong>　为了实现已说明的目的，只取足够、相关且确实需要的数据。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
<li><strong>探索式分析</strong>　在组合和分析资料的过程中寻找事先没有预料到的发现。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
<li><strong>行业自律</strong>　从业者主动约束自己的收集和使用行为。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
<li><strong>保留期限</strong>　资料需要保存多长时间、什么时候应该清除。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
<li><strong>公地悲剧</strong>　各方利用共同资源却缺少保护，最终所有人都承担损失。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
<li><strong>社会影响</strong>　技术在直接功能之外，对个人权利、生活和共同环境造成的变化。 <a href="/design-notes/ddia/ethics/#read-14-11">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>全书回顾 · 16 组</summary>
  <div><ul>
<li><strong>非功能性需求</strong>　系统完成任务时要达到的性能、可靠性等质量要求。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>数据模型</strong>　规定信息以及信息间关系怎样表达。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>查询语言</strong>　描述要从数据中找什么、怎样组合结果的语言。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>存储引擎</strong>　负责把记录写下并在查询时取回的部件。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>编码</strong>　把程序中的数据对象表示为可以存储或传递的字节。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>演化</strong>　需求或格式变化后怎样让新旧版本继续合作。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>复制</strong>　让多处保有同一份数据的副本。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>分片</strong>　把不同记录分给不同节点处理。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>事务</strong>　把有关联的多项操作组织成一个有明确保证的工作单位。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>隔离级别</strong>　限定并发事务能够看到哪些中间变化。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>共识</strong>　让多个节点对某个决定达成一致。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>线性一致性</strong>　使操作看起来像在调用到返回之间的一个时刻生效。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>批处理</strong>　处理一批范围确定的输入。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>流处理</strong>　在新事件不断到达时持续计算。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>变更数据捕获</strong>　读取数据库中发生的变化，把它们交给其他系统。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
<li><strong>流式集成</strong>　让不同工具依据事件变化持续维护各自的数据。 <a href="/design-notes/ddia/ethics/#read-14-12">详解</a></li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 1–30</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:1">文献 1</a></strong>　David Schmudde · What If Data Is a Bad Idea?</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:2">文献 2</a></strong>　ACM Code of Ethics and Professional Conduct</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:3">文献 3</a></strong>　Igor Perisic · Making Hard Choices: The Quest for Ethics in Machine Learning</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:4">文献 4</a></strong>　John Naughton · Algorithm Writers Need a Code of Conduct</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:5">文献 5</a></strong>　Ben Green · “Good” isn’t good enough</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:6">文献 6</a></strong>　Deborah G. Johnson and Mario Verdicchio · Ethical AI is Not about AI</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:7">文献 7</a></strong>　Marc Steen · Ethics as a Participatory and Iterative Process</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:8">文献 8</a></strong>　Logan Kugler · What Happens When Big Data Blunders?</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:9">文献 9</a></strong>　Miri Zilka · Algorithms and the criminal justice system: promises and challenges in deployment and research</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:10">文献 10</a></strong>　Bill Davidow · Welcome to Algorithmic Prison</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:11">文献 11</a></strong>　Don Peck · They’re Watching You at Work</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:12">文献 12</a></strong>　Leigh Alexander · Is an Algorithm Any Less Racist Than a Human?</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:13">文献 13</a></strong>　Jesse Emspak · How a Machine Learns Prejudice</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:14">文献 14</a></strong>　Rohit Chopra, Kristen Clarke, Charlotte A. Burrows, and Lina M. Khan · Joint Statement on Enforcement Efforts Against Discrimination and Bias in Automated Systems</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:15">文献 15</a></strong>　Maciej Cegłowski · The Moral Economy of Tech</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:16">文献 16</a></strong>　Greg Nichols · Artificial Intelligence in healthcare is racist</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:17">文献 17</a></strong>　Cathy O’Neil. Weapons of Math Destruction: How Big Data Increases Inequality and Threatens Democracy. Crown Publishing, 2016.</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:18">文献 18</a></strong>　Julia Angwin · Make Algorithms Accountable</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:19">文献 19</a></strong>　Bryce Goodman and Seth Flaxman · European Union Regulations on Algorithmic Decision-Making and a ‘Right to Explanation’</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:20">文献 20</a></strong>　A Review of the Data Broker Industry: Collection, Use, and Sale of Consumer Data for Marketing Purposes</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:21">文献 21</a></strong>　Stephanie Assad, Robert Clark, Daniel Ershov, and Lei Xu · Algorithmic Pricing and Competition: Empirical Evidence from the German Retail Gasoline Market</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:22">文献 22</a></strong>　Donella H. Meadows and Diana Wright. Thinking in Systems: A Primer. Chelsea Green Publishing, 2008.</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:23">文献 23</a></strong>　Daniel J. Bernstein · Listening to a “big data”/“data science” talk. Mentally translating “data” to “surveillance”: “&hellip;everything starts with surveillance&hellip;”</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:24">文献 24</a></strong>　Marc Andreessen · Why Software Is Eating the World</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:25">文献 25</a></strong>　J. M. Porup · ‘Internet of Things’ Security Is Hilariously Broken and Getting Worse</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:26">文献 26</a></strong>　Bruce Schneier · Data and Goliath: The Hidden Battles to Collect Your Data and Control Your World</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:27">文献 27</a></strong>　The Grugq · Nothing to Hide</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:28">文献 28</a></strong>　Federal Trade Commission · FTC Takes Action Against General Motors for Sharing Drivers’ Precise Location and Driving Behavior Data Without Consent</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:29">文献 29</a></strong>　Tony Beltramelli · Deep-Spying: Spying Using Smartwatch and Deep Learning</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:30">文献 30</a></strong>　Shoshana Zuboff · Big Other: Surveillance Capitalism and the Prospects of an Information Civilization</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>文献作者与题名 · 31–50</summary>
  <div><ul>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:31">文献 31</a></strong>　Michiel Rhoen · Beyond Consent: Improving Data Protection Through Consumer Protection Law</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:32">文献 32</a></strong>　Regulation (EU) 2016/679 of the European Parliament and of the Council of 27 April 2016</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:33">文献 33</a></strong>　UK Information Commissioner’s Office · What is the ’legitimate interests’ basis?</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:34">文献 34</a></strong>　Tristan Harris · How a handful of tech companies control billions of minds every day</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:35">文献 35</a></strong>　Carina C. Zona · Consequences of an Insightful Algorithm</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:36">文献 36</a></strong>　Imanol Arrieta Ibarra, Leonard Goff, Diego Jiménez Hernández, Jaron Lanier, and E. Glen Weyl · Should We Treat Data as Labor? Moving Beyond ‘Free’</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:37">文献 37</a></strong>　Bruce Schneier · Data Is a Toxic Asset, So Why Not Throw It Out?</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:38">文献 38</a></strong>　Cory Scott · Data is not toxic - which implies no benefit - but rather hazardous material, where we must balance need vs. want</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:39">文献 39</a></strong>　Mark Pesce · Data is the new uranium – incredibly powerful and amazingly dangerous</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:40">文献 40</a></strong>　Bruce Schneier · Mission Creep: When Everything Is Terrorism</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:41">文献 41</a></strong>　Lena Ulbricht and Maximilian von Grafenstein · Big Data: Big Power Shifts?</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:42">文献 42</a></strong>　Ellen P. Goodman and Julia Powles · Facebook and Google: Most Powerful and Secretive Empires We’ve Ever Known</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:43">文献 43</a></strong>　Judy Estrin and Sam Gill · The World Is Choking on Digital Pollution</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:44">文献 44</a></strong>　A. Michael Froomkin · Regulating Mass Surveillance as Privacy Pollution: Learning from Environmental Impact Statements</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:45">文献 45</a></strong>　Pengyuan Wang, Li Jiang, and Jian Yang · The Early Impact of GDPR Compliance on Display Advertising: The Case of an Ad Publisher</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:46">文献 46</a></strong>　Johnny Ryan · Don’t be fooled by Meta’s fine for data breaches</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:47">文献 47</a></strong>　Jessica Leber · Your Data Footprint Is Affecting Your Life in Ways You Can’t Even Imagine</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:48">文献 48</a></strong>　Maciej Cegłowski · Haunted by Data</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:49">文献 49</a></strong>　Sam Thielman · You Are Not What You Read: Librarians Purge User Data to Protect Privacy</li>
<li><strong><a href="https://ddia.vonng.com/ch14/#fn:50">文献 50</a></strong>　Jez Humble · It’s a cliché that people get into tech to “change the world”. So then, you have to actually consider what the impact of your work is on the world. The idea that you can or should exclude societal and political discussions in tech is idiotic. It means you’re not doing your job</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

一项预测可以准确地描述一群人，却把其中一个人判错。决定一旦影响求职、贷款和保险，做系统的人就要追问谁受到影响、谁能解释、谁来纠正。即便从未作出自动化决定，持续追踪和合并数据也可能让当事人失去选择用途的权利。作者建议从少收集、及时清除和说明用途做起，并把长期后果纳入工程判断。

**同一份信息，换一种用法会怎样**

| 原书案例 | 可以带来什么 | 还得追问什么 |
| --- | --- | --- |
| 借贷记录 | 核对一个人过去的还款情况 | 一次意外逾期会不会又断送他的求职机会 |
| 搜索点击 | 帮助改善结果排名 | 数据还会留多久，是否又被用来描绘广告受众 |
| 罕见病资料 | 帮助研究治疗方法 | 患者愿意给研究者，是否也愿意给雇主或保险机构 |
| 财务困境 | 找到最需要援助的人 | 同一信息会不会用来推销高息贷款 |

## 三、按原文顺序梳理的 231 个知识点 {#study-points}

### 导言 {#read-14-0}

[回看原文 · 导言](https://ddia.vonng.com/ch14/)
{.study-source}

1. *背景* **开篇问题**　2020 年的文章用大规模视觉数据集追问，训练材料里的伤害会不会也被系统学走。
2. *支撑* **回到全书**　前面讨论怎样让系统可靠、能扩展、易维护，这里加上系统对人造成的影响。
3. *支撑* **目的与后果**　设计者为某个目的动手，产品造成的结果可能远超最初设想。
4. *支撑* **商业动机**　一个项目以盈利为目标，仍会改变使用者和其他人的生活。
5. *核心* **记录背后**　行为、兴趣和身份数据对应着具体的人，工程决策会影响他们。
6. *支撑* **尊重的起点**　作者把维护人的尊严视为对待用户数据的基本要求。
7. *支撑* **职业指引**　ACM 的职业准则可以帮助处理开发中的两难问题。
8. *支撑* **落实落差**　作者指出准则在实际工作中未必经常得到讨论和执行。
9. *支撑* **使用情境**　同一种技术会因用途和影响对象不同而产生不同后果。
10. *支撑* **工程责任**　开发人员不能因为只负责技术实现，就把后果完全交给别人。
11. *支撑* **判断难处**　好与坏的含义需要结合处境解释，人们也可能有不同看法。
12. *核心* **持续反思**　伦理判断需要听取受影响者的意见，观察结果，再调整决定并承担责任。

### 预测分析 {#read-14-1}

[回看原文 · 预测分析](https://ddia.vonng.com/ch14/#id369)
{.study-source}

13. *支撑* **预测对象**　天气或疾病传播预测与对某个人作出风险判断，影响人的方式不同。
14. *支撑* **司法场景**　再犯风险的判断可能影响一名已经被定罪者此后的处境。
15. *支撑* **借贷场景**　对将来违约的估计可能决定今天能否获得资金。
16. *支撑* **保险场景**　高额索赔的预测可能影响个人能否获得保障。
17. *支撑* **组织动机**　支付网络担心欺诈，银行担心坏账，航空公司与雇主也要控制风险。
18. *核心* **不对称代价**　一次拒绝可能只让机构损失一笔生意，错误批准却可能给它带来大得多的损失。
19. *支撑* **拒绝倾向**　当机构只考虑自己的风险时，遇到不确定情形便可能倾向拒绝。
20. *支撑* **个人视角**　当事人承受的代价可能是失去一次重要的生活机会。
21. *支撑* **连续拒绝**　同一个人可能在就业、出行、保险、租房和金融服务中接连受阻。
22. *支撑* **标签真伪**　即便最初的高风险判断有误，后续拒绝也可能照常发生。
23. *核心* **自由受限**　当许多基本机会一起消失，算法监狱这个比喻就有了具体含义。
24. *支撑* **程序保障**　作者用刑事司法中的无罪推定，对照没有确切证据也难以申诉的自动排除。

### 偏见与歧视 {#read-14-2}

[回看原文 · 偏见与歧视](https://ddia.vonng.com/ch14/#id370)
{.study-source}

25. *支撑* **人的局限**　主动想克服偏见的人也可能受到偏见影响。
26. *支撑* **制度的记忆**　一些歧视行为会逐渐固定为日常惯例。
27. *支撑* **积极期待**　数据有可能帮助发现人们凭直觉长期忽视的机会。
28. *核心* **不能预判优劣**　把决策交给程序，并不能事先推定结果一定更公平或更不公平。
29. *支撑* **手写规则**　开发者可以把人在什么情况下批准或拒绝写进程序。
30. *支撑* **学习规则**　机器学习还把发现判断规则的工作交给了训练过程。
31. *支撑* **模式不透明**　即使模型找到了稳定关联，人也不一定明白它为何出现。
32. *支撑* **偏差来源**　历史样本本来就记录了当时社会和组织采取的做法。
33. *支撑* **放大机制**　若有偏差的模式成了预测依据，同一种偏向就可能更广泛地进入新决策。
34. *支撑* **保护范围**　原文列举族裔、年龄、性别、性取向、残障和信仰等例子。
35. *支撑* **地理条件**　居住区按族裔高度分隔时，地址与族裔的关系可能很强。
36. *核心* **替代信息**　拿掉族裔字段后，邮编甚至 IP 地址仍可能让模型间接利用相关信息。
37. *背景* **为偏见洗钱**　这个讽刺说法批评人们给旧有偏向披上一层看似客观的技术外衣。
38. *支撑* **历史延续**　预测依赖过去的模式，过去的不公平也可能被带进未来。
39. *支撑* **目标选择**　想改变既有差距，需要人决定哪些模式值得延续，哪些应当纠正。
40. *支撑* **工具的位置**　作者主张保留人对目标和后果的判断权。

### 责任与问责 {#read-14-3}

[回看原文 · 责任与问责](https://ddia.vonng.com/ch14/#id371)
{.study-source}

41. *核心* **责任去向**　自动化决定出错后，受影响者仍然需要能回应问题的责任主体。
42. *支撑* **交通事故**　作者用自动驾驶事故追问如何分配责任，没有给出所有事故的统一裁决。
43. *支撑* **评分歧视**　若信用算法系统性地损害某个群体，就要问当事人如何得到救济。
44. *支撑* **法庭问题**　面对司法审查，系统使用者可能要说明具体结论怎样得出。
45. *支撑* **责任推脱**　把原因归给算法并没有回答谁应解释和纠错。
46. *支撑* **早期例子**　信用评级机构很早就开始收集个人信息并据此作判断。
47. *支撑* **传统分数**　在书中对比里，传统信用分通常和本人实际借贷历史有直接联系。
48. *支撑* **更正难度**　当记录有误时，理论上可核对更正，现实手续仍可能很麻烦。
49. *支撑* **输入扩张**　机器学习评分可能引入比借贷记录范围广得多的信息。
50. *支撑* **黑箱后果**　看不出哪些信息左右了决定，当事人也更难识别自己是否受到歧视。
51. *核心* **两种提问**　一种问本人过去做了什么，另一种问与他相像的人过去做了什么。
52. *支撑* **按居住地分类**　居住地点可能同时反映族裔和社会经济位置。
53. *支撑* **错分群体**　个人被划进不合适的类别后，可能承受别人的行为带来的后果。
54. *支撑* **错误传递**　原始记录中的错误若传入不透明的评分流程，就更难得到修正。
55. *核心* **群体与个体**　即使群体概率分布估计正确，具体个人也可能落在预测之外。
56. *支撑* **80岁例子**　某国平均预期寿命是 80 岁，并不能推断某位居民会在 80 岁生日去世。
57. *支撑* **不确定性的含义**　概率可以描述总体趋势，不能单独断定某一个人的结局。
58. *支撑* **纠错需要**　决策系统需要让人看得懂依据、追得上责任，并能处理错误。
59. *支撑* **帮助的用途**　识别经济和生活困境，可以让援助优先送到更需要的人手里。
60. *支撑* **伤害的用途**　同样的发现也能让不良商家找到容易接受高息贷款或无价值文凭的人。
61. *核心* **用途决定后果**　识别脆弱处境这一能力本身，无法说明最终是谁获益。

### 反馈循环 {#read-14-4}

[回看原文 · 反馈循环](https://ddia.vonng.com/ch14/#id372)
{.study-source}

62. *支撑* **推荐的起点**　系统不断学习用户倾向于点开什么内容。
63. *支撑* **展示影响输入**　当系统越来越偏向用户已经赞同的意见，用户能接触到的其他信息会变少。
64. *支撑* **回音室风险**　封闭的信息环境可能强化刻板印象、错误消息和群体对立。
65. *背景* **政治影响**　作者提到社交媒体上的回音室会影响竞选活动。
66. *支撑* **求职假设**　设想一位雇主把信用分当成判断求职者的依据。
67. *支撑* **意外起点**　一位原本表现很好的人，也可能因难以控制的变故陷入经济困境。
68. *支撑* **逾期记录**　缴款逾期使信用分下降，即使他的工作能力没有改变。
69. *支撑* **就业影响**　若招聘依赖信用分，得到工作的机会也随之减少。
70. *核心* **反过来的作用**　失业使支付账单更困难，进一步损害下一轮求职使用的信用分。
71. *支撑* **表面客观**　分数变化可以算得很精确，最初用信用推断工作能力的假设仍然值得质疑。
72. *背景* **德国加油站研究**　原文援引经济研究，在有关加油站中引入算法定价后，市场竞争减弱，消费者支付更多。
73. *支撑* **相互作用**　单独研究一家加油站的程序，很容易遗漏竞争者也会调整价格这一层。
74. *核心* **分析范围**　观察模型之外的人会怎样行动，再看这些行动怎样改变后续数据。
75. *支撑* **分配问题**　要检查系统缩小了原有差距，还是让优势和劣势进一步固化。
76. *支撑* **预测边界**　部分循环可以预见，善意和事前分析也不能排除意外后果。

### 隐私与追踪 {#read-14-5}

[回看原文 · 隐私与追踪](https://ddia.vonng.com/ch14/#id373)
{.study-source}

77. *核心* **判断提前**　在根据个人资料作决定之前，就该问资料是怎么取得的。
78. *支撑* **主动提交**　用户希望服务保存和处理自己明确输入的资料，委托关系相对清楚。
79. *支撑* **附带观察**　用户来完成一件事，平台还同时记录他做事的过程，目的可能不止一个。
80. *支撑* **利益差异**　平台可能有自己的使用计划，和提供资料者的需要未必一致。
81. *支撑* **搜索排名**　点击记录可以用来了解搜索结果是否相关。
82. *支撑* **推荐发现**　经常一起出现的兴趣或购买记录能帮助用户发现相关内容。
83. *支撑* **界面试验**　A/B 测试和操作流程可以帮助判断哪种设计比较容易使用。
84. *支撑* **用途边界**　这些功能的确可能需要部分行为数据，但不能由此推出全部追踪都必要。
85. *核心* **出资者变化**　在靠广告维持的服务里，付钱的一方可能比使用产品的一方更能影响数据用途。
86. *支撑* **范围扩大**　为了识别广告受众，记录可能更细、保留更久，也可能和更多来源结合。
87. *支撑* **参与诱因**　促使用户更频繁地使用服务，还能为画像提供更多观察资料。
88. *支撑* **关系变化**　当追踪主要为了满足广告主，作者用监视重新描述双方关系。

### 监视 {#read-14-6}

[回看原文 · 监视](https://ddia.vonng.com/ch14/#id374)
{.study-source}

89. *支撑* **措辞实验**　作者建议试着把日常技术用语中的数据换成监视，重新体会谁在观察谁。
90. *支撑* **措辞用意**　这种刻意尖锐的表述是为了凸显权力关系，不能据此把所有采集一概归类。
91. *支撑* **联网环境**　智能手机、电视和声控助手使联网麦克风越来越接近日常生活。
92. *支撑* **儿童场景**　婴儿监视器和使用云端语音服务的玩具也在例子中。
93. *支撑* **设备风险**　作者特别指出一些设备的安全记录令人担心。
94. *核心* **规模变化**　数字工具让以前代价极高的大范围观察变得容易。
95. *支撑* **观察范围**　位置、通信、社会关系、购物支付和健康记录都可能被纳入。
96. *支撑* **额外发现**　大量线索组合起来，收集者甚至可能先于当事人注意到疾病或财务问题。
97. *支撑* **便利的作用**　人们愿意为了技术带来的便利携带能持续感知周围环境的设备。
98. *支撑* **收集者差异**　企业为提供服务收集资料，与政府为控制民众收集资料有不同动机。
99. *支撑* **处境差异**　自己感到没有隐瞒必要，可能与自己不必担心迫害或排斥有关。
100. *支撑* **目的变化**　从个性化推送到决定重大权益，同一份资料的作用可能改变。
101. *支撑* **汽车例子**　原文提到有车辆未经驾驶者同意记录行为，之后这些数据影响了保险费率。
102. *支撑* **健康保险例子**　有的保障条件会和是否佩戴健身追踪器联系起来。
103. *核心* **间接披露**　手表运动传感器还可能泄露与运动目的无关的私密输入信息。
104. *支撑* **未来风险**　传感器和分析能力进步，旧有数据能透露的内容也可能超出当时的预计。

### 同意与选择自由 {#read-14-7}

[回看原文 · 同意与选择自由](https://ddia.vonng.com/ch14/#id375)
{.study-source}

105. *支撑* **常见主张**　一种说法把接受条款理解成用户愿意用个人数据换取服务。
106. *支撑* **真实收益**　作者承认搜索引擎、社交网络等免费服务对用户有价值。
107. *核心* **必要性问题**　判断某项追踪不可缺少时，要说明它对哪项功能、对谁不可缺少。
108. *支撑* **直接用途**　搜索点击可以帮助调整排名，共同购买记录可以帮助推荐其他商品。
109. *支撑* **商业用途**　为广告收入所需要的画像，未必也是完成用户当前任务所必需的。
110. *支撑* **看不见的流程**　用户经常不清楚哪些信息进入数据库、保留多久、经过怎样的分析。
111. *支撑* **条款可读性**　存在一份隐私政策，和用户真的了解处理方式之间还有距离。
112. *支撑* **未签字的人**　一名用户交出的资料可能同时透露没有注册、更没接受条款的其他人。
113. *支撑* **组合难题**　把整个用户群的行为与外部来源相连，能产生个人难以事先想象的新资料。
114. *支撑* **协商能力**　平台设定收集范围和使用条件，个人通常无法逐项议价。
115. *核心* **自愿条件**　本节援引 GDPR 强调，拒绝或撤回不应让当事人受到不利影响。
116. *支撑* **具体范围**　当事人需要知道此次许可对应哪种用途。
117. *支撑* **知情表达**　征求同意的说明应容易获得、便于理解、用语清楚。
118. *支撑* **明确动作**　沉默、没有操作和预先勾好的选项都不能单独当作同意。
119. *支撑* **其他依据**　同意并非处理个人数据的唯一合法依据，原文还举了防范欺诈中的合法利益。
120. *支撑* **社会参与**　如果大家依靠同一种工具参与日常生活，退出就可能意味着被排除。
121. *背景* **日常例子**　作者以一些西方社会中使用智能手机、社交网络和 Google 搜索的习惯为例。
122. *支撑* **网络放大**　身边的人都在同一平台上，个人迁到别处可能联系不到原来的群体。
123. *支撑* **持续诱导**　一些平台使用游戏或赌博中常见的吸引方式，让人更难离开。
124. *核心* **选择差距**　读懂政策需要知识和时间，放弃机会也需要承受损失的能力。

### 隐私与数据使用 {#read-14-8}

[回看原文 · 隐私与数据使用](https://ddia.vonng.com/ch14/#id457)
{.study-source}

125. *支撑* **常见误读**　有人看到用户公开日常生活，就断言他们已经不在乎隐私。
126. *核心* **选择公开**　个人愿意主动披露一件事，本身也可以是行使隐私权。
127. *支撑* **对象选择**　一个人可以只在某些关系中分享某项信息。
128. *支撑* **用途选择**　即使交给同一接收者，允许拿来解决什么问题也很重要。
129. *支撑* **罕见病研究**　患者可能愿意分享非常私密的资料，以帮助研发治疗方法。
130. *支撑* **保险和求职**　同一位患者可能担心病情影响获得保障或工作的机会。
131. *核心* **控制权转移**　服务方让用户相信它会妥善处理，实际决定向谁透露的权力可能已经转到公司。
132. *支撑* **保密动机**　公司可能依靠比竞争者更了解用户获利，因而不愿公开分析成果。
133. *支撑* **间接使用**　广告主可能通过定向工具找到具有某种疾病特征的受众。
134. *支撑* **身份与控制**　即便广告主看不到具体姓名，个人仍可能没有选择是否让病情参与定向。
135. *支撑* **收益目标**　公司依据自身商业目标决定怎么使用资料，和个人愿望可能不同。
136. *支撑* **观感管理**　让用户感觉不那么受打扰，并没有解决处理方式是否妥当的问题。
137. *支撑* **痛苦记忆**　一条记录可能完全真实，重新展示却会唤起当事人不想回顾的经历。
138. *支撑* **错误类型**　记录可能有误，也可能虽正确却不受欢迎，或只在某些场合不宜出现。
139. *支撑* **处理机制**　设计者要预想这些情况，给不合适的呈现留下纠正办法。
140. *支撑* **人的判断**　程序不会天然理解什么叫不合时宜，需要设计者把人的需要纳入要求。
141. *核心* **设置范围**　控制朋友能否看见内容，只限制了一部分对象。
142. *支撑* **平台权限**　服务方对所持资料仍可能保留广泛的内部处理能力。
143. *支撑* **不出售的边界**　承诺不把信息出售给第三方，并未回答内部是否继续分析。
144. *支撑* **历史规模**　过去监视依靠人工、扩大范围很贵，数字工具改变了这个限制。
145. *支撑* **受托关系**　医患和律师与委托人的关系也涉及私密资料，但有明确的职业与法律约束。
146. *支撑* **制度差异**　作者担心在线服务能大规模处理敏感信息，当事人却难以了解和决定具体去向。

### 数据资产与权力 {#read-14-9}

[回看原文 · 数据资产与权力](https://ddia.vonng.com/ch14/#id376)
{.study-source}

147. *支撑* **副产品视角**　用户使用应用时留下行为记录，数据分析看起来像在利用废料。
148. *核心* **换个角度**　定向广告依靠行为资料获得收入，用户的活动就参与创造了经济价值。
149. *支撑* **劳动类比**　作者提出，在这种商业模式下可以把产生这些资料的活动看作一种劳动。
150. *支撑* **参与诱因**　持续吸引用户互动的应用，也会让平台不断获得新的个人信息。
151. *支撑* **人的创造**　个人表达、创作和社交关系可能同时被用于提取商业价值。
152. *支撑* **经纪商的工作**　原本分散的个人资料可以被购入、汇总、再分析并转卖。
153. *支撑* **主要去向**　原文特别提到营销活动对这类资料的需求。
154. *支撑* **估值线索**　用户和注意力规模有时会影响初创公司的估值。
155. *支撑* **商业之外**　政府也可能通过交易、强制要求等方式取得企业持有的数据。
156. *支撑* **公司破产**　个人资料可能和公司的其他资产一起出售。
157. *支撑* **长期保护困难**　频繁出现的数据泄露说明持有者无法把安全视作理所当然。
158. *背景* **新铀的比喻**　批评者借危险物质的比喻强调，保有数据会同时留下管理责任和风险。
159. *支撑* **外部风险**　犯罪者或敌对势力可能取得原本无权接触的资料。
160. *支撑* **内部风险**　组织内部的人也可能把资料泄露出去。
161. *支撑* **管理层更替**　未来控制这家公司的管理者可能不认可今天的承诺。
162. *支撑* **政治环境变化**　未来的政府未必和今天一样对待公民权利。
163. *核心* **跨时间判断**　采集当下要把未来持有者可能怎样使用也纳入风险比较。
164. *支撑* **可见性差异**　能观察别人却让自己免受观察，本身就是一种权力来源。
165. *支撑* **公共监督**　即使企业没有公开寻求政治权力，掌握的信息也可能让它深刻影响个人生活。

### 回顾工业革命 {#read-14-10}

[回看原文 · 回顾工业革命](https://ddia.vonng.com/ch14/#id377)
{.study-source}

166. *支撑* **类比起点**　互联网、存储和自动化正在改变经济和社会组织。
167. *支撑* **技术与农业进步**　书中把这些进步与工业革命和长期经济增长联系起来。
168. *支撑* **生活水平**　工业发展从长远看改善了许多人的生活条件。
169. *支撑* **空气代价**　烟尘和化工过程给居民带来严重的空气污染。
170. *支撑* **水源代价**　工业废弃物与生活废物还污染了水源。
171. *支撑* **分配差异**　一些工厂主生活富裕，工人却长期在恶劣条件下劳动和居住。
172. *支撑* **儿童处境**　童工甚至需要承担矿井中危险、报酬很低的工作。
173. *支撑* **制度滞后**　环境保护、工作场所安全、童工禁令与食品检查并没有随工业增长立刻到位。
174. *支撑* **经营成本**　企业需要为安全生产和妥善处理废弃物付出额外成本。
175. *核心* **社会收益**　单看工厂增加的费用，容易忽略整个社会从减少污染和剥削中获得的好处。
176. *支撑* **转回信息时代**　承认技术带来巨大收益，仍然需要认真处理数据收集产生的伤害。
177. *支撑* **资料堆积**　几乎每台计算机都会留下记录，长期积累后便有如何控制、何时清除的问题。
178. *核心* **后代的视角**　Schneier 邀请读者想象后人会怎样评价今天对数据滥用所作的选择。

### 立法与自律 {#read-14-11}

[回看原文 · 立法与自律](https://ddia.vonng.com/ch14/#sec_future_legislation)
{.study-source}

179. *支撑* **法律的作用**　数据保护规则可以帮助个人保有一部分决定资料用途的权利。
180. *核心* **先定目的**　本节援引 GDPR，强调收集个人数据应有明确、具体而合法的目的。
181. *支撑* **再看后续用途**　后续处理要检查与原先收集目的是否相容。
182. *支撑* **充分性**　收集到的资料需要足以完成承诺的工作。
183. *支撑* **相关性**　需要能说明每类资料与该目的有关。
184. *支撑* **必要限度**　有关并不表示越多越好，还要限制在达到目的所需要的范围内。
185. *核心* **探索冲突**　大数据分析往往先积累、再组合和探索，研究者期待的正是原先没有料到的新用途。
186. *支撑* **执行评价**　作者认为 GDPR 已对在线广告产生一些影响，但执法及行业文化改变有限。
187. *支撑* **行业反对**　一些企业担心监管增加负担或妨碍创新。
188. *支撑* **医疗风险**　共享健康资料可能暴露病人不希望公开的信息。
189. *支撑* **医疗收益**　这些资料也可能帮助改善诊断、寻找疗法并挽救生命。
190. *支撑* **权衡难处**　过度限制可能错过研究机会，放任共享又可能损伤个人权益。
191. *支撑* **文化问题**　把使用者仅仅当成需要提高的指标，会忽视其尊严和判断。
192. *支撑* **主动克制**　设计与运营者要约束自己的收集和处理行为，才可能维持长期信任。
193. *支撑* **解释责任**　服务应让使用者了解数据怎样被实际使用。
194. *支撑* **共同保护**　作者把保护个人控制权比作保护国家公园，缺少照料就可能逐渐失去它。
195. *支撑* **集体损失**　每一方都图方便扩大观察，长期可能使所有人都难以保有隐私。
196. *核心* **初始收集**　一开始就少拿一些，能减少未来需要保护的内容。
197. *核心* **停止保留**　资料不再需要时应尽早清除，避免无限期积累。
198. *支撑* **风险来源**　从未持有的那部分资料，不会从自己的系统中泄露，也无法被要求交出。
199. *支撑* **职业要求**　作者把思考技术的社会影响视为从业者工作的一部分。

### 总结 {#read-14-12}

[回看原文 · 总结](https://ddia.vonng.com/ch14/#id594)
{.study-source}

200. *支撑* **[第1章·需求权衡](/design-notes/ddia/tradeoffs/)**　先分清系统用于在线事务还是分析查询，再看怎样平衡用户和经营者的需要。
201. *支撑* **部署选择**　云服务和自托管分配运维职责的方式不同。
202. *支撑* **规模选择**　单节点与分布式部署面临的复杂性也不同。
203. *支撑* **[第2章·质量要求](/design-notes/ddia/requirements/)**　把笼统的快、稳和易修改转为能讨论的非功能性要求。
204. *支撑* **四类目标**　分别考察性能、可靠性、可伸缩性和可维护性。
205. *支撑* **[第3章·数据模型](/design-notes/ddia/data-models/)**　关系、文档与图提供了组织记录及其联系的不同办法。
206. *支撑* **其他表示**　事件溯源和数据框又提供了不同的表达与计算视角。
207. *支撑* **语言对照**　回顾 SQL、Cypher、SPARQL、Datalog 和 GraphQL 怎样提出查询。
208. *支撑* **[第4章·存储与检索](/design-notes/ddia/storage/)**　在线事务存储重点比较 LSM 树和 B 树。
209. *支撑* **分析读取**　列式组织适合一次集中处理若干列的分析任务。
210. *支撑* **信息检索**　全文索引和向量索引体现了不同的检索需求。
211. *支撑* **[第5章·编码与演化](/design-notes/ddia/encoding/)**　先把对象变成字节，再考虑需求改变时怎样兼容已有数据。
212. *支撑* **进程间流动**　数据库、服务调用、工作流引擎和事件都可以让数据跨越进程。
213. *支撑* **[第6章·复制](/design-notes/ddia/replication/)**　单主、多主和无主复制对写入的安排各不相同。
214. *支撑* **副本体验**　写后读一致性影响用户何时能看见刚才的修改。
215. *支撑* **离线工作**　同步引擎把设备本地状态与远端更新联系起来。
216. *支撑* **[第7章·分片](/design-notes/ddia/partition/)**　拆散记录后要解决请求发向哪里以及负载变化后怎样再平衡。
217. *支撑* **跨片查找**　二级索引也要考虑数据如何分布。
218. *支撑* **[第8章·事务](/design-notes/ddia/transactions/)**　持久性关心事务成功之后结果能否保留。
219. *支撑* **并发观察**　读已提交、快照隔离和可串行化分别规定其他事务能看见什么。
220. *支撑* **多地提交**　分布式事务还要处理多个参与者如何共同完成或放弃。
221. *支撑* **[第9章·分布式故障](/design-notes/ddia/distributed-systems/)**　网络延迟、故障和时钟误差让各方很难判断远处发生了什么。
222. *支撑* **锁的困难**　进程可能崩溃，也可能暂停后恢复，这让锁的安全使用变得复杂。
223. *支撑* **[第10章·一致性与共识](/design-notes/ddia/consistency/)**　从不同形式的共同决定，回看怎样在多个节点上实现线性一致的操作。
224. *支撑* **[第11章·批处理](/design-notes/ddia/batch/)**　从 Unix 的工具组合出发，理解怎样分步计算有限数据。
225. *支撑* **大规模批作业**　分布式文件系统或对象存储可以保存大规模输入和输出。
226. *支撑* **[第12章·流处理](/design-notes/ddia/streams/)**　输入不断到来后，要用消息代理传递变化并处理故障恢复。
227. *支撑* **持续更新**　CDC 把数据库变化交给下游，流连接再把相关信息组合起来。
228. *支撑* **[第13章·流式系统](/design-notes/ddia/streaming-systems/)**　让不同存储根据记录的变化维护衍生结果，方便组合、扩展和演进。
229. *核心* **本章回望**　数据可以帮助人，也能使人受到难以申诉的拒绝、歧视、剥削或监视。
230. *支撑* **善意的局限**　设计初衷无法排除泄露和意外伤害，需要持续观察实际后果。
231. *核心* **全书落点**　工程师在改善系统能力的同时，应考虑它会让具体的人怎样生活。

## 四、逻辑关系 {#relations}

**预测的目的与代价**

- 最初建设目的 `--对比-->` 实际产生的全部后果
- 辨认受影响的人 `--递进-->` 听取意见 `--递进-->` 观察后果 `--递进-->` 修正做法
- 机构害怕高额损失 `--因果-->` 不确定时偏向拒绝 `--因果-->` 同一个人可能反复失去机会
- 一家机构错失一笔业务 `--对比-->` 当事人被排除在多项基本服务之外

**偏见、责任与问责**

- 历史做法带有偏向 `--因果-->` 训练材料保留偏向 `--因果-->` 模型可能把同样的偏向用于更多人
- 不直接读取受保护特征 `--对比-->` 仍能从相关字段推断这一特征
- 程序员事先写规则 `--对比-->` 模型从历史样本归纳规则
- 本人借贷记录 `--对比-->` 相似人群的历史行为
- 判断过程难以看清 `--因果-->` 当事人难以发现错在哪里 `--因果-->` 更难要求更正
- 识别生活困难的人 `--因果-->` 既可能提供援助，也可能被用于牟利

**反馈循环与系统思维**

- 意外导致逾期 `--因果-->` 信用分下降 `--因果-->` 工作更难找 `--因果-->` 还款更困难 `--因果-->` 再次逾期
- 更偏好熟悉的内容 `--因果-->` 更多相似展示 `--因果-->` 更少机会接触不同观点
- 单个程序怎样反应 `--对比-->` 多个参与者互相影响后怎样变化

**行为追踪与监视**

- 记录点击改善搜索 `--对比-->` 长期记录行为建立广告画像
- 广告主出资 `--因果-->` 平台有动力细分受众 `--因果-->` 收集和留存范围可能扩大
- 感知设备更加普遍 `--并列-->` 数字记录成本降低 `--并列-->` 多种资料可以联合分析
- 原本用于提供便利的观察 `--因果-->` 可能进入影响保费和保障的决定

**同意和实际选择**

- 服务确实有用 `--对比-->` 所有追踪用途都不可缺少
- 收集与推断过程难以看懂 `--因果-->` 难以作出知情选择
- 其他人普遍使用 `--因果-->` 离开可能错失机会 `--因果-->` 形式上的退出不一定容易实行
- 自愿 `--并列-->` 具体 `--并列-->` 知情 `--并列-->` 明确

**隐私、数据资产与权力**

- 自愿交给医疗研究者 `--对比-->` 同一疾病信息被拿来评估就业或保险
- 广告主不知道姓名 `--对比-->` 个人仍可能失去决定用途的权利
- 内容事实正确 `--对比-->` 此时此地适合向本人展示
- 其他用户的可见范围 `--并列-->` 服务方自己的分析权限
- 活动留下的副产品 `--对比-->` 能创造广告收入的劳动成果
- 资料集中并长期存在 `--因果-->` 管理者或用途可能变化 `--因果-->` 风险延续到未来
- 外部泄露 `--并列-->` 内部泄露 `--并列-->` 公司转手 `--并列-->` 政治环境变化

**工业化、立法与自律**

- 工业化提高生活水平 `--并列-->` 污染和危险劳动也随之出现
- 个别企业新增成本 `--对比-->` 整个社会获得的长期保护
- 生产留下废弃物需要处置 `--对比-->` 计算留下个人记录需要管理
- 先明确具体目的 `--递进-->` 判断哪些资料必要 `--递进-->` 说明使用方式 `--递进-->` 不再需要时尽快清除
- 事先限定收集目的 `--对比-->` 先积累再寻找意外用途
- 医疗资料有助于改进治疗 `--并列-->` 敏感资料共享可能损害隐私
- 各方都想多保留一点 `--因果-->` 个人掌握的选择逐渐减少 `--因果-->` 整个群体承担损失

**全书回顾**

- 第1至5章的数据组织与存取 `--递进-->` 第6至10章的分布式协调 `--递进-->` 第11至13章的数据加工与集成 `--递进-->` 第14章对人的影响

## 五、易混淆点 {#mixups}

**预测的目的与代价**

1. **已经逐条满足规范，为什么还要听用户的意见？**　清单很难提前写出每一种具体处境，当事人的遭遇可能揭示先前没有想到的影响。 [回看](#read-14-0)
2. **工程师只写实现代码，也需要考虑产品用途吗？**　作者认为技术选择参与塑造了最终结果，开发者也要考虑这些结果会怎样作用于人。 [回看](#read-14-0)
3. **每家机构都只拒绝一次，为什么会形成算法监狱？**　同一个人可能连续失去工作、住房和保险等机会，累积起来的代价远大于一次拒绝。 [回看](#read-14-1)
4. **风险高就证明这个人已经做过坏事吗？**　风险分数描述的是某种结果出现的可能性，不能据此认定某项行为已经发生。 [回看](#read-14-1)

**偏见、责任与问责**

5. **删掉种族一列，模型还怎么知道？**　在高度隔离的社区，邮政编码可能已经透露相似信息。删字段不能单独证明结果公平。 [回看](#read-14-2)
6. **发现两个变量经常一起变化，能据此解释原因吗？**　模型可能擅长利用这项关联，却没有提供产生关联的原因。 [回看](#read-14-2)
7. **书里认为人工判断一定比自动化好吗？**　作者也谈到人和制度会有偏见，判断要看具体数据、使用方式和实际结果。 [回看](#read-14-2)
8. **总体统计完全正确，为什么还会冤枉某个人？**　平均寿命是 80 岁不代表人人活到 80 岁。群体中本来就存在差异。 [回看](#read-14-3)
9. **模型解释清楚了，问责就完成了吗？**　说明原因只回答了怎样得出结论，还得有人受理异议，并在结论有误时采取措施。 [回看](#read-14-3)
10. **信用分和机器学习评分一定互不相干吗？**　这里比较的是判断依据，重点在本人记录与相似群体推断的差别。原文也提到了自动信用评分算法。 [回看](#read-14-3)
11. **能精确找到经济困难的人，说明分析做得好吗？**　还要问结果交给谁用。寻找援助对象和兜售高息贷款会让同一群人面临完全不同的后果。 [回看](#read-14-3)

**反馈循环与系统思维**

12. **为什么求职的例子叫循环？**　招聘决定影响下一期收入，收入又影响下一期信用分，结果重新成了判断求职者的输入。 [回看](#read-14-4)
13. **德国加油站的例子能说明所有自动定价都会涨价吗？**　原文报告的是具体市场研究，用来提醒多个程序会相互影响，不能把该结果推广到所有市场。 [回看](#read-14-4)
14. **推荐准确率提高，为什么作者还担心回音室？**　迎合已有偏好可能让人越来越少接触其他立场，用户愿意点开与信息环境是否多样是不同问题。 [回看](#read-14-4)

**行为追踪与监视**

15. **用户从推荐功能获益，能说明长期保存所有行为都有必要吗？**　改进某个功能需要哪些数据，要和以后为其他目的保留哪些数据分开判断。 [回看](#read-14-5)
16. **只收集数据、暂时没做预测，也有需要考虑的影响吗？**　收集本身改变了谁掌握哪些信息，后续访问与使用的决定权也可能改变。 [回看](#read-14-5)
17. **作者是在说所有收集数据的活动都属于监视吗？**　原文明说并非如此，换词是为了帮助读者检查收集者的目的和双方关系。 [回看](#read-14-6)
18. **我觉得没什么可隐瞒，为什么别人会担心？**　同样的信息对不同处境的人可能带来完全不同的风险，尤其是容易受到排斥的人。 [回看](#read-14-6)
19. **设备只记录运动，怎么还会影响隐私？**　测量值还能被用来推断其他行为，当事人同意记录一项活动时未必预料到这些用途。 [回看](#read-14-6)

**同意和实际选择**

20. **点了同意，为什么还要追问他有没有别的选择？**　退出可能让人失去工作或社交机会，是否真正自愿还取决于拒绝的实际代价。 [回看](#read-14-7)
21. **没有取消默认勾选，算主动授权吗？**　按本节所引的同意要求，预先选中或保持沉默都不能替代明确的表示。 [回看](#read-14-7)
22. **是不是所有个人数据处理都只能靠同意？**　书中还举了合法利益等依据。某项处理是否适用某个依据，要回到它的具体目的和条件。 [回看](#read-14-7)
23. **一个人接受了条款，可以代表记录涉及的其他人吗？**　他的资料可能透露没有使用该服务的人，这些人从未参与这次选择。 [回看](#read-14-7)

**隐私、数据资产与权力**

24. **公开一张照片，是否意味着放弃对照片用途的所有选择？**　愿意给某些人看，不能自动说明接受所有后续处理。对象、目的和场合要分别看。 [回看](#read-14-8)
25. **广告主不知道我的名字，隐私问题就解决了吗？**　若健康状况已经被拿来挑选广告受众，当事人仍可能没有决定这项用途的机会。 [回看](#read-14-8)
26. **把帖子设为仅自己可见，平台就读不到了吗？**　原文讨论的设置主要控制其他用户能看到什么，服务方的访问和分析需要另看。 [回看](#read-14-8)
27. **回忆推送引用的事实都是真的，还可能有什么问题？**　当事人也许不愿重温某段经历。准确、愿意看到和时机合适，是三个不同判断。 [回看](#read-14-8)
28. **资料是免费服务的副产品，为什么还能算资产？**　广告收入、经纪商交易和企业估值都显示资料可能创造实际经济价值。 [回看](#read-14-9)
29. **公司今天值得信任，担心未来有什么意义？**　资料可能比现有管理层存在得更久，破产、转手和政府更替都能改变谁有权取得它。 [回看](#read-14-9)
30. **作者说数据像铀，是指完全不能收集吗？**　这个比喻强调长期持有的危险，要求把实际收益与可能的损害一起衡量。 [回看](#read-14-9)

**工业化、立法与自律**

31. **为什么讨论数据库会谈到工厂污染？**　两者都能产生巨大收益，也会留下需要处置的副产品，成本可能由生产者以外的人承担。 [回看](#read-14-10)
32. **工业类比能直接证明某一条数据法规一定有效吗？**　它提示要看长期代价和利益分配，具体规则的效果仍要单独判断。 [回看](#read-14-10)
33. **数据最小化就是字段越少越好吗？**　还要能完成已说明的工作。书中同时强调充分、相关和必要限度。 [回看](#read-14-11)
34. **未来可能有用，算已经明确收集目的吗？**　这句话还没有说清将用来解决什么问题，恰好体现了探索式利用和目的限定之间的张力。 [回看](#read-14-11)
35. **有了法律为什么还谈自律？**　规则要靠具体的人落实，开发者每天仍会决定采集什么、保留多久、向用户说明多少。 [回看](#read-14-11)
36. **收集后再严加保管，和一开始不收有什么不同？**　只要资料还存在，就可能泄露、转手或被要求交出。不收这部分内容能从源头去掉相应风险。 [回看](#read-14-11)

**全书回顾**

37. **为什么全书最后从性能和一致性谈到了人的处境？**　前面讨论怎样可靠完成一个决定，最后还要判断这个决定是否适当、伤害了谁、能否被纠正。 [回看](#read-14-12)

## 六、一句话总结 {#takeaway}

评价一个数据系统，也要看谁能作选择，谁承担错误，谁能纠正它。
