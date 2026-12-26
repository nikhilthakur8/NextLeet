---
id: 6b30c0de000000000000010d
number: 13
title: Storage and Buffer Management
description: "Disks, pages and the buffer pool. Mostly for exams and GATE."
---

Reading from memory takes about 100 nanoseconds. Reading from a hard disk takes several milliseconds, which is tens of thousands of times slower. A database is built around one goal: **touch the disk as little as possible**.

## Storage Levels

| Storage | Time for one read | Keeps data without power |
|---|---|---|
| CPU cache | 1 to 30 ns | No |
| Memory (RAM) | About 100 ns | No |
| SSD | About 100 µs | Yes |
| Hard disk (HDD) | 5 to 15 ms | Yes |

These are rough numbers. What matters is the size of the gaps.

## Inside a Hard Disk

- **Platter**: a round magnetic disk. There are several on one axis.
- **Track**: one circle on a platter.
- **Sector**: a small piece of a track, 512 bytes or 4 KB.
- **Cylinder**: the same track on all platters.
- **Head**: reads and writes. All the heads move together on one arm.

### Time to read a block

**Access time = seek time + rotational delay + transfer time**

- **Seek time**: moving the arm to the track.
- **Rotational delay**: waiting for the sector to come under the head. On average, half a turn.
- **Transfer time**: reading the data.

**Example**: a disk turns at 7,200 RPM, its average seek is 8 ms, and it transfers 100 MB/s. How long does one 4 KB block take?

- One turn = 60,000 ms / 7,200 = 8.33 ms, so half a turn = **4.17 ms**
- Transfer = 4 KB / 100 MB/s = about **0.04 ms**
- Total = 8 + 4.17 + 0.04 = about **12.2 ms**

Almost all of it is waiting, not reading. That is why reading neighbouring blocks (**sequential**) is far faster than jumping around (**random**). SSDs have no moving parts, so the gap is smaller, but sequential is still faster.

## Pages

A database reads and writes whole **pages**, never single rows. A page is 8 KB in PostgreSQL and SQL Server, and 16 KB in InnoDB.

Most databases use a **slotted page**. A header and a small list of slots are at the start, and the rows fill the page from the end. The slot says where each row is, so a row can move inside the page without breaking the indexes that point to it.

## The Buffer Pool

The **buffer pool** is the part of memory where the database keeps pages it has read. It is divided into **frames**, each the size of one page.

![What happens when a query needs a page](https://img.nextleet.com/dbms/storage-and-buffer-management/what-happens-when-a-query-needs-a-page.svg)

Some words you need:

- **Dirty page**: changed in memory but not saved to disk yet.
- **Pin count**: how many operations are using the page now. A pinned page cannot be removed.
- **Hit ratio**: hits divided by all requests. Busy databases usually want above 99%.

A dirty page can be written only after its log records are on disk. This is the write-ahead rule from [Recovery](/learn/dbms/recovery).

## Page Replacement

When the pool is full, which page should go?

| Policy | Removes | Note |
|---|---|---|
| **FIFO** | The page loaded first | Simple, but may remove a popular page |
| **LRU** | The page not used for the longest time | Good in general |
| **Clock** | An older page, chosen with one "used" bit | Cheap version of LRU |
| **MRU** | The page used most recently | Good for repeated full scans |

### Example

There are 3 frames, and the pages come in this order: A, B, C, A, D.

After A, B, C, all the frames are full. A is a hit. D needs a frame:

- **LRU** removes **B**, because A was just used.
- **FIFO** removes **A**, because it was loaded first, although it was just used.

### Sequential flooding

With 3 frames, a query reads pages A, B, C, D again and again. LRU always removes the exact page that is needed next, so *every* read is a miss. MRU does much better here.

This is why real databases do not use plain LRU. InnoDB puts new pages in the middle of its list, not at the front, so one big scan does not push out the popular pages. PostgreSQL uses a type of clock, and gives big scans a small separate area.

## Reading Ahead

If a query reads pages 1, 2 and 3 in order, the database guesses that 4 and 5 are next and loads them early. This is **prefetching**, and it hides the waiting time of the disk.

## Rows or Columns?

| | Row store | Column store |
|---|---|---|
| Keeps together | All columns of a row | All values of a column |
| Good for | Reading or changing whole rows | Adding up one column over many rows |
| Used in | Applications (OLTP) | Analytics (OLAP) |
| Examples | MySQL, PostgreSQL | ClickHouse, BigQuery, Redshift |

For `SELECT AVG(price) FROM orders`, a column store reads only the prices. Similar values next to each other also compress very well.

## Interview Questions

<details>
<summary>Why does a database have its own buffer pool, when the OS already caches files?</summary>

The database knows more. It knows which pages a query needs next, which pages must not be written before the log, and which are only from a big scan. Many databases can skip the OS cache (direct I/O) to avoid storing pages twice. PostgreSQL uses both.

</details>

<details>
<summary>What is a dirty page?</summary>

A page changed in memory whose new version is not on disk yet. It must be written before its frame is reused. If the server crashes first, the log brings back the change.

</details>

<details>
<summary>Why is plain LRU a bad choice for databases?</summary>

One full table scan fills the pool with pages that will not be used again, and it pushes out the popular ones. Repeated scans slightly larger than the pool miss every time.

</details>

<details>
<summary>What is the difference between OLTP and OLAP?</summary>

OLTP handles many small transactions, such as orders and payments, and usually uses a row store. OLAP handles a few heavy queries over large data, such as monthly reports, and usually uses a column store.

</details>

## Quick Revision

- Access time = seek + rotational delay + transfer. Average rotational delay is half a turn.
- Sequential reads are much faster than random reads.
- The database works in pages of 8 or 16 KB.
- The buffer pool saves disk reads. Dirty pages must be written before they are removed.
- LRU suffers from sequential flooding.
