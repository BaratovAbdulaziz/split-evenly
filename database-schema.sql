-- Split Evenly Database Schema
-- Copy this SQL into your Supabase SQL editor to set up the database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (optional if using auth.users)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Spaces table
CREATE TABLE IF NOT EXISTS spaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Space members table
CREATE TABLE IF NOT EXISTS space_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  space_id UUID REFERENCES spaces(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(space_id, user_id)
);

-- Expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  space_id UUID REFERENCES spaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  paid_by UUID REFERENCES users(id) ON DELETE CASCADE,
  split_between UUID[] NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  space_id UUID REFERENCES spaces(id) ON DELETE CASCADE,
  from_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  to_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  description TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'cancelled')) DEFAULT 'pending',
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample data (optional)
INSERT INTO users (id, email, name) VALUES 
  ('00000000-0000-0000-0000-000000000001', 'john@example.com', 'John Doe'),
  ('00000000-0000-0000-0000-000000000002', 'jane@example.com', 'Jane Smith'),
  ('00000000-0000-0000-0000-000000000003', 'bob@example.com', 'Bob Wilson'),
  ('00000000-0000-0000-0000-000000000004', 'alice@example.com', 'Alice Johnson')
ON CONFLICT (id) DO NOTHING;

INSERT INTO spaces (id, name, description, owner_id) VALUES 
  ('10000000-0000-0000-0000-000000000001', 'Apartment Rent', 'Monthly rent and utilities split between roommates', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', 'Grocery Shopping', 'Weekly grocery expenses', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000003', 'Road Trip', 'Summer vacation expenses split 4 ways', '00000000-0000-0000-0000-000000000004')
ON CONFLICT (id) DO NOTHING;

INSERT INTO space_members (space_id, user_id, role) VALUES 
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'owner'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'member'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'owner'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'member'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'owner'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'member')
ON CONFLICT (space_id, user_id) DO NOTHING;

INSERT INTO expenses (id, space_id, title, description, amount, paid_by, split_between, date) VALUES 
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Monthly Rent', 'January 2024 rent', 1500.00, '00000000-0000-0000-0000-000000000001', ARRAY['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'], '2024-01-01T00:00:00Z'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Groceries', 'Weekly shopping at Whole Foods', 245.50, '00000000-0000-0000-0000-000000000001', ARRAY['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'], '2024-01-20T14:30:00Z'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Gas', 'Road trip fuel costs', 180.00, '00000000-0000-0000-0000-000000000004', ARRAY['00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001'], '2024-01-25T10:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO payments (id, space_id, from_user_id, to_user_id, amount, status, date) VALUES 
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 750.00, 'completed', '2024-01-25T10:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_spaces_owner_id ON spaces(owner_id);
CREATE INDEX IF NOT EXISTS idx_space_members_space_id ON space_members(space_id);
CREATE INDEX IF NOT EXISTS idx_space_members_user_id ON space_members(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_space_id ON expenses(space_id);
CREATE INDEX IF NOT EXISTS idx_expenses_paid_by ON expenses(paid_by);
CREATE INDEX IF NOT EXISTS idx_payments_space_id ON payments(space_id);
CREATE INDEX IF NOT EXISTS idx_payments_from_user_id ON payments(from_user_id);
CREATE INDEX IF NOT EXISTS idx_payments_to_user_id ON payments(to_user_id);

-- Set up Row Level Security (RLS)
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE space_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view spaces they are members of" ON spaces
  FOR SELECT USING (
    id IN (
      SELECT space_id FROM space_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view their own space membership" ON space_members
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can view expenses in their spaces" ON expenses
  FOR SELECT USING (
    space_id IN (
      SELECT space_id FROM space_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view payments in their spaces" ON payments
  FOR SELECT USING (
    space_id IN (
      SELECT space_id FROM space_members 
      WHERE user_id = auth.uid()
    )
  );

-- Function to calculate balances
CREATE OR REPLACE FUNCTION calculate_space_balances(space_uuid UUID)
RETURNS TABLE(
  user_id UUID,
  user_name TEXT,
  user_email TEXT,
  balance DECIMAL(10,2),
  expenses DECIMAL(10,2),
  share DECIMAL(10,2)
) AS $$
BEGIN
  RETURN QUERY
  WITH user_expenses AS (
    SELECT 
      e.paid_by as user_id,
      u.name as user_name,
      u.email as user_email,
      COALESCE(SUM(e.amount), 0) as total_paid,
      COALESCE(SUM(
        e.amount / CASE 
          WHEN array_length(e.split_between, 1) > 0 
          THEN array_length(e.split_between, 1) 
          ELSE 1 
        END
      ), 0) as total_share
    FROM expenses e
    JOIN users u ON e.paid_by = u.id
    WHERE e.space_id = space_uuid
    GROUP BY e.paid_by, u.name, u.email
  ),
  all_members AS (
    SELECT DISTINCT user_id FROM space_members WHERE space_id = space_uuid
  )
  SELECT 
    am.user_id,
    COALESCE(ue.user_name, (SELECT name FROM users WHERE id = am.user_id LIMIT 1), 'Unknown') as user_name,
    COALESCE(ue.user_email, (SELECT email FROM users WHERE id = am.user_id LIMIT 1), 'unknown@example.com') as user_email,
    COALESCE(ue.total_paid, 0) - COALESCE(ue.total_share, 0) as balance,
    COALESCE(ue.total_paid, 0) as expenses,
    COALESCE(ue.total_share, 0) as share
  FROM all_members am
  LEFT JOIN user_expenses ue ON am.user_id = ue.user_id;
END;
$$ LANGUAGE plpgsql;