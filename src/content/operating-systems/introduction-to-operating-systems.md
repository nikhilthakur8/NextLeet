---
id: 6b30c0de0000000000000301
number: 1
title: Introduction to Operating Systems
description: "What an operating system does, the kernel, system calls and what happens at boot."
---

An **operating system** (OS) is the software between your programs and the hardware. Windows, Linux, macOS and Android are operating systems.

## What an OS Does

It has two jobs:

- **It shares the hardware.** It decides which program gets the CPU, memory, disk and network, and for how long.
- **It hides the hardware.** A program works with simple things: a *file* and not disk blocks, a *process* and not a CPU, a *socket* and not a network card.

| Part | What it manages |
|---|---|
| Process management | Creating, scheduling and ending processes |
| Memory management | Which process uses which part of RAM |
| File system | Files, folders and permissions |
| Device management | Disks, keyboards and screens, through **drivers** |
| Security | Who can use what |

## Types of Operating Systems

| Type | Idea | Example |
|---|---|---|
| Batch | Runs jobs one after another, with no user | Payroll on old mainframes |
| Multiprogramming | Keeps many jobs in memory. When one waits for the disk, another uses the CPU | Early mainframes |
| Time sharing (multitasking) | Switches between jobs so quickly that all seem to run together | Linux, Windows |
| Real time | Must answer before a deadline | Car brakes, pacemakers |
| Distributed | Many computers work as one system | Clusters |

In a **hard** real-time system a late answer is a failure (an airbag). In a **soft** one it is only worse quality (a video call).

## The Kernel

The **kernel** is the core of the OS. It runs with full power over the hardware. The shell, libraries and apps are outside it, and must ask it for everything.

### User mode and kernel mode

The CPU has at least two modes:

| | User mode | Kernel mode |
|---|---|---|
| Who runs in it | Your programs | The kernel |
| Memory | Only its own | All of it |
| Dangerous instructions | Not allowed | Allowed |
| A crash | Ends one program | Can stop the whole computer |

Without this, a bug in a music player could overwrite the memory of your bank's website.

### Kinds of kernels

| | Monolithic | Microkernel |
|---|---|---|
| Inside the kernel | Everything: drivers, files, network | Only the minimum: scheduling, memory, messages |
| Speed | Fast, because parts call each other directly | Slower, because parts send messages |
| A broken driver | Can crash the system | Can be restarted |
| Example | Linux | QNX, MINIX 3 |

Windows and macOS are often called **hybrid**, because they mix both ideas.

## System Calls

A **system call** is how a program asks the kernel to do something: open a file, create a process, send data.

```cpp
#include <cstring>
#include <unistd.h>

int main() {
	const char* text = "Hello from a system call\n";
	write(1, text, strlen(text)); // 1 is the screen (standard output)
}
```

```
Hello from a system call
```

`std::cout` and `printf` also end in `write`. This is what happens:

1. The program puts the call's number and arguments in registers.
2. A special **trap** instruction switches the CPU to kernel mode.
3. The kernel checks the arguments and permissions.
4. It does the work, and puts the result in a register.
5. The CPU goes back to user mode, and the program continues.

| Kind | Examples on Linux |
|---|---|
| Processes | `fork`, `execve`, `wait4`, `exit` |
| Files | `open`, `read`, `write`, `close` |
| Memory | `mmap`, `brk` |
| Network | `socket`, `connect`, `sendto` |

### Three ways into the kernel

- **System call**: the program asks.
- **Exception**: the program caused something, like dividing by zero or a [page fault](/learn/operating-systems/virtual-memory).
- **Interrupt**: hardware calls, at any moment. A timer ends, or the disk has finished.

A system call changes the *mode*, but the same process usually continues. This is not yet a [context switch](/learn/operating-systems/processes#context-switch).

## What Happens at Boot

1. The power comes on, and the CPU starts the **firmware** (UEFI, or BIOS on older computers).
2. The firmware tests the hardware and finds a disk to start from.
3. It starts the **bootloader**, such as GRUB.
4. The bootloader loads the kernel into memory.
5. The kernel sets up memory, drivers and the file system.
6. It starts the first process. On Linux this is process 1, usually `systemd`, and it starts everything else.

## Interview Questions

<details>
<summary>What is the difference between an operating system and a kernel?</summary>

The kernel is the core that runs with full power: it manages processes, memory and devices. The operating system is the kernel and everything around it, such as the shell, libraries and tools.

</details>

<details>
<summary>Why do we need user mode and kernel mode?</summary>

For protection. A program in user mode cannot touch the hardware or the memory of others, so a bug or an attack in one program does not break the whole system.

</details>

<details>
<summary>What is the difference between a system call and a normal function call?</summary>

A function call stays in your program. A system call switches the CPU to kernel mode and back, and the kernel checks the arguments, so it is slower. This is why programs read files in large pieces and not one byte at a time.

</details>

<details>
<summary>What is the difference between multiprogramming, multitasking and multiprocessing?</summary>

- **Multiprogramming**: many programs in memory. The CPU changes to another when one waits.
- **Multitasking**: the CPU also changes after a short time, so that every program feels quick.
- **Multiprocessing**: there are two or more CPUs or cores, so programs really run at the same moment.

</details>

<details>
<summary>Is a system call a context switch?</summary>

No. It is a mode switch, and the same process usually continues. A context switch happens only if the kernel then runs a different process, for example because the first one must wait for the disk.

</details>
