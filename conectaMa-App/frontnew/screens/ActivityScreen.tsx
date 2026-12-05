import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  ActiveRequestCard,
  FinishedRequestCard,
} from '../components/ActivityCards';
import { SkeletonCard, StaggeredItem } from '../components/Animations';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { MAIN_DESIGN } from '../theme';
import { activityScreenStyles as styles } from './styles';

type ActivityTab = 'all' | 'active' | 'finished';

type Props = {
  isLoading?: boolean;
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onOpenRequest?: () => void;
  onViewRequests?: () => void;
  onOpenDetails?: () => void;
  onRateService?: () => void;
  onReportProblem?: () => void;
  pulseActivity?: number;
};

const TABS: { key: ActivityTab; label: string; left: number; width: number }[] = [
  { key: 'all', label: 'Todas (0)', left: 22, width: 93 },
  { key: 'active', label: 'Activas (0)', left: 127, width: 93 },
  { key: 'finished', label: 'Finalizadas (0)', left: 232, width: 106 },
];

export const ActivityScreen = ({
  isLoading,
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onOpenRequest,
  onViewRequests,
  onOpenDetails,
  onRateService,
  onReportProblem,
  pulseActivity
}: Props) => {
  const [activeTab, setActiveTab] = useState<ActivityTab>('all');
  const [simLoading, setSimLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setSimLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  const showSkeleton = isLoading ?? simLoading;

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
                    onOpenRequest={onOpenRequest}
                    onViewRequests={onViewRequests}
                  />
                </StaggeredItem>
                <StaggeredItem index={1}>
                  <FinishedRequestCard
                    top={466}
                    onOpenDetails={onOpenDetails}
                    onRateService={onRateService}
                    onReportProblem={onReportProblem}
                  />
                </StaggeredItem>
              </>
            )}

            {activeTab === 'active' && (
              <StaggeredItem index={0}>
                <ActiveRequestCard
                  top={239}
                  onOpenRequest={onOpenRequest}
                  onViewRequests={onViewRequests}
                />
              </StaggeredItem>
            )}

            {activeTab === 'finished' && (
              <StaggeredItem index={0}>
                <FinishedRequestCard
                  top={239}
                  onOpenDetails={onOpenDetails}
                  onRateService={onRateService}
                  onReportProblem={onReportProblem}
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
    </View>
  );
};