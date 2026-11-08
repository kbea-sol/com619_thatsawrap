import './Comment.css';

function Comment({ user, commenter, text }) {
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
            <button>Edit</button>
            <button>Delete</button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Comment;
