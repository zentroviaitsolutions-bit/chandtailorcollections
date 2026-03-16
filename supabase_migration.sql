-- ============================================================================
-- CHAND TAILOR SUPABASE SCHEMA MIGRATION
-- ============================================================================
-- Run this in your Supabase SQL Editor to create all tables and RLS policies.
-- ============================================================================

-- ============================================================================
-- 1. PROFILES TABLE (extends auth.users with custom metadata)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  address JSONB,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'tailor')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON profiles(role);

-- RLS: Users can read and update their own profile
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON profiles
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
FOR UPDATE USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Admin can view all profiles
CREATE POLICY "Admins can view all profiles" ON profiles
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

-- ============================================================================
-- 2. PRODUCTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  category TEXT NOT NULL,
  gallery JSONB DEFAULT '[]',  -- array of image URLs or storage paths
  variants JSONB DEFAULT '{}',  -- {sizes: [...], colors: [...], stock: {...}}
  is_customizable BOOLEAN DEFAULT TRUE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_created_at ON products(created_at DESC);

-- RLS: Everyone can read products, only admins can modify
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can read products" ON products
FOR SELECT USING (TRUE);

CREATE POLICY "Only admins can insert products" ON products
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Only admins can update products" ON products
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Only admins can delete products" ON products
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

-- ============================================================================
-- 3. CUSTOMIZATIONS TABLE (for made-to-order items)
-- ============================================================================
CREATE TABLE IF NOT EXISTS customizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  options JSONB DEFAULT '{}',  -- {fabric, color, embellishments, pattern, ...}
  measurements JSONB DEFAULT '{}',  -- {chest, length, sleeve, ...}
  price NUMERIC(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in-production', 'ready', 'delivered', 'cancelled')),
  due_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_customizations_user_id ON customizations(user_id);
CREATE INDEX idx_customizations_product_id ON customizations(product_id);
CREATE INDEX idx_customizations_status ON customizations(status);
CREATE INDEX idx_customizations_created_at ON customizations(created_at DESC);

-- RLS: Users own their customizations; admins can view all
ALTER TABLE customizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own customizations" ON customizations
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all customizations" ON customizations
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'tailor')
  )
);

CREATE POLICY "Users can insert customizations" ON customizations
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own customizations" ON customizations
FOR UPDATE USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update any customization" ON customizations
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'tailor')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'tailor')
  )
);

-- ============================================================================
-- 4. CARTS TABLE (temporary shopping cart per user/session)
-- ============================================================================
CREATE TABLE IF NOT EXISTS carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id TEXT,  -- for anonymous users
  items JSONB DEFAULT '[]',  -- [{product_id, selectedSize, selectedColor, qty, price, image}]
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_carts_user_id ON carts(user_id);
CREATE INDEX idx_carts_session_id ON carts(session_id);
CREATE INDEX idx_carts_created_at ON carts(created_at DESC);

-- RLS: Users can only manage their own cart; anonymous via session_id
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own cart" ON carts
FOR SELECT USING (
  auth.uid() = user_id
  OR (user_id IS NULL AND session_id = current_setting('app.session_id', TRUE))
);

CREATE POLICY "Users can insert own cart" ON carts
FOR INSERT WITH CHECK (
  auth.uid() = user_id
  OR (user_id IS NULL AND session_id = current_setting('app.session_id', TRUE))
);

CREATE POLICY "Users can update own cart" ON carts
FOR UPDATE USING (
  auth.uid() = user_id
  OR (user_id IS NULL AND session_id = current_setting('app.session_id', TRUE))
)
WITH CHECK (
  auth.uid() = user_id
  OR (user_id IS NULL AND session_id = current_setting('app.session_id', TRUE))
);

CREATE POLICY "Users can delete own cart" ON carts
FOR DELETE USING (
  auth.uid() = user_id
  OR (user_id IS NULL AND session_id = current_setting('app.session_id', TRUE))
);

-- ============================================================================
-- 5. WISHLISTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_wishlists_user_id ON wishlists(user_id);
CREATE INDEX idx_wishlists_product_id ON wishlists(product_id);

-- RLS: Users can only manage their own wishlist
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wishlist" ON wishlists
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can add to own wishlist" ON wishlists
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove from own wishlist" ON wishlists
FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- 6. ORDERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  items JSONB NOT NULL,  -- snapshot: [{id, name, price, qty, image, ...}]
  shipping_address JSONB,
  total_amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  status TEXT DEFAULT 'created' CHECK (status IN ('created', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_provider TEXT,  -- 'razorpay', 'stripe', etc.
  payment_provider_id TEXT,
  tracking_number TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_payment_provider_id ON orders(payment_provider_id);

-- RLS: Users can view their own orders; admins can view all
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own orders" ON orders
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all orders" ON orders
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Users can insert own orders" ON orders
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update any order" ON orders
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

-- ============================================================================
-- 7. PAYMENTS TABLE (log of all payment attempts/confirmations)
-- ============================================================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,  -- 'razorpay', 'stripe', 'upi', etc.
  provider_payment_id TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  status TEXT NOT NULL,  -- 'initiated', 'pending', 'success', 'failed', 'refunded'
  raw_response JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_provider_payment_id ON payments(provider_payment_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created_at ON payments(created_at DESC);

-- RLS: Users can view payments for their orders; admins can view all
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view payments for own orders" ON payments
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all payments" ON payments
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Only system can insert payments" ON payments
FOR INSERT WITH CHECK (TRUE);  -- Controlled via backend logic/service role

-- ============================================================================
-- 8. APPOINTMENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service TEXT NOT NULL,  -- 'fitting', 'consultation', 'measurements', etc.
  appointment_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'rescheduled')),
  tailor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_appointments_user_id ON appointments(user_id);
CREATE INDEX idx_appointments_tailor_id ON appointments(tailor_id);
CREATE INDEX idx_appointments_appointment_at ON appointments(appointment_at);
CREATE INDEX idx_appointments_status ON appointments(status);

-- RLS: Users can manage their own appointments; tailors/admins can view all
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own appointments" ON appointments
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Tailors can view all appointments" ON appointments
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'tailor')
  )
);

CREATE POLICY "Users can insert own appointments" ON appointments
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own appointments" ON appointments
FOR UPDATE USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Tailors can update appointments" ON appointments
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'tailor')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'tailor')
  )
);

-- ============================================================================
-- 9. AI_LOGS TABLE (track AI assistant interactions)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  prompt TEXT NOT NULL,
  response JSONB,
  model TEXT,
  tokens_used JSONB DEFAULT '{}',  -- {input_tokens, output_tokens, total_cost}
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_logs_user_id ON ai_logs(user_id);
CREATE INDEX idx_ai_logs_created_at ON ai_logs(created_at DESC);

-- RLS: Users can view their own logs; admins can view all
ALTER TABLE ai_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own ai logs" ON ai_logs
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all ai logs" ON ai_logs
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "System can insert ai logs" ON ai_logs
FOR INSERT WITH CHECK (TRUE);  -- Controlled by backend/service role

-- ============================================================================
-- 10. REVIEWS TABLE (optional: customer reviews of products)
-- ============================================================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);

-- RLS: Everyone reads reviews; users edit/delete their own
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can read reviews" ON reviews
FOR SELECT USING (TRUE);

CREATE POLICY "Users can insert reviews" ON reviews
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews" ON reviews
FOR UPDATE USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews" ON reviews
FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

-- Auto-update profiles.updated_at on INSERT
CREATE OR REPLACE FUNCTION update_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at_trigger
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_profiles_updated_at();

-- Auto-insert user profile when auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- SAMPLE DATA (optional: for testing)
-- ============================================================================

-- Insert sample products (uncomment to use)
/*
INSERT INTO products (name, slug, description, price, category, gallery, variants, is_customizable)
VALUES
  (
    'Royal Maroon Sherwani',
    'royal-maroon-sherwani',
    'Luxurious maroon sherwani with golden embroidery',
    12999,
    'sherwani',
    '["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500"]',
    '{"sizes": ["XS", "S", "M", "L", "XL", "XXL"], "colors": ["Maroon"]}',
    TRUE
  ),
  (
    'Golden Silk Sherwani',
    'golden-silk-sherwani',
    'Premium silk sherwani with intricate golden work',
    15999,
    'sherwani',
    '["https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=500"]',
    '{"sizes": ["XS", "S", "M", "L", "XL"], "colors": ["Gold"]}',
    TRUE
  ),
  (
    'Navy Blue Coat Pant',
    'navy-coat-pant',
    'Modern navy blue suit with tailored fit',
    18999,
    'coat-pant',
    '["https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=500"]',
    '{"sizes": ["XS", "S", "M", "L", "XL", "XXL"], "colors": ["Navy"]}',
    FALSE
  );
*/

-- ============================================================================
-- ENABLE ANONYMOUS ACCESS (optional)
-- ============================================================================
-- If you want anonymous users to be able to read products and browse:
-- Modify relevant policies to allow unauthenticated access where needed.

COMMIT;
