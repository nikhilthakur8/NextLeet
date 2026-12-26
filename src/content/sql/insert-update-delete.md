---
id: 6b30c0de000000000000020a
number: 10
title: INSERT, UPDATE and DELETE
description: "Change data safely: upserts, updates from another table, and DELETE vs TRUNCATE vs DROP."
---

Reading data is safe. Changing it is not, and one missing `WHERE` can change every row in the table.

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

## INSERT

```sql
INSERT INTO customers (id, name, city)
VALUES
  (4, 'Omar', 'Pune'),
  (5, 'Tina', NULL);
```

Always write the column names. Without them, the query breaks when somebody adds a column. A column that you leave out gets its default value, or `NULL`.

### Get the new row back

```sql
INSERT INTO customers (id, name, city)
VALUES (6, 'Leo', 'Delhi')
RETURNING id, name;
```

| id | name |
|---|---|
| 6 | Leo |

PostgreSQL, SQLite and MariaDB have `RETURNING`. In MySQL, `LAST_INSERT_ID()` gives you the new auto-increment id.

### Copy rows from a query

```sql
CREATE TABLE big_orders (id INT PRIMARY KEY, amount INT);

INSERT INTO big_orders (id, amount)
SELECT id, amount FROM orders WHERE amount >= 700;
```

```sql
SELECT * FROM big_orders ORDER BY id;
```

| id | amount |
|---|---|
| 102 | 1200 |
| 104 | 700 |
| 106 | 900 |

## UPDATE

```sql
UPDATE customers
SET city = 'Goa'
WHERE id = 5
RETURNING id, name, city;
```

| id | name | city |
|---|---|---|
| 5 | Tina | Goa |

**Without `WHERE`, it changes every row.** Before an important update, run a `SELECT` with the same `WHERE` and look at the rows.

The new value can use the old one: `SET amount = amount + 50`.

### Update from another table

**Wanted**: set the status to `review` for the paid orders of customers from Mumbai.

```sql
UPDATE orders
SET status = 'review'
FROM customers
WHERE customers.id = orders.customer_id
  AND customers.city = 'Mumbai'
  AND orders.status = 'paid'
RETURNING orders.id, orders.status;
```

| id | status |
|---|---|
| 102 | review |
| 105 | review |
| 106 | review |

MySQL writes the same thing with a join:

```sql
UPDATE orders o
JOIN customers c ON c.id = o.customer_id
SET o.status = 'review'
WHERE c.city = 'Mumbai' AND o.status = 'paid';
```

## Upsert

**Insert the row, or update it if it already exists.** The table needs a primary key or a unique constraint, so that the database can see the conflict.

```sql
INSERT INTO customers (id, name, city)
VALUES (1, 'Neha', 'Noida')
ON CONFLICT (id) DO UPDATE SET city = EXCLUDED.city
RETURNING id, name, city;
```

| id | name | city |
|---|---|---|
| 1 | Neha | Noida |

`EXCLUDED` is the row that you tried to insert. To keep the old row and ignore the new one, write `ON CONFLICT (id) DO NOTHING`.

In MySQL:

```sql
INSERT INTO customers (id, name, city)
VALUES (1, 'Neha', 'Noida') AS new
ON DUPLICATE KEY UPDATE city = new.city;
```

Do not write "SELECT, and then INSERT if nothing was found" in your code. Two requests can both find nothing and both insert. An upsert is one step, so this cannot happen.

## DELETE

```sql
DELETE FROM customers
WHERE id >= 5
RETURNING id, name;
```

| id | name |
|---|---|
| 6 | Leo |
| 5 | Tina |

You cannot delete a row that another table points to with a [foreign key](/learn/sql/tables-and-constraints):

```sql
DELETE FROM customers WHERE id = 1;
```

```
ERROR: update or delete on table "customers" violates foreign key constraint "orders_customer_id_fkey" on table "orders"
```

### Delete duplicates and keep one

Here is a table where the same email was saved more than once:

```sql
CREATE TABLE subscribers (id INT PRIMARY KEY, email VARCHAR(100));

INSERT INTO subscribers VALUES
  (1, 'a@x.com'), (2, 'b@x.com'), (3, 'a@x.com'), (4, 'a@x.com');
```

```sql
DELETE FROM subscribers
WHERE id NOT IN (SELECT MIN(id) FROM subscribers GROUP BY email)
RETURNING id, email;
```

| id | email |
|---|---|
| 3 | a@x.com |
| 4 | a@x.com |

`MIN(id)` finds the first row for each email, and the others are deleted. MySQL does not let you read the table that you are deleting from in this way. Use a join there:

```sql
DELETE s FROM subscribers s
JOIN subscribers first ON first.email = s.email AND first.id < s.id;
```

## DELETE, TRUNCATE and DROP

| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| Removes | The rows you choose | All rows | The whole table |
| `WHERE` | Yes | No | No |
| Speed on a large table | Slow, row by row | Fast | Fast |
| Table still exists | Yes | Yes | No |
| Row triggers run | Yes | No | No |
| Restarts auto-increment | No | MySQL: yes. PostgreSQL: only with `RESTART IDENTITY` | - |
| Can you roll it back? | Yes | PostgreSQL and SQL Server: yes. MySQL and Oracle: no | Same as `TRUNCATE` |

## Transactions

A [transaction](/learn/dbms/transactions-and-acid) makes several changes succeed or fail together. It is also a safe way to try something:

```sql
BEGIN;
DELETE FROM big_orders;
SELECT COUNT(*) AS inside_transaction FROM big_orders;
```

| inside_transaction |
|---|
| 0 |

The rows look deleted, but only you can see it. Undo it:

```sql
ROLLBACK;
SELECT COUNT(*) AS after_rollback FROM big_orders;
```

| after_rollback |
|---|
| 3 |

`COMMIT` in place of `ROLLBACK` would save the change.

## Interview Questions

<details>
<summary>What is the difference between DELETE, TRUNCATE and DROP?</summary>

`DELETE` removes chosen rows, one by one. `TRUNCATE` empties the whole table quickly. `DROP` removes the table itself, with its indexes and constraints.

</details>

<details>
<summary>What is an upsert, and why is it better than checking first?</summary>

It inserts a row, or updates it if the key exists, in one statement. If you check first in your code, another request can insert the row between your check and your insert.

</details>

<details>
<summary>How do you delete 10 million old rows from a busy table?</summary>

In small batches, for example 5,000 rows at a time, with a short pause between them. One huge delete holds locks for a long time, fills the log, and makes replicas fall behind. If you do this regularly, partition the table by date and drop the old partition.

</details>

<details>
<summary>What is a soft delete?</summary>

You set a column such as `deleted_at` and keep the row. You can restore it, and the history stays. The cost is that every query must remember `WHERE deleted_at IS NULL`.

</details>

<details>
<summary>DDL, DML, DCL and TCL: what are they?</summary>

- **DDL**, structure: `CREATE`, `ALTER`, `DROP`, `TRUNCATE`
- **DML**, data: `INSERT`, `UPDATE`, `DELETE` (and `SELECT`, which some books call DQL)
- **DCL**, permissions: `GRANT`, `REVOKE`
- **TCL**, transactions: `COMMIT`, `ROLLBACK`, `SAVEPOINT`

</details>
