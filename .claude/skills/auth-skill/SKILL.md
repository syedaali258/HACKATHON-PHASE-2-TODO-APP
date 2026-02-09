---
name: auth-skill
description: Implement secure authentication with signup, sign-in, password hashing, JWT tokens, and integration best practices.
---

# Authentication Skill

## Instructions

1. **User Signup**
   - Collect username/email and password
   - Validate inputs (email format, password strength)
   - Hash passwords securely using bcrypt or argon2
   - Store user data in the database

2. **User Sign-in**
   - Verify username/email exists
   - Compare hashed password
   - Generate JWT token on successful login
   - Return token and user info

3. **JWT Tokens**
   - Use JWT for stateless authentication
   - Include expiry time for tokens
   - Support token refresh mechanism

4. **Password Management**
   - Hash passwords before storing
   - Support password reset flow
   - Prevent common security vulnerabilities (like SQL injection)

5. **Better Auth Integration**
   - Protect routes with authentication middleware
   - Role-based access control (optional)
   - Logging and monitoring of authentication attempts
   - Use environment variables for secrets and keys

## Best Practices
- Never store plain text passwords
- Keep JWT secret secure
- Implement rate-limiting to prevent brute-force attacks
- Provide clear error messages without leaking sensitive info
- Mobile-first and API-friendly design

## Example Structure (Node.js / Express)
```javascript
// Signup
app.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ email, password: hashedPassword });
  res.status(201).json({ message: 'User created', user });
});

// Sign-in
app.post('/signin', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ message: 'Login successful', token });
});
