import React from 'react';
import { Text, View } from 'react-native';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { GRADIENTS } from '../theme';
import { requestsOnboardingStyles as styles } from './styles';

type Props = {
  onNext?: () => void;
};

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