import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DesignCanvas } from '../components/DesignCanvas';
import type { ChatVariant } from '../components/ChatRow';
import { COLORS, FONTS, MAIN_DESIGN } from '../theme';

type Props = {
  variant?: ChatVariant;
  name?: string;
  service?: string;
  onBack?: () => void;
  onSend?: (message: string) => void;
};

/**
 * Conversación individual.
 * Hay dos variantes visuales: solicitud (teal) y postulación (violeta).
 * Lienzo del diseño: 402 x 874.
 */
export const ChatDetailScreen = ({
  variant = 'request',
  name = 'Nickname Usuario',
  service = 'Cuidado de los Niños',
  onBack,
  onSend,
}: Props) => {
  const [message, setMessage] = useState('');
  const isRequest = variant === 'request';

  const headerColor = isRequest ? COLORS.deepTeal : COLORS.chatPurpleHeader;
  const incomingColor = isRequest ? COLORS.chatBubbleTeal : COLORS.chatPurpleSoft;
  const outgoingColor = isRequest ? COLORS.teal : COLORS.chatPurple;
  const placeholderColor = isRequest
    ? COLORS.chatPlaceholderTeal
    : COLORS.chatPlaceholderPurple;

  const handleSend = () => {
    const clean = message.trim();
    if (!clean) return;
    onSend?.(clean);
    setMessage('');
  };

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <View style={[styles.header, { backgroundColor: headerColor }]} />
        <View style={[styles.bottomBar, { backgroundColor: headerColor }]} />

        <Pressable
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Volver a los chats"
          hitSlop={6}
        >
          <Ionicons name="arrow-back" size={28} color={COLORS.mint} />
        </Pressable>

        <View style={styles.avatar}>
          <View style={styles.avatarInner}>
            <Ionicons name="person" size={26} color={headerColor} />
          </View>
        </View>

        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.service} numberOfLines={1}>
          {service}
        </Text>
        <Text style={styles.status}>Activo</Text>

        <Pressable
          style={({ pressed }) => [styles.callLeft, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Videollamada"
        >
          <Ionicons name="videocam" size={24} color={COLORS.mint} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.callRight, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Llamar"
        >
          <Ionicons name="call" size={24} color={COLORS.mint} />
        </Pressable>

        <View
          style={[
            styles.bubbleInShort,
            { backgroundColor: incomingColor },
          ]}
        >
          <Text style={styles.incomingText}>
            ¡Hola! ¿Sigues disponible mañana?
          </Text>
        </View>

        <View
          style={[styles.bubbleInLong, { backgroundColor: incomingColor }]}
        >
          <Text style={styles.incomingText}>
            Quería coordinar contigo algunos detalles del cuidado de mi
            pequeño, como el horario y las actividades que necesitaría realizar.
            De hecho también podemos coordinar mejor los precios si te parece?
          </Text>
        </View>

        <View
          style={[styles.bubbleOutShort, { backgroundColor: outgoingColor }]}
        >
          <Text style={styles.outgoingText}>¡Hola! Sí, claro.</Text>
        </View>

        <Text style={[styles.replyLabel, { top: 420 }]}>
          Respondiste a Usuaria
        </Text>

        <View style={[styles.quote, { top: 431 }]}>
          <Text style={styles.quoteText} numberOfLines={1}>
            ¡Hola! ¿Sigues disponible mañana?
          </Text>
        </View>
        <Ionicons
          name="arrow-undo"
          size={12}
          color={COLORS.chatMeta}
          style={styles.quoteArrow}
        />

        <View
          style={[styles.bubbleOutMedium, { backgroundColor: outgoingColor }]}
        >
          <Text style={styles.outgoingText}>
            ¿A qué hora necesitarías que llegue?
          </Text>
        </View>

        <Text style={[styles.replyLabel, { top: 509 }]}>
          Respondiste a Usuaria
        </Text>

        <View style={[styles.quote, { top: 520 }]}>
          <Text style={styles.quoteText} numberOfLines={1}>
            Quería coordinar contigo algunos...
          </Text>
        </View>
        <Ionicons
          name="arrow-undo"
          size={12}
          color={COLORS.chatMeta}
          style={[styles.quoteArrow, { top: 505 }]}
        />

        <View
          style={[styles.bubbleOutLong, { backgroundColor: outgoingColor }]}
        >
          <Text style={styles.outgoingText}>
            ¡Claro! Podemos conversar sobre los horarios, las{'\n'}actividades y
            ajustar el precio para que ambas estemos de acuerdo
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.barIconEmoji, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Emojis"
        >
          <Ionicons name="happy-outline" size={26} color={COLORS.white} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.barIconCamera, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Cámara"
        >
          <Ionicons name="camera-outline" size={24} color={COLORS.white} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.barIconGallery, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Galería"
        >
          <Ionicons name="image-outline" size={26} color={COLORS.white} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.barIconMic, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Audio"
        >
          <Ionicons name="mic-outline" size={26} color={COLORS.white} />
        </Pressable>

        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Mensaje"
          placeholderTextColor={placeholderColor}
          style={styles.input}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          selectionColor={placeholderColor}
        />

        <Pressable
          onPress={handleSend}
          style={({ pressed }) => [styles.send, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Enviar mensaje"
          hitSlop={6}
        >
          <Ionicons name="send" size={20} color={COLORS.white} />
        </Pressable>
      </DesignCanvas>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 402,
    height: 138,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    top: 775,
    width: 402,
    height: 99,
  },
  back: {
    position: 'absolute',
    left: 22,
    top: 69,
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    position: 'absolute',
    left: 64,
    top: 66,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    position: 'absolute',
    left: 115,
    top: 70,
    width: 130,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 12,
    lineHeight: 15,
  },
  service: {
    position: 'absolute',
    left: 115,
    top: 85,
    width: 125,
    color: COLORS.white,
    fontFamily: FONTS.montserratRegular,
    fontSize: 9,
    lineHeight: 12,
  },
  status: {
    position: 'absolute',
    left: 115,
    top: 102,
    width: 125,
    color: COLORS.white,
    fontFamily: FONTS.nunitoLight,
    fontSize: 8,
    lineHeight: 10,
  },
  callLeft: {
    position: 'absolute',
    left: 298,
    top: 68,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callRight: {
    position: 'absolute',
    left: 348,
    top: 68,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleInShort: {
    position: 'absolute',
    left: 64,
    top: 160,
    width: 189,
    minHeight: 31,
    borderRadius: 12,
    paddingHorizontal: 3,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  bubbleInLong: {
    position: 'absolute',
    left: 64,
    top: 214,
    width: 224,
    minHeight: 106,
    borderRadius: 12,
    padding: 9,
  },
  incomingText: {
    color: COLORS.ink,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11,
    lineHeight: 14,
  },
  bubbleOutShort: {
    position: 'absolute',
    left: 288,
    top: 372,
    width: 92,
    minHeight: 31,
    borderRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleOutMedium: {
    position: 'absolute',
    left: 178,
    top: 461,
    width: 202,
    minHeight: 31,
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  bubbleOutLong: {
    position: 'absolute',
    left: 115,
    top: 550,
    width: 265,
    minHeight: 59,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  outgoingText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 10.5,
    lineHeight: 14,
  },
  replyLabel: {
    position: 'absolute',
    left: 294,
    width: 80,
    height: 9,
    textAlign: 'right',
    color: COLORS.chatMeta,
    fontFamily: FONTS.montserratMedium,
    fontSize: 7,
    lineHeight: 9,
  },
  quote: {
    position: 'absolute',
    left: 212,
    width: 168,
    height: 41,
    backgroundColor: COLORS.chatQuoteBg,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingLeft: 7,
    paddingTop: 9,
  },
  quoteText: {
    width: 154,
    color: 'rgba(0, 0, 0, 0.4)',
    fontFamily: FONTS.nunitoRegular,
    fontSize: 10,
    lineHeight: 13,
  },
  quoteArrow: {
    position: 'absolute',
    left: 256,
    top: 416,
  },
  barIconEmoji: {
    position: 'absolute',
    left: 15,
    top: 789,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barIconCamera: {
    position: 'absolute',
    left: 61,
    top: 789,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barIconGallery: {
    position: 'absolute',
    left: 104,
    top: 789,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barIconMic: {
    position: 'absolute',
    left: 145,
    top: 789,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    position: 'absolute',
    left: 196,
    top: 790,
    width: 144,
    height: 28,
    paddingVertical: 0,
    paddingHorizontal: 0,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11,
  },
  send: {
    position: 'absolute',
    left: 343,
    top: 786,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
