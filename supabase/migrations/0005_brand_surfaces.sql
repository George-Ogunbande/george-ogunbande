-- Brand palette as data: a page/surface color and a second accent (George's cream and gold), plus a Helvetica font
-- option, so the dashboards can follow the website through Admin > Settings > Branding instead of hardcoded colors.
-- Run after 0004. Run this BEFORE deploying the code that reads these columns.
alter table public.platform_settings
  add column surface_color text not null default '#f5f1e8' check (surface_color ~ '^#[0-9a-fA-F]{6}$'),
  add column accent_2 text not null default '#dfb66c' check (accent_2 ~ '^#[0-9a-fA-F]{6}$');

alter table public.platform_settings drop constraint platform_settings_font_check;
alter table public.platform_settings
  add constraint platform_settings_font_check
  check (font = any (array['geist', 'inter', 'dm_sans', 'plus_jakarta', 'manrope', 'poppins', 'helvetica']));

-- The brand color (accent_color, accent_fg) is left exactly as it is. The new columns start at cream and gold through
-- their defaults above and can be changed in Admin > Settings > Branding. Only the font changes, to match the website.
update public.platform_settings set font = 'helvetica';
