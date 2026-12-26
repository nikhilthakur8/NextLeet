---
id: 6b30c0de0000000000000208
number: 8
title: CTEs and Recursion
description: "Split a long query into named steps, and walk through a tree with WITH RECURSIVE."
---

A **CTE** (common table expression) is a named result that you can use in the rest of the query. It starts with `WITH`.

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

## A Query in Steps

**Wanted**: departments where the average salary is above the company average.

```sql
WITH department_average AS (
  SELECT department_id, AVG(salary) AS average
  FROM employees
  WHERE department_id IS NOT NULL
  GROUP BY department_id
)
SELECT department_id, ROUND(average, 2) AS average
FROM department_average
WHERE average > (SELECT AVG(salary) FROM employees);
```

| department_id | average |
|---|---|
| 1 | 103333.33 |

You can do the same with a subquery in `FROM`. The CTE is easier to read, because the steps go from top to bottom.

### More than one step

Separate them with commas. A later step can use an earlier one.

```sql
WITH paid AS (
  SELECT customer_id, amount
  FROM orders
  WHERE status = 'paid'
),
totals AS (
  SELECT customer_id, SUM(amount) AS total
  FROM paid
  GROUP BY customer_id
)
SELECT c.name, t.total
FROM totals t
JOIN customers c ON c.id = t.customer_id
ORDER BY t.total DESC;
```

| name | total |
|---|---|
| Vikram | 2500 |
| Neha | 1200 |

## CTE, Subquery, View or Temporary Table

| | Lives for | Use it when |
|---|---|---|
| Subquery | One place in a query | It is short and used once |
| CTE | One query | There are several steps, or you use a step twice |
| [View](/learn/sql/views-procedures-and-triggers) | Until you drop it | Many queries need it |
| Temporary table | Your connection | The result is large and you use it in many queries |

A CTE is mainly for reading. It does not promise to be faster. The database may put it into the main query, or calculate it once and keep it.

## Recursive CTEs

A **recursive CTE** uses itself. It has two parts with `UNION ALL` between them:

1. The **starting rows**.
2. A query that uses the rows from the last step to find the next ones.

It stops when a step finds no new rows.

### Count from 1 to 5

```sql
WITH RECURSIVE numbers AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM numbers WHERE n < 5
)
SELECT n FROM numbers;
```

| n |
|---|
| 1 |
| 2 |
| 3 |
| 4 |
| 5 |

Without `WHERE n < 5` it would never stop. Always write the condition that ends it.

SQL Server and Oracle write `WITH` without the word `RECURSIVE`.

### Walk through a tree

**Wanted**: everybody under Asha, at any level. First, let one more person join under Rohan, so that the tree has 3 levels:

```sql
INSERT INTO employees VALUES (9, 'Tara', 1, 2, 45000, NULL, '2024-01-08');
```

```sql
WITH RECURSIVE team AS (
  SELECT id, name, 1 AS level
  FROM employees
  WHERE name = 'Asha'

  UNION ALL

  SELECT e.id, e.name, t.level + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.id
)
SELECT name, level
FROM team
ORDER BY level, name;
```

| name | level |
|---|---|
| Asha | 1 |
| Meera | 2 |
| Rohan | 2 |
| Tara | 3 |

1. Start with Asha.
2. Find the people whose manager is Asha: Meera and Rohan.
3. Find the people whose manager is Meera or Rohan: Tara.
4. Nobody has Tara as a manager, so stop.

The same pattern works for folders, categories and comment replies. A self join needs one more join for each level, but this works for any depth.

### Fill in missing days

**Wanted**: orders per day from 3 to 6 January, also for days with none.

```sql
WITH RECURSIVE days AS (
  SELECT DATE '2026-01-03' AS day
  UNION ALL
  SELECT CAST(day + INTERVAL '1 day' AS DATE) FROM days WHERE day < '2026-01-06'
)
SELECT d.day, COUNT(o.id) AS orders
FROM days d
LEFT JOIN orders o ON o.ordered_on = d.day
GROUP BY d.day
ORDER BY d.day;
```

| day | orders |
|---|---|
| 2026-01-03 | 0 |
| 2026-01-04 | 0 |
| 2026-01-05 | 2 |
| 2026-01-06 | 0 |

`GROUP BY` alone cannot show a day with no rows. You need a list of all the days, and a `LEFT JOIN`. PostgreSQL also has `generate_series` for this.

## Interview Questions

<details>
<summary>What is a CTE, and why use one?</summary>

A named result that exists for one query. It makes a long query readable, you can use it more than once, and it can be recursive.

</details>

<details>
<summary>Is a CTE faster than a subquery?</summary>

Usually they are the same. PostgreSQL before version 12 always calculated a CTE separately, which could be slower. Newer versions merge it into the main query when it is used once and is not recursive.

</details>

<details>
<summary>How does a recursive CTE stop?</summary>

When the recursive part returns no new rows. If the data has a cycle, such as A manages B and B manages A, it can run forever. Use `UNION` in place of `UNION ALL`, or add a level limit. `UNION` helps only if the rows really repeat, so not when you also count the level.

</details>

<details>
<summary>Can you use a CTE with UPDATE or DELETE?</summary>

Yes, in PostgreSQL, SQL Server and MySQL 8. A common use is to number duplicate rows in the CTE and then delete the extra ones.

</details>
