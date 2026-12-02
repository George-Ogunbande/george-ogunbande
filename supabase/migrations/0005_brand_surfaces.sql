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

-- This site: navy as the brand color, cream surfaces, gold as the second accent, Helvetica.
update public.platform_settings
set accent_color = '#142329',
    accent_fg = '#ffffff',
    surface_color = '#f5f1e8',
    accent_2 = '#dfb66c',
    font = 'helvetica';
