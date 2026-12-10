import { beforeEach, expect, it, vi } from 'vitest';
import { uploadDocument } from './documents';

const mocks = vi.hoisted(() => ({
  upload: vi.fn(async (_path: string, _file: Blob, _options: { contentType: string }) => ({ error: null as { message: string } | null })),
  insert: vi.fn(async (_row: unknown) => ({ data: null, error: null as { message: string } | null })),
  remove: vi.fn(async (_paths: string[]) => ({ error: null as { message: string } | null })),
}));

vi.mock('./supabase', () => ({
  currentUserId: async () => 'user-1',
  check: (result: { error: { message: string } | null }, action: string) => {
    if (result.error) throw new Error(`${action}: ${result.error.message}`);
    return result;
  },
  supabase: {
    storage: { from: () => ({ upload: mocks.upload, remove: mocks.remove }) },
    from: () => ({ insert: mocks.insert }),
  },
}));

beforeEach(() => vi.clearAllMocks());

it('removes the uploaded image if its document row cannot be saved', async () => {
  mocks.insert.mockResolvedValueOnce({ data: null, error: { message: 'insert failed' } });

  await expect(uploadDocument(new Blob(['image']), 'lab')).rejects.toThrow('Could not save the document: insert failed');

  const [path] = mocks.upload.mock.calls[0];
  expect(mocks.remove).toHaveBeenCalledExactlyOnceWith([path]);
});

it('reports when the uploaded image also cannot be removed', async () => {
  mocks.insert.mockResolvedValueOnce({ data: null, error: { message: 'insert failed' } });
  mocks.remove.mockResolvedValueOnce({ error: { message: 'remove failed' } });

  await expect(uploadDocument(new Blob(['image']), 'lab')).rejects.toThrow('Could not save the document or remove the uploaded image');
});

it('keeps a successfully saved image', async () => {
  const result = await uploadDocument(new Blob(['image']), 'lab');
  expect(result.storagePath).toBe(mocks.upload.mock.calls[0][0]);
  expect(mocks.remove).not.toHaveBeenCalled();
});
