import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { onboardingScreenStyles as styles } from './styles';

type Props = {
  progress?: number; // 0 - 1
  onNext?: () => void;
  onSkip?: () => void;
};

const TRACK_WIDTH = 312;

export const OnboardingScreen = ({
  progress = 78 / TRACK_WIDTH,
  onNext,
  onSkip,
}: Props) => {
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