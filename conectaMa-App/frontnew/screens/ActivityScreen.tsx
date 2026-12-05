import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  ActiveRequestCard,
  FinishedRequestCard,
} from '../components/ActivityCards';
import {
  SkeletonCard,
  SpringBottomSheet,
  StaggeredItem,
} from '../components/Animations';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { actionSheetStyles } from '../components/styles';
import { COLORS, MAIN_DESIGN } from '../theme';
import { activityScreenStyles as styles } from './styles';

type ActivityTab = 'all' | 'active' | 'finished';

type ModalKind =
  | 'activeRequest'
  | 'offers'
  | 'finishedDetails'
  | 'rate'
  | 'report'
  | null;

type Props = {
  isLoading?: boolean;
  pulseActivity?: number;
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onOpenRequest?: () => void;
  onViewRequests?: () => void;
  onOpenDetails?: () => void;
  onRateService?: () => void;
  onReportProblem?: () => void;
};

const TABS: { key: ActivityTab; label: string; left: number; width: number }[] = [
  { key: 'all', label: 'Todas (2)', left: 22, width: 93 },
  { key: 'active', label: 'Activas (1)', left: 127, width: 93 },
  { key: 'finished', label: 'Finalizadas (1)', left: 232, width: 106 },
];

export const ActivityScreen = ({
  isLoading,
  pulseActivity,
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onOpenRequest,
  onViewRequests,
  onOpenDetails,
  onRateService,
  onReportProblem,
}: Props) => {
  const [activeTab, setActiveTab] = useState<ActivityTab>('all');
  const [simLoading, setSimLoading] = useState(true);
  const [modal, setModal] = useState<ModalKind>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reportText, setReportText] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSimLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  const showSkeleton = isLoading ?? simLoading;

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <TopBar
          activeTab="activity"
          onTabChange={onTabChange}
          onMenuPress={onMenuPress}
          onNotificationsPress={onNotificationsPress}
        />

        <Text style={styles.title}>Mis Solicitudes</Text>

        {TABS.map((tab) => {
          const isActive = tab.key === activeTab;

          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tab,
                { left: tab.left, width: tab.width },
                isActive && styles.tabActive,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <Text
                style={[styles.tabText, isActive && styles.tabTextActive]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}

        {showSkeleton ? (
          <>
            <SkeletonCard top={239} height={213} />
            <SkeletonCard top={466} height={250} />
          </>
        ) : (
          <>
            {activeTab === 'all' && (
              <>
                <StaggeredItem index={0}>
                  <ActiveRequestCard
                    top={239}
                    onOpenRequest={() => {
                      setModal('activeRequest');
                      onOpenRequest?.();
                    }}
                    onViewRequests={() => {
                      setModal('offers');
                      onViewRequests?.();
                    }}
                  />
                </StaggeredItem>
                <StaggeredItem index={1}>
                  <FinishedRequestCard
                    top={466}
                    onOpenDetails={() => {
                      setModal('finishedDetails');
                      onOpenDetails?.();
                    }}
                    onRateService={() => {
                      setModal('rate');
                      onRateService?.();
                    }}
                    onReportProblem={() => {
                      setModal('report');
                      onReportProblem?.();
                    }}
                  />
                </StaggeredItem>
              </>
            )}

            {activeTab === 'active' && (
              <StaggeredItem index={0}>
                <ActiveRequestCard
                  top={239}
                  onOpenRequest={() => {
                    setModal('activeRequest');
                    onOpenRequest?.();
                  }}
                  onViewRequests={() => {
                    setModal('offers');
                    onViewRequests?.();
                  }}
                />
              </StaggeredItem>
            )}

            {activeTab === 'finished' && (
              <StaggeredItem index={0}>
                <FinishedRequestCard
                  top={239}
                  onOpenDetails={() => {
                    setModal('finishedDetails');
                    onOpenDetails?.();
                  }}
                  onRateService={() => {
                    setModal('rate');
                    onRateService?.();
                  }}
                  onReportProblem={() => {
                    setModal('report');
                    onReportProblem?.();
                  }}
                />
              </StaggeredItem>
            )}
          </>
        )}

        <BottomNavigation
          activeTab="activity"
          onChange={onTabChange}
          pulseActivity={pulseActivity}
        />
      </DesignCanvas>

      <SpringBottomSheet
        visible={modal !== null}
        onClose={() => setModal(null)}
      >
        {modal === 'activeRequest' && (
          <>
            <Text style={actionSheetStyles.title}>Solicitud Activa</Text>
            <View style={actionSheetStyles.badge}>
              <Text style={actionSheetStyles.badgeText}>ESTADO: PENDIENTE</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Servicio</Text>
              <Text style={actionSheetStyles.infoVal}>Cuidado de los niños</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Monto ofrecido</Text>
              <Text style={actionSheetStyles.infoVal}>S/ 30.00</Text>
            </View>
            <Text style={actionSheetStyles.subtitle}>
              Tu publicación está visible para colaboradoras verificadas en tu
              zona.
            </Text>
            <Pressable
              onPress={() => setModal('offers')}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>
                Ver postulantes (2)
              </Text>
            </Pressable>
          </>
        )}

        {modal === 'offers' && (
          <>
            <Text style={actionSheetStyles.title}>Postulaciones Recibidas</Text>
            <Text style={actionSheetStyles.subtitle}>
              Selecciona una mamita colaboradora para iniciar el servicio:
            </Text>
            <Pressable
              onPress={() => {
                setModal(null);
                Alert.alert(
                  'Oferta aceptada',
                  'Aceptaste a Maria Quispe por S/ 30.00. Puedes coordinar en Chats.'
                );
              }}
              style={actionSheetStyles.optionBtn}
            >
              <Text style={actionSheetStyles.optionText}>
                Maria Quispe • 4.9 ★ — S/ 30.00 (Aceptar)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setModal(null);
                Alert.alert(
                  'Oferta aceptada',
                  'Aceptaste a Elena Torres por S/ 28.00. Puedes coordinar en Chats.'
                );
              }}
              style={actionSheetStyles.optionBtn}
            >
              <Text style={actionSheetStyles.optionText}>
                Elena Torres • 4.7 ★ — S/ 28.00 (Aceptar)
              </Text>
            </Pressable>
          </>
        )}

        {modal === 'finishedDetails' && (
          <>
            <Text style={actionSheetStyles.title}>Resumen del Servicio</Text>
            <View style={actionSheetStyles.badge}>
              <Text style={actionSheetStyles.badgeText}>ESTADO: TERMINADO</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Colaboradora</Text>
              <Text style={actionSheetStyles.infoVal}>Maria Quispe</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Total pagado</Text>
              <Text style={actionSheetStyles.infoVal}>S/ 30.00 PEN</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Colaboradora (90%)</Text>
              <Text style={actionSheetStyles.infoVal}>S/ 27.00</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Plataforma (10%)</Text>
              <Text style={actionSheetStyles.infoVal}>S/ 3.00</Text>
            </View>
            <Pressable
              onPress={() => setModal(null)}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>Listo</Text>
            </Pressable>
          </>
        )}

        {modal === 'rate' && (
          <>
            <Text style={actionSheetStyles.title}>Calificar Servicio</Text>
            <Text style={actionSheetStyles.subtitle}>
              Evalúa tu experiencia con Maria Quispe (1 a 5 estrellas):
            </Text>
            <View style={actionSheetStyles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable key={star} onPress={() => setRating(star)}>
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={34}
                    color={COLORS.gold}
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              value={reviewText}
              onChangeText={setReviewText}
              placeholder="Escribe una reseña (máx. 500 caracteres)..."
              maxLength={500}
              multiline
              style={actionSheetStyles.textArea}
            />
            <Pressable
              onPress={() => {
                setModal(null);
                setReviewText('');
                Alert.alert(
                  '¡Gracias por calificar!',
                  `Enviaste ${rating} estrellas.`
                );
              }}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>
                Enviar Calificación
              </Text>
            </Pressable>
          </>
        )}

        {modal === 'report' && (
          <>
            <Text style={actionSheetStyles.title}>Reportar un Problema</Text>
            <Text style={actionSheetStyles.subtitle}>
              La solicitud pasará a estado EN DISPUTA para revisión de soporte.
            </Text>
            <TextInput
              value={reportText}
              onChangeText={setReportText}
              placeholder="Cuéntanos qué ocurrió..."
              multiline
              style={actionSheetStyles.textArea}
            />
            <Pressable
              onPress={() => {
                setModal(null);
                setReportText('');
                Alert.alert(
                  'Reporte registrado',
                  'Caso abierto en estado EN DISPUTA. Te contactaremos pronto.'
                );
              }}
              style={actionSheetStyles.dangerBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>
                Enviar Reporte
              </Text>
            </Pressable>
          </>
        )}
      </SpringBottomSheet>
    </View>
  );
};