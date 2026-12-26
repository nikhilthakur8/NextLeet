---
id: 6b30c0de0000000000000201
number: 1
title: SELECT, WHERE and ORDER BY
description: "Read columns, filter rows, sort them, and the order in which a query really runs."
---

**SQL** is the language for asking a relational database for data. You say *what* you want, and the database decides *how* to get it.

Every result in these notes comes from running the query in PostgreSQL. Where MySQL behaves differently, the text says so.

## The Sample Tables

All the chapters use the same four small tables.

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

Some values are missing on purpose. Arjun has no department, Marketing has no employees, and Zoya has no orders. These are the rows that break queries in interviews.

<details>
<summary>Create these tables yourself</summary>

```sql
CREATE TABLE departments (
  id   INT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  city VARCHAR(50)
);

CREATE TABLE employees (
  id            INT PRIMARY KEY,
  name          VARCHAR(50) NOT NULL,
  department_id INT REFERENCES departments (id),
  manager_id    INT REFERENCES employees (id),
  salary        INT NOT NULL,
  bonus         INT,
  hired_on      DATE NOT NULL
);

CREATE TABLE customers (
  id   INT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  city VARCHAR(50)
);

CREATE TABLE orders (
  id          INT PRIMARY KEY,
  customer_id INT REFERENCES customers (id),
  amount      INT NOT NULL,
  status      VARCHAR(20) NOT NULL,
  ordered_on  DATE NOT NULL
);

INSERT INTO departments VALUES
  (1, 'Engineering', 'Bengaluru'),
  (2, 'Sales', 'Mumbai'),
  (3, 'HR', 'Delhi'),
  (4, 'Marketing', 'Pune');

INSERT INTO employees VALUES
  (1, 'Asha',  1,    NULL, 120000, 10000, '2019-04-01'),
  (2, 'Rohan', 1,    1,    95000,  NULL,  '2020-07-15'),
  (3, 'Meera', 1,    1,    95000,  5000,  '2021-01-10'),
  (4, 'Kabir', 2,    NULL, 70000,  8000,  '2018-11-05'),
  (5, 'Sara',  2,    4,    60000,  NULL,  '2022-03-20'),
  (6, 'Dev',   2,    4,    75000,  3000,  '2023-02-14'),
  (7, 'Isha',  3,    NULL, 55000,  NULL,  '2020-02-01'),
  (8, 'Arjun', NULL, NULL, 50000,  NULL,  '2023-06-12');

INSERT INTO customers VALUES
  (1, 'Neha', 'Delhi'),
  (2, 'Vikram', 'Mumbai'),
  (3, 'Zoya', 'Jaipur');

INSERT INTO orders VALUES
  (101, 1, 500,  'paid',     '2026-01-05'),
  (102, 2, 1200, 'paid',     '2026-01-05'),
  (103, 1, 300,  'refunded', '2026-01-18'),
  (104, 1, 700,  'paid',     '2026-02-02'),
  (105, 2, 400,  'paid',     '2026-02-20'),
  (106, 2, 900,  'paid',     '2026-03-11');
```

</details>

## Reading Columns

```sql
SELECT name, salary
FROM employees;
```

| name | salary |
|---|---|
| Asha | 120000 |
| Rohan | 95000 |
| Meera | 95000 |
| Kabir | 70000 |
| Sara | 60000 |
| Dev | 75000 |
| Isha | 55000 |
| Arjun | 50000 |

`SELECT *` returns every column. It is fine for exploring, but in real code name the columns. The query sends less data, and it does not change when somebody adds a column.

### Calculations and aliases

A column can be a calculation. `AS` gives it a name.

```sql
SELECT name, salary * 12 AS yearly_salary
FROM employees
WHERE id <= 3;
```

| name | yearly_salary |
|---|---|
| Asha | 1440000 |
| Rohan | 1140000 |
| Meera | 1140000 |

### DISTINCT

`DISTINCT` removes repeated rows from the result.

```sql
SELECT DISTINCT status
FROM orders
ORDER BY status;
```

| status |
|---|
| paid |
| refunded |

With two columns, `DISTINCT` looks at the pair, not at each column alone.

## Filtering Rows

`WHERE` keeps only the rows where the condition is true.

```sql
SELECT name, salary
FROM employees
WHERE salary >= 75000;
```

| name | salary |
|---|---|
| Asha | 120000 |
| Rohan | 95000 |
| Meera | 95000 |
| Dev | 75000 |

| Operator | Meaning |
|---|---|
| `=` | Equal |
| `<>` or `!=` | Not equal |
| `<`, `<=`, `>`, `>=` | Smaller or larger |
| `AND`, `OR`, `NOT` | Combine conditions |

Text and dates go in **single quotes**: `'Sales'`, `'2023-01-01'`. In standard SQL, double quotes are for column and table names.

```sql
SELECT name, hired_on
FROM employees
WHERE hired_on >= '2022-01-01';
```

| name | hired_on |
|---|---|
| Sara | 2022-03-20 |
| Dev | 2023-02-14 |
| Arjun | 2023-06-12 |

## Sorting

```sql
SELECT name, department_id, salary
FROM employees
WHERE department_id IN (1, 2)
ORDER BY department_id, salary DESC;
```

| name | department_id | salary |
|---|---|---|
| Asha | 1 | 120000 |
| Rohan | 1 | 95000 |
| Meera | 1 | 95000 |
| Dev | 2 | 75000 |
| Kabir | 2 | 70000 |
| Sara | 2 | 60000 |

The rows are sorted by department first, and by salary *inside* each department. `ASC` (smallest first) is the default.

Without `ORDER BY`, the order is not guaranteed. It may look sorted today and change tomorrow.

Rohan and Meera have the same salary, so either one can come first. When the order must always be the same, add a unique column at the end: `ORDER BY salary DESC, id`.

## Limiting Rows

```sql
SELECT name, salary
FROM employees
ORDER BY salary DESC, id
LIMIT 3;
```

| name | salary |
|---|---|
| Asha | 120000 |
| Rohan | 95000 |
| Meera | 95000 |

`OFFSET` skips rows first, which is how simple pagination works. This is page 2, with 3 rows per page:

```sql
SELECT name, salary
FROM employees
ORDER BY salary DESC, id
LIMIT 3 OFFSET 3;
```

| name | salary |
|---|---|
| Dev | 75000 |
| Kabir | 70000 |
| Sara | 60000 |

| Database | First 3 rows |
|---|---|
| MySQL, PostgreSQL, SQLite | `LIMIT 3` |
| SQL Server | `SELECT TOP 3 ...` |
| Oracle, PostgreSQL | `FETCH FIRST 3 ROWS ONLY` |

## The Order a Query Runs In

You write `SELECT` first, but the database does it late. The logical order is:

1. `FROM` and `JOIN`: find the rows
2. `WHERE`: remove rows
3. `GROUP BY`: make groups
4. `HAVING`: remove groups
5. `SELECT`: calculate the columns
6. `DISTINCT`: remove repeated rows
7. `ORDER BY`: sort
8. `LIMIT`: keep the first few

This explains a common error. `WHERE` runs before `SELECT`, so it does not know the alias yet:

```sql
SELECT name, salary * 12 AS yearly_salary
FROM employees
WHERE yearly_salary > 1000000;
```

```
ERROR: column "yearly_salary" does not exist
```

Repeat the calculation instead. `ORDER BY` runs after `SELECT`, so there the alias works.

```sql
SELECT name, salary * 12 AS yearly_salary
FROM employees
WHERE salary * 12 > 1000000
ORDER BY yearly_salary DESC, name;
```

| name | yearly_salary |
|---|---|
| Asha | 1440000 |
| Meera | 1140000 |
| Rohan | 1140000 |

## Interview Questions

<details>
<summary>In what order does a database run the parts of a query?</summary>

`FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`. This is the logical order. The optimizer may do the work differently, but the result must be the same.

</details>

<details>
<summary>Why can you use an alias in ORDER BY but not in WHERE?</summary>

`WHERE` runs before `SELECT`, so the alias does not exist yet. `ORDER BY` runs after it.

</details>

<details>
<summary>A query with no ORDER BY always returns rows in id order. Can you rely on it?</summary>

No. The database can return rows in any order. An index, an update or a new version can change it. If the order matters, write `ORDER BY`.

</details>

<details>
<summary>Why should you avoid SELECT * in an application?</summary>

It reads and sends columns you do not need, it can stop the database from answering from an index alone, and the result changes when somebody adds or moves a column.

</details>

<details>
<summary>What is wrong with ORDER BY salary LIMIT 10 OFFSET 10 for pages?</summary>

Rows with the same salary have no fixed order, so one row can appear on two pages and another on none. Add a unique column: `ORDER BY salary, id`. A large `OFFSET` is also slow, because the database reads and throws away all the skipped rows.

</details>
