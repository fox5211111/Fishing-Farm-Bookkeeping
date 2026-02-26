import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if Supabase is configured
const isSupabaseConfigured = supabaseUrl && supabaseKey && 
  supabaseUrl !== 'your_supabase_project_url' && 
  supabaseKey !== 'your_supabase_anon_key';

if (!isSupabaseConfigured) {
  console.warn('Supabase not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env file');
}

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseKey)
  : createClient('http://localhost:54321', 'dummy-key'); // Dummy client for development

export const isDatabaseReady = () => isSupabaseConfigured;

// Database types
export type IncomeType = {
  id: number;
  name: string;
  unit: string;
  is_deleted: boolean;
  created_at?: string;
};

export type ExpenseType = {
  id: number;
  name: string;
  is_deleted: boolean;
  created_at?: string;
};

export type FishType = {
  id: number;
  name: string;
  is_deleted: boolean;
  created_at?: string;
};

export type Income = {
  id: number;
  date: string;
  type_id: number;
  quantity: number;
  unit_price: number;
  total_amount: number;
  note: string | null;
  created_at?: string;
};

export type Expense = {
  id: number;
  date: string;
  type_id: number;
  amount: number;
  note: string | null;
  created_at?: string;
};

export type FishOperation = {
  id: number;
  date: string;
  fish_type_id: number;
  operation_type: 'stocking' | 'retrieving';
  quantity: number | null;
  weight: number;
  unit_price: number;
  total_amount: number;
  note: string | null;
  created_at?: string;
};
