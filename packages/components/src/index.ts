// @matix/components — barrel export
// Prefer per-component imports for tree-shaking:
//   import { Button } from '@matix/components/button';

// Priority 1 — Foundation
export { Button } from './button';
export { IconButton } from './icon-button';
export { Toggle } from './toggle';
export { Separator } from './separator';
export { Badge } from './badge';
export { Avatar } from './avatar';
export { Skeleton } from './skeleton';
export { Spinner } from './spinner';
export { VisuallyHidden } from './visually-hidden';

// Priority 2 — Input & Forms
export { Input } from './input';
export { Textarea } from './textarea';
export { Checkbox } from './checkbox';
export { Switch } from './switch';
export { RadioGroup, RadioItem } from './radio-group';
export { Slider } from './slider';
export { Select, SelectItem, SelectGroup, SelectSeparator } from './select';
export { Combobox } from './combobox';
export { NumberField } from './number-field';
export { Field } from './field';
export { Form } from './form';

// Priority 4 — Feedback & Data Display
export { ToastProvider, useToast, createToaster } from './toast';
export { Progress } from './progress';
export { AlertBanner } from './alert-banner';
export { Card } from './card';
export { Table } from './table';
export { DataTable } from './data-table';
export { Kbd } from './kbd';
export { Code } from './code';

// Priority 3 — Overlay & Navigation
export { Calendar } from './calendar';
export { DatePicker } from './date-picker';
export { Dialog } from './dialog';
export { AlertDialog } from './alert-dialog';
export { Drawer } from './drawer';
export { Popover } from './popover';
export { Tooltip } from './tooltip';
export { Menu } from './menu';
export { Tabs } from './tabs';
export { Accordion } from './accordion';
export { Breadcrumb } from './breadcrumb';
export { NavigationMenu } from './navigation-menu';
export { Pagination } from './pagination';
export { Collapsible } from './collapsible';
export { ScrollArea } from './scroll-area';
