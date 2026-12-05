import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { DESIGN } from '../theme';
import { designCanvasStyles, sharedStyles } from './styles';

type Props = {
  children: React.ReactNode;
  /** Ancho del lienzo de diseño. Por defecto 403. */
  width?: number;
  /** Alto del lienzo de diseño. Por defecto 844. */
  height?: number;
};

export const DesignCanvas = ({
  children,
  width: designWidth = DESIGN.width,
  height: designHeight = DESIGN.height,
}: Props) => {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width / designWidth, height / designHeight) || 1;

  return (
    <View style={sharedStyles.fill} pointerEvents="box-none">
      <View
        style={[
          designCanvasStyles.canvas,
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