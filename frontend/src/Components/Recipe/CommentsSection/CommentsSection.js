import './CommentsSection.css';
import Comment from '../Comment/Comment';
import { useState } from 'react';
import { addComment } from './CommentSectionService';

function CommentsSection({ user, comments, handleRecipeAction }) {
  const [commentText, setCommentText] = useState('');

  return (
    <section className="CommentsSection">
      <div className="CommentsSectionHeading">
        <h2>Comments</h2>
      </div>

      <div className="CommentsDisplayBox">
        {comments.length > 0 ? (
          <ul>
            {comments.map((comment) => (
              <li key={comment.comment_id}>
                <Comment
                  id={comment.comment_id}
                  user={user}
                  commenter={comment.account_username}
                  text={comment.comment_text}
                  handleRecipeAction={handleRecipeAction}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p>No comments yet.</p>
        )}
      </div>
      <div className="CommentsSectionHeading">
        <h2>Add Comment</h2>
      </div>
      <div className="CommentInput">
        <textarea
          placeholder="Add your comment here..."
          rows={4}
          value={commentText}
          onChange={(event) => setCommentText(event.target.value)}
        />

        <button
          className="SubmitComment"
          onClick={async () => {
            const success = await handleRecipeAction(addComment, undefined, commentText);

            if (success) {
              setCommentText('');
            }
          }}
          disabled={!commentText.trim()}
        >
          Post
        </button>
      </div>
    </section>
  );
}

export default CommentsSection;
