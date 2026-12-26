---
id: 6b30c0de0000000000000302
number: 2
title: Processes
description: "Process memory, states, the PCB, context switches, fork and exec, zombies and IPC."
---

A **program** is a file on the disk. A **process** is that program while it runs. Open the same program twice, and you have two processes.

## Process Memory

Every process has its own memory, and no other process can see it.

![The memory of a process: the stack at the top grows down, and the heap below it grows up](https://img.nextleet.com/operating-systems/processes/memory.svg)

| | Stack | Heap |
|---|---|---|
| Holds | Local variables, return addresses | Objects from `new` or `malloc` |
| Freed | When the function returns | By you, or by a garbage collector |
| Speed | Very fast | Slower |
| Size | Small (often 8 MB on Linux) | Large |
| Typical error | Stack overflow | Memory leak |

## Process States

![The five states of a process: New, Ready, Running, Waiting and Terminated](https://img.nextleet.com/operating-systems/processes/states.svg)

- **Ready**: it can run, and waits for the CPU.
- **Running**: it is on the CPU.
- **Waiting** (or blocked): it waits for something else, like the disk.

A process never goes from Waiting straight to Running. It goes to Ready first and waits for its turn.

## Process Control Block

The kernel keeps one **PCB** for each process. On Linux it is called `task_struct`. It holds everything needed to stop a process and continue it later:

- Process id, parent id and state
- The saved CPU registers, with the **program counter** (the next instruction)
- Priority and used CPU time
- Where its page tables are
- Open files

## Context Switch

A **context switch** takes one process off the CPU and puts another one on.

1. An interrupt or a system call enters the kernel.
2. The kernel saves the registers of the current process in its PCB.
3. The scheduler chooses the next process.
4. The kernel changes to the memory of the new process.
5. It loads the registers of the new process, which continues where it stopped.

No useful work is done during the switch. The larger cost comes after it: the CPU caches and the TLB are full of the old process's data, so the new one starts slowly.

## Creating a Process

On Unix, **`fork`** copies the current process. It returns twice: 0 in the child, and the child's id in the parent.

```cpp
#include <iostream>
#include <sys/wait.h>
#include <unistd.h>

int main() {
	int x = 10;
	pid_t pid = fork();

	if (pid == 0) {
		x += 5;
		std::cout << "child:  x = " << x << std::endl;
		return 0;
	}
	wait(nullptr); // wait for the child to end
	std::cout << "parent: x = " << x << std::endl;
}
```

```
child:  x = 15
parent: x = 10
```

The parent still has 10. The child changed its own copy.

### Copy-on-write

Copying all the memory would be slow. So the parent and the child share the same pages, marked as read only. A page is copied only when one of them writes to it.

### exec

**`exec`** replaces the current program with another one. The process id stays the same. A shell runs your command with `fork`, and then `exec` in the child.

### How many processes?

**Interview favourite**: how many times does this print?

```cpp
#include <iostream>
#include <sys/wait.h>
#include <unistd.h>

int main() {
	fork();
	fork();
	fork();
	std::cout << "hello" << std::endl;
	while (wait(nullptr) > 0) {}
}
```

```
hello
hello
hello
hello
hello
hello
hello
hello
```

Each `fork` doubles the number of processes, so `n` calls give 2ⁿ. Here 2³ = 8 processes, and 7 of them are new.

## Zombies and Orphans

- **Zombie**: the child has ended, but its parent has not called `wait` to read the result. Only its entry in the process table is left. You cannot kill it, because it is already dead. Fix the parent, or end it.
- **Orphan**: the parent ended first, and the child still runs. Process 1 adopts it and cleans up after it. This is not a problem.

A few zombies do no harm. Thousands can use up all the process ids.

## Inter-process Communication

Processes cannot see each other's memory, so the kernel gives them ways to talk (**IPC**):

| Way | Good for |
|---|---|
| Pipe | A one-way stream between parent and child. The shell uses it for `ls \| grep txt` |
| Named pipe (FIFO) | The same, between processes that are not related |
| Message queue | Separate messages |
| Shared memory | A lot of data. The fastest |
| Socket | Also works between two computers |
| Signal | A short notice, like "please stop" |

A pipe from a child to its parent:

```cpp
#include <iostream>
#include <sys/wait.h>
#include <unistd.h>

int main() {
	int ends[2]; // ends[0] is for reading, ends[1] for writing
	if (pipe(ends) == -1) return 1;

	if (fork() == 0) {
		close(ends[0]);
		ssize_t sent = write(ends[1], "done", 4);
		return sent == 4 ? 0 : 1;
	}
	close(ends[1]);
	char text[16] = {};
	if (read(ends[0], text, sizeof(text) - 1) > 0)
		std::cout << "child says: " << text << std::endl;
	wait(nullptr);
}
```

```
child says: done
```

**Shared memory** is the fastest, because after the setup there are no system calls and no copies. But the processes must take care of [synchronization](/learn/operating-systems/synchronization) themselves.

## Interview Questions

<details>
<summary>What is the difference between a program and a process?</summary>

A program is a file on the disk and does nothing. A process is a running program, with its own memory, registers and open files.

</details>

<details>
<summary>What does fork return?</summary>

0 in the child, the child's process id in the parent, and -1 if it failed.

</details>

<details>
<summary>Why are fork and exec two separate calls?</summary>

Between them, the child can prepare itself: change where its output goes, close files, or change the user. This is how a shell does `ls > files.txt`.

</details>

<details>
<summary>What is the difference between a zombie and an orphan?</summary>

A zombie has ended, but its parent has not read its result. An orphan still runs, but its parent has ended.

</details>

<details>
<summary>Why is a context switch expensive?</summary>

Saving and loading registers is quick. The hidden cost is that the caches and the TLB have the wrong data, so the new process has many slow memory reads at the start.

</details>

<details>
<summary>Which IPC would you choose?</summary>

A pipe for a simple stream between parent and child, a message queue for separate messages, shared memory for a lot of data on one computer, and a socket if the processes may be on different computers.

</details>
