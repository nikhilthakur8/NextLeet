---
id: 6b30c0de0000000000000103
number: 3
title: Relational Model and Keys
description: "Tables, every type of key, and the rules that keep data correct."
---

The **relational model** stores data in tables and connects them with keys. E. F. Codd proposed it in 1970, and most business databases still use it.

## Relation, Tuple and Attribute

The theory has its own names for familiar things:

| Theory | Everyday word | In the example below |
|---|---|---|
| **Relation** | Table | `Student` |
| **Tuple** | Row | `(101, Alice, alice@x.com, 20)` |
| **Attribute** | Column | `name` |
| **Domain** | Allowed values | `age` is a whole number above 0 |
| **Degree** | Number of columns | 4 |
| **Cardinality** | Number of rows | 3 |

| roll_no | name | email | age |
|---|---|---|---|
| 101 | Alice | alice@x.com | 20 |
| 102 | Bob | bob@x.com | 22 |
| 103 | Alice | alice2@x.com | 20 |

In theory a relation is a *set*, so it has no duplicate rows and no row order. A real SQL table does allow duplicate rows if you give it no key, and results have no guaranteed order unless you write `ORDER BY`.

## Types of Keys

A key identifies rows. Use the `Student` table above, where every email is unique.

### Super key

Any set of columns that identifies a row, even with extra columns in it.

`{roll_no}`, `{email}`, `{roll_no, name}` and `{email, age}` are all super keys. `{name, age}` is not, because two students called Alice are both 20.

### Candidate key

A super key with nothing extra. If you remove any column, it stops being unique.

`{roll_no}` and `{email}` are candidate keys. `{roll_no, name}` is not, because `name` is not needed.

### Primary key

The candidate key you choose as the main one. It must be unique and cannot be NULL. A table has only one primary key, but that key can have several columns.

### Alternate key

The candidate keys you did not choose. If `roll_no` is the primary key, `email` is an alternate key. Protect it with a `UNIQUE` constraint.

### Composite key

A key made of two or more columns. In `Enroll(roll_no, course_id, grade)`, neither column is unique alone, but the pair is.

### Foreign key

A column that refers to a key in another table (or the same table). `Enroll.roll_no` refers to `Student.roll_no`, so you cannot enroll a student who does not exist.

![How the keys are related](https://img.nextleet.com/dbms/relational-model-and-keys/how-the-keys-are-related.svg)

### Natural and surrogate keys

- A **natural key** comes from real data, such as an email or a passport number.
- A **surrogate key** is made up by the system, such as an auto-increment `id` or a UUID.

Surrogate keys are popular because real data changes. If the email is the primary key and someone changes it, every table that refers to it must change too.

## Counting Super Keys

This is a common exam question. A relation has `n` attributes, and its only candidate key has `k` of them. Every super key must contain those `k`, and each of the other `n - k` can be in or out:

**Number of super keys = 2^(n − k)**

For R(A, B, C, D) with candidate key A, there are 2^3 = 8 super keys.

With two candidate keys, add the two counts and subtract the overlap. For R(A, B, C, D) with candidate keys A and B: 2^3 + 2^3 − 2^2 = **12**.

## Integrity Constraints

These are rules the DBMS checks on every change.

| Constraint | Rule | In SQL |
|---|---|---|
| **Domain** | Values must be of the allowed type and range | `INT`, `CHECK (age > 0)` |
| **Key** | No two rows have the same key | `PRIMARY KEY`, `UNIQUE` |
| **Entity integrity** | The primary key is never NULL | `PRIMARY KEY` |
| **Referential integrity** | A foreign key matches an existing row, or is NULL | `FOREIGN KEY` |

```sql
CREATE TABLE student (
  roll_no INT PRIMARY KEY,
  name    VARCHAR(50) NOT NULL,
  email   VARCHAR(100) NOT NULL UNIQUE,
  age     INT CHECK (age > 0)
);

CREATE TABLE course (
  course_id VARCHAR(10) PRIMARY KEY,
  title     VARCHAR(100) NOT NULL
);

CREATE TABLE enroll (
  roll_no   INT,
  course_id VARCHAR(10),
  grade     CHAR(1),
  PRIMARY KEY (roll_no, course_id),
  FOREIGN KEY (roll_no) REFERENCES student(roll_no) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES course(course_id)
);
```

### What happens when the parent row is deleted?

Alice has enrolled in two courses, and someone deletes Alice. You choose the result:

| Option | Result |
|---|---|
| `NO ACTION` / `RESTRICT` | The delete is refused. This is the default |
| `CASCADE` | Her enrollments are deleted too |
| `SET NULL` | The foreign key becomes NULL, if the column allows it |
| `SET DEFAULT` | The foreign key gets its default value |

Use `CASCADE` carefully. One delete can remove rows from many tables.

## NULL

**NULL** means "unknown" or "missing". It is not zero and not an empty string.

Comparing anything with NULL gives *unknown*, not true. So `age = NULL` never matches a row. Use `IS NULL`.

```sql
SELECT * FROM student WHERE age = NULL;   -- always returns nothing
SELECT * FROM student WHERE age IS NULL;  -- correct
```

## Interview Questions

<details>
<summary>What is the difference between a primary key and a unique key?</summary>

| | Primary key | Unique key |
|---|---|---|
| How many per table | One | Many |
| NULL allowed | No | Yes |
| Purpose | Main identity of the row | Stop duplicates in other columns |

How many NULLs a unique column allows depends on the database. PostgreSQL, MySQL and Oracle allow many, and SQL Server allows only one.

</details>

<details>
<summary>What is the difference between a super key and a candidate key?</summary>

Both identify a row. A candidate key is minimal, so removing any column breaks it. A super key may carry extra columns. Every candidate key is a super key, but not the other way round.

</details>

<details>
<summary>Can a foreign key be NULL or have duplicates?</summary>

Yes to both. NULL means "not connected to anything", such as an employee with no department yet. Duplicates are normal, because many employees share one department.

</details>

<details>
<summary>Can a foreign key refer to a column that is not a primary key?</summary>

Yes, if that column has a `UNIQUE` constraint. The database must know which single row is meant.

</details>

<details>
<summary>Does a primary key always create a clustered index?</summary>

No. It always creates an index, but clustering depends on the database. MySQL's InnoDB clusters on the primary key, SQL Server does so by default, and PostgreSQL does not.

</details>

<details>
<summary>Auto-increment id or UUID: which is better?</summary>

An auto-increment id is small and fast to insert, but it is easy to guess and hard to generate on several servers. A UUID can be made anywhere without asking the database, but it takes 16 bytes, and random ones slow down inserts. Time-ordered UUIDs (version 7) reduce that problem.

</details>

## Quick Revision

- Super key ⊇ candidate key ⊇ primary key, where each group is part of the one before it.
- A primary key is unique and never NULL. A table has only one.
- A foreign key keeps links valid. That rule is referential integrity.
- With one candidate key of `k` out of `n` columns, there are 2^(n − k) super keys.
