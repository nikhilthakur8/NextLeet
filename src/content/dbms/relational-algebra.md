---
id: 6b30c0de0000000000000104
number: 4
title: Relational Algebra
description: "The operations behind every SQL query. Mostly for exams and GATE."
---

**Relational algebra** is a small set of operations that take tables as input and give a table as output. Because the output is also a table, you can feed it into the next operation.

SQL says *what* you want. Relational algebra says *how* to get it, step by step. A database turns your SQL into something like it before running the query.

## The Data We Will Use

**Employee**

| emp_id | name | dept_id | salary |
|---|---|---|---|
| 101 | Alice | D1 | 60000 |
| 102 | Bob | D1 | 45000 |
| 103 | Carol | D2 | 70000 |
| 104 | David | NULL | 50000 |

**Department**

| dept_id | dept_name |
|---|---|
| D1 | Sales |
| D2 | IT |
| D3 | HR |

## Selection (σ)

Selection picks **rows** that match a condition.

σ<sub>salary > 50000</sub>(Employee)

| emp_id | name | dept_id | salary |
|---|---|---|---|
| 101 | Alice | D1 | 60000 |
| 103 | Carol | D2 | 70000 |

In SQL this is the `WHERE` part. The name is confusing: selection is *not* the SQL `SELECT` list.

## Projection (π)

Projection picks **columns** and removes duplicate rows.

π<sub>dept_id</sub>(Employee) gives `D1`, `D2` and `NULL`. D1 appears once, although two employees have it.

In SQL this is `SELECT DISTINCT dept_id FROM employee`. Plain `SELECT` keeps duplicates.

### Combining them

Names of employees who earn more than 50,000:

π<sub>name</sub>(σ<sub>salary > 50000</sub>(Employee))

![Rows are filtered first, then the column is picked](https://img.nextleet.com/dbms/relational-algebra/rows-are-filtered-first-then-the-column-is.svg)

```sql
SELECT DISTINCT name FROM employee WHERE salary > 50000;
```

## Rename (ρ)

ρ gives a table or its columns a new name. You need it when a table is joined with itself.

ρ<sub>Manager</sub>(Employee) is the same table, now called `Manager`.

## Set Operations

Both tables must be **union compatible**: the same number of columns, with matching types.

| Operation | Gives | SQL |
|---|---|---|
| **Union** R ∪ S | Rows in R or S, without duplicates | `UNION` |
| **Intersection** R ∩ S | Rows in both | `INTERSECT` |
| **Difference** R − S | Rows in R but not in S | `EXCEPT` (`MINUS` in Oracle) |

If R = {Alice, Bob, David} and S = {Alice, Carol}:

- R ∪ S = {Alice, Bob, Carol, David}
- R ∩ S = {Alice}
- R − S = {Bob, David}

Difference depends on the order: S − R = {Carol}.

## Cartesian Product (×)

R × S joins every row of R with every row of S. If R has 4 rows and 4 columns, and S has 3 rows and 2 columns, the result has 4 × 3 = **12 rows** and 4 + 2 = **6 columns**.

Most of those rows are meaningless, such as Alice next to HR. A join keeps only the useful ones.

## Joins

### Theta join and equijoin

A **theta join** is a Cartesian product followed by a selection: R ⨝<sub>θ</sub> S = σ<sub>θ</sub>(R × S). The condition θ can use =, <, > and so on. If it uses only =, it is an **equijoin**.

### Natural join

A **natural join** (R ⨝ S) matches rows on *all* columns with the same name, and keeps each of those columns once.

Employee ⨝ Department:

| emp_id | name | dept_id | salary | dept_name |
|---|---|---|---|---|
| 101 | Alice | D1 | 60000 | Sales |
| 102 | Bob | D1 | 45000 | Sales |
| 103 | Carol | D2 | 70000 | IT |

David has no department and HR has no employees, so both disappear.

If the tables share no column name, a natural join becomes a Cartesian product.

### Outer joins

Outer joins keep the rows that found no match and fill the gaps with NULL.

| Join | Keeps unmatched rows from | Extra rows here |
|---|---|---|
| **Left** ⟕ | The left table | David |
| **Right** ⟖ | The right table | HR |
| **Full** ⟗ | Both | David and HR |

## Division (÷)

Division answers questions with the word **every** or **all**: "Which students took *every* required course?"

**Took**

| student | course |
|---|---|
| Alice | Math |
| Alice | Physics |
| Bob | Math |
| Carol | Math |
| Carol | Physics |
| Carol | Chemistry |

**Required** has two rows: Math and Physics.

Took ÷ Required = {Alice, Carol}. Bob is missing Physics. Carol's extra course does not matter.

SQL has no division operator. The usual way is to count:

```sql
SELECT student
FROM took
WHERE course IN (SELECT course FROM required)
GROUP BY student
HAVING COUNT(DISTINCT course) = (SELECT COUNT(*) FROM required);
```

## Basic and Derived Operations

There are six basic operations: **σ, π, ∪, −, ×** and **ρ**. All the others can be built from them:

- R ∩ S = R − (R − S)
- R ⨝<sub>θ</sub> S = σ<sub>θ</sub>(R × S)
- R ÷ S = π<sub>A</sub>(R) − π<sub>A</sub>((π<sub>A</sub>(R) × S) − R), where A is the columns of R that are not in S

The last one reads: take all students, and remove those who miss at least one required course.

## Why Databases Care

Two expressions can give the same result at very different speeds. Say Employee has 10,000 rows, Department has 100, and only 50 employees earn above the limit:

- **Join first, filter later**: up to 10,000 × 100 = 1,000,000 pairs to compare.
- **Filter first, join later**: 50 × 100 = 5,000 pairs.

Doing the selection early is called **pushing the selection down**. The query optimizer does this for you.

## Interview Questions

<details>
<summary>What is the difference between selection and projection?</summary>

Selection (σ) chooses rows and matches `WHERE`. Projection (π) chooses columns and matches the `SELECT` list, and it also removes duplicates.

</details>

<details>
<summary>What is the difference between relational algebra and relational calculus?</summary>

Relational algebra is procedural: you give the steps. Relational calculus is declarative: you describe the result you want. They have the same power (for safe calculus expressions). SQL takes ideas from both.

</details>

<details>
<summary>What is the difference between a natural join and an equijoin?</summary>

An equijoin compares the columns you name and keeps both copies. A natural join compares every column that has the same name and keeps one copy. Natural joins are risky in real code, because adding a column with a common name such as `created_at` silently changes the result.

</details>

<details>
<summary>How many rows can a natural join return?</summary>

For tables with `m` and `n` rows, between 0 and `m × n`. If the shared column is the primary key of the second table, each row of the first matches at most one row, so the maximum is `m`.

</details>

## Quick Revision

- σ picks rows, π picks columns, and ρ renames.
- × multiplies the rows and adds the columns.
- A natural join drops unmatched rows, and outer joins keep them.
- "For every" in a question usually means division.
- The basic operations are σ, π, ∪, −, × and ρ.
