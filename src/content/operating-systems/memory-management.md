---
id: 6b30c0de0000000000000308
number: 8
title: Memory Management
description: "Fragmentation, first fit and best fit, paging, the TLB and segmentation."
---

Many processes share one RAM. The OS decides who gets which part, and stops them from touching each other's memory.

## Logical and Physical Addresses

- A **logical** (or virtual) address is what the program uses.
- A **physical** address is the real place in RAM.

The **MMU** (memory management unit), a part of the CPU, translates one into the other for every memory access. So two programs can both use address 1000, and they get different places in RAM.

## One Block per Process

The oldest idea is to give each process one connected block of memory.

- **Fixed partitions**: the memory is cut into parts of a fixed size.
- **Variable partitions**: each process gets exactly what it needs.

### Which hole to use?

A process needs 212 KB. The free holes, in order, are 100, 500, 200, 300 and 600 KB.

| Method | Rule | Takes |
|---|---|---|
| First fit | The first hole that is large enough | 500 |
| Best fit | The smallest hole that is large enough | 300 |
| Worst fit | The largest hole | 600 |

First fit is fast and usually good. Best fit sounds clever, but it leaves many tiny holes that nobody can use.

### Fragmentation

| | Internal | External |
|---|---|---|
| Where the waste is | *Inside* a block that somebody has | *Between* the blocks |
| Why | The block is larger than needed | The free memory is in many small pieces |
| Happens with | Fixed sizes, paging | Variable sizes, segmentation |
| Fix | Smaller blocks | Move everything together (**compaction**), or paging |

## Paging

Paging solves external fragmentation. Cut everything into pieces of the same size, usually 4 KB:

- **Pages**: the pieces of the process's memory.
- **Frames**: the pieces of RAM.

Any page fits in any frame, so a process does not need to be in one place. The **page table** says which page is in which frame.

### Translate an address

An address has two parts: the page number and the **offset** inside the page.

**Example**: the page size is 4 KB (4096 bytes). Page 2 is in frame 5. Where is logical address 8300?

```
page     = 8300 / 4096   = 2
offset   = 8300 mod 4096 = 108
physical = 5 × 4096 + 108 = 20588
```

The offset never changes. Only the page number becomes a frame number.

### Size of the page table

With 32-bit addresses and 4 KB pages:

- The offset needs 12 bits, because 2¹² = 4096.
- 20 bits are left for the page number, so there are 2²⁰ = 1048576 pages.
- With 4 bytes for each entry, the table is **4 MB for every process**.

This is a lot, and most of it is empty. Solutions:

- **Multi-level page table**: a table of tables. Parts that are not used do not exist. Linux on 64-bit PCs normally has 4 levels.
- **Inverted page table**: one table for the whole RAM, with one entry per frame. It is small, but searching is slower.

### What is in an entry?

The frame number and some bits: *valid* (is it in RAM?), *dirty* (was it changed?), *referenced* (was it used lately?), and the rights to read, write and execute.

## The TLB

The page table is in RAM. So each memory access would need two: one for the table and one for the data.

The **TLB** (translation lookaside buffer) is a small, very fast cache inside the CPU. It remembers the latest translations.

- **TLB hit**: the frame is known at once.
- **TLB miss**: read the page table, and save the result in the TLB.

### Effective access time

**Example**: the TLB takes 10 ns, the memory takes 100 ns, and 90% are hits. There is one level of page table.

```
hit  = 10 + 100       = 110 ns
miss = 10 + 100 + 100 = 210 ns

average = 0.9 × 110 + 0.1 × 210 = 120 ns
```

Without the TLB it is 200 ns. The TLB works well because programs use the same places again and again (**locality**).

After a [context switch](/learn/operating-systems/processes#context-switch) the old translations are wrong. The CPU clears the TLB, or marks each entry with the process it belongs to.

## Segmentation

Segmentation cuts a program into parts that have a meaning: code, stack, heap. Each has its own size.

The **segment table** has a **base** (where it starts) and a **limit** (how long it is). If the offset is not smaller than the limit, the program is stopped: this is where the name *segmentation fault* comes from.

| | Paging | Segmentation |
|---|---|---|
| Size | Fixed | Different for each |
| The programmer sees it | No | Yes |
| Fragmentation | Internal | External |
| Table has | Frame number | Base and limit |

They can be combined: each segment is cut into pages. Today's systems mostly use only paging.

## Interview Questions

<details>
<summary>What is the difference between internal and external fragmentation?</summary>

Internal: a process has a block that is larger than it needs, and the rest is wasted. External: there is enough free memory, but in pieces that are too small.

</details>

<details>
<summary>Does paging have fragmentation?</summary>

No external fragmentation, because any page fits in any frame. There is a little internal fragmentation in the last page: half a page on average.

</details>

<details>
<summary>What happens if pages are larger?</summary>

The page table is smaller and the TLB covers more memory, so there are fewer misses. But more memory is wasted inside the pages, and reading a page from disk takes longer. Databases often use huge pages of 2 MB.

</details>

<details>
<summary>What is the difference between a TLB miss and a page fault?</summary>

TLB miss: the *translation* is not in the cache, so the CPU reads the page table. This takes nanoseconds. Page fault: the *page itself* is not in RAM, so the OS may have to read it from disk. This is thousands of times slower.

</details>

<details>
<summary>A logical address has 16 bits, and a page is 1 KB. How many pages can a process have?</summary>

1 KB = 2¹⁰, so the offset needs 10 bits. 6 bits are left, so there are 2⁶ = 64 pages.

</details>
