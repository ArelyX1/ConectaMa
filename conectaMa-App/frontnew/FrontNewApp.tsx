import React, { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import type { RegisterPayload, Session } from './api/auth';
import { authApi } from './api/auth';
import {
  clearStoredSession,
  loadStoredSession,
  saveStoredSession,
} from './auth/session';
import { SlideScreen } from './components/Animations';
import { GradientBackground } from './components/GradientBackground';
import { useFrontNewFonts } from './useFrontNewFonts';
import { LoginScreen } from './screens/LoginScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ActivityOnboardingScreen } from './screens/ActivityOnboardingScreen';
import { RequestsOnboardingScreen } from './screens/RequestsOnboardingScreen';
import { DiscoverOnboardingScreen } from './screens/DiscoverOnboardingScreen';
import { MatchChatOnboardingScreen } from './screens/MatchChatOnboardingScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { MainTabsPreview } from './MainTabsPreview';
import { MAIN_DESIGN } from './theme';

type Step =
  | 'welcome'
  | 'login'
  | 'register'
  | 'onboarding'
  | 'activity'
  | 'requests'
  | 'discover'
  | 'match'
  | 'main';

type Props = {
  initialStep?: Step;
};

export const FrontNewApp = ({ initialStep = 'welcome' }: Props) => {
  const [fontsLoaded] = useFrontNewFonts();
  const [step, setStep] = useState<Step>(initialStep);
  const [justRegistered, setJustRegistered] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let mounted = true;

    loadStoredSession()
      .then((stored) => {
        if (!mounted) return;
        if (stored) {
          setSession(stored);
          setStep('main');
        }
      })
      .finally(() => {
        if (mounted) setBooting(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = async (identifier: string, password: string) => {
    const nextSession = await authApi.login({ identifier, password });
    await saveStoredSession(nextSession);
    setSession(nextSession);
    setJustRegistered(false);
    setStep('main');
  };

  const handleRegister = async (payload: RegisterPayload) => {
    const nextSession = await authApi.register(payload);
    await saveStoredSession(nextSession);
    setSession(nextSession);
    setJustRegistered(true);
    setStep('onboarding');
  };

  const handleLogout = async () => {
    const currentSession = session;

    setSession(null);
    setJustRegistered(false);
    setStep('welcome');
    await clearStoredSession();

    if (currentSession) {
      try {
        await authApi.logout(
          currentSession.access_token,
          currentSession.refresh_token
        );
      } catch {
        // El logout local ya se hizo; si el token expiró no bloqueamos la salida.
      }
    }
  };

  const wrapForWeb = (node: React.ReactNode) => {
    if (Platform.OS !== 'web') return node;
    return (
      <View style={styles.webViewport}>
        <View style={styles.webPhoneFrame}>{node}</View>
      </View>
    );
  };

  if (!fontsLoaded || booting) {
    return wrapForWeb(<GradientBackground />);
  }

  return wrapForWeb(
    <GestureHandlerRootView style={styles.fill}>
      {step === 'welcome' && (
        <WelcomeScreen
          onLogin={() => setStep('login')}
          onCreateAccount={() => setStep('register')}
          onTermsPress={() =>
            Alert.alert(
              'Términos y Condiciones',
              'Aquí se abriría el documento de términos y condiciones.'
            )
          }
          onPrivacyPress={() =>
            Alert.alert(
              'Política de Privacidad',
              'Aquí se abriría la política de privacidad.'
            )
          }
        />
      )}

      {step === 'login' && (
        <SlideScreen onSwipeBack={() => setStep('welcome')}>
          <LoginScreen
            onBack={() => setStep('welcome')}
            onLogin={handleLogin}
            onForgotPassword={() =>
              Alert.alert(
                'Vista previa',
                'Aquí abrirías la recuperación de contraseña.'
              )
            }
            onSocialPress={(provider) =>
              Alert.alert('Vista previa', `Login social: ${provider}`)
            }
          />
        </SlideScreen>
      )}

      {step === 'register' && (
        <SlideScreen onSwipeBack={() => setStep('welcome')}>
          <RegisterScreen
            onClose={() => setStep('welcome')}
            onFinish={handleRegister}
          />
        </SlideScreen>
      )}

      {step === 'onboarding' && (
        <SlideScreen onSwipeBack={() => setStep('welcome')}>
          <OnboardingScreen
            onNext={() => setStep('activity')}
            onSkip={() => setStep('main')}
          />
        </SlideScreen>
      )}

      {step === 'activity' && (
        <SlideScreen onSwipeBack={() => setStep('onboarding')}>
          <ActivityOnboardingScreen onNext={() => setStep('requests')} />
        </SlideScreen>
      )}

      {step === 'requests' && (
        <SlideScreen onSwipeBack={() => setStep('activity')}>
          <RequestsOnboardingScreen onNext={() => setStep('discover')} />
        </SlideScreen>
      )}

      {step === 'discover' && (
        <SlideScreen onSwipeBack={() => setStep('requests')}>
          <DiscoverOnboardingScreen onNext={() => setStep('match')} />
        </SlideScreen>
      )}

      {step === 'match' && (
        <SlideScreen onSwipeBack={() => setStep('discover')}>
          <MatchChatOnboardingScreen onNext={() => setStep('main')} />
        </SlideScreen>
      )}

      {step === 'main' && (
        <MainTabsPreview
          initialPulse={justRegistered}
          user={session?.user ?? null}
          onLogout={handleLogout}
        />
      )}
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  webViewport: {
    flex: 1,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  webPhoneFrame: {
    width: MAIN_DESIGN.width,
    height: MAIN_DESIGN.height,
    maxHeight: '100%',
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 5,
    borderColor: '#1F2937',
  },
});

export default FrontNewApp;