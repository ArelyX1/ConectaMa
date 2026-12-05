import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, FONTS, GRADIENTS } from '../theme';

type Props = {
  onNext?: () => void;
};

const TRACK_WIDTH = 312;

/**
 * Onboarding · Mi Actividad
 * Coordenadas del export de Figma (lienzo 403 x 844).
 */
export const ActivityOnboardingScreen = ({ onNext }: Props) => (
  <GradientBackground colors={GRADIENTS.tealViolet}>
    <DesignCanvas>
      <View style={styles.progressTrack}>
        <View style={styles.progressFill} />
      </View>

      <Text style={styles.title}>Mi Actividad</Text>

      <Text style={styles.headline}>Gestiona tu actividad</Text>

      <View style={styles.illustration}>
        <Ionicons
          name="document-text-outline"
          size={112}
          color={COLORS.white}
        />
      </View>

      <Text style={styles.description}>
        Consulta tus solicitudes y postulaciones, revisa cuáles siguen activas
        y cuáles ya finalizaron. También podrás coordinar mediante el chat y
        calificar las experiencias.
      </Text>

      <PrimaryButton
        label="Siguiente"
        onPress={onNext}
        style={styles.nextButton}
      />
    </DesignCanvas>
  </GradientBackground>
);

const styles = StyleSheet.create({
  progressTrack: {
    position: 'absolute',
    left: 45,
    top: 59,
    width: TRACK_WIDTH,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  progressFill: {
    width: 78,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.mint,
  },
  title: {
    position: 'absolute',
    left: 91,
    top: 114,
    width: 220,
    height: 39,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 32,
    lineHeight: 39,
    textAlign: 'center',
  },
  headline: {
    position: 'absolute',
    left: 53,
    top: 186,
    width: 295,
    height: 111,
    color: COLORS.mint,
    fontFamily: FONTS.montserratMedium,
    fontSize: 32,
    lineHeight: 39,
    textAlign: 'center',
  },
  illustration: {
    position: 'absolute',
    left: 138,
    top: 330,
    width: 125,
    height: 125,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    position: 'absolute',
    left: 53,
    top: 512,
    width: 296,
    height: 124,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  nextButton: {
    position: 'absolute',
    left: 74,
    top: 735,
  },
});
