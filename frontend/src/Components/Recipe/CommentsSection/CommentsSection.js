import './CommentsSection.css'
import Comment from '../Comment/Comment';

function CommentsSection({ comments }) {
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
                                <Comment commenter={comment.account_username} text={comment.comment_text} />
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
                />

                <button className="SubmitComment">
                    Post
                </button>
            </div>
        </section>
    );
}

export default CommentsSection;