// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ToxicityBar } from './ToxicityBar';

describe('ToxicityBar (issue #10289)', () => {
  it('does not leak floating-point precision into the toxicity readout', () => {
    render(<ToxicityBar toxicity={40.05000000000004} maxtoxicity={7} />);
    const text = screen.getByText(/7/).textContent ?? '';
    expect(text).not.toContain('00000000004');
    expect(text).not.toContain('0500000000004');
  });

  it('renders integer values without trailing decimals', () => {
    render(<ToxicityBar toxicity={12} maxtoxicity={50} />);
    const text = screen.getByText(/50/).textContent ?? '';
    expect(text).toMatch(/^12\s*\/\s*50$/);
  });

  it('renders zero values cleanly', () => {
    render(<ToxicityBar toxicity={0} maxtoxicity={50} />);
    const text = screen.getByText(/50/).textContent ?? '';
    expect(text).toMatch(/^0\s*\/\s*50$/);
  });

  it('does not render NaN or Infinity when both values are zero', () => {
    render(<ToxicityBar toxicity={0} maxtoxicity={0} />);
    const nodes = screen.getAllByText(/0\s*\/\s*0/);
    expect(nodes.length).toBeGreaterThan(0);
    const text = nodes[0].textContent ?? '';
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('Infinity');
  });
});
