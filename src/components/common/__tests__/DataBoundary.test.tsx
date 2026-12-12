import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataBoundary from '../DataBoundary';

describe('DataBoundary', () => {
  it('renders loading status while any query is pending', () => {
    render(
      <DataBoundary queries={[{ isPending: true, isError: false, isFetching: false, refetch: jest.fn() }]}>
        <div>Loaded view</div>
      </DataBoundary>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Loaded view')).not.toBeInTheDocument();
  });

  it('renders alert and retries failed queries when retry is clicked', async () => {
    const refetch = jest.fn().mockResolvedValue(undefined);
    render(
      <DataBoundary queries={[{ isPending: false, isError: true, isFetching: false, refetch }]}>
        <div>Loaded view</div>
      </DataBoundary>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Loaded view')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('renders children when all queries succeed', () => {
    render(
      <DataBoundary queries={[{ isPending: false, isError: false, isFetching: false, refetch: jest.fn() }]}>
        <div>Loaded view</div>
      </DataBoundary>,
    );
    expect(screen.getByText('Loaded view')).toBeInTheDocument();
  });
});
