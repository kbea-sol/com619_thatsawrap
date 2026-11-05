import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import CommentsSection from './CommentsSection';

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
                { comment_id: 1, account_username: "HeadOfSpace", comment_text: 'Really tasty!' },
                { comment_id: 2, account_username: "gavlaaa", comment_text: 'Easy to make!' }
            ]
        ],
        [
            [
                { comment_id: 3, account_username: "stevieboy", comment_text: 'Would recommend!' }
            ]
        ]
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
});