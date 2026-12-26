---
id: 6b30c0de000000000000020e
number: 14
title: Classic Interview Queries
description: "The questions that come up again and again, each with a solution that you can run."
---

Cover the answer, write your own query, and then compare. Before you write, ask the interviewer about three things: **ties, `NULL`s and empty results**.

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

## Second Highest Salary

```sql
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
```

| second_highest |
|---|
| 95000 |

If there is no second salary, it returns `NULL`, which is usually what they want.

### Nth highest

```sql
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 2;
```

| salary |
|---|
| 75000 |

`OFFSET` is N − 1, so this is the 3rd highest. `DISTINCT` is important. Without it, the two people with 95000 would take places 2 and 3.

To get the people and not only the number, use `DENSE_RANK`:

```sql
WITH ranked AS (
  SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS position
  FROM employees
)
SELECT name, salary FROM ranked WHERE position = 2 ORDER BY name;
```

| name | salary |
|---|---|
| Meera | 95000 |
| Rohan | 95000 |

## Highest Salary in Each Department

```sql
WITH ranked AS (
  SELECT d.name AS department, e.name, e.salary,
    RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS position
  FROM employees e
  JOIN departments d ON d.id = e.department_id
)
SELECT department, name, salary
FROM ranked
WHERE position = 1
ORDER BY department;
```

| department | name | salary |
|---|---|---|
| Engineering | Asha | 120000 |
| HR | Isha | 55000 |
| Sales | Dev | 75000 |

Change `position = 1` to `position <= 3`, with `DENSE_RANK`, for the top 3 salaries. If two people share first place, both appear.

## Duplicates

**Find the salaries that more than one person has.**

```sql
SELECT salary, COUNT(*) AS people
FROM employees
GROUP BY salary
HAVING COUNT(*) > 1;
```

| salary | people |
|---|---|
| 95000 | 2 |

Show the full rows:

```sql
WITH counted AS (
  SELECT name, salary, COUNT(*) OVER (PARTITION BY salary) AS people
  FROM employees
)
SELECT name, salary FROM counted WHERE people > 1 ORDER BY name;
```

| name | salary |
|---|---|
| Meera | 95000 |
| Rohan | 95000 |

To delete the extra rows, see [Delete duplicates](/learn/sql/insert-update-delete#delete-duplicates-and-keep-one).

## Earns More Than the Manager

```sql
SELECT e.name
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;
```

| name |
|---|
| Dev |

## Customers Who Never Ordered

```sql
SELECT name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

| name |
|---|
| Zoya |

## Departments With No Employees

```sql
SELECT d.name
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id
WHERE e.id IS NULL;
```

| name |
|---|
| Marketing |

`NOT IN` would return nothing here, because Arjun's department is `NULL`.

## Running Total and Share of the Total

```sql
SELECT id, amount,
  SUM(amount) OVER (ORDER BY id) AS running_total,
  ROUND(100.0 * amount / SUM(amount) OVER (), 1) AS percent
FROM orders
WHERE status = 'paid'
ORDER BY id;
```

| id | amount | running_total | percent |
|---|---|---|---|
| 101 | 500 | 500 | 13.5 |
| 102 | 1200 | 1700 | 32.4 |
| 104 | 700 | 2400 | 18.9 |
| 105 | 400 | 2800 | 10.8 |
| 106 | 900 | 3700 | 24.3 |

An empty `OVER ()` uses all the rows.

## Days Between Orders

```sql
SELECT customer_id, ordered_on,
  ordered_on - LAG(ordered_on) OVER (PARTITION BY customer_id ORDER BY ordered_on) AS days_since_last
FROM orders
ORDER BY customer_id, ordered_on;
```

| customer_id | ordered_on | days_since_last |
|---|---|---|
| 1 | 2026-01-05 | NULL |
| 1 | 2026-01-18 | 13 |
| 1 | 2026-02-02 | 15 |
| 2 | 2026-01-05 | NULL |
| 2 | 2026-02-20 | 46 |
| 2 | 2026-03-11 | 19 |

## Median Salary

The middle value. With an even number of rows, it is the average of the two in the middle.

```sql
WITH ordered AS (
  SELECT salary,
    ROW_NUMBER() OVER (ORDER BY salary) AS n,
    COUNT(*) OVER () AS total
  FROM employees
)
SELECT ROUND(AVG(salary), 2) AS median
FROM ordered
WHERE n >= total / 2.0 AND n <= total / 2.0 + 1;
```

| median |
|---|
| 72500.00 |

With 8 people, this takes rows 4 and 5. PostgreSQL also has `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)`.

## Rows into Columns

**One row per customer, one column per month.**

```sql
SELECT c.name,
  COALESCE(SUM(CASE WHEN EXTRACT(MONTH FROM o.ordered_on) = 1 THEN o.amount END), 0) AS jan,
  COALESCE(SUM(CASE WHEN EXTRACT(MONTH FROM o.ordered_on) = 2 THEN o.amount END), 0) AS feb,
  COALESCE(SUM(CASE WHEN EXTRACT(MONTH FROM o.ordered_on) = 3 THEN o.amount END), 0) AS mar
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
```

| name | jan | feb | mar |
|---|---|---|---|
| Neha | 800 | 700 | 0 |
| Vikram | 1200 | 400 | 900 |
| Zoya | 0 | 0 | 0 |

## Consecutive Days

**Find users who logged in 3 or more days in a row.** This is one of the hardest common questions. It is called **gaps and islands**.

```sql
CREATE TABLE logins (user_id INT, day DATE);

INSERT INTO logins VALUES
  (1, '2026-01-01'), (1, '2026-01-02'), (1, '2026-01-03'), (1, '2026-01-07'),
  (2, '2026-01-01'), (2, '2026-01-03'), (2, '2026-01-04');
```

**The trick**: number the days of each user, and subtract the number from the date. While the days are consecutive, both grow by 1, so the result stays the same.

```sql
SELECT user_id, day,
  ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS n,
  day - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS INT) AS island
FROM logins
ORDER BY user_id, day;
```

| user_id | day | n | island |
|---|---|---|---|
| 1 | 2026-01-01 | 1 | 2025-12-31 |
| 1 | 2026-01-02 | 2 | 2025-12-31 |
| 1 | 2026-01-03 | 3 | 2025-12-31 |
| 1 | 2026-01-07 | 4 | 2026-01-03 |
| 2 | 2026-01-01 | 1 | 2025-12-31 |
| 2 | 2026-01-03 | 2 | 2026-01-01 |
| 2 | 2026-01-04 | 3 | 2026-01-01 |

Rows with the same `island` belong to one streak. Now group them:

```sql
WITH numbered AS (
  SELECT user_id, day,
    day - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS INT) AS island
  FROM (SELECT DISTINCT user_id, day FROM logins) AS days
)
SELECT user_id, MIN(day) AS first_day, MAX(day) AS last_day, COUNT(*) AS days
FROM numbered
GROUP BY user_id, island
HAVING COUNT(*) >= 3;
```

| user_id | first_day | last_day | days |
|---|---|---|---|
| 1 | 2026-01-01 | 2026-01-03 | 3 |

`DISTINCT` removes two logins on the same day, which would break the numbering. In MySQL, write `DATE_SUB(day, INTERVAL n DAY)`.

## Bought Every Product

**Find the customers who bought every product.** Count what each customer bought and compare it with the number of products.

```sql
CREATE TABLE items (id INT PRIMARY KEY);
CREATE TABLE purchases (customer_id INT, item_id INT);

INSERT INTO items VALUES (1), (2);
INSERT INTO purchases VALUES (1, 1), (1, 2), (1, 2), (2, 1), (2, 1);
```

```sql
SELECT customer_id
FROM purchases
GROUP BY customer_id
HAVING COUNT(DISTINCT item_id) = (SELECT COUNT(*) FROM items);
```

| customer_id |
|---|
| 1 |

## Which Tool for Which Question

| The question says | Use |
|---|---|
| "per", "for each" | `GROUP BY` |
| "top N per group", "latest per user" | `ROW_NUMBER` or `DENSE_RANK` |
| "compared with the previous" | `LAG` |
| "running", "so far" | `SUM() OVER (ORDER BY ...)` |
| "never", "without" | `NOT EXISTS` |
| "in a row", "streak" | Gaps and islands |
| "every", "all of" | `HAVING COUNT(DISTINCT ...) = ...` |
| "at any level", "tree" | Recursive CTE |

## Interview Questions

<details>
<summary>How should you approach a SQL question in an interview?</summary>

1. Repeat the question and ask about ties, `NULL`s and empty results.
2. Say what one row of the answer means.
3. Write it in steps with CTEs, and check each step on a few rows.
4. At the end, talk about an index if they ask about speed.

</details>

<details>
<summary>RANK, DENSE_RANK or ROW_NUMBER for "top 3 salaries per department"?</summary>

`DENSE_RANK` for the 3 highest different salaries, with everybody who earns them. `ROW_NUMBER` for exactly 3 people. Ask which one they mean.

</details>

<details>
<summary>How do you do these without window functions, for example in MySQL 5.7?</summary>

With a correlated subquery. For the top 3 salaries in each department, count how many different higher salaries there are:

```sql
SELECT e.name, e.department_id, e.salary
FROM employees e
WHERE (
  SELECT COUNT(DISTINCT x.salary)
  FROM employees x
  WHERE x.department_id = e.department_id AND x.salary > e.salary
) < 3;
```

</details>
