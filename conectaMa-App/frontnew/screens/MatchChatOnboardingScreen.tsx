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
 * Onboarding · Match y chat
 * Coordenadas del export de Figma (lienzo 403 x 844).
 */
export const MatchChatOnboardingScreen = ({ onNext }: Props) => (
  <GradientBackground colors={GRADIENTS.blueTeal}>
    <DesignCanvas>
      <View style={styles.progressTrack}>
        <View style={styles.progressFill} />
      </View>

      <Text style={styles.title}>Match y chat</Text>

      <Text style={styles.headline}>Conecten y coordinen</Text>

      <View style={styles.illustration}>
        <Ionicons name="chatbubbles-outline" size={120} color={COLORS.white} />
      </View>

      <Text style={styles.description}>
        {'Cuando tu solicitud sea aceptada, tendrán un chat para coordinar horarios, precios y detalles.\n'}
        Al finalizar, podrán calificarse mutuamente.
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
    width: TRACK_WIDTH,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.mint,
  },
  title: {
    position: 'absolute',
    left: 87,
    top: 114,
    width: 228,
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
    left: 133,
    top: 321,
    width: 136,
    height: 136,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    position: 'absolute',
    left: 52,
    top: 512,
    width: 299,
    height: 137,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  nextButton: {
    position: 'absolute',
    left: 59,
    top: 737,
  },
});
