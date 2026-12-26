---
id: 6b30c0de000000000000030b
number: 11
title: Disks and I/O
description: "Disk scheduling, interrupts and DMA, blocking and non-blocking I/O, and RAID."
---

The CPU is fast, and everything else is slow. This chapter is about how the OS works with slow devices.

| Read from | Roughly |
|---|---|
| CPU cache | 1 ns |
| RAM | 100 ns |
| SSD | 100,000 ns (0.1 ms) |
| Hard disk | 10,000,000 ns (10 ms) |

## Hard Disk Time

A hard disk has turning plates and an arm that moves. One read takes:

- **Seek time**: the arm moves to the right track. Usually the longest part.
- **Rotational latency**: wait until the data comes under the head. On average, half a turn.
- **Transfer time**: read the data.

**Example**: a disk turns 7200 times a minute. One turn takes 60,000 / 7200 = 8.33 ms, so the average latency is 4.17 ms.

## Disk Scheduling

Many requests are waiting. In which order should the arm visit them? A shorter way means less time.

The tracks are 0 to 199. The head is at **60** and moves towards the higher numbers. The requests are 95, 20, 150, 45, 110, 10, 180.

| Method | Rule |
|---|---|
| FCFS | In the order they came |
| SSTF | The nearest one next |
| SCAN | Go to the end of the disk, then turn around (like a lift) |
| C-SCAN | Go to the end, jump to 0, and go up again |
| LOOK | Like SCAN, but turn around at the last request |
| C-LOOK | Like C-SCAN, but only between the first and last request |

The way of the arm:

| Method | Order | Tracks moved |
|---|---|---|
| FCFS | 60 → 95 → 20 → 150 → 45 → 110 → 10 → 180 | 680 |
| SSTF | 60 → 45 → 20 → 10 → 95 → 110 → 150 → 180 | 220 |
| SCAN | 60 → 95 → 110 → 150 → 180 → 199 → 45 → 20 → 10 | 328 |
| C-SCAN | 60 → 95 → 110 → 150 → 180 → 199 → 0 → 10 → 20 → 45 | 383 |
| LOOK | 60 → 95 → 110 → 150 → 180 → 45 → 20 → 10 | 290 |
| C-LOOK | 60 → 95 → 110 → 150 → 180 → 10 → 20 → 45 | 325 |

- For C-SCAN and C-LOOK, the jump back is counted here. Some books do not count it, so check the question.
- **SSTF** can starve requests that are far away.
- **C-SCAN** gives every track a more equal waiting time than SCAN.

### And SSDs?

An SSD has no moving parts, so every place is equally quick to reach, and this order hardly matters. Linux often uses no reordering for fast SSDs.

An SSD has another problem: it cannot write over old data. It must erase a large block first, and each block can be erased only a limited number of times. The disk spreads the writes over all blocks (**wear leveling**).

## How a Device Talks to the CPU

| Way | How | Cost |
|---|---|---|
| Polling | The CPU asks again and again, "are you ready?" | Wastes CPU |
| Interrupt | The device calls the CPU when it is ready | Good for slow devices |
| DMA | A **DMA controller** copies the data to RAM, with one interrupt at the end | Best for large data |

Without DMA, the CPU itself would copy every byte from the disk.

For very fast devices, polling can be better. A network card with millions of packets a second would cause too many interrupts, so Linux changes to polling when it is busy.

## Blocking and Non-blocking I/O

- **Blocking**: `read` waits until the data is there. The thread sleeps.
- **Non-blocking**: `read` returns at once, and says "nothing yet".
- **Asynchronous**: you ask, continue with other work, and get a message when it is done.

### Thousands of connections

One thread for each connection is too expensive for 10,000 connections. **I/O multiplexing** lets one thread watch all of them:

| Call | Idea |
|---|---|
| `select` | Checks every connection each time. Usually at most 1024 |
| `poll` | The same, without that limit |
| `epoll` (Linux), `kqueue` (Mac) | The kernel returns only the ones that are ready |

`epoll` is why Nginx, Redis and Node.js can serve so many clients with only a few threads.

## Buffering, Caching and Spooling

- **Buffer**: holds data while it moves between a fast and a slow device.
- **Cache**: keeps a copy, to be faster next time.
- **Spooling**: puts jobs in a queue on disk, like documents for a printer.

## RAID

**RAID** uses several disks as one, for speed or safety.

| Level | Idea | Minimum disks | Disks that may fail | Space you can use |
|---|---|---|---|---|
| RAID 0 | Splits the data over all disks | 2 | 0 | 100% |
| RAID 1 | A copy on every disk | 2 | All but one | 50% with 2 disks |
| RAID 5 | Splits the data, with parity | 3 | 1 | All but one disk |
| RAID 6 | The same, with double parity | 4 | 2 | All but two disks |
| RAID 10 | Copies, and then splits | 4 | 1 in each pair | 50% |

**Parity** is the XOR of the other blocks. If one is lost, XOR of the rest gives it back: `A ⊕ B = P`, so `A = P ⊕ B`.

**RAID is not a backup.** If you delete a file, it is deleted on all the disks.

## Interview Questions

<details>
<summary>What is the difference between SCAN and C-SCAN?</summary>

SCAN serves requests in both directions. C-SCAN serves them in only one direction, then goes back to the start. The waiting times are more equal.

</details>

<details>
<summary>What is DMA?</summary>

A controller copies data between a device and RAM without the CPU. The CPU starts it, does other work, and gets one interrupt at the end.

</details>

<details>
<summary>How can Node.js or Redis serve thousands of clients with one main thread?</summary>

They use I/O multiplexing (`epoll`). The thread sleeps until some connections are ready, then serves only those. This works because most connections are waiting most of the time. One long calculation blocks everybody.

</details>

<details>
<summary>What is the difference between non-blocking and asynchronous I/O?</summary>

Non-blocking: the call returns at once, and you must ask again later. Asynchronous: the OS does the whole work, copies the data for you, and tells you when it is done.

</details>

<details>
<summary>Is disk scheduling still useful with SSDs?</summary>

The order by track is not, because nothing moves. The OS can still join small requests that are next to each other, and share the disk fairly between processes.

</details>
