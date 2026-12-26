---
id: 6b30c0de000000000000010a
number: 10
title: Recovery
description: "How a database comes back correct after a crash."
---

Servers crash and disks fail. The **recovery system** makes sure that committed work is kept and unfinished work is removed. It is what makes atomicity and durability real.

## Types of Failure

| Failure | Example | What is lost | How to recover |
|---|---|---|---|
| **Transaction** | Error, deadlock, `ROLLBACK` | Nothing, but it must be undone | Undo from the log |
| **System crash** | Power cut, OS crash | Everything in memory | Redo and undo from the log |
| **Media** | Disk dies, file deleted | Data on the disk | Restore a backup, then replay the log |

## Why Recovery Is Needed

A database changes data in memory first, in the **buffer pool**, and writes it to disk later. This is fast, but it creates two problems in a crash:

- A **committed** change may still be only in memory. It must be **redone**.
- An **uncommitted** change may already be on disk, because memory was full. It must be **undone**.

Two choices decide which of these can happen:

- **Steal**: uncommitted changes may be written to disk. This needs *undo*.
- **No-force**: committed changes do not have to be written at commit. This needs *redo*.

Most databases use **steal + no-force**. It is the fastest in normal work, and it needs both undo and redo.

## The Log

The **log** is a file where every change is recorded in order. New records are only added at the end, which is fast.

| Record | Meaning |
|---|---|
| `<T1, start>` | T1 has started |
| `<T1, A, 100, 50>` | T1 changed A from 100 (old) to 50 (new) |
| `<T1, commit>` | T1 has committed |
| `<T1, abort>` | T1 has been undone |

The **old value** is for undo, and the **new value** is for redo.

## Write-Ahead Logging (WAL)

The rule is in the name: **write the log first**.

1. The log record must reach the disk *before* the changed data page does.
2. All of a transaction's log records, including the commit, must reach the disk *before* the user is told "committed".

![At commit only the log must reach the disk; the data page can wait](https://img.nextleet.com/dbms/recovery/at-commit-only-the-log-must-reach-the-disk.svg)

Why is this faster than writing the data? The log is one small write at the end of one file. The changed pages may be spread all over the disk.

To go even faster, **group commit** sends the logs of several transactions to disk in one write.

## Undo and Redo

- **Undo**: read the log *backwards* and put the old values back.
- **Redo**: read the log *forwards* and apply the new values again.

Both must be **idempotent**, meaning that doing them twice gives the same result as once. The server can crash again *during* recovery.

### Example

| # | Log record |
|---|---|
| 1 | `<T1, start>` |
| 2 | `<T1, A, 100, 50>` |
| 3 | `<T2, start>` |
| 4 | `<T2, B, 200, 300>` |
| 5 | `<T1, commit>` |
| | **Crash** |

- T1 has a commit record, so redo it: A = 50.
- T2 has no commit record, so undo it: B = 200.

## Checkpoints

Without a limit, recovery would have to read the log from the first day. A **checkpoint** marks a point from which recovery can start.

In the simple version, the database pauses, writes all changed pages to disk, and adds a `<checkpoint>` record. Everything before it is safely on disk.

![Four transactions around a checkpoint and a crash](https://img.nextleet.com/dbms/recovery/four-transactions-around-a-checkpoint-and-a.svg)

| Transaction | What happened | Action |
|---|---|---|
| T1 | Committed before the checkpoint | Nothing |
| T2 | Committed after the checkpoint | Redo |
| T3 | Not committed at the crash | Undo |

If T3 started before the checkpoint, undo has to read further back than the checkpoint, to the point where T3 began.

Pausing the database is not acceptable in practice. A **fuzzy checkpoint** lets work continue. It only records which transactions are active and which pages are not saved yet.

## ARIES

**ARIES** is the recovery method that many databases are based on, including SQL Server and Db2. It runs in three phases.

![The three phases of ARIES](https://img.nextleet.com/dbms/recovery/the-three-phases-of-aries.svg)

1. **Analysis**: read from the last checkpoint. Find the transactions that were running, and the pages that may not be on disk.
2. **Redo**: repeat *every* change that is missing on disk, including those of uncommitted transactions. This is called **repeating history**. It brings the database back to the exact moment of the crash.
3. **Undo**: undo the transactions that did not commit, from newest change to oldest.

How does it know whether a change is already on disk? Every log record has a number, the **LSN** (Log Sequence Number). Each page stores the LSN of its last change. If the page's LSN is equal or larger, the change is already there and is skipped.

During undo, ARIES also logs each step in a **compensation log record**. If the server crashes again, it does not undo the same thing twice.

**A common mix-up**: the simple method redoes *only committed* transactions. ARIES redoes *everything*, then undoes the uncommitted ones.

## Deferred and Immediate Update

These are older names that exams still use:

| | Deferred update | Immediate update |
|---|---|---|
| Data on disk is changed | Only after commit | Any time, once the log is written |
| Needs undo | No | Yes |
| Needs redo | Yes | Yes, if the pages are not forced to disk at commit |

**Shadow paging** is another old idea. Changes go to new copies of the pages, and at commit one pointer switches to the new copies. It needs no undo or redo, but it scatters the data on disk.

## Backups

The log cannot help if the disk itself is gone. For that you need backups on another machine.

- **Full backup**: everything.
- **Incremental backup**: only what changed since the last backup.
- **Point-in-time recovery**: restore a full backup, then replay the log up to a chosen moment, such as one minute before someone deleted a table.

A **replica is not a backup**. If someone runs `DROP TABLE`, the replica drops it too.

## Interview Questions

<details>
<summary>What is write-ahead logging, and why is it used?</summary>

Every change is written to the log on disk before the changed data page is. After a crash, the log has everything needed to redo or undo. It is also fast, because a commit needs only one small sequential write.

</details>

<details>
<summary>What is a checkpoint?</summary>

A point in the log that tells recovery where to start. Changes before it are already on disk, or listed as not saved. More frequent checkpoints make recovery faster but add disk writes during normal work.

</details>

<details>
<summary>The server crashes right after COMMIT returned. Is the data safe?</summary>

Yes, with normal settings. The commit returned only after the log reached the disk, so recovery redoes the change. It is not safe if someone turned this off for speed, for example `synchronous_commit = off` in PostgreSQL or `innodb_flush_log_at_trx_commit = 0` or `2` in MySQL.

</details>

<details>
<summary>Why does ARIES redo uncommitted changes, only to undo them later?</summary>

It brings the pages to the exact state at the crash, so undo works on a known state. This is simpler and allows row-level locking, where one page holds changes from both committed and uncommitted transactions.

</details>

<details>
<summary>Someone deleted a table by mistake at 3 PM. How do you get it back?</summary>

Restore the latest full backup on another server, replay the log to just before 3 PM, and copy the table back. This is point-in-time recovery, and it works only if you keep both backups and logs.

</details>

## Quick Revision

- Redo keeps committed work, and undo removes unfinished work.
- WAL: the log goes to disk before the data.
- A checkpoint limits how much log must be read.
- ARIES = analysis, redo (everything), undo (uncommitted).
- Steal needs undo. No-force needs redo.
