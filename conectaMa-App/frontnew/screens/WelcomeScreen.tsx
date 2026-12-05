import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, FONTS } from '../theme';

type Props = {
  onLogin?: () => void;
  onCreateAccount?: () => void;
  onTermsPress?: () => void;
  onPrivacyPress?: () => void;
};

/**
 * Pantalla de bienvenida.
 * Coordenadas tomadas del export de Figma (lienzo 403 x 844).
 */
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

const styles = StyleSheet.create({
  title: {
    position: 'absolute',
    left: 56,
    top: 437,
    width: 291,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 24,
    lineHeight: 29,
    textAlign: 'center',
  },
  subtitle: {
    position: 'absolute',
    left: 81,
    top: 520,
    width: 240,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  loginButton: {
    position: 'absolute',
    left: 60,
    top: 596,
  },
  createAccountButton: {
    position: 'absolute',
    left: 63,
    top: 686,
  },
  terms: {
    position: 'absolute',
    left: 80,
    top: 775,
    width: 243,
  },
  termsText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  termsBold: {
    fontFamily: FONTS.nunitoBold,
  },
});
