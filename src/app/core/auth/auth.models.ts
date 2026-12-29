export interface AuthUser {
  id: number;
  displayName: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface AuthSession {
  accessToken: string;
  expiresAt: string;
  user: AuthUser;
  mustChangePassword: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}
