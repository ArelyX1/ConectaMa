/**
 * Tokens visuales de las nuevas pantallas.
 * El diseño original fue exportado en un lienzo de 403 x 844
 * y las pantallas principales en uno de 402 x 874.
 */
export const COLORS = {
  teal: '#43A79B',
  violet: '#8491DB',
  mint: '#77FFEF',
  white: '#FFFFFF',
  error: '#FFE4E4',
  transparentWhite: 'rgba(255, 255, 255, 0.65)',
  deepTeal: '#007D6E',
  mutedTeal: '#769893',
  softTeal: '#77C3BA',
  danger: '#D05D5F',
  gold: '#FFD400',
  surface: '#F6F6F6',
  ink: '#000000',
  cardShadow: 'rgba(43, 127, 144, 0.7)',
  navHighlight: 'rgba(255, 255, 255, 0.32)',
  chatPurple: '#7C87E7',
  chatPurpleDeep: '#5500FF',
  chatPurpleHeader: '#7650CE',
  chatPurpleSoft: '#E9EDFF',
  chatTealSoft: '#EEFFFE',
  chatBubbleTeal: '#CDE8E4',
  chatQuoteBg: 'rgba(205, 232, 228, 0.6)',
  chatExpiry: '#E23E3E',
  chatMeta: 'rgba(67, 167, 155, 0.6)',
  chatPlaceholderTeal: '#A2D5CF',
  chatPlaceholderPurple: '#D9BFFF',
} as const;

export const DESIGN = {
  width: 403,
  height: 844,
} as const;

/** Lienzo de las pantallas principales (Home, Actividad, Descubrir, Perfil). */
export const MAIN_DESIGN = {
  width: 402,
  height: 874,
} as const;

/**
 * Degradados usados por las pantallas nuevas.
 */
export const GRADIENTS = {
  tealViolet: ['#43A79B', '#8491DB'],
  indigoOrchid: ['#8191D8', '#AC8AD7'],
  orchidBlue: ['#AC8AD7', '#7097C7'],
  blueTeal: ['#7096C7', '#44A79C'],
} as const;

export const FONTS = {
  montserratLight: 'Montserrat_300Light',
  montserratRegular: 'Montserrat_400Regular',
  montserratMedium: 'Montserrat_500Medium',
  montserratSemiBold: 'Montserrat_600SemiBold',
  montserratBold: 'Montserrat_700Bold',
  nunitoLight: 'Nunito_300Light',
  nunitoExtraLight: 'Nunito_200ExtraLight',
  nunitoRegular: 'Nunito_400Regular',
  nunitoMedium: 'Nunito_500Medium',
  nunitoBold: 'Nunito_700Bold',
} as const;
