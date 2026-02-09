---
name: backend-core
description: Build backend APIs with structured routes, request/response handling, and database integration.
---

# Backend Core Development

## Instructions

1. **Project structure**
   - Modular folder structure (routes, controllers, services)
   - Environment-based configuration
   - Separation of concerns

2. **Routing**
   - RESTful API routes
   - Proper HTTP methods (GET, POST, PUT, DELETE)
   - Route grouping and versioning

3. **Request & Response Handling**
   - Validate incoming requests
   - Standardized JSON responses
   - Proper status codes (200, 201, 400, 401, 404, 500)

4. **Database Connection**
   - Connect to database using ORM or native driver
   - Use environment variables for credentials
   - Handle connection errors gracefully

## Best Practices
- Keep routes thin, move logic to controllers/services
- Use async/await for all DB operations
- Centralized error handling middleware
- Never expose sensitive data in responses
- Log errors for debugging

## Example Structure
```js
// routes/user.routes.js
import express from 'express';
import { createUser, getUsers } from '../controllers/user.controller.js';

const router = express.Router();

router.post('/users', createUser);
router.get('/users', getUsers);

export default router;
