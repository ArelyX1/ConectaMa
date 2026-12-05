import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { chatRowStyles as styles } from './styles';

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

      {typeof chat.expiresInDays === 'number' && chat.expiresInDays > 0 ? (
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