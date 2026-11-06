// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

afterEach(cleanup);
beforeEach(() => window.localStorage.clear());

describe('Honda showroom visitor flow', () => {
  it('carries a selected Prologue from the gallery to configuration and VIP delivery', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Gallery & Turntable' }));
    await user.click(screen.getByRole('button', { name: 'Prologue EV Lab' }));
    await user.click(screen.getByRole('button', { name: 'Configure in Studio' }));
    const selected = screen.getByRole('button', { name: 'Honda Prologue EV' });
    expect(selected.className).toContain('bg-red-600');
    await user.click(screen.getByRole('button', { name: 'Stage in VIP Reveal' }));
    expect(screen.getByDisplayValue('Honda Prologue EV')).toBeTruthy();
  });

  it('saves a vehicle build locally rather than claiming a HondaLink sync', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Gallery & Turntable' }));
    await user.click(screen.getByRole('button', { name: 'Prologue EV Lab' }));
    await user.click(screen.getByRole('button', { name: 'Configure in Studio' }));
    await user.click(screen.getByRole('button', { name: 'Save Build' }));
    expect(screen.getByText(/saved on this device/i)).toBeTruthy();
    const raw = window.localStorage.getItem('honda-showroom:builds');
    expect(raw).not.toBeNull();
    const builds = JSON.parse(raw!);
    expect(builds[0].modelId).toBe('prologue-ev');
  });

  it('offers an actual GLB-based viewer clearly labeled as generic demo geometry', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Gallery & Turntable' }));
    await user.click(screen.getByRole('button', { name: 'Explore 3D Concept' }));
    expect(await screen.findByText(/generic concept model.*not an official honda asset/i)).toBeTruthy();
  });

  it('provides accessible small-screen navigation without relying on desktop tabs', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Showroom section' }), 'service');
    expect(screen.getByRole('heading', { name: /Express Service & Maintenance Center/i })).toBeTruthy();
  });

  it('never confirms a real appointment when there is no booking service', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole('button', { name: 'Schedule Visit' })[0]);
    await user.type(screen.getByLabelText(/Full Name/i), 'Demo Customer');
    await user.type(screen.getByLabelText(/Email/i), 'demo@example.test');
    await user.type(screen.getByLabelText(/Mobile Phone/i), '5550101234');
    await user.click(screen.getByRole('button', { name: /Confirm VIP Experience Reservation|Preview Demo Visit Request/i }));
    expect(screen.getByText(/no appointment (has been )?booked/i)).toBeTruthy();
    expect(screen.queryByText('Reservation Confirmed')).toBeNull();
  });
});
