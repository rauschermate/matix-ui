'use client';

import { useState, type ReactNode } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronUpDownIcon,
} from '@heroicons/react/16/solid';
import {
  ArrowLeft as PhArrowLeft,
  ArrowRight as PhArrowRight,
  CaretUpDown as PhCaretUpDown,
  Check as PhCheck,
  CheckCircle as PhCheckCircle,
} from '@phosphor-icons/react';
import { Check, ChevronsUpDown, CircleCheckBig, MoveLeft, MoveRight } from 'lucide-react';
import { AlertBanner } from '@matix/components/alert-banner';
import { Checkbox } from '@matix/components/checkbox';
import { Pagination } from '@matix/components/pagination';
import { Select } from '@matix/components/select';
import * as stylex from '@stylexjs/stylex';
import { styles } from './page.styles';

type IconSet = Record<'trigger' | 'check' | 'success' | 'previous' | 'next', ReactNode>;

const hero = { width: '1em', height: '1em' };

const sets: Record<string, IconSet | undefined> = {
  'built-in': undefined,
  lucide: {
    trigger: <ChevronsUpDown size="1em" />,
    check: <Check size="1em" />,
    success: <CircleCheckBig size="1em" />,
    previous: <MoveLeft size="1em" />,
    next: <MoveRight size="1em" />,
  },
  heroicons: {
    trigger: <ChevronUpDownIcon {...hero} />,
    check: <CheckIcon {...hero} />,
    success: <CheckCircleIcon {...hero} />,
    previous: <ArrowLeftIcon {...hero} />,
    next: <ArrowRightIcon {...hero} />,
  },
  phosphor: {
    trigger: <PhCaretUpDown size="1em" />,
    check: <PhCheck size="1em" weight="bold" />,
    success: <PhCheckCircle size="1em" />,
    previous: <PhArrowLeft size="1em" />,
    next: <PhArrowRight size="1em" />,
  },
};

const options = [
  { value: 'built-in', label: 'Built-in icons' },
  { value: 'lucide', label: 'Lucide' },
  { value: 'heroicons', label: 'Heroicons' },
  { value: 'phosphor', label: 'Phosphor' },
];

export function IconsDemo() {
  const [library, setLibrary] = useState('heroicons');
  const set = sets[library];

  return (
    <div {...stylex.props(styles.demo)}>
      <Select
        aria-label="Icon library"
        value={library}
        onValueChange={(value) => value != null && setLibrary(value)}
        options={options}
        position="below"
        icons={{ trigger: set?.trigger, selected: set?.check }}
      />
      <Checkbox label="Replace the built-in icons" defaultChecked icons={{ checked: set?.check }} />
      <AlertBanner
        variant="success"
        title="The icons match your library"
        icons={{ success: set?.success }}
      />
      <Pagination>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous href="#" icons={{ previous: set?.previous }} />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next href="#" icons={{ next: set?.next }} />
          </Pagination.Item>
        </Pagination.List>
      </Pagination>
    </div>
  );
}
