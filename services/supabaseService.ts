
import { createClient, User, Session } from '@supabase/supabase-js';

const SUPABASE_URL = "https://hkfmhbyzltlknhwtqodp.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrZm1oYnl6bHRsa25od3Rxb2RwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0MzAwNjEsImV4cCI6MjA3MTAwNjA2MX0.xtXXsbjUZeYTT3A-muMk2MPU7QDJ7_BU3RrKF62bMI0";

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error("Supabase configuration missing.");
}

export interface Database {
  public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_KEY);

export type { User, Session };

export const signIn = (email: string, password: string) => {
  return supabase.auth.signInWithPassword({ email: email, password: password });
};

export const signUp = (email: string, password: string, fullName: string) => {
  return supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });
};

export const signOut = () => {
  return supabase.auth.signOut();
};
