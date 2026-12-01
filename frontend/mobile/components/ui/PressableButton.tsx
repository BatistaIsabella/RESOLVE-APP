import React, { useState } from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';

interface PressableButtonProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  // Aparência enquanto o dedo está sobre o botão.
  pressedStyle?: StyleProp<ViewStyle>;
}

const TOQUE_PADRAO: ViewStyle = { opacity: 0.8, transform: [{ scale: 0.98 }] };

// Botão com feedback de toque e estilo FIXO (nunca uma função). O NativeWind não aplica o estilo de um
// Pressable quando `style` é uma função ou quando o fundo vem de className com `active:`: o botão perde a
// cor de fundo e o texto branco some sobre o cartão. Por isso o toque é controlado aqui por estado.
export function PressableButton({ style, pressedStyle = TOQUE_PADRAO, onPressIn, onPressOut, ...rest }: PressableButtonProps) {
  const [pressionado, setPressionado] = useState(false);

  return (
    <Pressable
      {...rest}
      onPressIn={(e) => {
        setPressionado(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressionado(false);
        onPressOut?.(e);
      }}
      style={[style, pressionado && pressedStyle]}
    />
  );
}
