import { check, currentUserId, supabase } from './supabase';

const BUCKET = 'documents';
const SIGNED_URL_SECONDS = 600;

export async function uploadDocument(file: Blob, kind: string): Promise<{ id: string; storagePath: string }> {
  const userId = await currentUserId();
  const id = crypto.randomUUID();
  const storagePath = `${userId}/${id}.jpg`;
  const bucket = supabase.storage.from(BUCKET);

  const upload = await bucket.upload(storagePath, file, { contentType: 'image/jpeg' });
  if (upload.error) throw new Error(`Could not upload the document: ${upload.error.message}`);

  try {
    check(
      await supabase.from('documents').insert({ id, user_id: userId, storage_path: storagePath, kind }),
      'Could not save the document',
    );
  } catch (error) {
    // A failed row insert must not leave an image the patient cannot see or delete.
    try {
      const cleanup = await bucket.remove([storagePath]);
      if (cleanup.error) throw cleanup.error;
    } catch {
      throw new Error('Could not save the document or remove the uploaded image');
    }
    throw error;
  }
  return { id, storagePath };
}

export async function documentUrl(storagePath: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(storagePath, SIGNED_URL_SECONDS);
  if (error || !data) throw new Error(`Could not open the document: ${error?.message ?? 'no link'}`);
  return data.signedUrl;
}
