---
id: 6b30c0de0000000000000309
number: 9
title: Virtual Memory
description: "Demand paging, page faults, FIFO, LRU and Optimal replacement, and thrashing."
---

With **virtual memory**, a program does not have to be completely in RAM. Only the pages it uses now are there. The rest stay on disk.

- A program can be larger than the RAM.
- More programs fit in memory.
- Programs start faster, because not everything is loaded.

## Demand Paging

A page is loaded only when somebody uses it for the first time. If it is not in RAM, there is a **page fault**:

1. The CPU finds that the page is not valid, and calls the kernel.
2. The kernel checks if the address is allowed. If not, the program ends with a *segmentation fault*.
3. It looks for a free frame. If there is none, it chooses a page to remove. If that page was changed (**dirty**), it is written to disk first.
4. It reads the needed page from disk. The process waits, and another one runs.
5. It updates the page table and runs the same instruction again.

A **major** fault needs the disk. A **minor** fault does not: the page is already in RAM, for example because another process uses the same library.

### How expensive is it?

Memory takes 100 ns, and a page fault takes 8 ms (8,000,000 ns). If only **1 of 1,000** accesses is a fault:

```
average = 0.999 × 100 + 0.001 × 8,000,000 ≈ 8100 ns
```

This is about 81 times slower than without faults. So faults must be very rare.

## Page Replacement

All frames are full, and a new page must come in. Which one do we remove? The examples have **3 frames** and use the pages 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5.

### FIFO

Remove the page that came in first.

| Page | In memory |  | Removed |
|---|---|---|---|
| 1 | 1 | Fault |  |
| 2 | 1 2 | Fault |  |
| 3 | 1 2 3 | Fault |  |
| 4 | 4 2 3 | Fault | 1 |
| 1 | 4 1 3 | Fault | 2 |
| 2 | 4 1 2 | Fault | 3 |
| 5 | 5 1 2 | Fault | 4 |
| 1 | 5 1 2 |  |  |
| 2 | 5 1 2 |  |  |
| 3 | 5 3 2 | Fault | 1 |
| 4 | 5 3 4 | Fault | 2 |
| 5 | 5 3 4 |  |  |

**9 page faults.**

It is simple, but it may remove a page that is used all the time.

### Belady's anomaly

More frames should mean fewer faults. With FIFO this is not always true. The same pages with **4** frames give **10** faults, and with 3 frames only **9**!

LRU and Optimal never do this.

### Optimal

Remove the page that will not be used for the longest time.

| Page | In memory |  | Removed |
|---|---|---|---|
| 1 | 1 | Fault |  |
| 2 | 1 2 | Fault |  |
| 3 | 1 2 3 | Fault |  |
| 4 | 1 2 4 | Fault | 3 |
| 1 | 1 2 4 |  |  |
| 2 | 1 2 4 |  |  |
| 5 | 1 2 5 | Fault | 4 |
| 1 | 1 2 5 |  |  |
| 2 | 1 2 5 |  |  |
| 3 | 3 2 5 | Fault | 1 |
| 4 | 4 2 5 | Fault | 3 |
| 5 | 4 2 5 |  |  |

**7 page faults.**

Nothing can be better, but you must know the future. It is used only to compare the others with it.

### LRU

**Least recently used**: remove the page that has not been used for the longest time. The past is a good guess for the future.

| Page | In memory |  | Removed |
|---|---|---|---|
| 1 | 1 | Fault |  |
| 2 | 1 2 | Fault |  |
| 3 | 1 2 3 | Fault |  |
| 4 | 4 2 3 | Fault | 1 |
| 1 | 4 1 3 | Fault | 2 |
| 2 | 4 1 2 | Fault | 3 |
| 5 | 5 1 2 | Fault | 4 |
| 1 | 5 1 2 |  |  |
| 2 | 5 1 2 |  |  |
| 3 | 3 1 2 | Fault | 5 |
| 4 | 3 4 2 | Fault | 1 |
| 5 | 3 4 5 | Fault | 2 |

**10 page faults.**

Here LRU is worse than FIFO, because this list was made to show Belady's anomaly. With this more normal list, 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1, and 3 frames:

| FIFO | LRU | Optimal |
|---|---|---|
| 15 | 12 | 9 |

### Clock (second chance)

Exact LRU is too slow for an OS, because it would have to write down every memory access. **Clock** is close to it and cheap:

- The CPU sets a bit to 1 when a page is used.
- A hand goes around the frames. If the bit is 1, set it to 0 and go on (a second chance). If it is 0, remove the page.

### Write an LRU cache

This is one of the most asked coding questions. Use a list for the order and a hash map to find an item, so both operations are O(1):

```cpp
#include <iostream>
#include <list>
#include <unordered_map>

class LRUCache {
	size_t capacity;
	std::list<std::pair<int, int>> items; // the newest is at the front
	std::unordered_map<int, std::list<std::pair<int, int>>::iterator> places;

public:
	LRUCache(size_t capacity) : capacity(capacity) {}

	int get(int key) {
		auto place = places.find(key);
		if (place == places.end()) return -1;
		items.splice(items.begin(), items, place->second); // move to the front
		return place->second->second;
	}

	void put(int key, int value) {
		if (get(key) != -1) {
			items.front().second = value;
			return;
		}
		if (items.size() == capacity) {
			places.erase(items.back().first);
			items.pop_back();
		}
		items.emplace_front(key, value);
		places[key] = items.begin();
	}
};

int main() {
	LRUCache cache(2);
	cache.put(1, 10);
	cache.put(2, 20);
	std::cout << cache.get(1) << std::endl;
	cache.put(3, 30); // removes 2
	std::cout << cache.get(2) << std::endl;
}
```

```
10
-1
```

It returns -1 when a key is not there, so the values must not be negative.

## Thrashing

If there are too many processes, none has enough frames. Each one faults, takes a frame from another, and that one faults too. The computer only moves pages, and does almost no work. This is **thrashing**.

It gets worse on its own: the CPU has nothing to do, so an old OS would start *more* processes.

Fixes:

- Run fewer processes, or add RAM.
- Give each process enough frames for its **working set**: the pages it used in the last short time.
- Watch the **page fault rate**. If it is high, give the process more frames.

## Copy-on-write and Shared Pages

Two processes can have the same frame in their page tables. A shared library is in RAM only once. After [`fork`](/learn/operating-systems/processes#copy-on-write), parent and child share all their pages until one of them writes.

## Interview Questions

<details>
<summary>What is virtual memory?</summary>

Each process gets its own large address space. The OS and the MMU connect its pages to frames in RAM when they are needed, and keep the rest on disk.

</details>

<details>
<summary>What happens on a page fault?</summary>

The kernel checks the address, finds a free frame or removes a page (writing it to disk if it is dirty), reads the needed page, updates the page table, and runs the instruction again.

</details>

<details>
<summary>What is Belady's anomaly?</summary>

With FIFO, more frames can cause more page faults. LRU and Optimal do not have this problem, because the pages in memory with n frames are always part of those with n + 1.

</details>

<details>
<summary>What is thrashing, and how do you stop it?</summary>

The system spends most of its time moving pages between RAM and disk. Run fewer processes, add memory, or give each process enough frames for its working set.

</details>

<details>
<summary>What is the difference between swapping and paging?</summary>

Swapping moves a whole process out to disk and back. Paging moves single pages. Today "swap" usually means the place on disk where the pages go.

</details>

<details>
<summary>What is the difference between a page fault and a segmentation fault?</summary>

A page fault is normal: the address is allowed, but the page is not there yet, so the OS brings it. A segmentation fault means that the address is not allowed, so the program ends.

</details>
