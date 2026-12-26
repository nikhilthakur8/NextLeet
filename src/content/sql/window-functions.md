---
id: 6b30c0de0000000000000209
number: 9
title: Window Functions
description: "Ranks, running totals and previous rows, without losing any rows to GROUP BY."
---

`GROUP BY` turns many rows into one. A **window function** also looks at many rows, but it **keeps every row** and adds a new column. It is the most useful topic for harder SQL interviews.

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

## OVER

```sql
SELECT name, department_id, salary,
  ROUND(AVG(salary) OVER (PARTITION BY department_id), 2) AS department_average
FROM employees
WHERE department_id IN (1, 2)
ORDER BY id;
```

| name | department_id | salary | department_average |
|---|---|---|---|
| Asha | 1 | 120000 | 103333.33 |
| Rohan | 1 | 95000 | 103333.33 |
| Meera | 1 | 95000 | 103333.33 |
| Kabir | 2 | 70000 | 68333.33 |
| Sara | 2 | 60000 | 68333.33 |
| Dev | 2 | 75000 | 68333.33 |

All 6 rows are still there, and each one shows the average of its own department.

- `OVER` makes it a window function.
- `PARTITION BY` divides the rows into groups. Without it, all the rows are one group.
- `ORDER BY` inside `OVER` puts each group in order. You need it for ranks and running totals.

## Ranking

```sql
SELECT name, salary,
  ROW_NUMBER() OVER (ORDER BY salary DESC, id) AS row_number,
  RANK() OVER (ORDER BY salary DESC) AS rank,
  DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rank
FROM employees
WHERE department_id IN (1, 2)
ORDER BY salary DESC, id;
```

| name | salary | row_number | rank | dense_rank |
|---|---|---|---|---|
| Asha | 120000 | 1 | 1 | 1 |
| Rohan | 95000 | 2 | 2 | 2 |
| Meera | 95000 | 3 | 2 | 2 |
| Dev | 75000 | 4 | 4 | 3 |
| Kabir | 70000 | 5 | 5 | 4 |
| Sara | 60000 | 6 | 6 | 5 |

Rohan and Meera have the same salary:

| Function | Equal rows | Next number |
|---|---|---|
| `ROW_NUMBER` | Different numbers | 4 |
| `RANK` | Same number | 4, it skips 3 |
| `DENSE_RANK` | Same number | 3, no gap |

"The 2nd highest salary" usually means `DENSE_RANK`.

### Top N in each group

**Wanted**: the 2 highest salaries in each department.

A window function runs after `WHERE`, so you cannot filter on it directly:

```sql
SELECT name, department_id
FROM employees
WHERE DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) <= 2;
```

```
ERROR: window functions are not allowed in WHERE
```

Calculate it in a CTE, then filter:

```sql
WITH ranked AS (
  SELECT id, name, department_id, salary,
    DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS position
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT department_id, name, salary, position
FROM ranked
WHERE position <= 2
ORDER BY department_id, position, id;
```

| department_id | name | salary | position |
|---|---|---|---|
| 1 | Asha | 120000 | 1 |
| 1 | Rohan | 95000 | 2 |
| 1 | Meera | 95000 | 2 |
| 2 | Dev | 75000 | 1 |
| 2 | Kabir | 70000 | 2 |
| 3 | Isha | 55000 | 1 |

Department 1 has three people, because two of them share second place. With `ROW_NUMBER` you would get exactly two.

## Previous and Next Row

`LAG` reads the row before, and `LEAD` reads the row after.

**Wanted**: how much sales changed from month to month.

```sql
WITH monthly AS (
  SELECT EXTRACT(MONTH FROM ordered_on) AS month, SUM(amount) AS total
  FROM orders
  WHERE status = 'paid'
  GROUP BY EXTRACT(MONTH FROM ordered_on)
)
SELECT month, total,
  LAG(total) OVER (ORDER BY month) AS previous,
  total - LAG(total) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;
```

| month | total | previous | change |
|---|---|---|---|
| 1 | 1700 | NULL | NULL |
| 2 | 1100 | 1700 | -600 |
| 3 | 900 | 1100 | -200 |

The first row has nothing before it, so `LAG` returns `NULL`. `LAG(total, 1, 0)` returns 0 in that case.

## Running Totals

Add `ORDER BY` to `SUM`, and it adds up row by row.

```sql
SELECT id, ordered_on, amount,
  SUM(amount) OVER (ORDER BY ordered_on, id) AS running_total
FROM orders
WHERE status = 'paid'
ORDER BY ordered_on, id;
```

| id | ordered_on | amount | running_total |
|---|---|---|---|
| 101 | 2026-01-05 | 500 | 500 |
| 102 | 2026-01-05 | 1200 | 1700 |
| 104 | 2026-02-02 | 700 | 2400 |
| 105 | 2026-02-20 | 400 | 2800 |
| 106 | 2026-03-11 | 900 | 3700 |

Add `PARTITION BY customer_id` to start again for each customer.

### Frames

The **frame** says which rows around the current one to use. This is the average of the current order and the two before it:

```sql
SELECT id, amount,
  ROUND(AVG(amount) OVER (
    ORDER BY id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ), 2) AS moving_average
FROM orders
ORDER BY id;
```

| id | amount | moving_average |
|---|---|---|
| 101 | 500 | 500.00 |
| 102 | 1200 | 850.00 |
| 103 | 300 | 666.67 |
| 104 | 700 | 733.33 |
| 105 | 400 | 466.67 |
| 106 | 900 | 666.67 |

### ROWS and RANGE

With `ORDER BY` and no frame, the default is `RANGE`, which treats rows with the **same value** as one step. Orders 101 and 102 are from the same day:

```sql
SELECT id, ordered_on, amount,
  SUM(amount) OVER (ORDER BY ordered_on) AS default_frame,
  SUM(amount) OVER (ORDER BY ordered_on, id ROWS UNBOUNDED PRECEDING) AS row_by_row
FROM orders
WHERE id <= 103
ORDER BY id;
```

| id | ordered_on | amount | default_frame | row_by_row |
|---|---|---|---|---|
| 101 | 2026-01-05 | 500 | 1700 | 500 |
| 102 | 2026-01-05 | 1200 | 1700 | 1700 |
| 103 | 2026-01-18 | 300 | 2000 | 2000 |

Both show 1700 in the default version. Write `ROWS` when you want to go row by row, and add a unique column to the order.

## First and Last Value

```sql
SELECT name, salary,
  FIRST_VALUE(name) OVER w AS highest_paid,
  LAST_VALUE(name) OVER w AS wrong_lowest,
  LAST_VALUE(name) OVER (
    ORDER BY salary DESC, id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS lowest_paid
FROM employees
WHERE department_id = 2
WINDOW w AS (ORDER BY salary DESC, id)
ORDER BY salary DESC, id;
```

| name | salary | highest_paid | wrong_lowest | lowest_paid |
|---|---|---|---|---|
| Dev | 75000 | Dev | Dev | Sara |
| Kabir | 70000 | Dev | Kabir | Sara |
| Sara | 60000 | Dev | Sara | Sara |

`LAST_VALUE` surprises people. The default frame ends at the current row, so the "last" row is the current one. Give it the full frame.

`WINDOW w AS (...)` gives a window a name, so you do not have to repeat it.

## Split into Buckets

`NTILE(n)` divides the rows into `n` groups that are as equal as possible.

```sql
SELECT name, salary, NTILE(4) OVER (ORDER BY salary DESC, id) AS quarter
FROM employees
ORDER BY salary DESC, id;
```

| name | salary | quarter |
|---|---|---|
| Asha | 120000 | 1 |
| Rohan | 95000 | 1 |
| Meera | 95000 | 2 |
| Dev | 75000 | 2 |
| Kabir | 70000 | 3 |
| Sara | 60000 | 3 |
| Isha | 55000 | 4 |
| Arjun | 50000 | 4 |

## Interview Questions

<details>
<summary>What is the difference between GROUP BY and a window function?</summary>

`GROUP BY` returns one row for each group. A window function returns every row, with the calculated value added.

</details>

<details>
<summary>What is the difference between ROW_NUMBER, RANK and DENSE_RANK?</summary>

For the values 100, 90, 90, 80: `ROW_NUMBER` gives 1, 2, 3, 4. `RANK` gives 1, 2, 2, 4. `DENSE_RANK` gives 1, 2, 2, 3.

</details>

<details>
<summary>Why can you not use a window function in WHERE?</summary>

Window functions are calculated after `WHERE`, `GROUP BY` and `HAVING`. Put the query in a CTE or subquery and filter outside. Some databases, such as BigQuery and Snowflake, have `QUALIFY` for this.

</details>

<details>
<summary>How do you get the latest order of each customer?</summary>

```sql
WITH numbered AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY customer_id ORDER BY ordered_on DESC, id DESC
  ) AS n
  FROM orders
)
SELECT * FROM numbered WHERE n = 1;
```

</details>

<details>
<summary>What is the difference between ROWS and RANGE?</summary>

`ROWS` counts physical rows. `RANGE` works with values, so rows with the same `ORDER BY` value are included together. `RANGE` is the default when there is an `ORDER BY`.

</details>
