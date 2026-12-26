---
id: 6b30c0de000000000000020d
number: 13
title: Query Performance
description: "Read an EXPLAIN plan, add the right index, and fix the usual slow queries."
---

A query that takes 1 ms on 100 rows can take minutes on 100 million. This chapter shows how to find out why. For how an index works inside, read [Indexing](/learn/dbms/indexing).

## A Larger Table

Small tables are always fast, so here is one with 100,000 rows:

```sql
CREATE TABLE events (
  id         INT PRIMARY KEY,
  user_id    INT NOT NULL,
  type       VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL
);

INSERT INTO events
SELECT n, n % 5000, CASE WHEN n % 10 = 0 THEN 'purchase' ELSE 'view' END,
       TIMESTAMP '2026-01-01' + n * INTERVAL '1 minute'
FROM generate_series(1, 100000) AS n;

ANALYZE events;
```

Each of the 5,000 users has 20 events.

## EXPLAIN

`EXPLAIN` shows the **plan**: how the database will find the rows. It does not run the query.

```sql
EXPLAIN SELECT * FROM events WHERE user_id = 42;
```

```
Seq Scan on events  (cost=0.00..1900.00 rows=20 width=21)
  Filter: (user_id = 42)
```

- **Seq Scan** means that it reads the whole table.
- **cost** is an estimate of the work. The first number is before the first row, and the second is the total. It is not in milliseconds.
- **rows** is how many rows it expects.

Now add an index and look again:

```sql
CREATE INDEX idx_events_user ON events (user_id);
EXPLAIN SELECT * FROM events WHERE user_id = 42;
```

```
Bitmap Heap Scan on events  (cost=4.45..74.17 rows=20 width=21)
  Recheck Cond: (user_id = 42)
  ->  Bitmap Index Scan on idx_events_user  (cost=0.00..4.44 rows=20 width=0)
        Index Cond: (user_id = 42)
```

It uses the index to find the rows, and reads only the pages that hold them. Compare the total cost with the one before.

| PostgreSQL | MySQL (`type` column) | Meaning |
|---|---|---|
| Seq Scan | `ALL` | Reads the whole table |
| Index Scan, Bitmap Index Scan | `ref`, `range` | Searches the index |
| Index Only Scan | `Using index` in Extra | The index has everything |

`EXPLAIN ANALYZE` really runs the query and shows the true times. Be careful with it on an `UPDATE` or `DELETE`, because the change really happens.

## Choosing an Index

**The query**: the latest 10 events of one user.

```sql
CREATE INDEX idx_events_user_time ON events (user_id, created_at);
EXPLAIN SELECT * FROM events WHERE user_id = 42 ORDER BY created_at DESC LIMIT 10;
```

```
Limit  (cost=0.42..42.55 rows=10 width=21)
  ->  Index Scan Backward using idx_events_user_time on events  (cost=0.42..84.68 rows=20 width=21)
        Index Cond: (user_id = 42)
```

There is no `Sort` step. Inside the index, the events of each user are already in time order, so the database reads 10 of them from the end and stops.

The rule for the order of the columns:

1. Columns with `=` first.
2. Then the column with a range or `ORDER BY`.

The index on `(user_id)` alone is not needed now. The new one can do its work, so drop the old one.

```sql
DROP INDEX idx_events_user;
```

### An index with everything

If the index has every column that the query needs, the database does not have to open the table. This is a **covering index**. To answer `SELECT created_at FROM events WHERE user_id = 42`, the index above is enough.

## Why the Index Is Not Used

### A function on the column

```sql
CREATE INDEX idx_events_time ON events (created_at);
```

```sql
EXPLAIN SELECT id FROM events WHERE CAST(created_at AS DATE) = '2026-01-15';
```

```
Seq Scan on events  (cost=0.00..2150.00 rows=500 width=4)
  Filter: ((created_at)::date = '2026-01-15'::date)
```

The index holds `created_at`, not its date. Write a range:

```sql
EXPLAIN SELECT id FROM events
WHERE created_at >= '2026-01-15' AND created_at < '2026-01-16';
```

```
Index Scan using idx_events_time on events  (cost=0.29..55.53 rows=1362 width=4)
  Index Cond: ((created_at >= '2026-01-15 00:00:00'::timestamp without time zone) AND (created_at < '2026-01-16 00:00:00'::timestamp without time zone))
```

### Too many rows match

```sql
CREATE INDEX idx_events_type ON events (type);
EXPLAIN SELECT * FROM events WHERE type = 'view';
```

```
Seq Scan on events  (cost=0.00..1900.00 rows=90150 width=21)
  Filter: ((type)::text = 'view'::text)
```

90% of the rows are views. Jumping between the index and the table for each of them is slower than reading the table once. This is the right decision, and the index is a waste of space.

### Other reasons

| Condition | Problem |
|---|---|
| `name LIKE '%son'` | It starts with a wildcard, so there is no place to begin |
| `phone = 98765` when `phone` is text | In MySQL, the type change stops the index |
| `created_at = ...` with an index on `(user_id, created_at)` | The first column is missing |
| `a = 1 OR b = 2` | Needs an index on each column |

## Common Slow Patterns

### The N+1 problem

The code reads 100 orders, then runs one more query for the customer of each order: 101 queries. Use one join, or one query with `WHERE id IN (...)`. This is the most common database problem in web applications.

### Large OFFSET

`LIMIT 20 OFFSET 100000` reads 100,020 rows and throws away 100,000. Remember the last row of the page and continue from there:

```sql
EXPLAIN SELECT id, type FROM events WHERE id > 50000 ORDER BY id LIMIT 20;
```

```
Limit  (cost=0.29..0.99 rows=20 width=9)
  ->  Index Scan using events_pkey on events  (cost=0.29..1756.61 rows=50018 width=9)
        Index Cond: (id > 50000)
```

This is **keyset pagination**. Every page is equally fast. The cost is that you cannot jump to page 500.

### Reading too much

- Name the columns, in place of `SELECT *`.
- Use `EXISTS` when you only want to know if there is a row, in place of `COUNT(*) > 0`.
- Filter with `WHERE`, not with `HAVING`, when you can.

## Steps for a Slow Query

1. Find it in the slow query log, or in `pg_stat_statements`.
2. Run `EXPLAIN ANALYZE`.
3. Look for a scan of a large table, a large sort, or an estimate that is far from the real number of rows.
4. Fix the query, or add one index for it.
5. Measure again.

If the estimates are very wrong, the statistics are old. Run `ANALYZE`.

## Interview Questions

<details>
<summary>A query was fast yesterday and is slow today. What do you check?</summary>

Whether the plan changed (`EXPLAIN`), whether the table grew, whether the statistics are old, whether something holds a lock, and whether the server is busy with other work. Also ask what was deployed.

</details>

<details>
<summary>Why does the database ignore my index?</summary>

A function or type change on the column, a pattern that starts with `%`, a missing first column of a composite index, too many matching rows, or a table so small that a scan is faster.

</details>

<details>
<summary>What is the N+1 problem?</summary>

One query for a list, and then one more for each item in it. Fix it with a join or with `IN`. In an ORM, this is called eager loading.

</details>

<details>
<summary>What is the cost of an index?</summary>

Disk space, memory, and slower writes, because every insert and many updates must change it. Drop indexes that no query uses.

</details>

<details>
<summary>How do you make deep pages fast?</summary>

Use keyset pagination: `WHERE id > last_id ORDER BY id LIMIT 20`. If the sort column has repeated values, compare both: `WHERE (created_at, id) < (?, ?)`.

</details>
