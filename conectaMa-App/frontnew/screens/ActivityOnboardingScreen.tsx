import React from 'react';
import { Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, GRADIENTS } from '../theme';
import { activityOnboardingStyles as styles } from './styles';

type Props = {
  onNext?: () => void;
};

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