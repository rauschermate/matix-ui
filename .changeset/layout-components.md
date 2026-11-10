---
'@matix/components': patch
---

Components no longer depend on an app CSS reset: they reset browser margins and padding and size fixed boxes as border-box. Card adds `Card.Action` and `Card.Title as`. Table keeps its scroll container when `contained={false}`, positions it, and adds `headerVariant="plain"`. Input fits a prefix or suffix of any width. Avatar adds `fallbackSx`. Field adds `labelSx`, `descriptionSx`, and `errorSx`.
