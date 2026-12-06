import React, { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  FloatingIcon,
  PulseView,
  SpringBottomSheet,
} from '../components/Animations';
import { DesignCanvas } from '../components/DesignCanvas';
import { actionSheetStyles } from '../components/styles';
import { COLORS, MAIN_DESIGN } from '../theme';
import { requestFormScreenStyles as styles } from './styles';

export type CreatedRequestPayload = {
  serviceTitle: string;
  description: string;
  amount: string;
  date: string;
  time: string;
  address: string;
  isUrgent: boolean;
  attachmentsCount: number;
};

type Props = {
  isUrgent?: boolean;
  onClose?: () => void;
  onPublish?: (payload: CreatedRequestPayload) => void;
  onViewRequest?: () => void;
  onGoHome?: () => void;
};

type Step = 1 | 2 | 3 | 4 | 5;
type PickerSheet = 'date' | 'time' | 'attach' | null;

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

const DATE_OPTIONS = ['Hoy', 'Mañana', 'Este fin de semana', 'Próximo lunes'];
const TIME_OPTIONS = ['09:00 a.m.', '11:30 a.m.', '03:00 p.m.', '06:00 p.m.'];

export const RequestFormScreen = ({
  isUrgent = false,
  onClose,
  onPublish,
  onViewRequest,
  onGoHome,
}: Props) => {
  const [step, setStep] = useState<Step>(1);
  const [selectedService, setSelectedService] = useState('Cuidado de los niños');
  const [customService, setCustomService] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [amount, setAmount] = useState('30.00');
  const [date, setDate] = useState<string | null>(isUrgent ? 'Hoy' : null);
  const [time, setTime] = useState<string | null>(null);
  const [address, setAddress] = useState('');
  const [pickerSheet, setPickerSheet] = useState<PickerSheet>(null);

  const goBack = () => {
    if (step === 1) {
      onClose?.();
      return;
    }
    setStep((current) => (current - 1) as Step);
  };

  const selectServiceCard = (title: string) => {
    setSelectedService(title);
    setStep(2);
  };

  const confirmCustomService = () => {
    const clean = customService.trim();
    if (!clean) {
      Alert.alert('Servicio requerido', 'Escribe el tipo de ayuda que necesitas.');
      return;
    }
    setSelectedService(clean);
    setStep(2);
  };

  const handlePublish = () => {
    const cleanAddress = address.trim() || 'Cerro Colorado, Arequipa';
    onPublish?.({
      serviceTitle: selectedService,
      description:
        description.trim() || `Solicitud de ${selectedService.toLowerCase()}.`,
      amount: (parseFloat(amount) || 30).toFixed(2),
      date: date ?? 'Hoy',
      time: time ?? '03:00 p.m.',
      address: cleanAddress,
      isUrgent,
      attachmentsCount: attachments.length,
    });
    setStep(5);
  };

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

        {isUrgent && step < 5 && (
          <View style={styles.urgentPill}>
            <Ionicons name="flash" size={13} color={COLORS.deepTeal} />
            <Text style={styles.urgentText}>ALERTA MAMI • HOY</Text>
          </View>
        )}

        <View style={styles.progressTrack} />
        <View
          style={[styles.progressFill, { width: PROGRESS_WIDTH[step - 1] }]}
        />

        {step === 1 && (
          <>
            <Text style={styles.heading}>
              {isUrgent ? 'Ayuda urgente para hoy ♡' : 'Cuéntanos qué necesitas ♡'}
            </Text>
            <Text style={styles.subheading}>
              Completa los detalles para encontrar a tu Mami Match.
            </Text>

            <Text style={styles.sectionTitle}>Tipo de Servicio:</Text>

            {SERVICES.map((service) => (
              <Pressable
                key={service.key}
                onPress={() => selectServiceCard(service.title)}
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
                value={customService}
                onChangeText={setCustomService}
                placeholder="Escribe aquí..."
                placeholderTextColor="rgba(255, 255, 255, 0.85)"
                style={styles.otherInput}
                returnKeyType="next"
                onSubmitEditing={confirmCustomService}
              />
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <View style={styles.selectedBadge}>
              <Text style={styles.selectedBadgeText}>
                Servicio: {selectedService}
              </Text>
            </View>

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

            {attachments.length > 0 && (
              <Text style={styles.attachCounter}>
                {attachments.length} archivo(s) adjunto(s)
              </Text>
            )}

            <Pressable
              onPress={() => setPickerSheet('attach')}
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
              onPress={() => setPickerSheet('attach')}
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
              onPress={() => setPickerSheet('attach')}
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
              onPress={() => setPickerSheet('attach')}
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
              onPress={() => setPickerSheet('date')}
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
              onPress={() => setPickerSheet('time')}
              style={({ pressed }) => [
                styles.timeIcon,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Seleccionar hora"
            >
              <Ionicons name="time-outline" size={38} color={COLORS.white} />
            </Pressable>

            <Pressable
              onPress={() => setPickerSheet('date')}
              style={styles.dateLabelButton}
            >
              <Text style={styles.dateLabel}>
                {date ?? 'Seleccionar Fecha'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setPickerSheet('time')}
              style={styles.timeLabelButton}
            >
              <Text style={styles.timeLabel}>{time ?? 'Seleccionar Hora'}</Text>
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
                placeholder="Escribe tu dirección o distrito"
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
              <Text style={styles.mapDistrictText}>
                {address.trim() || 'Cerro Colorado, Arequipa'}
              </Text>
              <Pressable
                onPress={() => setAddress('Cerro Colorado, Arequipa')}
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
              onPress={handlePublish}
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
            <PulseView trigger={step === 5} style={styles.successIcon}>
              <FloatingIcon triggerKey={step}>
                <MaterialCommunityIcons
                  name="check-circle-outline"
                  size={112}
                  color={COLORS.white}
                />
              </FloatingIcon>
            </PulseView>

            <Text style={styles.successTitle}>¡Solicitud Publicada!</Text>
            <Text style={styles.successMessage}>
              Tu solicitud de {selectedService} por S/{' '}
              {(parseFloat(amount) || 30).toFixed(2)} ya está visible para
              colaboradoras cercanas.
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

      <SpringBottomSheet
        visible={pickerSheet !== null}
        onClose={() => setPickerSheet(null)}
      >
        {pickerSheet === 'date' && (
          <>
            <Text style={actionSheetStyles.title}>Seleccionar Fecha</Text>
            {DATE_OPTIONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  setDate(item);
                  setPickerSheet(null);
                }}
                style={actionSheetStyles.optionBtn}
              >
                <Text style={actionSheetStyles.optionText}>
                  {date === item ? `✓ ${item}` : item}
                </Text>
              </Pressable>
            ))}
          </>
        )}

        {pickerSheet === 'time' && (
          <>
            <Text style={actionSheetStyles.title}>Seleccionar Horario</Text>
            {TIME_OPTIONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  setTime(item);
                  setPickerSheet(null);
                }}
                style={actionSheetStyles.optionBtn}
              >
                <Text style={actionSheetStyles.optionText}>
                  {time === item ? `✓ ${item}` : item}
                </Text>
              </Pressable>
            ))}
          </>
        )}

        {pickerSheet === 'attach' && (
          <>
            <Text style={actionSheetStyles.title}>Adjuntar Referencia</Text>
            {['Imagen de referencia', 'Nota de voz', 'Documento'].map(
              (item) => (
                <Pressable
                  key={item}
                  onPress={() => {
                    setAttachments((prev) => [...prev, item]);
                    setPickerSheet(null);
                  }}
                  style={actionSheetStyles.optionBtn}
                >
                  <Text style={actionSheetStyles.optionText}>+ {item}</Text>
                </Pressable>
              )
            )}
          </>
        )}
      </SpringBottomSheet>
    </View>
  );
};