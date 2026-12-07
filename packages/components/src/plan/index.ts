import { Plan } from './plan';

export { Plan };
export type {
  PlanStepStatus,
  PlanLabels,
  PlanRootProps,
  PlanSectionProps,
  PlanTitleProps,
  PlanDescriptionProps,
  PlanTriggerProps,
  PlanContentProps,
  PlanStepProps,
  PlanActionProps,
} from './plan';

// RSC cannot read `Plan.Root` from a client reference, so each part needs a named export.
export const PlanRoot: typeof Plan.Root = Plan.Root;
export const PlanHeader: typeof Plan.Header = Plan.Header;
export const PlanTitle: typeof Plan.Title = Plan.Title;
export const PlanDescription: typeof Plan.Description = Plan.Description;
export const PlanTrigger: typeof Plan.Trigger = Plan.Trigger;
export const PlanContent: typeof Plan.Content = Plan.Content;
export const PlanStep: typeof Plan.Step = Plan.Step;
export const PlanFooter: typeof Plan.Footer = Plan.Footer;
export const PlanAction: typeof Plan.Action = Plan.Action;
