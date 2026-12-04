-- =============================================================================
-- Arbivo — Reference data: plans, categories, plan access, console catalog.
-- Values here are the launch defaults. Change prices/limits/access with a new
-- migration (or the SQL editor) — never in application code.
-- Keep src/config/plans.ts (marketing copy + offline fallback) in sync;
-- tests/unit/plan-config.test.ts fails if they drift.
-- =============================================================================

-- ---------------------------------------------------------------- plans
insert into public.plans
  (slug, name, description, monthly_price_cents, monthly_analysis_limit,
   includes_all_categories, features, is_default, sort_order)
values
  ('preview', 'Preview', 'Try Arbivo with a gaming console preview and the basic profit calculator.',
   0, 10, false,
   array['profit_calculator', 'saved_analyses'],
   true, 0),
  ('starter', 'Starter', 'For individual resellers focused on gaming.',
   999, 100, false,
   array['profit_calculator', 'saved_analyses', 'deal_discovery', 'watchlist', 'resale_estimates'],
   false, 1),
  ('pro', 'Pro', 'For resellers working across electronics categories.',
   1999, 500, false,
   array['profit_calculator', 'saved_analyses', 'deal_discovery', 'watchlist', 'resale_estimates',
         'advanced_filtering', 'deal_notifications', 'ai_identification'],
   false, 2),
  ('elite', 'Elite', 'For professional resellers who need every category and business tools.',
   3999, 2000, true,
   array['profit_calculator', 'saved_analyses', 'deal_discovery', 'watchlist', 'resale_estimates',
         'advanced_filtering', 'deal_notifications', 'ai_identification',
         'priority_notifications', 'advanced_analytics', 'inventory_management', 'profit_tracking'],
   false, 3);

-- ---------------------------------------------------------------- categories
insert into public.categories (slug, name, description, availability, sort_order) values
  ('gaming',              'Gaming',                     'Consoles, games and accessories.',              'available', 10),
  ('mobile-devices',      'Mobile devices',             'Smartphones and tablets.',                      'planned',   20),
  ('computers',           'Computers',                  'Laptops, desktops and components.',             'planned',   30),
  ('audio-equipment',     'Audio equipment',            'Headphones, speakers and audio gear.',          'planned',   40),
  ('power-tools',         'Power tools',                'Cordless and corded power tools.',              'planned',   50),
  ('cameras-photography', 'Cameras & photography',      'Cameras, lenses and photography equipment.',    'planned',   60),
  ('collectibles',        'Collectibles',               'Trading cards, figures and collectibles.',      'planned',   70),
  ('home-appliances',     'Home appliances',            'Small and large home appliances.',              'planned',   80);

insert into public.categories (slug, name, description, availability, sort_order, parent_category_id)
select v.slug, v.name, v.description, v.availability, v.sort_order, parent.id
from (values
  ('gaming-consoles',     'Gaming consoles',     'gaming',         'Home and handheld game consoles.',  'available', 11),
  ('video-games',         'Video games',         'gaming',         'Physical video games.',             'planned',   12),
  ('gaming-accessories',  'Gaming accessories',  'gaming',         'Controllers, headsets and more.',   'planned',   13),
  ('smartphones',         'Smartphones',         'mobile-devices', 'Unlocked and carrier smartphones.', 'planned',   21),
  ('tablets',             'Tablets',             'mobile-devices', 'Tablets and e-readers.',            'planned',   22),
  ('laptops',             'Laptops',             'computers',      'Laptops and notebooks.',            'planned',   31),
  ('desktop-computers',   'Desktop computers',   'computers',      'Desktop PCs and all-in-ones.',      'planned',   32),
  ('graphics-cards',      'Graphics cards',      'computers',      'Discrete GPUs.',                    'planned',   33),
  ('processors',          'Processors',          'computers',      'Desktop and laptop CPUs.',          'planned',   34),
  ('computer-components', 'Computer components', 'computers',      'Memory, storage, motherboards.',    'planned',   35)
) as v(slug, name, parent_slug, description, availability, sort_order)
join public.categories parent on parent.slug = v.parent_slug;

-- ---------------------------------------------------------------- plan access
insert into public.plan_categories (plan_id, category_id, access_level)
select p.id, c.id, m.access_level
from (values
  ('preview', 'gaming-consoles',     'preview'),
  ('starter', 'gaming-consoles',     'full'),
  ('starter', 'video-games',         'full'),
  ('starter', 'gaming-accessories',  'full'),
  ('pro',     'gaming-consoles',     'full'),
  ('pro',     'video-games',         'full'),
  ('pro',     'gaming-accessories',  'full'),
  ('pro',     'smartphones',         'full'),
  ('pro',     'tablets',             'full'),
  ('pro',     'laptops',             'full'),
  ('pro',     'desktop-computers',   'full'),
  ('pro',     'graphics-cards',      'full'),
  ('pro',     'processors',          'full'),
  ('pro',     'computer-components', 'full'),
  ('pro',     'audio-equipment',     'full')
  -- Elite: includes_all_categories = true (covers current and future categories)
) as m(plan_slug, category_slug, access_level)
join public.plans p on p.slug = m.plan_slug
join public.categories c on c.slug = m.category_slug;

-- ---------------------------------------------------------------- console catalog
-- Console families only. No market values are stored. Model numbers are left
-- empty until verified per SKU.
insert into public.products (category_id, slug, brand, name, release_year, sort_order, metadata)
select c.id, v.slug, v.brand, v.name, v.release_year, v.sort_order,
       jsonb_build_object('family', v.family)
from (values
  ('playstation-4',                 'Sony',      'PlayStation 4',                 2013, 10, 'PlayStation 4'),
  ('playstation-4-slim',            'Sony',      'PlayStation 4 Slim',            2016, 11, 'PlayStation 4'),
  ('playstation-4-pro',             'Sony',      'PlayStation 4 Pro',             2016, 12, 'PlayStation 4'),
  ('playstation-5',                 'Sony',      'PlayStation 5',                 2020, 20, 'PlayStation 5'),
  ('playstation-5-digital-edition', 'Sony',      'PlayStation 5 Digital Edition', 2020, 21, 'PlayStation 5'),
  ('playstation-5-slim',            'Sony',      'PlayStation 5 Slim',            2023, 22, 'PlayStation 5'),
  ('playstation-5-pro',             'Sony',      'PlayStation 5 Pro',             2024, 23, 'PlayStation 5'),
  ('xbox-one',                      'Microsoft', 'Xbox One',                      2013, 30, 'Xbox One'),
  ('xbox-one-s',                    'Microsoft', 'Xbox One S',                    2016, 31, 'Xbox One'),
  ('xbox-one-x',                    'Microsoft', 'Xbox One X',                    2017, 32, 'Xbox One'),
  ('xbox-series-s',                 'Microsoft', 'Xbox Series S',                 2020, 40, 'Xbox Series X|S'),
  ('xbox-series-x',                 'Microsoft', 'Xbox Series X',                 2020, 41, 'Xbox Series X|S'),
  ('nintendo-switch',               'Nintendo',  'Nintendo Switch',               2017, 50, 'Nintendo Switch'),
  ('nintendo-switch-lite',          'Nintendo',  'Nintendo Switch Lite',          2019, 51, 'Nintendo Switch'),
  ('nintendo-switch-oled',          'Nintendo',  'Nintendo Switch OLED',          2021, 52, 'Nintendo Switch'),
  ('nintendo-switch-2',             'Nintendo',  'Nintendo Switch 2',             2025, 60, 'Nintendo Switch 2'),
  ('steam-deck',                    'Valve',     'Steam Deck',                    2022, 70, 'Steam Deck')
) as v(slug, brand, name, release_year, sort_order, family)
cross join (select id from public.categories where slug = 'gaming-consoles') c;
