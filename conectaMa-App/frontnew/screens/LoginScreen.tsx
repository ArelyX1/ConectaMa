import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, FONTS } from '../theme';

type Props = {
  onLogin?: (email: string, password: string) => void;
  onForgotPassword?: () => void;
  onSocialPress?: (provider: 'google' | 'apple' | 'facebook') => void;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Pantalla de inicio de sesión.
 * Incluye estado y validación básica; no reemplaza el login existente.
 */
export const LoginScreen = ({ onLogin, onForgotPassword, onSocialPress }: Props) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError('Escribe tu correo electrónico.');
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError('El correo no tiene un formato válido.');
      return;
    }

    if (!password) {
      setError('Escribe tu contraseña.');
      return;
    }

    setError(null);
    onLogin?.(cleanEmail, password);
  };

  return (
    <GradientBackground>
      <DesignCanvas>
        <Text style={styles.title}>Iniciar Sesión</Text>

        <View style={[styles.inputBox, styles.emailBox]}>
          <TextInput
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (error) setError(null);
            }}
            placeholder="Correo Electrónico"
            placeholderTextColor="rgba(255, 255, 255, 0.85)"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            style={styles.input}
            accessibilityLabel="Correo Electrónico"
          />
        </View>

        <View style={[styles.inputBox, styles.passwordBox]}>
          <TextInput
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              if (error) setError(null);
            }}
            placeholder="Contraseña"
            placeholderTextColor="rgba(255, 255, 255, 0.85)"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            autoComplete="password"
            style={styles.input}
            accessibilityLabel="Contraseña"
          />
          <Pressable
            onPress={() => setShowPassword((value) => !value)}
            hitSlop={10}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={COLORS.white}
            />
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PrimaryButton
          label="Iniciar Sesión"
          onPress={handleSubmit}
          style={styles.submitButton}
        />

        <Pressable
          onPress={onForgotPassword}
          style={styles.forgotButton}
          accessibilityRole="button"
        >
          <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
        </Pressable>

        <Text style={styles.socialText}>
          O también puedes iniciar sesión con
        </Text>

        <View style={[styles.divider, styles.dividerLeft]} />
        <View style={[styles.divider, styles.dividerRight]} />

        <Pressable
          onPress={() => onSocialPress?.('google')}
          style={[styles.socialCircle, styles.socialLeft]}
          accessibilityRole="button"
          accessibilityLabel="Iniciar sesión con Google"
        >
          <Ionicons name="logo-google" size={30} color={COLORS.teal} />
        </Pressable>

        <Pressable
          onPress={() => onSocialPress?.('apple')}
          style={[styles.socialCircle, styles.socialCenter]}
          accessibilityRole="button"
          accessibilityLabel="Iniciar sesión con Apple"
        >
          <Ionicons name="logo-apple" size={32} color={COLORS.violet} />
        </Pressable>

        <Pressable
          onPress={() => onSocialPress?.('facebook')}
          style={[styles.socialCircle, styles.socialRight]}
          accessibilityRole="button"
          accessibilityLabel="Iniciar sesión con Facebook"
        >
          <Ionicons name="logo-facebook" size={30} color={COLORS.violet} />
        </Pressable>
      </DesignCanvas>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  title: {
    position: 'absolute',
    left: 117,
    top: 274,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 24,
    textAlign: 'center',
  },
  inputBox: {
    position: 'absolute',
    left: 59,
    width: 283,
    height: 56,
    borderWidth: 3,
    borderColor: COLORS.white,
    borderRadius: 20,
    justifyContent: 'center',
  },
  emailBox: {
    top: 343,
  },
  passwordBox: {
    top: 420,
  },
  input: {
    height: '100%',
    paddingHorizontal: 21,
    paddingRight: 48,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  error: {
    position: 'absolute',
    left: 59,
    top: 482,
    width: 283,
    color: COLORS.error,
    fontFamily: FONTS.nunitoBold,
    fontSize: 11,
    textAlign: 'center',
  },
  submitButton: {
    position: 'absolute',
    left: 59,
    top: 533,
  },
  forgotButton: {
    position: 'absolute',
    left: 59,
    top: 605,
    width: 283,
  },
  forgotText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    textAlign: 'center',
  },
  socialText: {
    position: 'absolute',
    left: 112,
    top: 645,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11,
  },
  divider: {
    position: 'absolute',
    top: 652,
    width: 67,
    height: 1,
    backgroundColor: COLORS.white,
  },
  dividerLeft: {
    left: 36,
  },
  dividerRight: {
    left: 300,
  },
  socialCircle: {
    position: 'absolute',
    top: 680,
    width: 67,
    height: 67,
    borderRadius: 9999,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialLeft: {
    left: 72,
  },
  socialCenter: {
    left: 167,
  },
  socialRight: {
    left: 263,
  },
});
