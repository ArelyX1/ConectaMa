import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  PulseView,
  SkeletonCard,
  SpringBottomSheet,
  StaggeredItem,
} from '../components/Animations';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { actionSheetStyles } from '../components/styles';
import { COLORS, MAIN_DESIGN } from '../theme';
import { discoverScreenStyles as styles, screenStyles } from './styles';

type Props = {
  isLoading?: boolean;
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onInterested?: () => void;
  onViewMore?: () => void;
  onMoreOptions?: () => void;
};

type SheetMode = 'filter' | 'details' | 'offer' | 'comments' | null;

type CommentItem = {
  id: string;
  author: string;
  text: string;
  time: string;
};

const FILTER_CATEGORIES = [
  'Todos los servicios',
  'Cuidado de los niños',
  'Limpieza del hogar',
  'Ayuda en la cocina',
  'Intercambio de recursos',
];

export const DiscoverScreen = ({
  isLoading,
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onInterested,
  onViewMore,
  onMoreOptions,
}: Props) => {
  const [simLoading, setSimLoading] = useState(true);
  const [sheetMode, setSheetMode] = useState<SheetMode>(null);
  const [selectedFilter, setSelectedFilter] = useState('Todos los servicios');
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(14);
  const [likePulse, setLikePulse] = useState(0);
  const [comments, setComments] = useState<CommentItem[]>([
    {
      id: '1',
      author: 'Elena Torres',
      text: '¿El cuidado incluye apoyo con sus tareas?',
      time: 'Hace 12 min',
    },
  ]);
  const [newComment, setNewComment] = useState('');
  const [proposedPrice, setProposedPrice] = useState('30.00');
  const [offerMessage, setOfferMessage] = useState(
    '¡Hola! Tengo experiencia cuidando niños y disponibilidad hoy.'
  );

  useEffect(() => {
    const timer = setTimeout(() => setSimLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  const showSkeleton = isLoading ?? simLoading;

  const toggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      setLikesCount((c) => (next ? c + 1 : c - 1));
      return next;
    });
    setLikePulse((p) => p + 1);
  };

  const addComment = () => {
    const clean = newComment.trim();
    if (!clean) return;
    setComments((prev) => [
      ...prev,
      { id: String(Date.now()), author: 'Tú', text: clean, time: 'Ahora' },
    ]);
    setNewComment('');
  };

  const openGoogleMaps = () => {
    Linking.openURL(
      'https://www.google.com/maps/search/?api=1&query=-16.3775,-71.5596'
    ).catch(() =>
      Alert.alert('Google Maps', 'No se pudo abrir Google Maps.')
    );
  };

  const sendOffer = () => {
    setSheetMode(null);
    Alert.alert(
      'Postulación enviada',
      `Enviaste tu propuesta por S/ ${proposedPrice || '30.00'} a Maria Quispe.`
    );
    onInterested?.();
  };

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <LinearGradient
          colors={['#C9D8DA', '#5E8C93', '#347A80']}
          locations={[0, 0.35, 1]}
          style={styles.background}
        />

        <TopBar
          activeTab="discover"
          onTabChange={onTabChange}
          onMenuPress={onMenuPress}
          onNotificationsPress={onNotificationsPress}
        />

        <View style={styles.subHeader}>
          <Text style={styles.subHeaderTitle}>Mami Match</Text>
        </View>

        {showSkeleton ? (
          <SkeletonCard top={185} height={560} />
        ) : (
          <StaggeredItem index={0}>
            <Image
              source={require('../src/assets/Madre.png')}
              style={styles.photoPlaceholder}
              resizeMode="contain"
            />

            <Text style={styles.price}>S/ 30.00</Text>

            <Pressable
              onPress={() => {
                setSheetMode('filter');
                onMoreOptions?.();
              }}
              style={styles.dotsButton}
              accessibilityRole="button"
              accessibilityLabel="Más opciones y filtros"
              hitSlop={8}
            >
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </Pressable>

            <Pressable
              onPress={() => setSheetMode('comments')}
              style={styles.commentButton}
              accessibilityRole="button"
              accessibilityLabel="Comentarios"
              hitSlop={8}
            >
              <Ionicons
                name="chatbubble-outline"
                size={28}
                color={COLORS.white}
              />
            </Pressable>
            <Text style={styles.commentCount}>{comments.length}</Text>

            <Pressable
              onPress={toggleLike}
              style={styles.heart}
              accessibilityRole="button"
              accessibilityLabel="Me gusta"
              hitSlop={8}
            >
              <PulseView trigger={likePulse}>
                <Ionicons
                  name={liked ? 'heart' : 'heart-outline'}
                  size={34}
                  color={liked ? '#FF6B8B' : COLORS.white}
                />
              </PulseView>
            </Pressable>
            <Text style={styles.likeCount}>{likesCount}</Text>

            <Text style={styles.name}>Maria Quispe</Text>
            <Text style={styles.date}>00/00/2027</Text>
            <Text style={styles.serviceType}>TIPO DE SERVICIO: NIÑERIA</Text>

            <Text style={styles.details}>
              Detalles personalizados del pedido en cuestión. Ejemplo: necesito
              servicios de niñería para mis niños de 9 años.
            </Text>

            <Pressable
              onPress={() => {
                setSheetMode('details');
                onViewMore?.();
              }}
              style={styles.moreButton}
              accessibilityRole="button"
              accessibilityLabel="Ver más"
            >
              <Text style={styles.moreText}>Ver más...</Text>
            </Pressable>

            <Pressable
              onPress={openGoogleMaps}
              style={styles.mapButton}
              accessibilityRole="button"
              accessibilityLabel="Ver en Google Maps"
            >
              <Ionicons name="location" size={14} color={COLORS.mint} />
              <Text style={styles.mapText}>Cerro Colorado • Maps</Text>
            </Pressable>

            <Pressable
              onPress={() => setSheetMode('offer')}
              style={({ pressed }) => [
                styles.interestedButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Estoy interesada"
            >
              <View style={styles.interestedIcon}>
                <Ionicons name="heart" size={12} color={COLORS.teal} />
              </View>
              <Text style={styles.interestedText}>¡Estoy Interesada!</Text>
            </Pressable>
          </StaggeredItem>
        )}

        <BottomNavigation activeTab="discover" onChange={onTabChange} />
      </DesignCanvas>

      <SpringBottomSheet
        visible={sheetMode !== null}
        onClose={() => setSheetMode(null)}
      >
        {sheetMode === 'filter' && (
          <>
            <Text style={screenStyles.sheetTitle}>Filtrar por Servicio</Text>
            <Text style={screenStyles.sheetSubtitle}>
              Desliza hacia abajo para cerrar
            </Text>
            {FILTER_CATEGORIES.map((category) => (
              <Pressable
                key={category}
                onPress={() => {
                  setSelectedFilter(category);
                  setSheetMode(null);
                }}
                style={screenStyles.sheetOption}
              >
                <Text style={screenStyles.sheetOptionText}>
                  {selectedFilter === category ? `✓ ${category}` : category}
                </Text>
              </Pressable>
            ))}
          </>
        )}

        {sheetMode === 'details' && (
          <>
            <Text style={actionSheetStyles.title}>Detalle de la Solicitud</Text>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Solicitante</Text>
              <Text style={actionSheetStyles.infoVal}>Maria Quispe (4.9 ★)</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Servicio</Text>
              <Text style={actionSheetStyles.infoVal}>Cuidado de los niños</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Presupuesto</Text>
              <Text style={actionSheetStyles.infoVal}>S/ 30.00</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Zona</Text>
              <Text style={actionSheetStyles.infoVal}>Cerro Colorado, Arequipa</Text>
            </View>
            <Text style={actionSheetStyles.subtitle}>
              Necesito servicios de niñería para mis niños de 9 años durante la
              tarde. Se compartirá dirección exacta al aceptar.
            </Text>
            <Pressable
              onPress={openGoogleMaps}
              style={actionSheetStyles.optionBtn}
            >
              <Text style={actionSheetStyles.optionText}>
                Abrir ubicación en Google Maps
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSheetMode('offer')}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>
                Postular ahora
              </Text>
            </Pressable>
          </>
        )}

        {sheetMode === 'comments' && (
          <>
            <Text style={actionSheetStyles.title}>
              Comentarios ({comments.length})
            </Text>
            {comments.map((item) => (
              <View key={item.id} style={styles.commentCard}>
                <Text style={styles.commentAuthor}>
                  {item.author} • {item.time}
                </Text>
                <Text style={styles.commentBody}>{item.text}</Text>
              </View>
            ))}
            <View style={styles.commentInputRow}>
              <TextInput
                value={newComment}
                onChangeText={setNewComment}
                placeholder="Escribe un comentario..."
                maxLength={500}
                style={styles.commentInput}
              />
              <Pressable onPress={addComment} style={styles.commentSendBtn}>
                <Ionicons name="send" size={18} color={COLORS.white} />
              </Pressable>
            </View>
          </>
        )}

        {sheetMode === 'offer' && (
          <>
            <Text style={actionSheetStyles.title}>Enviar Postulación</Text>
            <Text style={actionSheetStyles.subtitle}>
              Propón tu tarifa y un mensaje breve para Maria Quispe.
            </Text>
            <Text style={actionSheetStyles.label}>Tarifa propuesta (S/)</Text>
            <TextInput
              value={proposedPrice}
              onChangeText={setProposedPrice}
              keyboardType="decimal-pad"
              style={actionSheetStyles.input}
            />
            <Text style={actionSheetStyles.label}>Mensaje</Text>
            <TextInput
              value={offerMessage}
              onChangeText={setOfferMessage}
              multiline
              style={actionSheetStyles.textArea}
            />
            <Pressable
              onPress={sendOffer}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>
                Confirmar y Enviar
              </Text>
            </Pressable>
          </>
        )}
      </SpringBottomSheet>
    </View>
  );
};