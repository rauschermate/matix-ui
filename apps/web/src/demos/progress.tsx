'use client';

import { useEffect, useState } from 'react';
import { Progress } from '@matix/components/progress';

function useCyclingValue() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setValue((v) => (v >= 100 ? 0 : v + 2));
    }, 80);
    return () => clearInterval(id);
  }, []);
  return value;
}

export function ProgressDefault() {
  const value = useCyclingValue();
  return (
    <div style={{ width: '100%', maxWidth: 400 }}>
      <Progress value={value} showValue label="Loading" />
    </div>
  );
}
export const ProgressDefaultCode = `import { useEffect, useState } from 'react';
import { Progress } from '@matix/components/progress';

function Example() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setValue((v) => (v >= 100 ? 0 : v + 2));
    }, 80);
    return () => clearInterval(id);
  }, []);
  return <Progress value={value} showValue label="Loading" />;
}`;

export function ProgressSizes() {
  const value = useCyclingValue();
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', maxWidth: 400 }}
    >
      <Progress value={value} size="sm" />
      <Progress value={value} size="md" />
      <Progress value={value} size="lg" />
    </div>
  );
}
export const ProgressSizesCode = `<Progress value={value} size="sm" />
<Progress value={value} size="md" />
<Progress value={value} size="lg" />`;
