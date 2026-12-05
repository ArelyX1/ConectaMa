import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ActiveRequestCard,
  FinishedRequestCard,
} from '../components/ActivityCards';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, FONTS, MAIN_DESIGN } from '../theme';

type ActivityTab = 'all' | 'active' | 'finished';

type Props = {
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
  { key: 'all', label: 'Todas (0)', left: 22, width: 93 },
  { key: 'active', label: 'Activas (0)', left: 127, width: 93 },
  { key: 'finished', label: 'Finalizadas (0)', left: 232, width: 106 },
];

/**
 * Actividad / Mis Solicitudes.
 * Lienzo del diseño: 402 x 874.
 */
export const ActivityScreen = ({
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

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <TopBar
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

        {activeTab === 'all' && (
          <>
            <ActiveRequestCard
              top={239}
              onOpenRequest={onOpenRequest}
              onViewRequests={onViewRequests}
            />
            <FinishedRequestCard
              top={466}
              onOpenDetails={onOpenDetails}
              onRateService={onRateService}
              onReportProblem={onReportProblem}
            />
          </>
        )}

        {activeTab === 'active' && (
          <ActiveRequestCard
            top={239}
            onOpenRequest={onOpenRequest}
            onViewRequests={onViewRequests}
          />
        )}

        {activeTab === 'finished' && (
          <FinishedRequestCard
            top={239}
            onOpenDetails={onOpenDetails}
            onRateService={onRateService}
            onReportProblem={onReportProblem}
          />
        )}

        <BottomNavigation activeTab="activity" onChange={onTabChange} />
      </DesignCanvas>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  title: {
    position: 'absolute',
    left: 22,
    top: 126,
    color: COLORS.teal,
    fontFamily: FONTS.montserratBold,
    fontSize: 26,
    lineHeight: 32,
  },
  tab: {
    position: 'absolute',
    top: 177,
    height: 33,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.teal,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.softTeal,
  },
  tabText: {
    color: COLORS.teal,
    fontFamily: FONTS.nunitoBold,
    fontSize: 12,
    lineHeight: 15,
  },
  tabTextActive: {
    color: COLORS.white,
  },
});
