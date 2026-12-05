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
  onEditProfile?: () => void;
  onEditAvatar?: () => void;
  onEditBio?: () => void;
  onPersonalDataPress?: () => void;
  onPrivacyPress?: () => void;
};

/**
 * Perfil.
 * Lienzo del diseño: 402 x 874.
 */
export const ProfileScreen = ({
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onEditProfile,
  onEditAvatar,
  onEditBio,
  onPersonalDataPress,
  onPrivacyPress,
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

      <Text style={styles.title}>Mi Perfil</Text>

      <View style={styles.avatar}>
        <Image
          source={require('../../src/assets/Madre.png')}
          style={styles.avatarImage}
          resizeMode="contain"
        />
      </View>

      <Pressable
        onPress={onEditAvatar}
        style={styles.avatarEdit}
        accessibilityRole="button"
        accessibilityLabel="Cambiar foto de perfil"
        hitSlop={6}
      >
        <Ionicons name="pencil" size={13} color={COLORS.teal} />
      </Pressable>

      <Text style={styles.name}>Nombre y Apellido</Text>
      <Text style={styles.nickname}>@Nickname</Text>

      <Ionicons
        name="shield-checkmark"
        size={14}
        color={COLORS.mint}
        style={styles.verifiedIcon}
      />
      <Text style={styles.verifiedText}>Identidad Verificada</Text>

      <Pressable
        onPress={onEditProfile}
        style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Editar perfil"
      >
        <Text style={styles.editText}>Editar</Text>
      </Pressable>

      <Text style={styles.ratingValue}>4.8</Text>
      <Text style={styles.servicesValue}>13</Text>
      <Text style={styles.ratingLabel}>Calificación</Text>
      <Text style={styles.servicesLabel}>Servicios</Text>

      <Text style={styles.sectionTitle}>Sobre mí</Text>

      <Pressable
        onPress={onEditBio}
        style={styles.bioEdit}
        accessibilityRole="button"
        accessibilityLabel="Editar sobre mí"
        hitSlop={6}
      >
        <Ionicons name="pencil" size={20} color={COLORS.teal} />
      </Pressable>

      <Text style={styles.bio}>
        Soy una mamá responsable y organizada. Me gusta colaborar y compartir
        experiencias con otras mamitas.
      </Text>

      <Text style={styles.configTitle}>Configuración</Text>

      <Pressable
        onPress={onPersonalDataPress}
        style={({ pressed }) => [
          styles.settingsCard,
          styles.settingsCardFirst,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Datos personales"
      >
        <View style={styles.settingsLeftIcon}>
          <Ionicons
            name="person-circle-outline"
            size={32}
            color={COLORS.white}
          />
        </View>
        <Text style={styles.settingsTitle}>Datos Personales</Text>
        <Text style={styles.settingsDescription}>
          Información de tu cuenta
        </Text>
        <View style={styles.settingsChevron}>
          <Ionicons name="chevron-forward" size={26} color={COLORS.white} />
        </View>
      </Pressable>

      <Pressable
        onPress={onPrivacyPress}
        style={({ pressed }) => [
          styles.settingsCard,
          styles.settingsCardSecond,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Privacidad y seguridad"
      >
        <View style={styles.settingsLeftIcon}>
          <Ionicons
            name="shield-checkmark-outline"
            size={32}
            color={COLORS.white}
          />
        </View>
        <Text style={[styles.settingsTitle, styles.settingsTitleWide]}>
          Privacidad y Seguridad
        </Text>
        <View style={styles.settingsChevron}>
          <Ionicons name="chevron-forward" size={26} color={COLORS.white} />
        </View>
      </Pressable>

      <BottomNavigation activeTab="profile" onChange={onTabChange} />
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
    top: 25,
    width: 402,
    height: 397,
  },
  title: {
    position: 'absolute',
    left: 22,
    top: 137,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  avatar: {
    position: 'absolute',
    left: 22,
    top: 179,
    width: 108,
    height: 108,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 72,
    height: 100,
  },
  avatarEdit: {
    position: 'absolute',
    left: 109,
    top: 275,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    position: 'absolute',
    left: 145,
    top: 179,
    width: 235,
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 23,
    lineHeight: 28,
  },
  nickname: {
    position: 'absolute',
    left: 145,
    top: 211,
    width: 108,
    color: COLORS.white,
    fontFamily: FONTS.montserratLight,
    fontSize: 14,
    lineHeight: 17,
  },
  verifiedIcon: {
    position: 'absolute',
    left: 145,
    top: 234,
  },
  verifiedText: {
    position: 'absolute',
    left: 160,
    top: 236,
    width: 85,
    color: COLORS.mint,
    fontFamily: FONTS.montserratMedium,
    fontSize: 8,
    lineHeight: 10,
  },
  editButton: {
    position: 'absolute',
    left: 299,
    top: 275,
    width: 81,
    height: 29,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editText: {
    color: COLORS.deepTeal,
    fontFamily: FONTS.montserratMedium,
    fontSize: 14,
    lineHeight: 17,
  },
  ratingValue: {
    position: 'absolute',
    left: 85,
    top: 337,
    color: COLORS.gold,
    fontFamily: FONTS.montserratBold,
    fontSize: 32,
    lineHeight: 39,
  },
  servicesValue: {
    position: 'absolute',
    left: 283,
    top: 337,
    color: COLORS.gold,
    fontFamily: FONTS.montserratBold,
    fontSize: 32,
    lineHeight: 39,
  },
  ratingLabel: {
    position: 'absolute',
    left: 68,
    top: 373,
    color: COLORS.white,
    fontFamily: FONTS.montserratRegular,
    fontSize: 16,
    lineHeight: 20,
  },
  servicesLabel: {
    position: 'absolute',
    left: 264,
    top: 373,
    color: COLORS.white,
    fontFamily: FONTS.montserratRegular,
    fontSize: 16,
    lineHeight: 20,
  },
  sectionTitle: {
    position: 'absolute',
    left: 22,
    top: 442,
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 23,
    lineHeight: 28,
  },
  bioEdit: {
    position: 'absolute',
    left: 140,
    top: 444,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bio: {
    position: 'absolute',
    left: 22,
    top: 478,
    width: 358,
    color: COLORS.ink,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  configTitle: {
    position: 'absolute',
    left: 22,
    top: 537,
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 23,
    lineHeight: 28,
  },
  settingsCard: {
    position: 'absolute',
    left: 48,
    width: 308,
    height: 74,
    borderRadius: 15,
    backgroundColor: COLORS.teal,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 5, height: 6 },
    shadowOpacity: 0.7,
    shadowRadius: 5,
    elevation: 6,
  },
  settingsCardFirst: {
    top: 580,
  },
  settingsCardSecond: {
    top: 670,
  },
  settingsLeftIcon: {
    position: 'absolute',
    left: 6,
    top: 13,
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsTitle: {
    position: 'absolute',
    left: 59,
    top: 16,
    width: 169,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 16,
    lineHeight: 20,
  },
  settingsTitleWide: {
    width: 195,
  },
  settingsDescription: {
    position: 'absolute',
    left: 59,
    top: 37,
    width: 160,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    lineHeight: 15,
  },
  settingsChevron: {
    position: 'absolute',
    left: 259,
    top: 16,
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
