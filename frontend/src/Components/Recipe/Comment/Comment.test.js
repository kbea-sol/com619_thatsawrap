import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Comment from './Comment';
import { deleteComment, editComment } from './CommentService';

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

  it('opens the edit popup when Edit is clicked', () => {
  render(
    <Comment
      id={1}
      user={{ username: 'Aidan' }}
      commenter="Aidan"
      text="Great recipe!"
      handleRecipeAction={vi.fn()}
    />,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

  expect(screen.getByRole('heading', { name: 'Edit comment' }))
    .toBeInTheDocument();

  expect(screen.getByRole('textbox')).toHaveValue('Great recipe!');
  });

  it('resets the edited text when reopening the edit popup', () => {
    render(
      <Comment
        id={1}
        user={{ username: 'Aidan' }}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Changed comment' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    expect(screen.getByRole('textbox')).toHaveValue('Great recipe!');
  });

  it('closes the edit popup when Cancel is clicked', () => {
    render(
      <Comment
        id={1}
        user={{ username: 'Aidan' }}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('heading', { name: 'Edit comment' }),
    ).not.toBeInTheDocument();
  });

  it('does not save an empty comment', async () => {
    const handleRecipeAction = vi.fn();

    render(
      <Comment
        id={1}
        user={{ username: 'Aidan' }}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={handleRecipeAction}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '   ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(handleRecipeAction).not.toHaveBeenCalled();

    expect(
      screen.getByRole('heading', { name: 'Edit comment' }),
    ).toBeInTheDocument();
  });

  it('saves an edited comment and closes the popup on success', async () => {
    const handleRecipeAction = vi.fn().mockResolvedValue(true);

    render(
      <Comment
        id={5}
        user={{ username: 'Aidan' }}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={handleRecipeAction}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Updated comment!' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(handleRecipeAction).toHaveBeenCalledWith(
        editComment,
        5,
        'Updated comment!',
      );
    });

    expect(
      screen.queryByRole('heading', { name: 'Edit comment' }),
    ).not.toBeInTheDocument();
  });

  it('keeps the edit popup open when saving fails', async () => {
    const handleRecipeAction = vi.fn().mockResolvedValue(false);

    render(
      <Comment
        id={5}
        user={{ username: 'Aidan' }}
        commenter="Aidan"
        text="Great recipe!"
        handleRecipeAction={handleRecipeAction}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Updated comment!' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(handleRecipeAction).toHaveBeenCalledWith(
        editComment,
        5,
        'Updated comment!',
      );
    });

    expect(
      screen.getByRole('heading', { name: 'Edit comment' }),
  
    ).toBeInTheDocument();
  });

});
