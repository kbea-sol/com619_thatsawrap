import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Comment from './Comment';
import { deleteComment } from './CommentService';

describe('Comment', () => {
  it.each([
    ['Aidan', 'Really tasty!'],
    ['Kathryn', 'Easy to make!'],
    ['John', 'Would recommend!'],
  ])('displays comment from %s with text "%s"', (commenter, text) => {
    render(<Comment commenter={commenter} text={text} />);

    expect(screen.getByText(commenter)).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('displays Edit and Delete buttons when the comment belongs to the user', () => {
    const user = { username: 'Aidan' };

    render(
      <Comment
        id={1}
        user={user}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('does not display Edit and Delete buttons when the comment belongs to another user', () => {
    const user = { username: 'Aidan' };

    render(
      <Comment
        id={1}
        user={user}
        commenter="Kathryn"
        text="Great recipe!"
        handleRecipeAction={vi.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('does not display Edit and Delete buttons when there is no logged-in user', () => {
    render(
      <Comment
        id={1}
        user={null}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={vi.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('calls handleRecipeAction with deleteComment and comment id when Delete is clicked', () => {
    const handleRecipeAction = vi.fn();

    render(
      <Comment
        id={5}
        user={{ username: 'Aidan' }}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={handleRecipeAction}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(handleRecipeAction).toHaveBeenCalledOnce();
    expect(handleRecipeAction).toHaveBeenCalledWith(deleteComment, 5);
  });
});