import React from 'react';
import { StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { AppColors } from '@/constants/colors';
import { PressableButton } from '@/components/ui/PressableButton';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  style,
  small,
}: PrimaryButtonProps) {
  const inativo = Boolean(disabled || loading);

  return (
    <PressableButton
      // Leitores de tela anunciam a ação (label) mesmo durante o carregamento,
      // junto com os estados "ocupado" e "desativado".
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inativo, busy: Boolean(loading) }}
      style={[styles.button, small && styles.buttonSmall, inativo && styles.disabled, style]}
      pressedStyle={styles.pressed}
      onPress={onPress}
      disabled={inativo}
    >
      <Text style={[styles.text, small && styles.textSmall]}>
        {loading ? 'Aguarde...' : label}
      </Text>
    </PressableButton>
  );
}

// Estilo fixo (e não className): o NativeWind perde o fundo do Pressable com `active:` e o texto branco some.
const styles = StyleSheet.create({
  button: {
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  buttonSmall: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  text: {
    color: AppColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  textSmall: {
    fontSize: 13,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
