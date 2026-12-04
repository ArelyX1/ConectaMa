import React from 'react';
import { Text } from 'react-native';

export const CustomText = ({ style, ...props }) => (
  <Text
    style={[{ fontFamily: 'SignikaNegative-Regular' }, style]}
    {...props}
  />
);

export const CustomBoldText = ({ style, ...props }) => (
  <Text
    style={[{ fontFamily: 'SignikaNegative-Bold' }, style]}
    {...props}
  />
);