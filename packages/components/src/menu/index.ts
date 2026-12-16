import { Menu } from './menu';

export { Menu };

// RSC cannot read `Menu.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const MenuRoot: typeof Menu.Root = Menu.Root;
export const MenuTrigger: typeof Menu.Trigger = Menu.Trigger;
export const MenuPortal: typeof Menu.Portal = Menu.Portal;
export const MenuPositioner: typeof Menu.Positioner = Menu.Positioner;
export const MenuPopup: typeof Menu.Popup = Menu.Popup;
export const MenuItem: typeof Menu.Item = Menu.Item;
export const MenuSeparator: typeof Menu.Separator = Menu.Separator;
export const MenuGroup: typeof Menu.Group = Menu.Group;
export const MenuGroupLabel: typeof Menu.GroupLabel = Menu.GroupLabel;
export const MenuSubmenuRoot: typeof Menu.SubmenuRoot = Menu.SubmenuRoot;
export const MenuSubmenuTrigger: typeof Menu.SubmenuTrigger = Menu.SubmenuTrigger;
export const MenuCheckboxItem: typeof Menu.CheckboxItem = Menu.CheckboxItem;
export const MenuCheckboxItemIndicator: typeof Menu.CheckboxItemIndicator =
  Menu.CheckboxItemIndicator;
export const MenuRadioGroup: typeof Menu.RadioGroup = Menu.RadioGroup;
export const MenuRadioItem: typeof Menu.RadioItem = Menu.RadioItem;
export const MenuRadioItemIndicator: typeof Menu.RadioItemIndicator = Menu.RadioItemIndicator;
