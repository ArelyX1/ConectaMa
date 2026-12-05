import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, FONTS, GRADIENTS } from '../theme';

type Props = {
  onNext?: () => void;
};

const TRACK_WIDTH = 312;

/**
 * Onboarding · Solicitudes
 * Coordenadas del export de Figma (lienzo 403 x 844).
 */
export const RequestsOnboardingScreen = ({ onNext }: Props) => (
  <GradientBackground colors={GRADIENTS.indigoOrchid}>
    <DesignCanvas>
      <View style={styles.progressTrack}>
        <View style={styles.progressFill} />
      </View>

      <Text style={styles.title}>Solicitudes</Text>

      <Text style={styles.headline}>Publica lo que necesitas</Text>

      <View style={styles.decorTop} />
      <View style={styles.decorMiddle} />

      <Text style={styles.textTop}>
        A través de Mami Match, elige el tipo de ayuda que necesitas, agrega los
        detalles y establece a tu gusto las condiciones de tu solicitud.
      </Text>

      <Text style={styles.textBottom}>
        Si necesitas un servicio urgente, puedes configurar tu solicitud en
        Alerta Mami
      </Text>

      <View style={styles.phone}>
        <View style={styles.phoneNotch} />
        <View style={styles.phoneAvatar} />
        <View style={[styles.phoneLine, styles.phoneLine1]} />
        <View style={[styles.phoneLine, styles.phoneLine2]} />
        <View style={[styles.phoneLine, styles.phoneLine3]} />
        <View style={[styles.phoneLine, styles.phoneLine4]} />
        <View style={styles.phoneButton} />
      </View>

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
    width: 156,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.mint,
  },
  title: {
    position: 'absolute',
    left: 98,
    top: 114,
    width: 206,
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
  decorTop: {
    position: 'absolute',
    left: 45,
    top: 295,
    width: 27,
    height: 42,
    borderRadius: 6,
    backgroundColor: COLORS.mint,
  },
  decorMiddle: {
    position: 'absolute',
    left: 45,
    top: 582,
    width: 37,
    height: 35,
    borderRadius: 6,
    backgroundColor: COLORS.mint,
  },
  textTop: {
    position: 'absolute',
    left: 45,
    top: 354,
    width: 185,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 18,
    lineHeight: 24,
  },
  textBottom: {
    position: 'absolute',
    left: 45,
    top: 634,
    width: 335,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 18,
    lineHeight: 24,
  },
  phone: {
    position: 'absolute',
    left: 244,
    top: 316,
    width: 135,
    height: 280,
    borderRadius: 22,
    backgroundColor: COLORS.white,
  },
  phoneNotch: {
    position: 'absolute',
    left: 47.5,
    top: 14,
    width: 40,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E7E9F6',
  },
  phoneAvatar: {
    position: 'absolute',
    left: 18,
    top: 36,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.violet,
    opacity: 0.35,
  },
  phoneLine: {
    position: 'absolute',
    left: 18,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E7E9F6',
  },
  phoneLine1: {
    top: 80,
    width: 70,
  },
  phoneLine2: {
    top: 98,
    width: 55,
  },
  phoneLine3: {
    top: 116,
    width: 80,
  },
  phoneLine4: {
    top: 134,
    width: 60,
  },
  phoneButton: {
    position: 'absolute',
    left: 18,
    top: 230,
    width: 99,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.mint,
  },
  nextButton: {
    position: 'absolute',
    left: 59,
    top: 737,
  },
});
