import './Comments.css'

function Comments({ comments }) {
    return (
        <section className="Comments">
            <h2>Comments</h2>

            {comments.length > 0 ? (
                <ul>
                    {comments.map((comment) => (
                        <li key={comment.comment_id}>
                            <p>{comment.account_id}</p>
                            <p>{comment.comment_text}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No comments yet.</p>
            )}
        </section>
    );
}

export default Comments;