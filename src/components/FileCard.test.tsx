import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FileCard } from './FileCard';
import type { File } from '../types';

function makeFile(overrides: Partial<File> = {}): File {
  return {
    id: 1,
    user_id: 1,
    name: 'clip.mp4',
    type: 'video',
    mime_type: 'video/mp4',
    original_path: '/x',
    size: 1024 * 1024,
    duration: 42.4,
    status: 'done',
    compressions_count: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('FileCard', () => {
  it('shows the file name, type and formatted size', () => {
    render(<FileCard file={makeFile()} />);
    expect(screen.getByText('clip.mp4')).toBeInTheDocument();
    expect(screen.getByText(/VIDEO/)).toBeInTheDocument();
    expect(screen.getByText(/1 MB/)).toBeInTheDocument();
  });

  it('renders the status badge text', () => {
    render(<FileCard file={makeFile({ status: 'processing' })} />);
    expect(screen.getByText(/processing/)).toBeInTheDocument();
  });

  it('pluralizes the compression count and rounds duration', () => {
    render(<FileCard file={makeFile({ compressions_count: 2, duration: 42.4 })} />);
    expect(screen.getByText(/2 compressions/)).toBeInTheDocument();
    expect(screen.getByText(/42s/)).toBeInTheDocument();
  });

  it('uses the singular form for a single compression', () => {
    render(<FileCard file={makeFile({ compressions_count: 1 })} />);
    expect(screen.getByText(/1 compression$/)).toBeInTheDocument();
  });

  it('calls onClick when the card is clicked', () => {
    const onClick = vi.fn();
    render(<FileCard file={makeFile()} onClick={onClick} />);
    fireEvent.click(screen.getByText('clip.mp4'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('calls onDelete without triggering onClick when the delete button is clicked', () => {
    const onClick = vi.fn();
    const onDelete = vi.fn();
    render(<FileCard file={makeFile()} onClick={onClick} onDelete={onDelete} />);

    fireEvent.click(screen.getByRole('button', { name: '🗑' }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('does not render a delete button when onDelete is omitted', () => {
    render(<FileCard file={makeFile()} />);
    expect(screen.queryByRole('button', { name: '🗑' })).not.toBeInTheDocument();
  });
});
