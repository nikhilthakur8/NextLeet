---
id: 6b30c0de0000000000000106
number: 6
title: Normalization
description: "Split tables the right way, from 1NF to BCNF and 4NF."
---

**Normalization** means splitting a badly designed table into smaller ones, so that each fact is stored only once. It uses the functional dependencies from the previous chapter.

## The Problem It Solves

Here is one table for everything a college stores about enrollment. Its key is `(roll_no, course_id)`.

| roll_no | student | course_id | course | teacher | room |
|---|---|---|---|---|---|
| 1 | Alice | C1 | DBMS | Rao | R10 |
| 1 | Alice | C2 | OS | Sen | R20 |
| 2 | Bob | C1 | DBMS | Rao | R10 |

The same facts are repeated, and that causes three **anomalies**:

- **Insertion anomaly**: you cannot add a new course until a student takes it, because `roll_no` is part of the key.
- **Update anomaly**: Rao moves to room R11. You must change every DBMS row, and missing one leaves two answers.
- **Deletion anomaly**: Alice leaves OS. She was the only student, so you also lose the fact that Sen teaches OS.

![Each normal form removes one more kind of problem](https://img.nextleet.com/dbms/normalization/each-normal-form-removes-one-more-kind-of.svg)

Each form includes the ones before it. A table in 3NF is also in 2NF and 1NF.

## First Normal Form (1NF)

**Rule**: every cell holds one single value, with no lists and no repeating columns.

This breaks 1NF:

| roll_no | name | phones |
|---|---|---|
| 1 | Alice | 98100, 98200 |

You cannot easily search for one phone number or stop duplicates. Columns such as `phone1`, `phone2` and `phone3` are no better. Move the phones to their own table:

| roll_no | phone |
|---|---|
| 1 | 98100 |
| 1 | 98200 |

## Second Normal Form (2NF)

**Rule**: 1NF, and no **partial dependency**. A non-prime column must not depend on only *part* of a candidate key.

In the college table the key is `(roll_no, course_id)`, but:

- `roll_no → student` uses only half of the key.
- `course_id → course, teacher` uses only the other half.

Split them out:

- `Student(roll_no, student)`
- `Course(course_id, course, teacher, room)`
- `Enroll(roll_no, course_id)`

If every candidate key has just one column, a table in 1NF is automatically in 2NF, because half a column does not exist.

## Third Normal Form (3NF)

**Rule**: 2NF, and no **transitive dependency**. A non-prime column must not depend on another non-prime column.

In `Course`, say each teacher has one fixed room:

`course_id → teacher` and `teacher → room`

So `room` depends on the key only through `teacher`. If Rao teaches five courses, the room is stored five times. Split again:

- `Course(course_id, course, teacher)`
- `Teacher(teacher, room)`

![The one big table becomes four tables in 3NF](https://img.nextleet.com/dbms/normalization/the-one-big-table-becomes-four-tables-in-3nf.svg)

**The formal test**: for every non-trivial X → A, either X is a super key, or A is a prime attribute.

An easy way to remember 3NF: every non-key column depends on *the key, the whole key, and nothing but the key*.

## Boyce-Codd Normal Form (BCNF)

**Rule**: for every non-trivial X → Y, X must be a super key. There is no exception for prime attributes.

BCNF is a stricter 3NF. They differ only when a non-key column decides part of a key.

### Example

`Class(student, course, teacher)` with these rules:

- For each course, a student has one teacher: `student, course → teacher`
- Each teacher teaches only one course: `teacher → course`

| student | course | teacher |
|---|---|---|
| Alice | DBMS | Rao |
| Bob | DBMS | Rao |
| Alice | OS | Sen |
| Bob | OS | Das |

The candidate keys are `(student, course)` and `(student, teacher)`, so every column is prime.

- **3NF?** Yes. In `teacher → course`, course is prime.
- **BCNF?** No. `teacher` is not a super key, and "Rao teaches DBMS" is stored twice.

Split on the bad dependency:

- `TeacherCourse(teacher, course)`
- `StudentTeacher(student, teacher)`

### The price of BCNF

The rule `student, course → teacher` now covers two tables, and no single table can check it. The database would accept Alice having two DBMS teachers. This is why many designs stop at 3NF.

## Fourth Normal Form (4NF)

**Rule**: BCNF, and no non-trivial **multivalued dependency** unless its left side is a super key.

An employee has several skills and speaks several languages, and the two are unrelated:

| emp | skill | language |
|---|---|---|
| 1 | Java | English |
| 1 | Java | Hindi |
| 1 | SQL | English |
| 1 | SQL | Hindi |

Two skills and two languages need four rows, because every combination must be stored. We write `emp →→ skill` and `emp →→ language`. Split into `(emp, skill)` and `(emp, language)`.

**5NF** goes one step further and handles tables that can only be split safely into three or more parts. It is rare in practice.

## A Good Split

### Lossless join

After splitting, joining the tables must give back *exactly* the original rows. A bad split gives extra, false rows.

A split of R into R1 and R2 is lossless if the common columns are a super key of R1 or of R2.

R(A, B, C) with A → B:

- (A, B) and (A, C) share A, and A decides B. **Lossless**.
- (A, B) and (B, C) share B, which decides nothing. **Lossy**.

### Dependency preserving

Every original dependency can still be checked inside one of the new tables, without a join.

| | Lossless split always possible | Dependencies always kept |
|---|---|---|
| **3NF** | Yes | Yes |
| **BCNF** | Yes | Not always |

A lossless join is a must. Losing a dependency is sometimes acceptable.

## Finding the Highest Normal Form

A very common exam question. Work in this order:

1. Find all candidate keys, and mark the prime attributes.
2. **BCNF**: is every left side a super key? If yes, stop.
3. **3NF**: for the ones that failed, is the right side prime? If yes for all, it is 3NF.
4. **2NF**: does a non-prime column depend on part of a key? If not, it is 2NF.
5. Otherwise it is 1NF.

### Worked examples

**R(A, B, C, D) with AB → C, C → D, D → A.** The keys are AB, BC and BD, so all columns are prime. C → D fails BCNF because C is not a super key, but D is prime. The answer is **3NF**.

**R(A, B, C, D) with AB → C, B → D.** The key is AB. In B → D, D is not prime and B is only part of the key, a partial dependency. The answer is **1NF**.

**R(A, B, C) with A → B, B → C.** The key is A. B → C is transitive, and with a one-column key there is no partial dependency. The answer is **2NF**.

## Denormalization

**Denormalization** means adding some repetition back on purpose to make reading faster. For example, you store `comment_count` on a post instead of counting the comments every time.

It is worth it when reads are far more frequent than writes and the joins are truly slow. The cost is that you must keep the copies in sync. Normalize first, and denormalize only when you have measured a problem.

## Interview Questions

<details>
<summary>What is normalization and why do we do it?</summary>

It is splitting tables so that each fact is stored once. It removes redundancy and prevents insertion, update and deletion anomalies.

</details>

<details>
<summary>What is the difference between 3NF and BCNF?</summary>

For X → Y, 3NF is satisfied if X is a super key *or* Y is a prime attribute. BCNF accepts only the first. BCNF removes more redundancy but may lose a dependency, while 3NF can always keep them all.

</details>

<details>
<summary>Can a table be in 3NF but not in BCNF?</summary>

Yes, when a non-super key decides a prime attribute. `Class(student, course, teacher)` with `teacher → course` is the standard example.

</details>

<details>
<summary>Is a table with two columns always in BCNF?</summary>

Yes. The only possible non-trivial dependencies are A → B and B → A. If one of them holds, its left side decides the whole table, so it is a key.

</details>

<details>
<summary>When would you not normalize fully?</summary>

In reporting and analytics databases, or on pages that are read very often. Data warehouses use a star schema with repeated data on purpose, because it needs fewer joins.

</details>

<details>
<summary>An order stores the product price, which is also in the product table. Is that bad design?</summary>

No. The order needs the price *at the time of purchase*, which is a different fact from today's price. If you only linked to the product, old bills would change whenever the price does.

</details>

## Quick Revision

- **1NF**: one value per cell.
- **2NF**: no non-prime column depends on part of a key.
- **3NF**: no non-prime column depends on another non-prime column.
- **BCNF**: every left side is a super key.
- **4NF**: no independent lists in one table.
- Every split must be lossless. 3NF can also keep all dependencies, but BCNF sometimes cannot.
