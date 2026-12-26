---
id: 6b30c0de0000000000000303
number: 3
title: Threads
description: "Processes vs threads, what threads share, user and kernel threads, and thread pools."
---

A **thread** is one line of work inside a process. Every process has at least one. With more, it can do several things at once: a browser can download a file while you scroll.

## Process and Thread

Threads of one process share its memory. Each one has only a few things of its own:

| Shared by all threads | Each thread has its own |
|---|---|
| Code | Stack |
| Global variables and heap | Registers and program counter |
| Open files | Thread id |

| | Process | Thread |
|---|---|---|
| Memory | Its own | Shared with the other threads |
| Creating one | Slow | Fast |
| Switching | Slower, the memory changes too | Faster |
| Talking to each other | Needs IPC | Reads the same variables |
| One crashes | The others continue | The whole process ends |
| Main danger | Cost | [Race conditions](/learn/operating-systems/synchronization) |

## Creating Threads

```cpp
#include <iostream>
#include <thread>
#include <vector>

void add(const std::vector<int>& numbers, size_t from, size_t to, long& result) {
	for (size_t i = from; i < to; i++) result += numbers[i];
}

int main() {
	std::vector<int> numbers(1000, 2);
	long first = 0, second = 0;

	std::thread a(add, std::cref(numbers), 0, 500, std::ref(first));
	std::thread b(add, std::cref(numbers), 500, 1000, std::ref(second));
	a.join(); // wait until the thread ends
	b.join();

	std::cout << first + second << std::endl;
}
```

```
2000
```

Both threads read the same `numbers`, with no copy. Each one writes to its own result, so they do not disturb each other.

## Concurrency and Parallelism

- **Concurrency**: many tasks make progress in the same period. One core can do this by switching.
- **Parallelism**: many tasks run at the same moment. This needs more than one core.

One cook who makes two dishes in turns is concurrent. Two cooks are parallel.

### How much faster?

Some of the work can never be split. **Amdahl's law** gives the limit:

```
speedup = 1 / (S + (1 - S) / N)

S = the part that must run alone, N = number of cores
```

If 10% must run alone, then 4 cores give a speedup of 3.08, and 16 cores give 6.4. Even with endless cores it stays below 10.

## User and Kernel Threads

| | User threads | Kernel threads |
|---|---|---|
| Managed by | A library in your program | The kernel |
| Creating and switching | Very fast | Slower, needs the kernel |
| Use many cores | Not on their own | Yes |
| One waits for the disk | It can block all of them | Only that one waits |

They can be connected in three ways:

| Model | Meaning | Example |
|---|---|---|
| Many to one | All user threads on one kernel thread | Old "green threads" |
| One to one | Each user thread has a kernel thread | Linux and Windows threads |
| Many to many | Many user threads on a few kernel threads | Goroutines in Go, virtual threads in Java |

## Thread Pool

Creating a thread for every request is slow, and 10,000 threads need a lot of memory. A **thread pool** creates a few threads once. They take tasks from a queue, one after another.

How many threads?

- **Work that only calculates**: about as many as there are cores. More would only add switches.
- **Work that mostly waits** (network, disk): more than the cores, because most of them are asleep.

## Interview Questions

<details>
<summary>What do threads of one process share, and what is private?</summary>

They share code, global variables, the heap and open files. Each has its own stack, registers and program counter.

</details>

<details>
<summary>Why is switching between threads faster than between processes?</summary>

Threads of one process use the same memory, so the page tables do not change, and the TLB and much of the cache stay useful.

</details>

<details>
<summary>When would you use processes and not threads?</summary>

When one part must not break the others, or for security. Chrome runs websites in separate processes, so a crash in one does not close the rest.

</details>

<details>
<summary>Can one thread read the stack of another?</summary>

Yes, if it has a pointer to it, because they share the same memory. "Private" means that each thread has its own stack, not that the hardware protects it.

</details>

<details>
<summary>Do more threads always make a program faster?</summary>

No. If the work only calculates, more threads than cores add switches. Locks make threads wait for each other, and the part that cannot be split sets the limit (Amdahl's law).

</details>
