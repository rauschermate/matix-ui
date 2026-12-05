'use client';

import * as stylex from '@stylexjs/stylex';
import { Card } from '@matixui/components/card';
import { DirectionProvider } from '@matixui/components/direction-provider';
import { Tabs } from '@matixui/components/tabs';
import { Slider } from '@matixui/components/slider';
import { Calendar } from '@matixui/components/calendar';
import { styles } from './rtl-demo.styles';

export function RtlDemo() {
  return (
    <Card dir="rtl" lang="ar">
      <Card.Body>
        <DirectionProvider direction="rtl">
          <div {...stylex.props(styles.stack)}>
            <Tabs.Root defaultValue="account">
              <Tabs.List>
                <Tabs.Tab value="account">الحساب</Tabs.Tab>
                <Tabs.Tab value="password">كلمة المرور</Tabs.Tab>
                <Tabs.Tab value="alerts">التنبيهات</Tabs.Tab>
              </Tabs.List>
            </Tabs.Root>
            <Slider defaultValue={30} aria-label="مستوى الصوت" sx={styles.slider} />
            <Calendar aria-label="التقويم" />
          </div>
        </DirectionProvider>
      </Card.Body>
    </Card>
  );
}
