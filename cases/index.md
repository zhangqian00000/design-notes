# ByteByteGo · 架构案例
参考 ByteByteGo 的系统设计面试主题，从使用场景推导数据流、容量和异常处理。算例为独立假设，适合先自己画图再对照。

[ByteByteGo 系统设计课程](https://bytebytego.com/courses/system-design-interview/)

---

本节页面：

- [短链接系统](/design-notes/cases/short-url/): 如何把一条长网址变成可快速跳转的短链接？
- [限流器](/design-notes/cases/limiter/): 如何保护一个按调用量收费的模型接口？
- [网盘与大文件上传](/design-notes/cases/drive/): 上传到 90% 时断网，恢复后能不能只传剩下的 10%？
- [即时通信系统](/design-notes/cases/chat/): 断线期间的消息如何补齐，重连后又如何避免重复？
- [信息流与推拉模式](/design-notes/cases/feed/): 大号发布一条消息，是否应该立刻写入每位粉丝的收件箱？
- [广告点击事件聚合](/design-notes/cases/clicks/): 同一条点击被重复投递两次，报表应该增加几次？
