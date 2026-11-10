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
export {
  Dialog,
  DialogRoot,
  DialogTrigger,
  DialogPortal,
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from './dialog';
export {
  AlertDialog,
  AlertDialogRoot,
  AlertDialogTrigger,
  AlertDialogPortal,
  AlertDialogBackdrop,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogClose,
  AlertDialogActions,
} from './alert-dialog';
export {
  Drawer,
  DrawerRoot,
  DrawerTrigger,
  DrawerPortal,
  DrawerBackdrop,
  DrawerPopup,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from './drawer';
export {
  Popover,
  PopoverRoot,
  PopoverTrigger,
  PopoverPortal,
  PopoverPositioner,
  PopoverPopup,
  PopoverTitle,
  PopoverDescription,
  PopoverClose,
} from './popover';
export {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
  TooltipPortal,
  TooltipPositioner,
  TooltipPopup,
} from './tooltip';
export {
  Menu,
  MenuRoot,
  MenuTrigger,
  MenuPortal,
  MenuPositioner,
  MenuPopup,
  MenuItem,
  MenuSeparator,
  MenuGroup,
  MenuGroupLabel,
  MenuSubmenuTrigger,
  MenuCheckboxItem,
  MenuCheckboxItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
} from './menu';
export { Tabs, TabsRoot, TabsList, TabsTab, TabsPanel } from './tabs';
export {
  Accordion,
  AccordionRoot,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionPanel,
} from './accordion';
export { Breadcrumb } from './breadcrumb';
export {
  NavigationMenu,
  NavigationMenuRoot,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuPopup,
  NavigationMenuViewport,
} from './navigation-menu';
export { Pagination } from './pagination';
export { Collapsible, CollapsibleRoot, CollapsibleTrigger, CollapsiblePanel } from './collapsible';
export {
  ScrollArea,
  ScrollAreaRoot,
  ScrollAreaViewport,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaCorner,
} from './scroll-area';
