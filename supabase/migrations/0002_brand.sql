-- This site's brand: George Ogunbande, dark green. Run after schema.sql. Everything here can be changed later in
-- Admin > Settings > Branding.
update public.platform_settings
set site_name = 'George Ogunbande',
    email_from_name = 'George Ogunbande',
    accent_color = '#166534',
    accent_fg = '#ffffff',
    theme_default = 'light';
