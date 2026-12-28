# 限流器

> 如何保护一个按调用量收费的模型接口？
---

一分钟允许 60 次调用和每秒严格一次的体验完全不同。用户可能连续追问几次，又有几十秒不操作，设计前先确认可接受的突发量。

## 令牌桶怎么计算

设容量为 10，每秒补充 1 枚。空闲一分钟后也只能攒 10 枚。连续 12 次请求会有 10 次通过，余下两次需要等待。

```text
available = min(capacity, previous + elapsed * rate)
if available >= cost:
    accept and deduct cost
else:
    return 429
```

多实例共享配额时，读取、补充、扣减与更新时间要作为一个原子操作执行。

## 次数与费用分开控制

先按用户控制频率，再用信号量限制模型并发。对生成费用可以预留预算，在最终用量返回后结算并释放差额。超时请求需要单独对账。

## 再想一步

如果 Redis 故障，免费的公开资料查询可以切换本地小额度，昂贵的模型接口可以暂时拒绝。记录降级次数，避免静默超支。

---

**关联阅读**　[客服系统路由](/design-notes/projects/devsupport/)　·　[ByteByteGo 系统设计课程](https://bytebytego.com/courses/system-design-interview/)
