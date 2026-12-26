---
id: 6b30c0de0000000000000205
number: 5
title: Joins
description: "Inner, left, right, full, cross and self joins, and the mistakes that lose or repeat rows."
---

A **join** puts rows from two tables side by side. The condition after `ON` says which rows belong together.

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

## INNER JOIN

Keeps only the rows that have a match in **both** tables. `JOIN` alone means `INNER JOIN`.

```sql
SELECT e.name, d.name AS department
FROM employees e
JOIN departments d ON d.id = e.department_id
ORDER BY e.id;
```

| name | department |
|---|---|
| Asha | Engineering |
| Rohan | Engineering |
| Meera | Engineering |
| Kabir | Sales |
| Sara | Sales |
| Dev | Sales |
| Isha | HR |

Arjun is missing, because he has no department. Marketing is missing, because it has no employees.

`e` and `d` are table aliases. Both tables have a column called `name`, so you must say which one you mean.

## LEFT JOIN

Keeps **every row of the left table**. Where there is no match, the columns of the right table are `NULL`.

```sql
SELECT e.name, d.name AS department
FROM employees e
LEFT JOIN departments d ON d.id = e.department_id
WHERE e.id >= 6
ORDER BY e.id;
```

| name | department |
|---|---|
| Dev | Sales |
| Isha | HR |
| Arjun | NULL |

`RIGHT JOIN` is the same thing from the other side. Most people swap the tables and write a `LEFT JOIN`, because it is easier to read.

### Rows without a match

**Wanted**: customers who never ordered. Join, then keep the rows where nothing was found.

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

| name |
|---|
| Zoya |

This is called an **anti join**. Check a column that can never be `NULL` in a real row, such as the primary key.

## FULL JOIN

Keeps every row of both tables.

```sql
SELECT e.name, d.name AS department
FROM employees e
FULL JOIN departments d ON d.id = e.department_id
WHERE e.id IS NULL OR d.id IS NULL;
```

| name | department |
|---|---|
| Arjun | NULL |
| NULL | Marketing |

The `WHERE` here shows only the rows with no match. MySQL has no `FULL JOIN`. Use a `LEFT JOIN`, then `UNION ALL`, then a `RIGHT JOIN` that keeps only the rows with no match on the left.

| Join | Keeps |
|---|---|
| `INNER` | Only matches |
| `LEFT` | All of the left table, and matches |
| `RIGHT` | All of the right table, and matches |
| `FULL` | Everything from both |
| `CROSS` | Every row with every row |

## CROSS JOIN

Every row of one table with every row of the other. 3 customers and 4 departments give 12 rows. It is useful for making all combinations:

```sql
SELECT c.name, s.status
FROM customers c
CROSS JOIN (SELECT DISTINCT status FROM orders) s
ORDER BY c.id, s.status;
```

| name | status |
|---|---|
| Neha | paid |
| Neha | refunded |
| Vikram | paid |
| Vikram | refunded |
| Zoya | paid |
| Zoya | refunded |

If you forget the join condition, you get this by accident. Two tables of 10,000 rows become 100 million.

## Self Join

A table can join itself. Give it two aliases and think of them as two tables.

**Wanted**: each employee with their manager.

```sql
SELECT e.name, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;
```

| name | manager |
|---|---|
| Asha | NULL |
| Rohan | Asha |
| Meera | Asha |
| Kabir | NULL |
| Sara | Kabir |
| Dev | Kabir |
| Isha | NULL |
| Arjun | NULL |

**Interview favourite**: employees who earn more than their manager.

```sql
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;
```

| name | salary | manager | manager_salary |
|---|---|---|---|
| Dev | 75000 | Kabir | 70000 |

## ON or WHERE

For an `INNER JOIN` it makes no difference. For a `LEFT JOIN` it changes the answer.

**Wanted**: every customer, with the total of their orders from February.

```sql
SELECT c.name, SUM(o.amount) AS total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.ordered_on >= '2026-02-01' AND o.ordered_on < '2026-03-01'
GROUP BY c.id, c.name
ORDER BY c.id;
```

| name | total |
|---|---|
| Neha | 700 |
| Vikram | 400 |

Zoya is gone. Her `ordered_on` is `NULL`, so `WHERE` removed her. Put the condition in `ON`:

```sql
SELECT c.name, COALESCE(SUM(o.amount), 0) AS total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
  AND o.ordered_on >= '2026-02-01' AND o.ordered_on < '2026-03-01'
GROUP BY c.id, c.name
ORDER BY c.id;
```

| name | total |
|---|---|
| Neha | 700 |
| Vikram | 400 |
| Zoya | 0 |

- `ON` decides what counts as a match.
- `WHERE` removes rows after the join.

## Repeated Rows

A join returns one row for each **match**, not one for each row of the left table. Neha has 3 orders, so she appears 3 times:

```sql
SELECT c.name, o.id AS order_id
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE c.name = 'Neha'
ORDER BY o.id;
```

| name | order_id |
|---|---|
| Neha | 101 |
| Neha | 103 |
| Neha | 104 |

This makes sums wrong when you join two "many" tables at once. If Neha also had 2 addresses, joining both would give 6 rows, and the total would be doubled. Sum each table first in a [subquery](/learn/sql/subqueries), then join the results.

Do not hide the problem with `DISTINCT`. Find out why the rows repeat.

### Counting with a LEFT JOIN

```sql
SELECT d.name, COUNT(*) AS wrong, COUNT(e.id) AS people
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
ORDER BY d.id;
```

| name | wrong | people |
|---|---|---|
| Engineering | 3 | 3 |
| Sales | 3 | 3 |
| HR | 1 | 1 |
| Marketing | 1 | 0 |

Marketing still has one row, filled with `NULL`, so `COUNT(*)` says 1. `COUNT(e.id)` skips the `NULL` and says 0.

## Interview Questions

<details>
<summary>What is the difference between INNER JOIN and LEFT JOIN?</summary>

An inner join returns only the rows that match. A left join also returns the rows of the left table with no match, with `NULL` in the columns of the right table.

</details>

<details>
<summary>Table A has 3 rows with the value 1, and table B has 2 rows with the value 1. How many rows does an inner join on that value return?</summary>

6. Each of the 3 rows matches each of the 2 rows. A left, right or full join also returns 6.

</details>

<details>
<summary>Do NULLs match each other in a join?</summary>

No. `NULL = NULL` is not true. Rows with a `NULL` key never match in an inner join.

</details>

<details>
<summary>A LEFT JOIN is behaving like an INNER JOIN. Why?</summary>

There is probably a condition on the right table in `WHERE`. It removes the rows with `NULL`. Move the condition to `ON`.

</details>

<details>
<summary>How do you find rows in A that are not in B?</summary>

`LEFT JOIN` with `WHERE b.id IS NULL`, or `NOT EXISTS`. Avoid `NOT IN` if the column can be `NULL`.

</details>

<details>
<summary>What is NATURAL JOIN, and why avoid it?</summary>

It joins on every column with the same name in both tables. If somebody adds a `created_at` column to both, the query silently changes. Write the condition yourself.

</details>
