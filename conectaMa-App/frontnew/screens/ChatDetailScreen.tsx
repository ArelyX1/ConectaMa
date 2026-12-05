import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DesignCanvas } from '../components/DesignCanvas';
import type { ChatVariant } from '../components/ChatRow';
import { COLORS, MAIN_DESIGN } from '../theme';
import { chatDetailScreenStyles as styles } from './styles';

type Props = {
  variant?: ChatVariant;
  name?: string;
  service?: string;
  onBack?: () => void;
  onSend?: (message: string) => void;
};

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