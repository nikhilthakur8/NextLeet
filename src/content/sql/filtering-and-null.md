---
id: 6b30c0de0000000000000202
number: 2
title: Filtering and NULL
description: "AND, OR, IN, BETWEEN and LIKE, and why NULL makes rows disappear."
---

Most wrong answers in SQL come from two places: mixing `AND` with `OR`, and forgetting about `NULL`.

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

</details>

## AND and OR

`AND` is done before `OR`, like × before +.

**Wanted**: people in department 1 or 2 who earn more than 80000.

```sql
SELECT name, department_id, salary
FROM employees
WHERE department_id = 2 OR department_id = 1 AND salary > 80000
ORDER BY id;
```

| name | department_id | salary |
|---|---|---|
| Asha | 1 | 120000 |
| Rohan | 1 | 95000 |
| Meera | 1 | 95000 |
| Kabir | 2 | 70000 |
| Sara | 2 | 60000 |
| Dev | 2 | 75000 |

All of department 2 is there, whatever they earn. The database read it as `department_id = 2 OR (department_id = 1 AND salary > 80000)`. Add brackets:

```sql
SELECT name, department_id, salary
FROM employees
WHERE (department_id = 2 OR department_id = 1) AND salary > 80000
ORDER BY id;
```

| name | department_id | salary |
|---|---|---|
| Asha | 1 | 120000 |
| Rohan | 1 | 95000 |
| Meera | 1 | 95000 |

## IN, BETWEEN and LIKE

### IN

`IN` checks a list. It is a shorter way to write many `OR`s.

```sql
SELECT name, department_id
FROM employees
WHERE department_id IN (2, 3)
ORDER BY id;
```

| name | department_id |
|---|---|
| Kabir | 2 |
| Sara | 2 |
| Dev | 2 |
| Isha | 3 |

### BETWEEN

`BETWEEN` includes **both** ends.

```sql
SELECT name, salary
FROM employees
WHERE salary BETWEEN 55000 AND 70000
ORDER BY salary;
```

| name | salary |
|---|---|
| Isha | 55000 |
| Sara | 60000 |
| Kabir | 70000 |

Be careful with columns that also store a time. `BETWEEN '2026-01-01' AND '2026-01-31'` stops at midnight at the *start* of 31 January, so it misses almost all of that day. This is safer:

```sql
WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01'
```

### LIKE

`LIKE` matches a pattern. `%` is any number of characters, and `_` is exactly one.

```sql
SELECT name
FROM employees
WHERE name LIKE 'A%' OR name LIKE '_a%'
ORDER BY name;
```

| name |
|---|
| Arjun |
| Asha |
| Kabir |
| Sara |

`'A%'` means "starts with A", and `'_a%'` means "the second letter is a". In PostgreSQL `LIKE` cares about upper and lower case, and `ILIKE` does not. In MySQL `LIKE` usually ignores case.

## NULL Means Unknown

`NULL` is not zero and not an empty string. It means *there is no value here*. So comparing it with anything gives `NULL`, not true or false.

```sql
SELECT NULL = NULL AS equal, NULL <> 5 AS not_equal, 10 + NULL AS sum, NULL IS NULL AS is_null;
```

| equal | not_equal | sum | is_null |
|---|---|---|---|
| NULL | NULL | NULL | true |

`WHERE` keeps a row only when the condition is **true**. `NULL` is not true, so the row is dropped.

```sql
SELECT name, bonus
FROM employees
WHERE bonus = NULL;
```

*No rows.*

Use `IS NULL` or `IS NOT NULL`:

```sql
SELECT name, bonus
FROM employees
WHERE bonus IS NULL
ORDER BY id;
```

| name | bonus |
|---|---|
| Rohan | NULL |
| Sara | NULL |
| Isha | NULL |
| Arjun | NULL |

### The missing rows

**Wanted**: everybody whose bonus is not 5000.

```sql
SELECT name, bonus
FROM employees
WHERE bonus <> 5000
ORDER BY id;
```

| name | bonus |
|---|---|
| Asha | 10000 |
| Kabir | 8000 |
| Dev | 3000 |

Four people have no bonus, and all four are missing. Ask for them too:

```sql
SELECT name, bonus
FROM employees
WHERE bonus <> 5000 OR bonus IS NULL
ORDER BY id;
```

| name | bonus |
|---|---|
| Asha | 10000 |
| Rohan | NULL |
| Kabir | 8000 |
| Sara | NULL |
| Dev | 3000 |
| Isha | NULL |
| Arjun | NULL |

PostgreSQL has a shorter way, `bonus IS DISTINCT FROM 5000`. In MySQL it is `NOT (bonus <=> 5000)`.

### AND, OR and NOT with NULL

| A | B | A AND B | A OR B |
|---|---|---|---|
| true | NULL | NULL | true |
| false | NULL | false | NULL |
| NULL | NULL | NULL | NULL |

`NOT NULL` is also `NULL`. Read `NULL` as "I don't know". *False AND I don't know* is false, because one false is enough.

## The NOT IN Trap

**Wanted**: departments with no employees. The answer should be Marketing.

```sql
SELECT name
FROM departments
WHERE id NOT IN (SELECT department_id FROM employees);
```

*No rows.*

Nothing! Arjun's `department_id` is `NULL`, so the check for Marketing becomes `4 <> 1 AND 4 <> 2 AND ... AND 4 <> NULL`. The last part is unknown, so the whole condition is never true.

**One `NULL` in the list makes `NOT IN` return no rows.** `NOT EXISTS` does not have this problem:

```sql
SELECT name
FROM departments d
WHERE NOT EXISTS (
  SELECT 1 FROM employees e WHERE e.department_id = d.id
);
```

| name |
|---|
| Marketing |

## Replacing NULL

`COALESCE` returns the first value that is not `NULL`.

```sql
SELECT name, salary + bonus AS wrong_total, salary + COALESCE(bonus, 0) AS total
FROM employees
WHERE id <= 3
ORDER BY id;
```

| name | wrong_total | total |
|---|---|---|
| Asha | 130000 | 130000 |
| Rohan | NULL | 95000 |
| Meera | 100000 | 100000 |

`NULLIF(a, b)` does the opposite. It returns `NULL` when the two are equal, which avoids an error when you divide by zero: `total / NULLIF(count, 0)`.

## NULL When Sorting

| Database | `ORDER BY bonus` puts NULLs |
|---|---|
| PostgreSQL, Oracle | Last |
| MySQL, SQL Server, SQLite | First |

In PostgreSQL you can choose:

```sql
SELECT name, bonus
FROM employees
ORDER BY bonus DESC NULLS LAST, id;
```

| name | bonus |
|---|---|
| Asha | 10000 |
| Kabir | 8000 |
| Meera | 5000 |
| Dev | 3000 |
| Rohan | NULL |
| Sara | NULL |
| Isha | NULL |
| Arjun | NULL |

In MySQL, write `ORDER BY bonus IS NULL, bonus DESC`.

## Interview Questions

<details>
<summary>What is the difference between NULL, 0 and an empty string?</summary>

`0` and `''` are real values that you can compare. `NULL` means that there is no value. Oracle is the exception: it stores an empty string as `NULL`.

</details>

<details>
<summary>Why does WHERE column = NULL return nothing?</summary>

A comparison with `NULL` gives `NULL`, and `WHERE` keeps only true. Use `IS NULL`.

</details>

<details>
<summary>NOT IN or NOT EXISTS: which is safer?</summary>

`NOT EXISTS`. If the subquery of `NOT IN` returns even one `NULL`, the result is empty. If you use `NOT IN`, add `WHERE column IS NOT NULL` inside the subquery.

</details>

<details>
<summary>A table has 100 rows. WHERE x = 1 returns 40 and WHERE x &lt;&gt; 1 returns 50. Where are the other 10?</summary>

In those rows `x` is `NULL`. They match neither condition.

</details>

<details>
<summary>Can a UNIQUE column have many NULLs?</summary>

In PostgreSQL, MySQL and Oracle, yes, because two unknown values are not equal. SQL Server allows only one.

</details>
