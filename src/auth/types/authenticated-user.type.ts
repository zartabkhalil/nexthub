export type AuthenticatedUser = {
  id: number;
  email: string;
  role: string;
};

export interface AuthenticatedRequest {
  user: AuthenticatedUser;
}
