import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, runAxe, screen, waitFor } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { PromptInput, type PromptInputStatus } from './prompt-input';

const probe = stylex.create({ accent: { outlineColor: 'rebeccapurple' } });

interface ExampleProps {
  status?: PromptInputStatus;
  onSubmit?: (message: { text: string }) => void;
  onStop?: () => void;
  onFiles?: (files: File[]) => void;
  files?: string[];
  onRemove?: (name: string) => void;
}

function Example({ status, onSubmit, onStop, onFiles, files = [], onRemove }: ExampleProps) {
  return (
    <PromptInput.Root status={status} onSubmit={onSubmit} onFiles={onFiles}>
      <PromptInput.Attachments>
        {files.map((name) => (
          <PromptInput.Attachment key={name} name={name} onRemove={() => onRemove?.(name)} />
        ))}
      </PromptInput.Attachments>
      <PromptInput.Textarea placeholder="Ask anything" />
      <PromptInput.Toolbar>
        <PromptInput.Tools>
          <PromptInput.AttachButton accept="image/*,.pdf" />
        </PromptInput.Tools>
        <PromptInput.Submit onStop={onStop} />
      </PromptInput.Toolbar>
    </PromptInput.Root>
  );
}

const textbox = () => screen.getByRole('textbox', { name: 'Message' });

async function rules() {
  return stylexRules(require.resolve('./prompt-input.styles.ts'));
}

describe('PromptInput', () => {
  it('renders a form with a named textarea and a send button', () => {
    const { container } = render(<Example />);
    expect(container.querySelector('form')).toHaveAttribute('data-status', 'ready');
    expect(textbox().tagName).toBe('TEXTAREA');
    expect(textbox()).toHaveAttribute('rows', '1');
    expect(textbox()).toHaveAttribute('placeholder', 'Ask anything');
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toHaveAttribute('type', 'submit');
  });

  it('takes a label for the textarea', () => {
    render(
      <PromptInput.Root>
        <span id="label">Prompt</span>
        <PromptInput.Textarea aria-labelledby="label" />
      </PromptInput.Root>,
    );
    expect(screen.getByRole('textbox', { name: 'Prompt' })).not.toHaveAttribute('aria-label');
  });

  describe('keyboard', () => {
    it('submits the text on Enter', async () => {
      const onSubmit = vi.fn();
      const { user } = render(<Example onSubmit={onSubmit} />);
      await user.type(textbox(), 'Hello{Enter}');
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0]![0]).toEqual({ text: 'Hello' });
      expect(onSubmit.mock.calls[0]![1].type).toBe('submit');
      expect(textbox()).toHaveValue('Hello');
    });

    it('adds a line on Shift+Enter and does not submit', async () => {
      const onSubmit = vi.fn();
      const { user } = render(<Example onSubmit={onSubmit} />);
      await user.type(textbox(), 'One{Shift>}{Enter}{/Shift}Two');
      expect(onSubmit).not.toHaveBeenCalled();
      expect(textbox()).toHaveValue('One\nTwo');
    });

    it('does not submit while an input method composes', () => {
      const onSubmit = vi.fn();
      render(<Example onSubmit={onSubmit} />);
      fireEvent.change(textbox(), { target: { value: 'にほん' } });
      fireEvent.keyDown(textbox(), { key: 'Enter', isComposing: true });
      fireEvent.keyDown(textbox(), { key: 'Enter', keyCode: 229 });
      expect(onSubmit).not.toHaveBeenCalled();
      fireEvent.keyDown(textbox(), { key: 'Enter' });
      expect(onSubmit).toHaveBeenCalledWith({ text: 'にほん' }, expect.anything());
    });

    it('does not submit empty or blank text', async () => {
      const onSubmit = vi.fn();
      const { user } = render(<Example onSubmit={onSubmit} />);
      await user.type(textbox(), '{Enter}');
      await user.type(textbox(), '   {Enter}');
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSubmit).not.toHaveBeenCalled();
      expect(textbox()).toHaveValue('   ');
    });

    it('submits blank text when an attachment is present', async () => {
      const onSubmit = vi.fn();
      const { user } = render(<Example onSubmit={onSubmit} files={['report.pdf']} />);
      await user.type(textbox(), '{Enter}');
      expect(onSubmit).toHaveBeenCalledWith({ text: '' }, expect.anything());
    });

    it.each(['submitted', 'streaming'] as const)(
      'does not submit on Enter while %s',
      async (status) => {
        const onSubmit = vi.fn();
        const onStop = vi.fn();
        const { user } = render(<Example status={status} onSubmit={onSubmit} onStop={onStop} />);
        await user.type(textbox(), 'Next{Enter}');
        expect(onSubmit).not.toHaveBeenCalled();
        expect(onStop).not.toHaveBeenCalled();
      },
    );

    it('leaves Enter alone when a handler prevents it', async () => {
      const onSubmit = vi.fn();
      const { user } = render(
        <PromptInput.Root onSubmit={onSubmit}>
          <PromptInput.Textarea onKeyDown={(event) => event.preventDefault()} />
        </PromptInput.Root>,
      );
      await user.type(textbox(), 'x{Enter}');
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('submit button', () => {
    it('submits on a click', async () => {
      const onSubmit = vi.fn();
      const { user } = render(<Example onSubmit={onSubmit} />);
      await user.type(textbox(), 'Hi');
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSubmit).toHaveBeenCalledWith({ text: 'Hi' }, expect.anything());
    });

    it('follows the status of the root in its name', async () => {
      const { rerender } = render(<Example />);
      expect(screen.getByRole('button', { name: 'Send' })).not.toHaveAttribute('aria-disabled');
      rerender(<Example status="submitted" />);
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute(
          'aria-disabled',
          'true',
        ),
      );
      rerender(<Example status="streaming" />);
      expect(await screen.findByRole('button', { name: 'Stop' })).toBeInTheDocument();
      rerender(<Example status="error" />);
      expect(await screen.findByRole('button', { name: 'Send' })).toBeInTheDocument();
    });

    it('reads the status on its first render', () => {
      render(<Example status="streaming" />);
      expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument();
    });

    it('calls onStop and does not submit while streaming', async () => {
      const onSubmit = vi.fn();
      const onStop = vi.fn();
      const { user } = render(<Example status="streaming" onSubmit={onSubmit} onStop={onStop} />);
      await user.type(textbox(), 'Next');
      await user.click(screen.getByRole('button', { name: 'Stop' }));
      expect(onStop).toHaveBeenCalledTimes(1);
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('does nothing on a click while submitted', async () => {
      const onSubmit = vi.fn();
      const onStop = vi.fn();
      const { user } = render(<Example status="submitted" onSubmit={onSubmit} onStop={onStop} />);
      await user.type(textbox(), 'Next');
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSubmit).not.toHaveBeenCalled();
      expect(onStop).not.toHaveBeenCalled();
    });

    it('takes labels and icons', () => {
      render(
        <PromptInput.Root status="streaming">
          <PromptInput.Submit
            labels={{ send: 'Senden', stop: 'Anhalten' }}
            icons={{ stop: <svg data-testid="stop" /> }}
          />
        </PromptInput.Root>,
      );
      const stop = screen.getByRole('button', { name: 'Anhalten' });
      expect(stop).toContainElement(screen.getByTestId('stop'));
    });

    it('shows one icon per status through CSS', async () => {
      const css = await rules();
      render(<Example />);
      const icons = screen.getByRole('button', { name: 'Send' }).querySelectorAll('svg');
      expect(icons).toHaveLength(3);
      const [send, loading, stop] = [...icons].map((icon) => rulesFor(icon.parentElement!, css));
      expect(send).toMatch(/\[data-status="streaming"\][^{]*\{opacity:0/);
      expect(loading).toMatch(/\[data-status="submitted"\][^{]*\{opacity:1/);
      expect(stop).toMatch(/\[data-status="streaming"\][^{]*\{opacity:1/);
      expect(send).toMatch(/reduce\)[^{]*\{[^}]*transition-property:none/);
    });

    it('swaps the icons with no motion when animation is off', async () => {
      const { MatixProvider } = await import('@matixui/core');
      const css = await rules();
      render(
        <MatixProvider animate={false}>
          <Example />
        </MatixProvider>,
      );
      const icon = screen.getByRole('button', { name: 'Send' }).querySelector('svg')!;
      expect(rulesFor(icon.parentElement!, css)).not.toContain('transition-property');
    });
  });

  describe('controlled', () => {
    function Controlled({ onSubmit }: { onSubmit: (text: string) => void }) {
      const [value, setValue] = useState('');
      return (
        <PromptInput.Root
          onSubmit={({ text }) => {
            onSubmit(text);
            setValue('');
          }}
        >
          <PromptInput.Textarea value={value} onChange={(event) => setValue(event.target.value)} />
          <PromptInput.Submit />
        </PromptInput.Root>
      );
    }

    it('submits the controlled value, and the app clears it', async () => {
      const onSubmit = vi.fn();
      const { user } = render(<Controlled onSubmit={onSubmit} />);
      await user.type(textbox(), 'Plan a trip{Enter}');
      expect(onSubmit).toHaveBeenCalledWith('Plan a trip');
      expect(textbox()).toHaveValue('');
    });
  });

  describe('attachments', () => {
    it('opens the file picker and calls onFiles with the files', async () => {
      const onFiles = vi.fn();
      const { user, container } = render(<Example onFiles={onFiles} />);
      const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      expect(input).toHaveAttribute('accept', 'image/*,.pdf');
      expect(input).toHaveAttribute('multiple');
      expect(input).not.toBeVisible();
      const pick = vi.spyOn(input, 'click');
      await user.click(screen.getByRole('button', { name: 'Attach files' }));
      expect(pick).toHaveBeenCalled();

      const files = [
        new File(['a'], 'report.pdf', { type: 'application/pdf' }),
        new File(['b'], 'photo.png', { type: 'image/png' }),
      ];
      await user.upload(input, files);
      expect(onFiles).toHaveBeenCalledWith(files);
      expect(input).toHaveValue('');
    });

    it('takes a single-file picker', () => {
      const { container } = render(
        <PromptInput.Root>
          <PromptInput.AttachButton multiple={false} aria-label="Add image" />
        </PromptInput.Root>,
      );
      expect(screen.getByRole('button', { name: 'Add image' })).toBeInTheDocument();
      expect(container.querySelector('input[type="file"]')).not.toHaveAttribute('multiple');
    });

    it('calls onFiles with pasted files and keeps pasted text', () => {
      const onFiles = vi.fn();
      render(<Example onFiles={onFiles} />);
      const file = new File(['a'], 'shot.png', { type: 'image/png' });
      const withFile = fireEvent.paste(textbox(), { clipboardData: { files: [file] } });
      expect(onFiles).toHaveBeenCalledWith([file]);
      expect(withFile).toBe(false);
      const withText = fireEvent.paste(textbox(), { clipboardData: { files: [] } });
      expect(withText).toBe(true);
      expect(onFiles).toHaveBeenCalledTimes(1);
    });

    it('calls onFiles with dropped files and shows a drop state while files are over the box', () => {
      const onFiles = vi.fn();
      render(<Example onFiles={onFiles} />);
      const form = textbox().closest('form')!;
      const file = new File(['a'], 'notes.txt', { type: 'text/plain' });
      const dataTransfer = { types: ['Files'], files: [file], dropEffect: 'none' };
      expect(fireEvent.dragEnter(form, { dataTransfer })).toBe(false);
      expect(form).toHaveAttribute('data-dragging');
      fireEvent.dragEnter(textbox(), { dataTransfer });
      fireEvent.dragLeave(form, { dataTransfer });
      expect(form).toHaveAttribute('data-dragging');
      expect(fireEvent.dragOver(textbox(), { dataTransfer })).toBe(false);
      expect(dataTransfer.dropEffect).toBe('copy');
      fireEvent.dragLeave(textbox(), { dataTransfer });
      expect(form).not.toHaveAttribute('data-dragging');
      fireEvent.dragEnter(form, { dataTransfer });
      const dropped = fireEvent.drop(textbox(), { dataTransfer });
      expect(dropped).toBe(false);
      expect(onFiles).toHaveBeenCalledWith([file]);
      expect(form).not.toHaveAttribute('data-dragging');
    });

    it('leaves a drop of text, or a drop with no onFiles, to the browser', () => {
      const { rerender } = render(<Example onFiles={vi.fn()} />);
      const text = { types: ['text/plain'], files: [] };
      expect(fireEvent.dragOver(textbox(), { dataTransfer: text })).toBe(true);
      rerender(<Example />);
      const files = { types: ['Files'], files: [new File(['a'], 'a.txt')] };
      expect(fireEvent.dragEnter(textbox(), { dataTransfer: files })).toBe(true);
      expect(fireEvent.dragOver(textbox(), { dataTransfer: files })).toBe(true);
      expect(textbox().closest('form')).not.toHaveAttribute('data-dragging');
    });

    it('draws the drop state with tokens, and not under reduced motion', async () => {
      const css = await rules();
      render(<Example onFiles={vi.fn()} />);
      const zone = textbox().closest('form')!.lastElementChild!;
      expect(zone).toHaveAttribute('aria-hidden', 'true');
      const zoneCss = rulesFor(zone, css);
      expect(zoneCss).toMatch(/\[data-dragging\][^{]*\{opacity:1/);
      expect(zoneCss).toMatch(/reduce\)[^{]*\{[^}]*transition-duration:0s/);
      expect(zoneCss).toContain('border-style:dashed');
    });

    it('lists attachments with a named remove button', async () => {
      const onRemove = vi.fn();
      const { user } = render(<Example files={['report.pdf', 'photo.png']} onRemove={onRemove} />);
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      await user.click(screen.getByRole('button', { name: 'Remove report.pdf' }));
      expect(onRemove).toHaveBeenCalledWith('report.pdf');
    });

    it('moves focus to the next chip, then the textarea, after a remove', async () => {
      function Files() {
        const [files, setFiles] = useState(['a.txt', 'b.txt']);
        return (
          <Example
            files={files}
            onRemove={(name) => setFiles((list) => list.filter((f) => f !== name))}
          />
        );
      }
      const { user } = render(<Files />);
      await user.click(screen.getByRole('button', { name: 'Remove a.txt' }));
      expect(screen.getByRole('button', { name: 'Remove b.txt' })).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(textbox()).toHaveFocus();
      expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('shows a thumbnail or a type icon', () => {
      const { container } = render(
        <PromptInput.Attachments>
          <PromptInput.Attachment name="photo.png" preview="blob:photo" />
          <PromptInput.Attachment name="notes.md" icon={<svg data-testid="type" />} />
        </PromptInput.Attachments>,
      );
      const img = container.querySelector('img')!;
      expect(img).toHaveAttribute('src', 'blob:photo');
      expect(img).toHaveAttribute('alt', '');
      expect(screen.getByTestId('type').parentElement).toHaveAttribute('aria-hidden', 'true');
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('takes a label for the remove button', () => {
      render(
        <PromptInput.Attachment name="a.pdf" onRemove={() => {}} labels={{ remove: 'Delete' }} />,
      );
      expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });

    it('hides an empty attachment row', async () => {
      const css = await rules();
      render(<PromptInput.Attachments data-testid="row" />);
      expect(rulesFor(screen.getByTestId('row'), css)).toMatch(/:empty\{display:none/);
    });

    it('truncates a long file name and keeps it in a title', async () => {
      const css = await rules();
      render(<PromptInput.Attachment name="a-very-long-name.pdf" />);
      const name = screen.getByText('a-very-long-name.pdf');
      expect(name).toHaveAttribute('title', 'a-very-long-name.pdf');
      expect(rulesFor(name, css)).toContain('text-overflow:ellipsis');
    });
  });

  describe('focus', () => {
    it('focuses the textarea on a press in the empty area', () => {
      render(<Example />);
      const toolbar = screen.getByRole('button', { name: 'Send' }).parentElement!;
      const pressed = fireEvent.mouseDown(toolbar);
      expect(pressed).toBe(false);
      expect(textbox()).toHaveFocus();
    });

    it('leaves a press on a button alone', () => {
      render(<Example />);
      const attach = screen.getByRole('button', { name: 'Attach files' });
      expect(fireEvent.mouseDown(attach)).toBe(true);
      expect(textbox()).not.toHaveFocus();
    });

    it('draws the field ring only for the textarea', async () => {
      const css = rulesFor(render(<Example />).container.querySelector('form')!, await rules());
      expect(css).toMatch(/:has\(textarea:focus-visible\)\{box-shadow:/);
    });
  });

  it('does not focus a disabled textarea on a press in the empty area', () => {
    render(
      <PromptInput.Root>
        <PromptInput.Textarea disabled />
        <PromptInput.Toolbar data-testid="toolbar" />
      </PromptInput.Root>,
    );
    expect(textbox()).toBeDisabled();
    expect(fireEvent.mouseDown(screen.getByTestId('toolbar'))).toBe(true);
    expect(textbox()).not.toHaveFocus();
  });

  it('forwards a ref to the textarea', () => {
    const ref = { current: null as HTMLTextAreaElement | null };
    render(
      <PromptInput.Root>
        <PromptInput.Textarea ref={ref} />
      </PromptInput.Root>,
    );
    expect(ref.current).toBe(textbox());
  });

  it('passes sx and className through on every part', () => {
    // className is not in the public props; Base UI composition and stylex.props() still pass one.
    const cls = (className: string) => ({ className }) as unknown as Record<string, never>;
    const accent = stylex.props(probe.accent).className!;
    const { container } = render(
      <PromptInput.Root sx={probe.accent} {...cls('r')}>
        <PromptInput.Attachments sx={probe.accent} {...cls('as')}>
          <PromptInput.Attachment name="a" sx={probe.accent} {...cls('a')} />
        </PromptInput.Attachments>
        <PromptInput.Textarea sx={probe.accent} {...cls('t')} />
        <PromptInput.Toolbar sx={probe.accent} {...cls('tb')}>
          <PromptInput.Tools sx={probe.accent} {...cls('ts')}>
            <PromptInput.AttachButton sx={probe.accent} {...cls('ab')} />
          </PromptInput.Tools>
          <PromptInput.Submit sx={probe.accent} {...cls('s')} />
        </PromptInput.Toolbar>
      </PromptInput.Root>,
    );
    for (const name of ['r', 'as', 'a', 't', 'tb', 'ts', 'ab', 's']) {
      const element = container.querySelector(`.${name}`);
      expect(element, name).not.toBeNull();
      expect(element!.className, name).toContain(accent);
    }
  });

  it('has no axe violations', async () => {
    const { container } = render(<Example files={['report.pdf']} />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
