export interface User {
  sub: string;
  email: string;
  groups: string[];
}

export interface FeedbackItem {
  id: string;
  message: string;
  email?: string;
  createdAt: string;
}

export interface FeedbackCreatePayload {
  message: string;
  email?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  idToken: string | null;
}
