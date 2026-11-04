import './Comment.css'

function Comment({ commenter, text }) {
    return (
        <section className="Comment">
            <div className="CommenterName">
                <p>{commenter}</p>
            </div>

            <div className="CommentRow">
                <div className="CommentText">
                    <p>{text}</p>
                </div>
                <div className="CommentButtons">
                    <button>Edit</button>
                    <button>Delete</button>
                </div>
            </div>
        </section>
    );
}

export default Comment;