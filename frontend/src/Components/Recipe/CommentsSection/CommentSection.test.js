import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import CommentsSection from './CommentsSection';
import { addComment } from './CommentSectionService';

describe('CommentsSection', () => {
  it('displays the section headings', () => {
    render(<CommentsSection comments={[]} />);

    expect(screen.getByRole('heading', { name: 'Comments' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Add Comment' })).toBeInTheDocument();
  });

  it('displays a message when there are no comments', () => {
    render(<CommentsSection comments={[]} />);

    expect(screen.getByText('No comments yet.')).toBeInTheDocument();
  });

  it.each([
    [
      [
        { comment_id: 1, account_username: 'HeadOfSpace', comment_text: 'Really tasty!' },
        { comment_id: 2, account_username: 'gavlaaa', comment_text: 'Easy to make!' },
      ],
    ],
    [[{ comment_id: 3, account_username: 'stevieboy', comment_text: 'Would recommend!' }]],
  ])('displays the supplied comments', (comments) => {
    render(<CommentsSection comments={comments} />);

    comments.forEach((comment) => {
      expect(screen.getByText(comment.account_username)).toBeInTheDocument();
      expect(screen.getByText(comment.comment_text)).toBeInTheDocument();
    });

    expect(screen.queryByText('No comments yet.')).not.toBeInTheDocument();
  });

  it('displays the comment input', () => {
    render(<CommentsSection comments={[]} />);

    expect(screen.getByPlaceholderText('Add your comment here...')).toBeInTheDocument();
  });

  it('disables the Post button when the comment is empty', () => {
    render(<CommentsSection comments={[]} />);

    expect(screen.getByRole('button', { name: 'Post' })).toBeDisabled();
  });

  it('disables the Post button when the comment contains only whitespace', () => {
    render(<CommentsSection comments={[]} />);

    fireEvent.change(screen.getByPlaceholderText('Add your comment here...'), {
      target: { value: '   ' },
    });

    expect(screen.getByRole('button', { name: 'Post' })).toBeDisabled();
  });

  it('enables the Post button when comment text is entered', () => {
    render(<CommentsSection comments={[]} />);

    fireEvent.change(screen.getByPlaceholderText('Add your comment here...'), {
      target: { value: 'Great recipe!' },
    });

    expect(screen.getByRole('button', { name: 'Post' })).toBeEnabled();
  });

  it('submits a comment using handleRecipeAction', async () => {
    const handleRecipeAction = vi.fn().mockResolvedValue(true);

    render(
      <CommentsSection
        comments={[]}
        handleRecipeAction={handleRecipeAction}
      />,
    );

    const input = screen.getByPlaceholderText('Add your comment here...');
    fireEvent.change(input, { target: { value: 'Great recipe!' } });

    fireEvent.click(screen.getByRole('button', { name: 'Post' }));

    expect(handleRecipeAction).toHaveBeenCalledOnce();
    expect(handleRecipeAction).toHaveBeenCalledWith(
      addComment,
      undefined,
      'Great recipe!',
    );

    await waitFor(() => {
      expect(input).toHaveValue('');
    });
  });

  it('does not clear the comment input when submission fails', async () => {
    const handleRecipeAction = vi.fn().mockResolvedValue(false);

    render(
      <CommentsSection
        comments={[]}
        handleRecipeAction={handleRecipeAction}
      />,
    );

    const input = screen.getByPlaceholderText('Add your comment here...');
    fireEvent.change(input, { target: { value: 'Great recipe!' } });

    fireEvent.click(screen.getByRole('button', { name: 'Post' }));

    await waitFor(() => {
      expect(input).toHaveValue('Great recipe!');
    });
  });
});