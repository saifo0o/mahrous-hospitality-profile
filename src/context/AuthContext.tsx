
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRole: string | null;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  loading: boolean;
}

/**
 * Supabase is a large library that ordinary visitors never need. Load it at
 * startup only when there may be a session to restore: a stored login, an auth
 * page, an auth redirect in the URL, or an embedded (editor preview) frame.
 */
const mayHaveSession = () => {
  if (/^\/(auth|admin)(\/|$)/.test(window.location.pathname)) return true;
  if (/access_token=|refresh_token=|error_description=/.test(window.location.hash)) return true;
  if (/[?&](code|token_hash)=/.test(window.location.search)) return true;
  if (window.parent !== window) return true;
  try {
    return Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.includes('-auth-token'));
  } catch {
    return false;
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Loads the client on first use and subscribes to auth changes exactly once
  const getClient = useCallback(async () => {
    const { supabase } = await import('@/integrations/supabase/client');
    if (!unsubscribeRef.current) {
      // Fires INITIAL_SESSION immediately, then on every change
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (!session?.user) {
          setUserRole(null);
          setLoading(false);
          return;
        }

        // Deferred: calling Supabase inside this callback can deadlock.
        // `loading` stays true until the role is known, otherwise /admin
        // redirects a signed-in admin away before the role arrives.
        setTimeout(async () => {
          try {
            const { data: roleData } = await supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', session.user.id)
              .limit(1)
              .single();
            setUserRole(roleData?.role || 'user');
          } catch (error) {
            console.error('Error fetching user role:', error);
            setUserRole('user');
          } finally {
            setLoading(false);
          }
        }, 0);
      });
      unsubscribeRef.current = () => subscription.unsubscribe();
    }
    return supabase;
  }, []);

  useEffect(() => {
    if (mayHaveSession()) {
      getClient().catch((error) => {
        console.error('Error loading auth:', error);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
    return () => {
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
    };
  }, [getClient]);

  const signIn = async (email: string, password: string) => {
    try {
      const supabase = await getClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        toast({
          title: "Sign In Error",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Welcome back!",
          description: "You have successfully signed in.",
        });
      }
      
      return { error };
    } catch (error) {
      return { error };
    }
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const supabase = await getClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName || email,
          }
        }
      });
      
      if (error) {
        toast({
          title: "Sign Up Error",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Account created!",
          description: "Please check your email to verify your account.",
        });
      }
      
      return { error };
    } catch (error) {
      return { error };
    }
  };

  const signOut = async () => {
    const supabase = await getClient();
    await supabase.auth.signOut();
    toast({
      title: "Signed out",
      description: "You have been successfully signed out.",
    });
  };

  const value = {
    user,
    session,
    userRole,
    signIn,
    signUp,
    signOut,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
