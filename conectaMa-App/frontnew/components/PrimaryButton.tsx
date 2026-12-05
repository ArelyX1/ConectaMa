import React from 'react';
import {
  Pressable,
  StyleProp,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { componentStyles } from './styles';

type Props = {
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  /** Icono opcional que recibe el estado presionado para cambiar de color. */
  icon?: (pressed: boolean) => React.ReactNode;
};

export const PrimaryButton = ({
  label,
  onPress,
  style,
  labelStyle,
  icon,
}: Props) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={({ pressed }) => [
      componentStyles.button,
      style,
      pressed && componentStyles.pressed,
    ]}
  >
    {({ pressed }) => (
      <View
        style={[
          componentStyles.content,
          icon ? componentStyles.contentWithIcon : null,
        ]}
      >
        {icon?.(pressed)}
        <Text
          style={[
            componentStyles.label,
            labelStyle,
            pressed && componentStyles.labelPressed,
          ]}
        >
          {label}
        </Text>
      </View>
    )}
  </Pressable>
);