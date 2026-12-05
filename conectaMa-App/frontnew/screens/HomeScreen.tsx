import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import type {
  ImageSourcePropType,
  StyleProp,
  ViewStyle,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { SpringBottomSheet } from '../components/Animations';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, MAIN_DESIGN } from '../theme';
import { actionSheetStyles } from '../components/styles';
import { homeScreenStyles as styles } from './styles';

type Props = {
  userName?: string;
  pulseActivity?: number;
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

export const HomeScreen = ({
  userName = 'Usuario',
  pulseActivity,
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onMamiMatchPress,
  onAlertPress,
}: Props) => {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <LinearGradient
          colors={[COLORS.teal, COLORS.teal, COLORS.violet]}
          locations={[0, 0.5, 1]}
          style={styles.hero}
        />

        <TopBar
          activeTab="home"
          onTabChange={onTabChange}
          onMenuPress={onMenuPress}
          onNotificationsPress={onNotificationsPress}
        />

        <View style={styles.logo}>
          <Image
            source={require('../../src/assets/logoSimboloBlanco.png')}
            style={{ width: 42, height: 61 }}
            resizeMode="contain"
          />
        </View>

        <Pressable
          onPress={() => setHelpOpen(true)}
          style={({ pressed }) => [styles.sparkle, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ayuda de ConectaMa"
          hitSlop={10}
        >
          <MaterialIcons name="help" size={32} color={COLORS.mint} />
        </Pressable>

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

        <BottomNavigation
          activeTab="home"
          onChange={onTabChange}
          pulseActivity={pulseActivity}
        />
      </DesignCanvas>

      <SpringBottomSheet visible={helpOpen} onClose={() => setHelpOpen(false)}>
        <Text style={actionSheetStyles.title}>¿Cómo funciona ConectaMa?</Text>
        <Text style={actionSheetStyles.subtitle}>
          • Mami Match: Explora solicitudes cercanas y postula con tu tarifa.
        </Text>
        <Text style={actionSheetStyles.subtitle}>
          • Alerta Mami: Publica una necesidad urgente para hoy mismo.
        </Text>
        <Text style={actionSheetStyles.subtitle}>
          • Actividad y Chat: Coordina detalles y califica al finalizar.
        </Text>
        <Pressable
          onPress={() => setHelpOpen(false)}
          style={actionSheetStyles.primaryBtn}
        >
          <Text style={actionSheetStyles.primaryBtnText}>Entendido</Text>
        </Pressable>
      </SpringBottomSheet>
    </View>
  );
};