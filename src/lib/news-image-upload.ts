import { createAdminClient } from '@/lib/supabase/admin';

const BUCKET = 'news-images';
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function resolveCoverImageUrl(
  formData: FormData,
  folder: 'product-news' | 'company-news'
): Promise<string | null> {
  const file = formData.get('cover_image_file');

  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith('image/')) {
      throw new Error('Cover image must be an image file (PNG, JPG, WebP, etc.).');
    }
    if (file.size > MAX_BYTES) {
      throw new Error('Cover image must be 5 MB or smaller.');
    }

    const rawExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const ext = rawExt.replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

    const supabase = createAdminClient();
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      throw new Error(`Image upload failed: ${error.message}`);
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  const manualUrl = String(formData.get('cover_image_url') ?? '').trim();
  return manualUrl || null;
}