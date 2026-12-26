---
id: 6b30c0de0000000000000304
number: 4
title: CPU Scheduling
description: "FCFS, SJF, SRTF, Round Robin, priority and MLFQ, each worked out step by step."
---

Many processes are ready, but a core can run only one at a time. The **scheduler** chooses which one is next.

## Words to Know

- **Arrival time**: when the process becomes ready.
- **Burst time**: how much CPU time it needs.
- **Turnaround time** = finish time − arrival time.
- **Waiting time** = turnaround time − burst time.
- **Response time** = first time on the CPU − arrival time.
- **Throughput**: how many processes finish per second.

**Preemptive** means that the OS can take the CPU away. **Non-preemptive** means that the process keeps it until it ends or waits for something.

All the examples use the same four processes:

| Process | Arrives | Needs |
|---|---|---|
| P1 | 0 | 6 |
| P2 | 1 | 4 |
| P3 | 2 | 1 |
| P4 | 3 | 3 |

## First Come, First Served

**FCFS** runs them in the order they arrive. It is non-preemptive.

![FCFS: P1 from 0 to 6, P2 from 6 to 10, P3 from 10 to 11, P4 from 11 to 14](https://img.nextleet.com/operating-systems/cpu-scheduling/fcfs.svg)

| Process | Arrives | Needs | Finishes | Turnaround | Waiting | Response |
|---|---|---|---|---|---|---|
| P1 | 0 | 6 | 6 | 6 | 0 | 0 |
| P2 | 1 | 4 | 10 | 9 | 5 | 5 |
| P3 | 2 | 1 | 11 | 9 | 8 | 8 |
| P4 | 3 | 3 | 14 | 11 | 8 | 8 |
| **Average** |  |  |  | **8.75** | **5.25** | **5.25** |

P3 needs only 1 ms, but it waits for the long ones before it. This is the **convoy effect**, like a fast car behind a truck.

## Shortest Job First

**SJF** picks the ready process with the smallest burst. It is non-preemptive.

![SJF: P1 from 0 to 6, P3 from 6 to 7, P4 from 7 to 10, P2 from 10 to 14](https://img.nextleet.com/operating-systems/cpu-scheduling/sjf.svg)

| Process | Arrives | Needs | Finishes | Turnaround | Waiting | Response |
|---|---|---|---|---|---|---|
| P1 | 0 | 6 | 6 | 6 | 0 | 0 |
| P2 | 1 | 4 | 14 | 13 | 9 | 9 |
| P3 | 2 | 1 | 7 | 5 | 4 | 4 |
| P4 | 3 | 3 | 10 | 7 | 4 | 4 |
| **Average** |  |  |  | **7.75** | **4.25** | **4.25** |

P1 still runs first, because at time 0 nobody else is there.

If all the processes arrive together, no other order has a lower average waiting time. There are two problems:

- The OS does not know how long a process will need. It can only guess from the past.
- A long process can wait forever if short ones keep coming. This is **starvation**.

## Shortest Remaining Time First

**SRTF** is SJF with preemption. When a shorter process arrives, it takes the CPU.

![SRTF: P1 from 0 to 1, P2 from 1 to 2, P3 from 2 to 3, P2 from 3 to 6, P4 from 6 to 9, P1 from 9 to 14](https://img.nextleet.com/operating-systems/cpu-scheduling/srtf.svg)

| Process | Arrives | Needs | Finishes | Turnaround | Waiting | Response |
|---|---|---|---|---|---|---|
| P1 | 0 | 6 | 14 | 14 | 8 | 0 |
| P2 | 1 | 4 | 6 | 5 | 1 | 0 |
| P3 | 2 | 1 | 3 | 1 | 0 | 0 |
| P4 | 3 | 3 | 9 | 6 | 3 | 3 |
| **Average** |  |  |  | **6.5** | **3** | **0.75** |

At time 1, P2 needs 4 and P1 still needs 5, so P2 takes over. The average waiting time is the lowest of all, but P1 pays for it.

At time 3, P2 and P4 both need 3 more. We take the one that arrived first. Say this rule aloud in an exam.

## Round Robin

Each process gets a short time, the **quantum**. When it is over, the process goes to the end of the queue. Here the quantum is 2.

![Round Robin with a quantum of 2: P1 from 0 to 2, P2 from 2 to 4, P3 from 4 to 5, P1 from 5 to 7, P4 from 7 to 9, P2 from 9 to 11, P1 from 11 to 13, P4 from 13 to 14](https://img.nextleet.com/operating-systems/cpu-scheduling/rr.svg)

| Process | Arrives | Needs | Finishes | Turnaround | Waiting | Response |
|---|---|---|---|---|---|---|
| P1 | 0 | 6 | 13 | 13 | 7 | 0 |
| P2 | 1 | 4 | 11 | 10 | 6 | 1 |
| P3 | 2 | 1 | 5 | 3 | 2 | 2 |
| P4 | 3 | 3 | 14 | 11 | 8 | 4 |
| **Average** |  |  |  | **9.25** | **5.75** | **1.75** |

If a new process arrives at the moment another one is stopped, we put the new one first in the queue. This is the usual rule.

Look at the response time: nobody waits long for a *first* turn. This is why systems with users like it.

### Choosing the quantum

- **Too small**: most of the time goes to context switches.
- **Too large**: it becomes FCFS.

If a switch costs 1 ms, a quantum of 4 ms wastes 20% of the CPU, and a quantum of 99 ms wastes 1%.

## Priority Scheduling

The process with the highest priority runs first. Here a **smaller number is a higher priority**, and it is non-preemptive. Some books do the opposite, so check the question.

![Priority: P1 from 0 to 6, P2 from 6 to 10, P4 from 10 to 13, P3 from 13 to 14](https://img.nextleet.com/operating-systems/cpu-scheduling/prio.svg)

| Process | Arrives | Needs | Finishes | Turnaround | Waiting | Response |
|---|---|---|---|---|---|---|
| P1 | 0 | 6 | 6 | 6 | 0 | 0 |
| P2 | 1 | 4 | 10 | 9 | 5 | 5 |
| P3 | 2 | 1 | 14 | 12 | 11 | 11 |
| P4 | 3 | 3 | 13 | 10 | 7 | 7 |
| **Average** |  |  |  | **9.25** | **5.75** | **5.75** |

The priorities are P1 = 3, P2 = 1, P3 = 4 and P4 = 2.

A process with a low priority can starve. The fix is **aging**: the longer it waits, the higher its priority becomes.

### Priority inversion

1. A low-priority task L holds a lock.
2. A high-priority task H needs that lock, so it waits.
3. A medium task M needs no lock. It is more important than L, so it takes the CPU.

Now H waits for M, which is less important. This happened on the Mars Pathfinder spacecraft in 1997 and kept restarting its computer. The fix is **priority inheritance**: while L holds the lock, it gets the priority of H.

## Multilevel Feedback Queue

**MLFQ** does not need to know the burst time. It learns from what a process does.

![A process that uses its whole quantum moves down to a lower queue](https://img.nextleet.com/operating-systems/cpu-scheduling/mlfq.svg)

- There are several queues. The top one has the highest priority and the shortest quantum.
- A new process starts at the top.
- If it uses its whole quantum, it moves **down**. It is probably a long calculation.
- If it stops early to wait for input, it **stays**. A user is probably waiting for it.
- From time to time everybody moves back to the top, so that nobody starves.

A **multilevel queue** (without *feedback*) is different: each process stays in its queue forever.

## Compare Them

| | Preemptive | Average wait here | Good | Bad |
|---|---|---|---|---|
| FCFS | No | 5.25 | Simple, no starvation | Convoy effect |
| SJF | No | 4.25 | Low waiting time | Must guess the burst, starvation |
| SRTF | Yes | 3 | Lowest waiting time | The same, and more switches |
| Round Robin | Yes | 5.75 | Quick response, fair | Many switches, longer turnaround |
| Priority | Both | 5.75 | Important work first | Starvation without aging |
| MLFQ | Yes | - | Learns, good for users | Hard to tune |

## Real Systems

- **Linux** used the *Completely Fair Scheduler* for many years: the process that has had the least CPU time runs next. Since kernel 6.6 it uses EEVDF, which also looks at deadlines.
- **Windows** uses priorities with preemption, and raises the priority of the window you are using.
- **Many cores**: each core has its own queue, and the OS moves processes when one core is too busy. It tries to keep a process on the same core, because the cache there is already warm (**processor affinity**).

## Three Schedulers

| Scheduler | Decides | How often |
|---|---|---|
| Long term | Which jobs come into memory | Rarely |
| Medium term | Which processes to move out to disk for a while | Sometimes |
| Short term (CPU) | Which ready process runs next | Many times a second |

The scheduler *chooses*. The **dispatcher** does the switch.

## Interview Questions

<details>
<summary>Which algorithm gives the lowest average waiting time?</summary>

SJF, if all the processes arrive together. If they arrive at different times, SRTF. Neither can be used exactly, because the burst time is not known in advance.

</details>

<details>
<summary>How do you choose the quantum in Round Robin?</summary>

Much larger than the time of a context switch, but short enough that users feel no delay. A common rule is that about 80% of the CPU bursts should be shorter than the quantum.

</details>

<details>
<summary>What is starvation, and how do you prevent it?</summary>

A process is ready but never gets the CPU, because others are always chosen. Aging prevents it.

</details>

<details>
<summary>What is the difference between turnaround time and response time?</summary>

Turnaround is until the process has *finished*. Response is until it runs for the *first time*. A background job needs a good turnaround, and a user needs a good response.

</details>

<details>
<summary>Which algorithm would you use for a desktop, and which for a night job?</summary>

For a desktop, Round Robin or MLFQ, because response time matters. For a night job nobody is waiting, so use FCFS or SJF: there are fewer switches and more jobs finish.

</details>
