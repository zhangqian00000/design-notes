# 第 14 章 · 设计 YouTube
[ByteByteGo · Design YouTube](https://bytebytego.com/courses/system-design-interview/design-youtube)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design YouTube  设计 YouTube</p>
<p data-word-paragraph="2">In this chapter, you are asked to design YouTube. The solution to this question can be applied to other interview questions like designing a video sharing platform such as Netflix and Hulu. Figure 1 shows the YouTube homepage.<br>
在本章中，你被要求设计 YouTube。这个问题的答案也可以应用到其他面试问题上，比如设计像 Netflix 和 Hulu 这样的视频分享平台。图 1 显示了 YouTube 主页。</p>
<p data-word-paragraph="3">Figure 1  图1</p>
<p data-word-paragraph="4">YouTube looks simple: content creators upload videos and viewers click play. Is it really that simple? Not really. There are lots of complex technologies underneath the simplicity. Let us look at some impressive statistics, demographics, and fun facts of YouTube in 2020 [1] [2].<br>
YouTube 看起来很简单：内容创作者上传视频，观众点击播放。真的有那么简单吗？其实没有。在这种简单之下，隐藏着许多复杂的技术。让我们来看看 2020 年 YouTube 的一些令人印象深刻的统计数据、人口统计和趣闻 [1] [2]。</p>
<p data-word-paragraph="5">Total number of monthly active users: 2 billion.<br>
月活跃用户总数：20 亿。</p>
<p data-word-paragraph="6">Number of videos watched per day: 5 billion.<br>
每天观看视频数量：50 亿。</p>
<p data-word-paragraph="7">73% of US adults use YouTube.<br>
73%的美国成年人使用 YouTube。</p>
<p data-word-paragraph="8">50 million creators on YouTube<br>
YouTube 上有五千万创作者</p>
<p data-word-paragraph="9">YouTube’s Ad revenue was $15.1 billion for the full year 2019, up 36% from 2018.<br>
YouTube 2019 年全年广告收入为 151 亿美元，比 2018 年增长 36%。</p>
<p data-word-paragraph="10">YouTube is responsible for 37% of all mobile internet traffic.<br>
YouTube 占了所有移动互联网流量的 37%。</p>
<p data-word-paragraph="11">YouTube is available in 80 different languages.<br>
YouTube 提供 80 种不同语言版本。</p>
<p data-word-paragraph="12">From these statistics, we know YouTube is enormous, global and makes a lot of money.<br>
从这些统计数据来看，我们知道 YouTube 庞大、全球化，并且赚了很多钱。</p>
<p data-word-paragraph="13">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="14">As revealed in Figure 1, besides watching a video, you can do a lot more on YouTube. For example, comment, share, or like a video, save a video to playlists, subscribe to a channel, etc. It is impossible to design everything within a 45- or 60-minute interview. Thus, it is important to ask questions to narrow down the scope.<br>
如图 1 所示，除了观看视频之外，你还可以在 YouTube 上做更多事情。例如，评论、分享或点赞视频，将视频保存到播放列表，订阅频道等。在 45 或 60 分钟的面试中设计所有内容是不可能的。因此，提出问题以缩小适用范围非常重要。</p>
<p data-word-paragraph="15">Candidate: What features are important?<br>
候选人：哪些特征重要？<br>
Interviewer: Ability to upload a video and watch a video.<br>
采访者：上传视频并观看视频的能力。</p>
<p data-word-paragraph="16">Candidate: What clients do we need to support?<br>
候选人：我们需要支持哪些客户？<br>
Interviewer: Mobile apps, web browsers, and smart TV.<br>
采访者：移动应用、网页浏览器和智能电视。</p>
<p data-word-paragraph="17">Candidate: How many daily active users do we have?<br>
候选人：我们每天有多少活跃用户？<br>
Interviewer: 5 million  采访者：500 万</p>
<p data-word-paragraph="18">Candidate: What is the average daily time spent on the product?<br>
候选人：产品每天平均花费多少时间？<br>
Interviewer: 30 minutes.  采访者：30 分钟。</p>
<p data-word-paragraph="19">Candidate: Do we need to support international users?<br>
候选人：我们需要支持国际用户吗？<br>
Interviewer: Yes, a large percentage of users are international users.<br>
采访者：是的，很大一部分用户是国际用户。</p>
<p data-word-paragraph="20">Candidate: What are the supported video resolutions?<br>
候选人：支持哪些视频分辨率？<br>
Interviewer: The system accepts most of the video resolutions and formats.<br>
采访者：系统接受大多数视频分辨率和格式。</p>
<p data-word-paragraph="21">Candidate: Is encryption required?<br>
候选人：需要加密吗？<br>
Interviewer: Yes  采访者：是的</p>
<p data-word-paragraph="22">Candidate: Any file size requirement for videos?<br>
候选人：视频有文件大小要求吗？<br>
Interviewer: Our platform focuses on small and medium-sized videos. The maximum allowed video size is 1GB.<br>
采访者：我们的平台专注于中小型视频。允许的最大视频大小为 1GB。</p>
<p data-word-paragraph="23">Candidate: Can we leverage some of the existing cloud infrastructures provided by Amazon, Google, or Microsoft?<br>
候选人：我们能否利用亚马逊、谷歌或 Microsoft 提供的现有云基础设施？<br>
Interviewer: That is a great question. Building everything from scratch is unrealistic for most companies, it is recommended to leverage some of the existing cloud services.<br>
采访者：这是个很好的问题。对大多数公司来说，从零开始构建一切并不现实，建议利用现有的云服务。</p>
<p data-word-paragraph="24">In the chapter, we focus on designing a video streaming service with the following features:<br>
在本章中，我们重点设计具备以下功能的视频流媒体服务：</p>
<p data-word-paragraph="25">Ability to upload videos fast<br>
快速上传视频的能力</p>
<p data-word-paragraph="26">Smooth video streaming  流畅的视频流</p>
<p data-word-paragraph="27">Ability to change video quality<br>
可更改视频质量</p>
<p data-word-paragraph="28">Low infrastructure cost  低基础设施成本</p>
<p data-word-paragraph="29">High availability, scalability, and reliability requirements<br>
高可用性、可扩展性和可靠性要求</p>
<p data-word-paragraph="30">Clients supported: mobile apps, web browser, and smart TV<br>
支持的客户端：移动应用、网页浏览器和智能电视</p>
<p data-word-paragraph="31">Back of the envelope estimation<br>
估算到极其有限</p>
<p data-word-paragraph="32">The following estimations are based on many assumptions, so it is important to communicate with the interviewer to make sure she is on the same page.<br>
以下估算基于许多假设，因此与面试官沟通以确保她意见一致非常重要。</p>
<p data-word-paragraph="33">Assume the product has 5 million daily active users (DAU).<br>
假设该产品拥有 500 万日活跃用户（DAU）。</p>
<p data-word-paragraph="34">Users watch 5 videos per day.<br>
用户每天观看 5 个视频。</p>
<p data-word-paragraph="35">10% of users upload 1 video per day.<br>
10%的用户每天上传 1 个视频。</p>
<p data-word-paragraph="36">Assume the average video size is 300 MB.<br>
假设视频平均大小为 300 MB。</p>
<p data-word-paragraph="37">Total daily storage space needed: 5 million * 10% * 300 MB = 150TB<br>
每日所需总存储空间：500 万 * 10% * 300 MB = 150TB</p>
<p data-word-paragraph="38">CDN cost.  CDN 费用。</p>
<p data-word-paragraph="39">When cloud CDN serves a video, you are charged for data transferred out of the CDN.<br>
当云 CDN 提供视频时，你需要为从 CDN 传输的数据付费。</p>
<p data-word-paragraph="40">Let us use Amazon’s CDN CloudFront for cost estimation (Figure 2) [3]. Assume 100% of traffic is served from the United States. The average cost per GB is $0.02. For simplicity, we only calculate the cost of video streaming.<br>
让我们使用亚马逊的 CDN CloudFront 来估算成本（见图 2）[3]。假设 100%的交通服务来自美国。平均每 GB 成本为 0.02 美元。为了简化起见，我们只计算视频流媒体的成本。</p>
<p data-word-paragraph="41">5 million * 5 videos * 0.3GB * 0.02=0.02=150,000 per day.<br>
每天 500 万 * 5 个视频 * 0.3GB * 150,000。</p>
<p data-word-paragraph="42">From the rough cost estimation, we know serving videos from the CDN costs lots of money. Even though cloud providers are willing to lower the CDN costs significantly for big customers, the cost is still substantial. We will discuss ways to reduce CDN costs in deep dive.<br>
从粗略的成本估算来看，我们知道从 CDN 提供视频费用很高。尽管云服务提供商愿意大幅降低大客户的 CDN 成本，但成本仍然相当可观。我们将深入探讨降低加元成本的方法。</p>
<p data-word-paragraph="43">Figure 2  图2</p>
<p data-word-paragraph="44">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="45">As discussed previously, the interviewer recommended leveraging existing cloud services instead of building everything from scratch. CDN and blob storage are the cloud services we will leverage. Some readers might ask why not building everything by ourselves? Reasons are listed below:<br>
正如之前所讨论的，面试官建议利用现有的云服务，而不是从零开始构建一切。CDN 和 blob 存储是我们将利用的云服务。有些读者可能会问，为什么不自己动手建造一切呢？原因如下：</p>
<p data-word-paragraph="46">System design interviews are not about building everything from scratch. Within the limited time frame, choosing the right technology to do a job right is more important than explaining how the technology works in detail. For instance, mentioning blob storage for storing source videos is enough for the interview. Talking about the detailed design for blob storage could be an overkill.<br>
系统设计面试并不是从零开始构建一切。在有限的时间内，选择合适的技术来正确完成工作比详细解释技术如何工作更重要。比如，提到用来存储源视频的 blob 存储就足够了。谈论 blob 存储的详细设计可能有点过头了。</p>
<p data-word-paragraph="47">Building scalable blob storage or CDN is extremely complex and costly. Even large companies like Netflix or Facebook do not build everything themselves. Netflix leverages Amazon’s cloud services [4], and Facebook uses Akamai’s CDN [5].<br>
构建可扩展的 Blob 存储（CDN）极其复杂且成本高昂。即使是像 Netflix 或 Facebook 这样的大公司，也不是所有东西都自己开发的。Netflix 利用亚马逊的云服务[4]，而 Facebook 则使用 Akamai 的 CDN [5]。</p>
<p data-word-paragraph="48">At the high-level, the system comprises three components (Figure 3).<br>
在高层面上，系统由三个组成部分组成（见图 3）。</p>
<p data-word-paragraph="49">Figure 3  图3</p>
<p data-word-paragraph="50">Client: You can watch YouTube on your computer, mobile phone, and smartTV.<br>
客户端：您可以在电脑、手机和智能电视上观看 YouTube。</p>
<p data-word-paragraph="51">CDN: Videos are stored in CDN. When you press play, a video is streamed from the CDN.<br>
CDN：视频存储在 CDN 中。当你按下播放时，视频会从 CDN 中流式传输。</p>
<p data-word-paragraph="52">API servers: Everything else except video streaming goes through API servers. This includes feed recommendation, generating video upload URL, updating metadata database and cache, user signup, etc.<br>
API 服务器：除了视频流之外，其他所有内容都通过 API 服务器。这包括推荐信息流、生成视频上传 URL、更新元数据数据库和缓存、用户注册等。</p>
<p data-word-paragraph="53">In the question/answer session, the interviewer showed interests in two flows:<br>
在问答环节中，面试官对两种流程表现出兴趣：</p>
<p data-word-paragraph="54">Video uploading flow  视频上传流程</p>
<p data-word-paragraph="55">Video streaming flow  视频流式流</p>
<p data-word-paragraph="56">We will explore the high-level design for each of them.<br>
我们将探讨每个项目的高层次设计。</p>
<p data-word-paragraph="57">Video uploading flow  视频上传流程</p>
<p data-word-paragraph="58">Figure 4 shows the high-level design for the video uploading.<br>
图 4 展示了视频上传的高级设计。</p>
<p data-word-paragraph="59">Figure 4  图4</p>
<p data-word-paragraph="60">It consists of the following components:<br>
它由以下组成部分组成：</p>
<p data-word-paragraph="61">User: A user watches YouTube on devices such as a computer, mobile phone, or smart TV.<br>
用户：用户在电脑、手机或智能电视等设备上观看 YouTube。</p>
<p data-word-paragraph="62">Load balancer: A load balancer evenly distributes requests among API servers.<br>
负载均衡器：负载均衡器在 API 服务器之间均匀分配请求。</p>
<p data-word-paragraph="63">API servers: All user requests go through API servers except video streaming.<br>
API 服务器：所有用户请求都通过 API 服务器，视频流除外。</p>
<p data-word-paragraph="64">Metadata DB: Video metadata are stored in Metadata DB. It is sharded and replicated to meet performance and high availability requirements.<br>
元数据数据库：视频元数据存储在元数据数据库中。它被分片并复制，以满足性能和高可用性需求。</p>
<p data-word-paragraph="65">Metadata cache: For better performance, video metadata and user objects are cached.<br>
元数据缓存：为提升性能，视频元数据和用户对象被缓存。</p>
<p data-word-paragraph="66">Original storage: A blob storage system is used to store original videos. A quotation in Wikipedia regarding blob storage shows that: “A Binary Large Object (BLOB) is a collection of binary data stored as a single entity in a database management system” [6].<br>
原始存储：blob 存储系统用于存储原始视频。维基百科中关于 blob 存储的一段引文显示：“二进制大型对象（BLOB）是作为单一实体存储在数据库管理系统中的二进制数据集合”[6]。</p>
<p data-word-paragraph="67">Transcoding servers: Video transcoding is also called video encoding. It is the process of converting a video format to other formats (MPEG, HLS, etc), which provide the best video streams possible for different devices and bandwidth capabilities.<br>
服务器转码：视频转码也称为视频编码。它是将视频格式转换为其他格式（MPEG、HLS 等）的过程，这些格式为不同设备和带宽能力提供最佳视频流。</p>
<p data-word-paragraph="68">Transcoded storage: It is a blob storage that stores transcoded video files.<br>
转码存储：这是一种存储转码视频文件的 blob 存储。</p>
<p data-word-paragraph="69">CDN: Videos are cached in CDN. When you click the play button, a video is streamed from the CDN.<br>
CDN：视频缓存在 CDN 中。当你点击播放按钮时，视频会从 CDN 中流式传输。</p>
<p data-word-paragraph="70">Completion queue: It is a message queue that stores information about video transcoding completion events.<br>
完成队列：这是一个消息队列，用于存储有关视频转码完成事件的信息。</p>
<p data-word-paragraph="71">Completion handler: This consists of a list of workers that pull event data from the completion queue and update metadata cache and database.<br>
完成处理程序：由一组工作程序组成，用于从完成队列中提取事件数据并更新元数据缓存和数据库。</p>
<p data-word-paragraph="72">Now that we understand each component individually, let us examine how the video uploading flow works. The flow is broken down into two processes running in parallel.<br>
既然我们分别了解了每个部分，接下来让我们来看看视频上传流程是如何运作的。流程被拆分为两个并行运行的进程。</p>
<p data-word-paragraph="73">a. Upload the actual video.<br>
a.上传实际视频。</p>
<p data-word-paragraph="74">b. Update video metadata. Metadata contains information about video URL, size, resolution, format, user info, etc.<br>
b.更新视频元数据。元数据包含视频 URL、尺寸、分辨率、格式、用户信息等信息。</p>
<p data-word-paragraph="75">Flow a: upload the actual video<br>
流程 a：上传实际视频</p>
<p data-word-paragraph="76">Figure 5  图 5</p>
<p data-word-paragraph="77">Figure 5 shows how to upload the actual video. The explanation is shown below:<br>
图 5 展示了如何上传实际视频。解释如下所示：</p>
<p data-word-paragraph="78">1. Videos are uploaded to the original storage.<br>
1. 视频上传到原始存储。</p>
<p data-word-paragraph="79">2. Transcoding servers fetch videos from the original storage and start transcoding.<br>
2. 转码服务器从原始存储中获取视频并开始转码。</p>
<p data-word-paragraph="80">3. Once transcoding is complete, the following two steps are executed in parallel:<br>
3. 转码完成后，将并行执行以下两个步骤：</p>
<p data-word-paragraph="81">3a. Transcoded videos are sent to transcoded storage.<br>
3A。转码后的视频会被发送到转码后的存储中。</p>
<p data-word-paragraph="82">3b. Transcoding completion events are queued in the completion queue.<br>
3b。完成事件的转码会排队到完成队列中。</p>
<p data-word-paragraph="83">3a.1. Transcoded videos are distributed to CDN.<br>
3a.1. 转码后的视频分发给 CDN。</p>
<p data-word-paragraph="84">3b.1. Completion handler contains a bunch of workers that continuously pull event data from the queue.<br>
3b.1. 完成处理程序包含大量工作程序，持续从队列中提取事件数据。</p>
<p data-word-paragraph="85">3b.1.a. and 3b.1.b. Completion handler updates the metadata database and cache when video transcoding is complete.<br>
3b.1.a. 和 3b.1.b.完成处理程序在视频转码完成后更新元数据数据库和缓存。</p>
<p data-word-paragraph="86">4. API servers inform the client that the video is successfully uploaded and is ready for streaming.<br>
4. API 服务器通知客户端视频已成功上传并已准备好进行流媒体播放。</p>
<p data-word-paragraph="87">Flow b: update the metadata<br>
流程 b：更新元数据</p>
<p data-word-paragraph="88">While a file is being uploaded to the original storage, the client in parallel sends a request to update the video metadata as shown in Figure 6. The request contains video metadata, including file name, size, format, etc. API servers update the metadata cache and database.<br>
在文件上传到原始存储时，客户端并行发送请求以更新视频元数据，如图 6 所示。请求包含视频元数据，包括文件名、大小、格式等。API 服务器会更新元数据缓存和数据库。</p>
<p data-word-paragraph="89">Figure 6  图6</p>
<p data-word-paragraph="90">Video streaming flow  视频流式流</p>
<p data-word-paragraph="91">Whenever you watch a video on YouTube, it usually starts streaming immediately and you do not wait until the whole video is downloaded. Downloading means the whole video is copied to your device, while streaming means your device continuously receives video streams from remote source videos. When you watch streaming videos, your client loads a little bit of data at a time so you can watch videos immediately and continuously.<br>
每当你在 YouTube 上观看视频时，它通常会立即开始流媒体播放，你不必等到整个视频下载完毕。下载意味着整个视频被复制到你的设备，而流媒体则意味着你的设备持续接收来自远程源视频的视频流。当你观看流媒体视频时，客户端会一次加载少量数据，这样你可以立即且持续地观看视频。</p>
<p data-word-paragraph="92">Before we discuss video streaming flow, let us look at an important concept: streaming protocol. This is a standardized way to control data transfer for video streaming. Popular streaming protocols are:<br>
在讨论视频流流之前，让我们先看看一个重要概念：流媒体协议。这是一种标准化的方式，用于控制视频流数据传输。流行的流媒体协议包括：</p>
<p data-word-paragraph="93">MPEG–DASH. MPEG stands for “Moving Picture Experts Group” and DASH stands for &quot;Dynamic Adaptive Streaming over HTTP&quot;.<br>
MPEG–DASH。MPEG 代表“动态影像专家组”，DASH 代表“基于 HTTP 的动态自适应流媒体”。</p>
<p data-word-paragraph="94">Apple HLS. HLS stands for “HTTP Live Streaming”.<br>
Apple HLS。HLS 代表“HTTP Live Streaming”（HTTP Live Streaming）。</p>
<p data-word-paragraph="95">Microsoft Smooth Streaming.<br>
Microsoft Smooth Streaming。</p>
<p data-word-paragraph="96">Adobe HTTP Dynamic Streaming (HDS).<br>
Adobe HTTP 动态流媒体（HDS）。</p>
<p data-word-paragraph="97">You do not need to fully understand or even remember those streaming protocol names as they are low-level details that require specific domain knowledge. The important thing here is to understand that different streaming protocols support different video encodings and playback players. When we design a video streaming service, we have to choose the right streaming protocol to support our use cases. To learn more about streaming protocols, here is an excellent article [7].<br>
你不需要完全理解甚至记住那些流式协议名称，因为它们是低层次细节，需要特定的领域知识。这里重要的是要明白，不同的流媒体协议支持不同的视频编码和播放播放器。当我们设计视频流媒体服务时，必须选择合适的流媒体协议来支持我们的使用场景。想了解更多关于流式协议的信息，这里有一篇非常优秀的文章[7]。</p>
<p data-word-paragraph="98">Videos are streamed from CDN directly. The edge server closest to you will deliver the video. Thus, there is very little latency. Figure 7 shows a high level of design for video streaming.<br>
视频直接从 CDN 进行流媒体传输。离你最近的边缘服务器将传输视频。因此，延迟非常低。图 7 展示了视频流媒体的高水平设计。</p>
<p data-word-paragraph="99">Figure 7  图7</p>
<p data-word-paragraph="100">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="101">In the high-level design, the entire system is broken down in two parts: video uploading flow and video streaming flow. In this section, we will refine both flows with important optimizations and introduce error handling mechanisms.<br>
在高层设计中，整个系统被分为两部分：视频上传流程和视频流流程。在本节中，我们将通过重要优化对这两种流程进行优化，并介绍错误处理机制。</p>
<p data-word-paragraph="102">Video transcoding  视频转码</p>
<p data-word-paragraph="103">When you record a video, the device (usually a phone or camera) gives the video file a certain format. If you want the video to be played smoothly on other devices, the video must be encoded into compatible bitrates and formats. Bitrate is the rate at which bits are processed over time. A higher bitrate generally means higher video quality. High bitrate streams need more processing power and fast internet speed.<br>
当你录制视频时，设备（通常是手机或相机）会给视频文件赋予特定的格式。如果你希望视频在其他设备上流畅播放，必须将视频编码为兼容的比特率和格式。比特率是比特随时间被处理的速率。更高的码率通常意味着更高的视频质量。高码率流需要更多的处理能力和快速的互联网速度。</p>
<p data-word-paragraph="104">Video transcoding is important for the following reasons:<br>
视频转码之所以重要，有以下原因：</p>
<p data-word-paragraph="105">Raw video consumes large amounts of storage space. An hour-long high definition video recorded at 60 frames per second can take up a few hundred GB of space.<br>
原始视频会占用大量存储空间。一段长达一小时、以每秒 60 帧录制的高清视频可能占用几百 GB 的空间。</p>
<p data-word-paragraph="106">Many devices and browsers only support certain types of video formats. Thus, it is important to encode a video to different formats for compatibility reasons.<br>
许多设备和浏览器只支持特定类型的视频格式。因此，出于兼容性考虑，将视频编码成不同格式非常重要。</p>
<p data-word-paragraph="107">To ensure users watch high-quality videos while maintaining smooth playback, it is a good idea to deliver higher resolution video to users who have high network bandwidth and lower resolution video to users who have low bandwidth.<br>
为了确保用户在保持流畅播放的同时观看高质量视频，建议向网络带宽较高的用户提供高分辨率视频，向带宽较低的用户提供低分辨率视频。</p>
<p data-word-paragraph="108">Network conditions can change, especially on mobile devices. To ensure a video is played continuously, switching video quality automatically or manually based on network conditions is essential for smooth user experience.<br>
网络状况可能会变化，尤其是在移动设备上。为了确保视频能够连续播放，根据网络状况自动或手动切换视频质量对于流畅的用户体验至关重要。</p>
<p data-word-paragraph="109">Many types of encoding formats are available; however, most of them contain two parts:<br>
目前有多种编码格式可供选择;然而，大多数都包含两个部分：</p>
<p data-word-paragraph="110">Container: This is like a basket that contains the video file, audio, and metadata. You can tell the container format by the file extension, such as .avi, .mov, or .mp4.<br>
容器：这就像一个篮子，里面装着视频文件、音频和元数据。您可以通过文件扩展名（如 .avi、.mov 或 .mp4）来判断容器格式。</p>
<p data-word-paragraph="111">Codecs: These are compression and decompression algorithms aim to reduce the video size while preserving the video quality. The most used video codecs are H.264, VP9, and HEVC.<br>
编解码器：这些是压缩和解压算法，旨在缩小视频大小同时保持视频质量。最常用的视频编解码器是 H.264、VP9 和 HEVC。</p>
<p data-word-paragraph="112">Directed acyclic graph (DAG) model<br>
有向无环图（DAG）模型</p>
<p data-word-paragraph="113">Transcoding a video is computationally expensive and time-consuming. Besides, different content creators may have different video processing requirements. For instance, some content creators require watermarks on top of their videos, some provide thumbnail images themselves, and some upload high definition videos, whereas others do not.<br>
转码视频计算量高且耗时。此外，不同的内容创作者可能有不同的视频处理需求。例如，有些内容创作者要求在视频顶部加水印，有些则自行提供缩略图，有些上传高清视频，而另一些则不要求。</p>
<p data-word-paragraph="114">To support different video processing pipelines and maintain high parallelism, it is important to add some level of abstraction and let client programmers define what tasks to execute. For example, Facebook’s streaming video engine uses a directed acyclic graph (DAG) programming model, which defines tasks in stages so they can be executed sequentially or parallelly [8]. In our design, we adopt a similar DAG model to achieve flexibility and parallelism. Figure 8 represents a DAG for video transcoding.<br>
为了支持不同的视频处理流水线并保持高度并行性，重要的是增加一定程度的抽象，并让客户端程序员自行定义要执行哪些任务。例如，Facebook 的流媒体视频引擎采用了有向无环图（DAG）编程模型，该模型将任务分阶段定义，以便它们可以顺序或并行执行 [8]。在我们的设计中，我们采用类似的 DAG 模型以实现灵活性和并行性。图 8 表示用于视频转码的 DAG。</p>
<p data-word-paragraph="115">Figure 8  图8</p>
<p data-word-paragraph="116">In Figure 8, the original video is split into video, audio, and metadata. Here are some of the tasks that can be applied on a video file:<br>
在图 8 中，原始视频被分为视频、音频和元数据。以下是一些可以应用于视频文件的任务：</p>
<p data-word-paragraph="117">Inspection: Make sure videos have good quality and are not malformed.<br>
检查：确保视频质量良好且无畸形。</p>
<p data-word-paragraph="118">Video encodings: Videos are converted to support different resolutions, codec, bitrates, etc. Figure 9 shows an example of video encoded files.<br>
视频编码：视频会被转换以支持不同的分辨率、编码格式、码率等。图 9 展示了视频编码文件的示例。</p>
<p data-word-paragraph="119">Thumbnail. Thumbnails can either be uploaded by a user or automatically generated by the system.<br>
缩略图。缩略图可以由用户上传，也可以由系统自动生成。</p>
<p data-word-paragraph="120">Watermark: An image overlay on top of your video contains identifying information about your video.<br>
水印：覆盖在视频顶部的图像叠加层包含关于您视频的识别信息。</p>
<p data-word-paragraph="121">Figure 9  图9</p>
<p data-word-paragraph="122">Video transcoding architecture<br>
视频转码架构</p>
<p data-word-paragraph="123">The proposed video transcoding architecture that leverages the cloud services, is shown in Figure 10.<br>
利用云服务的拟议视频转码架构如图 10 所示。</p>
<p data-word-paragraph="124">Figure 10  图10</p>
<p data-word-paragraph="125">The architecture has six main components: preprocessor, DAG scheduler, resource manager, task workers, temporary storage, and encoded video as the output. Let us take a close look at each component.<br>
该架构包含六个主要组件：预处理器、DAG 调度器、资源管理器、任务工作者、临时存储以及作为输出的编码视频。让我们仔细看看每个组成部分。</p>
<p data-word-paragraph="126">Preprocessor  预处理器</p>
<p data-word-paragraph="127">Figure 11  图11</p>
<p data-word-paragraph="128">The preprocessor has 4 responsibilities:<br>
预处理器有 4 项职责：</p>
<p data-word-paragraph="129">1. Video splitting. Video stream is split or further split into smaller Group of Pictures (GOP) alignment. GOP is a group/chunk of frames arranged in a specific order. Each chunk is an independently playable unit, usually a few seconds in length.<br>
1. 视频分割。视频流被分割或进一步细分为更小的图片组（GOP）对准。GOP 是一个按特定顺序排列的帧群或帧块。每个区块是一个独立可玩的单元，通常只有几秒钟。</p>
<p data-word-paragraph="130">2. Some old mobile devices or browsers might not support video splitting. Preprocessor split videos by GOP alignment for old clients.<br>
2. 一些老旧的移动设备或浏览器可能不支持视频分割。针对老客户，预处理器按 GOP 对齐分屏视频。</p>
<p data-word-paragraph="131">3. DAG generation. The processor generates DAG based on configuration files client programmers write. Figure 12 is a simplified DAG representation which has 2 nodes and 1 edge:<br>
3. DAG 生成。处理器根据客户端程序员编写的配置文件生成 DAG。图 12 是一个简化的 DAG 表示，包含 2 个节点和 1 条边：</p>
<p data-word-paragraph="132">Figure 12  图12</p>
<p data-word-paragraph="133">This DAG representation is generated from the two configuration files below (Figure 13):<br>
此 DAG 表示由以下两个配置文件生成（见图 13）：</p>
<p data-word-paragraph="134">Figure 13 (source: [9])  图 13（来源：[9]）</p>
<p data-word-paragraph="135">4. Cache data. The preprocessor is a cache for segmented videos. For better reliability, the preprocessor stores GOPs and metadata in temporary storage. If video encoding fails, the system could use persisted data for retry operations.<br>
4. 缓存数据。预处理器是用于分段视频的缓存。为了提高可靠性，预处理器将 GOP 和元数据存储在临时存储中。如果视频编码失败，系统可以使用持久化数据进行重试操作。</p>
<p data-word-paragraph="136">DAG scheduler  DAG 调度器</p>
<p data-word-paragraph="137">Figure 14  图14</p>
<p data-word-paragraph="138">The DAG scheduler splits a DAG graph into stages of tasks and puts them in the task queue in the resource manager. Figure 15 shows an example of how the DAG scheduler works.<br>
DAG 调度器将 DAG 图拆分为任务阶段，并将其放入资源管理器中的任务队列中。图 15 展示了 DAG 调度器工作原理的示例。</p>
<p data-word-paragraph="139">Figure 15  图15</p>
<p data-word-paragraph="140">As shown in Figure 15, the original video is split into three stages: Stage 1: video, audio, and metadata. The video file is further split into two tasks in stage 2: video encoding and thumbnail. The audio file requires audio encoding as part of the stage 2 tasks.<br>
如图 15 所示，原始视频分为三个阶段：第一阶段：视频、音频和元数据。视频文件在第二阶段进一步分为两个任务：视频编码和缩略图。音频文件需要音频编码作为第二阶段任务的一部分。</p>
<p data-word-paragraph="141">Resource manager  资源管理器</p>
<p data-word-paragraph="142">Figure 16  图16</p>
<p data-word-paragraph="143">The resource manager is responsible for managing the efficiency of resource allocation. It contains 3 queues and a task scheduler as shown in Figure 17.<br>
资源管理者负责管理资源分配的效率。它包含 3 个队列和一个任务调度器，如图 17 所示。</p>
<p data-word-paragraph="144">Task queue: It is a priority queue that contains tasks to be executed.<br>
任务队列：这是一个优先级队列，包含待执行的任务。</p>
<p data-word-paragraph="145">Worker queue: It is a priority queue that contains worker utilization info.<br>
工作队列：这是一个优先级队列，包含工作者利用情况信息。</p>
<p data-word-paragraph="146">Running queue: It contains info about the currently running tasks and workers running the tasks.<br>
运行队列：包含当前运行任务及执行这些任务的工人的信息。</p>
<p data-word-paragraph="147">•Task scheduler: It picks the optimal task/worker, and instructs the chosen task worker to execute the job.<br>
• 任务调度器：它选择最优的任务/工作者，并指示所选任务工作者执行该任务。</p>
<p data-word-paragraph="148">Figure 17  图17</p>
<p data-word-paragraph="149">The resource manager works as follows:<br>
资源管理器的工作原理如下：</p>
<p data-word-paragraph="150">The task scheduler gets the highest priority task from the task queue.<br>
任务调度器从任务队列中获取最高优先级的任务。</p>
<p data-word-paragraph="151">The task scheduler gets the optimal task worker to run the task from the worker queue.<br>
任务调度器会从工作队列中获取最优的任务工作者来运行该任务。</p>
<p data-word-paragraph="152">The task scheduler instructs the chosen task worker to run the task.<br>
任务调度器指示所选任务工作者运行该任务。</p>
<p data-word-paragraph="153">The task scheduler binds the task/worker info and puts it in the running queue.<br>
任务调度器会绑定任务/工作者信息并将其放入运行队列。</p>
<p data-word-paragraph="154">The task scheduler removes the job from the running queue once the job is done.<br>
任务调度器会在作业完成后从运行队列中移除该作业。</p>
<p data-word-paragraph="155">Task workers  任务工作者</p>
<p data-word-paragraph="156">Figure 18  图18</p>
<p data-word-paragraph="157">Task workers run the tasks which are defined in the DAG. Different task workers may run different tasks as shown in Figure 19.<br>
任务工作者运行 DAG 中定义的任务。不同的任务工作者可能执行不同的任务，如图 19 所示。</p>
<p data-word-paragraph="158">Figure 19  图19</p>
<p data-word-paragraph="159">Temporary storage  临时存储</p>
<p data-word-paragraph="160">Figure 20  图20</p>
<p data-word-paragraph="161">Multiple storage systems are used here. The choice of storage system depends on factors like data type, data size, access frequency, data life span, etc. For instance, metadata is frequently accessed by workers, and the data size is usually small. Thus, caching metadata in memory is a good idea. For video or audio data, we put them in blob storage. Data in temporary storage is freed up once the corresponding video processing is complete.<br>
这里使用多个存储系统。存储系统的选择取决于数据类型、数据大小、访问频率、数据寿命等因素。例如，元数据经常被工作人员访问，且数据大小通常较小。因此，将元数据缓存在内存中是个好主意。对于视频或音频数据，我们会将它们存放在 blob 存储中。在相应的视频处理完成后，临时存储中的数据会被释放出来。</p>
<p data-word-paragraph="162">Encoded video  编码视频</p>
<p data-word-paragraph="163">Figure 21  图21</p>
<p data-word-paragraph="164">Encoded video is the final output of the encoding pipeline. Here is an example of the output: funny_720p.mp4.<br>
编码视频是编码流程的最终输出。这里有一个输出示例：funny_720p.mp4。</p>
<p data-word-paragraph="165">System optimizations  系统优化</p>
<p data-word-paragraph="166">At this point, you ought to have good understanding about the video uploading flow, video streaming flow and video transcoding. Next, we will refine the system with optimizations, including speed, safety, and cost-saving.<br>
此时，你应该对视频上传流程、视频流流程和视频转码有充分了解。接下来，我们将通过优化系统进行优化，包括速度、安全性和成本节约。</p>
<p data-word-paragraph="167">Speed optimization: parallelize video uploading<br>
速度优化：并行化视频上传</p>
<p data-word-paragraph="168">Uploading a video as a whole unit is inefficient. We can split a video into smaller chunks by GOP alignment as shown in Figure 22.<br>
把整个视频作为一个整体上传效率很低。我们可以按共和党阵营将视频拆分成更小的部分，如图 22 所示。</p>
<p data-word-paragraph="169">Figure 22  图22</p>
<p data-word-paragraph="170">This allows fast resumable uploads when the previous upload failed. The job of splitting a video file by GOP can be implemented by the client to improve the upload speed as shown in Figure 23.<br>
这使得上一次上传失败时可以快速恢复上传。客户端可以实现由 GOP 分割视频文件的工作，以提升上传速度，如图 23 所示。</p>
<p data-word-paragraph="171">Figure 23  图23</p>
<p data-word-paragraph="172">Speed optimization: place upload centers close to users<br>
速度优化：将上传中心设置在用户附近</p>
<p data-word-paragraph="173">Another way to improve the upload speed is by setting up multiple upload centers across the globe (Figure 24). People in the United States can upload videos to the North America upload center, and people in China can upload videos to the Asian upload center. To achieve this, we use CDN as upload centers.<br>
提升上传速度的另一种方法是在全球各地设立多个上传中心（见图 24）。美国用户可以向北美上传中心上传视频，中国用户则可以向亚洲上传中心上传视频。为此，我们使用 CDN 作为上传中心。</p>
<p data-word-paragraph="174">Figure 24  图 24</p>
<p data-word-paragraph="175">Speed optimization: parallelism everywhere<br>
速度优化：并行性无处不在</p>
<p data-word-paragraph="176">Achieving low latency requires serious efforts. Another optimization is to build a loosely coupled system and enable high parallelism.<br>
实现低延迟需要大量努力。另一种优化是构建松耦合系统并实现高并行性。</p>
<p data-word-paragraph="177">Our design needs some modifications to achieve high parallelism. Let us zoom in to the flow of how a video is transferred from original storage to the CDN. The flow is shown in Figure 25, revealing that the output depends on the input of the previous step. This dependency makes parallelism difficult.<br>
我们的设计需要一些修改以实现高并行度。让我们聚焦一下视频从原始存储传输到 CDN 的流程。流量如图 25 所示，显示输出依赖于前一步的输入。这种依赖使得并行处理变得困难。</p>
<p data-word-paragraph="178">Figure 25  图 25</p>
<p data-word-paragraph="179">To make the system more loosely coupled, we introduced message queues as shown in Figure 26. Let us use an example to explain how message queues make the system more loosely coupled.<br>
为了使系统更松耦合，我们引入了如图 26 所示的消息队列。让我们用一个例子来解释消息队列如何使系统耦合更松散。</p>
<p data-word-paragraph="180">Before the message queue is introduced, the encoding module must wait for the output of the download module.<br>
在引入消息队列之前，编码模块必须等待下载模块的输出。</p>
<p data-word-paragraph="181">After the message queue is introduced, the encoding module does not need to wait for the output of the download module anymore. If there are events in the message queue, the encoding module can execute those jobs in parallel.<br>
在引入消息队列后，编码模块无需再等待下载模块的输出。如果消息队列中存在事件，编码模块可以并行执行这些任务。</p>
<p data-word-paragraph="182">Figure 26  图 26</p>
<p data-word-paragraph="183">Safety optimization: pre-signed upload URL<br>
安全性优化：预签名上传 URL</p>
<p data-word-paragraph="184">Safety is one of the most important aspects of any product. To ensure only authorized users upload videos to the right location, we introduce pre-signed URLs as shown in Figure 27.<br>
安全性是任何产品最重要的方面之一。为确保只有授权用户将视频上传到正确的位置，我们引入了预签名的 URL，如图 27 所示。</p>
<p data-word-paragraph="185">Figure 27  图 27</p>
<p data-word-paragraph="186">The upload flow is updated as follows:<br>
上传流程的更新如下：</p>
<p data-word-paragraph="187">1. The client makes a HTTP request to API servers to fetch the pre-signed URL, which gives the access permission to the object identified in the URL. The term pre-signed URL is used by uploading files to Amazon S3. Other cloud service providers might use a different name. For instance, Microsoft Azure blob storage supports the same feature, but call it “Shared Access Signature” [10].<br>
1. 客户端向 API 服务器发送 HTTP 请求，获取预签名的 URL，从而获得对 URL 中所识别对象的访问权限。“预签名 URL”一词用于上传文件到 Amazon S3。其他云服务提供商可能会使用不同的名称。例如，Microsoft Azure Blob 存储支持同样的功能，但称之为“共享访问签名”[10]。</p>
<p data-word-paragraph="188">2. API servers respond with a pre-signed URL.<br>
2. API 服务器会以预签名的 URL 进行响应。</p>
<p data-word-paragraph="189">3. Once the client receives the response, it uploads the video using the pre-signed URL.<br>
3. 客户端收到回复后，使用预签名的 URL 上传视频。</p>
<p data-word-paragraph="190">Safety optimization: protect your videos<br>
安全优化：保护您的视频</p>
<p data-word-paragraph="191">Many content makers are reluctant to post videos online because they fear their original videos will be stolen. To protect copyrighted videos, we can adopt one of the following three safety options:<br>
许多内容创作者不愿意在网上发布视频，因为他们担心自己的原创视频会被盗用。为了保护受版权保护的视频，我们可以采取以下三种安全措施之一：</p>
<p data-word-paragraph="192">Digital rights management (DRM) systems: Three major DRM systems are Apple FairPlay, Google Widevine, and Microsoft PlayReady.<br>
数字版权管理（DRM）系统：三大主要 DRM 系统是 Apple FairPlay、Google Widevine 和 Microsoft PlayReady。</p>
<p data-word-paragraph="193">AES encryption: You can encrypt a video and configure an authorization policy. The encrypted video will be decrypted upon playback. This ensures that only authorized users can watch an encrypted video.<br>
AES 加密：您可以对视频进行加密并配置授权策略。加密后的视频将在播放时被解密。这确保只有授权用户才能观看加密视频。</p>
<p data-word-paragraph="194">Visual watermarking: This is an image overlay on top of your video that contains identifying information for your video. It can be your company logo or company name.<br>
视觉水印：这是覆盖在视频上方的图像叠加层，包含视频的识别信息。它可以是你的公司标志或公司名称。</p>
<p data-word-paragraph="195">Cost-saving optimization<br>
节省成本的优化</p>
<p data-word-paragraph="196">CDN is a crucial component of our system. It ensures fast video delivery on a global scale. However, from the back of the envelope calculation, we know CDN is expensive, especially when the data size is large. How can we reduce the cost?<br>
CDN 是我们系统中至关重要的组成部分。它确保全球范围内的快速视频传输。然而，从初步计算来看，我们知道 CDN 成本很高，尤其是在数据量较大的情况下。我们如何降低成本？</p>
<p data-word-paragraph="197">Previous research shows that YouTube video streams follow long-tail distribution [11] [12]. It means a few popular videos are accessed frequently but many others have few or no viewers. Based on this observation, we implement a few optimizations:<br>
以往研究表明，YouTube 视频流遵循长尾分布[11][12]。这意味着少数热门视频被频繁访问，但许多视频几乎没有观众。基于这一观察，我们实施了一些优化：</p>
<p data-word-paragraph="198">1. Only serve the most popular videos from CDN and other videos from our high capacity storage video servers (Figure 28).<br>
1. 仅播放来自 CDN 的最热门视频以及我们大容量存储视频服务器中的其他视频（见图 28）。</p>
<p data-word-paragraph="199">Figure 28  图 28</p>
<p data-word-paragraph="200">2. For less popular content, we may not need to store many encoded video versions. Short videos can be encoded on-demand.<br>
2. 对于较不热门的内容，我们可能不需要存储许多编码版本的视频。短视频可以按需编码。</p>
<p data-word-paragraph="201">3. Some videos are popular only in certain regions. There is no need to distribute these videos to other regions.<br>
3. 有些视频仅在某些地区受欢迎。无需将这些视频分发到其他地区。</p>
<p data-word-paragraph="202">4. Build your own CDN like Netflix and partner with Internet Service Providers (ISPs). Building your CDN is a giant project; however, this could make sense for large streaming companies. An ISP can be Comcast, AT&amp;T, Verizon, or other internet providers. ISPs are located all around the world and are close to users. By partnering with ISPs, you can improve the viewing experience and reduce the bandwidth charges.<br>
4. 像 Netflix 一样搭建自己的 CDN，并与互联网服务提供商（ISP）合作。构建你的 CDN 是一个庞大的项目;不过，这对大型流媒体公司来说可能有道理。ISP 可以是 Comcast、AT&amp;T、Verizon 或其他互联网服务提供商。ISP 遍布全球，且与用户距离很近。通过与 ISP 合作，您可以提升观看体验并降低带宽费用。</p>
<p data-word-paragraph="203">All those optimizations are based on content popularity, user access pattern, video size, etc. It is important to analyze historical viewing patterns before doing any optimization. Here are some of the interesting articles on this topic: [12] [13].<br>
所有这些优化都是基于内容受欢迎程度、用户访问模式、视频尺寸等。在进行任何优化之前，分析历史浏览模式非常重要。以下是关于这个话题的一些有趣文章：[12] [13]。</p>
<p data-word-paragraph="204">Error handling  错误处理</p>
<p data-word-paragraph="205">For a large-scale system, system errors are unavoidable. To build a highly fault-tolerant system, we must handle errors gracefully and recover from them fast. Two types of errors exist:<br>
对于大型系统来说，系统错误是不可避免的。要构建高度容错的系统，我们必须优雅地处理错误并迅速恢复。存在两种类型的错误：</p>
<p data-word-paragraph="206">Recoverable error. For recoverable errors such as video segment fails to transcode, the general idea is to retry the operation a few times. If the task continues to fail and the system believes it is not recoverable, it returns a proper error code to the client.<br>
可恢复错误。对于可恢复的错误，比如视频片段未能转码，一般思路是重复尝试该操作几次。如果任务持续失败且系统认为无法恢复，则会向客户端返回一个正确的错误代码。</p>
<p data-word-paragraph="207">Non-recoverable error. For non-recoverable errors such as malformed video format, the system stops the running tasks associated with the video and returns the proper error code to the client.<br>
无法恢复的错误。对于无法恢复的错误，例如视频格式畸形，系统会停止与视频相关的运行任务，并将正确的错误代码返回给客户端。</p>
<p data-word-paragraph="208">Typical errors for each system component are covered by the following playbook:<br>
每个系统组件的典型错误由以下操作手册涵盖：</p>
<p data-word-paragraph="209">Upload error: retry a few times.<br>
上传错误：重试几次。</p>
<p data-word-paragraph="210">Split video error: if older versions of clients cannot split videos by GOP alignment, the entire video is passed to the server. The job of splitting videos is done on the server-side.<br>
分割视频错误：如果旧版本客户端无法按 GOP 对齐分割视频，整个视频会传递给服务器。拆分视频的工作是在服务器端完成的。</p>
<p data-word-paragraph="211">Transcoding error: retry.<br>
转码错误：重试。</p>
<p data-word-paragraph="212">Preprocessor error: regenerate DAG diagram.<br>
预处理器错误：重新生成 DAG 图。</p>
<p data-word-paragraph="213">DAG scheduler error: reschedule a task.<br>
DAG 调度器错误：重新调度任务。</p>
<p data-word-paragraph="214">Resource manager queue down: use a replica.<br>
资源管理器队列下架：使用副本。</p>
<p data-word-paragraph="215">Task worker down: retry the task on a new worker.<br>
任务工作者故障：在新工作者上重试该任务。</p>
<p data-word-paragraph="216">API server down: API servers are stateless so requests will be directed to a different API server.<br>
API 服务器宕机：API 服务器是无状态的，因此请求会被导向到另一台 API 服务器。</p>
<p data-word-paragraph="217">Metadata cache server down: data is replicated multiple times. If one node goes down, you can still access other nodes to fetch data. We can bring up a new cache server to replace the dead one.<br>
元数据缓存服务器宕机：数据被复制多次。如果一个节点宕机，你仍然可以访问其他节点获取数据。我们可以启动一个新的缓存服务器来替换死掉的那个。</p>
<p data-word-paragraph="218">Metadata DB server down:<br>
元数据数据库服务器宕机：</p>
<p data-word-paragraph="219">Master is down. If the master is down, promote one of the slaves to act as the new master.<br>
主人倒下了。如果主人倒下，就提拔其中一名奴隶担任新主人。</p>
<p data-word-paragraph="220">Slave is down. If a slave goes down, you can use another slave for reads and bring up another database server to replace the dead one.<br>
奴隶倒下了。如果有从机宕机，你可以用另一个从机读取，并启动另一台数据库服务器来替换死机。</p>
<p data-word-paragraph="221">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="222">In this chapter, we presented the architecture design for video streaming services like YouTube. If there is extra time at the end of the interview, here are a few additional points:<br>
在本章中，我们介绍了像 YouTube 这样的视频流媒体服务的架构设计。如果面试结束时有额外时间，以下是一些补充点：</p>
<p data-word-paragraph="223">Scale the API tier: Because API servers are stateless, it is easy to scale API tier horizontally.<br>
扩展 API 层：由于 API 服务器是无状态的，可以轻松地横向扩展 API 层。</p>
<p data-word-paragraph="224">Scale the database: You can talk about database replication and sharding.<br>
扩展数据库：你可以讨论数据库复制和分片。</p>
<p data-word-paragraph="225">Live streaming: It refers to the process of how a video is recorded and broadcasted in real time. Although our system is not designed specifically for live streaming, live streaming and non-live streaming have some similarities: both require uploading, encoding, and streaming. The notable differences are:<br>
直播：指的是视频实时录制和播出的过程。虽然我们的系统并非专为直播设计，但直播和非直播有一些相似之处：两者都需要上传、编码和直播。显著的区别包括：</p>
<p data-word-paragraph="226">Live streaming has a higher latency requirement, so it might need a different streaming protocol.<br>
直播对延迟的要求更高，所以可能需要不同的流媒体协议。</p>
<p data-word-paragraph="227">Live streaming has a lower requirement for parallelism because small chunks of data are already processed in real-time.<br>
直播对并行性的要求较低，因为小块数据已经在实时处理中。</p>
<p data-word-paragraph="228">Live streaming requires different sets of error handling. Any error handling that takes too much time is not acceptable.<br>
直播需要不同的错误处理方法。任何耗时过长的错误处理都是不可接受的。</p>
<p data-word-paragraph="229">Video takedowns: Videos that violate copyrights, pornography, or other illegal acts shall be removed. Some can be discovered by the system during the upload process, while others might be discovered through user flagging.<br>
视频下架：侵犯版权、色情或其他非法行为的视频将被删除。有些可以被系统在上传过程中发现，而另一些则可能通过用户标记发现。</p>
<p data-word-paragraph="230">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="231">Reference materials  参考材料</p>
<p data-word-paragraph="232">[1] YouTube by the numbers:<br>
[1] YouTube 按数据：<br>
https://www.omnicoreagency.com/youtube-statistics/</p>
<p data-word-paragraph="233">[2] 2019 YouTube Demographics:<br>
[2] 2019 年 YouTube 人口统计：</p>
<p data-word-paragraph="234">https://blog.hubspot.com/marketing/youtube-demographics</p>
<p data-word-paragraph="235">[3] Cloudfront Pricing:  [3] Cloudfront 定价：<br>
https://aws.amazon.com/cloudfront/pricing/</p>
<p data-word-paragraph="236">[4] Netflix on AWS: https://aws.amazon.com/solutions/case-studies/netflix/<br>
[4] Netflix 在 AWS 上：https://aws.amazon.com/solutions/case-studies/netflix/</p>
<p data-word-paragraph="237">[5] Akamai homepage: https://www.akamai.com/<br>
[5] Akamai 主页：https://www.akamai.com/</p>
<p data-word-paragraph="238">[6] Binary large object:  [6] 二进制大型对象：<br>
https://en.wikipedia.org/wiki/Binary_large_object</p>
<p data-word-paragraph="239">[7] Here’s What You Need to Know About Streaming Protocols:<br>
[7] 以下是你需要了解的关于流媒体协议的内容：<br>
https://www.dacast.com/blog/streaming-protocols/</p>
<p data-word-paragraph="240">[8] SVE: Distributed Video Processing at Facebook Scale:<br>
[8] SVE：Facebook 规模的分布式视频处理：<br>
https://www.cs.princeton.edu/~wlloyd/papers/sve-sosp17.pdf</p>
<p data-word-paragraph="241">[9] Weibo video processing architecture (in Chinese):<br>
[9] 微博视频处理架构（中文）：<br>
https://www.upyun.com/opentalk/399.html</p>
<p data-word-paragraph="242">[10] Delegate access with a shared access signature:<br>
[10] 使用共享访问签名委托访问权限：<br>
https://docs.microsoft.com/en-us/rest/api/storageservices/delegate-access-with-shared-access-signature</p>
<p data-word-paragraph="243">[11] YouTube scalability talk by early YouTube employee:<br>
[11] YouTube 早期员工的 YouTube 扩展性演讲：<br>
https://www.youtube.com/watch?v=w5WVu624fY8</p>
<p data-word-paragraph="244">[12] Understanding the characteristics of internet short video sharing: A youtube-based measurement study.<br>
[12] 理解互联网短视频分享的特征：一项基于 YouTube 的测量研究。<br>
https://arxiv.org/pdf/0707.3670.pdf</p>
<p data-word-paragraph="245">[13] Content Popularity for Open Connect:<br>
[13] Open Connect 的内容受欢迎程度：<br>
https://netflixtechblog.com/content-popularity-for-open-connect-b86d56f613b</p>
</div>

## 从上传和播放看视频平台 {#part-1}

本章要设计 YouTube。同样的思路也可用于 Netflix 一类的视频流媒体服务。

**图 14-1.** 视频首页中的搜索、推荐和播放入口示意

![视频首页中的搜索、推荐和播放入口示意](/design-notes/cases/ch14/fig-14-1.svg)

创作者上传，观众点击播放，表面上只有两个动作。看一下原文引用的历史数字 [\[1\]](#ref-1)[\[2\]](#ref-2)，就能理解背后的规模。

- 月活跃用户 20 亿，每天观看 50 亿次视频。
- 美国成年人中有 73% 使用 YouTube，平台有五千万创作者。
- 2019 年广告收入 151 亿美元，比 2018 年增长 36%。
- 原文称 YouTube 占移动互联网流量的 37%，提供 80 种语言版本。

## 第一步　理解问题并确定设计范围 {#part-2}

除了观看，用户还可以评论、分享和点赞。面试时间有限，要先和面试官选定重点。

**候选人**　最重要的功能有哪些？  
**面试官**　上传和观看视频。

**候选人**　要支持哪些客户端？  
**面试官**　手机应用、浏览器和智能电视。

**候选人**　每天有多少活跃用户？  
**面试官**　五百万。

**候选人**　平均每人每天使用多长时间？  
**面试官**　30 分钟。

**候选人**　需要支持国际用户吗？  
**面试官**　需要，很多用户在海外。

**候选人**　支持哪些分辨率？  
**面试官**　接受大多数常见分辨率和视频格式。

**候选人**　需要加密吗？  
**面试官**　需要。

**候选人**　文件大小有什么限制？  
**面试官**　以中小型视频为主，单个文件不超过 1 GB。

**候选人**　可以使用 Amazon、Google 或微软提供的云基础设施吗？  
**面试官**　可以。对大多数公司来说全部自建并不现实，建议利用已有云服务。

设计目标是快速上传、流畅播放、可以切换画质，基础设施成本可控，同时保证可用性、扩展能力和可靠性。

### 粗略估算 {#part-3}

假设每人每天观看 5 个视频，10% 的用户每天上传 1 个，平均每个视频 300 MB。每天原片需要的存储为 `500 万 × 10% × 300 MB = 150 TB`。

CDN 按对外传输的数据量收费。以原文中的 CloudFront 价格 [\[3\]](#ref-3) 为例，假设流量全部来自美国，平均每 GB 0.02 美元，仅计算视频播放流量。

**每天分发费用**约为 `500 万 × 5 × 0.3 GB × 0.02 美元/GB = 150,000 美元`。大客户可能得到较大折扣，分发仍然是值得单独优化的支出。

**图 14-2.** 原文中的 CloudFront 月流量分档，每格为当时的美元每 GB 价格

![原文中的 CloudFront 月流量分档，每格为当时的美元每 GB 价格](/design-notes/cases/ch14/fig-14-2.svg)

> **译注**　原稿公式中单价附近有重复字符，以上按给定假设复算。表中的价格仅供理解本章估算。

## 第二步　提出总体设计并达成共识 {#part-4}

面试时间有限，选对服务比从头解释每种底层技术更重要。大规模对象存储和 CDN 的建设成本很高。原文举例，Netflix 使用 Amazon 云服务 [\[4\]](#ref-4)，Facebook 使用 Akamai CDN [\[5\]](#ref-5)。这里也复用现成服务。

**图 14-3.** 客户端向 CDN 请求视频，其他业务请求交给 API 层

![客户端向 CDN 请求视频，其他业务请求交给 API 层](/design-notes/cases/ch14/fig-14-3.svg)

客户端可以是电脑、手机或智能电视。观众点击播放时，视频由 CDN 提供。推荐列表、生成上传地址、更新元数据等其他请求走 API 服务器。

### 视频上传流程 {#part-5}

**图 14-4.** 原片、转码产物与元数据分别存储，通过完成事件联系起来

![原片、转码产物与元数据分别存储，通过完成事件联系起来](/design-notes/cases/ch14/fig-14-4.svg)

负载均衡器把请求分到 API 服务器。元数据库保存视频属性，通过分片和复制满足性能与可用性要求。缓存保存视频元数据与用户对象。

原始存储用来保存上传的原片。BLOB 是作为单个实体保存的一组二进制数据 [\[6\]](#ref-6)。转码服务器将视频转换为适合不同终端播放的格式，转码后的文件进入另一套对象存储，并分发到 CDN。完成队列记录转码完成事件，一组后台进程读取这些事件，更新元数据库和缓存。

上传可以拆成两条并行路径。一条传输实际视频，另一条更新视频地址、大小、分辨率、格式和用户等元数据。

### 路径 A　上传视频文件 {#part-6}

**图 14-5.** 转码结束后，一路分发文件，另一路处理完成事件

![转码结束后，一路分发文件，另一路处理完成事件](/design-notes/cases/ch14/fig-14-5.svg)

- 客户端把原片上传到原始存储。
- 转码服务器读取原片，启动转码。
- 转码结束后，同时把结果写入转码存储、把完成事件写入队列。
- 转码文件从存储分发到 CDN。后台进程持续取出队列事件，更新数据库和缓存。
- API 服务器通知客户端，视频已经上传成功并可播放。

### 路径 B　更新元数据 {#part-7}

文件上传时，客户端并行发送更新请求，包含原文件名称、文件大小、格式等。API 服务器更新元数据缓存和数据库。

**图 14-6.** 用户提交元数据，API 层更新缓存和数据库

![用户提交元数据，API 层更新缓存和数据库](/design-notes/cases/ch14/fig-14-6.svg)

### 视频流式播放 {#part-8}

下载整个文件意味着等到它完整到达才能使用。流式播放允许客户端接收一段就开始播放，同时继续获取后面的数据。

流媒体协议规定如何传送这些数据。常见选择有 MPEG-DASH（基于 HTTP 的动态自适应流媒体）、Apple HLS（HTTP Live Streaming）、Microsoft Smooth Streaming 和 Adobe HTTP Dynamic Streaming（HDS）。它们支持的编码与播放器各有不同，关键是根据使用场景选择 [\[7\]](#ref-7)。

视频直接从靠近用户的 CDN 边缘服务器传来，从而缩短等待时间。

**图 14-7.** 手机、电脑或电视向附近的 CDN 节点请求媒体流

![手机、电脑或电视向附近的 CDN 节点请求媒体流](/design-notes/cases/ch14/fig-14-7.svg)

## 第三步　深入设计 {#part-9}

### 为什么需要转码 {#part-10}

手机或相机录制的视频有自己的格式。要在不同设备上流畅播放，需要把原始内容转换成多种表示。

- 原片很大，一小时、每秒 60 帧的高清视频可能占用数百 GB。
- 设备和浏览器支持的格式不同，需要准备兼容版本。
- 带宽充足时可以提供高分辨率，带宽有限时降低分辨率以保持流畅。
- 移动网络随时可能变化，应允许自动或手动切换画质。

**容器**将视频、音频和元数据放在一起，常能从 .avi、.mov 或 .mp4 等扩展名判断。**编解码器**负责压缩与解压，目标是在尽量保持画质的同时缩小体积，常见的有 H.264、VP9 和 HEVC。

### 用有向无环图组织任务 {#part-11}

转码消耗大量计算资源。不同创作者对水印等处理步骤的要求也可能不同。参考 Facebook 的视频引擎 [\[8\]](#ref-8)，允许开发者用有向无环图（DAG）声明任务和依赖。相互依赖的任务按顺序执行，独立任务可以并行。

**图 14-8.** 将原片拆为视频、音频与元数据，处理后再合成

![将原片拆为视频、音频与元数据，处理后再合成](/design-notes/cases/ch14/fig-14-8.svg)

视频任务包括检查质量与格式，生成不同分辨率、编码和码率的版本，提取缩略图，以及叠加具有识别作用的水印。缩略图既能由系统生成，也能由用户上传。

**图 14-9.** 同一原片可生成从 360p 到 4K 的多个输出版本

![同一原片可生成从 360p 到 4K 的多个输出版本](/design-notes/cases/ch14/fig-14-9.svg)

### 转码架构 {#part-12}

**图 14-10.** 云端转码流程中的六个主要组件

![云端转码流程中的六个主要组件](/design-notes/cases/ch14/fig-14-10.svg)

架构包含预处理器、DAG 调度器、资源管理器、执行任务的工作进程、临时存储和最终编码视频。下面依次看它们做什么。

### 预处理器 {#part-13}

**图 14-11.** 预处理器位于整个转码流程的起点

![预处理器位于整个转码流程的起点](/design-notes/cases/ch14/fig-14-11.svg)

预处理器承担四项工作。首先按图像组（GOP）的边界切分视频，必要时继续细分。GOP 是按一定顺序排列的一组帧，在本例中形成可独立播放、通常只有几秒长的单元。其次，对不支持切分的旧设备或旧浏览器，由服务端补做对齐切分。

第三，根据开发者提供的配置生成 DAG。最简单的例子是先下载，再转码。

**图 14-12.** 下载任务完成后，转码任务才能取得输入

![下载任务完成后，转码任务才能取得输入](/design-notes/cases/ch14/fig-14-12.svg)

**图 14-13.** 两个任务的配置及输入输出关系，依据文献 \[\\\[9\\\]\]\(\#ref\-9\) 重绘

![两个任务的配置及输入输出关系，依据文献 \[\\\[9\\\]\]\(\#ref\-9\) 重绘](/design-notes/cases/ch14/fig-14-13.svg)

第四，缓存分段数据。为提高可靠性，预处理器把 GOP 和元数据写到临时存储。

### DAG 调度器 {#part-14}

**图 14-14.** DAG 调度器读取任务依赖，准备可执行阶段

![DAG 调度器读取任务依赖，准备可执行阶段](/design-notes/cases/ch14/fig-14-14.svg)

调度器把图拆成任务阶段，放到资源管理器的任务队列中。

**图 14-15.** 视频和音频分支各自展开，视频编码与缩略图可以并行

![视频和音频分支各自展开，视频编码与缩略图可以并行](/design-notes/cases/ch14/fig-14-15.svg)

第一阶段分离视频、音频和元数据。第二阶段中，视频分支产生视频编码和缩略图任务，音频分支产生音频编码任务。

### 资源管理器 {#part-15}

**图 14-16.** 资源管理器为就绪任务匹配合适的工作进程

![资源管理器为就绪任务匹配合适的工作进程](/design-notes/cases/ch14/fig-14-16.svg)

资源管理器由三个队列和一个任务调度器组成。任务队列按优先级保存待执行任务。工作进程队列记录执行者的资源利用情况。运行队列记录正在执行的任务及其执行者。

**图 14-17.** 调度器从两个优先队列选取任务与执行者，并维护运行记录

![调度器从两个优先队列选取任务与执行者，并维护运行记录](/design-notes/cases/ch14/fig-14-17.svg)

调度器取出最高优先级的任务，选择合适的工作进程，发出执行指令，将任务和进程配对写入运行队列。执行完成后，从运行队列移除对应记录。

### 工作进程 {#part-16}

**图 14-18.** 工作进程实际执行 DAG 定义的任务

![工作进程实际执行 DAG 定义的任务](/design-notes/cases/ch14/fig-14-18.svg)

不同任务可以交给不同类型的执行者。

**图 14-19.** 水印、编码、缩略图和合成各有专门的处理进程

![水印、编码、缩略图和合成各有专门的处理进程](/design-notes/cases/ch14/fig-14-19.svg)

### 临时存储与输出 {#part-17}

**图 14-20.** 预处理器和工作进程共享中间结果

![预处理器和工作进程共享中间结果](/design-notes/cases/ch14/fig-14-20.svg)

选择存储要考虑数据类型、大小、访问频率和生存时间。元数据体积小、访问频繁，适合放入内存。音视频数据量大，放入对象存储。对应视频处理完成后释放临时空间。

**图 14-21.** 编码完成后生成可供分发的视频文件

![编码完成后生成可供分发的视频文件](/design-notes/cases/ch14/fig-14-21.svg)

最终结果可以是 `funny_720p.mp4` 这样的文件。

## 系统优化 {#part-18}

### 并行分段上传 {#part-19}

把整个视频作为单个文件上传效率不高。可按 GOP 边界分成更小的块。

**图 14-22.** 沿 GOP 边界将原片拆成多个片段

![沿 GOP 边界将原片拆成多个片段](/design-notes/cases/ch14/fig-14-22.svg)

这样失败后能迅速恢复。支持切分的客户端可以自行分段，并行上传不同片段。

**图 14-23.** 客户端同时把多个图像组传给原始存储

![客户端同时把多个图像组传给原始存储](/design-notes/cases/ch14/fig-14-23.svg)

### 让上传中心靠近用户 {#part-20}

在世界各地设置上传中心，美国用户可传到北美，中国用户可传到亚洲。这里利用 CDN 节点作为上传入口。

**图 14-24.** 北美、南美、欧洲和亚洲各自提供就近上传入口

![北美、南美、欧洲和亚洲各自提供就近上传入口](/design-notes/cases/ch14/fig-14-24.svg)

### 让处理阶段并行 {#part-21}

先看从原始存储到 CDN 的处理链。直接串联时，编码模块要等待下载模块交付结果。

**图 14-25.** 下载、编码、上传三个模块直接相连

![下载、编码、上传三个模块直接相连](/design-notes/cases/ch14/fig-14-25.svg)

在各阶段之间放入消息队列。一旦队列里有准备好的片段，编码模块就能并行处理这些任务，下载模块同时继续处理后面的片段。

**图 14-26.** 队列连接各处理模块，让不同片段在不同阶段同时推进

![队列连接各处理模块，让不同片段在不同阶段同时推进](/design-notes/cases/ch14/fig-14-26.svg)

### 预签名上传地址 {#part-22}

为确保获准的用户把视频上传到指定位置，可以使用预签名 URL [\[10\]](#ref-10)。

**图 14-27.** 先向 API 申请指定位置的上传地址，再向对象存储发送文件

![先向 API 申请指定位置的上传地址，再向对象存储发送文件](/design-notes/cases/ch14/fig-14-27.svg)

客户端向 API 服务器发出 HTTP 请求，申请上传授权。服务器返回预签名 URL。客户端使用该地址直接上传视频。

### 保护视频内容 {#part-23}

创作者担心作品遭到盗用，可以组合使用数字版权管理系统，例如 Apple FairPlay、Google Widevine 和 Microsoft PlayReady。通过 AES 加密视频并配置授权策略，在获准播放时解密。还可以把公司标志或名称作为可见水印叠在画面上。

### 控制分发成本 {#part-24}

研究 [\[11\]](#ref-11)[\[12\]](#ref-12) 显示播放量呈长尾分布。少量热门视频被频繁访问，大量其他视频只被观看几次。可以只让热门视频走 CDN，其余由大容量视频服务器提供。

**图 14-28.** 热门视频从 CDN 分发，长尾内容从视频服务器读取

![热门视频从 CDN 分发，长尾内容从视频服务器读取](/design-notes/cases/ch14/fig-14-28.svg)

低热度内容可以少做几个编码版本，短视频还可按需编码。只在部分地区流行的视频无须推向全球。大型平台也可参照 Netflix [\[13\]](#ref-13) 自建 CDN，与 Comcast、AT&T、Verizon 等互联网服务提供商合作，靠近用户以改善体验、降低带宽成本。

这些选择都取决于历史播放模式、热度和文件大小，应先分析数据再决定。

## 错误处理 {#part-25}

可恢复的错误，例如某片段转码失败，可以有限重试。持续失败并判为不可恢复时，向客户端返回相应错误码。若输入视频格式损坏，则停止相关任务并报告原因。

- 上传失败或转码异常时重试。客户端无法按 GOP 切分时上传完整文件，由服务端处理。
- 预处理器失败则重新生成 DAG，调度器失败则重新排任务。
- 资源管理器的队列不可用时切到副本，工作进程故障时换一个进程重试。
- 无状态 API 服务器失效时路由到其他实例。缓存节点失效时读其他副本，补充新节点。
- 元数据库主节点宕机时提升一个副本。从节点宕机时改读其他副本，启动新节点替换故障实例。

## 第四步　总结 {#part-26}

面试还可继续讨论 API 层的横向扩展、数据库复制和分片。直播与点播都要处理、传输视频，但直播边录边播，对延迟更敏感，可能采用其他协议。小片段已经在实时处理，能等待并行处理的空间更小，耗时过长的恢复方式也不可接受。

还应讨论如何下架侵权或违法内容。有些问题可以在上传期间发现，另一些要靠用户举报后处理。

## 参考资料 {#references}

**[1]** [YouTube by the numbers](https://www.omnicoreagency.com/youtube-statistics/)
{#ref-1 .case-source}

**[2]** [2019 YouTube Demographics](https://blog.hubspot.com/marketing/youtube-demographics)
{#ref-2 .case-source}

**[3]** [Cloudfront Pricing](https://aws.amazon.com/cloudfront/pricing/)
{#ref-3 .case-source}

**[4]** [Netflix on AWS](https://aws.amazon.com/solutions/case-studies/netflix/)
{#ref-4 .case-source}

**[5]** [Akamai homepage](https://www.akamai.com/)
{#ref-5 .case-source}

**[6]** [Binary large object](https://en.wikipedia.org/wiki/Binary_large_object)
{#ref-6 .case-source}

**[7]** [Here’s What You Need to Know About Streaming Protocols](https://www.dacast.com/blog/streaming-protocols/)
{#ref-7 .case-source}

**[8]** [SVE: Distributed Video Processing at Facebook Scale](https://www.cs.princeton.edu/~wlloyd/papers/sve-sosp17.pdf)
{#ref-8 .case-source}

**[9]** [Weibo video processing architecture (in Chinese)](https://www.upyun.com/opentalk/399.html)
{#ref-9 .case-source}

**[10]** [Delegate access with a shared access signature](https://docs.microsoft.com/en-us/rest/api/storageservices/delegate-access-with-shared-access-signature)
{#ref-10 .case-source}

**[11]** [YouTube scalability talk by early YouTube employee](https://www.youtube.com/watch?v=w5WVu624fY8)
{#ref-11 .case-source}

**[12]** [Understanding the characteristics of internet short video sharing: A youtube-based measurement study.](https://arxiv.org/pdf/0707.3670.pdf)
{#ref-12 .case-source}

**[13]** [Content Popularity for Open Connect](https://netflixtechblog.com/content-popularity-for-open-connect-b86d56f613b)
{#ref-13 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>媒体文件 · 6 组</summary>
  <div><ul>
<li><strong>原片</strong>　创作者上传、尚未加工的视频。</li>
<li><strong>转码</strong>　把输入转换为适合其他设备和带宽的版本。</li>
<li><strong>分辨率</strong>　画面的像素尺寸。</li>
<li><strong>码率</strong>　每单位时间需要传输的数据量。</li>
<li><strong>GOP</strong>　按一定顺序排列的一组视频帧。</li>
<li><strong>缩略图</strong>　用于预览视频的静态画面。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>任务调度 · 5 组</summary>
  <div><ul>
<li><strong>DAG</strong>　用有方向且不形成环的连接表示任务依赖。</li>
<li><strong>调度器</strong>　决定任务何时就绪或交给谁执行。</li>
<li><strong>工作进程</strong>　执行实际处理任务的程序。</li>
<li><strong>元数据</strong>　描述文件名称、大小和格式等属性的信息。</li>
<li><strong>BLOB</strong>　作为整体保存的二进制数据。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>分发与授权 · 7 组</summary>
  <div><ul>
<li><strong>CDN</strong>　把内容放到靠近观众的节点。</li>
<li><strong>HLS</strong>　苹果的 HTTP 流媒体传输协议。</li>
<li><strong>DASH</strong>　基于 HTTP 的动态自适应流媒体方式。</li>
<li><strong>预签名URL</strong>　预先获得指定资源操作授权的地址。</li>
<li><strong>DRM</strong>　管理数字内容使用权限的系统。</li>
<li><strong>ISP</strong>　向用户提供网络接入的运营商。</li>
<li><strong>长尾</strong>　少量视频拥有很大播放量，大量视频很少被观看。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

视频平台有两条主要路径，创作者上传原片，观众从边缘节点播放适合当前网络的版本。转码把原片加工成多种格式和清晰度，通过有向无环图表达任务依赖，允许独立任务并行执行。上传分段与队列减少等待，预签名地址控制写入权限。视频热度呈长尾分布，因此分发和编码成本也要按实际观看模式优化。

## 三、按原文顺序梳理的 57 个知识点 {#study-points}

### 从上传和播放看视频平台 {#study-part-1}

[回看译文](#part-1) · [图 14-1](#fig-14-1)
{.study-source}

1. *背景* **平台规模**　原文的历史统计用来说明全球视频服务的规模。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **功能范围**　聚焦上传和点播。
3. *核心* **文件限制**　输入视频最大 1 GB。
4. *核心* **终端**　兼顾移动应用、浏览器和电视。
5. *支撑* **业务规模**　题设按五百万日活和人均半小时计算。

### 粗略估算 {#study-part-3}

[回看译文](#part-3) · [图 14-2](#fig-14-2)
{.study-source}

6. *核心* **存储口径**　按新增上传量估算每天 150 TB。
7. *核心* **分发口径**　按播放次数和每次传输字节数估算。
8. *支撑* **每日播放量**　五百万用户每人五次，共两千五百万次。
9. *背景* **单价假设**　按每 GB 两美分计算约每天 15 万美元。

### 第二步　提出总体设计并达成共识 {#study-part-4}

[回看译文](#part-4) · [图 14-3](#fig-14-3)
{.study-source}

10. *核心* **播放路径**　CDN 负责向终端传输媒体。
11. *核心* **业务路径**　API 提供推荐、上传地址和元数据操作。

### 视频上传流程 {#study-part-5}

[回看译文](#part-5) · [图 14-4](#fig-14-4)
{.study-source}

12. *核心* **状态分离**　原片、可播放文件和描述信息分开保存。
13. *支撑* **完成队列**　用转码完成事件触发元数据更新。
14. *支撑* **缓存用途**　加速读取视频与用户信息。

### 路径 A　上传视频文件 {#study-part-6}

[回看译文](#part-6) · [图 14-5](#fig-14-5)
{.study-source}

15. *核心* **转码完成**　两条分支分别负责文件分发和状态更新。
16. *支撑* **可播放提示**　上传接口最终向客户端报告处理结果。

### 路径 B　更新元数据 {#study-part-7}

[回看译文](#part-7) · [图 14-6](#fig-14-6)
{.study-source}

17. *支撑* **并行操作**　不必等全部文件传完才提交描述信息。

### 视频流式播放 {#study-part-8}

[回看译文](#part-8) · [图 14-7](#fig-14-7)
{.study-source}

18. *核心* **播放起点**　客户端取得足够的数据即可开始播放。
19. *核心* **协议选择**　需要同时考虑编码与播放器兼容性。
20. *支撑* **就近交付**　边缘节点缩短内容传输距离。

### 为什么需要转码 {#study-part-10}

[回看译文](#part-10)
{.study-source}

21. *核心* **体积控制**　压缩能减少存储和传输量。
22. *核心* **终端适配**　不同浏览器和设备支持的格式有差异。
23. *核心* **网络适配**　随带宽变化切换清晰度。
24. *支撑* **容器**　组织音视频与元数据。
25. *支撑* **编解码器**　决定如何压缩与解压。

### 用有向无环图组织任务 {#study-part-11}

[回看译文](#part-11) · [图 14-8](#fig-14-8) · [图 14-9](#fig-14-9)
{.study-source}

26. *核心* **依赖表达**　任务图决定哪些步骤可以同时执行。
27. *支撑* **视频检查**　提前发现格式与质量异常。
28. *支撑* **编码输出**　同一视频可对应多个分辨率和码率。
29. *支撑* **附加处理**　水印和缩略图可按需求组合。

### 预处理器 {#study-part-13}

[回看译文](#part-13) · [图 14-11](#fig-14-11) · [图 14-12](#fig-14-12) · [图 14-13](#fig-14-13)
{.study-source}

30. *核心* **对齐切分**　以可独立处理的图像组为边界。
31. *核心* **配置建图**　从任务描述生成有先后关系的处理流程。
32. *支撑* **兼容旧端**　设备无法切分时交给服务端。
33. *支撑* **中间状态**　暂存分段数据和元信息。

### DAG 调度器 {#study-part-14}

[回看译文](#part-14) · [图 14-14](#fig-14-14) · [图 14-15](#fig-14-15)
{.study-source}

34. *核心* **阶段调度**　依据依赖关系把可执行任务放入队列。

### 资源管理器 {#study-part-15}

[回看译文](#part-15) · [图 14-16](#fig-14-16) · [图 14-17](#fig-14-17)
{.study-source}

35. *核心* **资源调度**　决定由哪个执行者运行当前任务。
36. *支撑* **任务队列**　保存待运行任务。
37. *支撑* **进程队列**　反映执行者利用情况。
38. *支撑* **运行队列**　记录已分派的任务及执行者。

### 工作进程 {#study-part-16}

[回看译文](#part-16) · [图 14-18](#fig-14-18) · [图 14-19](#fig-14-19)
{.study-source}

39. *支撑* **分工**　按任务类型组织执行能力。

### 临时存储与输出 {#study-part-17}

[回看译文](#part-17) · [图 14-20](#fig-14-20) · [图 14-21](#fig-14-21)
{.study-source}

40. *核心* **存储选择**　高频小数据进内存，大块媒体进对象存储。
41. *支撑* **生命周期**　处理完成就释放对应临时数据。

### 并行分段上传 {#study-part-19}

[回看译文](#part-19) · [图 14-22](#fig-14-22) · [图 14-23](#fig-14-23)
{.study-source}

42. *核心* **分段收益**　片段可并行传输，失败时缩小重传范围。

### 让上传中心靠近用户 {#study-part-20}

[回看译文](#part-20) · [图 14-24](#fig-14-24)
{.study-source}

43. *支撑* **距离优化**　缩短客户端到上传入口的网络路径。

### 让处理阶段并行 {#study-part-21}

[回看译文](#part-21) · [图 14-25](#fig-14-25) · [图 14-26](#fig-14-26)
{.study-source}

44. *核心* **流水线**　不同片段的下载与编码可以重叠。

### 预签名上传地址 {#study-part-22}

[回看译文](#part-22) · [图 14-27](#fig-14-27)
{.study-source}

45. *核心* **授权路径**　API 负责授权，文件直接传到指定存储位置。

### 保护视频内容 {#study-part-23}

[回看译文](#part-23)
{.study-source}

46. *支撑* **内容保护**　版权管理与加密控制使用权限。
47. *支撑* **可见水印**　在画面中保留视频识别信息。

### 控制分发成本 {#study-part-24}

[回看译文](#part-24) · [图 14-28](#fig-14-28)
{.study-source}

48. *核心* **按热度分发**　优先把高频内容放上 CDN。
49. *核心* **按需编码**　低热度视频减少预生成版本。
50. *支撑* **地域差异**　只在热门地区布置内容。
51. *支撑* **基础设施选择**　大型平台可评估与网络运营商合作。

### 错误处理 {#study-part-25}

[回看译文](#part-25)
{.study-source}

52. *核心* **可恢复错误**　有限重试并准备切换执行者。
53. *核心* **不可恢复错误**　停止关联任务，向客户端报告原因。
54. *支撑* **调度恢复**　重建任务图或重新调度。
55. *支撑* **存储恢复**　利用其他副本并补充失效节点。

### 第四步　总结 {#study-part-26}

[回看译文](#part-26)
{.study-source}

56. *支撑* **直播时限**　实时播放限制了可接受的等待与恢复时间。
57. *支撑* **内容管理**　上传检测与后续举报相结合。

## 四、逻辑关系 {#relations}

- 终端和带宽不同 `--因果-->` 多版本转码
- 任务依赖 `--递进-->` 划分阶段 `--递进-->` 分配执行进程
- 原片上传 `--并列-->` 元数据更新
- 分段上传 `--因果-->` 减少失败时的重传量
- 播放量长尾分布 `--因果-->` 按热度分配 CDN 资源
- 直播时限 `--对比-->` 点播处理时间

## 五、易混淆点 {#mixups}

1. **原片上传结束就可以播放吗？** 转码、存储和分发还可能没有完成。
2. **扩展名能直接说明编码吗？** 扩展名通常提示容器，编解码算法是另一个维度。
3. **DAG 调度器和资源管理器都做什么？** 前者处理任务依赖，后者给就绪的任务分配执行者。
4. **有了消息队列还能跳过依赖吗？** 编码仍需要对应片段的下载结果，队列让多个片段的处理可以重叠。
5. **每天新增 150 TB 就是每天的观看流量吗？** 存储按上传计算，分发按观看次数计算。
6. **所有内容都要预先做完所有画质吗？** 低热度短视频可以考虑按需编码。

## 六、一句话总结 {#takeaway}

分段上传与并行转码缩短等待，按热度和地域分发视频。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
