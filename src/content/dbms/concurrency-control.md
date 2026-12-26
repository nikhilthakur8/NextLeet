---
id: 6b30c0de0000000000000109
number: 9
title: Concurrency Control
description: "Serializability, locks, deadlocks and MVCC."
---

**Concurrency control** lets many transactions run at the same time and still gives a correct result. The previous chapter showed what can go wrong. This one shows how databases stop it.

## Serializability

A serial schedule (one transaction after another) is always correct. So we call a mixed schedule correct if it gives the same result as *some* serial order. Such a schedule is **serializable**.

### Conflicting operations

Two operations **conflict** if all three are true:

1. They belong to different transactions.
2. They use the same data item.
3. At least one of them is a write.

So read-write, write-read and write-write on the same item conflict. Two reads never do.

### Conflict serializability

If you can swap neighbouring operations that do *not* conflict until the schedule becomes serial, it is **conflict serializable**. A graph is the quick way to check:

1. Draw one node per transaction.
2. For every conflict, draw an arrow from the transaction that acted first to the one that acted later.
3. If there is **no cycle**, the schedule is conflict serializable.

**Example 1.** r1(A), w1(A), r2(A), w2(A), r1(B), w1(B), r2(B), w2(B)

On both A and B, T1 acts before T2, so there is only one arrow.

![No cycle: the schedule is the same as running T1, then T2](https://img.nextleet.com/dbms/concurrency-control/no-cycle-the-schedule-is-the-same-as-running.svg)

**Example 2.** r1(A), r2(A), w1(A), w2(A)

- r1(A) comes before w2(A): T1 → T2
- r2(A) comes before w1(A): T2 → T1

![A cycle: this is the lost update, and it is not serializable](https://img.nextleet.com/dbms/concurrency-control/a-cycle-this-is-the-lost-update-and-it-is-not.svg)

### View serializability

This is a wider definition. A schedule is **view serializable** if some serial order has the same:

- **initial reads**: the same transactions read the original value,
- **reads from**: every read gets its value from the same write,
- **final writes**: the same transaction writes each item last.

Every conflict serializable schedule is view serializable, but not the other way round.

**Example.** r1(A), w2(A), w1(A), w3(A)

- It is not conflict serializable: r1 before w2 gives T1 → T2, and w2 before w1 gives T2 → T1, a cycle.
- It is view serializable, and equal to the order T1, T2, T3. In both, T1 reads the original A, and T3 writes it last.

The writes w2 and w3 are **blind writes**, meaning that the transaction writes A without reading it first. A schedule that is view but not conflict serializable always has a blind write.

Checking view serializability is NP-complete, so databases do not use it.

## Lock-Based Protocols

A **lock** is permission to use a data item.

- **Shared lock (S)**: for reading. Many transactions can hold it together.
- **Exclusive lock (X)**: for writing. Only one can hold it.

| Held ↓ / Wanted → | S | X |
|---|---|---|
| **S** | Allowed | Wait |
| **X** | Wait | Wait |

Locks alone are not enough. If a transaction unlocks too early, others can still slip in between. We need a rule for *when* to lock and unlock.

### Two-Phase Locking (2PL)

A transaction has two phases:

- **Growing**: it can take locks, but not release any.
- **Shrinking**: it can release locks, but not take any.

Once it releases its first lock, it can never take another. This rule guarantees conflict serializability.

| Type | Rule | Stops cascading rollback | Stops deadlock |
|---|---|---|---|
| **Basic 2PL** | Two phases only | No | No |
| **Strict 2PL** | Keep X locks until commit or abort | Yes | No |
| **Rigorous 2PL** | Keep all locks until commit or abort | Yes | No |
| **Conservative 2PL** | Take all locks before starting | No | Yes |

Strict and rigorous 2PL are the ones used in practice. Conservative 2PL is hard to use, because you rarely know every row you will need.

### Lock granularity

A lock can cover a row, a page or a whole table.

- **Small locks** (rows) let more people work, but there are more locks to manage.
- **Big locks** (tables) are cheap, but they block everyone.

**Intention locks** make both work together. Before locking a row, a transaction marks the table with IS or IX, meaning "I am locking something inside". A transaction that wants the whole table sees the mark and does not have to check every row.

## Deadlocks

A **deadlock** is when transactions wait for each other in a circle, so nobody can continue.

![T1 waits for B, and T2 waits for A](https://img.nextleet.com/dbms/concurrency-control/t1-waits-for-b-and-t2-waits-for-a.svg)

### Detection

The database draws a **wait-for graph**: an arrow from T1 to T2 means T1 is waiting for T2. A cycle means deadlock. It picks a **victim**, usually the transaction that is cheapest to undo, and rolls it back so the others can continue. PostgreSQL, MySQL and SQL Server all do this.

### Prevention with timestamps

Every transaction gets a timestamp when it starts. An older transaction has a smaller timestamp. There are two methods:

| | Older wants a lock the younger holds | Younger wants a lock the older holds |
|---|---|---|
| **Wait-Die** | Older waits | Younger dies (rolls back) |
| **Wound-Wait** | Older wounds the younger (it rolls back) | Younger waits |

The name tells you what the *older* and then the *younger* one does. In both methods only the younger is ever rolled back. It restarts with its **old timestamp**, so it becomes the oldest one day and cannot starve.

### In your own code

- Always lock rows in the same order, such as the smaller id first. This is the best fix.
- Keep transactions short.
- Catch the deadlock error and retry.

## Timestamp Ordering

This method uses no locks. Transactions must behave as if they ran in the order of their timestamps. Each item X remembers two values:

- **RTS(X)**: the largest timestamp that has read X.
- **WTS(X)**: the largest timestamp that has written X.

When transaction T, with timestamp TS(T), wants to:

- **Read X**: if TS(T) < WTS(X), a younger transaction has already overwritten X, so T rolls back. Otherwise it reads.
- **Write X**: if TS(T) < RTS(X) or TS(T) < WTS(X), T is too late and rolls back. Otherwise it writes.

**Thomas write rule**: if only the last check fails (TS(T) < WTS(X)), just skip the write instead of rolling back. The newer value would replace it anyway.

There are no deadlocks, because nobody waits. The cost is more rollbacks.

## Optimistic Concurrency Control

This method assumes that conflicts are rare:

1. **Read phase**: work on private copies.
2. **Validation phase**: check whether anyone changed what you used.
3. **Write phase**: if the check passed, save. If not, restart.

It works well when most transactions only read.

## MVCC

**Multi-Version Concurrency Control** keeps several versions of a row. A write creates a new version, and the old one stays for anyone still reading it.

| Version | Balance | Created by | Replaced by |
|---|---|---|---|
| 1 | 100 | T5 | T9 |
| 2 | 150 | T9 | |

A transaction whose snapshot was taken before T9 committed sees 100. A later one sees 150. Nobody waits.

- **Readers do not block writers, and writers do not block readers.** Two writers of the same row still block each other.
- The cost is cleaning up old versions. PostgreSQL does it with `VACUUM`, and InnoDB does it with a purge of its undo log. A very long transaction stops this cleanup and makes tables grow.

## Interview Questions

<details>
<summary>What does 2PL guarantee, and what does it not?</summary>

It guarantees conflict serializable schedules. Basic 2PL does not stop deadlocks or cascading rollbacks. Strict 2PL stops cascading rollbacks, but deadlocks can still happen.

</details>

<details>
<summary>What is the difference between shared and exclusive locks?</summary>

A shared lock is for reading, and many transactions can hold it. An exclusive lock is for writing, and nobody else can hold any lock on that item. In SQL you can ask for them with `FOR SHARE` and `FOR UPDATE`.

</details>

<details>
<summary>What is the difference between deadlock and starvation?</summary>

In a deadlock, transactions wait for each other in a circle, and none can ever continue. In starvation, one transaction keeps waiting or being rolled back while others go ahead. Keeping the old timestamp on restart, or serving requests in order, prevents starvation.

</details>

<details>
<summary>How does MVCC improve performance?</summary>

Readers use an old version instead of waiting for a lock. So a long report does not stop updates, and updates do not stop the report. The price is extra storage and cleanup.

</details>

<details>
<summary>Your application gets deadlock errors. What do you do?</summary>

1. Read the deadlock report (`SHOW ENGINE INNODB STATUS` in MySQL, or the server log in PostgreSQL) to find the two queries.
2. Make both lock rows in the same order.
3. Shorten the transactions, and add an index if a query locks more rows than it needs.
4. Add a retry, because rare deadlocks are normal.

</details>

## Quick Revision

- Conflict = different transactions, same item, at least one write.
- No cycle in the precedence graph means conflict serializable.
- 2PL: once you unlock, you cannot lock again. Strict 2PL keeps X locks to the end.
- Wait-Die and Wound-Wait both roll back the younger transaction.
- MVCC: readers and writers do not block each other.
