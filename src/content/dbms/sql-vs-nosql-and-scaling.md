---
id: 6b30c0de000000000000010e
number: 14
title: SQL vs NoSQL and Scaling
description: "Choosing a database, replication, sharding and the CAP theorem."
---

One database on one server is enough for most applications. This chapter is about the two questions that come after that: *is a relational database the right choice*, and *what do we do when one server is not enough?*

## SQL and NoSQL

| | SQL (relational) | NoSQL |
|---|---|---|
| Data | Tables with rows | Documents, key-value pairs, wide columns or graphs |
| Schema | Defined first, checked by the database | Flexible, mostly checked by your code |
| Joins | Built in | Limited or missing |
| Transactions | Across any rows | Often on one item; some support more |
| Scaling writes | Harder, by sharding | Often built in |
| Examples | PostgreSQL, MySQL | MongoDB, Redis, Cassandra |

### Types of NoSQL

| Type | Stores | Good for | Examples |
|---|---|---|---|
| **Key-value** | A value for each key | Cache, sessions | Redis, DynamoDB |
| **Document** | JSON-like documents | Catalogs, profiles, content | MongoDB, CouchDB |
| **Wide column** | Rows grouped by a partition key | Huge write loads, events over time | Cassandra, HBase |
| **Graph** | Nodes and connections | Social networks, fraud detection | Neo4j |

### The same data in both

In SQL, an order and its items are in two tables:

```sql
SELECT o.id, i.product, i.qty
FROM orders o
JOIN order_items i ON i.order_id = o.id
WHERE o.id = 101;
```

In a document database they can be in one document, and you read it all at once:

```json
{
  "_id": 101,
  "customer": "Alice",
  "items": [
    { "product": "Laptop", "qty": 1 },
    { "product": "Mouse", "qty": 2 }
  ]
}
```

This is great for "show me order 101". It is worse for "how many mice did we sell?", because the items are spread over all the orders.

### Which one should you choose?

**Start with SQL** if your data has relationships, needs transactions, or if you do not yet know every query. This covers most applications.

**Consider NoSQL** if:

- you always read by one key and need it very fast,
- the write load is too much for one server,
- each record has a really different shape.

Using both is common: PostgreSQL for orders, Redis for the cache, Elasticsearch for search. This is called **polyglot persistence**.

Two myths: SQL databases *can* scale horizontally, and NoSQL *can* have transactions. It depends on the product, not on the label. PostgreSQL can also store and index JSON.

## Scaling: What to Try First

Go in this order, from cheap to expensive:

1. **Fix the queries** and add the right indexes.
2. **Cache** results that are read often.
3. **Scale up** (vertical): a bigger server.
4. **Add read replicas**.
5. **Shard** the data.

## Replication

**Replication** keeps a copy of the same data on several servers.

![Writes go to the primary, and reads are shared by the replicas](https://img.nextleet.com/dbms/sql-vs-nosql-and-scaling/writes-go-to-the-primary-and-reads-are-shared.svg)

It gives you **more reads** and **high availability**, because a replica can take over if the primary dies. It does not give you more writes, since every server must still apply all of them.

| | Synchronous | Asynchronous |
|---|---|---|
| The primary waits for a replica | Yes | No |
| Write speed | Slower | Faster |
| If the primary dies | No committed data is lost | The last few writes may be lost |

### Replication lag

With asynchronous replication, a replica is slightly behind. A user changes their name, the page reloads from a replica, and the old name is still there.

The usual fix is to read from the primary for a short time after that user writes. This is called **read-your-own-writes** consistency.

### Other setups

- **Multi-primary**: several servers accept writes. You must solve conflicts when two change the same row.
- **Leaderless** (Cassandra): any replica accepts writes. With N copies, if a write reaches W of them and a read asks R of them, then **W + R > N** means that every read reaches at least one copy with the latest write.

## Partitioning and Sharding

- **Partitioning** splits one large table into smaller parts. **Horizontal** partitioning splits by rows, and **vertical** partitioning splits by columns.
- **Sharding** is horizontal partitioning across *different servers*. Each server (shard) has part of the rows.

![The shard key decides which server has the row](https://img.nextleet.com/dbms/sql-vs-nosql-and-scaling/the-shard-key-decides-which-server-has-the.svg)

Sharding gives you more writes and more storage, because each server does only part of the work.

### How to split

| Method | How | Good | Bad |
|---|---|---|---|
| **Range** | Users 1 to 1M on shard 1, ... | Range queries are easy | New users all go to the last shard |
| **Hash** | hash(user_id) mod N | Even spread | Range queries go to all shards, and changing N moves most rows |
| **Directory** | A table says where each key is | Very flexible | The directory must be fast and always available |

**Consistent hashing** solves the problem of changing N: adding a server moves only a small part of the keys. See [Design Consistent Hashing](/learn/system-design/design-consistent-hashing).

### Choosing a shard key

A good shard key:

- has many different values,
- spreads both data and traffic evenly,
- is part of most queries, so that each query goes to one shard,
- never changes.

`user_id` is often good. `country` is bad, because one country can have most of the users.

### The cost of sharding

- Joins and transactions across shards are slow and complicated.
- Unique values across all shards need extra work.
- One popular key can overload its shard (a **hot spot**).
- Moving data to new shards while the system is running is hard.

So shard only when nothing simpler works.

## CAP Theorem

A distributed system can promise three things:

- **Consistency (C)**: every read gets the latest write, or an error.
- **Availability (A)**: every request to a working server gets a real answer, though maybe not the latest.
- **Partition tolerance (P)**: the system keeps working when the network between servers breaks.

Networks do break, so P is not optional. CAP really says: **during a network partition, choose C or A**.

![The choice you face when the network between servers breaks](https://img.nextleet.com/dbms/sql-vs-nosql-and-scaling/the-choice-you-face-when-the-network-between.svg)

- **CP** suits bank balances and seat booking. Examples: HBase, ZooKeeper, and MongoDB with majority reads and writes.
- **AP** suits likes and shopping carts. Examples: Cassandra and DynamoDB with their default settings.

Many databases let you choose per query, so treat these labels as a guide.

**PACELC** adds the normal case: *if* there is a **P**artition, choose **A** or **C**; **E**lse, choose **L**atency or **C**onsistency. Even on a good day, waiting for all copies takes time.

## ACID and BASE

**BASE** describes systems that prefer availability:

- **Basically Available**: it always tries to answer.
- **Soft state**: the data may change over time without new input, while the copies catch up.
- **Eventual consistency**: if writes stop, all copies become the same.

## Interview Questions

<details>
<summary>When would you choose NoSQL over SQL?</summary>

When the access pattern is simple and known (get by key), the load is more than one server can handle, or records differ a lot in shape. If the data has many relationships or needs transactions across them, SQL is the safer choice.

</details>

<details>
<summary>What is the difference between replication and sharding?</summary>

Replication puts *the same* data on many servers, for more reads and safety. Sharding puts *different* data on each server, for more writes and storage. Large systems use both: every shard has its own replicas.

</details>

<details>
<summary>Can a system be CA?</summary>

Not in a distributed system, because you cannot stop the network from failing. A single-server database is sometimes called CA, but with only one server there is no partition to tolerate.

</details>

<details>
<summary>What does strong versus eventual consistency mean for a user?</summary>

With strong consistency, once a write is done, everyone sees it. With eventual consistency, some people see the old value for a short time. That is fine for a like count, but not for a bank balance.

</details>

<details>
<summary>What is the difference between horizontal and vertical scaling?</summary>

Vertical means a bigger server. It is simple, but it has a limit and one point of failure. Horizontal means more servers. It has a much higher limit but adds complexity.

</details>

<details>
<summary>The primary database fails. What happens?</summary>

Failover. The system notices missing heartbeats, chooses the most up-to-date replica, makes it the new primary, and sends the traffic there. The danger is **split brain**, when the old primary is still alive and both accept writes. Requiring a majority vote prevents that.

</details>

## Quick Revision

- Start with SQL unless you have a clear reason not to.
- Replication = same data, more reads. Sharding = split data, more writes.
- A good shard key has many values, spreads evenly and is in most queries.
- CAP: in a network partition, choose consistency or availability.
- W + R > N means that reads and writes overlap on at least one copy.
