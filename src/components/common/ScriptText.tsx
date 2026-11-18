import { Children, isValidElement, type ReactNode } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import { CYRILLIC_PATTERN, cyrillicFamily } from '@design/typography';

function plainText(children: ReactNode): string {
  let out = '';
  Children.forEach(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') out += String(child);
    else if (isValidElement<{ children?: ReactNode }>(child) && child.type === Text) out += plainText(child.props.children);
  });
  return out;
}

/**
 * Kiril harf içerebilen her metin için `Text` yerine kullanılır: içerik Kiril
 * içeriyorsa fontu aynı ağırlığın standart-biçimli karşılığına çevirir
 * (bkz. design/typography.ts → cyrillicFamily). Latin metinde düz `Text`'tir.
 */
export function ScriptText({ style, children, ...rest }: TextProps) {
  if (!CYRILLIC_PATTERN.test(plainText(children))) {
    return (
      <Text style={style} {...rest}>
        {children}
      </Text>
    );
  }
  const family = StyleSheet.flatten(style)?.fontFamily;
  return (
    <Text {...rest} style={[style, { fontFamily: cyrillicFamily(family) }]}>
      {children}
    </Text>
  );
}
