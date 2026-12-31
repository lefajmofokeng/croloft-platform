import { createAdminClient } from '@/lib/supabase/admin';

const BUCKET = 'news-images';
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

function isSafeCoverUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const expectedOrigin = new URL(supabaseUrl).origin;
      if (parsed.origin === expectedOrigin) {
        return parsed.pathname.includes(`/storage/v1/object/public/${BUCKET}/`);
      }
    }

    // Allow external HTTPS image URLs only if you explicitly want them;
    // tighten to `return false` if you want strictly Supabase-hosted images.
    return true;
  } catch {
    return false;
  }
}

export async function resolveCoverImageUrl(
  formData: FormData,
  folder: 'product-news' | 'company-news'
): Promise<string | null> {
  const file = formData.get('cover_image_file');

  if (file instanceof File && file.size > 0) {
    const ext = ALLOWED_IMAGE_TYPES[file.type];
    if (!ext) {
      throw new Error(
        'Cover image must be JPEG, PNG, WebP, GIF, or AVIF.'
      );
    }
    if (file.size > MAX_BYTES) {
      throw new Error('Cover image must be 5 MB or smaller.');
    }

    const path = `${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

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
  if (!manualUrl) return null;

  if (!isSafeCoverUrl(manualUrl)) {
    throw new Error('Cover image URL must be a valid HTTPS URL.');
  }

  return manualUrl;
}