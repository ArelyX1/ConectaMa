import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AnimatedInput } from '../components/Animations';
import { DesignCanvas } from '../components/DesignCanvas';
import { GradientBackground } from '../components/GradientBackground';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS } from '../theme';
import { loginScreenStyles as styles } from './styles';

type Props = {
  onLogin?: (identifier: string, password: string) => Promise<void> | void;
  onBack?: () => void;
  onForgotPassword?: () => void;
  onSocialPress?: (provider: 'google' | 'apple' | 'facebook') => void;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginScreen = ({
  onLogin,
  onBack,
  onForgotPassword,
  onSocialPress,
}: Props) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const triggerError = (msg: string) => {
    setError(msg);
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = async () => {
    if (loading) return;

    const identifier = email.trim();

    if (!identifier) {
      triggerError('Escribe tu correo o nombre de usuario.');
      return;
    }

    // El backend acepta correo o nombre de usuario. Solo validamos formato
    // cuando el valor parece un correo.
    if (identifier.includes('@') && !EMAIL_REGEX.test(identifier.toLowerCase())) {
      triggerError('El correo no tiene un formato válido.');
      return;
    }

    if (!password) {
      triggerError('Escribe tu contraseña.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await onLogin?.(identifier, password);
    } catch (loginError) {
      triggerError(
        loginError instanceof Error
          ? loginError.message
          : 'No se pudo iniciar sesión.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground>
      <DesignCanvas>
        {onBack && (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Volver a inicio"
            hitSlop={8}
          >
            <Ionicons name="arrow-back" size={32} color={COLORS.white} />
          </Pressable>
        )}

        <Text style={styles.title}>Iniciar Sesión</Text>

        <AnimatedInput
          label="Correo o usuario"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (error) setError(null);
          }}
          boxStyle={styles.emailBox}
          hasError={Boolean(
            error &&
              (!email.trim() ||
                (email.includes('@') && !EMAIL_REGEX.test(email.trim())))
          )}
          shakeKey={shakeKey}
          editable={!loading}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="username"
          autoComplete="username"
          accessibilityLabel="Correo o usuario"
        />

        <AnimatedInput
          label="Contraseña"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            if (error) setError(null);
          }}
          boxStyle={styles.passwordBox}
          hasError={Boolean(error && !password)}
          shakeKey={shakeKey}
          editable={!loading}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          autoComplete="password"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          accessibilityLabel="Contraseña"
          rightElement={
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
          }
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PrimaryButton
          label={loading ? 'Ingresando...' : 'Iniciar Sesión'}
          onPress={loading ? undefined : handleSubmit}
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