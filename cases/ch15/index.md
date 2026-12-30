# 第 15 章 · 设计 Google Drive
[ByteByteGo · Design Google Drive](https://bytebytego.com/courses/system-design-interview/design-google-drive)
{.case-original}

[Word 正文](#word-original) [术语速查](#review) [章节主旨](#main-idea) [知识点清单](#study-points) [逻辑关系](#relations) [易混淆点](#mixups) [一句话总结](#takeaway)
{.study-links}

## Word 正文完整对照 {#word-original}

<div class="word-original">
<p class="word-original-notice">以下段落按对应 Word 文档的正文顺序完整保留。这里不做摘要，不删标题、列表、代码、表格或图注。图像使用本章对应的高清重绘图。</p>
<p data-word-paragraph="1">Design Google Drive  设计 Google Drive</p>
<p data-word-paragraph="2">In recent years, cloud storage services such as Google Drive, Dropbox, Microsoft OneDrive, and Apple iCloud have become very popular. In this chapter, you are asked to design Google Drive.<br>
近年来，Google Drive、Dropbox、Microsoft OneDrive 和 Apple iCloud 等云存储服务变得非常流行。在本章中，你被要求设计 Google Drive。</p>
<p data-word-paragraph="3">Let us take a moment to understand Google Drive before jumping into the design. Google Drive is a file storage and synchronization service that helps you store documents, photos, videos, and other files in the cloud. You can access your files from any computer, smartphone, and tablet. You can easily share those files with friends, family, and coworkers [1]. Figure 1 and 15-2 show what Google drive looks like on a browser and mobile application, respectively.<br>
在进入设计之前，让我们先花点时间了解一下 Google Drive。Google 云端硬盘是一款文件存储与同步服务，帮助您将文档、照片、视频及其他文件存储到云端。你可以在任何电脑、智能手机和平板电脑上访问你的文件。您可以轻松与朋友、家人和同事共享这些文件[1]。图 1 和图 15-2 分别展示了 Google Drive 在浏览器和移动应用上的样子。</p>
<p data-word-paragraph="4">Figure 1</p>
<p data-word-paragraph="5">Figure 2  图2</p>
<p data-word-paragraph="6">Step 1 - Understand the problem and establish design scope<br>
步骤 1 - 理解问题并确定设计范围</p>
<p data-word-paragraph="7">Designing a Google drive is a big project, so it is important to ask questions to narrow down the scope.<br>
设计 Google Drive 是一个大型项目，因此提出问题以缩小范围非常重要。</p>
<p data-word-paragraph="8">Candidate: What are the most important features?<br>
候选人 ：最重要的特征是什么？<br>
Interviewer: Upload and download files, file sync, and notifications.<br>
访谈员：上传和下载文件、文件同步和通知。</p>
<p data-word-paragraph="9">Candidate: Is this a mobile app, a web app, or both?<br>
候选人 ：这是移动应用、网页应用，还是两者兼有？<br>
Interviewer: Both.<br>
采访者 ：两者都有。</p>
<p data-word-paragraph="10">Candidate: What are the supported file formats?<br>
候选人 ：支持的文件格式有哪些？<br>
Interviewer: Any file type.<br>
采访者 ：任何文件类型。</p>
<p data-word-paragraph="11">Candidate: Do files need to be encrypted?<br>
候选人 ：文件需要加密吗？<br>
Interviewer: Yes, files in the storage must be encrypted.<br>
采访者 ：是的，存储中的文件必须加密。</p>
<p data-word-paragraph="12">Candidate: Is there a file size limit?<br>
候选人 ：有文件大小限制吗？<br>
Interviewer: Yes, files must be 10 GB or smaller.<br>
采访者 ：是的，文件必须是 10 GB 或更小。</p>
<p data-word-paragraph="13">Candidate: How many users does the product have?<br>
候选人 ：这款产品有多少用户？<br>
Interviewer: 10M DAU.<br>
采访者 ：1000 万日。</p>
<p data-word-paragraph="14">In this chapter, we focus on the following features:<br>
本章重点介绍以下特征：</p>
<p data-word-paragraph="15">Add files. The easiest way to add a file is to drag and drop a file into Google drive.<br>
添加文件。添加文件最简单的方式是将文件拖放到 Google 云端硬盘。</p>
<p data-word-paragraph="16">Download files.  下载文件。</p>
<p data-word-paragraph="17">Sync files across multiple devices. When a file is added to one device, it is automatically synced to other devices.<br>
跨多设备同步文件。当文件添加到一个设备时，它会自动同步到其他设备。</p>
<p data-word-paragraph="18">See file revisions.  参见文件修订。</p>
<p data-word-paragraph="19">Share files with your friends, family, and coworkers<br>
与您的朋友、家人和同事共享文件</p>
<p data-word-paragraph="20">Send a notification when a file is edited, deleted, or shared with you.<br>
当文件被编辑、删除或与您共享时发送通知。</p>
<p data-word-paragraph="21">Features not discussed in this chapter include:<br>
本章未讨论的功能包括：</p>
<p data-word-paragraph="22">Google doc editing and collaboration. Google doc allows multiple people to edit the same document simultaneously. This is out of our design scope.<br>
Google 文档编辑与协作。Google 文档允许多人同时编辑同一份文档。这超出了我们的设计范围。</p>
<p data-word-paragraph="23">Other than clarifying requirements, it is important to understand non-functional requirements:<br>
除了澄清需求外，理解非功能性需求也很重要：</p>
<p data-word-paragraph="24">Reliability. Reliability is extremely important for a storage system. Data loss is unacceptable.<br>
可靠性。可靠性对存储系统极为重要。数据丢失是不可接受的。</p>
<p data-word-paragraph="25">Fast sync speed. If file sync takes too much time, users will become impatient and abandon the product.<br>
快速同步。如果文件同步耗时过长，用户会变得不耐烦并放弃该产品。</p>
<p data-word-paragraph="26">Bandwidth usage. If a product takes a lot of unnecessary network bandwidth, users will be unhappy, especially when they are on a mobile data plan.<br>
带宽使用。如果某个产品占用大量不必要的网络带宽，用户会感到不满意，尤其是当他们使用移动数据套餐时。</p>
<p data-word-paragraph="27">Scalability. The system should be able to handle high volumes of traffic.<br>
可扩展性。系统应能应对大量流量。</p>
<p data-word-paragraph="28">High availability. Users should still be able to use the system when some servers are offline, slowed down, or have unexpected network errors.<br>
高可用性。当部分服务器离线、运行速度变慢或出现突发网络错误时，用户仍应能使用该系统。</p>
<p data-word-paragraph="29">Back of the envelope estimation<br>
估算到极其有限</p>
<p data-word-paragraph="30">Assume the application has 50 million signed up users and 10 million DAU.<br>
假设该应用有 5000 万注册用户和 1000 万 DAU。</p>
<p data-word-paragraph="31">Users get 10 GB free space.<br>
用户可获得 10GB 免费空间。</p>
<p data-word-paragraph="32">Assume users upload 2 files per day. The average file size is 500 KB.<br>
假设用户每天上传 2 个文件。平均文件大小为 500 KB。</p>
<p data-word-paragraph="33">1:1 read to write ratio.<br>
读写比例为1：1。</p>
<p data-word-paragraph="34">Total space allocated: 50 million * 10 GB = 500 Petabyte<br>
总分配空间：5000 万 * 10 GB = 500 Petabyte</p>
<p data-word-paragraph="35">QPS for upload API: 10 million * 2 uploads / 24 hours / 3600 seconds = ~ 240<br>
上传 API 的 QPS：1000 万 * 2 次上传 / 24 小时 / 3600 秒 = ~ 240</p>
<p data-word-paragraph="36">Peak QPS = QPS * 2 = 480<br>
峰值 QPS = QPS * 2 = 480</p>
<p data-word-paragraph="37">Step 2 - Propose high-level design and get buy-in<br>
步骤二——提出高层次设计并获得支持。</p>
<p data-word-paragraph="38">Instead of showing the high-level design diagram from the beginning, we will use a slightly different approach. We will start with something simple: build everything in a single server. Then, gradually scale it up to support millions of users. By doing this exercise, it will refresh your memory about some important topics covered in the course.<br>
我们不会从一开始展示高层设计图，而是采用稍有不同的方法。我们先从一个简单的方法开始：在单一服务器上构建所有内容。然后，逐步扩展以支持数百万用户。通过完成这个练习，它会让你重新回忆课程中涉及的一些重要主题。</p>
<p data-word-paragraph="39">Let us start with a single server setup as listed below:<br>
让我们先从如下列出的单台服务器配置开始：</p>
<p data-word-paragraph="40">A web server to upload and download files.<br>
用于上传和下载文件的 Web 服务器。</p>
<p data-word-paragraph="41">A database to keep track of metadata like user data, login info, files info, etc.<br>
一个数据库，用于跟踪元数据，比如用户数据、登录信息、文件信息等。</p>
<p data-word-paragraph="42">A storage system to store files. We allocate 1TB of storage space to store files.<br>
用于存储文件的存储系统。我们为存储文件分配了 1TB 的存储空间。</p>
<p data-word-paragraph="43">We spend a few hours setting up an Apache web server, a MySql database, and a directory called drive/ as the root directory to store uploaded files. Under drive/ directory, there is a list of directories, known as namespaces. Each namespace contains all the uploaded files for that user. The filename on the server is kept the same as the original file name. Each file or folder can be uniquely identified by joining the namespace and the relative path.<br>
我们花了几个小时搭建一个 Apache Web 服务器、一个 MySql 数据库，以及一个名为 drive/ 的目录作为根目录，用来存储上传的文件。在驱动器/ 目录下，有一个目录列表，称为命名空间。每个命名空间包含该用户的所有上传文件。服务器上的文件名与原始文件名保持不变。每个文件或文件夹可以通过连接命名空间和相对路径来唯一标识。</p>
<p data-word-paragraph="44">Figure 3 shows an example of how the /drive directory looks like on the left side and its expanded view on the right side.<br>
图 3 展示了左侧 /drive 目录的样子，右侧则是展开视图的示例。</p>
<p data-word-paragraph="45">Figure 3  图3</p>
<p data-word-paragraph="46">APIs  API</p>
<p data-word-paragraph="47">What do the APIs look like? We primarily need 3 APIs: upload a file, download a file, and get file revisions.<br>
这些 API 是什么样的？我们主要需要三个 API：上传文件、下载文件和获取文件修订。</p>
<p data-word-paragraph="48">1. Upload a file to Google Drive<br>
1. 将文件上传到 Google 云端硬盘</p>
<p data-word-paragraph="49">Two types of uploads are supported:<br>
支持两种上传类型：</p>
<p data-word-paragraph="50">Simple upload. Use this upload type when the file size is small.<br>
简单上传。当文件大小较小时，请使用此上传类型。</p>
<p data-word-paragraph="51">Resumable upload. Use this upload type when the file size is large and there is high chance of network interruption.<br>
可续上传。当文件大小较大且网络中断的可能性较高时，请使用此上传类型。</p>
<p data-word-paragraph="52">Here is an example of resumable upload API:<br>
以下是可恢复上传 API 的一个示例：</p>
<p data-word-paragraph="53">https://api.example.com/files/upload?uploadType=resumable</p>
<p data-word-paragraph="54">Params:  参数：</p>
<p data-word-paragraph="55">uploadType=resumable</p>
<p data-word-paragraph="56">data: Local file to be uploaded.<br>
数据：要上传的本地文件。</p>
<p data-word-paragraph="57">A resumable upload is achieved by the following 3 steps [2]:<br>
可恢复上传通过以下三个步骤实现 [2]：</p>
<p data-word-paragraph="58">Send the initial request to retrieve the resumable URL.<br>
发送初始请求以获取可恢复的 URL。</p>
<p data-word-paragraph="59">Upload the data and monitor upload state.<br>
上传数据并监控上传状态。</p>
<p data-word-paragraph="60">If upload is disturbed, resume the upload.<br>
如果上传受到干扰，请继续上传。</p>
<p data-word-paragraph="61">2. Download a file from Google Drive<br>
2. 从 Google Drive 下载文件</p>
<p data-word-paragraph="62">Example API: https://api.example.com/files/download<br>
示例 API：https://api.example.com/files/download</p>
<p data-word-paragraph="63">Params:  参数：</p>
<p data-word-paragraph="64">path: download file path.<br>
path：下载文件路径。</p>
<p data-word-paragraph="65">Example params:  示例参数：</p>
<p data-word-paragraph="66">{</p>
<p data-word-paragraph="67">&quot;path&quot;: &quot;/recipes/soup/best_soup.txt&quot;</p>
<p data-word-paragraph="68">}</p>
<p data-word-paragraph="69">3. Get file revisions  3. 获取文件修订</p>
<p data-word-paragraph="70">Example API: https://api.example.com/files/list_revisions<br>
示例 API：https://api.example.com/files/list_revisions</p>
<p data-word-paragraph="71">Params:  参数：</p>
<p data-word-paragraph="72">path: The path to the file you want to get the revision history.<br>
path：您想要获取修订历史的文件路径。</p>
<p data-word-paragraph="73">limit: The maximum number of revisions to return.<br>
limit：返回的最大修订次数。</p>
<p data-word-paragraph="74">Example params:  示例参数：</p>
<p data-word-paragraph="75">{</p>
<p data-word-paragraph="76">&quot;path&quot;: &quot;/recipes/soup/best_soup.txt&quot;,</p>
<p data-word-paragraph="77">&quot;limit&quot;: 20</p>
<p data-word-paragraph="78">}</p>
<p data-word-paragraph="79">All the APIs require user authentication and use HTTPS. Secure Sockets Layer (SSL) protects data transfer between the client and backend servers.<br>
所有 API 都需要用户认证并使用 HTTPS。安全套接字层（SSL）保护客户端与后端服务器之间的数据传输。</p>
<p data-word-paragraph="80">Move away from single server<br>
远离单一服务器</p>
<p data-word-paragraph="81">As more files are uploaded, eventually you get the space full alert as shown in Figure 4.<br>
随着更多文件上传，最终你会收到“空间满满”的警报，如图4所示。</p>
<p data-word-paragraph="82">Figure 4  图4</p>
<p data-word-paragraph="83">Only 10 MB of storage space is left! This is an emergency as users cannot upload files anymore. The first solution comes to mind is to shard the data, so it is stored on multiple storage servers. Figure 5 shows an example of sharding based on user_id.<br>
只剩 10 MB 的存储空间了！这是紧急情况，因为用户已经无法上传文件了。我首先想到的解决方案是对数据进行分片，这样数据就存储在多个存储服务器上。图 5 展示了基于 user_id 的分片示例。</p>
<p data-word-paragraph="84">Figure 5  图 5</p>
<p data-word-paragraph="85">You pull an all-nighter to set up database sharding and monitor it closely. Everything works smoothly again. You have stopped the fire, but you are still worried about potential data losses in case of storage server outage. You ask around and your backend guru friend Frank told you that many leading companies like Netflix and Airbnb use Amazon S3 for storage. “Amazon Simple Storage Service (Amazon S3) is an object storage service that offers industry-leading scalability, data availability, security, and performance” [3]. You decide to do some research to see if it is a good fit.<br>
你熬夜设置数据库分片并密切监控。一切又恢复了顺畅的状态。您已扑灭了火灾，但仍担心存储服务器故障可能导致的数据丢失。你打听一下，你的后端专家朋友 Frank 告诉你，很多领先公司，比如 Netflix 和 Airbnb，都用 Amazon S3 做存储。“Amazon 简单存储服务（Amazon S3）是一款对象存储服务，提供业界领先的可扩展性、数据可用性、安全性和性能”[3]。你决定做些调查，看看这是否适合你。</p>
<p data-word-paragraph="86">After a lot of reading, you gain a good understanding of the S3 storage system and decide to store files in S3. Amazon S3 supports same-region and cross-region replication. A region is a geographic area where Amazon web services (AWS) have data centers. As shown in Figure 6, data can be replicated on the same-region (left side) and cross-region (right side). Redundant files are stored in multiple regions to guard against data loss and ensure availability. A bucket is like a folder in file systems.<br>
经过大量阅读，你对 S3 存储系统有了较好的理解，并决定将文件存储在 S3 中。Amazon S3 支持同区域复制和跨区域复制。区域是指亚马逊云服务（AWS）设有数据中心的地理区域。如图 6 所示，数据可以在同一区域（左侧）和横区域（右侧）上复制。冗余文件存储在多个区域，以防止数据丢失并确保可用性。桶就像文件系统中的一个文件夹。</p>
<p data-word-paragraph="87">Figure 6  图6</p>
<p data-word-paragraph="88">After putting files in S3, you can finally have a good night&#x27;s sleep without worrying about data losses. To stop similar problems from happening in the future, you decide to do further research on areas you can improve. Here are a few areas you find:<br>
在将文件放入 S3 后，你终于可以安心睡个好觉，不用担心数据丢失。为了防止类似问题在未来再次发生，你决定进一步研究可以改进的领域。以下是你能找到的一些领域：</p>
<p data-word-paragraph="89">Load balancer: Add a load balancer to distribute network traffic. A load balancer ensures evenly distributed traffic, and if a web server goes down, it will redistribute the traffic.<br>
负载均衡器：添加负载均衡器以分配网络流量。负载均衡器确保流量分布均匀，如果 Web 服务器宕机，它会重新分配流量。</p>
<p data-word-paragraph="90">Web servers: After a load balancer is added, more web servers can be added/removed easily, depending on the traffic load.<br>
Web 服务器：添加负载均衡器后，可以根据流量负载轻松新增或移除更多 Web 服务器。</p>
<p data-word-paragraph="91">Metadata database: Move the database out of the server to avoid single point of failure. In the meantime, set up data replication and sharding to meet the availability and scalability requirements.<br>
元数据数据库：将数据库移出服务器以避免单点故障。与此同时，建立数据复制和分片功能，以满足可用性和可扩展性要求。</p>
<p data-word-paragraph="92">File storage: Amazon S3 is used for file storage. To ensure availability and durability, files are replicated in two separate geographical regions.<br>
文件存储：Amazon S3 用于文件存储。为确保可用性和耐久性，文件会在两个不同的地理区域复制。</p>
<p data-word-paragraph="93">After applying the above improvements, you have successfully decoupled web servers, metadata database, and file storage from a single server. The updated design is shown in Figure 7.<br>
应用上述改进后，您已成功将 Web 服务器、元数据数据库和文件存储从单一服务器中解耦。更新后的设计如图 7 所示。</p>
<p data-word-paragraph="94">Figure 7  图7</p>
<p data-word-paragraph="95">Sync conflicts  同步冲突</p>
<p data-word-paragraph="96">For a large storage system like Google Drive, sync conflicts happen from time to time. When two users modify the same file or folder at the same time, a conflict happens. How can we resolve the conflict? Here is our strategy: the first version that gets processed wins, and the version that gets processed later receives a conflict. Figure 8 shows an example of a sync conflict.<br>
对于像 Google Drive 这样的大型存储系统，同步冲突时不时会发生。当两个用户同时修改同一个文件或文件夹时，会发生冲突。我们如何解决这场冲突？我们的策略是：第一个被处理的版本获胜，之后处理的版本获得冲突。图 8 展示了同步冲突的一个示例。</p>
<p data-word-paragraph="97">Figure 8  图8</p>
<p data-word-paragraph="98">In Figure 8, user 1 and user 2 tries to update the same file at the same time, but user 1’s file is processed by our system first. User 1’s update operation goes through, but, user 2 gets a sync conflict. How can we resolve the conflict for user 2? Our system presents both copies of the same file: user 2’s local copy and the latest version from the server (Figure 9). User 2 has the option to merge both files or override one version with the other.<br>
在图 8 中，用户 1 和用户 2 尝试同时更新同一个文件，但我们的系统首先处理的是用户 1 的文件。用户 1 的更新操作顺利完成，但用户 2 遇到同步冲突。我们该如何解决用户2的冲突？我们的系统会同时呈现同一文件的两个副本：用户 2 的本地副本和服务器上的最新版本（见图 9）。用户 2 可以选择合并两个文件，或用另一个版本覆盖其中一个版本。</p>
<p data-word-paragraph="99">Figure 9  图9</p>
<p data-word-paragraph="100">While multiple users are editing the same document at the same, it is challenging to keep the document synchronized. Interested readers should refer to the reference material [4] [5].<br>
当多个用户同时编辑同一文档时，保持文档同步是很困难的。感兴趣的读者应参考参考资料[4][5]。</p>
<p data-word-paragraph="101">High-level design  高层次设计</p>
<p data-word-paragraph="102">Figure 10 illustrates the proposed high-level design. Let us examine each component of the system.<br>
图10展示了所提议的高级设计。让我们来审视系统的每个组成部分。</p>
<p data-word-paragraph="103">Figure 10  图10</p>
<p data-word-paragraph="104">User: A user uses the application either through a browser or mobile app.<br>
用户 ：用户通过浏览器或移动应用使用该应用。</p>
<p data-word-paragraph="105">Block servers: Block servers upload blocks to cloud storage. Block storage, referred to as block-level storage, is a technology to store data files on cloud-based environments. A file can be split into several blocks, each with a unique hash value, stored in our metadata database. Each block is treated as an independent object and stored in our storage system (S3). To reconstruct a file, blocks are joined in a particular order. As for the block size, we use Dropbox as a reference: it sets the maximal size of a block to 4MB [6].<br>
块服务器： 块服务器会把块上传到云存储。块存储，也称为块级存储，是一种在云端环境中存储数据文件的技术。一个文件可以被拆分成多个区块，每个区块都有独特的哈希值，存储在我们的元数据数据库中。每个块被当作独立对象，存储在我们的存储系统（S3）中。要重建文件，块会按特定顺序连接。至于块大小，我们以 Dropbox 为参考：它将块的最大大小设置为 4MB [6]。</p>
<p data-word-paragraph="106">Cloud storage: A file is split into smaller blocks and stored in cloud storage.<br>
云存储： 文件被拆分成更小的块，存储在云存储中。</p>
<p data-word-paragraph="107">Cold storage: Cold storage is a computer system designed for storing inactive data, meaning files are not accessed for a long time.<br>
冷藏： 冷存储是一种计算机系统，用于存储非活动数据，这意味着文件在很长时间内不会被访问。</p>
<p data-word-paragraph="108">Load balancer: A load balancer evenly distributes requests among API servers.<br>
负载均衡器 ：负载均衡器在 API 服务器之间均匀分配请求。</p>
<p data-word-paragraph="109">API servers: These are responsible for almost everything other than the uploading flow. API servers are used for user authentication, managing user profile, updating file metadata, etc.<br>
API 服务器： 它们几乎负责除上传流程之外的所有事情。API 服务器用于用户身份验证、管理用户资料、更新文件元数据等。</p>
<p data-word-paragraph="110">Metadata database: It stores metadata of users, files, blocks, versions, etc. Please note that files are stored in the cloud and the metadata database only contains metadata.<br>
元数据数据库： 它存储用户、文件、块、版本等元数据。请注意，文件存储在云端，元数据数据库仅包含元数据。</p>
<p data-word-paragraph="111">Metadata cache: Some of the metadata are cached for fast retrieval.<br>
元数据缓存 ：部分元数据被缓存以实现快速检索。</p>
<p data-word-paragraph="112">Notification service: It is a publisher/subscriber system that allows data to be transferred from notification service to clients as certain events happen. In our specific case, notification service notifies relevant clients when a file is added/edited/removed elsewhere so they can pull the latest changes.<br>
通知服务 ：这是一种发布/订阅系统，允许在特定事件发生时将数据从通知服务传输到客户端。在我们的具体案例中，通知服务会在文件在其他地方添加/编辑/移除时通知相关客户，以便他们提取最新更改。</p>
<p data-word-paragraph="113">Offline backup queue: If a client is offline and cannot pull the latest file changes, the offline backup queue stores the info so changes will be synced when the client is online.<br>
离线备份队列 ：如果客户端处于离线状态且无法提取最新文件更改，离线备份队列会存储这些信息，以便在客户端在线时同步更改。</p>
<p data-word-paragraph="114">We have discussed the design of Google Drive at the high-level. Some of the components are complicated and worth careful examination; we will discuss these in detail in the deep dive.<br>
我们已经从高层次讨论过 Google Drive 的设计。其中一些组件较为复杂，值得仔细考察;我们将在深入分析中详细讨论这些问题。</p>
<p data-word-paragraph="115">Step 3 - Design deep dive<br>
步骤3——设计深度探索</p>
<p data-word-paragraph="116">In this section, we will take a close look at the following: block servers, metadata database, upload flow, download flow, notification service, save storage space and failure handling.<br>
在本节中，我们将详细探讨以下内容：阻止服务器、元数据数据库、上传流程、下载流程、通知服务、节省存储空间以及故障处理。</p>
<p data-word-paragraph="117">Block servers  阻止服务器</p>
<p data-word-paragraph="118">For large files that are updated regularly, sending the whole file on each update consumes a lot of bandwidth. Two optimizations are proposed to minimize the amount of network traffic being transmitted:<br>
对于经常更新的大文件，每次更新发送整个文件会消耗大量带宽。为最小化传输的网络流量，提出了两种优化方案：</p>
<p data-word-paragraph="119">Delta sync. When a file is modified, only modified blocks are synced instead of the whole file using a sync algorithm [7] [8].<br>
三角洲同步。当文件被修改时，只有修改过的块会被同步，而不是使用同步算法[7] [8]对整个文件进行同步。</p>
<p data-word-paragraph="120">Compression. Applying compression on blocks can significantly reduce the data size. Thus, blocks are compressed using compression algorithms depending on file types. For example, gzip and bzip2 are used to compress text files. Different compression algorithms are needed to compress images and videos.<br>
压缩。对块施加压缩可以显著减少数据大小。因此，块会根据文件类型使用压缩算法进行压缩。例如，gzip 和 bzip2 用于压缩文本文件。压缩图片和视频需要不同的压缩算法。</p>
<p data-word-paragraph="121">In our system, block servers do the heavy lifting work for uploading files. Block servers process files passed from clients by splitting a file into blocks, compressing each block, and encrypting them. Instead of uploading the whole file to the storage system, only modified blocks are transferred.<br>
在我们的系统中，区块服务器负责上传文件的繁重工作。块服务器通过将客户端传递的文件拆分成块，压缩每个块并加密来处理文件。与其上传整个文件到存储系统，只传输修改过的块。</p>
<p data-word-paragraph="122">Figure 11 shows how a block server works when a new file is added.<br>
图 11 显示了添加新文件时块服务器的工作方式。</p>
<p data-word-paragraph="123">Figure 11  图11</p>
<p data-word-paragraph="124">A file is split into smaller blocks.<br>
文件被拆分成更小的块。</p>
<p data-word-paragraph="125">Each block is compressed using compression algorithms.<br>
每个块都采用压缩算法进行压缩。</p>
<p data-word-paragraph="126">To ensure security, each block is encrypted before it is sent to cloud storage.<br>
为确保安全性，每个区块在发送到云存储前都会进行加密。</p>
<p data-word-paragraph="127">Blocks are uploaded to the cloud storage.<br>
区块会上传到云存储。</p>
<p data-word-paragraph="128">Figure 12 illustrates delta sync, meaning only modified blocks are transferred to cloud storage. Highlighted blocks “block 2” and “block 5” represent changed blocks. Using delta sync, only those two blocks are uploaded to the cloud storage.<br>
图 12 展示了差异同步，也就是说只有修改过的块才会被传输到云存储。标注出来的“区块 2”和“区块 5”代表已更改的区块。使用 delta sync 时，只有这两个块会上传到云存储。</p>
<p data-word-paragraph="129">Figure 12  图12</p>
<p data-word-paragraph="130">Block servers allow us to save network traffic by providing delta sync and compression.<br>
分块服务器通过提供差异同步和压缩功能，让我们节省网络流量。</p>
<p data-word-paragraph="131">High consistency requirement<br>
高一致性要求</p>
<p data-word-paragraph="132">Our system requires strong consistency by default. It is unacceptable for a file to be shown differently by different clients at the same time. The system needs to provide strong consistency for metadata cache and database layers.<br>
我们的系统天生要求高度一致性。不同客户端同时以不同方式显示文件是不可接受的。系统需要为元数据缓存层和数据库层提供强一致性。</p>
<p data-word-paragraph="133">Memory caches adopt an eventual consistency model by default, which means different replicas might have different data. To achieve strong consistency, we must ensure the following:<br>
内存缓存默认采用最终一致性模型，这意味着不同的副本可能拥有不同的数据。为了实现强有力的一致性，我们必须确保以下几点：</p>
<p data-word-paragraph="134">Data in cache replicas and the master is consistent.<br>
缓存副本和主缓存中的数据是一致的。</p>
<p data-word-paragraph="135">Invalidate caches on database write to ensure cache and database hold the same value.<br>
在数据库写入时使缓存失效，以确保缓存和数据库保持相同的值。</p>
<p data-word-paragraph="136">Achieving strong consistency in a relational database is easy because it maintains the ACID (Atomicity, Consistency, Isolation, Durability) properties [9]. However, NoSQL databases do not support ACID properties by default. ACID properties must be programmatically incorporated in synchronization logic. In our design, we choose relational databases because the ACID is natively supported.<br>
在关系型数据库中实现强一致性很容易，因为它保留了 ACID（原子性、一致性、隔离、耐久性）属性[9]。然而，NoSQL 数据库默认不支持 ACID 属性。ACID 属性必须通过程序化方式集成到同步逻辑中。在我们的设计中，我们选择关系型数据库，因为 ACID 本身就已得到支持。</p>
<p data-word-paragraph="137">Metadata database  元数据数据库</p>
<p data-word-paragraph="138">Figure 13 shows the database schema design. Please note this is a highly simplified version as it only includes the most important tables and interesting fields.<br>
图 13 展示了数据库架构的设计。请注意，这是一个高度简化的版本，因为它只包含最重要的表格和有趣的字段。</p>
<p data-word-paragraph="139">Figure 13  图13</p>
<p data-word-paragraph="140">User: The user table contains basic information about the user such as username, email, profile photo, etc.<br>
用户 ：用户表包含用户的基本信息，如用户名、电子邮件、头像等。</p>
<p data-word-paragraph="141">Device: Device table stores device info. Push_id is used for sending and receiving mobile push notifications. Please note a user can have multiple devices.<br>
设备 ：设备表存储设备信息。Push_id 用于发送和接收移动推送通知。请注意，一个用户可以拥有多个设备。</p>
<p data-word-paragraph="142">Namespace: A namespace is the root directory of a user.<br>
命名空间 ：命名空间是用户的根目录。</p>
<p data-word-paragraph="143">File: File table stores everything related to the latest file.<br>
文件： 文件表存储与最新文件相关的所有内容。</p>
<p data-word-paragraph="144">File_version: It stores version history of a file. Existing rows are read-only to keep the integrity of the file revision history.<br>
File_version：它存储文件的版本历史。现有行为只读，以保持文件修订历史的完整性。</p>
<p data-word-paragraph="145">Block: It stores everything related to a file block. A file of any version can be reconstructed by joining all the blocks in the correct order.<br>
块 ：它存储与文件块相关的一切。任何版本的文件都可以通过按正确顺序连接所有块来重建。</p>
<p data-word-paragraph="146">Upload flow  上传流程</p>
<p data-word-paragraph="147">Let us discuss what happens when a client uploads a file. To better understand the flow, we draw the sequence diagram as shown in Figure 14.<br>
让我们来讨论一下当客户端上传文件时会发生什么。为了更好地理解流动，我们绘制了如图14所示的序列图。</p>
<p data-word-paragraph="148">Figure 14  图14</p>
<p data-word-paragraph="149">In Figure 14, two requests are sent in parallel: add file metadata and upload the file to cloud storage. Both requests originate from client 1.<br>
在图 14 中，有两个请求是同时发送的：添加文件元数据并将文件上传到云存储。这两个请求都来自客户端 1。</p>
<p data-word-paragraph="150">Add file metadata  添加文件元数据</p>
<p data-word-paragraph="151">1. Client 1 sends a request to add the metadata of the new file.<br>
1. 客户端 1 发送请求，要求添加新文件的元数据。</p>
<p data-word-paragraph="152">2. Store the new file metadata in metadata DB and change the file upload status to “pending.”<br>
2. 将新文件元数据存储在元数据数据库中，并将文件上传状态更改为“待处理”。</p>
<p data-word-paragraph="153">3. Notify the notification service that a new file is being added.<br>
3. 通知通知服务正在添加新文件。</p>
<p data-word-paragraph="154">4. The notification service notifies relevant clients (client 2) that a file is being uploaded.<br>
4. 通知服务通知相关客户端（客户端2）文件正在上传。</p>
<p data-word-paragraph="155">Upload files to cloud storage<br>
将文件上传到云存储</p>
<p data-word-paragraph="156">2.1 Client 1 uploads the content of the file to block servers.<br>
2.1 客户端 1 将文件内容上传到块服务器。</p>
<p data-word-paragraph="157">2.2 Block servers chunk the files into blocks, compress, encrypt the blocks, and upload them to cloud storage.<br>
2.2 块服务器将文件分块成块，对这些块进行压缩、加密，然后上传到云存储。</p>
<p data-word-paragraph="158">2.3 Once the file is uploaded, cloud storage triggers upload completion callback. The request is sent to API servers.<br>
2.3 文件上传后，云存储会触发上传完成回调。请求会发送到 API 服务器。</p>
<p data-word-paragraph="159">2.4 File status changed to “uploaded” in Metadata DB.<br>
2.4 元数据数据库中的文件状态更改为“已上传”。</p>
<p data-word-paragraph="160">2.5 Notify the notification service that a file status is changed to “uploaded.”<br>
2.5 通知通知服务文件状态已更改为“已上传”。</p>
<p data-word-paragraph="161">2.6 The notification service notifies relevant clients (client 2) that a file is fully uploaded.<br>
2.6 通知服务通知相关客户端（客户端2）文件已完全上传。</p>
<p data-word-paragraph="162">When a file is edited, the flow is similar, so we will not repeat it.<br>
当文件被编辑时，流程是类似的，因此我们不会重复。</p>
<p data-word-paragraph="163">Download flow  下载流程</p>
<p data-word-paragraph="164">Download flow is triggered when a file is added or edited elsewhere. How does a client know if a file is added or edited by another client? There are two ways a client can know:<br>
当文件在其他地方被添加或编辑时，下载流程会被触发。客户端如何知道文件是被其他客户端添加或编辑的？客户可以通过两种方式了解：</p>
<p data-word-paragraph="165">If client A is online while a file is changed by another client, notification service will inform client A that changes are made somewhere so it needs to pull the latest data.<br>
如果客户端 A 在线，而文件被另一客户端更改，通知服务会通知客户端 A 某处发生了更改，因此需要提取最新数据。</p>
<p data-word-paragraph="166">If client A is offline while a file is changed by another client, data will be saved to the cache. When the offline client is online again, it pulls the latest changes.<br>
如果客户端 A 离线且文件被其他客户端更改，数据将被保存到缓存中。当离线客户端重新上线时，它会拉取最新的更改。</p>
<p data-word-paragraph="167">Once a client knows a file is changed, it first requests metadata via API servers, then downloads blocks to construct the file. Figure 15 shows the detailed flow. Note, only the most important components are shown in the diagram due to space constraint.<br>
一旦客户端知道文件已被更改，它首先通过 API 服务器请求元数据，然后下载模块来构建文件。图 15 显示了详细的流动情况。注意，由于空间限制，图中仅显示最重要的组件。</p>
<p data-word-paragraph="168">Figure 15  图15</p>
<p data-word-paragraph="169">1. Notification service informs client 2 that a file is changed somewhere else.<br>
1. 通知服务通知客户端2文件在其他地方被更改。</p>
<p data-word-paragraph="170">2. Once client 2 knows that new updates are available, it sends a request to fetch metadata.<br>
2. 一旦客户端 2 知道有新更新可用，就会发送请求以获取元数据。</p>
<p data-word-paragraph="171">3. API servers call metadata DB to fetch metadata of the changes.<br>
3. API 服务器调用 metadata DB 以获取更改的元数据。</p>
<p data-word-paragraph="172">4. Metadata is returned to the API servers.<br>
4. 元数据返回给 API 服务器。</p>
<p data-word-paragraph="173">5. Client 2 gets the metadata.<br>
5. 客户端2获取元数据。</p>
<p data-word-paragraph="174">6. Once the client receives the metadata, it sends requests to block servers to download blocks.<br>
6. 客户端收到元数据后，会向块服务器发送请求以下载块。</p>
<p data-word-paragraph="175">7. Block servers first download blocks from cloud storage.<br>
7. 先从云存储下载块，服务器先下载块。</p>
<p data-word-paragraph="176">8. Cloud storage returns blocks to the block servers.<br>
8. 云存储将区块返回给区块服务器。</p>
<p data-word-paragraph="177">9. Client 2 downloads all the new blocks to reconstruct the file.<br>
9. 客户端2下载所有新块以重建文件。</p>
<p data-word-paragraph="178">Notification service  通知服务</p>
<p data-word-paragraph="179">To maintain file consistency, any mutation of a file performed locally needs to be informed to other clients to reduce conflicts. Notification service is built to serve this purpose. At the high-level, notification service allows data to be transferred to clients as events happen. Here are a few options:<br>
为保持文件一致性，本地执行的文件任何变异都需要通知其他客户端以减少冲突。通知服务就是为实现这一目的而设计的。在高层面，通知服务允许在事件发生时将数据传输给客户端。以下是几个选项：</p>
<p data-word-paragraph="180">Long polling. Dropbox uses long polling [10].<br>
长时间的投票。Dropbox 使用长轮询 [10]。</p>
<p data-word-paragraph="181">WebSocket. WebSocket provides a persistent connection between the client and the server. Communication is bi-directional.<br>
WebSocket。WebSocket 在客户端和服务器之间提供持久连接。沟通是双向的。</p>
<p data-word-paragraph="182">Even though both options work well, we opt for long polling for the following two reasons:<br>
尽管两种方式都有效，我们选择长调，原因如下：</p>
<p data-word-paragraph="183">Communication for notification service is not bi-directional. The server sends information about file changes to the client, but not vice versa.<br>
通知服务的通信并非双向的。服务器会将文件更改的信息发送给客户端，但反过来则不会。</p>
<p data-word-paragraph="184">WebSocket is suited for real-time bi-directional communication such as a chat app. For Google Drive, notifications are sent infrequently with no burst of data.<br>
WebSocket 适用于实时双向通信，例如聊天应用。对于 Google Drive，通知发送频率较低且没有数据突发。</p>
<p data-word-paragraph="185">With long polling, each client establishes a long poll connection to the notification service. If changes to a file are detected, the client will close the long poll connection. Closing the connection means a client must connect to the metadata server to download the latest changes. After a response is received or connection timeout is reached, a client immediately sends a new request to keep the connection open.<br>
在长轮询中，每个客户端都建立与通知服务的长轮询连接。如果检测到文件有更改，客户端将关闭长轮询连接。关闭连接意味着客户端必须连接到元数据服务器以下载最新更改。收到响应或达到连接超时后，客户端会立即发送新的请求以保持连接开启。</p>
<p data-word-paragraph="186">Save storage space  节省存储空间</p>
<p data-word-paragraph="187">To support file version history and ensure reliability, multiple versions of the same file are stored across multiple data centers. Storage space can be filled up quickly with frequent backups of all file revisions. Three techniques are proposed to reduce storage costs:<br>
为了支持文件版本历史并确保可靠性，同一文件的多个版本会存储在多个数据中心。通过频繁备份所有文件修订，存储空间可以迅速被填满。为降低存储成本，提出了三种技术：</p>
<p data-word-paragraph="188">De-duplicate data blocks. Eliminating redundant blocks at the account level is an easy way to save space. Two blocks are identical if they have the same hash value.<br>
去重数据块。在账户层面消除冗余的块，是节省空间的简单方法。如果两个块的哈希值相同，则它们是相同的。</p>
<p data-word-paragraph="189">Adopt an intelligent data backup strategy. Two optimization strategies can be applied:<br>
采用智能数据备份策略。可以应用两种优化策略：</p>
<p data-word-paragraph="190">Set a limit: We can set a limit for the number of versions to store. If the limit is reached, the oldest version will be replaced with the new version.<br>
设置限制：我们可以为存储的版本数量设置上限。如果达到限制，将以新版本替换最旧版本。</p>
<p data-word-paragraph="191">Keep valuable versions only: Some files might be edited frequently. For example, saving every edited version for a heavily modified document could mean the file is saved over 1000 times within a short period. To avoid unnecessary copies, we could limit the number of saved versions. We give more weight to recent versions. Experimentation is helpful to figure out the optimal number of versions to save.<br>
只保留有价值的版本：有些文件可能会经常被编辑。例如，为一份经过大量修改的文档保存所有编辑版本，可能意味着该文件在短时间内被保存超过1000次。为了避免不必要的副本，我们可以限制保存版本的数量。我们更重视最新版本。多做实验有助于确定保存的最佳版本数量。</p>
<p data-word-paragraph="192">Moving infrequently used data to cold storage. Cold data is the data that has not been active for months or years. Cold storage like Amazon S3 glacier [11] is much cheaper than S3.<br>
将很少使用的数据迁移到冷存储。冷数据是指几个月甚至几年都没有激活的数据。像亚马逊 S3 冰川[11]这样的冷存储比 S3 便宜得多。</p>
<p data-word-paragraph="193">Failure Handling  故障处理</p>
<p data-word-paragraph="194">Failures can occur in a large-scale system and we must adopt design strategies to address these failures. Your interviewer might be interested in hearing about how you handle the following system failures:<br>
大规模系统中可能发生故障，我们必须采用设计策略来应对这些故障。你的面试官可能会对你如何处理以下系统故障感兴趣：</p>
<p data-word-paragraph="195">Load balancer failure: If a load balancer fails, the secondary would become active and pick up the traffic. Load balancers usually monitor each other using a heartbeat, a periodic signal sent between load balancers. A load balancer is considered as failed if it has not sent a heartbeat for some time.<br>
负载均衡器故障：如果负载均衡器发生故障，次级服务器会激活并接收流量。负载均衡器通常通过心跳（heartbeat）来相互监控，心跳是负载均衡器之间定期发送的信号。如果负载均衡器一段时间内未发送心跳信号，则视为失败。</p>
<p data-word-paragraph="196">Block server failure: If a block server fails, other servers pick up unfinished or pending jobs.<br>
阻止服务器失败：如果块服务器发生故障，其他服务器会接收未完成或待处理的作业。</p>
<p data-word-paragraph="197">Cloud storage failure: S3 buckets are replicated multiple times in different regions. If files are not available in one region, they can be fetched from different regions.<br>
云存储故障：S3 存储桶在不同区域被复制多次。如果某一区域文件不可用，可以从不同区域获取文件。</p>
<p data-word-paragraph="198">API server failure: It is a stateless service. If an API server fails, the traffic is redirected to other API servers by a load balancer.<br>
API 服务器故障：这是一个无状态服务。如果某个 API 服务器发生故障，流量会被负载均衡器重定向到其他 API 服务器。</p>
<p data-word-paragraph="199">Metadata cache failure: Metadata cache servers are replicated multiple times. If one node goes down, you can still access other nodes to fetch data. We will bring up a new cache server to replace the failed one.<br>
元数据缓存失败：元数据缓存服务器会被复制多次。如果一个节点宕机，你仍然可以访问其他节点获取数据。我们将启动一个新的缓存服务器来替换故障的缓存服务器。</p>
<p data-word-paragraph="200">Metadata DB failure.  元数据数据库故障。</p>
<p data-word-paragraph="201">Master down: If the master is down, promote one of the slaves to act as a new master and bring up a new slave node.<br>
主节点倒下：如果主节点倒下，提升其中一个奴隶作为新主，并启用一个新的从属节点。</p>
<p data-word-paragraph="202">Slave down: If a slave is down, you can use another slave for read operations and bring another database server to replace the failed one.<br>
从属服务器：如果某个从服务器宕机，你可以使用另一个从服务器进行读取操作，并引入另一台数据库服务器来替换故障的服务器。</p>
<p data-word-paragraph="203">Notification service failure: Every online user keeps a long poll connection with the notification server. Thus, each notification server is connected with many users. According to the Dropbox talk in 2012 [6], over 1 million connections are open per machine. If a server goes down, all the long poll connections are lost so clients must reconnect to a different server. Even though one server can keep many open connections, it cannot reconnect all the lost connections at once. Reconnecting with all the lost clients is a relatively slow process.<br>
通知服务失败：每个在线用户都与通知服务器保持长时间轮询连接。因此，每个通知服务器都连接着许多用户。根据 2012 年 Dropbox 演讲[6]，每台机器开启的连接超过 100 万个。如果服务器宕机，所有长轮询连接都会丢失，因此客户端必须重新连接到另一台服务器。即使一台服务器可以保持许多连接开放，它也无法一次性重新连接所有丢失的连接。重新联系所有失去的客户是一个相对缓慢的过程。</p>
<p data-word-paragraph="204">Offline backup queue failure: Queues are replicated multiple times. If one queue fails, consumers of the queue may need to re-subscribe to the backup queue.<br>
离线备份队列失败：队列会被复制多次。如果某个队列失败，该队列的使用者可能需要重新订阅备份队列。</p>
<p data-word-paragraph="205">Step 4 - Wrap up<br>
步骤4——收尾</p>
<p data-word-paragraph="206">In this chapter, we proposed a system design to support Google Drive. The combination of strong consistency, low network bandwidth and fast sync make the design interesting. Our design contains two flows: manage file metadata and file sync. Notification service is another important component of the system. It uses long polling to keep clients up to date with file changes.<br>
在本章中，我们提出了一个支持 Google Drive 的系统设计。强烈的稳定性、低网络带宽和快速同步的结合使设计变得有趣。我们的设计包含两个流程：管理文件元数据和文件同步。通知服务是该系统的另一个重要组成部分。它通过长时间轮询来让客户端及时掌握文件变更情况。</p>
<p data-word-paragraph="207">Like any system design interview questions, there is no perfect solution. Every company has its unique constraints and you must design a system to fit those constraints. Knowing the tradeoffs of your design and technology choices are important. If there are a few minutes left, you can talk about different design choices.<br>
就像任何系统设计面试问题一样，没有完美的解决方案。每家公司都有其独特的限制，你必须设计一套符合这些限制的系统。了解设计和技术选择的权衡非常重要。如果还剩几分钟，你们可以讨论不同的设计选择。</p>
<p data-word-paragraph="208">For example, we can upload files directly to cloud storage from the client instead of going through block servers. The advantage of this approach is that it makes file upload faster because a file only needs to be transferred once to the cloud storage. In our design, a file is transferred to block servers first, and then to the cloud storage. However, the new approach has a few drawbacks:<br>
例如，我们可以直接从客户端上传文件到云存储，而无需通过块服务器。这种方法的优点是可以加快文件上传速度，因为文件只需传输一次到云存储。在我们的设计中，文件先传输到块服务器，然后再传输到云存储。然而，这种新方法也存在一些缺点：</p>
<p data-word-paragraph="209">First, the same chunking, compression, and encryption logic must be implemented on different platforms (iOS, Android, Web). It is error-prone and requires a lot of engineering effort. In our design, all those logics are implemented in a centralized place: block servers.<br>
首先，必须在不同平台（iOS、Android、Web）上实现相同的分块、压缩和加密逻辑。它容易出错，需要大量工程投入。在我们的设计中，所有这些逻辑都集中在一个地方实现：区块服务器。</p>
<p data-word-paragraph="210">Second, as a client can easily be hacked or manipulated, implementing encrypting logic on the client side is not ideal.<br>
其次，由于客户端很容易被黑客攻击或操控，在客户端实现加密逻辑并不理想。</p>
<p data-word-paragraph="211">Another interesting evolution of the system is moving online/offline logic to a separate service. Let us call it presence service. By moving presence service out of notification servers, online/offline functionality can easily be integrated by other services.<br>
系统的另一个有趣演进是将在线/离线逻辑迁移到独立服务中。我们就把它称作“在场服务”吧。通过将在线状态服务从通知服务器中迁移，在线/离线功能可以轻松地与其他服务进行整合。</p>
<p data-word-paragraph="212">Congratulations on getting this far! Now give yourself a pat on the back. Good job!<br>
恭喜你走到这一步！现在给自己一个掌声吧。干得好！</p>
<p data-word-paragraph="213">Reference materials  参考材料</p>
<p data-word-paragraph="214">[1] Google Drive: https://www.google.com/drive/<br>
[1] Google Drive：https://www.google.com/drive/</p>
<p data-word-paragraph="215">[2] Upload file data: https://developers.google.com/drive/api/v2/manage-uploads<br>
[2] 上传文件数据：https://developers.google.com/drive/api/v2/manage-uploads</p>
<p data-word-paragraph="216">[3] Amazon S3: https://aws.amazon.com/s3<br>
[3] Amazon S3：https://aws.amazon.com/s3</p>
<p data-word-paragraph="217">[4] Differential Synchronization https://neil.fraser.name/writing/sync/<br>
[4] 差分同步 https://neil.fraser.name/writing/sync/</p>
<p data-word-paragraph="218">[5] Differential Synchronization YouTube talk: https://www.youtube.com/watch?v=S2Hp_1jqpY8<br>
[5] 差分同步 YouTube 演讲：https://www.youtube.com/watch?v=S2Hp_1jqpY8</p>
<p data-word-paragraph="219">[6] How We’ve Scaled Dropbox: https://youtu.be/PE4gwstWhmc<br>
[6] 我们如何扩展 Dropbox 的规模：https://youtu.be/PE4gwstWhmc</p>
<p data-word-paragraph="220">[7] Tridgell, A., &amp; Mackerras, P. (1996). The rsync algorithm.<br>
[7] Tridgell， A.， &amp; Mackerras， P. （1996）。rsync 算法。</p>
<p data-word-paragraph="221">[8] Librsync. (n.d.). Retrieved April 18, 2015, from https://github.com/librsync/librsync<br>
[8] Librsync。（无日期）。检索于 2015 年 4 月 18 日，来自 https://github.com/librsync/librsync</p>
<p data-word-paragraph="222">[9] ACID: https://en.wikipedia.org/wiki/ACID<br>
[9] 酸：https://en.wikipedia.org/wiki/ACID</p>
<p data-word-paragraph="223">[10] Dropbox security white paper:<br>
[10] Dropbox 安全白皮书：<br>
https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf</p>
<p data-word-paragraph="224">[11] Amazon S3 Glacier: https://aws.amazon.com/glacier/faqs/<br>
[11] 亚马逊 S3 冰川：https://aws.amazon.com/glacier/faqs/</p>
</div>

## 文件存储与同步 {#part-1}

Google Drive、Dropbox、Microsoft OneDrive 和 Apple iCloud 等云存储服务已经很常见。本章以 Google Drive [\[1\]](#ref-1) 为例。用户把文件保存在云端，在电脑、手机和平板间同步，还可以把文件分享给其他人。

**图 15-1.** 网页端的文件列表、所有者和修改时间

![网页端的文件列表、所有者和修改时间](/design-notes/cases/ch15/fig-15-1.svg)

**图 15-2.** 移动端的文件与文件夹列表

![移动端的文件与文件夹列表](/design-notes/cases/ch15/fig-15-2.svg)

## 第一步　理解问题并确定设计范围 {#part-2}

**候选人**　最重要的功能有哪些？  
**面试官**　上传、下载、同步文件和查看通知等。

**候选人**　支持手机还是网页？  
**面试官**　两者都支持。

**候选人**　允许哪些文件格式？  
**面试官**　任意类型。

**候选人**　文件要加密吗？  
**面试官**　存储的文件必须加密。

**候选人**　大小有上限吗？  
**面试官**　单个文件不能超过 10 GB。

**候选人**　有多少用户？  
**面试官**　一千万日活跃用户。

具体来说，要能拖放添加文件、下载文件、在多个设备间自动同步、查看历史版本、向朋友家人和同事分享文件。文件被编辑、删除或分享给用户时要能收到通知。Google Docs 那样的多人实时协作编辑不在范围内。

可靠性对于存储服务至关重要，不能接受文件丢失。同步要快，尽量节省流量，特别是使用移动数据时。系统应能应对高流量，在部分服务器离线、变慢或网络异常时仍能使用。

### 粗略估算 {#part-3}

假设有五千万注册用户、一千万日活用户，每人获赠 10 GB 空间。每个活跃用户每天上传两个文件，平均每个 500 KB，读写比为 1∶1。

- 总分配空间为 `5,000 万 × 10 GB = 500 PB`。
- 上传 API 的平均 QPS 约为 `1,000 万 × 2 ÷ 24 ÷ 3,600 ≈ 240`。
- 峰值按两倍估算，约为 480 QPS。

> **译注**　每天两千万次上传直接除以 86,400 秒约为 231.5 次每秒。这里沿用原文取整。500 PB 是发放给账户的总配额。

## 第二步　提出总体设计并达成共识 {#part-4}

### 从一台服务器开始 {#part-5}

先搭一个最简单的版本。用 Apache 处理上传和下载，用 MySQL 记录用户、登录和文件等元数据。给文件分配 1 TB 空间，根目录为 `drive/`。

根目录下是各用户的独立目录，也叫命名空间。文件保留原名。命名空间加相对路径，就可以唯一定位其中的文件或文件夹。

**图 15-3.** 展开 drive 根目录，三个用户的文件分别放入各自目录

![展开 drive 根目录，三个用户的文件分别放入各自目录](/design-notes/cases/ch15/fig-15-3.svg)

### 三个主要 API {#part-6}

**上传文件。** 小文件可以简单上传。大文件或网络容易中断时，采用可续传上传。接口示例如下。

```text
https://api.example.com/files/upload?uploadType=resumable
uploadType = resumable
data = 要上传的本地文件
```

断点续传分为三步 [\[2\]](#ref-2)。先发起初始请求以获得可续传地址，再上传数据并监控进度，中断后从已有进度继续。

**下载文件。** 调用 `https://api.example.com/files/download`，path 表示所需文件的路径。

```json
{"path": "/recipes/soup/best_soup.txt"}
```

**获取历史版本。** 调用 `https://api.example.com/files/list_revisions`，path 指定文件，limit 限制最多返回的版本数。

```json
{"path": "/recipes/soup/best_soup.txt", "limit": 20}
```

所有 API 都要求用户认证，客户端与服务器之间通过 HTTPS 保护传输中的数据。

### 单机装满之后 {#part-7}

不断有文件上传，终于收到了空间不足的告警。

**图 15-4.** 总容量 1 TB 的分区只剩 10 MB

![总容量 1 TB 的分区只剩 10 MB](/design-notes/cases/ch15/fig-15-4.svg)

这时用户已经无法正常上传。最先想到的办法是按用户分片，把数据放到多台存储服务器上。

**图 15-5.** 对 user\_id 取模，将用户分到四台服务器

![对 user\_id 取模，将用户分到四台服务器](/design-notes/cases/ch15/fig-15-5.svg)

分片上线后，空间问题暂时解决了。但如果一台存储服务器宕机，机器上的文件怎么办？后端工程师 Frank 提到 Netflix 和 Airbnb 等公司使用的 Amazon S3 [\[3\]](#ref-3)。这是提供可扩展性、数据可用性、安全性和性能的对象存储服务。

研究后决定用 S3 存文件。它支持同区域复制和跨区域复制。这里在不同地理区域保留副本，降低整个区域故障的风险。

**图 15-6.** 同区域复制与跨区域复制的区别

![同区域复制与跨区域复制的区别](/design-notes/cases/ch15/fig-15-6.svg)

再加入负载均衡器，分发请求并在某台 Web 服务器宕机时改道。Web 实例随流量增减。把元数据库独立出来，配置复制和分片。文件存储则交给跨区域部署的 S3。至此，Web 层、元数据库和文件内容已经拆开。

**图 15-7.** 入口均衡流量，API 层分别访问元数据库和文件存储

![入口均衡流量，API 层分别访问元数据库和文件存储](/design-notes/cases/ch15/fig-15-7.svg)

### 同步冲突 {#part-8}

两个用户同时改动同一个文件或文件夹时会发生冲突。本章采用先处理者成功的策略，后处理的更新收到冲突提示。

**图 15-8.** 用户 1 的版本先提交，用户 2 的修改出现冲突

![用户 1 的版本先提交，用户 2 的修改出现冲突](/design-notes/cases/ch15/fig-15-8.svg)

系统同时向用户 2 展示本地副本和服务器最新版本。用户可以合并，也可以用其中一版覆盖另一版。

**图 15-9.** 保留服务器版本和用户 2 的冲突副本

![保留服务器版本和用户 2 的冲突副本](/design-notes/cases/ch15/fig-15-9.svg)

多用户同时编辑同一文档的同步问题更复杂，可继续阅读 [\[4\]](#ref-4)[\[5\]](#ref-5)。

### 整体架构 {#part-9}

**图 15-10.** 客户端分别连接分块服务、元数据接口和长轮询通知服务

![客户端分别连接分块服务、元数据接口和长轮询通知服务](/design-notes/cases/ch15/fig-15-10.svg)

用户通过浏览器或移动应用访问。分块服务器将一个文件拆成多个块，每块有自己的哈希标识，元数据库保存相关信息。每个块作为独立对象放进 S3。重建文件时要按正确顺序拼接。参考 Dropbox 的设计 [\[6\]](#ref-6)，每块最大 4 MB。长期没有被访问的数据可以移到冷存储。

负载均衡器把请求分给 API 服务器。除文件内容上传外，认证、用户资料、文件元数据更新等都由 API 处理。元数据库记录用户、文件、块和版本等信息，常用元数据保存在缓存中。

通知服务通过发布订阅机制把文件增删改等事件通知相关客户端。设备不在线时，离线备份队列保留变更信息，等设备回来再同步。

## 第三步　深入设计 {#part-10}

### 分块服务器 {#part-11}

频繁修改大文件时，每次都传完整文件会消耗大量带宽。**增量同步**只传变化的块 [\[7\]](#ref-7)[\[8\]](#ref-8)。**压缩**减少每个块的传输量。压缩方法随文件类型而变，文本可以用 gzip 或 bzip2，图像和视频需要其他算法。

分块服务器接收文件，先切分，再逐块压缩，发送到云存储前分别加密，最后上传。

**图 15-11.** 分块、压缩、加密和上传的顺序

![分块、压缩、加密和上传的顺序](/design-notes/cases/ch15/fig-15-11.svg)

假设一个文件有十块，只修改了第 2 和第 5 块，增量同步只需把这两块传到云存储。

**图 15-12.** 十个块中只有第 2 和第 5 块发生改变

![十个块中只有第 2 和第 5 块发生改变](/design-notes/cases/ch15/fig-15-12.svg)

### 强一致性要求 {#part-12}

不同客户端不应把相互矛盾的版本都当成最新文件。元数据库和缓存都需要考虑强一致性。缓存副本要与主缓存保持一致，写入数据库时要让相应旧缓存失效。

本章选择原生支持 ACID 事务的关系数据库 [\[9\]](#ref-9)。ACID 指原子性、一致性、隔离性和持久性。若所选存储没有提供所需的事务保证，就需要在同步逻辑中补足。

> **译注**　数据库事务本身不能自动保证外部缓存的一致性。原文把缓存副本和写入失效策略列为独立要求。

### 元数据表 {#part-13}

**图 15-13.** 用户、设备、工作区、文件、版本与块之间的关系

![用户、设备、工作区、文件、版本与块之间的关系](/design-notes/cases/ch15/fig-15-13.svg)

- **用户**保存用户名、邮箱、头像等基本信息。
- **设备**记录设备信息，push_id 用于移动推送。一名用户可对应多台设备。
- **命名空间**表示用户的根目录，图中对应 workspace。
- **文件**保存最新文件信息。
- **文件版本**保存修订历史。为维护历史完整性，已有行只读。
- **块**记录各数据块及其顺序。按版本找到块并依序拼接，就可以重建文件。

### 上传流程 {#part-14}

客户端 1 同时发出添加元数据和上传文件内容两个请求。

**图 15-14.** 上传元数据和实际文件并行进行，完成回调推动状态更新

![上传元数据和实际文件并行进行，完成回调推动状态更新](/design-notes/cases/ch15/fig-15-14.svg)

**添加元数据。** 客户端 1 发起新增文件请求。元数据库写入新记录，把上传状态设为待处理。API 通知通知服务有文件正在添加，客户端 2 收到上传中的提示。

**上传文件。** 客户端 1 把内容传给分块服务器。服务器切分、压缩、加密并把块上传到云存储。完成后由云存储回调 API 服务器，把元数据状态改成已上传。状态变更传给通知服务，再通知客户端 2 文件已上传完成。编辑已有文件时的流程类似。

### 下载流程 {#part-15}

其他设备添加或编辑文件时，在线客户端通过通知服务得知变化。离线设备的变更暂存起来，等它重新上线后拉取最新状态。客户端收到通知后先查元数据，再下载需要的块。

**图 15-15.** 客户端 2 获取变更清单后下载新块并重建文件

![客户端 2 获取变更清单后下载新块并重建文件](/design-notes/cases/ch15/fig-15-15.svg)

- 通知服务告知客户端 2 文件有变化。
- 客户端 2 发起变更查询。
- API 服务器到元数据库读取变更。
- 元数据库把结果交给 API 服务器。
- 客户端 2 收到元数据。
- 客户端向分块服务器申请下载。
- 分块服务器从云存储取块。
- 云存储返回对应块。
- 客户端 2 下载所有需要的新块，按顺序重建文件。

### 通知服务 {#part-16}

及时通知其他客户端能减少同步冲突。通知服务可以采用 Dropbox 使用过的长轮询 [\[10\]](#ref-10)，也可以使用支持持久双向通信的 WebSocket。

这里选择长轮询。文件变更主要从服务器传向客户端，发送频率较低，也没有聊天那样的频繁双向交互。客户端发起请求等待。服务端发现文件变化就返回，客户端结束本次等待并向元数据服务取更新。每次收到响应或超时后，立即发起新请求。

### 节省存储空间 {#part-17}

为了保留修订历史并提高可靠性，同一文件的多个版本可能还要跨数据中心保存。可以从三个方面减少占用。

- 在同一个账户内进行块级去重，根据哈希值识别重复块。
- 设置版本数上限，到达上限后用新版替换最旧版本。也可以只保留有价值的版本，避免把短时间密集编辑产生的每个状态都长期保存。
- 几个月甚至几年都没用过的数据可以迁移到 Amazon S3 Glacier [\[11\]](#ref-11) 等更便宜的冷存储。

### 故障处理 {#part-18}

- **负载均衡器**通过心跳判断同伴状态，主实例失败时备用实例接管。
- **分块服务器**失败后，其他服务器接手未完成或等待中的任务。
- **云存储**某个区域不可用时，从其他区域的副本读文件。
- **API 服务器**无状态，由负载均衡器把流量分给其他实例。
- **元数据缓存**失去节点时访问健康副本，同时启动替代节点。
- **元数据库**主节点故障时提升副本并补一个新的副本。从节点故障时改读其他副本，再替换失效节点。
- **通知服务**故障会断开大量长轮询连接。Dropbox 在 2012 年的分享 [\[6\]](#ref-6) 提到一台机器能维持超过一百万条连接，但同时重建这么多连接需要时间。客户端要连到其他服务器。
- **离线备份队列**应有多个副本，故障时消费者可能需要重新订阅备用队列。

## 第四步　总结 {#part-19}

这道题要同时满足可靠存储、低带宽消耗与快速同步。还有一种做法是客户端直接上传到云存储，省去经分块服务器转发的过程。代价是要在 iOS、Android 和 Web 等平台分别实现分块、压缩与加密，工程量很大，也容易出现实现差异。客户端可能被篡改，本章因此倾向把相关处理留在服务器。

另一个演进方向是把在线和离线判断从通知服务拆出来，形成独立的在线状态服务，供更多业务复用。

## 参考资料 {#references}

**[1]** [Google Drive](https://www.google.com/drive/)
{#ref-1 .case-source}

**[2]** [Upload file data](https://developers.google.com/drive/api/v2/manage-uploads)
{#ref-2 .case-source}

**[3]** [Amazon S3](https://aws.amazon.com/s3)
{#ref-3 .case-source}

**[4]** [Differential Synchronization](https://neil.fraser.name/writing/sync/)
{#ref-4 .case-source}

**[5]** [Differential Synchronization YouTube talk](https://www.youtube.com/watch?v=S2Hp_1jqpY8)
{#ref-5 .case-source}

**[6]** [How We’ve Scaled Dropbox](https://youtu.be/PE4gwstWhmc)
{#ref-6 .case-source}

**[7]** Tridgell, A., & Mackerras, P. (1996). The rsync algorithm.
{#ref-7 .case-source}

**[8]** [Librsync. (n.d.). Retrieved April 18, 2015, from](https://github.com/librsync/librsync)
{#ref-8 .case-source}

**[9]** [ACID](https://en.wikipedia.org/wiki/ACID)
{#ref-9 .case-source}

**[10]** [Dropbox security white paper](https://assets.dropbox.com/www/en-us/business/solutions/solutions/dfb_security_whitepaper.pdf)
{#ref-10 .case-source}

**[11]** [Amazon S3 Glacier](https://aws.amazon.com/glacier/faqs/)
{#ref-11 .case-source}

## 一、术语、人物与事件 {#review}

<details class="recall">
  <summary>文件与版本 · 5 组</summary>
  <div><ul>
<li><strong>命名空间</strong>　区分用户文件目录的范围。</li>
<li><strong>相对路径</strong>　从用户根目录开始定位文件的路径。</li>
<li><strong>元数据</strong>　说明文件位置、大小、版本和块顺序的信息。</li>
<li><strong>历史版本</strong>　某次修订后的文件状态。</li>
<li><strong>冲突副本</strong>　并发修改时额外保留的本地版本。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>传输 · 5 组</summary>
  <div><ul>
<li><strong>数据块</strong>　文件拆分后能单独存取的内容。</li>
<li><strong>增量同步</strong>　只交换与之前版本相比发生变化的数据。</li>
<li><strong>断点续传</strong>　中断后从已有进度继续上传。</li>
<li><strong>完成回调</strong>　存储服务告知 API 文件传输已结束的请求。</li>
<li><strong>长轮询</strong>　服务端等到出现变化或超时再返回。</li>
</ul>
</div>
</details>


<details class="recall">
  <summary>可靠性与成本 · 6 组</summary>
  <div><ul>
<li><strong>对象存储</strong>　将数据作为独立对象保存的服务。</li>
<li><strong>S3</strong>　Amazon 提供的对象存储服务。</li>
<li><strong>冷存储</strong>　面向长期少访问数据的低成本存储。</li>
<li><strong>复制</strong>　为同一数据保存多份拷贝。</li>
<li><strong>分片</strong>　把不同数据分散到多台机器上。</li>
<li><strong>去重</strong>　让相同的数据块可以共用存储。</li>
</ul>
</div>
</details>


## 二、章节主旨 {#main-idea}

网盘要可靠地保存文件，也要让其他设备尽快看见变更。把文件内容拆成独立数据块，把版本、路径和块顺序交给元数据库管理，就能只传输发生变化的部分。在线客户端通过长轮询获知变化，离线设备重连后补取更新。版本保留和跨区域复制增强可靠性，也需要配合去重和冷存储控制成本。

## 三、按原文顺序梳理的 52 个知识点 {#study-points}

### 文件存储与同步 {#study-part-1}

[回看译文](#part-1) · [图 15-1](#fig-15-1) · [图 15-2](#fig-15-2)
{.study-source}

1. *核心* **核心用途**　在多个设备上存取、同步和分享同一批文件。

### 第一步　理解问题并确定设计范围 {#study-part-2}

[回看译文](#part-2)
{.study-source}

2. *核心* **上传边界**　支持任意文件格式，大小不超过 10 GB。
3. *核心* **一致体验**　各设备能看到最新版本和变更通知。
4. *支撑* **历史管理**　可查看修订并分享文件。
5. *支撑* **范围排除**　不设计多人实时协同编辑。
6. *支撑* **带宽要求**　减少不必要的移动流量。

### 粗略估算 {#study-part-3}

[回看译文](#part-3)
{.study-source}

7. *核心* **配额**　用注册用户总数乘每人可用空间。
8. *核心* **流量**　用活跃用户数和每人上传次数计算。
9. *支撑* **峰值假设**　按平均值的两倍预估。

### 从一台服务器开始 {#study-part-5}

[回看译文](#part-5) · [图 15-3](#fig-15-3)
{.study-source}

10. *核心* **命名空间**　给每个用户提供独立的根目录。
11. *核心* **路径定位**　用命名空间与相对路径标识文件。
12. *背景* **最小部署**　Apache、MySQL 和一块 1 TB 文件空间。

### 三个主要 API {#study-part-6}

[回看译文](#part-6)
{.study-source}

13. *核心* **断点续传**　先申请地址，再传输和记录进度，中断后继续。
14. *支撑* **下载参数**　path 定位目标文件。
15. *支撑* **修订查询**　limit 控制返回的历史版本数。
16. *支撑* **传输保护**　所有 API 要求认证和 HTTPS。

### 单机装满之后 {#study-part-7}

[回看译文](#part-7) · [图 15-4](#fig-15-4) · [图 15-5](#fig-15-5) · [图 15-6](#fig-15-6) · [图 15-7](#fig-15-7)
{.study-source}

17. *核心* **容量扩展**　分片将不同用户的数据放到不同机器。
18. *核心* **可靠性**　复制为同一数据保留多份拷贝。
19. *支撑* **区域容错**　跨区域副本能够应对更大范围的故障。
20. *支撑* **Web**　扩展 负载均衡器将请求分给可用实例。

### 同步冲突 {#study-part-8}

[回看译文](#part-8) · [图 15-8](#fig-15-8) · [图 15-9](#fig-15-9)
{.study-source}

21. *核心* **冲突判定**　以服务器处理顺序决定哪一版先成功。
22. *支撑* **用户选择**　保留两个副本，允许合并或覆盖。

### 整体架构 {#study-part-9}

[回看译文](#part-9) · [图 15-10](#fig-15-10)
{.study-source}

23. *核心* **块存储**　每个块是独立对象，元数据保留组织顺序。
24. *核心* **元数据**　文件内容与文件描述分开管理。
25. *支撑* **块大小**　参考实现每块最多 4 MB。
26. *支撑* **离线补偿**　客户端离线时先保留变更事件。

### 分块服务器 {#study-part-11}

[回看译文](#part-11) · [图 15-11](#fig-15-11) · [图 15-12](#fig-15-12)
{.study-source}

27. *核心* **差量传输**　减少需要发送的块数。
28. *核心* **压缩**　减少每个待传块的大小。
29. *支撑* **操作顺序**　切分后先压缩，再加密并上传。
30. *背景* **十块实例**　未变化的八个块不用重传。

### 强一致性要求 {#study-part-12}

[回看译文](#part-12)
{.study-source}

31. *核心* **版本可见性**　元数据的权威记录和缓存需要协调更新。
32. *支撑* **缓存失效**　数据库更新后旧缓存不能继续当作最新版。
33. *支撑* **事务选择**　依据所需的 ACID 保证选择元数据库。

### 元数据表 {#study-part-13}

[回看译文](#part-13) · [图 15-13](#fig-15-13)
{.study-source}

34. *核心* **版本历史**　每次修订都保留独立记录。
35. *核心* **重建条件**　要同时知道文件版本、所属块和块次序。
36. *支撑* **用户设备**　一名用户可以对应多条设备记录。

### 上传流程 {#study-part-14}

[回看译文](#part-14) · [图 15-14](#fig-15-14)
{.study-source}

37. *核心* **两条路径**　元数据写入与文件传输同时启动。
38. *核心* **状态转换**　文件块上传完成后由回调推动状态从待处理变为已上传。
39. *支撑* **通知时点**　接收设备可以分别获知上传开始和结束。

### 下载流程 {#study-part-15}

[回看译文](#part-15) · [图 15-15](#fig-15-15)
{.study-source}

40. *核心* **下载顺序**　先获得最新元数据，再定位和获取新块。
41. *支撑* **离线设备**　重新上线时主动拉取累积变化。

### 通知服务 {#study-part-16}

[回看译文](#part-16)
{.study-source}

42. *核心* **选择依据**　低频、单向的文件事件适合长轮询。
43. *支撑* **续接**　响应或超时后立即发起下一轮等待。

### 节省存储空间 {#study-part-17}

[回看译文](#part-17)
{.study-source}

44. *核心* **块去重**　多个版本可以复用相同内容。
45. *核心* **版本策略**　设数量上限或筛选有价值的修订。
46. *支撑* **冷数据**　长期没有访问的对象可转到低成本存储。

### 故障处理 {#study-part-18}

[回看译文](#part-18)
{.study-source}

47. *核心* **服务恢复**　无状态流量可改道，有状态连接需要重建。
48. *核心* **数据库恢复**　主库故障要提升副本，从库故障可先改读。
49. *支撑* **队列恢复**　备用队列可能需要消费者重新订阅。
50. *背景* **连接规模**　维持百万连接和瞬间新建百万连接的成本不同。

### 第四步　总结 {#study-part-19}

[回看译文](#part-19)
{.study-source}

51. *核心* **直传取舍**　减少传输环节，同时增加多平台实现与维护成本。
52. *支撑* **服务复用**　把在线状态独立出来供其他服务使用。

## 四、逻辑关系 {#relations}

- 文件频繁修改 `--因果-->` 全量上传代价高 `--递进-->` 增量同步
- 分块 `--递进-->` 压缩 `--递进-->` 加密 `--递进-->` 上传
- 上传内容 `--并列-->` 注册元数据
- 完成回调 `--递进-->` 更新版本状态 `--递进-->` 通知其他设备
- 下载元数据 `--递进-->` 取回新块 `--递进-->` 依序重建
- 历史可恢复性 `--对比-->` 版本占用空间

## 五、易混淆点 {#mixups}

1. **文件上限和块上限是多少？** 题设单文件不超过 10 GB，参考实现每块不超过 4 MB。
2. **断点续传就是增量同步吗？** 前者恢复中断的上传，后者只传不同版本之间发生变化的块。
3. **分片能代替备份吗？** 分片负责分散容量，保存副本才能在部分存储失败时提供另一份数据。
4. **收到文件变更通知就能打开了吗？** 先看状态是否已上传，再获取元数据和所需的块。
5. **两个用户同时保存会丢掉后一个版本吗？** 本章保留冲突副本，由用户决定合并还是覆盖。
6. **为什么聊天用 WebSocket，网盘用长轮询？** 聊天双方频繁收发，网盘通知通常只需低频告知客户端有变化。

## 六、一句话总结 {#takeaway}

分块保存内容，按版本同步变化，用通知协调多台设备。

[返回译文开头](#part-1)　·　[回到术语速查](#review)
