import { useEffect, useMemo, useState } from "react";

import type { User } from "@supabase/supabase-js";

import { supabase } from "../lib/supabase";

export type AuthState = {
  user: User | null;
  email: string;
  password: string;
  busy: boolean;
  message: string | null;
};

const initialAuthState: AuthState = {
  user: null,
  email: "",
  password: "",
  busy: false,
  message: null,
};

export const useAuth = () => {
  const [auth, setAuth] = useState<AuthState>(initialAuthState);

  useEffect(() => {
    let isMounted = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (isMounted) {
          setAuth((prev) => ({ ...prev, user: data.user ?? null }));
        }
      })
      .catch(() => {
        if (isMounted) {
          setAuth((prev) => ({ ...prev, user: null }));
        }
      });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setAuth((prev) => ({ ...prev, user: session?.user ?? null }));
      }
    });

    return () => {
      isMounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const identity = useMemo(() => {
    if (!auth.user) return null;
    return auth.user.user_metadata?.full_name || auth.user.email || "User";
  }, [auth.user]);

  const handleEmailSignIn = async () => {
    setAuth((prev) => ({ ...prev, busy: true, message: null }));
    const { error } = await supabase.auth.signInWithPassword({
      email: auth.email,
      password: auth.password,
    });

    setAuth((prev) => ({
      ...prev,
      busy: false,
      message: error ? error.message : "Signed in successfully.",
    }));
  };

  const handleEmailSignUp = async () => {
    setAuth((prev) => ({ ...prev, busy: true, message: null }));
    const { error } = await supabase.auth.signUp({
      email: auth.email,
      password: auth.password,
    });

    setAuth((prev) => ({
      ...prev,
      busy: false,
      message: error
        ? error.message
        : "Check your inbox to confirm the account.",
    }));
  };

  const handleGoogleSignIn = async () => {
    setAuth((prev) => ({ ...prev, busy: true, message: null }));
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });

    if (error) {
      setAuth((prev) => ({
        ...prev,
        busy: false,
        message: error.message,
      }));
    }
  };

  const handleSignOut = async () => {
    setAuth((prev) => ({ ...prev, busy: true, message: null }));
    await supabase.auth.signOut();
    setAuth((prev) => ({
      ...prev,
      busy: false,
      message: "Signed out.",
    }));
  };

  return {
    auth,
    identity,
    setAuth,
    handleEmailSignIn,
    handleEmailSignUp,
    handleGoogleSignIn,
    handleSignOut,
  };
};
