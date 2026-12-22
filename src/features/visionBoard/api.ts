import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Tables } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';
import { useSessionStore } from '@/store/session';

const BUCKET = 'vision-board';
export const MAX_VISION_BOARD_ITEMS = 12;
export const MAX_CAPTION_LENGTH = 120;
/** Links das fotos privadas valem por 1 hora; a lista é recarregada antes disso. */
const SIGNED_URL_SECONDS = 60 * 60;

export type VisionBoardItem = Tables<'vision_board_items'> & { url: string | null };

export const visionBoardKeys = {
  list: (userId: string | undefined) => ['vision_board', userId] as const,
};

export function useVisionBoard() {
  const userId = useSessionStore((state) => state.session?.user.id);
  return useQuery({
    queryKey: visionBoardKeys.list(userId),
    enabled: !!userId,
    staleTime: (SIGNED_URL_SECONDS / 2) * 1000,
    queryFn: async (): Promise<VisionBoardItem[]> => {
      const { data, error } = await supabase
        .from('vision_board_items')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      if (data.length === 0) return [];
      const { data: signed, error: signError } = await supabase.storage
        .from(BUCKET)
        .createSignedUrls(
          data.map((item) => item.image_path),
          SIGNED_URL_SECONDS,
        );
      if (signError) throw signError;
      const urls = new Map(signed.map((entry) => [entry.path, entry.signedUrl]));
      return data.map((item) => ({ ...item, url: urls.get(item.image_path) ?? null }));
    },
  });
}

const extensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

export function useAddVisionBoardItem() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.session?.user.id);
  return useMutation({
    mutationFn: async ({
      uri,
      mimeType,
      caption,
    }: {
      uri: string;
      mimeType: string | undefined;
      caption: string;
    }) => {
      if (!userId) throw new Error('not_signed_in');
      const contentType = mimeType && extensions[mimeType] ? mimeType : 'image/jpeg';
      const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensions[contentType]}`;
      const body = await (await fetch(uri)).arrayBuffer();
      const upload = await supabase.storage.from(BUCKET).upload(path, body, { contentType });
      if (upload.error) throw upload.error;

      const trimmed = caption.trim();
      const { error } = await supabase
        .from('vision_board_items')
        .insert({ image_path: path, caption: trimmed || null });
      if (error) {
        // Não deixa foto solta no Storage se o registro não foi criado (ex.: limite de 12).
        await supabase.storage.from(BUCKET).remove([path]);
        throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: visionBoardKeys.list(userId) }),
  });
}

export function useDeleteVisionBoardItem() {
  const queryClient = useQueryClient();
  const userId = useSessionStore((state) => state.session?.user.id);
  return useMutation({
    mutationFn: async (item: Pick<VisionBoardItem, 'id' | 'image_path'>) => {
      const { error } = await supabase.from('vision_board_items').delete().eq('id', item.id);
      if (error) throw error;
      await supabase.storage.from(BUCKET).remove([item.image_path]);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: visionBoardKeys.list(userId) }),
  });
}

/** O banco recusa a 13ª foto com a mensagem vision_board_limit. */
export function isVisionBoardLimitError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    String(error.message).includes('vision_board_limit')
  );
}
