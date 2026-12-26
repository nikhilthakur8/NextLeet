---
id: 6b30c0de000000000000010c
number: 12
title: File Organization and Hashing
description: "How rows are arranged on disk. Mostly for exams and GATE."
---

A table is stored as a file, and a file is a list of **blocks** (also called pages). **File organization** is how the rows are arranged in those blocks. It decides how many blocks must be read to find something.

## Rows in Blocks

The number of rows that fit in one block is the **blocking factor**.

**Example**: a file has 10,000 rows of 100 bytes, and a block is 1,024 bytes.

- Rows per block = ⌊1024 / 100⌋ = **10**, if a row cannot be split across two blocks.
- Blocks needed = ⌈10000 / 10⌉ = **1,000**.

- **Unspanned**: a row must fit fully in one block. Some space is wasted.
- **Spanned**: a row can continue in the next block.

## Heap File

Rows are put wherever there is space, in no order.

- **Insert** is very fast.
- **Search** must read the file from the start: on average half the blocks if the value is unique and exists, and all of them if it does not.

It is good for loading a lot of data, for small tables, and together with indexes. PostgreSQL stores all its tables this way.

## Sequential (Sorted) File

Rows are kept sorted by one column.

- **Search** on that column can use binary search: about log₂(b) block reads for b blocks.
- **Range queries** are fast, because the rows are next to each other.
- **Insert** is slow, because the order must be kept. New rows usually go to **overflow blocks**, and the file is reorganized from time to time.

| Operation | Heap | Sorted | Hash |
|---|---|---|---|
| Insert | Very fast | Slow | Fast |
| Find one value | Slow | Good | Very fast |
| Find a range | Slow | Very fast | Slow |
| Read all rows in order | Needs a sort | Already sorted | Needs a sort |

For the file above with 1,000 blocks, finding one row takes about 500 reads in a heap, about 10 in a sorted file, and about 1 with a hash.

## Hashing

A **hash function** turns the key into a **bucket** number. A bucket is one or more blocks. To find a row, you calculate its bucket and read only that.

When two keys go to the same bucket, it is a **collision**. That is fine until the bucket is full.

## Static Hashing

The number of buckets is fixed. With 4 buckets and h(key) = key mod 4:

![Key 23 goes to bucket 3, because 23 mod 4 = 3](https://img.nextleet.com/dbms/file-organization-and-hashing/key-23-goes-to-bucket-3-because-23-mod-4-3.svg)

It is simple, but a growing table makes long overflow chains, and every search gets slower. Too many buckets at the start waste space. Changing the number of buckets means moving almost every row.

## Extendible Hashing

The number of buckets grows only when needed. A **directory** of pointers sits in front of the buckets, and it uses some bits of the hash value.

- **Global depth**: how many bits the directory uses. It has 2^(global depth) entries.
- **Local depth**: how many bits a bucket really uses.

When a full bucket gets a new key:

- **Local depth < global depth**: split only the bucket, and fix the pointers.
- **Local depth = global depth**: double the directory first, and then split the bucket.

### Example

Each bucket holds 2 keys, and we use the **last** bits of the key. Start with global depth 1.

Insert 4 (100), 6 (110) and 7 (111):

| Last bit | Bucket | Local depth |
|---|---|---|
| 0 | 4, 6 | 1 |
| 1 | 7 | 1 |

Now insert 8 (1000). Its last bit is 0, and that bucket is full. Local depth = global depth, so the directory doubles to 2 bits, and the bucket splits:

| Last two bits | Bucket | Local depth |
|---|---|---|
| 00 | 4, 8 | 2 |
| 10 | 6 | 2 |
| 01 and 11 | 7 | 1 |

Two directory entries point to the bucket with 7, because it has not been split. Only one bucket was reorganized, not the whole file.

Some books use the *first* bits instead of the last. The method is the same.

## Linear Hashing

**Linear hashing** also grows step by step, but it has no directory. It splits the buckets one at a time in a fixed order (0, 1, 2, ...), even if the full bucket is a different one. That bucket uses an overflow block until its turn comes.

| | Static | Extendible | Linear |
|---|---|---|---|
| Buckets | Fixed | Grow on demand | Grow one by one |
| Overflow blocks | Can be long | Rarely needed | Short, temporary |
| Directory | No | Yes, can double | No |

## Hash or B+ Tree?

| | Hash index | B+ tree index |
|---|---|---|
| `id = 5` | About 1 read | 3 or 4 reads |
| `id > 5` | Cannot help | Fast |
| `ORDER BY id` | Cannot help | Already sorted |
| `name LIKE 'Al%'` | Cannot help | Fast, if the text is sorted byte by byte |

The top levels of a B+ tree are normally in memory, so the real difference for `=` is small. This is why B+ trees are the default.

## Interview Questions

<details>
<summary>What is the difference between static and dynamic hashing?</summary>

Static hashing has a fixed number of buckets, so growth causes long overflow chains. Dynamic hashing (extendible or linear) adds buckets as the data grows and moves only a few rows each time.

</details>

<details>
<summary>In extendible hashing, when does the directory double?</summary>

When a full bucket must split and its local depth is equal to the global depth. If the local depth is smaller, there are already spare directory entries for it, and only the bucket splits.

</details>

<details>
<summary>Why can a hash index not answer a range query?</summary>

A hash function scatters the keys. 5 and 6 can be in completely different buckets, so nothing says where the next value is.

</details>

<details>
<summary>What happens if many rows have the same hash key?</summary>

They all go to one bucket, and splitting does not help because their hash is identical. The bucket needs overflow blocks. A hash works best on columns with many different values.

</details>

## Quick Revision

- Blocking factor = rows per block. Blocks = rows / blocking factor, rounded up.
- Heap: fast insert. Sorted: fast range. Hash: fast equality.
- Extendible hashing doubles the directory when local depth = global depth.
- Linear hashing has no directory and splits in order.
