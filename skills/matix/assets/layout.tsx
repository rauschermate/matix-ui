import type { Metadata } from 'next';
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { fontFamily, fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import '@matixui/components/globals.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'My app',
  description: 'Built with matix/ui',
};

const styles = stylex.create({
  body: {
    margin: 0,
    fontFamily: fontFamily.sans,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
    backgroundColor: colors.bgBase,
  },
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body {...stylex.props(styles.body)}>{children}</body>
    </html>
  );
}
