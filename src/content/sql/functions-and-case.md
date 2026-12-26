---
id: 6b30c0de0000000000000203
number: 3
title: Functions and CASE
description: "If-else with CASE, and the text, number and date functions you will really use."
---

A **function** takes a value from each row and returns a new one. This chapter covers the ones that come up most, and where MySQL and PostgreSQL differ.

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

## CASE

`CASE` is the if-else of SQL. It checks the conditions from top to bottom and stops at the first true one.

```sql
SELECT name, salary,
  CASE
    WHEN salary >= 90000 THEN 'high'
    WHEN salary >= 60000 THEN 'medium'
    ELSE 'low'
  END AS level
FROM employees
ORDER BY id;
```

| name | salary | level |
|---|---|---|
| Asha | 120000 | high |
| Rohan | 95000 | high |
| Meera | 95000 | high |
| Kabir | 70000 | medium |
| Sara | 60000 | medium |
| Dev | 75000 | medium |
| Isha | 55000 | low |
| Arjun | 50000 | low |

- The order matters. If `salary >= 60000` came first, nobody would be `high`.
- Without `ELSE`, a row that matches nothing gets `NULL`.

`CASE` also works in `ORDER BY`. This puts refunded orders first:

```sql
SELECT id, status, amount
FROM orders
ORDER BY CASE WHEN status = 'refunded' THEN 0 ELSE 1 END, amount DESC;
```

| id | status | amount |
|---|---|---|
| 103 | refunded | 300 |
| 102 | paid | 1200 |
| 106 | paid | 900 |
| 104 | paid | 700 |
| 101 | paid | 500 |
| 105 | paid | 400 |

## Text

```sql
SELECT
  UPPER('asha') AS upper,
  LENGTH('Kabir') AS length,
  SUBSTRING('NextLeet', 1, 4) AS part,
  REPLACE('2026-01-05', '-', '/') AS replaced,
  TRIM('  hi  ') AS trimmed,
  CONCAT('Asha', ' ', 'Rao') AS joined;
```

| upper | length | part | replaced | trimmed | joined |
|---|---|---|---|---|---|
| ASHA | 5 | Next | 2026/01/05 | hi | Asha Rao |

Positions start at **1**, not 0.

| Task | PostgreSQL | MySQL |
|---|---|---|
| Join text | `a \|\| b` or `CONCAT(a, b)` | `CONCAT(a, b)` |
| Count characters | `LENGTH(a)` | `CHAR_LENGTH(a)` (`LENGTH` counts bytes) |
| Join many rows | `STRING_AGG(name, ', ')` | `GROUP_CONCAT(name)` |

**Interview favourite**: make the first letter capital and the rest small.

```sql
SELECT CONCAT(UPPER(SUBSTRING('aSHA', 1, 1)), LOWER(SUBSTRING('aSHA', 2))) AS fixed;
```

| fixed |
|---|
| Asha |

## Numbers

```sql
SELECT ROUND(12.345, 2) AS round, CEIL(12.1) AS ceil, FLOOR(12.9) AS floor, MOD(17, 5) AS remainder, ABS(-8) AS abs;
```

| round | ceil | floor | remainder | abs |
|---|---|---|---|---|
| 12.35 | 13 | 12 | 2 | 8 |

### Integer division

```sql
SELECT 7 / 2 AS whole, 7 / 2.0 AS exact, ROUND(7 / 2.0, 1) AS rounded;
```

| whole | exact | rounded |
|---|---|---|
| 3 | 3.5000000000000000 | 3.5 |

In PostgreSQL and SQL Server, a whole number divided by a whole number gives a whole number, so `7 / 2` is `3`. In MySQL it is `3.5`. Percentages often become 0 because of this. Multiply by `100.0` first:

```sql
SELECT
  COUNT(CASE WHEN status = 'refunded' THEN 1 END) / COUNT(*) * 100 AS wrong,
  ROUND(100.0 * COUNT(CASE WHEN status = 'refunded' THEN 1 END) / COUNT(*), 1) AS refund_percent
FROM orders;
```

| wrong | refund_percent |
|---|---|
| 0 | 16.7 |

## Dates

```sql
SELECT name, hired_on,
  EXTRACT(YEAR FROM hired_on) AS year,
  EXTRACT(MONTH FROM hired_on) AS month,
  DATE '2026-01-01' - hired_on AS days_worked
FROM employees
WHERE id <= 3
ORDER BY id;
```

| name | hired_on | year | month | days_worked |
|---|---|---|---|---|
| Asha | 2019-04-01 | 2019 | 4 | 2467 |
| Rohan | 2020-07-15 | 2020 | 7 | 1996 |
| Meera | 2021-01-10 | 2021 | 1 | 1817 |

| Task | PostgreSQL | MySQL |
|---|---|---|
| Today | `CURRENT_DATE` | `CURRENT_DATE` |
| Now | `NOW()` | `NOW()` |
| Year | `EXTRACT(YEAR FROM d)` | `YEAR(d)` or `EXTRACT(YEAR FROM d)` |
| Add 7 days | `d + INTERVAL '7 days'` | `d + INTERVAL 7 DAY` |
| Days between | `a - b` | `DATEDIFF(a, b)` |
| Format | `TO_CHAR(d, 'YYYY-MM')` | `DATE_FORMAT(d, '%Y-%m')` |

Orders per month:

```sql
SELECT TO_CHAR(ordered_on, 'YYYY-MM') AS month, COUNT(*) AS orders
FROM orders
GROUP BY TO_CHAR(ordered_on, 'YYYY-MM')
ORDER BY month;
```

| month | orders |
|---|---|
| 2026-01 | 3 |
| 2026-02 | 2 |
| 2026-03 | 1 |

### Do not wrap the column in a filter

`WHERE EXTRACT(YEAR FROM ordered_on) = 2026` must calculate the year for every row, so a normal [index](/learn/dbms/indexing) on `ordered_on` cannot help. Compare the column itself:

```sql
SELECT COUNT(*) AS orders_in_january
FROM orders
WHERE ordered_on >= '2026-01-01' AND ordered_on < '2026-02-01';
```

| orders_in_january |
|---|
| 3 |

## Changing the Type

```sql
SELECT CAST('42' AS INT) + 1 AS number, CAST(99.7 AS INT) AS rounded, CAST('2026-01-05' AS DATE) AS date;
```

| number | rounded | date |
|---|---|---|
| 43 | 100 | 2026-01-05 |

PostgreSQL also has the short form `'42'::INT`. In MySQL, `CAST` to a whole number uses `SIGNED`: `CAST('42' AS SIGNED)`.

## Interview Questions

<details>
<summary>What does CASE return when no condition matches and there is no ELSE?</summary>

`NULL`.

</details>

<details>
<summary>A percentage query always returns 0. Why?</summary>

Integer division. `3 / 10` is `0` before you multiply by 100. Multiply by `100.0` first, or cast one side to a decimal.

</details>

<details>
<summary>How do you swap 'M' and 'F' in a column with one UPDATE?</summary>

```sql
UPDATE people
SET gender = CASE gender WHEN 'M' THEN 'F' WHEN 'F' THEN 'M' ELSE gender END;
```

Two separate updates would not work. After the first one, everybody has the same value.

</details>

<details>
<summary>Why is WHERE YEAR(created_at) = 2026 slow on a large table?</summary>

The function hides the column from the index, so the database checks every row. Use a range: `created_at >= '2026-01-01' AND created_at < '2027-01-01'`.

</details>

<details>
<summary>What is the difference between CHAR_LENGTH and LENGTH in MySQL?</summary>

`CHAR_LENGTH` counts characters, and `LENGTH` counts bytes. For `'é'` in UTF-8 they return 1 and 2.

</details>
