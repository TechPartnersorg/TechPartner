CREATE TABLE IF NOT EXISTS _schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  permissions_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'support_agent', 'catalog_editor', 'admin', 'super_admin')),
  account_type TEXT NOT NULL DEFAULT 'customer' CHECK (account_type IN ('customer', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_account_type ON users(account_type);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  scope TEXT NOT NULL CHECK (scope IN ('customer', 'admin')),
  ip_hash TEXT,
  user_agent TEXT,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_scope ON sessions(user_id, scope);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS pricing_rules (
  id TEXT PRIMARY KEY,
  rules_json TEXT NOT NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pricing_packages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  scope TEXT NOT NULL CHECK (scope IN ('custom', 'category')),
  category_slug TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('basic', 'professional', 'premium', 'custom_base')),
  name TEXT NOT NULL,
  badge TEXT,
  base_price INTEGER NOT NULL CHECK (base_price >= 0),
  included_pages INTEGER NOT NULL DEFAULT 4 CHECK (included_pages >= 0),
  additional_page_price INTEGER NOT NULL DEFAULT 500 CHECK (additional_page_price >= 0),
  delivery_estimate TEXT NOT NULL,
  description TEXT NOT NULL,
  included_features_text_json TEXT NOT NULL,
  included_feature_slugs_json TEXT NOT NULL,
  highlighted BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pricing_packages_category ON pricing_packages(category_slug, is_active);

CREATE TABLE IF NOT EXISTS websites (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  category TEXT NOT NULL,
  category_label TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  purpose TEXT NOT NULL,
  target_audience TEXT NOT NULL,
  design_concept TEXT NOT NULL,
  main_functionality TEXT NOT NULL,
  image TEXT NOT NULL,
  gallery_json TEXT NOT NULL,
  demo_url TEXT,
  technologies_json TEXT NOT NULL,
  features_json TEXT NOT NULL,
  highlights_json TEXT NOT NULL,
  technical_inventory_json TEXT NOT NULL,
  base_price INTEGER CHECK (base_price IS NULL OR base_price >= 0),
  pricing_tier TEXT NOT NULL,
  included_pages INTEGER NOT NULL DEFAULT 4 CHECK (included_pages >= 1),
  availability TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  release_date TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_websites_category ON websites(category);
CREATE INDEX IF NOT EXISTS idx_websites_featured_active ON websites(featured, is_active);

CREATE TABLE IF NOT EXISTS features (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('business', 'integration', 'technical', 'content')),
  pricing_model TEXT NOT NULL CHECK (pricing_model IN ('one_time', 'per_page', 'monthly', 'annual', 'custom_quote')),
  price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
  availability TEXT NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'coming_soon', 'custom_only')),
  estimated_effort TEXT NOT NULL,
  dependencies_json TEXT NOT NULL,
  third_party_required BOOLEAN NOT NULL DEFAULT FALSE,
  third_party_cost_note TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_features_category_active ON features(category, is_active);

CREATE TABLE IF NOT EXISTS website_features (
  website_id TEXT NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
  feature_id TEXT NOT NULL REFERENCES features(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('included', 'optional_upgrade', 'not_applicable')),
  override_price INTEGER CHECK (override_price IS NULL OR override_price >= 0),
  PRIMARY KEY (website_id, feature_id)
);

CREATE TABLE IF NOT EXISTS maintenance_plans (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'annual', 'custom')),
  price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
  included_support_hours INTEGER NOT NULL DEFAULT 0 CHECK (included_support_hours >= 0),
  update_frequency TEXT NOT NULL,
  response_time_sla TEXT NOT NULL,
  included_services_json TEXT NOT NULL,
  excluded_services_json TEXT NOT NULL,
  additional_service_rate TEXT NOT NULL,
  hosting_domain_note TEXT NOT NULL,
  third_party_cost_note TEXT NOT NULL,
  highlighted BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS discounts (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  value INTEGER NOT NULL CHECK (value >= 0),
  min_subtotal INTEGER NOT NULL DEFAULT 0 CHECK (min_subtotal >= 0),
  max_discount INTEGER,
  applies_to TEXT NOT NULL DEFAULT 'all' CHECK (applies_to IN ('all', 'custom', 'ready_made', 'maintenance')),
  starts_at TEXT,
  expires_at TEXT,
  usage_limit INTEGER,
  usage_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS quotations (
  id TEXT PRIMARY KEY,
  quote_number TEXT NOT NULL UNIQUE,
  customer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  project_mode TEXT NOT NULL CHECK (project_mode IN ('ready_made', 'custom', 'maintenance_only')),
  category_slug TEXT,
  website_id TEXT REFERENCES websites(id) ON DELETE SET NULL,
  website_slug TEXT,
  package_id TEXT,
  requested_pages INTEGER NOT NULL DEFAULT 4,
  included_pages INTEGER NOT NULL DEFAULT 4,
  page_complexity TEXT NOT NULL DEFAULT 'standard',
  custom_sections_count INTEGER NOT NULL DEFAULT 0,
  technology_preferences_json TEXT NOT NULL,
  requirements_summary TEXT NOT NULL,
  maintenance_plan_id TEXT REFERENCES maintenance_plans(id) ON DELETE SET NULL,
  discount_code TEXT,
  one_time_subtotal INTEGER NOT NULL DEFAULT 0,
  one_time_discount INTEGER NOT NULL DEFAULT 0,
  one_time_total INTEGER NOT NULL DEFAULT 0,
  recurring_monthly_total INTEGER NOT NULL DEFAULT 0,
  recurring_annual_total INTEGER NOT NULL DEFAULT 0,
  third_party_notes_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'reviewed', 'approved', 'expired', 'archived')),
  expires_at TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quotations_customer ON quotations(customer_user_id);
CREATE INDEX IF NOT EXISTS idx_quotations_status_created ON quotations(status, created_at);

CREATE TABLE IF NOT EXISTS quote_items (
  id TEXT PRIMARY KEY,
  quotation_id TEXT NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  label TEXT NOT NULL,
  billing_cycle TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price INTEGER NOT NULL DEFAULT 0,
  total_price INTEGER NOT NULL DEFAULT 0,
  included_in_base BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_quote_items_quotation ON quote_items(quotation_id);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  quotation_id TEXT REFERENCES quotations(id) ON DELETE SET NULL,
  customer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  project_type TEXT NOT NULL,
  budget_range TEXT NOT NULL,
  category_name TEXT,
  website_name TEXT,
  package_name TEXT,
  technology_preferences_json TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'quoted', 'in_progress', 'completed', 'closed')),
  internal_notes TEXT,
  follow_up_date TEXT,
  source_path TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_created ON inquiries(status, created_at);
CREATE INDEX IF NOT EXISTS idx_inquiries_customer ON inquiries(customer_user_id);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  customer_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  website_id TEXT REFERENCES websites(id) ON DELETE SET NULL,
  quotation_id TEXT REFERENCES quotations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  project_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_projects_customer_status ON projects(customer_user_id, status);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  customer_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  website_id TEXT REFERENCES websites(id) ON DELETE SET NULL,
  author_display_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  comment TEXT NOT NULL,
  review_image_url TEXT,
  is_verified_customer BOOLEAN NOT NULL DEFAULT FALSE,
  moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'hidden')),
  admin_response TEXT,
  responded_at TEXT,
  responded_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reviews_status_created ON reviews(moderation_status, created_at);
CREATE INDEX IF NOT EXISTS idx_reviews_website ON reviews(website_id, moderation_status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_unique_project ON reviews(customer_user_id, project_id) WHERE project_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_unique_website_no_project ON reviews(customer_user_id, website_id) WHERE project_id IS NULL AND website_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS analytics_sessions (
  id TEXT PRIMARY KEY,
  visitor_hash TEXT NOT NULL,
  session_token_hash TEXT NOT NULL UNIQUE,
  is_returning BOOLEAN NOT NULL DEFAULT FALSE,
  device_type TEXT NOT NULL CHECK (device_type IN ('desktop', 'tablet', 'mobile', 'bot')),
  browser_family TEXT NOT NULL,
  referrer_domain TEXT,
  landing_path TEXT NOT NULL,
  started_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  pageview_count INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_analytics_sessions_started ON analytics_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_visitor ON analytics_sessions(visitor_hash);

CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES analytics_sessions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'project_view', 'service_view', 'quote_calculated', 'inquiry_submitted')),
  path TEXT NOT NULL,
  route_group TEXT NOT NULL,
  website_id TEXT REFERENCES websites(id) ON DELETE SET NULL,
  website_slug TEXT,
  is_bot BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_created ON analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_events_path ON analytics_events(path);
CREATE INDEX IF NOT EXISTS idx_analytics_events_website_slug ON analytics_events(website_slug);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  metadata_json TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON admin_audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON admin_audit_logs(actor_user_id);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at TEXT NOT NULL
);
