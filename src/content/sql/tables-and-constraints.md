---
id: 6b30c0de000000000000020b
number: 11
title: Tables and Constraints
description: "Data types, primary and foreign keys, checks, and how to change a table later."
---

A good table refuses bad data. **Constraints** are the rules that do this, and they work whoever writes to the table.

## CREATE TABLE

```sql
CREATE TABLE products (
  id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku        VARCHAR(20) NOT NULL UNIQUE,
  name       VARCHAR(100) NOT NULL,
  price      DECIMAL(10, 2) NOT NULL CHECK (price > 0),
  stock      INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

```sql
INSERT INTO products (sku, name, price)
VALUES ('KB-1', 'Keyboard', 1499.00)
RETURNING id, sku, price, stock;
```

| id | sku | price | stock |
|---|---|---|---|
| 1 | KB-1 | 1499.00 | 0 |

`id` and `stock` were filled in for you. For an automatic number, PostgreSQL uses `GENERATED ... AS IDENTITY` (or the older `SERIAL`), and MySQL uses `AUTO_INCREMENT`.

## Data Types

| Data | Type | Note |
|---|---|---|
| Whole number | `INT`, `BIGINT` | `INT` ends at about 2.1 billion |
| Money | `DECIMAL(10, 2)` | Never `FLOAT` |
| Short text | `VARCHAR(n)` | |
| Long text | `TEXT` | |
| Date | `DATE` | |
| Date and time | `TIMESTAMP` | Save it in UTC |
| Yes or no | `BOOLEAN` | In MySQL it is a small number |
| Flexible data | `JSON`, `JSONB` | Not for columns you often search or join |

### Why not FLOAT for money?

A `FLOAT` is only close to the real value:

```sql
SELECT
  CAST(0.1 AS DOUBLE PRECISION) + CAST(0.2 AS DOUBLE PRECISION) AS float_sum,
  CAST(0.1 AS DECIMAL(10, 2)) + CAST(0.2 AS DECIMAL(10, 2)) AS decimal_sum;
```

| float_sum | decimal_sum |
|---|---|
| 0.30000000000000004 | 0.30 |

### CHAR and VARCHAR

`CHAR(10)` always has 10 characters, with spaces added at the end. `VARCHAR(10)` stores only what you give it, up to 10. Use `VARCHAR` unless the length is really fixed, like a country code.

## Constraints

| Constraint | Rule |
|---|---|
| `NOT NULL` | There must be a value |
| `UNIQUE` | No two rows have the same value |
| `PRIMARY KEY` | `UNIQUE` and `NOT NULL`, one per table |
| `FOREIGN KEY` | The value must exist in another table |
| `CHECK` | The condition must not be false |
| `DEFAULT` | The value to use when none is given (not really a rule) |

Each one stops a bad row with an error:

```sql
INSERT INTO products (sku, name, price) VALUES ('KB-1', 'Other keyboard', 999);
```

```
ERROR: duplicate key value violates unique constraint "products_sku_key"
```

```sql
INSERT INTO products (sku, name, price) VALUES ('MS-1', 'Mouse', -5);
```

```
ERROR: new row for relation "products" violates check constraint "products_price_check"
```

```sql
INSERT INTO products (sku, price) VALUES ('MS-1', 499);
```

```
ERROR: null value in column "name" of relation "products" violates not-null constraint
```

A `CHECK` passes when the result is `NULL`. `CHECK (price > 0)` alone would allow a missing price, so `NOT NULL` is there too. MySQL ignores `CHECK` before version 8.0.16.

### A key with more than one column

```sql
CREATE TABLE cart_items (
  cart_id    INT,
  product_id INT REFERENCES products (id),
  quantity   INT NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (cart_id, product_id)
);
```

A product can be in many carts, but only once in each cart.

## Foreign Keys

A **foreign key** makes sure that the row you point to really exists.

```sql
INSERT INTO cart_items VALUES (1, 999, 2);
```

```
ERROR: insert or update on table "cart_items" violates foreign key constraint "cart_items_product_id_fkey"
```

### What happens when the parent is deleted?

| Option | The child rows |
|---|---|
| `NO ACTION` or `RESTRICT` | The delete fails (`NO ACTION` is the default) |
| `CASCADE` | Are deleted too |
| `SET NULL` | Stay, with the key set to `NULL` |

```sql
CREATE TABLE posts (
  id    INT PRIMARY KEY,
  title VARCHAR(100)
);

CREATE TABLE comments (
  id      INT PRIMARY KEY,
  post_id INT REFERENCES posts (id) ON DELETE CASCADE,
  body    TEXT
);

INSERT INTO posts VALUES (1, 'Hello'), (2, 'Joins');
INSERT INTO comments VALUES (1, 1, 'Nice'), (2, 1, 'Thanks'), (3, 2, 'Clear');

DELETE FROM posts WHERE id = 1;
```

```sql
SELECT * FROM comments;
```

| id | post_id | body |
|---|---|---|
| 3 | 2 | Clear |

The two comments of post 1 are gone. `CASCADE` is good for data that has no meaning alone. It is dangerous for things like payments.

**Index your foreign keys.** PostgreSQL does not do it for you. Without an index, every delete of a parent row searches the whole child table. MySQL (InnoDB) creates the index itself.

## ALTER TABLE

```sql
ALTER TABLE products ADD COLUMN color VARCHAR(20);
ALTER TABLE products RENAME COLUMN color TO colour;
ALTER TABLE products ADD CONSTRAINT stock_not_negative CHECK (stock >= 0);
ALTER TABLE products DROP COLUMN colour;
```

Give your constraints a name. The error message is clearer, and you can drop the constraint later:

```sql
UPDATE products SET stock = -1;
```

```
ERROR: new row for relation "products" violates check constraint "stock_not_negative"
```

### On a large live table

Some changes lock the table or rewrite every row. To add a required column to a busy table:

1. Add the column and allow `NULL`.
2. Fill in the old rows, in small batches.
3. Add `NOT NULL`.

## Interview Questions

<details>
<summary>What is the difference between a primary key and a unique constraint?</summary>

A table has one primary key, and it cannot be `NULL`. It can have many unique constraints, and those columns can be `NULL`. Both create an index.

</details>

<details>
<summary>Should the primary key be an auto-increment number or a UUID?</summary>

A number is small and is added in order, so inserts are fast. But it shows how many rows you have, and it is easy to guess the next one. A UUID can be created anywhere without asking the database, but it is bigger, and random ones slow down inserts. UUIDv7 is ordered by time, which solves most of the insert problem.

</details>

<details>
<summary>What is the difference between a natural key and a surrogate key?</summary>

A natural key comes from the real data, like an email. A surrogate key is made up, like an `id`. People change their email, so use a surrogate key as the primary key and put `UNIQUE` on the email.

</details>

<details>
<summary>Why add constraints if the application already checks the data?</summary>

Applications have bugs, scripts skip the checks, and two requests can run at the same moment. Only the database sees every write. A uniqueness check in code alone is not safe.

</details>

<details>
<summary>When would you not use foreign keys?</summary>

When the related tables are in different databases or shards, or when a very high write load makes the check too expensive. Then the application must keep the data correct.

</details>
