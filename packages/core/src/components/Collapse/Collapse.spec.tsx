import { createRef, useEffect, useState } from 'react';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Collapse } from './Collapse';
import { DURATION } from './styles';

const getToggle = () => screen.getByRole('button', { name: /Title/ });
const getHeader = () => getToggle().closest('h3')!.parentElement as HTMLElement;

describe('Collapse', () => {
  it('renders closed by default, with the disclosure semantics', () => {
    render(<Collapse title="Title">Body</Collapse>);
    const toggle = getToggle();

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle.closest('h3')).toBeInTheDocument();

    const region = document.getElementById(
      toggle.getAttribute('aria-controls')!,
    );
    expect(region).toHaveAttribute('role', 'region');
    expect(region).toHaveAttribute('aria-labelledby', toggle.id);
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
  });

  it('opens and closes on click, unmounting the content after the animation', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onOpenChange = jest.fn();
    render(
      <Collapse title="Title" onOpenChange={onOpenChange}>
        Body
      </Collapse>,
    );

    await user.click(getToggle());
    expect(getToggle()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Body')).toBeVisible();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    await user.click(getToggle());
    expect(getToggle()).toHaveAttribute('aria-expanded', 'false');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    // Still there while it slides shut.
    expect(screen.getByText('Body')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(DURATION);
    });
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('keeps the content mounted, with its state, while closing', async () => {
    const onMount = jest.fn();
    const Child = () => {
      useEffect(() => {
        onMount();
      }, []);
      return <input aria-label="Field" />;
    };
    const user = userEvent.setup();
    const { rerender } = render(
      <Collapse title="Title" open>
        <Child />
      </Collapse>,
    );
    await user.type(screen.getByLabelText('Field'), 'abc');

    // A close that does not come from a click, like a failed load.
    rerender(
      <Collapse title="Title" open={false}>
        <Child />
      </Collapse>,
    );
    expect(onMount).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Field')).toHaveValue('abc');
  });

  it('starts open with defaultOpen', () => {
    render(
      <Collapse title="Title" defaultOpen>
        Body
      </Collapse>,
    );
    expect(getToggle()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('follows open when controlled, reporting clicks without moving', async () => {
    const onOpenChange = jest.fn();
    const { rerender } = render(
      <Collapse title="Title" open={false} onOpenChange={onOpenChange}>
        Body
      </Collapse>,
    );

    await userEvent.click(getToggle());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(getToggle()).toHaveAttribute('aria-expanded', 'false');

    rerender(
      <Collapse title="Title" open onOpenChange={onOpenChange}>
        Body
      </Collapse>,
    );
    expect(getToggle()).toHaveAttribute('aria-expanded', 'true');
  });

  it('lets a parent keep only one open', async () => {
    const Accordion = () => {
      const [openId, setOpenId] = useState<string | null>('a');
      return (
        <>
          {['a', 'b'].map((id) => (
            <Collapse
              key={id}
              title={`Title ${id}`}
              open={openId === id}
              onOpenChange={(open) => setOpenId(open ? id : null)}>
              Body {id}
            </Collapse>
          ))}
        </>
      );
    };
    render(<Accordion />);

    await userEvent.click(screen.getByRole('button', { name: 'Title b' }));
    expect(screen.getByRole('button', { name: 'Title a' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Title b' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('toggles from the keyboard', async () => {
    const user = userEvent.setup();
    render(<Collapse title="Title">Body</Collapse>);

    await user.tab();
    expect(getToggle()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(getToggle()).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(getToggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders actions outside the toggle, so they do not toggle', async () => {
    const onEdit = jest.fn();
    render(
      <Collapse
        title="Title"
        actions={
          <button type="button" onClick={onEdit}>
            Edit
          </button>
        }>
        Body
      </Collapse>,
    );
    const edit = screen.getByRole('button', { name: 'Edit' });

    expect(getToggle()).not.toContainElement(edit);
    await userEvent.click(edit);
    expect(onEdit).toHaveBeenCalled();
    expect(getToggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('passes the header colour, icon size and state to an actions function', () => {
    const actions = jest.fn(() => <span>Action</span>);
    const { rerender } = render(
      <Collapse
        title="Title"
        size="small"
        open={false}
        headerColor="#0e4bc1"
        actions={actions}
      />,
    );
    // Closed: the header is white, so the colour is the dark default.
    expect(actions).toHaveBeenLastCalledWith({
      color: 'rgba(43, 45, 49, 1)',
      iconSize: 20,
      open: false,
    });

    rerender(
      <Collapse
        title="Title"
        size="small"
        open
        headerColor="#0e4bc1"
        actions={actions}
      />,
    );
    expect(actions).toHaveBeenLastCalledWith({
      color: 'rgba(255, 255, 255, 1)',
      iconSize: 20,
      open: true,
    });
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('keeps closed content mounted but inert with keepMounted', () => {
    render(
      <Collapse title="Title" keepMounted>
        <a href="#x">Link</a>
      </Collapse>,
    );
    const link = screen.getByText('Link');
    expect(link).toBeInTheDocument();
    expect(link.closest('[role="region"]')).toHaveAttribute('inert');
  });

  it('renders a kit icon by name or a node as is', () => {
    const { rerender } = render(<Collapse title="Title" icon="edit" />);
    expect(
      getToggle().querySelector('[data-collapse-icon] svg'),
    ).toBeInTheDocument();

    rerender(<Collapse title="Title" icon={<span data-testid="custom" />} />);
    expect(screen.getByTestId('custom')).toBeInTheDocument();
  });

  it('puts the chevron on the right of the header or before the title', () => {
    const { rerender } = render(<Collapse title="Title" />);
    expect(
      getToggle().querySelector('[data-collapse-chevron]'),
    ).not.toBeInTheDocument();
    expect(
      getHeader().lastElementChild!.hasAttribute('data-collapse-chevron'),
    ).toBe(true);

    rerender(<Collapse title="Title" arrowPosition="left" />);
    expect(
      getToggle().firstElementChild!.hasAttribute('data-collapse-chevron'),
    ).toBe(true);
  });

  it('uses the given heading level', () => {
    render(<Collapse title="Title" headingLevel={2} />);
    expect(screen.getByRole('heading', { level: 2 })).toContainElement(
      getToggle(),
    );
  });

  it('fills the open header with headerColor and keeps a closed one white', () => {
    const { rerender } = render(<Collapse title="Title" open={false} />);
    expect(getHeader()).toHaveStyle({
      background: 'rgba(255, 255, 255, 1)',
    });

    rerender(<Collapse title="Title" open />);
    expect(getHeader()).toHaveStyle({ background: 'rgb(244, 245, 249)' });

    rerender(<Collapse title="Title" open headerColor="#0E4BC1" />);
    expect(getHeader()).toHaveStyle({
      background: '#0E4BC1',
      color: 'rgba(255, 255, 255, 1)',
    });
  });

  it('judges a translucent headerColor as it shows on white', () => {
    // blue6 is 6% alpha: near-white on the card, so the text stays dark.
    render(<Collapse title="Title" open headerColor="blue6" />);
    expect(getHeader()).toHaveStyle({ color: 'rgba(43, 45, 49, 1)' });
  });

  it('forwards the ref and extra props to the card', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Collapse ref={ref} title="Title" data-testid="card" />);
    expect(screen.getByTestId('card')).toBe(ref.current);
  });
});
