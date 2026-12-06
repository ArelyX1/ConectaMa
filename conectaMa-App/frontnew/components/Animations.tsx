import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleProp,
  TextInput,
  TextInputProps,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../theme';
import { animatedInputStyles, animationStyles } from './styles';

/* 1. FLOTACIÓN DE ÍCONOS (1.8s al montar o cambiar de pestaña) */
export const FloatingIcon = ({
  children,
  triggerKey,
  style,
}: {
  children: React.ReactNode;
  triggerKey?: string | number;
  style?: StyleProp<ViewStyle>;
}) => {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = 0;
    translateY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 300, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 300, easing: Easing.inOut(Easing.sin) })
      ),
      3,
      true
    );
  }, [triggerKey, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
};

/* 2. BARRIDO LATERAL (Push al entrar + Swipe derecha para regresar) */
export const SlideScreen = ({
  children,
  onSwipeBack,
}: {
  children: React.ReactNode;
  onSwipeBack?: () => void;
}) => {
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(width || 400);

  useEffect(() => {
    translateX.value = withTiming(0, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
    });
  }, [translateX]);

  const panGesture = Gesture.Pan()
    .activeOffsetX(20)
    .failOffsetY([-20, 20])
    .onUpdate((e) => {
      if (onSwipeBack && e.translationX > 0) {
        translateX.value = e.translationX;
      }
    })
    .onEnd((e) => {
      if (!onSwipeBack) return;
      if (e.translationX > 100 || e.velocityX > 650) {
        translateX.value = withTiming(width || 400, { duration: 200 }, () => {
          runOnJS(onSwipeBack)();
        });
      } else {
        translateX.value = withTiming(0, {
          duration: 180,
          easing: Easing.out(Easing.cubic),
        });
      }
    });

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[animationStyles.slideContainer, animStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
};

/* 3. SKELETON LOADING CON SHIMMER */
export const SkeletonCard = ({
  top,
  height = 200,
}: {
  top: number;
  height?: number;
}) => {
  const shimmerX = useSharedValue(-180);

  useEffect(() => {
    shimmerX.value = withRepeat(
      withTiming(380, { duration: 1100, easing: Easing.linear }),
      -1,
      false
    );
  }, [shimmerX]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }],
  }));

  return (
    <View style={[animationStyles.skeletonCard, { top, height }]}>
      <View style={animationStyles.skeletonLineLarge} />
      <View style={animationStyles.skeletonLineMedium} />
      <View style={animationStyles.skeletonLineSmall} />
      <Animated.View style={[animationStyles.skeletonShimmer, shimmerStyle]}>
        <LinearGradient
          colors={[
            'rgba(255,255,255,0)',
            'rgba(255,255,255,0.65)',
            'rgba(255,255,255,0)',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={animationStyles.slideContainer}
        />
      </Animated.View>
    </View>
  );
};

/* 4. ENTRADA ESCALONADA (50ms por tarjeta) */
export const StaggeredItem = ({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(16);

  useEffect(() => {
    const delay = index * 50;
    opacity.value = withDelay(delay, withTiming(1, { duration: 260 }));
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) })
    );
  }, [index, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animStyle}>{children}</Animated.View>;
};

/* 5. INPUT CON FOCUS + ETIQUETA FLOTANTE + ERROR SHAKE */
type AnimatedInputProps = TextInputProps & {
  label: string;
  boxStyle?: StyleProp<ViewStyle>;
  hasError?: boolean;
  shakeKey?: number;
  rightElement?: React.ReactNode;
};

export const AnimatedInput = ({
  label,
  value = '',
  boxStyle,
  hasError = false,
  shakeKey = 0,
  rightElement,
  onFocus,
  onBlur,
  ...rest
}: AnimatedInputProps) => {
  const [focused, setFocused] = useState(false);
  const focusProgress = useSharedValue(value ? 1 : 0);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    focusProgress.value = withTiming(focused || value.length > 0 ? 1 : 0, {
      duration: 180,
    });
  }, [focused, value, focusProgress]);

  useEffect(() => {
    if (shakeKey > 0) {
      shakeX.value = withSequence(
        withTiming(-8, { duration: 50 }),
        withTiming(8, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(6, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
    }
  }, [shakeKey, shakeX]);

  const containerStyle = useAnimatedStyle(() => ({
    borderColor: hasError
      ? COLORS.error
      : interpolateColor(
          focusProgress.value,
          [0, 1],
          ['rgba(255,255,255,0.75)', COLORS.mint]
        ),
    transform: [{ translateX: shakeX.value }],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: focusProgress.value * -14 },
      { scale: 1 - focusProgress.value * 0.18 },
    ],
    color: hasError
      ? COLORS.error
      : interpolateColor(
          focusProgress.value,
          [0, 1],
          ['rgba(255,255,255,0.85)', COLORS.mint]
        ),
  }));

  return (
    <Animated.View style={[animatedInputStyles.box, boxStyle, containerStyle]}>
      <Animated.Text
        pointerEvents="none"
        style={[animatedInputStyles.floatingLabel, labelStyle]}
      >
        {label}
      </Animated.Text>
      <TextInput
        {...rest}
        value={value}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={animatedInputStyles.input}
      />
      {rightElement}
    </Animated.View>
  );
};

/* 6. BOTTOM SHEET CON RESORTE Y ARRASTRE PARA CERRAR */
export const SpringBottomSheet = ({
  visible,
  onClose,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) => {
  const translateY = useSharedValue(420);

  useEffect(() => {
    if (visible) {
      translateY.value = 420;
      translateY.value = withTiming(0, {
        duration: 220,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [visible, translateY]);

  const closeSheet = () => {
    translateY.value = withTiming(420, { duration: 180 }, () => {
      runOnJS(onClose)();
    });
  };

  const panGesture = Gesture.Pan()
    .activeOffsetY(10)
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd((e) => {
      if (e.translationY > 100 || e.velocityY > 600) {
        translateY.value = withTiming(420, { duration: 180 }, () => {
          runOnJS(onClose)();
        });
      } else {
        translateY.value = withTiming(0, {
          duration: 180,
          easing: Easing.out(Easing.cubic),
        });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={closeSheet}
    >
      <View style={animationStyles.sheetBackdrop}>
        <Pressable
          style={animationStyles.sheetBackdropTap}
          onPress={closeSheet}
        />
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[animationStyles.sheetContainer, sheetStyle]}>
            <View style={animationStyles.sheetHandle} />
            {children}
          </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
};

/* 7. PULSO DE CONFIRMACIÓN (1.0 -> 1.2 -> 1.0) */
export const PulseView = ({
  trigger,
  children,
  style,
}: {
  trigger?: number | boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (trigger) {
      scale.value = withSequence(
        withTiming(1.12, { duration: 120, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 120, easing: Easing.out(Easing.quad) })
      );
    }
  }, [trigger, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
};