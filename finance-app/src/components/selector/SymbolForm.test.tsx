import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { COMPANIES } from '../../config/companies';
import { SymbolForm } from './SymbolForm';

function setup(active = false) {
  const onSubmit = vi.fn();
  const onClear = vi.fn();
  render(<SymbolForm suggestions={COMPANIES} active={active} onSubmit={onSubmit} onClear={onClear} />);
  return { onSubmit, onClear, input: screen.getByLabelText('Compare another company with IBM') };
}

describe('SymbolForm', () => {
  it('submits a trimmed, uppercased ticker', async () => {
    const { onSubmit, input } = setup();
    await userEvent.type(input, '  aapl ');
    await userEvent.click(screen.getByRole('button', { name: 'Show chart' }));
    expect(onSubmit).toHaveBeenCalledWith('AAPL');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('asks for a ticker when the input is empty and does not submit', async () => {
    const { onSubmit } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Show chart' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a ticker symbol');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('explains a malformed ticker and does not submit', async () => {
    const { onSubmit, input } = setup();
    await userEvent.type(input, 'IBM MSFT');
    await userEvent.click(screen.getByRole('button', { name: 'Show chart' }));
    expect(screen.getByRole('alert')).toHaveTextContent('"IBM MSFT" is not a valid ticker symbol');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('clears the error after a valid submit', async () => {
    const { input } = setup();
    await userEvent.type(input, '!!');
    await userEvent.click(screen.getByRole('button', { name: 'Show chart' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await userEvent.clear(input);
    await userEvent.type(input, 'msft');
    await userEvent.click(screen.getByRole('button', { name: 'Show chart' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows Clear only while a company is selected and resets the input', async () => {
    const { onClear, input } = setup(true);
    await userEvent.type(input, 'msft');
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onClear).toHaveBeenCalledOnce();
    expect(input).toHaveValue('');
  });

  it('hides Clear when nothing is selected', () => {
    setup(false);
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });
});
