---
id: 6b30c0de0000000000000207
number: 7
title: Set Operations
description: "Stack results on top of each other with UNION, INTERSECT and EXCEPT."
---

A join puts tables **side by side**. A set operation puts results **on top of each other**.

<details>
<summary>The sample tables</summary>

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

</details>

## The Rules

- Both queries must return the same number of columns.
- The types must match, column by column.
- The column names come from the first query.
- One `ORDER BY` at the end sorts the whole result.

## UNION and UNION ALL

**Wanted**: every city where we have a customer or a department.

```sql
SELECT city FROM customers
UNION
SELECT city FROM departments
ORDER BY city;
```

| city |
|---|
| Bengaluru |
| Delhi |
| Jaipur |
| Mumbai |
| Pune |

`UNION` removes repeated rows. `UNION ALL` keeps them:

```sql
SELECT city FROM customers
UNION ALL
SELECT city FROM departments
ORDER BY city;
```

| city |
|---|
| Bengaluru |
| Delhi |
| Delhi |
| Jaipur |
| Mumbai |
| Mumbai |
| Pune |

`UNION` must compare all the rows to find the repeated ones, so it is slower. **Use `UNION ALL` unless you need to remove duplicates.**

### Mark where a row came from

```sql
SELECT 'customer' AS source, name FROM customers
UNION ALL
SELECT 'department', name FROM departments
ORDER BY source, name;
```

| source | name |
|---|---|
| customer | Neha |
| customer | Vikram |
| customer | Zoya |
| department | Engineering |
| department | HR |
| department | Marketing |
| department | Sales |

## INTERSECT

Rows that are in **both** results.

```sql
SELECT city FROM customers
INTERSECT
SELECT city FROM departments
ORDER BY city;
```

| city |
|---|
| Delhi |
| Mumbai |

## EXCEPT

Rows in the **first** result that are not in the second. The order of the queries matters. Oracle has traditionally called it `MINUS`.

```sql
SELECT city FROM customers
EXCEPT
SELECT city FROM departments;
```

| city |
|---|
| Jaipur |

MySQL has `INTERSECT` and `EXCEPT` since version 8.0.31. In older versions, use `EXISTS` and `NOT EXISTS`.

## NULL in Set Operations

`=` says that two `NULL`s are not equal. Set operations treat them as **the same**:

```sql
SELECT NULL AS value
UNION
SELECT NULL;
```

| value |
|---|
| NULL |

`DISTINCT` and `GROUP BY` also work this way.

## Compare Two Tables

To check that two tables have the same rows, look for differences in both directions:

```sql
(SELECT * FROM a EXCEPT SELECT * FROM b)
UNION ALL
(SELECT * FROM b EXCEPT SELECT * FROM a);
```

No rows means that they hold the same data. `EXCEPT` ignores duplicates, so compare `COUNT(*)` as well.

## Interview Questions

<details>
<summary>What is the difference between UNION and UNION ALL?</summary>

`UNION` removes duplicate rows, and `UNION ALL` keeps them. `UNION ALL` is faster, because it does not need to look for duplicates.

</details>

<details>
<summary>What is the difference between UNION and JOIN?</summary>

`UNION` adds rows from another result, below. `JOIN` adds columns from another table, beside.

</details>

<details>
<summary>UNION removed rows that were repeated inside the first table. Is this a bug?</summary>

No. `UNION` removes duplicates from the whole result, also when both copies come from the same query.

</details>

<details>
<summary>How do you write INTERSECT without INTERSECT?</summary>

```sql
SELECT DISTINCT c.city
FROM customers c
WHERE EXISTS (SELECT 1 FROM departments d WHERE d.city = c.city);
```

The only difference is `NULL`: `INTERSECT` matches two `NULL`s, and `=` does not.

</details>
