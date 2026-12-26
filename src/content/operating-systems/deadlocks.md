---
id: 6b30c0de0000000000000307
number: 7
title: Deadlocks
description: "The four conditions, prevention, the Banker's algorithm, detection and recovery."
---

A **deadlock** is a group of threads or processes where each one waits for something that another one holds. None of them can ever continue.

![Thread 1 holds lock A and wants lock B, and thread 2 holds lock B and wants lock A](https://img.nextleet.com/operating-systems/deadlocks/two-threads.svg)

It is like two cars that meet on a narrow bridge, and neither wants to go back.

## The Four Conditions

A deadlock needs **all four** (the *Coffman conditions*). Break one, and it cannot happen.

1. **Mutual exclusion**: only one can use the resource at a time.
2. **Hold and wait**: a process holds one resource and waits for another.
3. **No preemption**: nobody can take a resource away.
4. **Circular wait**: P1 waits for P2, P2 waits for P3, and P3 waits for P1.

## Resource Allocation Graph

Draw processes as circles and resources as boxes.

- Resource → process: the process **has** it.
- Process → resource: the process **wants** it.

![A cycle: P1 wants R2, P2 holds it and wants R1, and P1 holds R1](https://img.nextleet.com/operating-systems/deadlocks/resource-graph.svg)

- No cycle: no deadlock.
- A cycle, and each resource has **one** copy: deadlock.
- A cycle, and some resource has **more** copies: maybe.

## Four Ways to Handle It

| Way | Idea | Cost |
|---|---|---|
| Prevention | Make one of the four conditions impossible | Less freedom for the programmer |
| Avoidance | Check every request, and say yes only if it is safe | You must know the maximum needs before |
| Detection and recovery | Let it happen, find it, then fix it | Some work is lost |
| Ignore it | It is rare. Restart the program | A program may hang |

Windows and Linux mostly **ignore** deadlocks between your threads. Databases **detect** them and [roll back one transaction](/learn/dbms/concurrency-control).

## Prevention

| Condition | How to break it | In practice |
|---|---|---|
| Mutual exclusion | Share the resource | Works for read-only data, but not for a printer |
| Hold and wait | Take everything at once, or nothing | Wastes resources, and can starve |
| No preemption | If you cannot get the next lock, release yours and try again | `try_lock` |
| Circular wait | Give all locks an order | **The most used** |

A bank transfer needs two locks. If one thread sends money from A to B and another from B to A, they can block each other. So always lock the smaller id first:

```cpp
#include <iostream>
#include <mutex>
#include <thread>

struct Account {
	int id;
	int balance;
	std::mutex lock;
};

void transfer(Account& from, Account& to, int amount) {
	Account& first = from.id < to.id ? from : to;
	Account& second = from.id < to.id ? to : from;

	std::lock_guard<std::mutex> a(first.lock);
	std::lock_guard<std::mutex> b(second.lock);
	from.balance -= amount;
	to.balance += amount;
}

int main() {
	Account x{1, 1000, {}}, y{2, 1000, {}};
	std::thread a([&] { for (int i = 0; i < 1000; i++) transfer(x, y, 1); });
	std::thread b([&] { for (int i = 0; i < 1000; i++) transfer(y, x, 1); });
	a.join();
	b.join();
	std::cout << x.balance << " " << y.balance << std::endl;
}
```

```
1000 1000
```

## Avoidance: the Banker's Algorithm

A state is **safe** if there is some order in which every process can get its maximum and finish. The Banker's algorithm says yes to a request only if the new state is still safe.

It is like a bank that lends money only if it can still serve all its customers.

### Example

There are three kinds of resources: A = 10, B = 5 and C = 7.

| Process | Has (A B C) | Maximum (A B C) | Still needs (A B C) |
|---|---|---|---|
| P0 | 0 1 0 | 7 5 3 | 7 4 3 |
| P1 | 2 0 0 | 3 2 2 | 1 2 2 |
| P2 | 3 0 2 | 9 0 2 | 6 0 0 |
| P3 | 2 1 1 | 2 2 2 | 0 1 1 |
| P4 | 0 0 2 | 4 3 3 | 4 3 1 |

**Still needs** = maximum − has. The processes hold 7, 2 and 5 together, so **3 3 2** is free.

Now look for a process whose need fits in the free resources. It finishes and gives everything back:

| Step | Can finish | Needs | Free before | Free after |
|---|---|---|---|---|
| 1 | P1 | 1 2 2 | 3 3 2 | 5 3 2 |
| 2 | P3 | 0 1 1 | 5 3 2 | 7 4 3 |
| 3 | P0 | 7 4 3 | 7 4 3 | 7 5 3 |
| 4 | P2 | 6 0 0 | 7 5 3 | 10 5 5 |
| 5 | P4 | 4 3 1 | 10 5 5 | 10 5 7 |

Everybody can finish, so the state is **safe**. The order P1, P3, P0, P2, P4 is a **safe sequence**. There can be more than one.

### When a process asks for more

1. Is the request more than it still needs? Then it is an error.
2. Is it more than what is free? Then wait.
3. Pretend to give it, and run the check above. If the state is safe, give it. If not, wait.

**Unsafe does not mean deadlock.** It means that a deadlock *could* happen.

Real systems rarely use it. A process does not know its maximum need, and the number of processes changes all the time.

## Detection and Recovery

If each resource has one copy, draw a **wait-for graph** with only processes. A cycle means a deadlock.

Then break it:

- **Stop a process.** Choose the one that has done the least work.
- **Take a resource away** and give it to another. The process goes back to an earlier point.
- **Roll back**, as databases do.

Do not always choose the same victim, or it will starve.

## Deadlock, Livelock and Starvation

| | What happens | Fix |
|---|---|---|
| Deadlock | Everybody waits forever | Lock in the same order |
| Livelock | Everybody is busy, but nobody gets further. Two people in a corridor step aside to the same side, again and again | Wait a random time before trying again |
| Starvation | One waits forever, while the others work | Aging, fair locks |

## Interview Questions

<details>
<summary>What are the four conditions for a deadlock?</summary>

Mutual exclusion, hold and wait, no preemption, and circular wait. All four must be true at the same time.

</details>

<details>
<summary>What is the difference between prevention and avoidance?</summary>

Prevention makes one of the four conditions impossible, by design. Avoidance allows all of them but checks each request, and refuses it if the state would become unsafe.

</details>

<details>
<summary>3 processes each need up to 2 copies of a resource. How many copies make a deadlock impossible?</summary>

4. In the worst case each process holds 1 and waits for 1 more, which uses 3. One extra copy lets somebody finish. The rule is `n × (m − 1) + 1`, for `n` processes that need `m` copies each.

</details>

<details>
<summary>How do you find a deadlock in a real program?</summary>

The program hangs and uses no CPU. Print the stack of every thread (`jstack` in Java, `gdb` for C++) and look for threads that wait for each other's locks. Java even writes "Found one Java-level deadlock".

</details>

<details>
<summary>Can one thread alone cause a deadlock?</summary>

Yes. If it locks the same normal mutex twice, it waits for itself. A reentrant lock avoids this.

</details>
