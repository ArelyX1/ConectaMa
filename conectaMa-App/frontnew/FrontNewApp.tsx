import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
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

  const wrapForWeb = (node: React.ReactNode) => {
    if (Platform.OS !== 'web') return node;
    return (
      <View style={styles.webViewport}>
        <View style={styles.webPhoneFrame}>{node}</View>
      </View>
    );
  };

  if (!fontsLoaded) {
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
            onLogin={() => setStep('main')}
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
            onFinish={() => {
              setJustRegistered(true);
              setStep('onboarding');
            }}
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

      {step === 'main' && <MainTabsPreview initialPulse={justRegistered} />}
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