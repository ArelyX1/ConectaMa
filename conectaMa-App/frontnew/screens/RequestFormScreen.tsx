import React, { useState } from 'react';
import {
  Alert,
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
  onClose?: () => void;
  onViewRequest?: () => void;
  onGoHome?: () => void;
};

type Step = 1 | 2 | 3 | 4 | 5;

type Service = {
  key: string;
  title: string;
  description: string;
  left: number;
  top: number;
  titleWidth: number;
  titleOffset: number;
  descriptionWidth: number;
  descriptionOffset: number;
};

const PROGRESS_WIDTH = [5, 78, 156, 234, 312];

const SERVICES: Service[] = [
  {
    key: 'care',
    title: 'Cuidado de los niños',
    description: 'Niñería y acompañamiento',
    left: 22,
    top: 361,
    titleWidth: 96,
    titleOffset: 32,
    descriptionWidth: 142,
    descriptionOffset: 82,
  },
  {
    key: 'cleaning',
    title: 'Limpieza del hogar',
    description: 'Aseo y mantenimiento',
    left: 207,
    top: 361,
    titleWidth: 96,
    titleOffset: 32,
    descriptionWidth: 142,
    descriptionOffset: 82,
  },
  {
    key: 'cooking',
    title: 'Ayuda en la cocina',
    description: 'Preparación de alimentos',
    left: 22,
    top: 503,
    titleWidth: 105,
    titleOffset: 24,
    descriptionWidth: 142,
    descriptionOffset: 74,
  },
  {
    key: 'exchange',
    title: 'Intercambio de recursos',
    description: 'Comparte, dona e intercambia.',
    left: 207,
    top: 503,
    titleWidth: 105,
    titleOffset: 24,
    descriptionWidth: 96,
    descriptionOffset: 74,
  },
];

/**
 * Flujo “Cuéntanos qué necesitas” en 5 pasos:
 * tipo de servicio, descripción, presupuesto y horario, ubicación y confirmación.
 * Lienzo del diseño: 402 x 874.
 */
export const RequestFormScreen = ({
  onClose,
  onViewRequest,
  onGoHome,
}: Props) => {
  const [step, setStep] = useState<Step>(1);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [address, setAddress] = useState('');

  const goBack = () => {
    if (step === 1) {
      onClose?.();
      return;
    }
    setStep((current) => (current - 1) as Step);
  };

  const pickDate = () =>
    Alert.alert('Seleccionar fecha', 'Vista previa del selector de fecha', [
      { text: 'Hoy', onPress: () => setDate('Hoy') },
      { text: 'Mañana', onPress: () => setDate('Mañana') },
      { text: 'Cancelar', style: 'cancel' },
    ]);

  const pickTime = () =>
    Alert.alert('Seleccionar hora', 'Vista previa del selector de hora', [
      { text: '9:00 a.m.', onPress: () => setTime('9:00 a.m.') },
      { text: '3:00 p.m.', onPress: () => setTime('3:00 p.m.') },
      { text: 'Cancelar', style: 'cancel' },
    ]);

  const attachPreview = (label: string) =>
    Alert.alert('Vista previa', `Aquí adjuntarías ${label}.`);

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        {step === 5 ? (
          <LinearGradient
            colors={[COLORS.teal, COLORS.teal, COLORS.violet]}
            locations={[0, 0.5, 1]}
            style={styles.background}
          />
        ) : (
          <LinearGradient
            colors={[COLORS.teal, COLORS.violet]}
            locations={[0.01, 1]}
            style={styles.background}
          />
        )}

        {step < 5 && (
          <Pressable
            onPress={goBack}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            hitSlop={6}
          >
            <Ionicons name="arrow-back" size={32} color={COLORS.white} />
          </Pressable>
        )}

        <View style={styles.progressTrack} />
        <View
          style={[
            styles.progressFill,
            { width: PROGRESS_WIDTH[step - 1] },
          ]}
        />

        {step === 1 && (
          <>
            <Text style={styles.heading}>Cuéntanos qué necesitas ♡</Text>
            <Text style={styles.subheading}>
              Completa los detalles para encontrar a tu Mami Match.
            </Text>

            <Text style={styles.sectionTitle}>Tipo de Servicio:</Text>

            {SERVICES.map((service) => (
              <Pressable
                key={service.key}
                onPress={() => setStep(2)}
                style={({ pressed }) => [
                  styles.serviceCard,
                  { left: service.left, top: service.top },
                  pressed && styles.cardPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={service.title}
              >
                <Text
                  style={[
                    styles.serviceTitle,
                    {
                      width: service.titleWidth,
                      top: service.titleOffset,
                    },
                  ]}
                >
                  {service.title}
                </Text>
                <Text
                  style={[
                    styles.serviceDescription,
                    {
                      width: service.descriptionWidth,
                      top: service.descriptionOffset,
                    },
                  ]}
                >
                  {service.description}
                </Text>
              </Pressable>
            ))}

            <View style={styles.otherField}>
              <Text style={styles.otherLabel}>Otros:</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Escribe aquí..."
                placeholderTextColor="rgba(255, 255, 255, 0.85)"
                style={styles.otherInput}
                returnKeyType="next"
                onSubmitEditing={() => setStep(2)}
              />
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.sectionTitleLeft}>Descripción</Text>
            <Text style={styles.counter}>{description.length}/300</Text>

            <View style={styles.descriptionBox}>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe las tareas que necesitas realizar..."
                placeholderTextColor="rgba(255, 255, 255, 0.85)"
                style={styles.descriptionInput}
                multiline
                maxLength={300}
                textAlignVertical="top"
              />
            </View>

            <Pressable
              onPress={() => attachPreview('una imagen')}
              style={({ pressed }) => [
                styles.attachImage,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Adjuntar imagen"
              hitSlop={8}
            >
              <Ionicons name="image-outline" size={22} color={COLORS.white} />
            </Pressable>

            <Pressable
              onPress={() => attachPreview('un documento')}
              style={({ pressed }) => [
                styles.attachDocument,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Adjuntar documento"
              hitSlop={8}
            >
              <Ionicons
                name="document-text-outline"
                size={22}
                color={COLORS.white}
              />
            </Pressable>

            <Pressable
              onPress={() => attachPreview('una foto')}
              style={({ pressed }) => [
                styles.attachCamera,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Tomar foto"
              hitSlop={8}
            >
              <Ionicons name="camera-outline" size={22} color={COLORS.white} />
            </Pressable>

            <Pressable
              onPress={() => attachPreview('un audio')}
              style={({ pressed }) => [
                styles.attachAudio,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Grabar audio"
              hitSlop={8}
            >
              <Ionicons name="mic-outline" size={22} color={COLORS.white} />
            </Pressable>

            <Pressable
              onPress={() => setStep(3)}
              style={({ pressed }) => [
                styles.primaryButton,
                styles.primaryButtonStepTwo,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Siguiente"
            >
              <Text style={styles.primaryButtonText}>Siguiente</Text>
            </Pressable>
          </>
        )}

        {step === 3 && (
          <>
            <Text style={styles.sectionTitleLeft}>Presupuesto</Text>

            <View style={styles.amountRow}>
              <Text style={styles.amountPrefix}>S/</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="00.00"
                placeholderTextColor="rgba(255, 255, 255, 0.7)"
                style={styles.amountInput}
                keyboardType="decimal-pad"
              />
            </View>

            <Text style={styles.budgetHelp}>
              Presiona y define el monto que ofrecerás por el servicio.
            </Text>

            <Text style={styles.scheduleTitle}>Fecha y Horario</Text>

            <Pressable
              onPress={pickDate}
              style={({ pressed }) => [
                styles.dateIcon,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Seleccionar fecha"
            >
              <Ionicons
                name="calendar-outline"
                size={38}
                color={COLORS.white}
              />
            </Pressable>

            <Pressable
              onPress={pickTime}
              style={({ pressed }) => [
                styles.timeIcon,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Seleccionar hora"
            >
              <Ionicons name="time-outline" size={38} color={COLORS.white} />
            </Pressable>

            <Pressable onPress={pickDate} style={styles.dateLabelButton}>
              <Text style={styles.dateLabel}>
                {date ?? 'Seleccionar Fecha'}
              </Text>
            </Pressable>

            <Pressable onPress={pickTime} style={styles.timeLabelButton}>
              <Text style={styles.timeLabel}>
                {time ?? 'Seleccionar Hora'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setStep(4)}
              style={({ pressed }) => [
                styles.primaryButton,
                styles.primaryButtonStepTwo,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Siguiente"
            >
              <Text style={styles.primaryButtonText}>Siguiente</Text>
            </Pressable>
          </>
        )}

        {step === 4 && (
          <>
            <Text style={styles.locationTitle}>Elige la Ubicación</Text>
            <Text style={styles.locationHelp}>
              Indica la zona donde se realizará el servicio. Puedes usar el mapa
              para marcar con precisión.
            </Text>

            <View style={styles.addressField}>
              <Ionicons
                name="location-outline"
                size={26}
                color={COLORS.white}
              />
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Escribe tu dirección"
                placeholderTextColor="rgba(255, 255, 255, 0.85)"
                style={styles.addressInput}
              />
            </View>

            <Text style={styles.currentLocationLabel}>Ubicación Actual:</Text>

            <View style={styles.mapPlaceholder}>
              <Ionicons
                name="location"
                size={44}
                color={COLORS.white}
                style={styles.mapPin}
              />
              <Pressable
                onPress={() =>
                  Alert.alert(
                    'Vista previa',
                    'Aquí centrarías el mapa en tu ubicación actual.'
                  )
                }
                style={({ pressed }) => [
                  styles.locateButton,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Centrar en mi ubicación"
                hitSlop={6}
              >
                <Ionicons name="locate" size={24} color={COLORS.white} />
              </Pressable>
            </View>

            <Text style={styles.locationNote}>
              Nota: Tu dirección exacta no se mostrará públicamente. Podrás
              compartirla por el chat con la colaboradora que hayas elegido.
            </Text>

            <Pressable
              onPress={() => setStep(5)}
              style={({ pressed }) => [
                styles.primaryButton,
                styles.publishButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Publicar solicitud"
            >
              <Text style={styles.primaryButtonText}>Publicar Solicitud</Text>
            </Pressable>
          </>
        )}

        {step === 5 && (
          <>
            <Ionicons
              name="checkmark-circle"
              size={112}
              color={COLORS.white}
              style={styles.successIcon}
            />

            <Text style={styles.successTitle}>¡Solicitud Publicada!</Text>
            <Text style={styles.successMessage}>
              Tu solicitud ya está disponible para que otras mamitas puedan
              verla y mostrar interés.
            </Text>

            <Pressable
              onPress={onViewRequest}
              style={({ pressed }) => [
                styles.outlineButton,
                styles.viewRequestButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Ver mi solicitud"
            >
              <Text style={styles.outlineButtonText}>Ver mi solicitud</Text>
            </Pressable>

            <Pressable
              onPress={onGoHome}
              style={({ pressed }) => [
                styles.outlineButton,
                styles.goHomeButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Volver al inicio"
            >
              <Text style={styles.outlineButtonText}>Volver al Inicio</Text>
            </Pressable>
          </>
        )}
      </DesignCanvas>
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
    top: 28,
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    position: 'absolute',
    left: 50,
    top: 95,
    width: 312,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.white,
  },
  progressFill: {
    position: 'absolute',
    left: 50,
    top: 95,
    height: 13,
    borderRadius: 15,
    backgroundColor: COLORS.mint,
  },
  heading: {
    position: 'absolute',
    left: 22,
    top: 134,
    width: 358,
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 32,
    lineHeight: 39,
  },
  subheading: {
    position: 'absolute',
    left: 50,
    top: 226,
    width: 302,
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
    lineHeight: 22,
  },
  sectionTitle: {
    position: 'absolute',
    left: 22,
    top: 303,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  sectionTitleLeft: {
    position: 'absolute',
    left: 22,
    top: 251,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  serviceCard: {
    position: 'absolute',
    width: 173,
    height: 130,
    borderRadius: 15,
    backgroundColor: COLORS.white,
  },
  cardPressed: {
    opacity: 0.85,
  },
  serviceTitle: {
    position: 'absolute',
    left: 14,
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 16,
    lineHeight: 20,
  },
  serviceDescription: {
    position: 'absolute',
    left: 14,
    color: COLORS.teal,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11.5,
    lineHeight: 16,
  },
  otherField: {
    position: 'absolute',
    left: 22,
    top: 651,
    width: 358,
    height: 56,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 6,
  },
  otherLabel: {
    color: COLORS.white,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 16,
    lineHeight: 20,
  },
  otherInput: {
    flex: 1,
    paddingVertical: 0,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
  },
  counter: {
    position: 'absolute',
    left: 340,
    top: 276,
    width: 40,
    textAlign: 'right',
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11,
    lineHeight: 14,
  },
  descriptionBox: {
    position: 'absolute',
    left: 22,
    top: 296,
    width: 358,
    height: 208,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  descriptionInput: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 15,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
    lineHeight: 22,
  },
  attachImage: {
    position: 'absolute',
    left: 203,
    top: 466,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachDocument: {
    position: 'absolute',
    left: 264,
    top: 466,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachCamera: {
    position: 'absolute',
    left: 300,
    top: 466,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachAudio: {
    position: 'absolute',
    left: 336,
    top: 466,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    position: 'absolute',
    top: 752,
    width: 181,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonStepTwo: {
    left: 115,
  },
  publishButton: {
    left: 110,
    top: 753,
  },
  primaryButtonText: {
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
  },
  amountRow: {
    position: 'absolute',
    left: 22,
    top: 300,
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountPrefix: {
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 48,
    lineHeight: 58,
  },
  amountInput: {
    minWidth: 200,
    paddingVertical: 0,
    paddingHorizontal: 6,
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 48,
    lineHeight: 58,
  },
  budgetHelp: {
    position: 'absolute',
    left: 40,
    top: 382,
    width: 324,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
    lineHeight: 22,
  },
  scheduleTitle: {
    position: 'absolute',
    left: 22,
    top: 465,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  dateIcon: {
    position: 'absolute',
    left: 86,
    top: 523,
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeIcon: {
    position: 'absolute',
    left: 271,
    top: 523,
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateLabelButton: {
    position: 'absolute',
    left: 43,
    top: 578,
    width: 130,
  },
  timeLabelButton: {
    position: 'absolute',
    left: 228,
    top: 578,
    width: 130,
  },
  dateLabel: {
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
    lineHeight: 20,
  },
  timeLabel: {
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
    lineHeight: 20,
  },
  locationTitle: {
    position: 'absolute',
    left: 22,
    top: 248,
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  locationHelp: {
    position: 'absolute',
    left: 22,
    top: 299,
    width: 358,
    color: COLORS.white,
    fontFamily: FONTS.nunitoMedium,
    fontSize: 16,
    lineHeight: 22,
  },
  addressField: {
    position: 'absolute',
    left: 22,
    top: 364,
    width: 358,
    height: 58,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 15,
    gap: 10,
  },
  addressInput: {
    flex: 1,
    paddingVertical: 0,
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 14,
  },
  currentLocationLabel: {
    position: 'absolute',
    left: 22,
    top: 437,
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 20,
    lineHeight: 24,
  },
  mapPlaceholder: {
    position: 'absolute',
    left: 22,
    top: 475,
    width: 358,
    height: 194,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: COLORS.white,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  mapPin: {
    position: 'absolute',
    left: 156,
    top: 90,
  },
  locateButton: {
    position: 'absolute',
    left: 310,
    top: 144,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationNote: {
    position: 'absolute',
    left: 22,
    top: 693,
    width: 358,
    color: COLORS.white,
    fontFamily: FONTS.nunitoLight,
    fontSize: 13,
    lineHeight: 18,
  },
  successIcon: {
    position: 'absolute',
    left: 145,
    top: 235,
  },
  successTitle: {
    position: 'absolute',
    left: 22,
    top: 362,
    width: 358,
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 32,
    lineHeight: 39,
  },
  successMessage: {
    position: 'absolute',
    left: 50,
    top: 415,
    width: 302,
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 16,
    lineHeight: 22,
  },
  outlineButton: {
    position: 'absolute',
    left: 73,
    width: 255,
    height: 49,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewRequestButton: {
    top: 527,
  },
  goHomeButton: {
    top: 590,
  },
  outlineButtonText: {
    color: COLORS.white,
    fontFamily: FONTS.montserratMedium,
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
