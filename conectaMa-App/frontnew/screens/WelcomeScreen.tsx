import React from 'react';
import { Text, View } from 'react-native';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { welcomeScreenStyles as styles } from './styles';

type Props = {
  onLogin?: () => void;
  onCreateAccount?: () => void;
  onTermsPress?: () => void;
  onPrivacyPress?: () => void;
};

export const WelcomeScreen = ({
  onLogin,
  onCreateAccount,
  onTermsPress,
  onPrivacyPress,
}: Props) => (
  <GradientBackground>
    <DesignCanvas>
      <Text style={styles.title}>
        {'Entre mamás, siempre\npodemos ayudarnos.'}
      </Text>

      <Text style={styles.subtitle}>
        Conecta con otras mamás, intercambia servicios y encuentra apoyo para
        cuidar de tus pequeños. ¡Juntas, todo es más fácil!
      </Text>

      <PrimaryButton
        label="Iniciar Sesión"
        onPress={onLogin}
        style={styles.loginButton}
      />

      <PrimaryButton
        label="Crear Cuenta"
        onPress={onCreateAccount}
        style={styles.createAccountButton}
      />

      <View style={styles.terms}>
        <Text style={styles.termsText}>
          Conoce nuestros{' '}
          <Text style={styles.termsBold} onPress={onTermsPress}>
            Términos y Condiciones
          </Text>
          {'\n'}
          y nuestra{' '}
          <Text style={styles.termsBold} onPress={onPrivacyPress}>
            Política de Privacidad
          </Text>
        </Text>
      </View>
    </DesignCanvas>
  </GradientBackground>
);