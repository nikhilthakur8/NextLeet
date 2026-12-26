---
id: 6b30c0de000000000000010b
number: 11
title: Indexing
description: "B+ trees, clustered and composite indexes, and why a query ignores one."
---

An **index** helps the database find rows without reading the whole table. It works like the index at the back of a book: you look up the word, get the page number, and go straight there.

## Why Indexes Matter

A table has 1 million rows, with 100 rows per page.

- **Without an index**: read all 10,000 pages. This is a **full table scan**.
- **With a B+ tree index**: read 3 or 4 pages.

```sql
CREATE INDEX idx_users_email ON users (email);

SELECT * FROM users WHERE email = 'alice@x.com';
```

An index is not free. It takes disk space, and every `INSERT`, `DELETE` and many `UPDATE`s must change it too. So index what you search, not everything.

## Dense and Sparse

- **Dense index**: one entry for every row (or every value).
- **Sparse index**: one entry for every page. It is much smaller, but it works only if the table is sorted on that column. You find the page and then search inside it.

If the index itself becomes large, you build an index on top of it. This is a **multilevel index**, and the B+ tree is a multilevel index that keeps itself balanced.

## B+ Tree

Almost every relational database uses a B+ tree for its normal index.

![A B+ tree: the top node guides the search, and the linked leaves hold every key in order](https://img.nextleet.com/dbms/b-plus-tree-diagram.svg)

- **Internal nodes** hold only keys, to guide the search.
- **Leaf nodes** hold all the keys, with a pointer to each row (or the row itself).
- **All leaves are at the same depth**, so every search takes the same number of steps.
- **Leaves are linked**, so reading a range is easy.

### Searching

**Find 40**: it is between 30 and 50, so take the middle branch, and find 40 in the leaf.

**Find 20 to 50**: go down to 20, and then follow the leaf links: 20, 30, 40, 50. You do not go back to the top.

### Why is it so short?

One node fills a whole disk page, so it can hold hundreds of keys. With 200 children per node:

| Levels | Rows it can reach |
|---|---|
| 1 | 200 |
| 2 | 40,000 |
| 3 | 8,000,000 |
| 4 | 1,600,000,000 |

A balanced binary tree would need about 23 levels for 8 million rows. Each level may be one disk read, so fewer levels means a faster search.

### Insert and delete

- **Insert**: put the key in its leaf. If the leaf is full, **split** it in two and send the middle key up. If the root splits, the tree gets one level taller.
- **Delete**: remove the key. If a node becomes too empty, it borrows from a neighbour or **merges** with it.

### Order of the tree

In a B+ tree of order `m`, where `m` is the maximum number of children:

- An internal node has between ⌈m/2⌉ and m children. The root can have as few as 2.
- A node has at most m − 1 keys.

Books define *order* in different ways, so read the question carefully.

### B tree and B+ tree

| | B tree | B+ tree |
|---|---|---|
| Row pointers | In all nodes | Only in the leaves |
| Range query | Slow, moves up and down | Fast, follows the leaf links |
| Children per node | Fewer | More, so the tree is shorter |
| Search | Can end early | Always goes to a leaf |

## Clustered and Non-clustered Indexes

A **clustered index** stores the table's rows in the order of the index. The leaves *are* the rows. A table can have only one, because the rows can be in only one order.

A **non-clustered** (secondary) index is separate. Its leaves hold the key and a pointer to the row.

| | Clustered | Non-clustered |
|---|---|---|
| Leaves contain | The full row | Key and pointer |
| How many per table | One | Many |
| Range query | Very fast | May jump around for each row |
| Like | A dictionary | The index of a textbook |

Each database is different:

- **MySQL (InnoDB)**: the primary key is always the clustered index. A secondary index stores the primary key, so a search uses two trees. This is a good reason to keep the primary key small.
- **SQL Server**: the primary key is clustered by default, and you can change it.
- **PostgreSQL**: tables are not clustered. All indexes point to rows in a heap.

In textbooks you will also see **primary index** (on the column that sorts the file, with unique values), **clustering index** (on a sorted column with repeated values) and **secondary index** (on a column that does not sort the file).

## Composite Indexes

A **composite index** has more than one column, and the order matters.

```sql
CREATE INDEX idx_city_age ON users (city, age);
```

It is sorted by city first, and by age *inside* each city, like a phone book sorted by last name and then first name.

| Condition | Can it search the index? |
|---|---|
| `city = 'Delhi'` | Yes |
| `city = 'Delhi' AND age = 25` | Yes, with both columns |
| `city = 'Delhi' AND age > 25` | Yes, with both columns |
| `age = 25` | Not well, because the first column is missing |
| `city > 'D' AND age = 25` | Mostly for `city` |

This is the **leftmost prefix rule**: the search must start from the first column.

**How to order the columns**: put columns compared with `=` first, and the one used for a range or sorting last. For `WHERE city = ? ORDER BY age`, the index `(city, age)` finds the rows *and* returns them already sorted.

An index on `(city, age)` also does the work of an index on `(city)`, so you do not need both.

## Covering Index

If the index has every column that the query needs, the database never opens the table. This is a **covering index** or **index-only scan**.

```sql
-- idx_city_age has both columns, so the table is not read
SELECT age FROM users WHERE city = 'Delhi';
```

This is one more reason to avoid `SELECT *`.

## Why Is My Index Not Used?

This is a favourite interview question.

| Query | Problem | Fix |
|---|---|---|
| `WHERE YEAR(created_at) = 2026` | A function hides the column | `WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'` |
| `WHERE name LIKE '%son'` | The start is unknown | Use `'son%'`, or a full-text index |
| `WHERE phone = 98100` (text column) | The types differ, so MySQL converts every row | `WHERE phone = '98100'` |
| `WHERE age = 25` on `(city, age)` | The first column is missing | Add an index on `(age)` |
| `WHERE is_active = true` | Most rows match, so a full scan is cheaper | Drop the index, or use a partial index |
| A table with 100 rows | A full scan is already fast | Nothing to fix |

Use `EXPLAIN` to see what the database does:

```sql
EXPLAIN SELECT * FROM users WHERE email = 'alice@x.com';
```

In PostgreSQL, look for `Index Scan` or `Seq Scan`. In MySQL, `type: ALL` means a full table scan. `EXPLAIN ANALYZE` runs the query and shows the real time.

## Other Types of Index

- **Hash index**: very fast for `=`, but useless for ranges and sorting.
- **Bitmap index**: good for columns with few values, such as status, in data warehouses.
- **Full-text index**: finds words inside long text.
- **Partial index**: covers only some rows, such as `WHERE status = 'pending'`. PostgreSQL and SQLite have it, and SQL Server calls it a filtered index.

## Interview Questions

<details>
<summary>Why do databases use a B+ tree and not a binary search tree or a hash table?</summary>

A binary tree has two children per node, so it is tall and needs many disk reads. A B+ tree has hundreds, so 3 or 4 levels are enough for millions of rows. A hash table is fast for `=` but cannot do ranges, sorting or prefixes.

</details>

<details>
<summary>What is the difference between a clustered and a non-clustered index?</summary>

A clustered index keeps the rows themselves in index order, so a table has only one. A non-clustered index is a separate structure that points to the rows, and there can be many.

</details>

<details>
<summary>Why not add an index on every column?</summary>

Every insert, and many updates and deletes, must change every index, so writes become slow. Indexes also take disk and memory, and the optimizer has more choices to consider. Add one only for a real query.

</details>

<details>
<summary>A query is slow. What do you do?</summary>

1. Run `EXPLAIN` (or `EXPLAIN ANALYZE`) to see the plan.
2. Look for a full scan on a large table, or a sort of many rows.
3. Check whether the query can use an existing index: functions on columns, column order, types.
4. Add or change an index, with equality columns first and the range or sort column last.
5. Select only the columns you need, then measure again.

</details>

<details>
<summary>The query is WHERE user_id = ? ORDER BY created_at DESC LIMIT 10. Which index do you add?</summary>

`(user_id, created_at)`. The database jumps to that user, reads the 10 newest entries from the end, and stops. There is no sorting. The index can be read backwards, so `DESC` is not a problem.

</details>

<details>
<summary>Should you index a column such as gender?</summary>

Usually not alone. It has few values, so each value matches a large part of the table, and a full scan is cheaper. It can still help as part of a composite index.

</details>

## Quick Revision

- An index makes reads faster and writes slower.
- B+ tree: data only in the leaves, leaves linked, always balanced.
- Clustered = the rows are in the index, one per table.
- Composite index: leftmost column first, equality before range.
- Functions on a column, a leading `%` and wrong types stop an index from being used.
