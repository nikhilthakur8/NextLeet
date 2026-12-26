---
id: 6b30c0de0000000000000305
number: 5
title: Synchronization
description: "Race conditions, critical sections, mutexes, semaphores, monitors and atomics."
---

Threads share memory, so they can disturb each other. **Synchronization** makes them take turns.

## Race Condition

A **race condition** means that the result depends on which thread is faster. Two threads add 1 to the same number, 100,000 times each:

```cpp
#include <iostream>
#include <thread>

int counter = 0;

void work() {
	for (int i = 0; i < 100000; i++) counter++;
}

int main() {
	std::thread a(work), b(work);
	a.join();
	b.join();
	std::cout << counter << std::endl;
}
```

You expect 200,000. You often get less, and a different number each time. `counter++` looks like one step, but it is three: read, add, write.

| Thread A | Thread B | counter |
|---|---|---|
| reads 5 | | 5 |
| | reads 5 | 5 |
| writes 6 | | 6 |
| | writes 6 | 6 |

Two threads added 1, but the number grew by only 1.

## Critical Section

The **critical section** is the code that uses the shared data. A correct solution gives three things:

1. **Mutual exclusion**: only one thread is inside at a time.
2. **Progress**: if nobody is inside, somebody who wants to enter can.
3. **Bounded waiting**: nobody waits forever.

## Mutex

A **mutex** is a lock. One thread takes it, and the others wait until it is free.

```cpp
#include <iostream>
#include <mutex>
#include <thread>

int counter = 0;
std::mutex lock;

void work() {
	for (int i = 0; i < 100000; i++) {
		std::lock_guard<std::mutex> guard(lock); // unlocks at the end of the block
		counter++;
	}
}

int main() {
	std::thread a(work), b(work);
	a.join();
	b.join();
	std::cout << counter << std::endl;
}
```

```
200000
```

Now it is always 200,000. A mutex has an **owner**: only the thread that locked it may unlock it. Keep the locked part short, because the others are waiting.

## Semaphore

A **semaphore** is a counter with two operations:

- **wait** (also called P or down): take 1. If the counter is 0, wait.
- **signal** (also called V or up): add 1, and wake somebody who is waiting.

A **counting semaphore** limits how many threads can be somewhere. Here 5 threads want to work, but only 2 may at a time:

```cpp
#include <algorithm>
#include <atomic>
#include <chrono>
#include <iostream>
#include <semaphore>
#include <thread>
#include <vector>

std::counting_semaphore<2> places(2);
std::atomic<int> inside = 0, most = 0;

void work() {
	places.acquire(); // wait
	int now = ++inside;
	int seen = most;
	while (now > seen && !most.compare_exchange_weak(seen, now)) {}
	std::this_thread::sleep_for(std::chrono::milliseconds(50));
	inside--;
	places.release(); // signal
}

int main() {
	std::vector<std::thread> threads;
	for (int i = 0; i < 5; i++) threads.emplace_back(work);
	for (auto& thread : threads) thread.join();
	std::cout << "most at once: " << most << std::endl;
}
```

```
most at once: 2
```

A **binary semaphore** is only 0 or 1. It looks like a mutex, but it has no owner:

| | Mutex | Semaphore |
|---|---|---|
| What it is | A lock | A counter |
| Owner | Yes, only it can unlock | No, any thread can signal |
| How many inside | 1 | Up to N |
| Use it for | Protecting data | Limiting, or telling another thread "it is ready" |

## Condition Variable

A **condition variable** lets a thread sleep until something becomes true. It gives the lock back while it sleeps.

```cpp
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <thread>

std::mutex lock;
std::condition_variable changed;
bool ready = false;

void waiter() {
	std::unique_lock<std::mutex> guard(lock);
	while (!ready) changed.wait(guard);
	std::cout << "data is ready" << std::endl;
}

int main() {
	std::thread thread(waiter);
	{
		std::lock_guard<std::mutex> guard(lock);
		ready = true;
	}
	changed.notify_one();
	thread.join();
}
```

```
data is ready
```

**Use `while`, not `if`.** A thread can wake up for no reason (a *spurious wakeup*), or another thread may have changed the data first. So check again.

A **monitor** puts the data, the lock and the condition variables in one object. Java's `synchronized` with `wait` and `notify` is a monitor.

## Spinlock

A **spinlock** does not sleep. It asks again and again, "is it free now?"

| | Spinlock | Mutex |
|---|---|---|
| While waiting | Uses the CPU | Sleeps |
| Good for | Very short work, on many cores | Everything else |
| On one core | Bad: the owner cannot run while you spin | Fine |

## Atomic Operations

For one number you do not need a lock. The CPU can read, change and write it in one step that nobody can interrupt.

```cpp
#include <atomic>
#include <iostream>
#include <thread>

std::atomic<int> counter = 0;

void work() {
	for (int i = 0; i < 100000; i++) counter++;
}

int main() {
	std::thread a(work), b(work);
	a.join();
	b.join();
	std::cout << counter << std::endl;
}
```

```
200000
```

The main instruction is **compare-and-swap** (CAS): "if the value is still 5, make it 6; if not, tell me". Locks are built from it too.

## Peterson's Solution

This is a solution for two threads that uses only normal variables. Exams still ask for it.

```
flag[me] = true          // I want to enter
turn = other             // but you can go first
while (flag[other] and turn == other) { wait }

    critical section

flag[me] = false
```

It is correct on paper, with all three properties. On a modern CPU it can fail, because the CPU and the compiler may change the order of reads and writes. It needs atomic variables or memory barriers.

## Interview Questions

<details>
<summary>What is the difference between a mutex and a binary semaphore?</summary>

Ownership. Only the thread that locked a mutex may unlock it. Any thread can signal a semaphore, so it can also be used to tell another thread that something is ready.

</details>

<details>
<summary>Why do you check a condition variable in a while loop?</summary>

Because the thread can wake up without a signal, or another thread may have been faster. After waking up, the condition may be false again.

</details>

<details>
<summary>When is a spinlock better than a mutex?</summary>

When there are many cores and the lock is held for less time than two context switches. It is also used in the kernel, in places where code is not allowed to sleep.

</details>

<details>
<summary>Is i++ thread safe?</summary>

No. It is a read, an add and a write. Use an atomic variable or a lock.

</details>

<details>
<summary>What is a reentrant lock?</summary>

A lock that the same thread can take again without blocking itself. It counts, and it is free after the same number of unlocks. `std::recursive_mutex` in C++ and `synchronized` in Java work this way.

</details>

<details>
<summary>What does thread safe mean?</summary>

Code is thread safe if it works correctly when many threads use it at the same time. You can get this with locks or atomics, with data that never changes, or by not sharing data at all.

</details>
