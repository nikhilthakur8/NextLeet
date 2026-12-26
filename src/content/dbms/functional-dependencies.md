---
id: 6b30c0de0000000000000105
number: 5
title: Functional Dependencies
description: "Which column decides which, and how that gives you the keys."
---

A **functional dependency** says that one column decides another. If you know the roll number, you know the name. This simple idea is the base for finding keys and for normalization.

## What Is a Functional Dependency?

**X → Y** means: whenever two rows have the same X, they also have the same Y. Read it as "X determines Y".

| roll_no | name | dept | hod |
|---|---|---|---|
| 1 | Alice | CSE | Dr. Rao |
| 2 | Bob | CSE | Dr. Rao |
| 3 | Alice | ECE | Dr. Sen |

- `roll_no → name` holds.
- `dept → hod` holds, since both CSE rows have Dr. Rao.
- `name → dept` does **not** hold, because one Alice is in CSE and the other is in ECE.

A dependency is a rule about the real world, not about today's rows. Data can prove that a dependency is false, but it can never prove that it is always true.

## Trivial and Non-trivial

- **Trivial**: the right side is already inside the left side. `{roll_no, name} → name` is always true and tells you nothing.
- **Non-trivial**: the right side has something new. `roll_no → name` is non-trivial.
- **Completely non-trivial**: the two sides share no column at all.

## Armstrong's Axioms

These three rules can produce every dependency that follows from a given set.

| Rule | If | Then |
|---|---|---|
| **Reflexivity** | Y is part of X | X → Y |
| **Augmentation** | X → Y | XZ → YZ |
| **Transitivity** | X → Y and Y → Z | X → Z |

Three more follow from them and save time:

| Rule | If | Then |
|---|---|---|
| **Union** | X → Y and X → Z | X → YZ |
| **Decomposition** | X → YZ | X → Y and X → Z |
| **Pseudo-transitivity** | X → Y and WY → Z | WX → Z |

You can split the *right* side, but not the left. `AB → C` does not mean `A → C`.

## Attribute Closure

The **closure** of X, written **X⁺**, is every column that X can determine. It is the most useful tool in this chapter.

To find it, start with X. If the whole left side of a dependency is already in your set, add its right side. Repeat until nothing changes.

![The closure algorithm](https://img.nextleet.com/dbms/functional-dependencies/the-closure-algorithm.svg)

### Example

R(A, B, C, D, E, F) with A → B, B → C, C → D, AD → E. Find A⁺.

| Step | Rule used | Set |
|---|---|---|
| Start | | A |
| 1 | A → B | A, B |
| 2 | B → C | A, B, C |
| 3 | C → D | A, B, C, D |
| 4 | AD → E | A, B, C, D, E |

A⁺ = {A, B, C, D, E}. F is missing, so A alone is not a key of R.

## Finding Candidate Keys

X is a super key if X⁺ contains every column. It is a candidate key if no smaller part of it also does.

A shortcut saves a lot of work. Look at where each column appears in the dependencies:

- **Never on a right side**: nothing determines it, so it must be in *every* candidate key.
- **Only on right sides**: it is in *no* candidate key.
- **On both sides**: it may or may not be, so try it.

### Example 1: one key

In the R above, A and F never appear on a right side, so every key contains both. AF⁺ = {A, B, C, D, E, F}, which is everything. So **AF** is the only candidate key.

### Example 2: several keys

R(A, B, C, D) with AB → C, C → D, D → A.

B never appears on a right side, so every key contains B. B⁺ = {B}, so B alone is not enough. Try B with each other column:

- AB⁺ = {A, B, C, D}, a key
- BC⁺ = {B, C, D, A}, a key
- BD⁺ = {B, D, A, C}, a key

The candidate keys are **AB, BC and BD**. Every column is part of some key, so all of them are **prime attributes**. You will need this word in normalization.

## Equivalence and Minimal Cover

Two sets of dependencies F and G are **equivalent** if each can produce the other. To check, use closures: every dependency of G must follow from F, and every one of F from G.

A **minimal cover** (canonical cover) is the smallest equivalent set. To find it:

1. Split the right sides so that each has one column.
2. Remove extra columns from left sides.
3. Remove dependencies that follow from the others.

### Example

F = {A → BC, B → C, AB → C}

1. Split: A → B, A → C, B → C, AB → C.
2. In AB → C, A is extra because B → C already holds. It becomes B → C, which we already have.
3. A → C follows from A → B and B → C, so remove it.

The minimal cover is **{A → B, B → C}**.

## Interview Questions

<details>
<summary>What is a functional dependency? Give an example.</summary>

X → Y means that rows with the same X always have the same Y. In an employee table, `emp_id → name`, because each id belongs to one person. `name → emp_id` does not hold, because two people can have the same name.

</details>

<details>
<summary>What is the difference between partial and transitive dependency?</summary>

- **Partial**: a non-key column depends on only part of a composite key. In `(roll_no, course_id, student_name)`, the name depends on `roll_no` alone. 2NF removes this.
- **Transitive**: a non-key column depends on another non-key column. `roll_no → dept → hod`. 3NF removes this.

</details>

<details>
<summary>How do you find all candidate keys quickly?</summary>

Collect the columns that never appear on a right side. They are in every key. If their closure is everything, that is the only key. If not, add the other columns one at a time, then in pairs, and skip any set that already contains a key.

</details>

<details>
<summary>If A → B, does B → A?</summary>

Not necessarily. `roll_no → dept` holds, but one department has many students. If both hold, there is one A for each B.

</details>

## Quick Revision

- X → Y: same X always means same Y.
- X⁺ is everything X can determine. If it is every column, X is a super key.
- Columns that are never on a right side belong to every candidate key.
- Prime attribute = part of at least one candidate key.
- You can split the right side of a dependency, never the left.
