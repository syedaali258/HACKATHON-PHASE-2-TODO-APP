// TypeScript type definitions for authentication
// Used with Better Auth client

export interface UserSession {
  user: {
    id: string
    email: string
    name?: string
  }
  accessToken: string
  expiresAt: number  // Unix timestamp
}

export interface SignUpInput {
  email: string
  password: string
  name?: string
}

export interface SignInInput {
  email: string
  password: string
}
