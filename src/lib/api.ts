import { supabase } from './supabase';
import type { IncomeType, ExpenseType, FishType, Income, Expense, FishOperation } from './supabase';

// Re-export types for convenience
export type { IncomeType, ExpenseType, FishType, Income, Expense, FishOperation };

// ========== Income Types API ==========
export async function getIncomeTypes(): Promise<IncomeType[]> {
  const { data, error } = await supabase
    .from('income_types')
    .select('*')
    .eq('is_deleted', false)
    .order('id');
  
  if (error) throw error;
  return data || [];
}

export async function createIncomeType(name: string, unit: string): Promise<number> {
  const { data, error } = await supabase
    .from('income_types')
    .insert({ name, unit, is_deleted: false })
    .select('id')
    .single();
  
  if (error) throw error;
  return data.id;
}

export async function deleteIncomeType(id: number): Promise<void> {
  const { error } = await supabase
    .from('income_types')
    .update({ is_deleted: true })
    .eq('id', id);
  
  if (error) throw error;
}

// ========== Expense Types API ==========
export async function getExpenseTypes(): Promise<ExpenseType[]> {
  const { data, error } = await supabase
    .from('expense_types')
    .select('*')
    .eq('is_deleted', false)
    .order('id');
  
  if (error) throw error;
  return data || [];
}

export async function createExpenseType(name: string): Promise<number> {
  const { data, error } = await supabase
    .from('expense_types')
    .insert({ name, is_deleted: false })
    .select('id')
    .single();
  
  if (error) throw error;
  return data.id;
}

export async function deleteExpenseType(id: number): Promise<void> {
  const { error } = await supabase
    .from('expense_types')
    .update({ is_deleted: true })
    .eq('id', id);
  
  if (error) throw error;
}

// ========== Fish Types API ==========
export async function getFishTypes(): Promise<FishType[]> {
  const { data, error } = await supabase
    .from('fish_types')
    .select('*')
    .eq('is_deleted', false)
    .order('id');
  
  if (error) throw error;
  return data || [];
}

export async function createFishType(name: string): Promise<number> {
  const { data, error } = await supabase
    .from('fish_types')
    .insert({ name, is_deleted: false })
    .select('id')
    .single();
  
  if (error) throw error;
  return data.id;
}

export async function deleteFishType(id: number): Promise<void> {
  const { error } = await supabase
    .from('fish_types')
    .update({ is_deleted: true })
    .eq('id', id);
  
  if (error) throw error;
}

// ========== Income API ==========
export interface IncomeWithType extends Income {
  type_name: string;
  type_unit: string;
}

export async function getIncome(startDate?: string, endDate?: string): Promise<IncomeWithType[]> {
  let query = supabase
    .from('income')
    .select(`
      *,
      income_types(name, unit)
    `)
    .order('date', { ascending: false });
  
  if (startDate && endDate) {
    query = query.gte('date', startDate).lte('date', endDate);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  
  return (data || []).map((item: any) => ({
    ...item,
    type_name: item.income_types?.name || '',
    type_unit: item.income_types?.unit || ''
  }));
}

export async function createIncome(income: Omit<Income, 'id' | 'created_at'>): Promise<number> {
  const { data, error } = await supabase
    .from('income')
    .insert(income)
    .select('id')
    .single();
  
  if (error) throw error;
  return data.id;
}

export async function deleteIncome(id: number): Promise<void> {
  const { error } = await supabase
    .from('income')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ========== Expense API ==========
export interface ExpenseWithType extends Expense {
  type_name: string;
}

export async function getExpenses(startDate?: string, endDate?: string): Promise<ExpenseWithType[]> {
  let query = supabase
    .from('expenses')
    .select(`
      *,
      expense_types(name)
    `)
    .order('date', { ascending: false });
  
  if (startDate && endDate) {
    query = query.gte('date', startDate).lte('date', endDate);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  
  return (data || []).map((item: any) => ({
    ...item,
    type_name: item.expense_types?.name || ''
  }));
}

export async function createExpense(expense: Omit<Expense, 'id' | 'created_at'>): Promise<number> {
  const { data, error } = await supabase
    .from('expenses')
    .insert(expense)
    .select('id')
    .single();
  
  if (error) throw error;
  return data.id;
}

export async function deleteExpense(id: number): Promise<void> {
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ========== Fish Operations API ==========
export interface FishOperationWithType extends FishOperation {
  fish_name: string;
}

export async function getFishOperations(
  startDate?: string, 
  endDate?: string, 
  type?: 'stocking' | 'retrieving'
): Promise<FishOperationWithType[]> {
  let query = supabase
    .from('fish_operations')
    .select(`
      *,
      fish_types(name)
    `)
    .order('date', { ascending: false });
  
  if (startDate && endDate) {
    query = query.gte('date', startDate).lte('date', endDate);
  }
  
  if (type) {
    query = query.eq('operation_type', type);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  
  return (data || []).map((item: any) => ({
    ...item,
    fish_name: item.fish_types?.name || ''
  }));
}

export async function createFishOperation(
  operation: Omit<FishOperation, 'id' | 'created_at'>
): Promise<number> {
  const { data, error } = await supabase
    .from('fish_operations')
    .insert(operation)
    .select('id')
    .single();
  
  if (error) throw error;
  
  // Auto-create expense for fish operations
  const expenseTypeName = operation.operation_type === 'stocking' ? '购鱼' : '回鱼';
  
  // Get or create expense type
  let { data: expenseType } = await supabase
    .from('expense_types')
    .select('id')
    .eq('name', expenseTypeName)
    .single();
  
  if (!expenseType) {
    const { data: newType } = await supabase
      .from('expense_types')
      .insert({ name: expenseTypeName, is_deleted: false })
      .select('id')
      .single();
    expenseType = newType;
  }
  
  // Create expense record
  await supabase.from('expenses').insert({
    date: operation.date,
    type_id: expenseType!.id,
    amount: operation.total_amount,
    note: `自动生成: ${expenseTypeName} - ${operation.note || ''}`
  });
  
  return data.id;
}

export async function deleteFishOperation(id: number): Promise<void> {
  const { error } = await supabase
    .from('fish_operations')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ========== Dashboard Stats API ==========
export interface DashboardStats {
  todayIncome: number;
  todayExpense: number;
  todayProfit: number;
  monthProfit: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const today = new Date().toISOString().split('T')[0];
  const startOfMonth = today.substring(0, 7) + '-01';
  
  // Get today's income
  const { data: todayIncomeData } = await supabase
    .from('income')
    .select('total_amount')
    .eq('date', today);
  
  // Get today's expense
  const { data: todayExpenseData } = await supabase
    .from('expenses')
    .select('amount')
    .eq('date', today);
  
  // Get month income
  const { data: monthIncomeData } = await supabase
    .from('income')
    .select('total_amount')
    .gte('date', startOfMonth);
  
  // Get month expense
  const { data: monthExpenseData } = await supabase
    .from('expenses')
    .select('amount')
    .gte('date', startOfMonth);
  
  const todayIncome = todayIncomeData?.reduce((sum, item) => sum + item.total_amount, 0) || 0;
  const todayExpense = todayExpenseData?.reduce((sum, item) => sum + item.amount, 0) || 0;
  const monthIncome = monthIncomeData?.reduce((sum, item) => sum + item.total_amount, 0) || 0;
  const monthExpense = monthExpenseData?.reduce((sum, item) => sum + item.amount, 0) || 0;
  
  return {
    todayIncome,
    todayExpense,
    todayProfit: todayIncome - todayExpense,
    monthProfit: monthIncome - monthExpense
  };
}

// ========== Chart Data API ==========
export interface ChartData {
  date: string;
  income: number;
  expense: number;
}

export async function getChartData(days: number = 7): Promise<ChartData[]> {
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  
  const { data: incomeData } = await supabase
    .from('income')
    .select('date, total_amount')
    .gte('date', dates[0])
    .lte('date', dates[dates.length - 1]);
  
  const { data: expenseData } = await supabase
    .from('expenses')
    .select('date, amount')
    .gte('date', dates[0])
    .lte('date', dates[dates.length - 1]);
  
  return dates.map(date => {
    const income = incomeData
      ?.filter(item => item.date === date)
      .reduce((sum, item) => sum + item.total_amount, 0) || 0;
    
    const expense = expenseData
      ?.filter(item => item.date === date)
      .reduce((sum, item) => sum + item.amount, 0) || 0;
    
    return { date, income, expense };
  });
}

// ========== Data Management API ==========
export interface BackupData {
  incomeTypes: IncomeType[];
  expenseTypes: ExpenseType[];
  fishTypes: FishType[];
  income: Income[];
  expenses: Expense[];
  fishOperations: FishOperation[];
}

export async function exportAllData(): Promise<BackupData> {
  const [
    { data: incomeTypes },
    { data: expenseTypes },
    { data: fishTypes },
    { data: income },
    { data: expenses },
    { data: fishOperations }
  ] = await Promise.all([
    supabase.from('income_types').select('*'),
    supabase.from('expense_types').select('*'),
    supabase.from('fish_types').select('*'),
    supabase.from('income').select('*'),
    supabase.from('expenses').select('*'),
    supabase.from('fish_operations').select('*')
  ]);
  
  return {
    incomeTypes: incomeTypes || [],
    expenseTypes: expenseTypes || [],
    fishTypes: fishTypes || [],
    income: income || [],
    expenses: expenses || [],
    fishOperations: fishOperations || []
  };
}

export async function restoreAllData(data: BackupData): Promise<void> {
  // Clear existing data
  await supabase.from('fish_operations').delete().neq('id', 0);
  await supabase.from('expenses').delete().neq('id', 0);
  await supabase.from('income').delete().neq('id', 0);
  await supabase.from('income_types').delete().neq('id', 0);
  await supabase.from('expense_types').delete().neq('id', 0);
  await supabase.from('fish_types').delete().neq('id', 0);
  
  // Insert new data
  if (data.incomeTypes.length > 0) {
    await supabase.from('income_types').insert(data.incomeTypes);
  }
  if (data.expenseTypes.length > 0) {
    await supabase.from('expense_types').insert(data.expenseTypes);
  }
  if (data.fishTypes.length > 0) {
    await supabase.from('fish_types').insert(data.fishTypes);
  }
  if (data.income.length > 0) {
    await supabase.from('income').insert(data.income);
  }
  if (data.expenses.length > 0) {
    await supabase.from('expenses').insert(data.expenses);
  }
  if (data.fishOperations.length > 0) {
    await supabase.from('fish_operations').insert(data.fishOperations);
  }
}

export async function clearAllData(): Promise<void> {
  await supabase.from('fish_operations').delete().neq('id', 0);
  await supabase.from('expenses').delete().neq('id', 0);
  await supabase.from('income').delete().neq('id', 0);
  await supabase.from('income_types').delete().neq('id', 0);
  await supabase.from('expense_types').delete().neq('id', 0);
  await supabase.from('fish_types').delete().neq('id', 0);
}
