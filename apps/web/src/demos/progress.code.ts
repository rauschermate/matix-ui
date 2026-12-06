export const ProgressDefaultCode = `import { useEffect, useState } from 'react';
import { Progress } from '@matixui/components/progress';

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

export const ProgressSizesCode = `<Progress value={value} size="sm" />
<Progress value={value} size="md" />
<Progress value={value} size="lg" />`;
