-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Income Types Table
CREATE TABLE IF NOT EXISTS income_types (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    unit TEXT NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expense Types Table
CREATE TABLE IF NOT EXISTS expense_types (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fish Types Table
CREATE TABLE IF NOT EXISTS fish_types (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Income Records Table
CREATE TABLE IF NOT EXISTS income (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    type_id INTEGER NOT NULL REFERENCES income_types(id) ON DELETE RESTRICT,
    quantity DECIMAL(10, 2) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expense Records Table
CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    type_id INTEGER NOT NULL REFERENCES expense_types(id) ON DELETE RESTRICT,
    amount DECIMAL(10, 2) NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fish Operations Table
CREATE TABLE IF NOT EXISTS fish_operations (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    fish_type_id INTEGER NOT NULL REFERENCES fish_types(id) ON DELETE RESTRICT,
    operation_type TEXT NOT NULL CHECK (operation_type IN ('stocking', 'retrieving')),
    quantity INTEGER,
    weight DECIMAL(10, 2) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_income_date ON income(date);
CREATE INDEX IF NOT EXISTS idx_income_type_id ON income(type_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_expenses_type_id ON expenses(type_id);
CREATE INDEX IF NOT EXISTS idx_fish_operations_date ON fish_operations(date);
CREATE INDEX IF NOT EXISTS idx_fish_operations_fish_type_id ON fish_operations(fish_type_id);
CREATE INDEX IF NOT EXISTS idx_income_types_is_deleted ON income_types(is_deleted);
CREATE INDEX IF NOT EXISTS idx_expense_types_is_deleted ON expense_types(is_deleted);
CREATE INDEX IF NOT EXISTS idx_fish_types_is_deleted ON fish_types(is_deleted);

-- Enable Row Level Security (RLS)
ALTER TABLE income_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE fish_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE income ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE fish_operations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (for demo purposes)
-- In production, you should use authenticated access only
CREATE POLICY "Allow public access" ON income_types FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access" ON expense_types FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access" ON fish_types FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access" ON income FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access" ON expenses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public access" ON fish_operations FOR ALL USING (true) WITH CHECK (true);

-- Seed initial data
INSERT INTO income_types (name, unit, is_deleted) VALUES
    ('天钓', '元/人/天', FALSE),
    ('时钓', '元/小时', FALSE),
    ('称重', '元/斤', FALSE)
ON CONFLICT DO NOTHING;

INSERT INTO expense_types (name, is_deleted) VALUES
    ('饲料', FALSE),
    ('人工', FALSE),
    ('水电', FALSE),
    ('场地维护', FALSE),
    ('其他', FALSE)
ON CONFLICT DO NOTHING;

INSERT INTO fish_types (name, is_deleted) VALUES
    ('草鱼', FALSE),
    ('鲫鱼', FALSE),
    ('青鱼', FALSE),
    ('鲤鱼', FALSE)
ON CONFLICT DO NOTHING;
