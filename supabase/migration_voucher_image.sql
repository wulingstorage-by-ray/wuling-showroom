-- Tambahan kolom image_url untuk upload foto JPEG pada tabel vouchers
ALTER TABLE public.vouchers
ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';
