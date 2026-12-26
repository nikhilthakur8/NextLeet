---
id: 6b30c0de000000000000020c
number: 12
title: Views, Procedures and Triggers
description: "Save queries and logic inside the database, and when it is better not to."
---

A database can store more than tables. It can keep queries (**views**) and code (**functions, procedures and triggers**).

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

</details>

## Views

A **view** is a saved query with a name. You read it like a table.

```sql
CREATE VIEW employee_details AS
SELECT e.id, e.name, d.name AS department, e.hired_on
FROM employees e
LEFT JOIN departments d ON d.id = e.department_id;
```

```sql
SELECT name, department
FROM employee_details
WHERE department = 'Sales'
ORDER BY name;
```

| name | department |
|---|---|
| Dev | Sales |
| Kabir | Sales |
| Sara | Sales |

A view stores **no data**. The query runs each time, so the result is always up to date, and it is not faster than the query itself.

Use one to:

- Give a long query a short name.
- **Hide columns.** This view does not show the salary, so you can give people access to the view and not to the table.
- Keep old queries working after you change the tables.

### Can you update through a view?

Only if it is simple: one table, with no `GROUP BY`, `DISTINCT` or aggregates. The database must know exactly which row to change.

## Materialized Views

A **materialized view** stores the result on disk. Reading it is fast, but the data gets old until you refresh it.

```sql
CREATE MATERIALIZED VIEW department_totals AS
SELECT department_id, SUM(salary) AS total
FROM employees
WHERE department_id IS NOT NULL
GROUP BY department_id;

UPDATE employees SET salary = 65000 WHERE name = 'Sara';
```

```sql
SELECT * FROM department_totals WHERE department_id = 2;
```

| department_id | total |
|---|---|
| 2 | 205000 |

It still shows the old total. Refresh it:

```sql
REFRESH MATERIALIZED VIEW department_totals;
SELECT * FROM department_totals WHERE department_id = 2;
```

| department_id | total |
|---|---|
| 2 | 210000 |

| | View | Materialized view |
|---|---|---|
| Stores data | No | Yes |
| Speed | Same as the query | Fast |
| Up to date | Always | Only after a refresh |
| Good for | Simpler queries, hiding columns | Slow reports |

MySQL has no materialized views. People use a normal table and update it on a schedule.

## Functions

A **function** takes values and returns a result. You can use it inside a query.

```sql
CREATE FUNCTION yearly_pay(salary INT, bonus INT) RETURNS INT AS $$
  SELECT salary * 12 + COALESCE(bonus, 0);
$$ LANGUAGE sql;
```

```sql
SELECT name, yearly_pay(salary, bonus) AS yearly
FROM employees
WHERE department_id = 1
ORDER BY id;
```

| name | yearly |
|---|---|
| Asha | 1450000 |
| Rohan | 1140000 |
| Meera | 1145000 |

## Stored Procedures

A **procedure** does some work, often several changes. You run it with `CALL`.

```sql
CREATE PROCEDURE give_raise(dept INT, percent INT) AS $$
BEGIN
  IF percent > 20 THEN
    RAISE EXCEPTION 'A raise of % percent is too high', percent;
  END IF;

  UPDATE employees
  SET salary = salary + salary * percent / 100
  WHERE department_id = dept;
END;
$$ LANGUAGE plpgsql;

CALL give_raise(3, 10);
```

```sql
SELECT name, salary FROM employees WHERE department_id = 3;
```

| name | salary |
|---|---|
| Isha | 60500 |

```sql
CALL give_raise(3, 50);
```

```
ERROR: A raise of 50 percent is too high
```

The language is different in each database: PL/pgSQL in PostgreSQL, T-SQL in SQL Server, PL/SQL in Oracle.

| | Function | Procedure |
|---|---|---|
| Run with | `SELECT f(x)` | `CALL p(x)` |
| Returns | A value or a table | Nothing, or `OUT` values |
| Inside a query | Yes | No |
| `COMMIT` inside | No | Yes, in most databases |

## Triggers

A **trigger** runs by itself when a table changes. This one saves every salary change:

```sql
CREATE TABLE salary_history (
  employee_id INT,
  old_salary  INT,
  new_salary  INT
);

CREATE FUNCTION save_salary_change() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO salary_history VALUES (OLD.id, OLD.salary, NEW.salary);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER salary_changed
AFTER UPDATE ON employees
FOR EACH ROW
WHEN (OLD.salary <> NEW.salary)
EXECUTE FUNCTION save_salary_change();

UPDATE employees SET salary = 55000 WHERE name = 'Arjun';
```

```sql
SELECT * FROM salary_history;
```

| employee_id | old_salary | new_salary |
|---|---|---|
| 8 | 50000 | 55000 |

- `OLD` is the row before the change, and `NEW` is the row after it.
- A `BEFORE` trigger can change or stop the new row. An `AFTER` trigger is good for logs.

Triggers are easy to forget. They make every write slower, and somebody who reads the application code does not see them. Use them for things that must *always* happen, like an audit log.

## Interview Questions

<details>
<summary>Does a view make a query faster?</summary>

No. The database runs the query behind it each time. A materialized view is faster to read, because it stores the result.

</details>

<details>
<summary>What is the difference between a function and a stored procedure?</summary>

A function returns a result, and you use it inside a query. A procedure does some work, and you run it with `CALL`. In most databases a procedure can also control transactions.

</details>

<details>
<summary>Should business logic be in stored procedures or in the application?</summary>

Usually in the application, where it is easier to test, review, deploy and scale. Procedures are useful when the work needs many steps close to the data, or when many applications must follow the same rule.

</details>

<details>
<summary>What are the problems with triggers?</summary>

They are hidden, they slow down writes, and one trigger can start another. This makes errors hard to find.

</details>

<details>
<summary>How do you update a materialized view without blocking readers?</summary>

In PostgreSQL, use `REFRESH MATERIALIZED VIEW CONCURRENTLY`. The view needs a unique index.

</details>
