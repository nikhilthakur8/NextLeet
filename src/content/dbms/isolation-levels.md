---
id: 6b30c0de0000000000000108
number: 8
title: Isolation Levels
description: "Dirty reads, phantom reads, and how much safety you pay for."
---

Transactions that run at the same time can disturb each other. An **isolation level** tells the database how much of that you will accept. More isolation is safer, and usually slower.

## Read Problems

All the examples use one table:

| id | name | dept | salary |
|---|---|---|---|
| 1 | Alice | IT | 100 |
| 2 | Bob | IT | 200 |

### Dirty read

You read data that another transaction has **not committed**.

![T2 uses a salary that never really existed](https://img.nextleet.com/dbms/isolation-levels/t2-uses-a-salary-that-never-really-existed.svg)

T2 now works with 500, a value that never officially existed.

### Non-repeatable read

You read the **same row** twice and get different values, because someone **updated** it and committed in between.

![The same read gives two answers inside one transaction](https://img.nextleet.com/dbms/isolation-levels/the-same-read-gives-two-answers-inside-one.svg)

### Phantom read

You run the **same query** twice and get a different **set of rows**, because someone **inserted or deleted** rows that match.

![A new row appears in the second query](https://img.nextleet.com/dbms/isolation-levels/a-new-row-appears-in-the-second-query.svg)

### How to tell them apart

| Problem | Was the other change committed? | What changed |
|---|---|---|
| **Dirty read** | No | Any value |
| **Non-repeatable read** | Yes | A row you had already read |
| **Phantom read** | Yes | Which rows match your query |

## The Four Levels

The SQL standard defines four levels by the problems they must stop:

| Level | Dirty read | Non-repeatable read | Phantom read |
|---|---|---|---|
| **Read Uncommitted** | Possible | Possible | Possible |
| **Read Committed** | Stopped | Possible | Possible |
| **Repeatable Read** | Stopped | Stopped | Possible |
| **Serializable** | Stopped | Stopped | Stopped |

- **Read Uncommitted**: you can see unfinished work. It is almost never a good choice.
- **Read Committed**: each query sees only committed data, but the next query may see newer data.
- **Repeatable Read**: rows you have read stay the same until you finish.
- **Serializable**: the result is the same as running the transactions one after another in some order.

This table is the *minimum* each level must do. Real databases often do more.

## What Real Databases Do

| Database | Default level | Worth knowing |
|---|---|---|
| **PostgreSQL** | Read Committed | Read Uncommitted acts like Read Committed. Repeatable Read also stops phantoms |
| **MySQL (InnoDB)** | Repeatable Read | Normal reads use a snapshot, and gap locks stop most phantoms |
| **Oracle** | Read Committed | Offers only Read Committed and Serializable, plus read-only |
| **SQL Server** | Read Committed | Uses locks by default, and also has a Snapshot level |

Setting the level in PostgreSQL:

```sql
BEGIN;
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SELECT salary FROM employee WHERE id = 1;
COMMIT;
```

In MySQL, run `SET TRANSACTION ISOLATION LEVEL ...` *before* starting the transaction.

## How It Works: Locks or Snapshots

There are two main ways to give isolation:

- **Locks**: a reader blocks a writer, and a writer blocks a reader. It is simple but slow when many users share the data.
- **MVCC** (Multi-Version Concurrency Control): the database keeps old versions of each row. A reader sees a **snapshot** of the data at one moment, so readers and writers do not block each other.

The moment of the snapshot makes the difference between two levels:

- **Read Committed** takes a new snapshot for *every query*.
- **Repeatable Read** takes one snapshot for the *whole transaction*.

PostgreSQL, Oracle and InnoDB all use MVCC. The details are in [Concurrency Control](/learn/dbms/concurrency-control).

## Problems That Snapshots Do Not Solve

### Lost update

Two transactions read 100, both add to it, and both write. One change is lost. This can happen at Read Committed. There are three fixes.

**1. Do it in one statement**, so the database does the reading and writing together:

```sql
UPDATE employee SET salary = salary + 50 WHERE id = 1;
```

**2. Lock the row when you read it** (pessimistic locking):

```sql
BEGIN;
SELECT salary FROM employee WHERE id = 1 FOR UPDATE;
UPDATE employee SET salary = 150 WHERE id = 1;
COMMIT;
```

**3. Check a version number when you write** (optimistic locking):

```sql
UPDATE employee
SET salary = 150, version = version + 1
WHERE id = 1 AND version = 7;
-- 0 rows changed: someone was faster, so read again and retry
```

### Write skew

Two doctors, Alice and Bob, are on call, and the rule says at least one must stay. Both ask to leave at the same moment:

1. T1 checks: 2 doctors are on call, so Alice can leave.
2. T2 checks: 2 doctors are on call, so Bob can leave.
3. Both commit. Now nobody is on call.

They changed *different* rows, so there was no conflict to notice. Snapshot isolation allows this. `SERIALIZABLE` stops it, and so does locking the rows you checked with `FOR UPDATE`.

## Which One Should You Use?

- **Read Committed** suits most web applications. Add `FOR UPDATE` or a version number where you read and then write.
- **Repeatable Read** suits reports that run several queries and need all the numbers to match.
- **Serializable** suits critical rules that cover several rows. Your code must be ready to retry, because the database may cancel a transaction to keep the order safe.

## Interview Questions

<details>
<summary>What is the difference between a non-repeatable read and a phantom read?</summary>

A non-repeatable read is about one row whose *value changed* because of an update (or that was deleted). A phantom read is about the *set of rows*: new rows match your condition because of an insert.

</details>

<details>
<summary>What is the default isolation level in MySQL and PostgreSQL?</summary>

MySQL's InnoDB uses Repeatable Read. PostgreSQL uses Read Committed, and so do Oracle and SQL Server.

</details>

<details>
<summary>Why not always use Serializable?</summary>

It costs speed. Depending on the database, transactions wait for each other or get cancelled and must retry. Most operations do not need it, so you use it only where a wrong result would be serious.

</details>

<details>
<summary>Two users book the last seat at the same time. How do you stop a double booking?</summary>

Let the database decide. Use one conditional statement and check how many rows changed:

`UPDATE seat SET user_id = 7 WHERE id = 42 AND user_id IS NULL;`

If it changed 0 rows, the seat was already taken. A `UNIQUE (show_id, seat_no)` constraint on the bookings table is another good protection.

</details>

<details>
<summary>When do you choose optimistic over pessimistic locking?</summary>

Optimistic locking is good when conflicts are rare, such as editing a profile, because nobody waits. Pessimistic locking is good when conflicts are common, such as the last items in a sale, because constant retries would waste work.

</details>

## Quick Revision

- Dirty = uncommitted data. Non-repeatable = the row changed. Phantom = the set of rows changed.
- Levels, from weak to strong: Read Uncommitted, Read Committed, Repeatable Read, Serializable.
- Read Committed: one snapshot per query. Repeatable Read: one per transaction.
- Fix a lost update with an atomic update, `FOR UPDATE` or a version number.
- Snapshot isolation still allows write skew.
