import { Amplify } from "aws-amplify";
import {
  signIn,
  signUp,
  confirmSignUp,
  signOut,
  signInWithRedirect,
  fetchAuthSession,
  getCurrentUser,
} from "aws-amplify/auth";

const cognitoDomain = import.meta.env.VITE_COGNITO_DOMAIN;

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
      userPoolClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
      loginWith: cognitoDomain
        ? {
            oauth: {
              domain: cognitoDomain,
              scopes: ["openid", "email", "profile"],
              redirectSignIn: [window.location.origin + "/"],
              redirectSignOut: [window.location.origin + "/"],
              responseType: "code" as const,
            },
          }
        : undefined,
    },
  },
});

export {
  signIn,
  signUp,
  confirmSignUp,
  signOut,
  signInWithRedirect,
  fetchAuthSession,
  getCurrentUser,
};
