# 第 3 章 · 系统设计面试框架
[ByteByteGo · A Framework For System Design Interviews](https://bytebytego.com/courses/system-design-interview/a-framework-for-system-design-interviews)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">A Framework For System Design Interviews<br>
系统设计面试框架</p>
<p data-word-paragraph="2">You have just landed a coveted on-site interview at your dream company. The hiring coordinator sends you a schedule for that day. Scanning down the list, you feel pretty good about it until your eyes land on this interview session - System Design Interview.<br>
你刚刚获得了梦寐以求的现场面试机会，就在你梦想的公司里。招聘协调员会给你发当天的日程表。浏览列表时，你觉得自己挺满意的，直到你的目光落在这段面试环节——系统设计面试。</p>
<p data-word-paragraph="3">System design interviews are often intimidating. It could be as vague as “designing a well-known product X?”. The questions are ambiguous and seem unreasonably broad. Your weariness is understandable. After all, how could anyone design a popular product in an hour that has taken hundreds if not thousands of engineers to build?<br>
系统设计面试往往令人生畏。这可能像“设计一款知名产品 X？”一样模糊。这些问题含糊不清，似乎过于宽泛。你的疲惫是可以理解的。毕竟，谁能在一个小时内设计出一款需要数百甚至数千名工程师打造的热门产品呢？</p>
<p data-word-paragraph="4">The good news is that no one expects you to. Real-world system design is extremely complicated. For example, Google search is deceptively simple; however, the amount of technology that underpins that simplicity is truly astonishing. If no one expects you to design a real-world system in an hour, what is the benefit of a system design interview?<br>
好消息是，没有人指望你这么做。现实中的系统设计极其复杂。例如，谷歌搜索看似简单;然而，支撑这种简单性的技术量实在令人惊叹。如果没人期望你在一小时内设计一个真实系统，那么系统设计面试有什么好处？</p>
<p data-word-paragraph="5">The system design interview simulates real-life problem solving where two co-workers collaborate on an ambiguous problem and come up with a solution that meets their goals. The problem is open-ended, and there is no perfect answer. The final design is less important compared to the work you put in the design process. This allows you to demonstrate your design skill, defend your design choices, and respond to feedback in a constructive manner.<br>
系统设计面试模拟了现实中的问题解决过程，两位同事在一个模糊的问题上合作，并提出符合他们目标的解决方案。这个问题是开放式的，没有完美的答案。最终的设计比你在设计过程中投入的工作要不重要。这让你能够展示自己的设计能力，为自己的设计选择辩护，并以建设性的方式回应反馈。</p>
<p data-word-paragraph="6">Let us flip the table and consider what goes through the interviewer’s head as she walks into the conference room to meet you. The primary goal of the interviewer is to accurately assess your abilities. The last thing she wants is to give an inconclusive evaluation because the session has gone poorly and there are not enough signals. What is an interviewer looking for in a system design interview?<br>
让我们反过来看看，当面试官走进会议室与你见面时，她脑子里在想些什么。面试官的主要目标是准确评估你的能力。她最不想看到的，就是因为这次会谈进行得很糟糕、信号不够，就给出一个不定论的评价。面试官在系统设计面试中看重什么？</p>
<p data-word-paragraph="7">Many think that system design interview is all about a person&#x27;s technical design skills. It is much more than that. An effective system design interview gives strong signals about a person&#x27;s ability to collaborate, to work under pressure, and to resolve ambiguity constructively. The ability to ask good questions is also an essential skill, and many interviewers specifically look for this skill.<br>
许多人认为系统设计面试完全关乎一个人的技术设计技能。它远不止于此。一次有效的系统设计面谈能强烈传递出一个人协作能力、在压力下工作以及建设性地解决歧义的能力信号。提出好问题的能力也是一项必备技能，许多面试官特别看重这项技能。</p>
<p data-word-paragraph="8">A good interviewer also looks for red flags. Over-engineering is a real disease of many engineers as they delight in design purity and ignore tradeoffs. They are often unaware of the compounding costs of over-engineered systems, and many companies pay a high price for that ignorance. You certainly do not want to demonstrate this tendency in a system design interview. Other red flags include narrow mindedness, stubbornness, etc.<br>
一个好的面试官还会留意红旗。过度设计是许多工程师的真实病症，他们只追求设计的纯粹性，却忽视了权衡。他们往往不了解过度设计系统所带来的叠加成本，许多公司因此付出了沉重代价。你绝对不想在系统设计面试中表现出这种倾向。其他警示信号包括思想狭隘、固执等。</p>
<p data-word-paragraph="9">In this chapter, we will go over some useful tips and introduce a simple and effective framework to solve system design interview problems.<br>
在本章中，我们将介绍一些有用的建议，并介绍一个简单有效的框架来解决系统设计面试问题。</p>
<p data-word-paragraph="10">A 4-step process for effective system design interview<br>
有效系统设计面试的四步流程</p>
<p data-word-paragraph="11">Every system design interview is different. A great system design interview is open-ended and there is no one-size-fits-all solution. However, there are steps and common ground to cover in every system design interview.<br>
每一次系统设计面试都不一样。一场优秀的系统设计面试是开放式的，没有放诸四海而皆准的解决方案。然而，每次系统设计面试都需要了解一些步骤和共同点。</p>
<p data-word-paragraph="12">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="13">&quot;Why did the tiger roar?&quot;<br>
“老虎为什么咆哮？”</p>
<p data-word-paragraph="14">A hand shot up in the back of the class.<br>
一只手猛地从教室后方举起。</p>
<p data-word-paragraph="15">&quot;Yes, Jimmy?&quot;, the teacher responded.<br>
“是的，吉米？”老师回答道。</p>
<p data-word-paragraph="16">&quot;Because he was HUNGRY&quot;.<br>
“因为他饿了。”</p>
<p data-word-paragraph="17">&quot;Very good Jimmy.&quot;  “非常好，吉米。”</p>
<p data-word-paragraph="18">Throughout his childhood, Jimmy has always been the first to answer questions in the class. Whenever the teacher asks a question, there is always a kid in the classroom who loves to take a crack at the question, no matter if he knows the answer or not. That is Jimmy.<br>
在整个童年时期，吉米总是班上第一个回答问题的人。每当老师提问时，教室里总有一个孩子喜欢尝试回答这个问题，不管他是否知道答案。那是吉米。</p>
<p data-word-paragraph="19">Jimmy is an ace student. He takes pride in knowing all the answers fast. In exams, he is usually the first person to finish the questions. He is a teacher&#x27;s top choice for any academic competition.<br>
吉米是个优秀学生。他以能很快知道所有答案为傲。考试中，他通常是第一个完成题目的人。他是任何学术竞赛中教师心目中的首选。</p>
<p data-word-paragraph="20">DON&#x27;T be like Jimmy.<br>
别像吉米那样。</p>
<p data-word-paragraph="21">In a system design interview, giving out an answer quickly without thinking gives you no bonus points. Answering without a thorough understanding of the requirements is a huge red flag as the interview is not a trivia contest. There is no right answer.<br>
在系统设计面试中，快速给出答案却不加分，不会给你任何额外加分。在没有充分了解要求的情况下回答是个大警示，因为面试不是知识竞赛。没有正确答案。</p>
<p data-word-paragraph="22">So, do not jump right in to give a solution. Slow down. Think deeply and ask questions to clarify requirements and assumptions. This is extremely important.<br>
所以，不要马上跳进去给出解决方案。慢点。深入思考并提出问题以澄清需求和假设。这极其重要。</p>
<p data-word-paragraph="23">As an engineer, we like to solve hard problems and jump into the final design; however, this approach is likely to lead you to design the wrong system. One of the most important skills as an engineer is to ask the right questions, make the proper assumptions, and gather all the information needed to build a system. So, do not be afraid to ask questions.<br>
作为工程师，我们喜欢解决难题并直接投入最终设计;然而，这种做法很可能会让你设计出错误的系统。作为工程师，最重要的技能之一是提出正确的问题，做出正确的假设，并收集构建系统所需的所有信息。所以，不要害怕提问。</p>
<p data-word-paragraph="24">When you ask a question, the interviewer either answers your question directly or asks you to make your assumptions. If the latter happens, write down your assumptions on the whiteboard or paper. You might need them later.<br>
当你提问时，面试官要么直接回答你的问题，要么让你做出自己的假设。如果发生后者，请在白板或纸上写下你的假设。你以后可能会用得上。</p>
<p data-word-paragraph="25">What kind of questions to ask? Ask questions to understand the exact requirements. Here is a list of questions to help you get started:<br>
该问什么样的问题？多问问题以了解具体要求。以下是一些问题，帮助你开始：</p>
<p data-word-paragraph="26">What specific features are we going to build?<br>
我们将构建哪些具体功能？</p>
<p data-word-paragraph="27">How many users does the product have?<br>
这款产品有多少用户？</p>
<p data-word-paragraph="28">How fast does the company anticipate to scale up? What are the anticipated scales in 3 months, 6 months, and a year?<br>
公司预计多快能实现规模扩张？预计3个月、6个月和一年后的体重尺度是多少？</p>
<p data-word-paragraph="29">What is the company’s technology stack? What existing services you might leverage to simplify the design?<br>
公司的技术栈是什么？你可能会利用哪些现有服务来简化设计？</p>
<p data-word-paragraph="30">Example  示例</p>
<p data-word-paragraph="31">If you are asked to design a news feed system, you want to ask questions that help you clarify the requirements. The conversation between you and the interviewer might look like this:<br>
如果有人让你设计一个新闻推送系统，你会想问一些有助于澄清需求的问题。你和面试官之间的对话可能如下：</p>
<p data-word-paragraph="32">Candidate: Is this a mobile app? Or a web app? Or both?<br>
候选人：这是移动应用吗？或者网页应用？还是两者都有？<br>
Interviewer: Both.<br>
采访者 ：两者都有。</p>
<p data-word-paragraph="33">Candidate: What are the most important features for the product?<br>
候选人 ：产品最重要的功能有哪些？<br>
Interviewer: Ability to make a post and see friends’ news feed.<br>
采访者 ：能够发布帖子并查看好友的动态消息。</p>
<p data-word-paragraph="34">Candidate: Is the news feed sorted in reverse chronological order or a particular order? The particular order means each post is given a different weight. For instance, posts from your close friends are more important than posts from a group.<br>
候选人 ：新闻推送是按时间顺序倒序排列，还是按特定顺序排列？这种特定的顺序意味着每篇文章的权重都不同。例如，你亲密朋友的帖子比群组的帖子更重要。<br>
Interviewer: To keep things simple, let us assume the feed is sorted by reverse chronological order.<br>
采访者 ：为了简化起见，我们假设信息流是按倒序时间排序的。</p>
<p data-word-paragraph="35">Candidate: How many friends can a user have?<br>
候选人：用户最多能有多少个朋友？<br>
Interviewer: 5000<br>
采访者：5000</p>
<p data-word-paragraph="36">Candidate: What is the traffic volume?<br>
候选人 ：流量是多少？<br>
Interviewer: 10 million daily active users (DAU)<br>
采访者 ：每日活跃用户（DAU）为 1000 万</p>
<p data-word-paragraph="37">Candidate: Can feed contain images, videos, or just text?<br>
候选人 ：信息流可以包含图片、视频，还是仅包含文本？<br>
Interviewer: It can contain media files, including both images and videos.<br>
采访者 ：它可以包含媒体文件，包括图片和视频。</p>
<p data-word-paragraph="38">Above are some sample questions that you can ask your interviewer. It is important to understand the requirements and clarify ambiguities<br>
上面是你可以向面试官提问的一些示例问题。理解要求并澄清歧义非常重要</p>
<p data-word-paragraph="39">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="40">In this step, we aim to develop a high-level design and reach an agreement with the interviewer on the design. It is a great idea to collaborate with the interviewer during the process.<br>
在此阶段，我们的目标是制定一个高层次的设计，并就设计与面试官达成一致。在整个过程中与面试官合作是个很好的主意。</p>
<p data-word-paragraph="41">Come up with an initial blueprint for the design. Ask for feedback. Treat your interviewer as a teammate and work together. Many good interviewers love to talk and get involved.<br>
先拟定设计的初步蓝图。寻求反馈。把面试官当作队友，一起合作。许多优秀的面试官喜欢交流并积极参与。</p>
<p data-word-paragraph="42">Draw box diagrams with key components on the whiteboard or paper. This might include clients (mobile/web), APIs, web servers, data stores, cache, CDN, message queue, etc.<br>
在白板或纸上绘制包含关键组件的方框示意图。这可能包括客户端（移动端/网页端）、API、网页服务器、数据存储、缓存、CDN、消息队列等。</p>
<p data-word-paragraph="43">Do back-of-the-envelope calculations to evaluate if your blueprint fits the scale constraints. Think out loud. Communicate with your interviewer if back-of-the-envelope is necessary before diving into it.<br>
做一些粗略的计算，评估你的蓝图是否符合比例约束。大声思考。在开始之前，是否需要略作说明，先和面试官沟通一下。</p>
<p data-word-paragraph="44">If possible, go through a few concrete use cases. This will help you frame the high-level design. It is also likely that the use cases would help you discover edge cases you have not yet considered.<br>
如果可能的话，先梳理几个具体的使用场景。这将帮助你更好地构造高层次设计。这些用例也很可能帮助你发现尚未考虑过的边缘情况。</p>
<p data-word-paragraph="45">Should we include API endpoints and database schema here? This depends on the problem. For large design problems like “Design Google search engine”, this is a bit of too low level. For a problem like designing the backend for a multi-player poker game, this is a fair game. Communicate with your interviewer.<br>
我们应该在这里包括 API 端点和数据库模式吗？这取决于问题本身。对于像“设计谷歌搜索引擎”这样的大型设计问题，这个方案就有点太低级了。对于设计多人扑克游戏后端这样的问题，这游戏算是公平的。与面试官沟通。</p>
<p data-word-paragraph="46">Example  示例</p>
<p data-word-paragraph="47">Let us use “Design a news feed system” to demonstrate how to approach the high-level design. Here you are not required to understand how the system actually works. All the details will be explained in the &quot;Design A News Feed System&quot; chapter.<br>
让我们用“设计新闻推送系统”来演示如何着手高层次的设计。在这里，你无需理解系统实际是如何运作的。所有细节将在“设计新闻推送系统”章节中详细说明。</p>
<p data-word-paragraph="48">At the high level, the design is divided into two flows: feed publishing and news feed building.<br>
在高层面上，设计分为两个流程：新闻发布和新闻推送构建。</p>
<p data-word-paragraph="49">Feed publishing: when a user publishes a post, corresponding data is written into cache/database, and the post will be populated into friends’ news feed.<br>
动态发布：当用户发布帖子时，相关数据会被写入缓存/数据库，帖子也会被添加到好友的新闻推送中。</p>
<p data-word-paragraph="50">Newsfeed building: the news feed is built by aggregating friends’ posts in a reverse chronological order.<br>
动态消息构建：新闻源通过按逆时间顺序汇总好友的帖子来构建。</p>
<p data-word-paragraph="51">Figure 1 and Figure 2 present high-level designs for feed publishing and news feed building flows, respectively.<br>
图1和图2分别展示了新闻发布和新闻推送构建流程的高级设计。</p>
<p data-word-paragraph="52">Figure 1  图1</p>
<p data-word-paragraph="53">Figure 2  图2</p>
<p data-word-paragraph="54">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="55">At this step, you and your interviewer should have already achieved the following objectives:<br>
在此阶段，您和面试官应已实现以下目标：</p>
<p data-word-paragraph="56">Agreed on the overall goals and feature scope<br>
就总体目标和功能范围达成一致</p>
<p data-word-paragraph="57">Sketched out a high-level blueprint for the overall design<br>
为整体设计绘制了高层次蓝图</p>
<p data-word-paragraph="58">Obtained feedback from your interviewer on the high-level design<br>
从面试官那里获得了关于高层设计的反馈</p>
<p data-word-paragraph="59">Had some initial ideas about areas to focus on in deep dive based on her feedback<br>
根据她的反馈，我对深度研究中的一些初步想法</p>
<p data-word-paragraph="60">You shall work with the interviewer to identify and prioritize components in the architecture. It is worth stressing that every interview is different. Sometimes, the interviewer may give off hints that she likes focusing on high-level design. Sometimes, for a senior candidate interview, the discussion could be on the system performance characteristics, likely focusing on the bottlenecks and resource estimations. In most cases, the interviewer may want you to dig into details of some system components. For URL shortener, it is interesting to dive into the hash function design that converts a long URL to a short one. For a chat system, how to reduce latency and how to support online/offline status are two interesting topics.<br>
你应与面试官合作，识别并优先排序架构中的组件。值得强调的是，每一次面试都是不同的。有时，面试官可能会暗示她喜欢专注于高层次的设计。有时，对于高级候选人面试，讨论内容可能围绕系统性能特性展开，重点可能集中在瓶颈和资源估算上。在大多数情况下，面试官可能会希望你深入探讨某些系统组件的细节。对于 URL 缩短器，深入研究将长 URL 转换为短 URL 的哈希函数设计很有趣。对于聊天系统来说，如何降低延迟以及如何支持在线/离线状态是两个有趣的话题。</p>
<p data-word-paragraph="61">Time management is essential as it is easy to get carried away with minute details that do not demonstrate your abilities. You must be armed with signals to show your interviewer. Try not to get into unnecessary details. For example, talking about the EdgeRank algorithm of Facebook feed ranking in detail is not ideal during a system design interview as this takes much precious time and does not prove your ability in designing a scalable system.<br>
时间管理至关重要，因为很容易被那些无法体现你能力的细节所迷惑。你必须准备好信号，向面试官展示。尽量不要讲不必要的细节。例如，在系统设计面试中详细讨论 Facebook 动态排名的 EdgeRank 算法并不理想，因为这耗费大量宝贵时间，并不能证明你设计可扩展系统的能力。</p>
<p data-word-paragraph="62">Example  示例</p>
<p data-word-paragraph="63">At this point, we have discussed the high-level design for a news feed system, and the interviewer is happy with your proposal. Next, we will investigate two of the most important use cases:<br>
此时，我们已经讨论了新闻推送系统的高层设计，采访者对你的提案感到满意。接下来，我们将探讨两个最重要的应用场景：</p>
<p data-word-paragraph="64">1. Feed publishing  1. 订阅发布</p>
<p data-word-paragraph="65">2. News feed retrieval<br>
2. 新闻推送检索</p>
<p data-word-paragraph="66">Figure 3 and Figure 4 show the detailed design for the two use cases, which will be explained in detail in the &quot;Design A News Feed System&quot; chapter.<br>
图 3 和图 4 展示了这两种使用场景的详细设计，将在“设计新闻源系统”章节中详细说明。</p>
<p data-word-paragraph="67">Figure 3  图3</p>
<p data-word-paragraph="68">Figure 4  图4</p>
<p data-word-paragraph="69">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="70">In this final step, the interviewer might ask you a few follow-up questions or give you the freedom to discuss other additional points. Here are a few directions to follow:<br>
在最后一步，面试官可能会问你一些后续问题，或者允许你讨论其他补充点。以下是一些可遵循的指导：</p>
<p data-word-paragraph="71">The interviewer might want you to identify the system bottlenecks and discuss potential improvements. Never say your design is perfect and nothing can be improved. There is always something to improve upon. This is a great opportunity to show your critical thinking and leave a good final impression.<br>
面试官可能希望你识别系统瓶颈并讨论潜在改进。永远不要说你的设计完美无缺，也别说什么都没法改进。总有需要改进的地方。这是一个展示批判性思维、留下良好最终印象的绝佳机会。</p>
<p data-word-paragraph="72">It could be useful to give the interviewer a recap of your design. This is particularly important if you suggested a few solutions. Refreshing your interviewer’s memory can be helpful after a long session.<br>
给面试官回顾一下你的设计可能会很有帮助。如果你提出了几个解决方案，这一点尤其重要。在长时间的面试后，让面试官回忆一下会很有帮助。</p>
<p data-word-paragraph="73">Error cases (server failure, network loss, etc.) are interesting to talk about.<br>
讨论错误案例（服务器故障、网络中断等）很有趣。</p>
<p data-word-paragraph="74">Operation issues are worth mentioning. How do you monitor metrics and error logs? How to roll out the system?<br>
运营方面的问题值得一提。你如何监控指标和错误日志？如何推广该系统？</p>
<p data-word-paragraph="75">How to handle the next scale curve is also an interesting topic. For example, if your current design supports 1 million users, what changes do you need to make to support 10 million users?<br>
如何处理下一个刻度曲线也是一个有趣的话题。例如，如果你当前的设计支持 100 万用户，那么为了支持 1000 万用户，你需要做哪些修改？</p>
<p data-word-paragraph="76">Propose other refinements you need if you had more time.<br>
如果有更多时间，可以提出其他需要改进的地方。</p>
<p data-word-paragraph="77">To wrap up, we summarize a list of the Dos and Don’ts.<br>
最后，我们总结了“该做与不该做”的清单。</p>
<p data-word-paragraph="78">Dos  二</p>
<p data-word-paragraph="79">Always ask for clarification. Do not assume your assumption is correct.<br>
一定要主动询问澄清。不要假定你的假设是正确的。</p>
<p data-word-paragraph="80">Understand the requirements of the problem.<br>
了解问题的要求。</p>
<p data-word-paragraph="81">There is neither the right answer nor the best answer. A solution designed to solve the problems of a young startup is different from that of an established company with millions of users. Make sure you understand the requirements.<br>
既没有正确答案，也没有最佳答案。一个旨在解决年轻初创公司问题的解决方案，与一家拥有数百万用户的成熟公司所设计的方案是不同的。确保你了解相关要求。</p>
<p data-word-paragraph="82">Let the interviewer know what you are thinking. Communicate with your interview.<br>
让面试官知道你的想法。在面试时沟通。</p>
<p data-word-paragraph="83">Suggest multiple approaches if possible.<br>
如果可能，建议多种方法。</p>
<p data-word-paragraph="84">Once you agree with your interviewer on the blueprint, go into details on each component. Design the most critical components first.<br>
一旦你和面试官就蓝图达成一致，就详细介绍每个组成部分。先设计最关键的组件。</p>
<p data-word-paragraph="85">Bounce ideas off the interviewer. A good interviewer works with you as a teammate.<br>
和面试官交流想法。一个好的面试官会把你当作队友来和你一起工作。</p>
<p data-word-paragraph="86">Never give up.  永远不要放弃。</p>
<p data-word-paragraph="87">Don’ts  禁忌</p>
<p data-word-paragraph="88">Don&#x27;t be unprepared for typical interview questions.<br>
不要对典型的面试问题毫无准备。</p>
<p data-word-paragraph="89">Don’t jump into a solution without clarifying the requirements and assumptions.<br>
不要在未明确要求和假设的情况下贸然下结论。</p>
<p data-word-paragraph="90">Don’t go into too much detail on a single component in the beginning. Give the high-level design first then drills down.<br>
一开始不要对某个单一部件做过多细节。先给出高层设计，然后再深入挖掘。</p>
<p data-word-paragraph="91">If you get stuck, don&#x27;t hesitate to ask for hints.<br>
如果遇到卡住了，不要犹豫，随时向他们索取提示。</p>
<p data-word-paragraph="92">Again, communicate. Don&#x27;t think in silence.<br>
再次强调，沟通。不要沉默思考。</p>
<p data-word-paragraph="93">Don’t think your interview is done once you give the design. You are not done until your interviewer says you are done. Ask for feedback early and often.<br>
别以为你提交了设计稿就面试结束了。直到面试官说你结束了，你才算结束。尽早且经常寻求反馈。</p>
<p data-word-paragraph="94">Time allocation on each step<br>
每个步骤的时间分配</p>
<p data-word-paragraph="95">System design interview questions are usually very broad, and 45 minutes or an hour is not enough to cover the entire design. Time management is essential. How much time should you spend on each step? The following is a very rough guide on distributing your time in a 45-minute interview session. Please remember this is a rough estimate, and the actual time distribution depends on the scope of the problem and the requirements from the interviewer.<br>
系统设计面试的问题通常非常宽泛，45分钟或一小时不足以涵盖整个设计。时间管理至关重要。每个步骤应该花多少时间？以下是关于在45分钟面试中分配时间的非常粗略指南。请记住，这只是一个粗略估计，实际时间分配取决于问题的范围以及面试官的要求。</p>
<p data-word-paragraph="96">Step 1 Understand the problem and establish design scope: 3 - 10 minutes<br>
步骤 1 了解问题并确定设计范围：3 - 10 分钟</p>
<p data-word-paragraph="97">Step 2 Propose high-level design and get buy-in: 10 - 15 minutes<br>
步骤2 提出高层次设计并获得认可：10 - 15 分钟</p>
<p data-word-paragraph="98">Step 3 Design deep dive: 10 - 25 minutes<br>
步骤3 设计深度分析：10 - 25 分钟</p>
<p data-word-paragraph="99">Step 4 Wrap: 3 - 5 minutes<br>
步骤4 包裹：3 - 5分钟</p>
</div>

你一直想去的那家公司终于邀请你参加现场面试了。招聘协调员把当天的日程表发了过来。你从上往下扫了一眼，感觉还不错，直到看到这一项——**系统设计面试**。
{#purpose}

系统设计面试常常让人望而生畏。面试官可能只问一句：“要你来设计知名产品 X，你会怎么做？”题意含糊，范围又大得离谱。你心里犯嘀咕，完全可以理解。毕竟，一款风靡一时的产品，动辄要几百甚至上千名工程师才能做出来，谁能在一个小时内把它设计出来？

好消息是，没人指望你做到这一点。现实中的系统设计极其复杂。谷歌搜索用起来再简单不过，可要让它这么好用，背后需要的技术多得惊人。既然没人指望你在一小时内设计出这样一个系统，为什么还要安排这场面试呢？

系统设计面试模拟的是工作中解决问题的情形。两个同事面对一个还没说清楚的问题，一起想办法，找出一个能达到目标的方案。问题是开放的，没有完美答案。比起最后交出的设计，你在设计过程中做了哪些工作更为重要。你可以借此展示自己的设计能力，说明为什么这样取舍，也可以让对方看到你如何建设性地回应反馈。

换个角度想想。面试官走进会议室来见你时，她在想什么？她最想做的是准确判断你的能力。她最不愿看到的情形，恐怕就是面试进行得不顺利，能作为判断依据的表现太少，最后没法给出明确的评价。那么，面试官究竟想看什么？
{#assessment}

许多人以为，系统设计面试考的全是技术设计能力。其实，面试组织得好，还能看出一个人能否与人协作、能否在压力下工作，以及能否把含糊的问题一步步弄清楚。**能提出好问题** 也很重要，许多面试官会特意留意这一点。

好的面试官还会留心一些危险信号。许多工程师都有 **过度设计** 的毛病。他们一心追求设计上的纯粹，忽略了其中的取舍，往往也没意识到过度设计带来的成本会不断累积。许多公司为此付出了高昂的代价。你当然不希望在面试中表现出这种倾向。思路狭窄、固执己见等也会让面试官有所顾虑。

这一章会介绍一些实用技巧，再给出一套简单有效的框架，帮你应对系统设计面试题。

## 系统设计面试的四个步骤 {#framework}

每场系统设计面试都不一样。好的系统设计题是开放式的，没有一套解法能包打天下。不过，有些步骤和要点，每场面试都值得走一遍。

### 第一步　理解问题，确定设计范围 {#scope}

> “老虎为什么会吼？”
>
> 教室后排立刻有人举起了手。
>
> “吉米，你来说？”老师问。
>
> “因为它**饿了**！”
>
> “很好，吉米。”

吉米从小就总是班上第一个抢答的孩子。每当老师提问，班里总有那么一个孩子，不管知不知道答案，都想先试一试。吉米就是这样的孩子。

吉米是个尖子生，什么题都能很快答上来，他也以此为荣。考试时，他通常第一个答完卷。只要有学科竞赛，老师头一个想到的就是他。

**别学吉米。**

在系统设计面试里，不假思索地抢答不会加分。需求还没弄清楚就急着给答案，反倒会让面试官大为警惕。这里用不着像参加知识竞赛那样抢答，题目也没有唯一正确的答案。

先别急着给出方案。慢下来，仔细想想，**通过提问弄清需求和假设**。这一步非常重要。

工程师喜欢解难题，常常恨不得一步跳到最终设计。结果很可能忙了半天，才发现自己从一开始就弄错了要解决的问题。提出恰当的问题，作出合理的假设，收集构建系统所需的全部信息，是工程师最重要的本领之一。尽管开口问吧。

你提问时，面试官可能直接告诉你答案，也可能让你自己作出假设。遇到后一种情况，把假设写在白板或纸上，后面可能还要用到。

该问些什么？从能帮你确定具体需求的问题问起。

- 我们到底要做哪些功能？
- 这个产品有多少用户？
- 公司预计业务会增长得多快？3 个月、6 个月和 1 年后，规模分别会有多大？
- 公司用的是什么技术栈？有哪些现成服务可以复用，让设计更简单？

#### 示例一　先问清楚用户怎样看好友动态 {#feed-questions}

假设题目是“设计一个动态流系统（News Feed）”。为了问清需求，你和面试官之间可能会有这样一段对话。

**候选人**　要做移动应用、Web 应用，还是两者都做？\
**面试官**　两者都做。

**候选人**　这个产品最重要的功能有哪些？\
**面试官**　用户能发帖，也能看到好友发布的动态。

**候选人**　动态流按时间倒序排列，还是另有排序规则？比如，给每条帖子分配不同的权重，让亲密好友的帖子排在群组帖子前面。\
**面试官**　为简单起见，就按时间倒序排吧。

**候选人**　一个用户最多可以有多少位好友？\
**面试官**　5,000 位。

**候选人**　访问量有多大？\
**面试官**　每天有 1,000 万活跃用户（DAU）。

**候选人**　动态里可以有图片和视频吗？还是只能发文字？\
**面试官**　可以包含媒体文件，图片和视频都支持。

这些只是你可以问面试官的几个例子。关键在于理解需求，把含糊的地方问清楚。

### 第二步　给出总体设计，与面试官达成共识 {#high-level}

这一步的目标是拿出一份总体设计，并与面试官就方案达成一致。设计的过程中，最好能和面试官一起讨论。

- **先勾勒一个初步方案，听听对方的意见。** 把面试官当作队友，一起完成设计。很多优秀的面试官都乐于讨论，也愿意参与进来。
- **在白板或纸上画出关键组件的方框图。** 图里可以有客户端（移动端或 Web 端）、API、Web 服务器、数据存储、缓存、内容分发网络（CDN）、消息队列等。
- **粗略估算一下，看看方案能否支撑要求的规模。** 把思考过程说出来。动手算之前，先和面试官确认一下是否有必要做这番估算。

如果可以，挑几个具体用例，沿着图走一遍。这样既能帮你理清总体设计，也很可能让你发现一些先前没想到的边界情况。

这时要不要列出 API 端点，画出数据库模式？得看题目。像“设计谷歌搜索引擎”这样的大题，这个阶段就谈这些细节有点太早。要是设计一款多人扑克游戏的后端，讨论这些就很合适。和面试官商量一下。

#### 示例二　画出发帖和构建动态流的两条流程 {#feed-overview}

还是用“设计一个动态流系统”来看看怎样着手做总体设计。读到这里，你暂时不必弄懂整个系统究竟怎样运作。具体细节会在《设计动态流系统》一章中讲解。

从整体上看，设计可以分成两条流程。

- **发布动态（Feed publishing）。** 用户发帖时，系统将相关数据写入缓存或数据库，并把这条帖子加入好友的动态流。
- **构建动态流（News feed building）。** 系统汇集好友发布的帖子，按时间倒序排列，组成用户看到的动态流。

[图 3-1](#fig-3-1)和[图 3-2](#fig-3-2)分别展示了这两条流程的总体设计。

**图 3-1.** 发布动态的总体设计。Web 服务器把请求分给帖子服务、扇出服务和通知服务。

![发布动态的总体设计。Web 服务器把请求分给帖子服务、扇出服务和通知服务。](/design-notes/cases/ch3/fig-3-1.svg)

**图 3-2.** 构建动态流的总体设计。动态流服务从动态流缓存读取数据。

![构建动态流的总体设计。动态流服务从动态流缓存读取数据。](/design-notes/cases/ch3/fig-3-2.svg)

### 第三步　深入设计关键组件 {#deep-dive}

走到这一步，你和面试官应该已经做到了以下几点。

- 就系统的总体目标和功能范围达成了一致。
- 画出了整个系统的设计草图。
- 你已经听取了面试官对总体设计的意见。
- 根据这些反馈，你对接下来要深入讨论哪些地方已经有了初步想法。

接下来，和面试官一起找出架构中的关键组件，决定先讨论哪些。值得再强调一次，每场面试都不一样。有时，面试官会暗示你，她更想把重点放在总体设计上。面试资深工程师时，讨论也可能围绕系统的性能特点展开，尤其是瓶颈在哪里、需要多少资源。

大多数时候，面试官会希望你深入讲讲某几个组件的设计。例如，设计短网址服务时，值得细谈的是怎样设计一个哈希函数，把长网址转换成短网址。设计聊天系统时，如何降低延迟、如何支持用户的在线和离线状态，都是值得探讨的话题。

**一定要管好时间。** 人很容易一头扎进琐碎的细节里，而那些细节并不能体现你的能力。你得让面试官有机会看到你的本事，尽量别在无关紧要的细节上打转。比如，在系统设计面试时，花很长时间讲解 Facebook 给动态流排序用的 EdgeRank 算法，就不太合适。这样做会占去宝贵的时间，也很难说明你能设计一个可扩展的系统。

#### 示例三　沿着发帖和读取动态流的路径深入讨论 {#feed-detail}

到这里，我们已经讨论过动态流系统的总体设计，面试官也认可了方案。接下来，深入研究其中两个最重要的用例。

1. 发布动态。
2. 读取动态流。

[图 3-3](#fig-3-3)和[图 3-4](#fig-3-4)分别给出了这两个用例的详细设计。《设计动态流系统》一章会逐一解释其中的细节。

**图 3-3.** 发布动态的详细设计。扇出服务查询好友信息，把任务放入消息队列，再由后台工作进程更新动态流缓存。

![发布动态的详细设计。扇出服务查询好友信息，把任务放入消息队列，再由后台工作进程更新动态流缓存。](/design-notes/cases/ch3/fig-3-3.svg)

**图 3-4.** 读取动态流的详细设计。动态流服务读取动态流缓存，再取出用户和帖子数据，最后由 Web 服务器把结果返回给客户端。

![读取动态流的详细设计。动态流服务读取动态流缓存，再取出用户和帖子数据，最后由 Web 服务器把结果返回给客户端。](/design-notes/cases/ch3/fig-3-4.svg)

### 第四步　收尾 {#wrap-up}

最后，面试官可能会再追问几个问题，也可能让你自由发挥，谈谈还想补充些什么。可以从下面几个方向入手。

- **找出瓶颈，讨论改进办法。** 面试官可能想听听你认为系统的瓶颈在哪里、可以怎样改进。千万别说设计已经完美无缺，没什么可改的。总有地方值得改进。你可以借此展示自己的批判性思维，给面试官留下好印象。
- **简要回顾方案。** 如果你提出过几种方案，这一点尤其有用。聊了这么长时间，帮面试官回忆一下前面的讨论很有必要。
- **讨论出错的情形。** 服务器发生故障、网络连接中断等情况都值得谈一谈。
- **谈谈运维。** 怎样监控系统指标、查看错误日志？怎样把系统发布上线？
- **考虑下一轮增长。** 假如当前的设计能支撑 100 万用户，要支撑 1,000 万用户，需要做哪些改动？
- **提出其他改进。** 如果时间再多一些，你还会完善哪些地方？

最后，我们把面试中值得做的事和应该避免的做法归纳一下。

#### 建议这样做 {#dos}

1. 有疑问就请对方澄清。别想当然地认定自己的假设一定成立。
2. 弄懂题目的需求。
3. 这类问题没有唯一正确的答案，也没有放之四海而皆准的最佳方案。刚起步的创业公司和拥有数百万用户的成熟企业，面临的问题不同，需要的方案也不同。务必弄清需求。
4. 让面试官知道你在想什么，和对方保持交流。
5. 条件允许时，提出几种不同的办法。
6. 和面试官就总体方案达成一致后，再深入讨论各个组件。先设计最关键的组件。
7. 把想法说给面试官听，和对方来回推敲。好的面试官会像队友一样和你合作。
8. 别放弃。

#### 尽量避免这些做法 {#donts}

1. 对常见的面试题毫无准备。
2. 还没澄清需求和假设，就急着给方案。
3. 一开始就对着某个组件大谈细节。应该先给出总体设计，再逐步深入。
4. 卡住了也不肯开口。遇到困难时，尽管向面试官要一点提示。
5. 一声不吭地自己想。再强调一次，要和面试官交流。
6. 以为讲完设计面试就结束了。面试官说结束，面试才算结束。尽早听取反馈，之后也要经常征求意见。

### 每一步该花多长时间？ {#timing}

系统设计题通常涉及面很广，45 分钟甚至 1 小时都不够把整个设计讲完。管理好时间至关重要。那么，每一步该花多久？

以 **45 分钟** 的面试为例，可以大致这样分配时间。请记住，这只是一个粗略的参考，实际分配还要看题目的范围和面试官的要求。

1. **理解问题，确定设计范围**　3～10 分钟。
2. **就总体设计达成共识**　10～15 分钟。
3. **深入设计关键组件**　10～25 分钟。
4. **收尾**　3～5 分钟。

## 一、术语、人物与事件 {#review}

共 63 组词条。展开主题可以查阅术语，标有【补充】的条目解释原文没有展开的基础概念。

<details class="recall">
  <summary>面试里的人与事 · 9 组</summary>
  <div><ul>
<li><strong>现场面试（On-site interview）</strong>　候选人到公司参加面试。开篇中，招聘协调员提前把当天的安排发给了候选人。</li>
<li><strong>系统设计面试</strong>　候选人和面试官围绕一个尚不明确的问题，一起找出满足目标的系统方案。</li>
<li><strong>开放式问题</strong>　同一道题可以有多种合理答案，怎样选择要看具体需求。</li>
<li><strong>判断依据（Signals）</strong>　面试官能从你的表现中观察到的能力。例如，主动询问排序规则，能说明你在检查需求是否明确。</li>
<li><strong>危险信号（Red flags）</strong>　让面试官心生顾虑的表现，例如拒绝听取意见，或没问清楚就开始设计。</li>
<li><strong>过度设计（Over-engineering）</strong>　为追求设计上的纯粹，加入超出当前需要的复杂性，忽视随之累积的成本。</li>
<li><strong>权衡（Trade-off）</strong>　【补充】选择一种做法时，说明它带来的好处和需要付出的代价。</li>
<li><strong>吉米与老虎的故事</strong>　吉米是课堂上总抢着答题的尖子生。作者借他的故事提醒读者，答得快并不能证明你已经理解了问题。</li>
<li><strong>谷歌搜索</strong>　本章用它说明，用户眼中很简单的产品，背后可能有极其复杂的技术。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>需求与设计范围 · 12 组</summary>
  <div><ul>
<li><strong>需求（Requirements）</strong>　系统要为哪些人做哪些事，还要满足哪些条件。例如，既能发帖，又能看到好友的动态。</li>
<li><strong>设计范围（Scope）</strong>　这次讨论要解决哪些问题、深入到什么程度。把排序限定为按时间倒序，就缩小了这道题的范围。</li>
<li><strong>假设（Assumption）</strong>　信息不足时，先约定一个条件，让推理能继续。自己作出的假设要写下来，方便之后核对。</li>
<li><strong>规模（Scale）</strong>　系统面对多少用户、多少请求或多少数据。本章既问当前规模，也问未来的增长预期。</li>
<li><strong>技术栈（Technology stack）</strong>　【补充】团队搭建系统时使用的语言、框架、数据库等技术的组合。</li>
<li><strong>复用服务</strong>　让已有服务承担一部分工作，减少本次设计要解决的问题。</li>
<li><strong>动态流（News Feed）</strong>　用户打开应用时能看到的一串动态。本章的动态来自好友发布的帖子。</li>
<li><strong>时间倒序</strong>　按发布时间从新到旧排列，最新的帖子在最前面。</li>
<li><strong>权重（Weight）</strong>　用来表示帖子相对重要性的数值。面试对话举例说，可以让亲密好友的帖子比群组帖子更重要。</li>
<li><strong>日活跃用户数（DAU）</strong>　一天内使用产品的活跃用户人数。示例中的日活是 1,000 万。</li>
<li><strong>访问量（Traffic volume）</strong>　【补充】用来描述系统承受的访问规模，问这个问题时需要弄清计量单位。人数和请求数是两种不同的量。</li>
<li><strong>媒体文件（Media files）</strong>　动态里附带的图片、视频等文件。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>从总体设计到用例 · 13 组</summary>
  <div><ul>
<li><strong>总体设计（High-level design）</strong>　先说明系统由哪些主要部分组成，彼此如何配合，再选择值得细谈的部分。</li>
<li><strong>达成共识（Get buy-in）</strong>　在继续深入之前，和面试官确认对方认可总体方案和讨论方向。</li>
<li><strong>方框图（Box diagram）</strong>　用方框代表组件，用连线或箭头画出它们的联系。</li>
<li><strong>客户端（Client）</strong>　【补充】用户用来发起请求、查看结果的程序。图里的浏览器和移动应用都是客户端。</li>
<li><strong>API 与 API 端点</strong>　【补充】API 约定程序怎样互相调用。端点是其中一个具体的访问入口，例如图中的 <code>/v1/me/feed</code>。</li>
<li><strong>数据存储（Data store）</strong>　【补充】用于保存和读取数据的系统，是比某一种具体数据库更宽泛的称呼。</li>
<li><strong>数据库模式（Database schema）</strong>　【补充】规定数据怎样组织的结构定义。例如，帖子有哪些字段，怎样关联作者。</li>
<li><strong>缓存（Cache）</strong>　【补充】把常用数据暂存在便于快速访问的地方，供后续请求读取。</li>
<li><strong>内容分发网络（CDN）</strong>　【补充】把图片、视频等内容分布到不同地点的节点上，让用户能从较近的节点获取内容。</li>
<li><strong>消息队列（Message queue）</strong>　【补充】先收下待处理的消息，再交给后台程序处理。图中用它连接扇出服务与工作进程。</li>
<li><strong>粗略估算</strong>　利用假设和常见数据，快速判断方案能否支撑目标规模。<a href="/design-notes/cases/ch2/#qps">第 2 章的发推量估算</a>就是一例。</li>
<li><strong>用例（Use case）</strong>　用户为了完成一件事，怎样与系统交互。发一条帖子和读取动态流是两个用例。</li>
<li><strong>边界情况（Edge case）</strong>　【补充】容易在常规流程中漏掉的特殊情形，例如刚注册的用户还没有任何好友。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>读懂四幅动态流架构图 · 15 组</summary>
  <div><ul>
<li><strong>域名系统（DNS）</strong>　【补充】帮助客户端把域名解析成可以访问的网络地址。</li>
<li><strong>负载均衡器（Load balancer）</strong>　【补充】把到来的请求分配给多台服务器。</li>
<li><strong>Web 服务器（Web servers）</strong>　【补充】接收客户端请求，再交给相应的后端服务处理。详细图还在这一层画出了身份验证和限流。</li>
<li><strong>身份验证（Authentication）</strong>　【补充】确认发起请求的是谁。图中 <code>auth_token</code> 表示用于验证身份的令牌。</li>
<li><strong>限流（Rate limiting）</strong>　【补充】限制一段时间内允许通过的请求数量。</li>
<li><strong>帖子服务（Post Service）</strong>　负责处理用户发布的帖子。图中它连接帖子缓存，缓存再连接帖子数据库。</li>
<li><strong>帖子缓存与帖子数据库（Post Cache / Post DB）</strong>　【补充】前者用于快速取用帖子数据，后者用于保存帖子记录。</li>
<li><strong>扇出（Fanout）</strong>　【补充】一次操作引出面向多个接收者的工作。在本例中，一个人发帖，会影响多位好友的动态流。</li>
<li><strong>扇出服务（Fanout Service）</strong>　找出发帖人的好友，获取相关用户数据，把分发任务送入消息队列。</li>
<li><strong>图数据库（Graph DB）</strong>　【补充】适合用点和连接来表示对象及其关系的数据库。图中用它查询好友编号。</li>
<li><strong>用户缓存与用户数据库（User Cache / User DB）</strong>　图中用于获取用户资料的两个组件，发帖和读动态时都可能用到。</li>
<li><strong>扇出工作进程（Fanout Workers）</strong>　从消息队列取出任务并更新动态流缓存的后台程序。</li>
<li><strong>通知服务（Notification Service）</strong>　发帖流程中负责通知的组件。本章没有展开通知怎样发送。</li>
<li><strong>动态流缓存（News Feed Cache）</strong>　保存供读取的动态流数据。发帖流程会更新它，读取流程会访问它。</li>
<li><strong>动态流服务（News Feed Service）</strong>　处理查看动态流的请求。详细图显示它还要获取用户资料和帖子内容。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>深入设计、故障与运维 · 14 组</summary>
  <div><ul>
<li><strong>深入设计（Design deep dive）</strong>　总体方案确定后，选出最关键的部分，具体讨论它怎么工作、有什么限制。</li>
<li><strong>系统瓶颈（Bottleneck）</strong>　【补充】限制整个系统处理能力的环节。面试收尾时可以说明怎样识别和改善它。</li>
<li><strong>资源估算</strong>　【补充】根据目标规模推算需要多少计算、存储等资源。</li>
<li><strong>短网址服务（URL shortener）</strong>　【补充】把一条长网址转换成较短的网址，方便使用和分享。</li>
<li><strong>哈希函数（Hash function）</strong>　【补充】按规则把输入映射成一个值。作者用长网址到短网址的转换来说明可以深入讨论的设计问题。</li>
<li><strong>延迟（Latency）</strong>　【补充】完成一次操作需要等待多久。在聊天系统里，可以关注消息从发出到送达需要多长时间。</li>
<li><strong>在线与离线状态</strong>　聊天系统用来表示用户当前是否在线的信息。</li>
<li><strong>EdgeRank</strong>　作者举出的 Facebook 动态排序算法。过多讨论它的细节，可能挤占展示系统扩展能力的时间。</li>
<li><strong>可扩展性（Scalability）</strong>　【补充】负载增长后，系统仍能通过扩充资源或调整设计来满足需求的能力。</li>
<li><strong>服务器故障与网络中断</strong>　本章建议在收尾时讨论的两类异常，一类是机器或服务出了问题，另一类是通信出了问题。</li>
<li><strong>运维（Operations）</strong>　系统上线和运行期间的工作，包括发布、监控指标和查看错误日志。</li>
<li><strong>监控指标与错误日志</strong>　【补充】指标用数值反映系统状况，错误日志记录具体出错的情况。</li>
<li><strong>发布上线（Rollout）</strong>　【补充】把系统或新版本部署到实际运行环境，让用户可以使用。</li>
<li><strong>收尾（Wrap-up）</strong>　回顾方案、回答追问，并讨论瓶颈、故障、运维和下一阶段的改进。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

系统设计面试考察你怎样和别人一起把模糊的问题说清楚，再做出有依据的选择。先确认需求和范围，画出总体方案，与面试官核对方向。接着挑最关键的用例深入讨论，例如一个人发帖后，好友怎样在自己的动态流里看到它。最后回顾取舍，讨论故障、运维和增长后的改进方向。

### 【补充】用 45 分钟练一次动态流设计 {#practice}

下面是一种练习安排，四段用时都落在原文给出的范围内。每段结束时，试着不看笔记回答右栏的问题。

| 用时 | 练习阶段与自测问题 |
|:---|:---|
| 7 分钟 | [澄清需求](#feed-questions)　用户能做什么？好友动态按什么顺序展示？ |
| 13 分钟 | [总体设计](#feed-overview)　用户发帖和好友看帖分别经过哪些组件？ |
| 20 分钟 | [深入设计](#feed-detail)　一个人发帖，哪些好友的动态流会更新？谁负责更新？ |
| 5 分钟 | [回顾与改进](#wrap-up)　如果后台处理任务的速度跟不上发帖速度，好友会看到什么？ |

最后一个问题可以顺着两张图回答。看[图 3-3](#fig-3-3)，扇出工作进程要先处理队列中的任务，才能更新动态流缓存。再看[图 3-4](#fig-3-4)，好友打开页面时，动态流服务会读这份缓存。如果更新任务还在排队，好友这次刷新就可能暂时看不到新帖。

【补充】这时可以向面试官继续确认一个条件——**从发帖到好友看见新帖，允许有多长的延迟？**

## 三、按原文顺序梳理的 118 个知识点 {#study-points}

「核心」标出面试中的关键判断，「支撑」解释具体做法和图中步骤，「背景」保留故事、例子和题设。每组都可以跳回对应的译文或架构图。

### 面试想了解什么 {#study-purpose}

[回看译文 · 从现场面试说起](#purpose)
{.study-source}

1. *背景* **题目的样子**　面试官可能只给一个产品名，让你设计与之类似的系统。
2. *支撑* **时间和工程量**　几百上千名工程师共同完成的产品，很难在一小时里把设计细节全部讲完。
3. *背景* **谷歌搜索**　用户感受到的简单，背后可能有庞大的技术系统在支撑。
4. *核心* **模拟真实协作**　面试模拟两位同事一起弄清模糊问题、找到可行方案的过程。
5. *核心* **答案是开放的**　满足目标的方案可能有多个，面试没有完美的标准答案。
6. *核心* **过程比成品重要**　设计过程能让面试官看到你怎样思考、论证选择和回应反馈。

### 面试官怎样判断你的能力 {#study-assessment}

[回看译文 · 面试官的视角](#assessment)
{.study-source}

7. *核心* **评价依据**　面试官需要观察到足够多的具体表现，才能作出明确判断。
8. *支撑* **技术设计**　候选人要展示自己怎样设计系统，并为设计选择给出理由。
9. *支撑* **协作能力**　面对开放问题时，双方能否一起推进设计也是考察内容。
10. *支撑* **抗压能力**　面试官会观察候选人在压力下怎样工作。
11. *支撑* **处理模糊问题**　题意不清时，候选人需要主动把问题弄清楚。
12. *核心* **提问能力**　许多面试官会特意观察候选人能否提出有用的问题。
13. *核心* **过度设计**　过分追求形式上的纯粹，容易忽视方案的实际代价。
14. *支撑* **累积成本**　过度设计的代价会不断叠加，最终可能让公司付出高昂成本。
15. *支撑* **态度上的风险**　思路狭窄、固执己见都会妨碍共同解决问题。

### 先弄清楚究竟要做什么 {#study-framework}

[回看译文 · 四步流程与第一步](#framework)
{.study-source}

16. *核心* **框架的适用范围**　各场面试的题目和解法不同，仍有一些共同的讨论步骤。
17. *背景* **吉米抢答**　吉米在课堂上抢着回答老虎为什么吼，说明他习惯了追求答题速度。
18. *核心* **速度不加分**　需求尚不明确就给出设计，会让面试官怀疑你的判断。
19. *支撑* **过早设计的代价**　即使工程实现很出色，也可能解决了错误的问题。
20. *核心* **先提问**　先收集设计所需的信息，再作出合理假设。
21. *支撑* **面试官给出答案**　将对方明确给出的条件作为后续设计依据。
22. *支撑* **面试官让你设定条件**　把自己的假设写在白板或纸上，以便后面回看。
23. *核心* **功能范围**　先问清这次究竟要做哪些功能。
24. *支撑* **当前规模**　确认产品目前有多少用户。
25. *支撑* **增长预期**　分别询问 3 个月、6 个月和 1 年后的预期规模。
26. *支撑* **技术背景**　了解公司现有的技术栈。
27. *支撑* **复用机会**　询问哪些已有服务能用来简化方案。

### 动态流的六轮问答 {#study-feed-questions}

[回看译文 · 动态流需求对话](#feed-questions)
{.study-source}

28. *支撑* **客户端范围**　移动端和 Web 端都要支持。
29. *核心* **核心功能**　用户能发帖，也能查看好友动态。
30. *支撑* **排序备选方案**　可以给不同帖子分配不同权重，例如优先展示亲密好友的帖子。
31. *核心* **确定排序方式**　本次为简化设计，选择按发布时间从新到旧排列。
32. *背景* **好友数上限**　一位用户最多有 5,000 位好友。
33. *背景* **活跃用户规模**　面试官给出的规模是 1,000 万日活跃用户。
34. *支撑* **内容范围**　除文字外，动态也可以包含图片和视频。
35. *核心* **示例的意义**　每轮提问都应帮助确定需求，消除会影响设计的歧义。

### 把总体方案交给双方讨论 {#study-high-level}

[回看译文 · 第二步的讨论方法](#high-level)
{.study-source}

36. *核心* **第二步的目标**　提出总体设计，确认面试官认可方案。
37. *支撑* **初稿的作用**　先给出一版可以讨论的草图，再请对方反馈。
38. *核心* **与面试官合作**　把对方当作队友，邀请对方一起推敲设计。
39. *支撑* **画图的方法**　在白板或纸上用方框画出关键组件。
40. *支撑* **请求入口**　可以画出移动端、Web 端、API 和 Web 服务器。
41. *支撑* **数据与分发组件**　按题目需要加入数据存储、缓存、CDN 和消息队列。
42. *核心* **估算的目的**　用粗略估算检验总体设计能否支撑要求的规模。
43. *支撑* **先确认再计算**　开始估算前，和面试官确认是否需要展开这部分。
44. *支撑* **说出思路**　让面试官听到推算过程，方便一起检查思路。
45. *支撑* **走具体用例**　按实际使用场景走一遍，能帮助梳理总体设计。
46. *支撑* **发现遗漏**　用例推演可能暴露之前没有想到的边界情况。
47. *核心* **确定讨论粒度**　总体设计阶段要不要讲 API 端点和数据库模式，取决于题目范围和面试官的意见。
48. *背景* **搜索引擎**　设计谷歌搜索这样的大系统时，开头就谈端点与数据库模式可能过细。
49. *背景* **多人扑克游戏**　设计多人扑克游戏后端时，端点和数据库模式可以是合适的话题。

### 看懂两张总体设计图 {#study-feed-overview}

[回看译文 · 发布与构建的总体设计](#feed-overview)
{.study-source}

50. *核心* **拆分流程**　把动态流系统拆成发布动态和构建动态流两条流程。
51. *支撑* **保存帖子**　用户发帖时，系统将相关数据写入缓存或数据库。
52. *支撑* **更新好友动态**　发布的帖子还会进入好友的动态流。
53. *核心* **构建动态流**　汇集好友的帖子并按时间倒序排列。
54. *支撑* **共同入口**　两图中，浏览器和移动应用发出的请求都经过负载均衡器到达 Web 服务器。
55. *支撑* **发布侧的分工**　帖子服务、扇出服务和通知服务分别承担发帖后的不同工作。
56. *支撑* **两种缓存**　帖子服务连接帖子缓存，扇出服务连接动态流缓存。
57. *支撑* **读取侧的路径**　Web 服务器将读取请求交给动态流服务，后者访问动态流缓存。
58. *背景* **细节留待后文**　专门讨论动态流系统的章节会详细解释这些设计。

### 哪些细节值得展开 {#study-deep-dive}

[回看译文 · 第三步的前提与选题](#deep-dive)
{.study-source}

59. *核心* **明确目标与范围**　进入细节前，双方应对系统要做什么形成共识。
60. *支撑* **整体草图**　关键组件和总体设计应当已经画出。
61. *支撑* **获取反馈**　候选人应当已经听到面试官对总体方案的看法。
62. *支撑* **确定深入方向**　根据刚才的反馈，初步判断接下来重点谈什么。
63. *核心* **共同排优先级**　和面试官一起选择值得深入的组件，确定讨论顺序。
64. *支撑* **偏重总体设计**　有些面试官更希望候选人把总体设计讲清楚。
65. *支撑* **资深岗位**　面试可能更关注性能特点、瓶颈和资源估算。
66. *支撑* **组件细节**　多数情况下，面试官会希望进一步讨论几个具体组件。
67. *背景* **短网址服务**　可以讨论如何设计把长网址映射成短网址的哈希函数。
68. *背景* **聊天时延**　设计聊天系统时可以深入讨论怎样降低消息延迟。
69. *背景* **用户状态**　聊天系统也可以深入讨论怎样支持在线与离线状态。
70. *核心* **时间取舍**　优先选择能让面试官看出设计能力的细节。
71. *背景* **EdgeRank 例子**　详述动态排序算法会消耗时间，却未必能体现设计可扩展系统的能力。

### 沿编号读懂发布路径 {#study-fig-3-3}

[回看译文 · 图 3-3 发布动态](#fig-3-3)
{.study-source}

72. *核心* **深入讨论的起点**　总体设计获得认可后，沿发布和读取两个关键用例深入。
73. *支撑* **Web 层的职责**　详细设计在 Web 服务器一层画出了身份验证和限流。
74. *支撑* **帖子数据**　图中的帖子服务依次连接帖子缓存和帖子数据库。
75. *支撑* **通知分支**　通知服务与帖子服务、扇出服务并列，后续细节在本图中省略。
76. *支撑* **第 1 步，找出好友**　扇出服务从图数据库取得好友编号。
77. *支撑* **第 2 步，获取资料**　扇出服务访问用户缓存，图中缓存还连接用户数据库。
78. *支撑* **第 3 步，交付任务**　扇出服务把待处理的任务送入消息队列。
79. *支撑* **第 4 步，处理队列**　扇出工作进程从消息队列中取出任务。
80. *核心* **第 5 步，更新动态流**　扇出工作进程更新动态流缓存，供后续读取。

### 沿编号读懂读取路径 {#study-fig-3-4}

[回看译文 · 图 3-4 读取动态流](#fig-3-4)
{.study-source}

81. *支撑* **第 1 步，发起请求**　客户端发出读取动态流的请求，到达负载均衡器。
82. *支撑* **第 2 步，分配请求**　负载均衡器把请求交给 Web 服务器。
83. *支撑* **第 3 步，调用服务**　Web 服务器向动态流服务请求数据。
84. *核心* **第 4 步，取动态流**　动态流服务先访问动态流缓存。
85. *支撑* **第 5 步，取用户资料**　动态流服务访问用户缓存，后者连接用户数据库。
86. *支撑* **第 5 步，取帖子内容**　同一步的另一条分支访问帖子缓存，后者连接帖子数据库。
87. *支撑* **第 6 步，返回结果**　图中返回客户端的箭头从 Web 服务器出发。
88. *支撑* **内容分发**　除动态流请求外，图中还画出了客户端到 CDN 的单独连接。

### 怎样收尾并回答追问 {#study-wrap-up}

[回看译文 · 第四步的讨论方向](#wrap-up)
{.study-source}

89. *核心* **收尾方式**　面试官可能提出追问，也可能让候选人自行选择补充话题。
90. *核心* **找瓶颈**　主动指出系统可能受限的环节，说明改进方向。
91. *支撑* **批判性思维**　坦诚讨论设计仍有哪些不足，能体现审视自己方案的能力。
92. *支撑* **回顾设计**　提出过多个方案时，结束前的简短回顾尤其有帮助。
93. *支撑* **服务器故障**　可以讨论服务器出故障时系统会怎样。
94. *支撑* **网络中断**　也可以讨论网络连接丢失时会怎样。
95. *支撑* **指标与日志**　考虑如何监控系统指标和错误日志。
96. *支撑* **上线过程**　准备说明如何把系统投入运行。
97. *核心* **下一阶段的规模**　思考用户数从 100 万增至 1,000 万时，设计需要有哪些变化。
98. *支撑* **后续完善**　指出如果有更多时间，还会改进什么。

### 作者建议养成的习惯 {#study-dos}

[回看译文 · 八条建议](#dos)
{.study-source}

99. *核心* **核实假设**　主动请对方澄清疑问，别把假设直接当成事实。
100. *支撑* **理解需求**　动手设计之前，先弄明白题目真正要求什么。
101. *核心* **根据条件选择方案**　初创公司和成熟企业面临的问题不同，最佳方案也会因需求而变。
102. *支撑* **保持交流**　让面试官知道你正在考虑什么。
103. *支撑* **提供选择**　有条件时可以给出多种方案。
104. *核心* **先抓关键组件**　双方认可总体设计后，从最关键的组件开始深入。
105. *支撑* **一起推敲**　借助面试官的反馈检验自己的想法。
106. *支撑* **坚持推进**　遇到困难也不要放弃。

### 六个容易踩的坑 {#study-donts}

[回看译文 · 应避免的做法](#donts)
{.study-source}

107. *支撑* **准备不足**　面试前需要练习典型题目。
108. *核心* **直接作答**　需求和假设尚未澄清时，不要直接给出设计。
109. *核心* **过早钻研局部**　先介绍整体，避免一开场就把时间耗在单个组件上。
110. *支撑* **卡住不求助**　想不下去时，可以主动请面试官给一点提示。
111. *支撑* **长时间沉默**　思考时仍要沟通，让对方了解推理过程。
112. *核心* **过早结束讨论**　给出方案后继续征求反馈，直到面试官明确结束面试。

### 45 分钟如何分配 {#study-timing}

[回看译文 · 作者的时间建议](#timing)
{.study-source}

113. *核心* **给讨论留出余地**　哪怕有一小时，也很难讲完所有设计细节。
114. *支撑* **第一步**　理解问题、确定范围，约用 3～10 分钟。
115. *支撑* **第二步**　给出总体设计并达成共识，约用 10～15 分钟。
116. *支撑* **第三步**　深入设计关键组件，约用 10～25 分钟。
117. *支撑* **第四步**　收尾，约用 3～5 分钟。
118. *核心* **灵活分配**　这些区间只是参考，具体用时由题目范围和面试官的要求决定。

## 四、逻辑关系 {#relations}

### 从模糊的题目到双方认可的方案

- 真实系统复杂、面试时间有限 `--因果-->` 必须先界定要解决的问题
- 需求含糊 `--因果-->` 主动提问 `--递进-->` 确认需求并写下假设
- 一味追求设计上的纯粹 `--因果-->` 忽视取舍 `--因果-->` 额外成本不断累积
- 当前用户数 `--并列-->` 未来增长预期 `--并列-->` 可复用的技术和服务
- 画出关键组件 `--递进-->` 用具体用例检查方案 `--递进-->` 发现未考虑的边界情况
- 设计搜索引擎时先讨论系统全貌 `--对比-->` 设计多人扑克游戏后端时可以较早讨论接口和数据结构

### 同一条帖子，两个用户视角

- 按时间倒序展示最新帖子 `--对比-->` 按权重决定哪些帖子排在前面
- 用户发布动态 `--并列-->` 好友读取动态流
- 帖子服务保存帖子 `--并列-->` 扇出服务分发动态 `--并列-->` 通知服务处理通知
- 查询好友编号 `--递进-->` 获取好友资料 `--递进-->` 任务进入消息队列
- 工作进程处理任务 `--递进-->` 更新动态流缓存 `--递进-->` 动态流服务读取缓存
- 读取用户资料 `--并列-->` 读取帖子内容
- 发帖时更新动态流缓存 `--对比-->` 看帖时读取动态流缓存

### 把时间花在能解释设计选择的地方

- 得到总体方案的反馈 `--递进-->` 选出重点组件 `--递进-->` 沿关键用例深入
- 花大量时间讲 EdgeRank 内部细节 `--因果-->` 留给系统可扩展性讨论的时间减少
- 服务器故障 `--并列-->` 网络中断 `--并列-->` 运行监控与发布
- 回顾现有设计 `--递进-->` 找出瓶颈 `--递进-->` 讨论用户增长十倍后的改进

## 五、易混淆点 {#mixups}

1. **题目没有标准答案，怎么判断方案好坏？** 看它是否解决了约定的问题，以及你能否解释为什么选择它、为此付出什么代价。
2. **先问问题会显得不会做吗？** 恰当的提问本身就是考察内容。比如问清排序规则，就能决定是否需要讨论帖子权重。
3. **面试官让自己定条件，还要写下来吗？** 要。先说清楚哪些是自己作出的假设，再写下来，后面估算和讨论时才能据此核对。
4. **好友最多 5,000 位，能当成每人都有 5,000 位好友吗？** 【补充】这是上限。若要估算一次发帖平均会影响多少人，还要知道好友数量的分布或平均值。
5. **1,000 万日活就是每秒 1,000 万次请求吗？** 【补充】日活统计每天有多少人使用产品，QPS 统计每秒有多少次请求。想估算平均读取 QPS，需要先问每人每天读几次，再用日活人数乘以人均读取次数，除以 86,400 秒。
6. **好友的帖子排在最前面，是因为关系亲近吗？** 本题选定时间倒序，最新发布的帖子排在前面。亲密程度只是候选人举例说明的另一种排序依据。
7. **动态流和通知是一回事吗？** 动态流是用户打开页面看到的帖子列表。图中另有通知服务，并未把它当作动态流服务。
8. **构建动态流与读取动态流有什么区别？** “构建”强调怎样汇集、排列帖子，“读取”强调用户发起请求后怎样取到结果。两者在本章描述的是看帖流程的不同侧面。
9. **帖子缓存和动态流缓存存的是同一份东西吗？** 帖子缓存提供帖子数据，动态流缓存提供某个用户的动态流数据。原图没有规定动态流缓存的具体字段，不能只凭这张图断定它存的是全文还是编号。
10. **扇出服务和扇出工作进程分别干什么？** [图 3-3](#fig-3-3) 中，前者取得好友数据并把任务送进队列，后者从队列取任务，更新动态流缓存。
11. **为什么读取流程图里有两个第 5 步？** [图 3-4](#fig-3-4) 把取用户资料和取帖子内容归在同一步。图中没有规定两次读取必须同时执行。
12. **发布图和读取图里的第 1 步为什么对不上？** 发布详图从扇出服务查询好友编号开始编号，读取详图从客户端请求开始编号。两张图各有一套步骤。
13. **总体设计阶段一定不能讲 API 和数据库吗？** 要看题目大小。可以先问面试官，希望在这一步把接口和数据结构讲到什么程度。
14. **深入设计就是把知道的算法全部讲出来吗？** 深入讨论要服务于当前问题。作者举 EdgeRank 的例子，是在提醒你把时间留给能体现系统设计能力的细节。
15. **讨论 100 万到 1,000 万用户的扩展，与前面的 1,000 万日活冲突吗？** 前者是收尾环节另举的增长例子，后者是动态流题目给定的日活规模。
16. **给出总体方案后，面试就结束了吗？** 后面还要听反馈、深入关键组件、回答追问，最后回顾设计和改进方向。
17. **四个时间区间为什么加起来不等于 45 分钟？** 这些是各步骤可参考的范围。把四个上限相加会得到 55 分钟，实际安排要在总时长内取舍。

## 六、一句话总结 {#takeaway}

先问清需求，再画出全局，选关键路径深入，最后回顾取舍与改进。
