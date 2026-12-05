import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, MAIN_DESIGN } from '../theme';
import { profileScreenStyles as styles } from './styles';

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
        <Text style={styles.settingsDescription}>Información de tu cuenta</Text>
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