---
id: 6b30c0de0000000000000102
number: 2
title: ER Model
description: "Draw the design first, then turn it into tables."
---

The **Entity-Relationship (ER) model** is a way to plan a database before creating any table. You draw the things you want to store and how they are connected, agree on the drawing, and then convert it into tables.

## Entities and Attributes

An **entity** is a thing you store data about, such as an employee or a department. An **entity set** is a group of entities of the same type. In a classic ER diagram it is a rectangle.

An **attribute** is a property of an entity, such as a name or a salary. It is an oval.

| Type of attribute | Meaning | Example | Symbol |
|---|---|---|---|
| **Simple** | Cannot be divided | `salary` | Oval |
| **Composite** | Has smaller parts | `address` = street, city, zip | Oval with smaller ovals |
| **Multivalued** | Can have many values | `phone_numbers` | Double oval |
| **Derived** | Calculated from another | `age` from `birth_date` | Dashed oval |
| **Key** | Identifies the entity | `emp_id` | Underlined name |

## Relationships

A **relationship** connects entities, such as "Employee *works for* Department". It is a diamond. A relationship can have its own attributes, such as the date an employee joined the department.

The **degree** is the number of entity sets that take part:

- **Unary**: one entity set, related to itself. An employee manages other employees.
- **Binary**: two entity sets. This is the most common.
- **Ternary**: three entity sets. A supplier supplies a part to a project.

## Cardinality

**Cardinality** says how many entities on one side can connect to one entity on the other side.

### One to one (1:1)

One department has one manager, and one employee manages at most one department.

### One to many (1:N)

One department has many employees, and each employee works in one department.

![One department has many employees](https://img.nextleet.com/dbms/er-model/one-department-has-many-employees.svg)

### Many to many (M:N)

One employee works on many projects, and one project has many employees.

![Many employees work on many projects](https://img.nextleet.com/dbms/er-model/many-employees-work-on-many-projects.svg)

These drawings use **crow's foot notation**, which most tools use today. Read the symbol next to each entity:

| Symbol | Meaning |
|---|---|
| Two bars | Exactly one |
| Circle and bar | Zero or one |
| Bar and crow's foot | One or many |
| Circle and crow's foot | Zero or many |

## Participation

**Participation** says whether every entity must take part in the relationship.

- **Total**: every entity takes part. Every employee must belong to a department. Drawn as a double line.
- **Partial**: some entities may not take part. Not every employee manages a department. Drawn as a single line.

Cardinality gives the *maximum* number of connections, and participation gives the *minimum* (zero or one).

## Weak Entities

A **weak entity** cannot be identified by its own attributes. It needs the key of another entity, called its **owner**.

Take the children of employees. Two employees can both have a child called Sam, so the name is not enough. The child is identified by `emp_id` and `name` together.

- `name` here is the **partial key** (discriminator), and it gets a dashed underline.
- The weak entity is a double rectangle, and the relationship to its owner is a double diamond.
- A weak entity always has total participation, because it cannot exist without its owner.

## Specialization and Generalization

- **Specialization** goes top-down: split `Employee` into `Engineer` and `Manager`, each with extra attributes.
- **Generalization** goes bottom-up: notice that `Car` and `Truck` share attributes, and create `Vehicle`.
- **Aggregation** treats a whole relationship as one entity, so that another relationship can connect to it.

In both of the first two, the child gets all the attributes of the parent. This is an **ISA** relationship: an engineer *is an* employee.

## Turning the Diagram into Tables

| In the ER diagram | In the tables |
|---|---|
| Strong entity | One table, with its key as the primary key |
| Weak entity | One table, with primary key = owner's key + partial key |
| 1:1 relationship | Foreign key on either side, best on the side with total participation |
| 1:N relationship | Foreign key on the N side |
| M:N relationship | A new table holding both keys |
| Multivalued attribute | A new table with the owner's key and the value |
| Composite attribute | One column for each part |
| Derived attribute | Usually not stored; calculated when needed |

### A complete example

The design: each employee works in one department, works on many projects, and can have several phone numbers.

![The tables that come out of the design, and what connects them](https://img.nextleet.com/dbms/er-model/the-tables-that-come-out-of-the-design-and.svg)

Create a table before another table refers to it. That is why `department` comes before `employee`.

```sql
CREATE TABLE department (
  dept_id INT PRIMARY KEY,
  name    VARCHAR(100) NOT NULL
);

CREATE TABLE employee (
  emp_id     INT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  birth_date DATE,
  dept_id    INT NOT NULL,             -- NOT NULL: total participation
  FOREIGN KEY (dept_id) REFERENCES department(dept_id)
);

CREATE TABLE project (
  proj_id INT PRIMARY KEY,
  title   VARCHAR(100) NOT NULL
);

-- the M:N relationship, with its own attribute
CREATE TABLE works_on (
  emp_id  INT,
  proj_id INT,
  hours   INT,
  PRIMARY KEY (emp_id, proj_id),
  FOREIGN KEY (emp_id) REFERENCES employee(emp_id),
  FOREIGN KEY (proj_id) REFERENCES project(proj_id)
);

-- the multivalued attribute
CREATE TABLE employee_phone (
  emp_id INT,
  phone  VARCHAR(20),
  PRIMARY KEY (emp_id, phone),
  FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
);
```

## Interview Questions

<details>
<summary>What is the difference between a strong and a weak entity?</summary>

A strong entity has its own primary key. A weak entity does not, so it uses its owner's key plus its own partial key. If the owner is deleted, the weak entity has no meaning and is deleted too.

</details>

<details>
<summary>How do you store a many-to-many relationship?</summary>

With a third table, called a junction table. It holds the primary keys of both tables as foreign keys, and together they usually form its primary key. Attributes of the relationship, such as `hours` or `grade`, also go there.

</details>

<details>
<summary>Why does the foreign key go on the "many" side?</summary>

Each employee has only one department, so one `dept_id` column is enough. On the department side you would need a list of employees in one column, which breaks first normal form.

</details>

<details>
<summary>How do you turn inheritance into tables?</summary>

There are three ways:

- **One table** for everything, with a `type` column. It is simple and fast, but many columns are NULL.
- **One table per child**, each with all the columns. There are no joins, but parent columns are repeated and searching all types is harder.
- **A parent table plus child tables** that share the key. It is clean, but reading one full record needs a join.

</details>

<details>
<summary>How do you store employees and their managers?</summary>

Use a foreign key that points to the same table: `manager_id` in `employee` refers to `employee(emp_id)`. It is NULL for the person at the top.

</details>

## Quick Revision

- Rectangle = entity, oval = attribute, diamond = relationship. A double border means weak, and a double oval means multivalued.
- Cardinality is the maximum, and participation is the minimum.
- 1:N puts a foreign key on the N side. M:N needs a new table.
- A weak entity's key is the owner's key plus its partial key.
