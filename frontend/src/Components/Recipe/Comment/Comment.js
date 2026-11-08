import './Comment.css';
import { deleteComment } from './CommentService';

function Comment({ id, user, commenter, text, handleRecipeAction }) {
  return (
    <section className="Comment">
      <div className="CommenterName">
        <p>{commenter}</p>
      </div>

      <div className="CommentRow">
        <div className="CommentText">
          <p>{text}</p>
        </div>
        { user && user.username == commenter && (
          <div className="CommentButtons">
            <button>
              Edit
            </button>
            <button onClick = {() => handleRecipeAction(deleteComment, id)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Comment;
