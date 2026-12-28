# 索引与存储引擎

> 写一条文档记录，为什么还要更新好几棵树？
---

文档平台里最常见的请求是“我的最新 20 篇文档”。数据库若只能逐行筛选，再按时间排序，文档越多，读到第一页的代价也可能越大。

## 先写查询，再决定索引

```sql
SELECT id, title, created_at
FROM documents
WHERE owner_id = 42
ORDER BY created_at DESC, id DESC
LIMIT 20;

CREATE INDEX docs_by_owner_time
ON documents (owner_id, created_at DESC, id DESC);
```

这是示意表。索引先按用户聚集记录，再按时间与编号排序。编号解决时间相同导致翻页顺序不稳定的问题。

## B+ 树与 LSM 树

B+ 树的有序叶节点适合范围查询。LSM 树先积累内存写入，再生成有序文件，后台合并文件。后者把部分写入成本推迟了，查询却可能要检查多个文件。

额外索引会占用存储，写入时也要维护。应在测试库对比查询计划、读取页数与写入吞吐。

## 再想一步

若第一页已有索引却仍然很慢，先查一次页面触发了多少条 SQL，再考虑是否需要缓存。

---

**关联阅读**　[Paperless 文档检索](/design-notes/projects/oncall/)　·　[DDIA 中文版阅读入口](https://ddia.vonng.com/part-i/)
