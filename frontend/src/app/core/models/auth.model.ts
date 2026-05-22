export type UserRole = 'ADMIN' | 'OPERATOR';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type AuthPayload = {
  token: string;
  user: User;
};
