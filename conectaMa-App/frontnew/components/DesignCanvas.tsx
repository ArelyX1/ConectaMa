import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { DESIGN } from '../theme';

type Props = {
  children: React.ReactNode;
  /** Ancho del lienzo de diseño. Por defecto 403. */
  width?: number;
  /** Alto del lienzo de diseño. Por defecto 844. */
  height?: number;
};

/**
 * Mantiene las coordenadas exactas del export de Figma y escala
 * el lienzo completo para que quepa en cualquier pantalla.
 */
export const DesignCanvas = ({
  children,
  width: designWidth = DESIGN.width,
  height: designHeight = DESIGN.height,
}: Props) => {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width / designWidth, height / designHeight);

  return (
    <View style={styles.fill} pointerEvents="box-none">
      <View
        style={[
          styles.canvas,
          {
            left: (width - designWidth) / 2,
            top: (height - designHeight) / 2,
            width: designWidth,
            height: designHeight,
            transform: [{ scale }],
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  canvas: {
    position: 'absolute',
  },
});
