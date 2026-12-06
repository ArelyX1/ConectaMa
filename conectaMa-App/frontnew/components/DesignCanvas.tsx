import React, { useState } from 'react';
import { LayoutChangeEvent, useWindowDimensions, View } from 'react-native';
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
  const window = useWindowDimensions();
  const [size, setSize] = useState({
    width: window.width,
    height: window.height,
  });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setSize((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height }
      );
    }
  };

  const scale =
    Math.min(size.width / designWidth, size.height / designHeight) || 1;

  return (
    <View
      style={sharedStyles.fill}
      pointerEvents="box-none"
      onLayout={onLayout}
    >
      <View
        style={[
          designCanvasStyles.canvas,
          {
            left: (size.width - designWidth) / 2,
            top: (size.height - designHeight) / 2,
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