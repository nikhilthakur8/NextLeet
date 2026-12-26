---
id: 6b30c0de0000000000000101
number: 1
title: Introduction to DBMS
description: "What a database system does, and why files are not enough."
---

A **database** is an organized collection of related data. A **Database Management System (DBMS)** is the software that stores that data, lets many people use it at once, and keeps it correct and safe.

MySQL, PostgreSQL, Oracle and SQL Server are all DBMSs. Your application never touches the files on disk. It asks the DBMS, and the DBMS does the work.

![An application talks to the DBMS, and only the DBMS touches the stored data](https://img.nextleet.com/dbms/introduction-to-dbms/an-application-talks-to-the-dbms-and-only-the.svg)

## Why Not Just Use Files?

Imagine a bank that keeps its data in plain files. One file has the customers, another has the loans, and every program reads and writes them directly. Problems appear quickly.

| Problem with files | What goes wrong | How a DBMS helps |
|---|---|---|
| **Redundancy** | The same address is saved in three files | Data is stored once and linked |
| **Inconsistency** | One copy of the address is updated, two are not | One copy means one answer |
| **Hard to query** | Every new question needs a new program | You write a short SQL query |
| **No atomicity** | A crash in the middle of a transfer loses money | A transaction happens fully or not at all |
| **Unsafe concurrency** | Two people update a balance and one update is lost | The DBMS controls simultaneous access |
| **Weak integrity** | Nothing stops a negative age | Constraints reject bad data |
| **Weak security** | Whoever can open the file sees everything | Permissions per table, column or view |

### When a file is enough

A DBMS costs memory, setup and maintenance. A small settings file or a log that one program writes does not need one.

## Three Levels of Abstraction

A DBMS hides the messy details behind three levels. Each level shows only what its users need.

![The view level sits on the logical level, which sits on the physical level](https://img.nextleet.com/dbms/introduction-to-dbms/the-view-level-sits-on-the-logical-level.svg)

Take a bank database:

- **Physical level**: how the data is stored. Account rows sit in disk pages, with an index on the account number.
- **Logical level**: what data is stored. There is a table `Account(acc_no, cust_id, balance)`.
- **View level**: what one kind of user sees. A teller sees balances but not salaries of other employees.

## Data Independence

**Data independence** means you can change one level without changing the level above it.

- **Physical data independence**: change the storage without changing the tables. Adding an index makes a query faster, but the query stays the same.
- **Logical data independence**: change the tables without changing the views and programs. Adding a `phone` column should not break an application that never uses it.

Logical independence is harder to achieve. Programs depend directly on table structure, so removing or splitting a column often does break something. A view can hide some of these changes.

## Schema and Instance

- The **schema** is the design: the tables, columns, types and constraints. It changes rarely.
- The **instance** is the data in the tables at one moment. It changes with every insert, update and delete.

Think of a class and its objects. The schema is the class, and the rows are the objects.

```sql
-- the schema
CREATE TABLE student (
  roll_no INT PRIMARY KEY,
  name    VARCHAR(50) NOT NULL,
  age     INT
);

-- these change the instance, not the schema
INSERT INTO student VALUES (101, 'Alice', 20);
INSERT INTO student VALUES (102, 'Bob', 22);
```

## Types of SQL Commands

You talk to the DBMS with SQL. Its commands are grouped by what they do.

| Group | Full form | Commands | Used to |
|---|---|---|---|
| **DDL** | Data Definition Language | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` | Define the schema |
| **DML** | Data Manipulation Language | `INSERT`, `UPDATE`, `DELETE` | Change the data |
| **DQL** | Data Query Language | `SELECT` | Read the data |
| **DCL** | Data Control Language | `GRANT`, `REVOKE` | Control permissions |
| **TCL** | Transaction Control Language | `COMMIT`, `ROLLBACK`, `SAVEPOINT` | Control transactions |

Some books put `SELECT` under DML instead of a separate DQL group. Both are accepted.

## Database Architecture

This describes how the user, the application and the database are split up.

- **One tier**: everything runs on one machine, such as an app using SQLite.
- **Two tier**: the application on the user's machine talks directly to the database server.
- **Three tier**: the browser talks to an application server, and only that server talks to the database.

![In three-tier architecture the browser never reaches the database directly](https://img.nextleet.com/dbms/introduction-to-dbms/in-three-tier-architecture-the-browser-never.svg)

Most websites use three tiers. It is safer, because users never reach the database, and you can add application servers when traffic grows.

## Interview Questions

<details>
<summary>What is the difference between a database and a DBMS?</summary>

The database is the data. The DBMS is the software that manages it. MySQL is a DBMS, and the `shop` database you create inside it is a database.

</details>

<details>
<summary>What is the difference between a DBMS and an RDBMS?</summary>

An RDBMS is a DBMS that stores data in related tables and uses keys to connect them. MySQL and PostgreSQL are RDBMSs. MongoDB and Redis are DBMSs but not relational.

</details>

<details>
<summary>Why is logical data independence harder than physical?</summary>

Applications name tables and columns directly, so changing them is visible to the application. Storage details such as indexes are never named in a query, so they can change freely.

</details>

<details>
<summary>What is the difference between DELETE, TRUNCATE and DROP?</summary>

- `DELETE` removes the rows you choose with `WHERE`. It is DML and can be rolled back.
- `TRUNCATE` removes all rows quickly and keeps the table. It is DDL. MySQL and Oracle cannot roll it back, while PostgreSQL and SQL Server can when it runs inside a transaction.
- `DROP` removes the table itself, with its data and structure.

</details>

<details>
<summary>What is a view?</summary>

A view is a saved query that you can use like a table. A normal view stores no data. It is useful for hiding columns and for simplifying a long query. A materialized view does store the result, and it has to be refreshed.

</details>

## Quick Revision

- A DBMS reduces redundancy and gives consistency, concurrency, security and recovery.
- There are three levels: physical (how), logical (what) and view (for whom).
- Physical independence protects the tables. Logical independence protects the programs.
- The schema is the design, and the instance is the current data.
