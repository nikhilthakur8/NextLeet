---
id: 6b30c0de0000000000000206
number: 6
title: Subqueries
description: "A query inside a query: single values, lists, EXISTS and correlated subqueries."
---

A **subquery** is a query inside another query. Use it when you need one answer before you can ask the next question.

<details>
<summary>The sample tables</summary>

`employees`

| id | name | department_id | manager_id | salary | bonus | hired_on |
|---|---|---|---|---|---|---|
| 1 | Asha | 1 | NULL | 120000 | 10000 | 2019-04-01 |
| 2 | Rohan | 1 | 1 | 95000 | NULL | 2020-07-15 |
| 3 | Meera | 1 | 1 | 95000 | 5000 | 2021-01-10 |
| 4 | Kabir | 2 | NULL | 70000 | 8000 | 2018-11-05 |
| 5 | Sara | 2 | 4 | 60000 | NULL | 2022-03-20 |
| 6 | Dev | 2 | 4 | 75000 | 3000 | 2023-02-14 |
| 7 | Isha | 3 | NULL | 55000 | NULL | 2020-02-01 |
| 8 | Arjun | NULL | NULL | 50000 | NULL | 2023-06-12 |

`departments`

| id | name | city |
|---|---|---|
| 1 | Engineering | Bengaluru |
| 2 | Sales | Mumbai |
| 3 | HR | Delhi |
| 4 | Marketing | Pune |

`customers`

| id | name | city |
|---|---|---|
| 1 | Neha | Delhi |
| 2 | Vikram | Mumbai |
| 3 | Zoya | Jaipur |

`orders`

| id | customer_id | amount | status | ordered_on |
|---|---|---|---|---|
| 101 | 1 | 500 | paid | 2026-01-05 |
| 102 | 2 | 1200 | paid | 2026-01-05 |
| 103 | 1 | 300 | refunded | 2026-01-18 |
| 104 | 1 | 700 | paid | 2026-02-02 |
| 105 | 2 | 400 | paid | 2026-02-20 |
| 106 | 2 | 900 | paid | 2026-03-11 |

</details>

## One Value

**Wanted**: people who earn more than the average.

You cannot write `WHERE salary > AVG(salary)`, because `WHERE` runs before the average exists. Calculate it first, in brackets:

```sql
SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY id;
```

| name | salary |
|---|---|
| Asha | 120000 |
| Rohan | 95000 |
| Meera | 95000 |

A subquery that returns one row and one column is a **scalar subquery**. You can use it anywhere a value fits, also in `SELECT`:

```sql
SELECT name, salary, salary - (SELECT MAX(salary) FROM employees) AS difference_from_top
FROM employees
WHERE department_id = 2
ORDER BY id;
```

| name | salary | difference_from_top |
|---|---|---|
| Kabir | 70000 | -50000 |
| Sara | 60000 | -60000 |
| Dev | 75000 | -45000 |

If it returns more than one row, the query fails:

```sql
SELECT name
FROM employees
WHERE salary = (SELECT salary FROM employees WHERE department_id = 2);
```

```
ERROR: more than one row returned by a subquery used as an expression
```

## A List of Values

With `IN`, the subquery can return many rows.

**Wanted**: people who work in Bengaluru or Delhi.

```sql
SELECT name
FROM employees
WHERE department_id IN (
  SELECT id FROM departments WHERE city IN ('Bengaluru', 'Delhi')
)
ORDER BY id;
```

| name |
|---|
| Asha |
| Rohan |
| Meera |
| Isha |

### ANY and ALL

- `> ALL (list)`: larger than every value.
- `> ANY (list)`: larger than at least one value.

```sql
SELECT name, salary
FROM employees
WHERE salary > ALL (SELECT salary FROM employees WHERE department_id = 2)
ORDER BY id;
```

| name | salary |
|---|---|
| Asha | 120000 |
| Rohan | 95000 |
| Meera | 95000 |

`= ANY` means the same as `IN`.

## A Table

A subquery in `FROM` acts like a table. It is called a **derived table**, and most databases want it to have a name.

**Wanted**: the average department size.

```sql
SELECT ROUND(AVG(people), 2) AS average_size
FROM (
  SELECT department_id, COUNT(*) AS people
  FROM employees
  WHERE department_id IS NOT NULL
  GROUP BY department_id
) AS sizes;
```

| average_size |
|---|
| 2.33 |

You cannot write `AVG(COUNT(*))`. Count in the inner query, and take the average in the outer one.

## Correlated Subqueries

A **correlated** subquery uses a column from the outer query. Think of it as running once for each outer row.

**Wanted**: people who earn more than the average of *their own* department.

```sql
SELECT e.name, e.department_id, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(x.salary)
  FROM employees x
  WHERE x.department_id = e.department_id
)
ORDER BY e.id;
```

| name | department_id | salary |
|---|---|---|
| Asha | 1 | 120000 |
| Kabir | 2 | 70000 |
| Dev | 2 | 75000 |

For Asha the inner query is the average of department 1. For Kabir it is the average of department 2.

The same idea finds the highest salary in each department:

```sql
SELECT e.name, e.department_id, e.salary
FROM employees e
WHERE e.salary = (
  SELECT MAX(x.salary) FROM employees x WHERE x.department_id = e.department_id
)
ORDER BY e.department_id;
```

| name | department_id | salary |
|---|---|---|
| Asha | 1 | 120000 |
| Dev | 2 | 75000 |
| Isha | 3 | 55000 |

If the database really repeats the inner query for each row, this is slow on a large table. A [window function](/learn/sql/window-functions) often does the same job in one pass.

## EXISTS

`EXISTS` is true if the subquery returns at least one row. The columns do not matter, so people write `SELECT 1`.

**Wanted**: customers with at least one refunded order.

```sql
SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'refunded'
);
```

| name |
|---|
| Neha |

`NOT EXISTS` finds the opposite:

```sql
SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

| name |
|---|
| Zoya |

## Which One to Use

| Question | Use |
|---|---|
| Compare with one calculated value | Scalar subquery |
| Is there a related row? | `EXISTS` |
| Is there no related row? | `NOT EXISTS` |
| Do you need columns from the other table? | `JOIN` |
| Several steps | [CTE](/learn/sql/ctes-and-recursion) |

A join can repeat rows, and `EXISTS` never does. To list customers who ordered something, `EXISTS` returns each customer once, while a join returns them once per order.

## Interview Questions

<details>
<summary>What is the difference between a normal and a correlated subquery?</summary>

A normal subquery does not depend on the outer query, so it can run once. A correlated subquery uses a column of the outer row, so logically it runs again for each row.

</details>

<details>
<summary>EXISTS or IN: which is faster?</summary>

Modern optimizers often run both in the same way. `EXISTS` can stop at the first match. The important difference is with `NULL`: `NOT IN` breaks if the list has a `NULL`, and `NOT EXISTS` does not.

</details>

<details>
<summary>Is a join always faster than a subquery?</summary>

No. The optimizer often turns one into the other. Write the clearer one, then check with `EXPLAIN` if it is slow.

</details>

<details>
<summary>What does a scalar subquery return when it finds no rows?</summary>

`NULL`. This is useful for "return NULL if there is no second highest salary".

</details>

<details>
<summary>Where can you write a subquery?</summary>

In `SELECT`, `FROM`, `WHERE`, `HAVING` and `ORDER BY`, and also in `INSERT`, `UPDATE` and `DELETE`.

</details>
