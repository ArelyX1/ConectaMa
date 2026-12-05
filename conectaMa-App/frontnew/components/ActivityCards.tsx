import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme';
import { activityCardStyles as styles } from './styles';

type ActiveProps = {
  top: number;
  onOpenRequest?: () => void;
  onViewRequests?: () => void;
};

type FinishedProps = {
  top: number;
  onOpenDetails?: () => void;
  onRateService?: () => void;
  onReportProblem?: () => void;
};

export const ActiveRequestCard = ({
  top,
  onOpenRequest,
  onViewRequests,
}: ActiveProps) => (
  <View style={[styles.activeCard, { top }]}>
    <View style={styles.activeTop} />
    <View style={styles.activeBottom} />

    <View style={styles.activeTitleGroup}>
      <Text style={styles.activeTitle}>Limpieza del Hogar</Text>
      <Text style={styles.activeDescription}>
        Necesito apoyo con la limpieza de cocina y sala...
      </Text>
    </View>

    <View style={styles.activeStatusPill}>
      <Text style={styles.activeStatusText}>Activa</Text>
    </View>

    <Image
      source={require('../../src/assets/profile-icon.png')}
      style={styles.activeAvatar}
      resizeMode="contain"
    />

    <Text style={styles.activeDate}>Mañana - 9:00 a.m.</Text>
    <View style={styles.activeDivider} />

    <Pressable
      onPress={onOpenRequest}
      style={styles.activeLink}
      accessibilityRole="button"
      accessibilityLabel="Ver solicitud"
    >
      <Text style={styles.activeLinkText}>Ver Solicitud</Text>
      <Ionicons name="chevron-forward" size={13} color={COLORS.white} />
    </Pressable>

    <Text style={styles.activePrice}>S/ 00.00</Text>

    <Text style={styles.activeInterest}>2 Colaboradoras interesadas</Text>

    <Pressable
      onPress={onViewRequests}
      style={({ pressed }) => [styles.activeButton, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Ver solicitudes"
    >
      <Text style={styles.activeButtonText}>Ver solicitudes</Text>
    </Pressable>
  </View>
);

export const FinishedRequestCard = ({
  top,
  onOpenDetails,
  onRateService,
  onReportProblem,
}: FinishedProps) => (
  <View style={[styles.finishedCard, { top }]}>
    <View style={styles.finishedTop} />
    <View style={styles.finishedBottom} />

    <View style={styles.finishedTitleGroup}>
      <Text style={styles.finishedTitle}>Limpieza del Hogar</Text>
      <Text style={styles.finishedDescription}>
        Necesito apoyo con la limpieza de cocina y sala...
      </Text>
    </View>

    <View style={styles.finishedStatusPill}>
      <Text style={styles.finishedStatusText}>Finalizada</Text>
    </View>

    <View style={styles.finishedDivider} />

    <Pressable
      onPress={onOpenDetails}
      style={styles.finishedLink}
      accessibilityRole="button"
      accessibilityLabel="Ver detalles"
    >
      <Text style={styles.finishedLinkText}>Ver Detalles</Text>
      <Ionicons name="chevron-forward" size={13} color={COLORS.white} />
    </Pressable>

    <Text style={styles.finishedPrice}>S/ 00.00</Text>

    <Text style={styles.finishedCollaborator}>Colaboradora: [Nombre]</Text>

    <Pressable
      onPress={onRateService}
      style={({ pressed }) => [
        styles.finishedRateButton,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Calificar servicio"
    >
      <Text style={styles.finishedRateText}>Calificar Servicio</Text>
    </Pressable>

    <Pressable
      onPress={onReportProblem}
      style={({ pressed }) => [
        styles.finishedReportButton,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Reportar un problema"
    >
      <Ionicons name="alert-circle" size={14} color={COLORS.danger} />
      <Text style={styles.finishedReportText}>Reportar un Problema</Text>
    </Pressable>
  </View>
);