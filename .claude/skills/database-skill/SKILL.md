---
name: database-skill
description: Design, manage, and optimize databases with best practices. Use for backend and full-stack applications.
---

# Database Skill

## Instructions

1. **Database design**
   - Define clear entities and relationships
   - Use proper normalization (1NF–3NF)
   - Choose correct data types
   - Apply primary & foreign keys

2. **Querying & operations**
   - CRUD operations (Create, Read, Update, Delete)
   - Use indexes for performance
   - Write optimized SQL queries
   - Handle joins effectively

3. **Security & reliability**
   - Use prepared statements
   - Prevent SQL injection
   - Implement backups
   - Manage user roles & permissions

## Best Practices
- Use meaningful table & column names
- Avoid redundant data
- Index frequently queried columns
- Always validate input
- Keep queries readable and optimized

## Example Structure
```sql
-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fetch all users
SELECT id, name, email FROM users;
