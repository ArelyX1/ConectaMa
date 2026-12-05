import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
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

/**
 * Vista previa de las pantallas nuevas.
 *
 * Este componente es independiente de App.js y de la navegación actual:
 * no reemplaza nada. Para verlo, renderízalo desde un entry point propio
 * o temporalmente desde App.js.
 */
export const FrontNewApp = ({ initialStep = 'welcome' }: Props) => {
  const [fontsLoaded] = useFrontNewFonts();
  const [step, setStep] = useState<Step>(initialStep);

  if (!fontsLoaded) {
    // Mientras cargan Montserrat y Nunito, se muestra solo el degradado.
    return <GradientBackground />;
  }

  return (
    <View style={styles.fill}>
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
        <LoginScreen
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
      )}

      {step === 'register' && (
        <RegisterScreen
          onClose={() => setStep('welcome')}
          onFinish={() => setStep('onboarding')}
        />
      )}

      {step === 'onboarding' && (
        <OnboardingScreen
          onNext={() => setStep('activity')}
          onSkip={() => setStep('main')}
        />
      )}

      {step === 'activity' && (
        <ActivityOnboardingScreen onNext={() => setStep('requests')} />
      )}

      {step === 'requests' && (
        <RequestsOnboardingScreen onNext={() => setStep('discover')} />
      )}

      {step === 'discover' && (
        <DiscoverOnboardingScreen onNext={() => setStep('match')} />
      )}

      {step === 'match' && (
        <MatchChatOnboardingScreen onNext={() => setStep('main')} />
      )}

      {step === 'main' && <MainTabsPreview />}
    </View>
  );
};

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});

export default FrontNewApp;
