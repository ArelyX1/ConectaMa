import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, FONTS } from '../theme';

type Props = {
  progress?: number; // 0 - 1
  onNext?: () => void;
  onSkip?: () => void;
};

const TRACK_WIDTH = 312;

/**
 * Primera pantalla de onboarding.
 * El progreso del diseño está en 78/312 (25%).
 */
export const OnboardingScreen = ({ progress = 78 / TRACK_WIDTH, onNext, onSkip }: Props) => {
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <GradientBackground>
      <DesignCanvas>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: TRACK_WIDTH * clamped }]} />
        </View>

        <Text style={styles.title}>¡Bienvenida!</Text>

        <Text style={styles.headline}>
          {'Una comunidad\nque se ayuda'}
        </Text>

        <Text style={styles.description}>
          En ConectaMa puedes pedir ayuda cuando la necesitas o colaborar con
          otras mamitas cuando esté a tu alcance.
        </Text>

        <PrimaryButton
          label="Siguiente"
          onPress={onNext}
          style={styles.nextButton}
        />

        <Pressable
          onPress={onSkip}
          style={styles.skipButton}
          accessibilityRole="button"
        >
          <Text style={styles.skipText}>Omitir</Text>
        </Pressable>
      </DesignCanvas>
    </GradientBackground>
  );
};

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
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.mint,
  },
  title: {
    position: 'absolute',
    left: 91,
    top: 114,
    width: 220,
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
    color: COLORS.mint,
    fontFamily: FONTS.montserratMedium,
    fontSize: 32,
    lineHeight: 39,
    textAlign: 'center',
  },
  description: {
    position: 'absolute',
    left: 38,
    top: 512,
    width: 325,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
  },
  nextButton: {
    position: 'absolute',
    left: 59,
    top: 739,
  },
  skipButton: {
    position: 'absolute',
    left: 174,
    top: 822,
    width: 53,
    height: 20,
  },
  skipText: {
    color: COLORS.mint,
    fontFamily: FONTS.montserratMedium,
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
  },
});
