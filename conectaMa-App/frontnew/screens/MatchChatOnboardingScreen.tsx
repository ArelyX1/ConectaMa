import React from 'react';
import { Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, GRADIENTS } from '../theme';
import { matchChatOnboardingStyles as styles } from './styles';

type Props = {
  onNext?: () => void;
};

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