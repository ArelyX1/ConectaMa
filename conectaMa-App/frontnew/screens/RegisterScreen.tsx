import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleProp,
  Text,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { DesignCanvas } from '../components/DesignCanvas';
import type { RegisterPayload } from '../api/auth';
import { COLORS, MAIN_DESIGN } from '../theme';
import { registerScreenStyles as styles } from './styles';

type Props = {
  initialStep?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  onClose?: () => void;
  onFinish?: (payload: RegisterPayload) => Promise<void> | void;
};

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

type DocumentType = 'DNI' | 'Pasaporte';

type SheetOption = {
  label: string;
  onPress: () => void;
};

type SheetState = {
  title: string;
  subtitle?: string;
  options: SheetOption[];
} | null;

const PROGRESS_WIDTH = [52, 104, 156, 156, 208, 260, 312];

const COUNTRIES = ['Perú', 'Colombia', 'México', 'Chile'];
const CITIES = ['Lima', 'Arequipa', 'Trujillo', 'Cusco'];

type WhiteButtonProps = {
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  icon?: (pressed: boolean) => React.ReactNode;
};

const WhiteButton = ({
  label,
  onPress,
  style,
  labelStyle,
  icon,
}: WhiteButtonProps) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.whiteButton,
      style,
      pressed && styles.whiteButtonPressed,
    ]}
    accessibilityRole="button"
    accessibilityLabel={label}
  >
    {({ pressed }) => (
      <View
        style={[
          styles.whiteButtonContent,
          icon ? styles.whiteButtonContentWithIcon : null,
        ]}
      >
        {icon?.(pressed)}
        <Text
          style={[
            styles.whiteButtonTextBig,
            labelStyle,
            pressed && styles.whiteButtonTextPressed,
          ]}
        >
          {label}
        </Text>
      </View>
    )}
  </Pressable>
);

export const RegisterScreen = ({
  initialStep = 1,
  onClose,
  onFinish,
}: Props) => {
  const [step, setStep] = useState<Step>(initialStep);

  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [country, setCountry] = useState<string | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [address, setAddress] = useState('');
  const [documentType, setDocumentType] = useState<DocumentType>('DNI');
  const [documentNumber, setDocumentNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [username, setUsername] = useState('');
  const [sheet, setSheet] = useState<SheetState>(null);
  const [submitting, setSubmitting] = useState(false);

  const goBack = () => {
    if (step === 1) {
      onClose?.();
      return;
    }
    setStep((current) => (current - 1) as Step);
  };

  const pickCountry = () =>
    setSheet({
      title: 'Selecciona un país',
      options: COUNTRIES.map((item) => ({
        label: item,
        onPress: () => {
          setCountry(item);
          setSheet(null);
        },
      })),
    });

  const pickCity = () =>
    setSheet({
      title: 'Selecciona una ciudad',
      options: CITIES.map((item) => ({
        label: item,
        onPress: () => {
          setCity(item);
          setSheet(null);
        },
      })),
    });

  const takePhoto = (next: Step, label: string) =>
    setSheet({
      title: 'Tomar fotografía',
      subtitle: `Aquí tomarías ${label}.`,
      options: [
        {
          label: 'Usar foto de ejemplo',
          onPress: () => {
            setSheet(null);
            setStep(next);
          },
        },
      ],
    });

  const goToStep2 = () => {
    if (!nombres.trim() || !apellidos.trim()) {
      Alert.alert('Faltan datos', 'Ingresa tus nombres y apellidos.');
      return;
    }
    setStep(2);
  };

  const goToStep4 = () => {
    const document = documentNumber.trim();
    if (!document) {
      Alert.alert('Documento', 'Ingresa tu número de documento.');
      return;
    }
    if (documentType === 'DNI' && !/^\d{8}$/.test(document)) {
      Alert.alert('DNI inválido', 'El DNI debe tener 8 dígitos.');
      return;
    }
    setStep(4);
  };

  const buildPayload = (): RegisterPayload => {
    const nameParts = nombres.trim().split(/\s+/).filter(Boolean);
    const surnameParts = apellidos.trim().split(/\s+/).filter(Boolean);

    const cname = nameParts[0] ?? '';
    const cmiddlename = nameParts.slice(1).join(' ') || null;
    const cpaternalsurname = surnameParts[0] ?? '';
    const cmaternalsurname =
      surnameParts.slice(1).join(' ') || surnameParts[0] || '';

    return {
      cname,
      cmiddlename,
      cmaternalsurname,
      cpaternalsurname,
      dbirthdate: null,
      // El backend usa estos IDs de catálogo. El seed local crea:
      // 1 = DNI, 2 = Pasaporte, 1 = LOCAL y 1 = Perú.
      nididentificationtype: documentType === 'Pasaporte' ? 2 : 1,
      cididentificationnumber: documentNumber.trim(),
      nbirthplacegadm: 1,
      nresidenceplacegadm: 1,
      cusername: username.trim(),
      cemail: email.trim().toLowerCase(),
      password,
      nidaccountprovider: 1,
      cphotourl: null,
      role_name: 'USER',
    };
  };

  const submitRegistration = () => {
    if (!email.trim() || !password || !confirmPassword) {
      Alert.alert('Faltan datos', 'Completa tu correo y tus contraseñas.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Contraseñas distintas', 'Verifica que coincidan.');
      return;
    }
    if (!acceptedTerms || !acceptedPrivacy) {
      Alert.alert(
        'Acepta los términos',
        'Necesitas aceptar los Términos y la Política de Privacidad.'
      );
      return;
    }
    setStep(7);
  };

  const finishRegistration = async () => {
    if (submitting) return;

    if (!username.trim()) {
      Alert.alert('Nombre de usuario', 'Elige cómo quieres que te llamemos.');
      return;
    }

    setSubmitting(true);
    try {
      await onFinish?.(buildPayload());
    } catch (error) {
      Alert.alert(
        'No se pudo crear la cuenta',
        error instanceof Error ? error.message : 'Intenta nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderHeader = () => (
    <>
      <Pressable
        onPress={goBack}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        hitSlop={6}
      >
        <Ionicons name="arrow-back" size={32} color={COLORS.white} />
      </Pressable>

      <View style={styles.progressTrack} />
      <View
        style={[styles.progressFill, { width: PROGRESS_WIDTH[step - 1] }]}
      />
    </>
  );

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <LinearGradient
          colors={[COLORS.teal, COLORS.violet]}
          locations={[0, 1]}
          style={styles.background}
        />

        {renderHeader()}

        {step === 1 && (
          <>
            <Text style={styles.title}>¡Creemos una Cuenta!</Text>
            <Text style={styles.stepSubtitle}>
              Ingresa tus nombres y apellidos.
            </Text>

            <View style={[styles.field, styles.nameField]}>
              <TextInput
                value={nombres}
                onChangeText={setNombres}
                placeholder="Nombres"
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
              />
            </View>

            <View style={[styles.field, styles.lastNameField]}>
              <TextInput
                value={apellidos}
                onChangeText={setApellidos}
                placeholder="Apellidos"
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
              />
            </View>

            <WhiteButton
              label="Siguiente"
              onPress={goToStep2}
              style={styles.buttonAt59}
            />
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.title}>Ubicación</Text>
            <Text style={styles.locationSubtitle}>
              Ingresa tu ubicación para encontrar colaboradoras en tu zona
            </Text>

            <Pressable
              onPress={pickCountry}
              style={({ pressed }) => [
                styles.field,
                styles.countryField,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Selecciona un país"
            >
              <Text
                style={[
                  styles.fieldText,
                  !country && styles.fieldPlaceholderText,
                ]}
              >
                {country ?? 'Selecciona un país'}
              </Text>
              <View style={styles.chevronBox}>
                <Ionicons name="chevron-down" size={22} color={COLORS.white} />
              </View>
            </Pressable>

            <Pressable
              onPress={pickCity}
              style={({ pressed }) => [
                styles.field,
                styles.cityField,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Selecciona una ciudad"
            >
              <Text
                style={[styles.fieldText, !city && styles.fieldPlaceholderText]}
              >
                {city ?? 'Selecciona una ciudad'}
              </Text>
              <View style={styles.chevronBox}>
                <Ionicons name="chevron-down" size={22} color={COLORS.white} />
              </View>
            </Pressable>

            <View style={[styles.field, styles.addressField]}>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Dirección (Opcional)"
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
              />
            </View>

            <WhiteButton
              label="Siguiente"
              onPress={() => setStep(3)}
              style={styles.buttonAt64}
            />
          </>
        )}

        {step === 3 && (
          <>
            <Text style={styles.title}>Confirmemos tu Identidad</Text>

            <View style={styles.whiteBlock} />

            <View style={styles.docIconBox}>
              <Ionicons name="id-card-outline" size={48} color={COLORS.teal} />
            </View>

            <Text style={styles.blockTitle}>Verificación de identidad</Text>
            <Text style={styles.blockDescription}>
              Primero, necesitamos verificar que eres tú para mantener segura a
              nuestra comunidad.
            </Text>

            <Text style={styles.documentPrompt}>
              {'Selecciona el tipo de Documento\nque utilizarás:'}
            </Text>

            <Pressable
              onPress={() => setDocumentType('DNI')}
              style={({ pressed }) => [
                styles.documentOption,
                styles.documentOptionDni,
                documentType === 'DNI' && styles.documentOptionActive,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: documentType === 'DNI' }}
              accessibilityLabel="DNI"
            >
              <Text
                style={[
                  styles.documentOptionText,
                  documentType === 'DNI' && styles.documentOptionTextActive,
                ]}
              >
                DNI
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setDocumentType('Pasaporte')}
              style={({ pressed }) => [
                styles.documentOption,
                styles.documentOptionPassport,
                documentType === 'Pasaporte' && styles.documentOptionActive,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: documentType === 'Pasaporte' }}
              accessibilityLabel="Pasaporte"
            >
              <Text
                style={[
                  styles.documentOptionText,
                  documentType === 'Pasaporte' &&
                    styles.documentOptionTextActive,
                ]}
              >
                Pasaporte
              </Text>
            </Pressable>

            <View style={[styles.field, styles.documentNumberField]}>
              <TextInput
                value={documentNumber}
                onChangeText={setDocumentNumber}
                placeholder={
                  documentType === 'DNI'
                    ? 'Número de DNI'
                    : 'Número de pasaporte'
                }
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
                keyboardType={documentType === 'DNI' ? 'number-pad' : 'default'}
                autoCapitalize="characters"
                maxLength={20}
              />
            </View>

            <WhiteButton
              label="Siguiente"
              onPress={goToStep4}
              style={styles.buttonAt48}
            />
          </>
        )}

        {step === 4 && (
          <>
            <Text style={styles.title}>Verificación facial</Text>

            <View style={styles.whiteBlock} />

            <View style={styles.docIconBox}>
              <Ionicons
                name="document-text-outline"
                size={46}
                color={COLORS.teal}
              />
            </View>

            <Text style={styles.blockTitle}>Fotografía de tu documento</Text>
            <Text style={styles.blockDescription}>
              Coloca la{' '}
              <Text style={styles.blockDescriptionBold}>parte frontal</Text> de
              tu <Text style={styles.blockDescriptionBold}>documento</Text>{' '}
              dentro del marco y asegúrate de que todos los datos sean
              visibles.
            </Text>

            <Text style={styles.checklistTitle}>Asegúrate de:</Text>

            <Ionicons
              name="checkmark"
              size={22}
              color={COLORS.white}
              style={styles.checkOne}
            />
            <Text style={styles.checkTextOne}>Evitar reflejos</Text>

            <Ionicons
              name="checkmark"
              size={22}
              color={COLORS.white}
              style={styles.checkTwo}
            />
            <Text style={styles.checkTextTwo}>
              Evitar que la foto salga muy borrosa
            </Text>

            <Ionicons
              name="checkmark"
              size={22}
              color={COLORS.white}
              style={styles.checkThree}
            />
            <Text style={styles.checkTextThree}>El documento sea legible</Text>

            <WhiteButton
              label="Tomar Fotografía"
              onPress={() => takePhoto(5, 'la fotografía de tu documento')}
              style={styles.photoButtonAt67}
              labelStyle={styles.photoButtonText}
              icon={(pressed) => (
                <Ionicons
                  name="camera-outline"
                  size={34}
                  color={pressed ? COLORS.white : COLORS.teal}
                />
              )}
            />
          </>
        )}

        {step === 5 && (
          <>
            <Text style={styles.title}>Validación de identidad</Text>

            <View style={styles.whiteBlock} />

            <View style={styles.selfieIconBox}>
              <Ionicons
                name="person-circle-outline"
                size={48}
                color={COLORS.teal}
              />
            </View>

            <Text style={styles.blockTitle}>Tómate una selfie</Text>
            <Text style={styles.blockDescription}>
              <Text style={styles.blockDescriptionBold}>Centra tu rostro</Text>{' '}
              dentro del <Text style={styles.blockDescriptionBold}>marco</Text>,
              mira directamente a la cámara y sigue las indicaciones para
              verificar tu identidad.
            </Text>

            <Text style={styles.checklistTitle}>Asegúrate de:</Text>

            <Ionicons
              name="checkmark"
              size={22}
              color={COLORS.white}
              style={styles.checkOne}
            />
            <Text style={styles.checkTextOne}>
              Retirar accesorios que cubran tu rostro
            </Text>

            <Ionicons
              name="checkmark"
              size={22}
              color={COLORS.white}
              style={styles.checkTwo}
            />
            <Text style={styles.checkTextTwo}>Buscar buena iluminación</Text>

            <WhiteButton
              label="Tomar Fotografía"
              onPress={() => takePhoto(6, 'tu selfie de verificación')}
              style={styles.photoButtonAt59}
              labelStyle={styles.photoButtonText}
              icon={(pressed) => (
                <Ionicons
                  name="camera-outline"
                  size={34}
                  color={pressed ? COLORS.white : COLORS.teal}
                />
              )}
            />
          </>
        )}

        {step === 6 && (
          <>
            <Text style={styles.title}>¡Ya estamos cerca!</Text>

            <View style={[styles.field, styles.emailField]}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Correo Electrónico"
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={[styles.field, styles.passwordField]}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Contraseña"
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
                secureTextEntry
              />
            </View>

            <View style={[styles.field, styles.confirmField]}>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirmar Contraseña"
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
                secureTextEntry
              />
            </View>

            <Pressable
              onPress={() => setAcceptedTerms((value) => !value)}
              style={({ pressed }) => [
                styles.checkbox,
                styles.checkboxTerms,
                acceptedTerms && styles.checkboxChecked,
                pressed && styles.pressed,
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedTerms }}
              accessibilityLabel="Aceptar términos y condiciones"
            >
              {acceptedTerms && (
                <Ionicons name="checkmark" size={16} color={COLORS.teal} />
              )}
            </Pressable>

            <Pressable
              onPress={() => setAcceptedTerms((value) => !value)}
              style={styles.legalTextButton}
            >
              <Text style={styles.legalText}>
                Aceptas los{' '}
                <Text style={styles.legalTextBold}>Términos y Condiciones</Text>
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setAcceptedPrivacy((value) => !value)}
              style={({ pressed }) => [
                styles.checkbox,
                styles.checkboxPrivacy,
                acceptedPrivacy && styles.checkboxChecked,
                pressed && styles.pressed,
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedPrivacy }}
              accessibilityLabel="Aceptar política de privacidad"
            >
              {acceptedPrivacy && (
                <Ionicons name="checkmark" size={16} color={COLORS.teal} />
              )}
            </Pressable>

            <Pressable
              onPress={() => setAcceptedPrivacy((value) => !value)}
              style={styles.privacyTextButton}
            >
              <Text style={styles.legalText}>
                Aceptas nuestra{' '}
                <Text style={styles.legalTextBold}>Política de Privacidad</Text>
              </Text>
            </Pressable>

            <WhiteButton
              label="Registrarse"
              onPress={submitRegistration}
              style={styles.registerButton}
            />

            <Text style={styles.socialCaption}>
              O también puedes registrarte con
            </Text>

            <Pressable
              onPress={() => Alert.alert('Vista previa', 'Registro con Google.')}
              style={({ pressed }) => [
                styles.socialCircle,
                styles.socialGoogle,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Registrarse con Google"
            >
              <Ionicons name="logo-google" size={30} color={COLORS.teal} />
            </Pressable>

            <Pressable
              onPress={() => Alert.alert('Vista previa', 'Registro con Apple.')}
              style={({ pressed }) => [
                styles.socialCircle,
                styles.socialApple,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Registrarse con Apple"
            >
              <Ionicons name="logo-apple" size={32} color={COLORS.teal} />
            </Pressable>

            <Pressable
              onPress={() =>
                Alert.alert('Vista previa', 'Registro con Facebook.')
              }
              style={({ pressed }) => [
                styles.socialCircle,
                styles.socialFacebook,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Registrarse con Facebook"
            >
              <Ionicons name="logo-facebook" size={30} color={COLORS.teal} />
            </Pressable>
          </>
        )}

        {step === 7 && (
          <>
            <Text style={styles.title}>¡Bienvenida a ConectaMa!</Text>
            <Text style={styles.usernameQuestion}>
              ¿Cómo quieres que te llamemos?
            </Text>

            <View style={[styles.field, styles.usernameField]}>
              <TextInput
                value={username}
                onChangeText={setUsername}
                placeholder="Nombre de Usuario"
                placeholderTextColor={COLORS.white}
                style={styles.fieldInput}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={20}
                editable={!submitting}
              />
            </View>

            <WhiteButton
              label={submitting ? 'Creando cuenta...' : 'Continuar'}
              onPress={submitting ? undefined : finishRegistration}
              style={styles.continueButton}
            />
          </>
        )}
      </DesignCanvas>

      <Modal
        visible={sheet !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSheet(null)}
      >
        <View style={styles.sheetOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setSheet(null)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar selector"
          />

          <View style={styles.sheetCard}>
            <Text style={styles.sheetTitle}>{sheet?.title}</Text>
            {sheet?.subtitle ? (
              <Text style={styles.sheetSubtitle}>{sheet.subtitle}</Text>
            ) : null}

            {sheet?.options.map((option) => (
              <Pressable
                key={option.label}
                onPress={option.onPress}
                style={({ pressed }) => [
                  styles.sheetOption,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={option.label}
              >
                <Text style={styles.sheetOptionText}>{option.label}</Text>
              </Pressable>
            ))}

            <Pressable
              onPress={() => setSheet(null)}
              style={({ pressed }) => [
                styles.sheetCancel,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Cancelar"
            >
              <Text style={styles.sheetCancelText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};