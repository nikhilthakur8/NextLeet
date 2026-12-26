---
id: 6b30c0de000000000000030a
number: 10
title: File Systems
description: "Inodes, hard and soft links, how files are placed on disk, permissions and journaling."
---

A disk is only a long list of blocks. The **file system** turns it into files and folders. Examples are ext4 (Linux), NTFS (Windows) and APFS (Mac).

## Inodes

On Unix-like systems, every file has an **inode**. It holds everything *about* the file:

- Type, owner and permissions
- Size and times
- Number of links
- Where the data blocks are

**It does not hold the name.** A folder is a list of names, and each name points to an inode number.

![The folder has the name and the inode number, and the inode has the blocks](https://img.nextleet.com/operating-systems/file-systems/inode.svg)

This is why a rename inside the same file system is quick, even for a huge file: only the name changes.

A disk can be "full" with free space left, when all the inodes are used. This happens with millions of tiny files. Check with `df -i`.

## Hard and Soft Links

| | Hard link | Soft link (symbolic) |
|---|---|---|
| What it is | Another name for the same inode | A small file that holds a path |
| Command | `ln a b` | `ln -s a b` |
| The original is deleted | The data is still there | The link is broken |
| To another file system | No | Yes |
| To a folder | Normally not | Yes |

The data is deleted only when no name is left **and** no process has the file open. This explains a famous problem: you delete a large log file, and the disk is still full. A program still has it open. Restart that program.

```cpp
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>

namespace fs = std::filesystem;

int main() {
	fs::path folder = fs::temp_directory_path() / "links-demo";
	fs::remove_all(folder);
	fs::create_directory(folder);

	std::ofstream(folder / "a.txt") << "hello";
	fs::create_hard_link(folder / "a.txt", folder / "hard.txt");
	fs::create_symlink(folder / "a.txt", folder / "soft.txt");
	std::cout << "names: " << fs::hard_link_count(folder / "a.txt") << std::endl;

	fs::remove(folder / "a.txt");
	std::string text;
	std::ifstream(folder / "hard.txt") >> text;
	std::cout << "hard link: " << text << std::endl;
	std::cout << "soft link works: " << std::boolalpha << fs::exists(folder / "soft.txt") << std::endl;
	fs::remove_all(folder);
}
```

```
names: 2
hard link: hello
soft link works: false
```

## File Descriptors

When a process opens a file, it gets a small number: the **file descriptor**. 0 is input, 1 is output and 2 is errors, so your first file is often 3.

There is a limit for each process, often 1024. "Too many open files" means that a program forgets to close them. Sockets count too.

## Where the Blocks Go

| Method | Idea | Good | Bad |
|---|---|---|---|
| Contiguous | All blocks next to each other | Very fast to read | External fragmentation, and files cannot grow easily |
| Linked | Each block points to the next | No external fragmentation | To read the middle, you must follow all the links |
| Indexed | One block has the list of all the others | Quick to jump anywhere | Extra space for the list |

**FAT**, used on many USB sticks, is linked, with all the links in one table. Unix inodes are indexed.

### How large can a file be?

A classic inode has 12 direct pointers, and then one single, one double and one triple indirect pointer. With 4 KB blocks and 4-byte pointers, one block holds 1024 pointers:

| Pointer | Reaches |
|---|---|
| 12 direct | 48 KB |
| Single indirect | 1024 × 4 KB = 4 MB |
| Double indirect | 1024² × 4 KB = 4 GB |
| Triple indirect | 1024³ × 4 KB = 4 TB |

Small files are fast, because the direct pointers are enough. Newer systems like ext4 use **extents**: "500 blocks, starting at block 8000".

## Free Space

- **Bitmap**: one bit per block, free or used. It is small, and it is easy to find blocks next to each other.
- **Linked list**: each free block points to the next free one.

## Permissions

`-rwxr-x---` has the type first, and then three groups of three:

| Who | Letters | Number |
|---|---|---|
| Owner | `rwx` | 4 + 2 + 1 = 7 |
| Group | `r-x` | 4 + 1 = 5 |
| Others | `---` | 0 |

So `chmod 750 file` sets this. Read is 4, write is 2 and execute is 1.

## Journaling

Adding to a file changes several places: the data, the inode and the bitmap. If the power goes out in the middle, they do not match.

A **journaling** file system first writes what it is going to do in a log. After a crash it reads the log, and finishes or ignores the change. ext4 and NTFS do this. Databases use the same idea for [recovery](/learn/dbms/recovery).

## Does write Really Write?

Not at once. `write` puts the data in the **page cache** in RAM, and the OS saves it to disk a little later. To be sure, call `fsync`. Databases do this for every commit.

## Interview Questions

<details>
<summary>What is an inode, and what is not in it?</summary>

It holds the information about a file: owner, permissions, size, times, and where the blocks are. The name is not in it. The name is in the folder.

</details>

<details>
<summary>What is the difference between a hard link and a soft link?</summary>

A hard link is another name for the same inode, so the data stays when the first name is deleted. A soft link holds a path, and it breaks when the target is gone.

</details>

<details>
<summary>You deleted a 50 GB log, but the disk is still full. Why?</summary>

A process still has the file open. The space comes back when it closes the file or ends. Find it with `lsof +L1`.

</details>

<details>
<summary>What happens when you type cat notes.txt?</summary>

The shell calls `fork`, and the child calls `exec` to run `cat`. `cat` opens the file: the kernel finds the name in the folder, gets the inode and checks the permissions. Then `read` brings the blocks, from the page cache or from disk, and `write` sends them to the screen.

</details>

<details>
<summary>What is journaling?</summary>

The file system writes a change to a log before it makes the change. After a crash it can repair itself from the log, without checking the whole disk.

</details>
