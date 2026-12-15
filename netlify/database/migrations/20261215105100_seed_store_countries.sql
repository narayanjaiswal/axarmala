-- The storefront validates country routes against these records.
INSERT INTO "Country" ("code", "name", "currency") VALUES
  ('au', 'Australia', 'aud'),
  ('in', 'India', 'inr'),
  ('us', 'United States', 'usd'),
  ('gb', 'United Kingdom', 'gbp'),
  ('ca', 'Canada', 'cad'),
  ('nz', 'New Zealand', 'nzd'),
  ('sg', 'Singapore', 'sgd')
ON CONFLICT ("code") DO NOTHING;
