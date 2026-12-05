import React, { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  SkeletonCard,
  SpringBottomSheet,
  StaggeredItem,
} from '../components/Animations';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { COLORS, MAIN_DESIGN } from '../theme';
import { discoverScreenStyles as styles, screenStyles } from './styles';

type Props = {
  isLoading?: boolean;
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onInterested?: () => void;
  onViewMore?: () => void;
  onMoreOptions?: () => void;
};

const FILTER_CATEGORIES = [
  'Todos los servicios',
  'Cuidado de los niños',
  'Limpieza del hogar',
  'Ayuda en la cocina',
  'Intercambio de recursos',
];

export const DiscoverScreen = ({
  isLoading,
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onInterested,
  onViewMore,
  onMoreOptions,
}: Props) => {
  const [simLoading, setSimLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Todos los servicios');

  useEffect(() => {
    const timer = setTimeout(() => setSimLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  const showSkeleton = isLoading ?? simLoading;

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <LinearGradient
          colors={['#C9D8DA', '#5E8C93', '#347A80']}
          locations={[0, 0.35, 1]}
          style={styles.background}
        />

        <TopBar
          onMenuPress={onMenuPress}
          onNotificationsPress={onNotificationsPress}
        />

        <View style={styles.subHeader}>
          <Text style={styles.subHeaderTitle}>Mami Match</Text>
        </View>

        {showSkeleton ? (
          <SkeletonCard top={185} height={560} />
        ) : (
          <StaggeredItem index={0}>
            <Image
              source={require('../../src/assets/Madre.png')}
              style={styles.photoPlaceholder}
              resizeMode="contain"
            />

            <Text style={styles.price}>S/ 30.00</Text>

            <Pressable
              onPress={() => {
                setSheetOpen(true);
                onMoreOptions?.();
              }}
              style={styles.dotsButton}
              accessibilityRole="button"
              accessibilityLabel="Más opciones y filtros"
              hitSlop={8}
            >
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </Pressable>

            
            <Ionicons color={COLORS.white} name="heart" size={34} style={styles.heart}/>

            <Text style={styles.name}>Maria Quispe</Text>
            <Text style={styles.date}>00/00/2027</Text>
            <Text style={styles.serviceType}>TIPO DE SERVICIO: NIÑERIA</Text>

            <Text style={styles.details}>
              Detalles personalizados del pedido en cuestión. Ejemplo: necesito
              servicios de niñería para mis niños de 9 años.
            </Text>

            <Pressable
              onPress={onViewMore}
              style={styles.moreButton}
              accessibilityRole="button"
              accessibilityLabel="Ver más"
            >
              <Text style={styles.moreText}>Ver más...</Text>
            </Pressable>

            <Pressable
              onPress={onInterested}
              style={({ pressed }) => [
                styles.interestedButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Estoy interesada"
            >
              <View style={styles.interestedIcon}>
                <Ionicons name="heart" size={12} color={COLORS.teal} />
              </View>
              <Text style={styles.interestedText}>¡Estoy Interesada!</Text>
            </Pressable>
          </StaggeredItem>
        )}

        <BottomNavigation activeTab="discover" onChange={onTabChange} />
      </DesignCanvas>

      <SpringBottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
      >
        <Text style={screenStyles.sheetTitle}>Filtrar por Servicio</Text>
        <Text style={screenStyles.sheetSubtitle}>
          Desliza hacia abajo para cerrar
        </Text>

        {FILTER_CATEGORIES.map((category) => (
          <Pressable
            key={category}
            onPress={() => {
              setSelectedFilter(category);
              setSheetOpen(false);
            }}
            style={screenStyles.sheetOption}
          >
            <Text style={screenStyles.sheetOptionText}>
              {selectedFilter === category ? `✓ ${category}` : category}
            </Text>
          </Pressable>
        ))}
      </SpringBottomSheet>
    </View>
  );
};