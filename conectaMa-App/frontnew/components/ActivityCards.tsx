import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS, FONTS } from '../theme';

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

    <Text style={styles.finishedCollaborator}>
      Colaboradora: [Nombre]
    </Text>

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

const styles = StyleSheet.create({
  activeCard: {
    position: 'absolute',
    left: 22,
    width: 358,
    height: 213,
  },
  activeTop: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 358,
    height: 123,
    backgroundColor: COLORS.teal,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  activeBottom: {
    position: 'absolute',
    left: 0,
    top: 123,
    width: 358,
    height: 90,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.teal,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  activeTitleGroup: {
    position: 'absolute',
    left: 21,
    top: 16,
    width: 261,
    gap: 9,
  },
  activeTitle: {
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 16,
    lineHeight: 20,
  },
  activeDescription: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    lineHeight: 15,
  },
  activeStatusPill: {
    position: 'absolute',
    left: 286,
    top: 16,
    width: 54,
    height: 21,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.teal,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeStatusText: {
    color: COLORS.teal,
    fontFamily: FONTS.nunitoBold,
    fontSize: 10,
    lineHeight: 12,
  },
  activeAvatar: {
    position: 'absolute',
    left: 311,
    top: 44,
    width: 20,
    height: 21,
    tintColor: COLORS.white,
  },
  activeDate: {
    position: 'absolute',
    left: 21,
    top: 68,
    width: 132,
    color: COLORS.white,
    fontFamily: FONTS.nunitoBold,
    fontSize: 14,
    lineHeight: 17,
  },
  activeDivider: {
    position: 'absolute',
    left: 21,
    top: 90,
    width: 314,
    height: 2,
    backgroundColor: COLORS.white,
  },
  activeLink: {
    position: 'absolute',
    left: 21,
    top: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  activeLinkText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11,
    lineHeight: 14,
  },
  activePrice: {
    position: 'absolute',
    left: 280,
    top: 98,
    color: COLORS.white,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 13,
    lineHeight: 16,
  },
  activeInterest: {
    position: 'absolute',
    left: 21,
    top: 135,
    color: COLORS.teal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 13,
    lineHeight: 16,
  },
  activeButton: {
    position: 'absolute',
    left: 116,
    top: 163,
    width: 126,
    height: 34,
    borderRadius: 20,
    backgroundColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeButtonText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoBold,
    fontSize: 12,
    lineHeight: 15,
  },

  finishedCard: {
    position: 'absolute',
    left: 22,
    width: 358,
    height: 250,
  },
  finishedTop: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 358,
    height: 100,
    backgroundColor: COLORS.mutedTeal,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  finishedBottom: {
    position: 'absolute',
    left: 0,
    top: 100,
    width: 358,
    height: 150,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.mutedTeal,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  finishedTitleGroup: {
    position: 'absolute',
    left: 21,
    top: 16,
    width: 261,
    gap: 9,
  },
  finishedTitle: {
    color: COLORS.white,
    fontFamily: FONTS.montserratBold,
    fontSize: 16,
    lineHeight: 20,
  },
  finishedDescription: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 12,
    lineHeight: 15,
  },
  finishedStatusPill: {
    position: 'absolute',
    left: 276,
    top: 16,
    width: 64,
    height: 21,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.mutedTeal,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishedStatusText: {
    color: COLORS.mutedTeal,
    fontFamily: FONTS.nunitoBold,
    fontSize: 10,
    lineHeight: 12,
  },
  finishedDivider: {
    position: 'absolute',
    left: 21,
    top: 68,
    width: 319,
    height: 2,
    backgroundColor: COLORS.white,
  },
  finishedLink: {
    position: 'absolute',
    left: 21,
    top: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  finishedLinkText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoRegular,
    fontSize: 11,
    lineHeight: 14,
  },
  finishedPrice: {
    position: 'absolute',
    left: 280,
    top: 76,
    color: COLORS.white,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 13,
    lineHeight: 16,
  },
  finishedCollaborator: {
    position: 'absolute',
    left: 21,
    top: 114,
    width: 284,
    color: COLORS.mutedTeal,
    fontFamily: FONTS.montserratSemiBold,
    fontSize: 13,
    lineHeight: 16,
  },
  finishedRateButton: {
    position: 'absolute',
    left: 103,
    top: 142,
    width: 151,
    height: 34,
    borderRadius: 20,
    backgroundColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishedRateText: {
    color: COLORS.white,
    fontFamily: FONTS.nunitoBold,
    fontSize: 12,
    lineHeight: 15,
  },
  finishedReportButton: {
    position: 'absolute',
    left: 103,
    top: 195,
    width: 151,
    height: 34,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.danger,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  finishedReportText: {
    color: COLORS.danger,
    fontFamily: FONTS.nunitoBold,
    fontSize: 10,
    lineHeight: 13,
  },
  pressed: {
    opacity: 0.85,
  },
});
