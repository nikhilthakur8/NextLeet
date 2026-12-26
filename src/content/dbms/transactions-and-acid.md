---
id: 6b30c0de0000000000000107
number: 7
title: Transactions and ACID
description: "All or nothing: how a database never loses money halfway."
---

A **transaction** is a group of operations that must succeed or fail as one unit. The classic example is a bank transfer: take 500 from Alice, and give 500 to Bob. Doing only one of them is a disaster.

```sql
BEGIN;
UPDATE account SET balance = balance - 500 WHERE id = 1;  -- Alice
UPDATE account SET balance = balance + 500 WHERE id = 2;  -- Bob
COMMIT;
```

- **`BEGIN`** starts the transaction (`START TRANSACTION` also works in MySQL).
- **`COMMIT`** makes all the changes permanent.
- **`ROLLBACK`** cancels all the changes since `BEGIN`.

Without `BEGIN`, most databases treat each statement as its own transaction. This is called **autocommit**.

## ACID Properties

| Property | Promise | Mainly done by |
|---|---|---|
| **Atomicity** | All of it happens, or none of it | The log (undo) |
| **Consistency** | The data goes from one valid state to another | Constraints and your code |
| **Isolation** | Transactions running together do not disturb each other | Locks and MVCC |
| **Durability** | Committed data survives a crash | The log (redo) |

### Atomicity

The server crashes after taking 500 from Alice and before giving it to Bob. When it restarts, the database sees that the transaction never committed, and it puts the 500 back.

### Consistency

All rules are true before and after the transaction. If Alice and Bob had 3,000 together before the transfer, they have 3,000 together after it.

The database checks the rules it knows: keys, types and `CHECK` constraints. A rule such as "a transfer must not create money" is your job as the programmer. The database cannot guess it.

### Isolation

While the transfer runs, another transaction adds up all the balances. It must not see the moment when 500 has left Alice but not reached Bob.

Full isolation is slow, so databases offer several levels. They have their own chapter: [Isolation Levels](/learn/dbms/isolation-levels).

### Durability

Once the bank says "transfer done", a power cut one second later must not undo it.

A commit does **not** wait for the changed tables to be written to disk. It waits only for the **log**, a small file that records every change. If the server crashes, the log is used to repeat the changes. The chapter on [Recovery](/learn/dbms/recovery) shows how.

## Transaction States

![The states of a transaction](https://img.nextleet.com/dbms/transactions-and-acid/the-states-of-a-transaction.svg)

| State | What is happening |
|---|---|
| **Active** | The operations are running |
| **Partially committed** | The last operation has run, but the commit is not safe on disk yet |
| **Committed** | The log is on disk, so the changes are permanent |
| **Failed** | Something went wrong, and it cannot continue |
| **Aborted** | All its changes have been undone |

After an abort, the database can restart the transaction (after a deadlock, for example) or end it (after an error in the code). Some books add a last state, **terminated**, for when the transaction leaves the system.

You cannot roll back a committed transaction. To reverse it, you run a new transaction that does the opposite. This is called a **compensating transaction**.

## Savepoints

A **savepoint** lets you undo only part of a transaction.

```sql
BEGIN;
INSERT INTO orders VALUES (1, 'Laptop');
SAVEPOINT after_order;
INSERT INTO coupons_used VALUES (1, 'EXPIRED10');
ROLLBACK TO after_order;   -- removes the coupon, keeps the order
COMMIT;
```

The transaction stays active after `ROLLBACK TO`. You still have to commit it.

## Schedules

When transactions run together, their operations are mixed. The order they run in is called a **schedule**.

- **Serial schedule**: one transaction finishes before the next one starts. It is always correct, but slow.
- **Concurrent schedule**: the operations are mixed. It is faster, but it can give wrong results.

### The lost update

Alice has 1,000. T1 adds 100 and T2 adds 200 at the same time.

| Time | T1 | T2 | Balance |
|---|---|---|---|
| 1 | read 1000 | | 1000 |
| 2 | | read 1000 | 1000 |
| 3 | write 1100 | | 1100 |
| 4 | | write 1200 | 1200 |

The correct answer is 1,300. T2 wrote over T1's work, so 100 is lost. Stopping this is the job of [concurrency control](/learn/dbms/concurrency-control).

### Recoverable schedules

What if T2 reads something that T1 wrote, and then T1 fails?

| Schedule | Rule | Effect |
|---|---|---|
| **Recoverable** | T2 commits only after T1 commits | A failed T1 can still be undone correctly |
| **Cascadeless** | T2 reads only committed data | One failure never forces others to roll back |
| **Strict** | T2 neither reads nor overwrites uncommitted data | Undo is simple: put the old value back |

Every strict schedule is cascadeless, and every cascadeless schedule is recoverable. Real databases aim for strict.

## Interview Questions

<details>
<summary>Explain ACID with an example.</summary>

Take a transfer of 500. **Atomicity**: both updates happen or neither does. **Consistency**: the total money is the same, and no rule is broken. **Isolation**: others do not see the half-finished transfer. **Durability**: once it is confirmed, a crash cannot undo it.

</details>

<details>
<summary>Which part of the database provides each ACID property?</summary>

Atomicity and durability come from the log and the recovery system. Isolation comes from concurrency control (locks or MVCC). Consistency comes from constraints, correct application code, and the other three together.

</details>

<details>
<summary>When data is committed, is it already in the table files on disk?</summary>

Usually not. Only the log record is forced to disk, because writing one small log in order is fast. The changed pages are written later in the background. If there is a crash in between, the log is replayed.

</details>

<details>
<summary>Is consistency in ACID the same as consistency in CAP?</summary>

No. In ACID it means that the data follows its rules. In CAP it means that every server in a distributed system gives the latest value.

</details>

<details>
<summary>Why should transactions be short?</summary>

A long transaction holds its locks for longer, so others wait and deadlocks are more likely. It also makes the database keep old row versions. Never wait for a user or call an external API in the middle of a transaction.

</details>

<details>
<summary>Do NoSQL databases support ACID?</summary>

Many do in some form. MongoDB has always had atomic changes on a single document, and since version 4.0 it supports transactions across several documents. Always check what the specific database promises.

</details>

## Quick Revision

- A transaction happens fully or not at all.
- ACID = Atomicity, Consistency, Isolation, Durability.
- Commit means the *log* is on disk, not the tables.
- Active → partially committed → committed, or failed → aborted.
- Strict ⊂ cascadeless ⊂ recoverable.
