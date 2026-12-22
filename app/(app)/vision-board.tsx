import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, useWindowDimensions, View } from 'react-native';

import { AppText, CloseButton, Button, Card, IconCircle, Screen, TextField } from '@/components';
import {
  isVisionBoardLimitError,
  MAX_CAPTION_LENGTH,
  MAX_VISION_BOARD_ITEMS,
  useAddVisionBoardItem,
  useDeleteVisionBoardItem,
  useVisionBoard,
} from '@/features/visionBoard/api';
import { auraColors, useTheme } from '@/theme';
import { useUndoableDelete } from '@/store/undo';

type Pending = { uri: string; mimeType: string | undefined };

/** Vision Board com as fotos da própria pessoa: até 12, cada uma com uma legenda opcional. */
export default function VisionBoard() {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useTheme();
  const { width } = useWindowDimensions();
  const board = useVisionBoard();
  const add = useAddVisionBoardItem();
  const remove = useDeleteVisionBoardItem();
  const [pending, setPending] = useState<Pending | null>(null);
  const [caption, setCaption] = useState('');
  const [editing, setEditing] = useState(false);
  const { hidden, scheduleDelete } = useUndoableDelete();
  const items = (board.data ?? []).filter((item) => !hidden.has(item.id));
  const full = items.length >= MAX_VISION_BOARD_ITEMS;
  const tileWidth = (width - spacing.xl * 2 - spacing.sm) / 2;

  const [pickError, setPickError] = useState(false);

  const pick = async () => {
    setPickError(false);
    // Carregado só aqui: o módulo é nativo e só existe em builds que já o incluem.
    let ImagePicker: typeof import('expo-image-picker');
    try {
      ImagePicker = await import('expo-image-picker');
    } catch {
      setPickError(true);
      return;
    }
    // No Android 13+ o seletor de fotos do sistema não pede permissão.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.6,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (asset) {
      setPending({ uri: asset.uri, mimeType: asset.mimeType });
      setCaption('');
    }
  };

  const save = () => {
    if (!pending) return;
    add.mutate({ ...pending, caption }, { onSuccess: () => setPending(null) });
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/journal'));
  const error =
    add.error ?? remove.error ?? board.error ?? (pickError ? new Error('picker') : null);

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']}>
      <CloseButton onPress={close} />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('visionBoard.title')}</AppText>
        <AppText color="textMuted">{t('visionBoard.subtitle')}</AppText>
      </View>

      {pending ? (
        <Card style={{ gap: spacing.md }}>
          <Image
            source={{ uri: pending.uri }}
            accessibilityIgnoresInvertColors
            style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: radius.md }}
          />
          <TextField
            label={t('visionBoard.captionLabel')}
            placeholder={t('visionBoard.captionPlaceholder')}
            value={caption}
            onChangeText={setCaption}
            maxLength={MAX_CAPTION_LENGTH}
          />
          <Button title={t('visionBoard.save')} loading={add.isPending} onPress={save} />
          <Button
            title={t('common.cancel')}
            variant="ghost"
            disabled={add.isPending}
            onPress={() => setPending(null)}
          />
        </Card>
      ) : (
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Button title={t('visionBoard.add')} disabled={full} onPress={() => void pick()} />
          </View>
          {items.length > 0 ? (
            <Button
              title={editing ? t('visionBoard.done') : t('visionBoard.edit')}
              variant="ghost"
              onPress={() => setEditing((value) => !value)}
            />
          ) : null}
        </View>
      )}

      <AppText variant="caption" color="textMuted">
        {full
          ? t('visionBoard.full', { max: MAX_VISION_BOARD_ITEMS })
          : t('visionBoard.count', { count: items.length, max: MAX_VISION_BOARD_ITEMS })}
      </AppText>
      {error ? (
        <AppText color="error">
          {isVisionBoardLimitError(error)
            ? t('visionBoard.full', { max: MAX_VISION_BOARD_ITEMS })
            : t('common.errorGeneric')}
        </AppText>
      ) : null}

      {items.length === 0 && !board.isLoading && !pending ? (
        <Card style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl }}>
          <IconCircle name="photos" size={64} tint={auraColors.lilac} />
          <AppText color="textMuted" align="center">
            {t('visionBoard.empty')}
          </AppText>
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {items.map((item) => (
          <View key={item.id} style={{ width: tileWidth, gap: spacing.xs }}>
            <View>
              {item.url ? (
                <Image
                  source={{ uri: item.url }}
                  accessibilityLabel={item.caption ?? t('visionBoard.photo')}
                  style={{
                    width: tileWidth,
                    aspectRatio: 3 / 4,
                    borderRadius: radius.md,
                    backgroundColor: colors.surfaceMuted,
                  }}
                />
              ) : (
                <View
                  style={{
                    width: tileWidth,
                    aspectRatio: 3 / 4,
                    borderRadius: radius.md,
                    backgroundColor: colors.surfaceMuted,
                  }}
                />
              )}
              {editing ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('visionBoard.remove')}
                  onPress={() =>
                    scheduleDelete({
                      id: item.id,
                      message: t('undo.photo'),
                      commit: () => remove.mutate(item),
                    })
                  }
                  hitSlop={8}
                  style={{
                    position: 'absolute',
                    top: spacing.xs,
                    right: spacing.xs,
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: colors.surface,
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </Pressable>
              ) : null}
            </View>
            {item.caption ? (
              <AppText variant="bodySmall" align="center">
                {item.caption}
              </AppText>
            ) : null}
          </View>
        ))}
      </View>
    </Screen>
  );
}
