import { Platform } from 'react-native';

const iosRegular = 'Inter_400Regular';
const iosMedium = 'Inter_500Medium';
const iosBold = 'Poppins_700Bold';
const androidRegular = 'Inter_400Regular';
const androidMedium = 'Inter_500Medium';
const androidBold = 'Poppins_700Bold';

export const Fonts = {
  regular: Platform.select({
    ios: iosRegular,
    android: androidRegular,
    default: 'Inter, system-ui, sans-serif',
  }),
  medium: Platform.select({
    ios: iosMedium,
    android: androidMedium,
    default: 'Inter, system-ui, sans-serif',
  }),
  bold: Platform.select({
    ios: iosBold,
    android: androidBold,
    default: 'Poppins, system-ui, sans-serif',
  }),
  heading: Platform.select({
    ios: 'Poppins_600SemiBold',
    android: 'Poppins_600SemiBold',
    default: 'Poppins, system-ui, sans-serif',
  }),
} as const;
