import { createContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { Hub } from "aws-amplify/utils";
import type { User, AuthState } from "@/types";
import {
  signIn,
  signUp,
  confirmSignUp,
  signOut,
  fetchAuthSession,
} from "@/services/auth";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  confirmSignup: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
}

const defaultContext: AuthContextType = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  idToken: null,
  login: async () => {},
  signup: async () => {},
  confirmSignup: async () => {},
  logout: async () => {},
};

export const AuthContext = createContext<AuthContextType>(defaultContext);

function extractUserFromSession(session: Awaited<ReturnType<typeof fetchAuthSession>>): {
  user: User;
  idToken: string;
} | null {
  const idToken = session.tokens?.idToken;
  if (!idToken) return null;

  const payload = idToken.payload;
  if (!payload) return null;

  const sub = payload.sub as string;
  const email = payload.email as string;
  const groups = (payload["cognito:groups"] as string[] | undefined) ?? [];

  return {
    user: { sub, email, groups },
    idToken: idToken.toString(),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [idToken, setIdToken] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const session = await fetchAuthSession();
      const result = extractUserFromSession(session);
      if (result) {
        setUser(result.user);
        setIdToken(result.idToken);
      } else {
        setUser(null);
        setIdToken(null);
      }
    } catch {
      setUser(null);
      setIdToken(null);
    }
  }, []);

  useEffect(() => {
    refreshSession().finally(() => setIsLoading(false));

    const unsubscribe = Hub.listen("auth", ({ payload }) => {
      if (payload.event === "signInWithRedirect") {
        refreshSession();
      }
      if (payload.event === "signInWithRedirect_failure") {
        setUser(null);
        setIdToken(null);
      }
    });

    return unsubscribe;
  }, [refreshSession]);

  const login = async (email: string, password: string) => {
    await signIn({ username: email, password });
    await refreshSession();
  };

  const signup = async (email: string, password: string) => {
    await signUp({
      username: email,
      password,
      options: { userAttributes: { email } },
    });
  };

  const confirmSignup = async (email: string, code: string) => {
    await confirmSignUp({ username: email, confirmationCode: code });
  };

  const logout = async () => {
    await signOut({ global: true });
    setUser(null);
    setIdToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        idToken,
        login,
        signup,
        confirmSignup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
