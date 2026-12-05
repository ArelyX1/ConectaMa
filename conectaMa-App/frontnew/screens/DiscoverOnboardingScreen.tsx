import React from 'react';
import { Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, GRADIENTS } from '../theme';
import { discoverOnboardingStyles as styles } from './styles';

type Props = {
  onNext?: () => void;
};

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