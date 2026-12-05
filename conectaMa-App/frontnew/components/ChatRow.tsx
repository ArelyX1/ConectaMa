import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../theme';

export type ChatVariant = 'request' | 'application';

export type ChatConversation = {
  id: string;
  name: string;
  service: string;
  preview: string;
  time: string;
  /** Días restantes antes de que el chat se elimine. */
  expiresInDays?: number;
};

type Props = {
  chat: ChatConversation;
  variant: ChatVariant;
  top: number;
  onPress?: () => void;
};

/**
 * Fila de la lista de chats.
 * Lienzo: 402 x 874.
 */
export const ChatRow = ({ chat, variant, top, onPress }: Props) => {
  const isRequest = variant === 'request';
  const accent = isRequest ? COLORS.deepTeal : COLORS.chatPurpleDeep;
  const avatarColor = isRequest ? COLORS.teal : COLORS.chatPurple;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, { top }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`Abrir chat con ${chat.name}`}
    >
      <View style={styles.avatar}>
        <View style={[styles.avatarInner, { backgroundColor: avatarColor }]} />
      </View>

      <Text style={[styles.name, { color: accent }]} numberOfLines={1}>
        {chat.name}
      </Text>

      <Text style={[styles.time, { color: accent }]}>{chat.time}</Text>

      <Text style={[styles.service, { color: accent }]} numberOfLines={1}>
        {chat.service}
      </Text>

      <Text style={[styles.preview, { color: accent }]} numberOfLines={1}>
        {chat.preview}
      </Text>

      {chat.expiresInDays ? (
        <View style={styles.expiry}>
          <Text style={styles.expiryText}>
            Se elimina en{' '}
            <Text style={styles.expiryStrong}>{chat.expiresInDays}</Text>{' '}
            <Text style={styles.expiryStrong}>días</Text>
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 30,
    width: 350,
    height: 67,
  },
  avatar: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 67,
    height: 67,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: 56,
    height: 56,
  },
  name: {
    position: 'absolute',
    left: 74,
    top: 11,
    width: 130,
    fontFamily: FONTS.montserratBold,
    fontSize: 13,
    lineHeight: 16,
  },
  time: {
    position: 'absolute',
    left: 302,
    top: 13,
    width: 48,
    fontFamily: FONTS.nunitoExtraLight,
    fontSize: 10,
    lineHeight: 13,
  },
  service: {
    position: 'absolute',
    left: 74,
    top: 27,
    width: 125,
    fontFamily: FONTS.montserratRegular,
    fontSize: 11,
    lineHeight: 14,
  },
  preview: {
    position: 'absolute',
    left: 74,
    top: 47,
    width: 209,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 10,
    lineHeight: 13,
  },
  expiry: {
    position: 'absolute',
    left: 276,
    top: 27,
    width: 74,
    height: 12,
    borderRadius: 20,
    backgroundColor: COLORS.chatExpiry,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expiryText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 7,
    lineHeight: 9,
    textAlign: 'center',
  },
  expiryStrong: {
    fontFamily: FONTS.nunitoBold,
  },
  pressed: {
    opacity: 0.72,
  },
});
