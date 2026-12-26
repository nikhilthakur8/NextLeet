---
id: 6b30c0de0000000000000204
number: 4
title: GROUP BY and HAVING
description: "Count, sum and average by group, and the difference between WHERE and HAVING."
---

**Aggregate functions** turn many rows into one value. `GROUP BY` does this once for each group.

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

## Aggregate Functions

```sql
SELECT COUNT(*) AS people, SUM(salary) AS total, ROUND(AVG(salary), 2) AS average, MIN(salary) AS lowest, MAX(salary) AS highest
FROM employees;
```

| people | total | average | lowest | highest |
|---|---|---|---|---|
| 8 | 620000 | 77500.00 | 50000 | 120000 |

### Three kinds of COUNT

```sql
SELECT COUNT(*) AS all_rows, COUNT(bonus) AS with_bonus, COUNT(DISTINCT salary) AS different_salaries
FROM employees;
```

| all_rows | with_bonus | different_salaries |
|---|---|---|
| 8 | 4 | 7 |

- `COUNT(*)` counts rows.
- `COUNT(bonus)` counts rows where `bonus` is not `NULL`.
- `COUNT(DISTINCT salary)` counts different values.

### Aggregates skip NULL

```sql
SELECT SUM(bonus) AS total, ROUND(AVG(bonus), 2) AS average, ROUND(AVG(COALESCE(bonus, 0)), 2) AS average_for_everyone
FROM employees;
```

| total | average | average_for_everyone |
|---|---|---|
| 26000 | 6500.00 | 3250.00 |

The first average divides by the 4 people who have a bonus. The second divides by all 8. Both can be right, so ask which one is wanted.

If there are no rows at all, `COUNT` returns 0, and `SUM`, `AVG`, `MIN` and `MAX` return `NULL`.

## GROUP BY

```sql
SELECT department_id, COUNT(*) AS people, ROUND(AVG(salary), 2) AS average
FROM employees
GROUP BY department_id
ORDER BY department_id;
```

| department_id | people | average |
|---|---|---|
| 1 | 3 | 103333.33 |
| 2 | 3 | 68333.33 |
| 3 | 1 | 55000.00 |
| NULL | 1 | 50000.00 |

All the rows with the same `department_id` become one row. The rows with `NULL` make a group of their own.

### The most common error

```sql
SELECT department_id, name, MAX(salary)
FROM employees
GROUP BY department_id;
```

```
ERROR: column "employees.name" must appear in the GROUP BY clause or be used in an aggregate function
```

A department has many names, and the database does not know which one to show. **Every column in `SELECT` must be in `GROUP BY` or inside an aggregate.**

Old versions of MySQL allowed this and returned a random name. Since 5.7 it is an error by default.

To find *who* has the highest salary in each department, you need a [window function](/learn/sql/window-functions) or a [subquery](/learn/sql/subqueries).

### More than one column

```sql
SELECT customer_id, status, COUNT(*) AS orders, SUM(amount) AS total
FROM orders
GROUP BY customer_id, status
ORDER BY customer_id, status;
```

| customer_id | status | orders | total |
|---|---|---|---|
| 1 | paid | 2 | 1200 |
| 1 | refunded | 1 | 300 |
| 2 | paid | 3 | 2500 |

There is one group for each *pair* of customer and status that exists.

## HAVING

`WHERE` filters rows **before** they are grouped. `HAVING` filters groups **after**.

```sql
SELECT department_id, COUNT(*) AS people
FROM employees
WHERE salary >= 60000
GROUP BY department_id
HAVING COUNT(*) >= 2
ORDER BY department_id;
```

| department_id | people |
|---|---|
| 1 | 3 |
| 2 | 3 |

1. `WHERE` keeps people who earn at least 60000.
2. `GROUP BY` puts them into departments.
3. `HAVING` keeps departments with 2 or more of them.

| | WHERE | HAVING |
|---|---|---|
| Filters | Rows | Groups |
| Runs | Before `GROUP BY` | After `GROUP BY` |
| Can use `COUNT`, `SUM`... | No | Yes |

If a condition can go in either place, use `WHERE`. There are fewer rows to group.

## Counting with a Condition

Put a `CASE` inside the aggregate to get several counts in one query.

```sql
SELECT customer_id,
  SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid,
  SUM(CASE WHEN status = 'refunded' THEN amount ELSE 0 END) AS refunded
FROM orders
GROUP BY customer_id
ORDER BY customer_id;
```

| customer_id | paid | refunded |
|---|---|---|
| 1 | 1200 | 300 |
| 2 | 2500 | 0 |

This turns rows into columns, which is called a **pivot**. PostgreSQL has a shorter form, `SUM(amount) FILTER (WHERE status = 'paid')`.

## Joining Text from a Group

```sql
SELECT department_id, STRING_AGG(name, ', ' ORDER BY name) AS people
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id
ORDER BY department_id;
```

| department_id | people |
|---|---|
| 1 | Asha, Meera, Rohan |
| 2 | Dev, Kabir, Sara |
| 3 | Isha |

In MySQL: `GROUP_CONCAT(name ORDER BY name SEPARATOR ', ')`.

## Subtotals

`ROLLUP` adds a total row. Its group column is `NULL`.

```sql
SELECT status, SUM(amount) AS total
FROM orders
GROUP BY ROLLUP (status)
ORDER BY status NULLS LAST;
```

| status | total |
|---|---|
| paid | 3700 |
| refunded | 300 |
| NULL | 4000 |

In MySQL: `GROUP BY status WITH ROLLUP`.

## Interview Questions

<details>
<summary>What is the difference between WHERE and HAVING?</summary>

`WHERE` filters rows before grouping and cannot use aggregates. `HAVING` filters groups after grouping and can.

</details>

<details>
<summary>What is the difference between COUNT(*), COUNT(1) and COUNT(column)?</summary>

`COUNT(*)` and `COUNT(1)` both count rows, and there is no real speed difference in modern databases. `COUNT(column)` skips the rows where that column is `NULL`.

</details>

<details>
<summary>How do you find duplicate emails?</summary>

```sql
SELECT email, COUNT(*) AS times
FROM users
GROUP BY email
HAVING COUNT(*) > 1;
```

</details>

<details>
<summary>Can you use HAVING without GROUP BY?</summary>

Yes. The whole table is one group. `SELECT SUM(amount) FROM orders HAVING SUM(amount) > 1000` returns one row or none.

</details>

<details>
<summary>How do you find customers who bought both product A and product B?</summary>

```sql
SELECT customer_id
FROM purchases
WHERE product IN ('A', 'B')
GROUP BY customer_id
HAVING COUNT(DISTINCT product) = 2;
```

`DISTINCT` matters. Without it, somebody who bought A twice would also match.

</details>
