import { describe, expect, it } from 'vitest';
import * as barrel from './index';
import * as accordion from './accordion';
import * as alertDialog from './alert-dialog';
import * as chat from './chat';
import * as codeBlock from './code-block';
import * as collapsible from './collapsible';
import * as command from './command';
import * as confirmation from './confirmation';
import * as dialog from './dialog';
import * as drawer from './drawer';
import * as menu from './menu';
import * as message from './message';
import * as navigationMenu from './navigation-menu';
import * as popover from './popover';
import * as previewCard from './preview-card';
import * as promptInput from './prompt-input';
import * as scrollArea from './scroll-area';
import * as suggestion from './suggestion';
import * as tabs from './tabs';
import * as tool from './tool';
import * as tooltip from './tooltip';
import * as trace from './trace';
import * as reasoning from './reasoning';
import * as sources from './sources';
import * as chainOfThought from './chain-of-thought';
import * as inlineCitation from './inline-citation';
import * as context from './context';
import * as fileTree from './file-tree';
import * as checkpoint from './checkpoint';
import * as subagent from './subagent';
import * as task from './task';
import * as plan from './plan';
import * as queue from './queue';
import * as terminal from './terminal';
import * as stackTrace from './stack-trace';
import * as testResults from './test-results';
import * as sidebar from './sidebar';

// RSC cannot dot into a client reference, so every part of a "use client"
// compound needs its own export in both the component entry and the barrel.
const entries: [string, Record<string, unknown>][] = [
  ['Accordion', accordion],
  ['AlertDialog', alertDialog],
  ['Chat', chat],
  ['CodeBlock', codeBlock],
  ['Collapsible', collapsible],
  ['Command', command],
  ['Confirmation', confirmation],
  ['Dialog', dialog],
  ['Drawer', drawer],
  ['Menu', menu],
  ['Message', message],
  ['NavigationMenu', navigationMenu],
  ['Popover', popover],
  ['PreviewCard', previewCard],
  ['PromptInput', promptInput],
  ['ScrollArea', scrollArea],
  ['Sidebar', sidebar],
  ['Suggestion', suggestion],
  ['Tabs', tabs],
  ['Tool', tool],
  ['Tooltip', tooltip],
  ['Trace', trace],
  ['Reasoning', reasoning],
  ['Sources', sources],
  ['ChainOfThought', chainOfThought],
  ['InlineCitation', inlineCitation],
  ['Context', context],
  ['FileTree', fileTree],
  ['Checkpoint', checkpoint],
  ['Subagent', subagent],
  ['Task', task],
  ['Plan', plan],
  ['Queue', queue],
  ['Terminal', terminal],
  ['StackTrace', stackTrace],
  ['TestResults', testResults],
];

describe('named part exports', () => {
  it.each(entries)('%s exports each part by name', (name, entry) => {
    const compound = entry[name] as Record<string, unknown>;
    const parts = Object.keys(compound);
    expect(parts.length).toBeGreaterThan(0);
    for (const part of parts) {
      expect(entry[`${name}${part}`], `${name}${part}`).toBe(compound[part]);
      expect((barrel as Record<string, unknown>)[`${name}${part}`], `barrel ${name}${part}`).toBe(
        compound[part],
      );
    }
  });

  it('names the Tabs parts TabsRoot, TabsList, TabsTab, and TabsPanel', () => {
    expect(Object.keys(tabs).sort()).toEqual([
      'Tabs',
      'TabsList',
      'TabsPanel',
      'TabsRoot',
      'TabsTab',
    ]);
  });
});
