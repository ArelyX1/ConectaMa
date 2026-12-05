import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { DesignCanvas } from '../components/DesignCanvas';
import { COLORS, FONTS, MAIN_DESIGN } from '../theme';

type Props = {
  initialStep?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  onClose?: () => void;
  onFinish?: () => void;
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

/**
 * Registro en 7 pasos:
 * nombres, ubicación, tipo de documento, foto del documento, selfie,
 * correo y contraseña, y nombre de usuario.
 * Lienzo del diseño: 402 x 874.
 */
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [username, setUsername] = useState('');
  const [sheet, setSheet] = useState<SheetState>(null);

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

  const finishRegistration = () => {
    if (!username.trim()) {
      Alert.alert(
        'Nombre de usuario',
        'Elige cómo quieres que te llamemos.'
      );
      return;
    }
    onFinish?.();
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

            <Pressable
              onPress={() => setStep(2)}
              style={({ pressed }) => [
                styles.whiteButton,
                styles.buttonAt59,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Siguiente"
            >
              <Text style={styles.whiteButtonTextBig}>Siguiente</Text>
            </Pressable>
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
                <Ionicons
                  name="chevron-down"
                  size={22}
                  color={COLORS.white}
                />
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
                style={[
                  styles.fieldText,
                  !city && styles.fieldPlaceholderText,
                ]}
              >
                {city ?? 'Selecciona una ciudad'}
              </Text>
              <View style={styles.chevronBox}>
                <Ionicons
                  name="chevron-down"
                  size={22}
                  color={COLORS.white}
                />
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

            <Pressable
              onPress={() => setStep(3)}
              style={({ pressed }) => [
                styles.whiteButton,
                styles.buttonAt64,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Siguiente"
            >
              <Text style={styles.whiteButtonTextBig}>Siguiente</Text>
            </Pressable>
          </>
        )}

        {step === 3 && (
          <>
            <Text style={styles.title}>Confirmemos tu Identidad</Text>

            <View style={styles.whiteBlock} />

            <View style={styles.docIconBox}>
              <Ionicons
                name="id-card-outline"
                size={48}
                color={COLORS.teal}
              />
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

            <Pressable
              onPress={() => setStep(4)}
              style={({ pressed }) => [
                styles.whiteButton,
                styles.buttonAt48,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Siguiente"
            >
              <Text style={styles.whiteButtonTextBig}>Siguiente</Text>
            </Pressable>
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
              tu{' '}
              <Text style={styles.blockDescriptionBold}>documento</Text> dentro
              del marco y asegúrate de que todos los datos sean visibles.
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

            <Pressable
              onPress={() =>
                takePhoto(5, 'la fotografía de tu documento')
              }
              style={({ pressed }) => [
                styles.photoButton,
                styles.photoButtonAt67,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Tomar fotografía"
            >
              <Ionicons
                name="camera-outline"
                size={34}
                color={COLORS.teal}
              />
              <Text style={styles.photoButtonText}>Tomar Fotografía</Text>
            </Pressable>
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
              <Text style={styles.blockDescriptionBold}>
                Centra tu rostro
              </Text>{' '}
              dentro del{' '}
              <Text style={styles.blockDescriptionBold}>marco</Text>, mira
              directamente a la cámara y sigue las indicaciones para verificar
              tu identidad.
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

            <Pressable
              onPress={() => takePhoto(6, 'tu selfie de verificación')}
              style={({ pressed }) => [
                styles.photoButton,
                styles.photoButtonAt59,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Tomar fotografía"
            >
              <Ionicons
                name="camera-outline"
                size={34}
                color={COLORS.teal}
              />
              <Text style={styles.photoButtonText}>Tomar Fotografía</Text>
            </Pressable>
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
                <Text style={styles.legalTextBold}>
                  Términos y Condiciones
                </Text>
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
                <Text style={styles.legalTextBold}>
                  Política de Privacidad
                </Text>
              </Text>
            </Pressable>

            <Pressable
              onPress={submitRegistration}
              style={({ pressed }) => [
                styles.whiteButton,
                styles.registerButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Registrarse"
            >
              <Text style={styles.whiteButtonTextBig}>Registrarse</Text>
            </Pressable>

            <Text style={styles.socialCaption}>
              O también puedes registrarte con
            </Text>

            <Pressable
              onPress={() =>
                Alert.alert('Vista previa', 'Registro con Google.')
              }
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
              onPress={() =>
                Alert.alert('Vista previa', 'Registro con Apple.')
              }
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
              />
            </View>

            <Pressable
              onPress={finishRegistration}
              style={({ pressed }) => [
                styles.whiteButton,
                styles.continueButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Continuar"
            >
              <Text style={styles.whiteButtonTextBig}>Continuar</Text>
            </Pressable>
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
            style={StyleSheet.absoluteFill}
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.teal,
  },
  background: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 402,
    height: 874,
  },
  back: {
    position: 'absolute',
    left: 10,
    top: 11,
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    position: 'absolute',
    left: 45,
    top: 112,
    width: 312,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.white,
  },
  progressFill: {
    position: 'absolute',
    left: 45,
    top: 112,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.mint,
  },
  title: {
    position: 'absolute',
    left: 0,
    top: 69,
    width: 402,
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 24,
    lineHeight: 30,
  },
  stepSubtitle: {
    position: 'absolute',
    left: 65,
    top: 184,
    width: 298,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 16,
    lineHeight: 21,
  },
  locationSubtitle: {
    position: 'absolute',
    left: 64,
    top: 164,
    width: 316,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 16,
    lineHeight: 21,
  },
  field: {
    position: 'absolute',
    height: 56,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
  },
  nameField: {
    left: 59,
    top: 236,
    width: 283,
  },
  lastNameField: {
    left: 59,
    top: 313,
    width: 283,
  },
  countryField: {
    left: 59,
    top: 236,
    width: 283,
  },
  cityField: {
    left: 59,
    top: 313,
    width: 283,
  },
  addressField: {
    left: 59,
    top: 390,
    width: 283,
  },
  fieldInput: {
    flex: 1,
    paddingHorizontal: 21,
    paddingVertical: 0,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
  },
  fieldText: {
    flex: 1,
    paddingHorizontal: 21,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
  },
  fieldPlaceholderText: {
    color: COLORS.white,
  },
  chevronBox: {
    position: 'absolute',
    right: 10,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whiteButton: {
    position: 'absolute',
    width: 283,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonAt59: {
    left: 59,
    top: 488,
  },
  buttonAt64: {
    left: 64,
    top: 488,
  },
  buttonAt48: {
    left: 48,
    top: 673,
  },
  whiteButtonTextBig: {
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 24,
    lineHeight: 30,
    textAlign: 'center',
  },
  whiteBlock: {
    position: 'absolute',
    left: 0,
    top: 139,
    width: 402,
    height: 175,
    backgroundColor: COLORS.white,
  },
  docIconBox: {
    position: 'absolute',
    left: 22,
    top: 194,
    width: 67,
    height: 67,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfieIconBox: {
    position: 'absolute',
    left: 25,
    top: 193,
    width: 67,
    height: 67,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockTitle: {
    position: 'absolute',
    left: 103,
    top: 169,
    width: 277,
    color: '#44A79C',
    fontFamily: FONTS.montserratBold,
    fontSize: 18,
    lineHeight: 23,
  },
  blockDescription: {
    position: 'absolute',
    left: 103,
    top: 205,
    width: 277,
    color: '#44A79C',
    fontFamily: FONTS.montserratMedium,
    fontSize: 14,
    lineHeight: 19,
  },
  blockDescriptionBold: {
    fontFamily: FONTS.montserratBold,
  },
  documentPrompt: {
    position: 'absolute',
    left: 64,
    top: 346,
    width: 277,
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 16,
    lineHeight: 22,
  },
  documentOption: {
    position: 'absolute',
    left: 92,
    width: 219,
    height: 47,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  documentOptionDni: {
    top: 408,
  },
  documentOptionPassport: {
    top: 475,
  },
  documentOptionActive: {
    backgroundColor: COLORS.white,
  },
  documentOptionText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoBold,
    fontSize: 13,
    lineHeight: 17,
    textAlign: 'center',
  },
  documentOptionTextActive: {
    color: COLORS.teal,
  },
  checklistTitle: {
    position: 'absolute',
    left: 52,
    top: 408,
    width: 298,
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 16,
    lineHeight: 21,
  },
  checkOne: {
    position: 'absolute',
    left: 93,
    top: 453,
  },
  checkTwo: {
    position: 'absolute',
    left: 93,
    top: 485,
  },
  checkThree: {
    position: 'absolute',
    left: 93,
    top: 516,
  },
  checkTextOne: {
    position: 'absolute',
    left: 125,
    top: 455,
    width: 240,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
    lineHeight: 16,
  },
  checkTextTwo: {
    position: 'absolute',
    left: 125,
    top: 487,
    width: 240,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
    lineHeight: 16,
  },
  checkTextThree: {
    position: 'absolute',
    left: 125,
    top: 519,
    width: 240,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
    lineHeight: 16,
  },
  photoButton: {
    position: 'absolute',
    width: 283,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  photoButtonAt67: {
    left: 67,
    top: 677,
  },
  photoButtonAt59: {
    left: 59,
    top: 675,
  },
  photoButtonText: {
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 20,
    lineHeight: 25,
    textAlign: 'center',
  },
  emailField: {
    left: 59,
    top: 172,
    width: 283,
  },
  passwordField: {
    left: 59,
    top: 249,
    width: 283,
  },
  confirmField: {
    left: 59,
    top: 326,
    width: 283,
  },
  checkbox: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxTerms: {
    left: 68,
    top: 415,
  },
  checkboxPrivacy: {
    left: 68,
    top: 458,
  },
  checkboxChecked: {
    backgroundColor: COLORS.white,
  },
  legalTextButton: {
    position: 'absolute',
    left: 105,
    top: 417,
  },
  privacyTextButton: {
    position: 'absolute',
    left: 105,
    top: 460,
  },
  legalText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 13,
    lineHeight: 17,
  },
  legalTextBold: {
    fontFamily: FONTS.nunitoBold,
  },
  registerButton: {
    left: 59,
    top: 590,
  },
  socialCaption: {
    position: 'absolute',
    left: 118,
    top: 696,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11,
    lineHeight: 14,
  },
  socialCircle: {
    position: 'absolute',
    top: 731,
    width: 67,
    height: 67,
    borderRadius: 9999,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialGoogle: {
    left: 72,
  },
  socialApple: {
    left: 167,
  },
  socialFacebook: {
    left: 263,
  },
  usernameQuestion: {
    position: 'absolute',
    left: 52,
    top: 172,
    width: 230,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 24,
    lineHeight: 30,
  },
  usernameField: {
    left: 52,
    top: 244,
    width: 283,
  },
  continueButton: {
    left: 59,
    top: 347,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    paddingBottom: 30,
    gap: 10,
  },
  sheetTitle: {
    color: COLORS.deepTeal,
    fontFamily: FONTS.montserratBold,
    fontSize: 22,
    lineHeight: 28,
  },
  sheetSubtitle: {
    color: COLORS.mutedTeal,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 14,
    lineHeight: 19,
  },
  sheetOption: {
    height: 52,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.teal,
    backgroundColor: COLORS.chatTealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOptionText: {
    color: COLORS.deepTeal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 16,
  },
  sheetCancel: {
    height: 50,
    borderRadius: 12,
    marginTop: 4,
    backgroundColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCancelText: {
    color: COLORS.white,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 16,
  },
  pressed: {
    opacity: 0.8,
  },
});
