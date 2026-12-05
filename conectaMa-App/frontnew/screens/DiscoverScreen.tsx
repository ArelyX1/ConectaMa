import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, FONTS, MAIN_DESIGN } from '../theme';

type Props = {
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onInterested?: () => void;
  onViewMore?: () => void;
  onMoreOptions?: () => void;
};

/**
 * Descubrir / detalle de una solicitud de Mami Match.
 * Lienzo del diseño: 402 x 874.
 */
export const DiscoverScreen = ({
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onInterested,
  onViewMore,
  onMoreOptions,
}: Props) => (
  <View style={styles.screen}>
    <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
      <LinearGradient
        colors={['#C9D8DA', '#5E8C93', '#347A80']}
        locations={[0, 0.35, 1]}
        style={styles.background}
      />

      <TopBar
        onMenuPress={onMenuPress}
        onNotificationsPress={onNotificationsPress}
      />

      <View style={styles.subHeader}>
        <Text style={styles.subHeaderTitle}>Mami Match</Text>
      </View>

      <Image
        source={require('../../src/assets/Madre.png')}
        style={styles.photoPlaceholder}
        resizeMode="contain"
      />

      <Text style={styles.price}>S/ 30.00</Text>

      <Pressable
        onPress={onMoreOptions}
        style={styles.dotsButton}
        accessibilityRole="button"
        accessibilityLabel="Más opciones"
        hitSlop={8}
      >
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </Pressable>

      <Ionicons
        name="heart"
        size={34}
        color={COLORS.white}
        style={styles.heart}
      />

      <Text style={styles.name}>Maria Quispe</Text>
      <Text style={styles.date}>00/00/2027</Text>
      <Text style={styles.serviceType}>TIPO DE SERVICIO: NIÑERIA</Text>

      <Text style={styles.details}>
        Detalles personalizados del pedido en cuestión. Ejemplo: necesito
        servicios de niñería para mis niños de 9 años.
      </Text>

      <Pressable
        onPress={onViewMore}
        style={styles.moreButton}
        accessibilityRole="button"
        accessibilityLabel="Ver más"
      >
        <Text style={styles.moreText}>Ver más...</Text>
      </Pressable>

      <Pressable
        onPress={onInterested}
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

      <BottomNavigation activeTab="discover" onChange={onTabChange} />
    </DesignCanvas>
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  background: {
    position: 'absolute',
    left: 0,
    top: 158,
    width: 402,
    height: 616,
  },
  subHeader: {
    position: 'absolute',
    left: 0,
    top: 97,
    width: 402,
    height: 61,
    backgroundColor: COLORS.deepTeal,
    zIndex: 9,
    justifyContent: 'center',
  },
  subHeaderTitle: {
    marginLeft: 22,
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 32,
    lineHeight: 39,
  },
  photoPlaceholder: {
    position: 'absolute',
    left: 131,
    top: 178,
    width: 140,
    height: 194,
    opacity: 0.65,
  },
  price: {
    position: 'absolute',
    left: 22,
    top: 388,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 48,
    lineHeight: 56,
  },
  dotsButton: {
    position: 'absolute',
    left: 366,
    top: 402,
    width: 15,
    height: 33,
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 9999,
    backgroundColor: COLORS.white,
  },
  heart: {
    position: 'absolute',
    left: 299,
    top: 401,
    width: 38,
    height: 38,
  },
  name: {
    position: 'absolute',
    left: 22,
    top: 457,
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 24,
    lineHeight: 29,
  },
  date: {
    position: 'absolute',
    left: 24,
    top: 489,
    color: COLORS.white,
    fontFamily: FONTS.nunitoLight,
    fontSize: 12,
    lineHeight: 15,
  },
  serviceType: {
    position: 'absolute',
    left: 22,
    top: 515,
    color: COLORS.white,
    fontFamily: FONTS.nunitoBold,
    fontSize: 14,
    lineHeight: 17,
  },
  details: {
    position: 'absolute',
    left: 22,
    top: 537,
    width: 352,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    lineHeight: 15,
  },
  moreButton: {
    position: 'absolute',
    left: 22,
    top: 579,
  },
  moreText: {
    color: COLORS.mint,
    fontFamily: FONTS.nunitoBold,
    fontSize: 12,
    lineHeight: 15,
  },
  interestedButton: {
    position: 'absolute',
    left: 74,
    top: 697,
    width: 254,
    height: 49,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  interestedIcon: {
    width: 25,
    height: 22.5,
    borderWidth: 2,
    borderColor: COLORS.teal,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  interestedText: {
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 18,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
