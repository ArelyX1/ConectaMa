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
 * Onboarding · Descubrir
 * Coordenadas del export de Figma (lienzo 403 x 844).
 */
export const DiscoverOnboardingScreen = ({ onNext }: Props) => (
  <GradientBackground colors={GRADIENTS.orchidBlue}>
    <DesignCanvas>
      <View style={styles.progressTrack}>
        <View style={styles.progressFill} />
      </View>

      <Text style={styles.title}>Descubrir</Text>

      <Text style={styles.headline}>Descubre y ofrece tu ayuda</Text>

      <View style={styles.illustration}>
        <Ionicons name="compass-outline" size={112} color={COLORS.white} />
      </View>

      <Text style={styles.description}>
        Explora las solicitudes de otras mamitas. Si encuentras una en la que
        puedes colaborar, selecciona el botón:
      </Text>

      <View style={styles.interestPill}>
        <View style={styles.interestIcon}>
          <Ionicons name="heart" size={12} color={COLORS.mint} />
        </View>
        <Text style={styles.interestText}>¡Estoy Interesada!</Text>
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
    width: 234,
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
  illustration: {
    position: 'absolute',
    left: 143,
    top: 339,
    width: 116,
    height: 116,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    position: 'absolute',
    left: 38,
    top: 529,
    width: 325,
    height: 74,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  interestPill: {
    position: 'absolute',
    left: 74,
    top: 626,
    width: 254,
    height: 49,
    borderWidth: 2,
    borderColor: COLORS.mint,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  interestIcon: {
    width: 25,
    height: 22.5,
    borderWidth: 2,
    borderColor: COLORS.mint,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  interestText: {
    color: COLORS.mint,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 18,
    textAlign: 'center',
  },
  nextButton: {
    position: 'absolute',
    left: 53,
    top: 738,
  },
});
