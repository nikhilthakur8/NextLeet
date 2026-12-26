---
id: 6b30c0de000000000000030c
number: 12
title: OS Interview Revision
description: "The differences, formulas and Linux commands to read the evening before an interview."
---

Read this the day before. Every topic has a link to its chapter.

## The Most Asked Differences

| Question | Short answer |
|---|---|
| Process and [thread](/learn/operating-systems/threads) | A process has its own memory. Threads share it |
| Program and [process](/learn/operating-systems/processes) | A file on disk, and that file while it runs |
| Mutex and [semaphore](/learn/operating-systems/synchronization#semaphore) | A lock with an owner, and a counter without one |
| Paging and [segmentation](/learn/operating-systems/memory-management#segmentation) | Fixed pieces, and pieces with a meaning |
| Internal and external [fragmentation](/learn/operating-systems/memory-management#fragmentation) | Waste inside a block, and waste between blocks |
| TLB miss and [page fault](/learn/operating-systems/virtual-memory#demand-paging) | The translation is missing, and the page is missing |
| [Deadlock and starvation](/learn/operating-systems/deadlocks#deadlock-livelock-and-starvation) | Everybody waits forever, and one waits forever |
| Hard and soft [link](/learn/operating-systems/file-systems#hard-and-soft-links) | A second name, and a path |
| Mode switch and [context switch](/learn/operating-systems/processes#context-switch) | Into the kernel and back, and to another process |
| Preemptive and non-preemptive | The OS can take the CPU, or must wait |
| Concurrency and [parallelism](/learn/operating-systems/threads#concurrency-and-parallelism) | In turns, and at the same moment |

## Formulas

| What | Formula |
|---|---|
| Turnaround time | finish − arrival |
| Waiting time | turnaround − burst |
| Response time | first run − arrival |
| Processes after n forks | 2ⁿ |
| Page number, offset | address / page size, address mod page size |
| Entries in a page table | 2^(address bits − offset bits) |
| Access time with a TLB | h × (t + m) + (1 − h) × (t + 2m) |
| Access time with page faults | (1 − p) × m + p × fault time |
| No deadlock possible | copies ≥ n × (m − 1) + 1 |
| Speedup (Amdahl) | 1 / (S + (1 − S) / N) |

In the TLB formula, `h` is the hit ratio, `t` the TLB time and `m` the memory time.

## Which Algorithm?

| Goal | Answer |
|---|---|
| Lowest average waiting time | SJF, or SRTF with preemption |
| Quick response for users | Round Robin or MLFQ |
| No starvation | FCFS, Round Robin, or priority with aging |
| Fewest page faults | Optimal, but it needs the future |
| Good page replacement in practice | Clock, which is close to LRU |
| Prevent deadlocks in code | Always lock in the same order |

## Linux Commands

Interviewers for backend roles ask how you would look at a slow server.

| Command | Shows |
|---|---|
| `top`, `htop` | CPU and memory of each process |
| `ps aux` | All processes |
| `kill PID` | Asks a process to end (SIGTERM) |
| `kill -9 PID` | Ends it at once (SIGKILL). It cannot clean up |
| `free -h` | Memory. Look at *available*, not *free* |
| `vmstat 1` | Swapping (`si`, `so`) and context switches (`cs`) |
| `iostat -x 1` | How busy the disks are |
| `df -h`, `df -i` | Free disk space, free inodes |
| `lsof -p PID` | Open files of a process |
| `lsof -i :3000` | Who uses port 3000 |
| `strace -p PID` | The system calls of a process |

### The server is slow. What do you do?

1. Run `top`. Is the CPU full, or is it waiting for the disk (`wa`)?
2. Check the memory with `free -h`. Is it swapping?
3. Check the disk with `iostat` and `df`.
4. Find the process, and look at its logs and system calls.
5. Ask what changed: a deployment, or more users?

**Load average** is the average number of processes that run or want to run. On Linux it also counts those that wait for the disk. A load of 4 is fine with 8 cores, and too much with 2.

## Interview Questions

<details>
<summary>What happens when you double-click a program?</summary>

The OS creates a process with its own address space and PCB, and connects the program file to its memory. Few pages are loaded at first. The process becomes ready, the scheduler runs it, and page faults bring in the code as it is needed.

</details>

<details>
<summary>What is the difference between SIGTERM and SIGKILL?</summary>

SIGTERM asks the process to end, so it can save its work and close connections. SIGKILL ends it at once, and the process cannot catch it. Try SIGTERM first.

</details>

<details>
<summary>Free memory on Linux is almost 0. Is this a problem?</summary>

Usually not. Linux uses free memory as a cache for files, and gives it back when a program needs it. Look at *available*.

</details>

<details>
<summary>What is the OOM killer?</summary>

When Linux has no memory left, it ends a process to save the system, usually one that uses a lot of memory. If your program disappears without an error, check `dmesg`.

</details>

<details>
<summary>How is a container different from a virtual machine?</summary>

A virtual machine has its own kernel, so it is larger and slower to start. Containers share the kernel of the host. They are normal processes, with *namespaces* that limit what they see and *cgroups* that limit how much CPU and memory they use.

</details>

<details>
<summary>What is the difference between 32-bit and 64-bit?</summary>

The size of an address. A 32-bit process can use at most 4 GB (2³² bytes). A 64-bit one can use far more, and its registers hold larger numbers.

</details>
