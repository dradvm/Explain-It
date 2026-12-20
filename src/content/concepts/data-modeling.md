---
summary: Data modeling means turning requirements into entities, their attributes and the relationships between them: one-to-one, one-to-many and many-to-many. Getting the relationships right shapes every query you will write.
prerequisites: sql-joins
related: normalization, ef-core-basics
---

# Lesson

Before writing tables or classes, identify the **entities** (things the system tracks), their **attributes**, and the **relationships** between them. Nouns in the requirements are a good starting point.

> "Students enrol in courses. Each course is taught by one teacher. A teacher can teach many courses. We record each student's grade per course."

Entities: `Student`, `Course`, `Teacher`, and an `Enrollment` holding the grade.

### Relationship types

- **One-to-many:** one teacher teaches many courses; each course has one teacher. Put the foreign key on the "many" side: `Courses.TeacherId`.
- **Many-to-many:** a student takes many courses and a course has many students. Use a **junction table**: `Enrollments(StudentId, CourseId, Grade)`. Data that belongs to the relationship itself, like the grade, lives there.
- **One-to-one:** a user has one profile. Either merge them into one table or share the key. Use separate tables only for a reason (rarely-used or sensitive data).

```sql
CREATE TABLE Teachers (Id INT PRIMARY KEY, Name NVARCHAR(100) NOT NULL);
CREATE TABLE Courses  (Id INT PRIMARY KEY, Title NVARCHAR(200) NOT NULL,
                       TeacherId INT NOT NULL REFERENCES Teachers(Id));
CREATE TABLE Students (Id INT PRIMARY KEY, Name NVARCHAR(100) NOT NULL);
CREATE TABLE Enrollments (
    StudentId INT REFERENCES Students(Id),
    CourseId  INT REFERENCES Courses(Id),
    Grade     DECIMAL(4,2) NULL,
    PRIMARY KEY (StudentId, CourseId)       -- a student enrols in a course once
);
```

### Keys

- **Primary key:** uniquely identifies a row. A surrogate key (an `INT` identity or a GUID) is the usual choice, because natural keys like email can change.
- **Foreign key:** references another table's primary key and lets the database reject orphans.
- **Unique constraints** enforce business rules such as "email is unique".

### Questions that change the model

Ask about the edges: Can a course have two teachers? Do we keep history when a teacher changes? Can a student retake a course? Each answer can turn a one-to-many into a many-to-many or add a date to a key.

# Common mistakes

- Storing lists in one column, such as `CourseIds = "1,4,7"`, instead of a junction table.
- Putting relationship data (the grade) on one of the entities.
- Using an email or name as the primary key.
- Skipping foreign keys and unique constraints and relying on application code alone.

# In practice

In EF Core you express the same model as classes with navigation properties, and migrations create the tables. Interviewers often ask you to sketch a schema for a small system, such as a library, a blog, or online shop orders, and then ask "what if..." questions.

# Question: dm-design
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Model a simple blog: users write posts, posts can have many tags, and users can comment on posts. List the tables, key columns and relationships.

## Answer
`Users(Id PK, Email UNIQUE, DisplayName)`. `Posts(Id PK, AuthorId FK → Users, Title, Body, PublishedAt NULL)`: one user has many posts. `Comments(Id PK, PostId FK → Posts, AuthorId FK → Users, Body, CreatedAt)`: a post has many comments and a user writes many comments. `Tags(Id PK, Name UNIQUE)`. Posts and tags are many-to-many, so a junction table `PostTags(PostId FK, TagId FK, PRIMARY KEY(PostId, TagId))`. I would add indexes on the foreign keys used for lookups, such as `Comments.PostId`, and ask whether comments can be nested replies, which would add a nullable `ParentCommentId` referencing `Comments`.

## Key points
- Users, posts, comments, tags tables with keys
- One-to-many with the foreign key on the many side
- Junction table for posts and tags
- Unique constraints or indexes, plus a clarifying question

## Why it matters
Schema design is a common practical question that reveals relational thinking.

# Question: dm-csv-column
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
A table stores each product's categories as a comma-separated string, like `Categories = "phones,sale,new"`. What problems does this cause, and what would you do instead?

## Answer
The database cannot work with the values individually. Finding all products in "sale" needs a `LIKE '%sale%'` search that cannot use an index and also matches "wholesale"; there is no foreign key, so typos and deleted categories go undetected; renaming a category means rewriting strings across many rows; and counting products per category is awkward. It violates first normal form, because a column holds a list instead of one value. Instead, create a `Categories` table and a `ProductCategories(ProductId, CategoryId)` junction table with foreign keys and a composite primary key. Then queries become simple joins, indexes work, and integrity is enforced.

## Key points
- Cannot query or index individual values reliably
- No referential integrity
- Violates first normal form
- Fix: categories table plus junction table

## Why it matters
A very common beginner schema mistake that interviewers like to probe.
