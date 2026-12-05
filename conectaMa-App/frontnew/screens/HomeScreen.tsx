import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {
  ImageSourcePropType,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, FONTS, MAIN_DESIGN } from '../theme';

type Props = {
  userName?: string;
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onMamiMatchPress?: () => void;
  onAlertPress?: () => void;
};

type ActionCardProps = {
  title: string;
  description: string;
  icon: ImageSourcePropType;
  accentStyle: StyleProp<ViewStyle>;
  descriptionWidth: number;
  onPress?: () => void;
  style: StyleProp<ViewStyle>;
};

const HomeActionCard = ({
  title,
  description,
  icon,
  accentStyle,
  descriptionWidth,
  onPress,
  style,
}: ActionCardProps) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}
    accessibilityRole="button"
    accessibilityLabel={title}
  >
    <View style={[styles.cardAccent, accentStyle]} />
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={[styles.cardDescription, { width: descriptionWidth }]}>
      {description}
    </Text>
    <View style={styles.cardIconBox}>
      <Image source={icon} style={styles.cardIcon} resizeMode="contain" />
    </View>
  </Pressable>
);

/**
 * Home principal.
 * Lienzo del diseño: 402 x 874.
 */
export const HomeScreen = ({
  userName = 'Usuario',
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onMamiMatchPress,
  onAlertPress,
}: Props) => (
  <View style={styles.screen}>
    <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
      <LinearGradient
        colors={[COLORS.teal, COLORS.teal, COLORS.violet]}
        locations={[0, 0.5, 1]}
        style={styles.hero}
      />

      <TopBar
        onMenuPress={onMenuPress}
        onNotificationsPress={onNotificationsPress}
      />

      <Image
        source={require('../../src/assets/logoSimboloBlanco.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <Ionicons
        name="sparkles"
        size={32}
        color={COLORS.mint}
        style={styles.sparkle}
      />

      <View style={styles.greeting}>
        <Text style={styles.hello}>Hola, {userName}</Text>
        <Text style={styles.question}>¿Qué hacemos hoy, mamita?</Text>
      </View>

      <HomeActionCard
        title="Mami Match"
        description="Solicita lo que necesitas y encuentra una colaboradora."
        icon={require('../../src/assets/ManoCorazonBlanco.png')}
        accentStyle={styles.matchAccent}
        descriptionWidth={160}
        onPress={onMamiMatchPress}
        style={styles.matchCard}
      />

      <HomeActionCard
        title="Alerta Mami"
        description="¿Es urgente? Solicita ayuda para hoy."
        icon={require('../../src/assets/corazonBlanco.png')}
        accentStyle={styles.alertAccent}
        descriptionWidth={117}
        onPress={onAlertPress}
        style={styles.alertCard}
      />

      <BottomNavigation activeTab="home" onChange={onTabChange} />
    </DesignCanvas>
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  hero: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 402,
    height: 336,
  },
  logo: {
    position: 'absolute',
    left: 26,
    top: 148,
    width: 42,
    height: 61,
  },
  sparkle: {
    position: 'absolute',
    left: 344,
    top: 125,
  },
  greeting: {
    position: 'absolute',
    left: 22,
    top: 249,
    width: 358,
    gap: 2,
  },
  hello: {
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 32,
    lineHeight: 39,
  },
  question: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 24,
    lineHeight: 29,
  },
  card: {
    position: 'absolute',
    width: 308,
    height: 101,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 5, height: 6 },
    shadowOpacity: 0.7,
    shadowRadius: 5,
    elevation: 6,
  },
  matchCard: {
    left: 41,
    top: 471,
  },
  alertCard: {
    left: 41,
    top: 587,
  },
  cardAccent: {
    position: 'absolute',
    backgroundColor: COLORS.violet,
  },
  matchAccent: {
    left: 15,
    top: 27,
    width: 27,
    height: 42,
    borderRadius: 6,
  },
  alertAccent: {
    left: 10,
    top: 31,
    width: 37,
    height: 35,
    borderRadius: 6,
  },
  cardTitle: {
    position: 'absolute',
    left: 59,
    top: 18,
    width: 180,
    color: COLORS.teal,
    fontFamily: FONTS.montserratBold,
    fontSize: 18,
    lineHeight: 23,
  },
  cardDescription: {
    position: 'absolute',
    left: 59,
    top: 48,
    color: COLORS.teal,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    lineHeight: 15,
  },
  cardIconBox: {
    position: 'absolute',
    left: 253,
    top: 27,
    width: 47,
    height: 47,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIcon: {
    width: 38,
    height: 38,
    tintColor: COLORS.teal,
  },
  pressed: {
    opacity: 0.9,
  },
});
