---
id: 6b30c0de0000000000000306
number: 6
title: Classic Synchronization Problems
description: "Producer-consumer, readers-writers and dining philosophers, with code that you can run."
---

Three problems come up again and again. Each one stands for a situation in real programs.

## Producer-Consumer

**Producers** put items in a buffer, and **consumers** take them out. The buffer has a limited size.

- If it is full, producers must wait.
- If it is empty, consumers must wait.
- Two threads must not change it at the same time.

You see it everywhere: requests in a web server, print jobs, message queues.

### With semaphores

Use three: `empty = N` (free places), `full = 0` (items) and `mutex = 1`.

```
producer                    consumer

wait(empty)                 wait(full)
wait(mutex)                 wait(mutex)
  add an item                 take an item
signal(mutex)               signal(mutex)
signal(full)                signal(empty)
```

**The order of the two waits matters.** If the producer takes `mutex` first and the buffer is full, it sleeps with the mutex in its hand. No consumer can enter to make a place, so everybody waits forever: a [deadlock](/learn/operating-systems/deadlocks).

### With a condition variable

This is what you would write in an interview:

```cpp
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>

class Buffer {
	std::queue<int> items;
	size_t capacity;
	std::mutex lock;
	std::condition_variable notFull, notEmpty;

public:
	Buffer(size_t capacity) : capacity(capacity) {}

	void put(int item) {
		std::unique_lock<std::mutex> guard(lock);
		while (items.size() == capacity) notFull.wait(guard);
		items.push(item);
		notEmpty.notify_one();
	}

	int take() {
		std::unique_lock<std::mutex> guard(lock);
		while (items.empty()) notEmpty.wait(guard);
		int item = items.front();
		items.pop();
		notFull.notify_one();
		return item;
	}
};

int main() {
	Buffer buffer(3);
	int sum = 0;

	std::thread producer([&] {
		for (int i = 1; i <= 100; i++) buffer.put(i);
	});
	std::thread consumer([&] {
		for (int i = 1; i <= 100; i++) sum += buffer.take();
	});
	producer.join();
	consumer.join();
	std::cout << sum << std::endl;
}
```

```
5050
```

1 + 2 + ... + 100 = 5050, so no item was lost or taken twice.

## Readers-Writers

Many threads read the data, and a few change it.

- Many **readers** can read together, because nothing changes.
- A **writer** must be alone.

A normal mutex would make readers wait for each other for no reason. A **read-write lock** solves this:

```cpp
#include <iostream>
#include <mutex>
#include <shared_mutex>
#include <thread>
#include <vector>

int value = 0;
std::shared_mutex lock;

int readValue() {
	std::shared_lock<std::shared_mutex> guard(lock); // many at a time
	return value;
}

void writeValue(int next) {
	std::unique_lock<std::shared_mutex> guard(lock); // alone
	value = next;
}

int main() {
	std::thread writer([] {
		for (int i = 1; i <= 1000; i++) writeValue(i);
	});
	std::vector<std::thread> readers;
	for (int i = 0; i < 4; i++)
		readers.emplace_back([] {
			for (int j = 0; j < 1000; j++) readValue();
		});

	writer.join();
	for (auto& reader : readers) reader.join();
	std::cout << readValue() << std::endl;
}
```

```
1000
```

Who goes first?

| Rule | Problem |
|---|---|
| Readers first | If readers keep coming, a writer starves |
| Writers first | If writers keep coming, readers starve |
| In order of arrival | Fair, a little slower |

Use it when there are many more reads than writes, such as a cache or settings. For very short work, a simple mutex is often faster.

## Dining Philosophers

Five philosophers sit at a round table. There is one fork between each two, so five forks. To eat, a philosopher needs **both** forks next to them.

If everybody takes the left fork at the same moment, everybody has one fork and waits for the other. Nobody can ever eat.

### Solutions

1. **Give the forks an order.** Always take the lower number first. The last philosopher then takes them the other way round, so there is no circle.
2. **Let only four sit down.** Then at least one can get two forks. Use a semaphore with 4.
3. **Take both forks or none.**

The first one, in code:

```cpp
#include <algorithm>
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>

const int COUNT = 5;
std::mutex forks[COUNT];
int meals[COUNT] = {};

void eat(int id) {
	int left = id, right = (id + 1) % COUNT;
	int first = std::min(left, right), second = std::max(left, right);

	for (int i = 0; i < 1000; i++) {
		std::lock_guard<std::mutex> a(forks[first]);
		std::lock_guard<std::mutex> b(forks[second]);
		meals[id]++;
	}
}

int main() {
	std::vector<std::thread> philosophers;
	for (int id = 0; id < COUNT; id++) philosophers.emplace_back(eat, id);
	for (auto& philosopher : philosophers) philosopher.join();
	for (int count : meals) std::cout << count << " ";
	std::cout << std::endl;
}
```

```
1000 1000 1000 1000 1000
```

In real programs the forks are locks, bank accounts or database rows. The most used fix is the same: **always lock in the same order**.

For the third solution, C++ has `std::scoped_lock(a, b)`, which takes both locks without a deadlock.

## Print in Order

**Interview favourite**: two threads print the numbers 1 to 10 in turns.

```cpp
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <thread>

std::mutex lock;
std::condition_variable changed;
int next = 1;

void print(int remainder) {
	while (true) {
		std::unique_lock<std::mutex> guard(lock);
		changed.wait(guard, [&] { return next > 10 || next % 2 == remainder; });
		if (next > 10) return;
		std::cout << next++ << " ";
		changed.notify_all();
	}
}

int main() {
	std::thread odd(print, 1), even(print, 0);
	odd.join();
	even.join();
	std::cout << std::endl;
}
```

```
1 2 3 4 5 6 7 8 9 10
```

`wait` with a condition is a short way to write the `while` loop.

## Interview Questions

<details>
<summary>In producer-consumer, why do you wait for empty before mutex?</summary>

If you take the mutex first and the buffer is full, you sleep while you hold the mutex. No consumer can enter to take an item, so nobody can continue.

</details>

<details>
<summary>Why are two semaphores needed, and not only a mutex?</summary>

The mutex only stops two threads from changing the buffer together. The semaphores count the free places and the items, so that threads can sleep when the buffer is full or empty.

</details>

<details>
<summary>When is a read-write lock a bad choice?</summary>

When there are many writes, or when the locked work is very short. It has more to do than a simple mutex, so it can be slower.

</details>

<details>
<summary>How do you prevent the deadlock of the dining philosophers?</summary>

Always take the lower-numbered fork first, let at most four sit down, or take both forks in one step.

</details>

<details>
<summary>What is the sleeping barber problem?</summary>

A barber sleeps when there are no customers. A customer wakes the barber, waits in one of N chairs, or leaves if all are taken. It is producer-consumer again, but the producer leaves when the buffer is full. A server that refuses requests when its queue is full does the same.

</details>
