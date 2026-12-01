import './Comment.css';
import { useState } from 'react';
import { deleteComment, editComment } from './CommentService';

function Comment({ id, user, commenter, text, handleRecipeAction }) {
    const [showEditPopup, setShowEditPopup] = useState(false);
    const [editedText, setEditedText] = useState(text);
    const [loading, setLoading] = useState(false);

    async function handleSave() {
        if (!editedText.trim() || loading) return;

        setLoading(true);

        try {
            const success = await handleRecipeAction(editComment, id, editedText);

            if (success) {
                setShowEditPopup(false);
            }
        } finally {
            setLoading(false);
        }
    }

    function handleEdit() {
        setEditedText(text);
        setShowEditPopup(true);
    }

    return (
        <section className="Comment">
            <div className="CommenterName">
                <p>{commenter}</p>
            </div>

            <div className="CommentRow">
                <div className="CommentText">
                    <p>{text}</p>
                </div>

                {user && user.username === commenter && (
                    <div className="CommentButtons">
                        <button onClick={handleEdit}>Edit</button>
                        <button onClick={() => handleRecipeAction(deleteComment, id)}>
                            Delete
                        </button>
                    </div>
                )}
            </div>

            {showEditPopup && (
                <div className="EditCommentOverlay">
                    <div className="EditCommentPopup">
                        <h3>Edit comment</h3>

                        <textarea
                            value={editedText}
                            onChange={(e) => setEditedText(e.target.value)}
                        />

                        <div className="EditCommentButtons">
                            <button onClick={handleSave}>Save</button>
                            <button onClick={() => setShowEditPopup(false)}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default Comment;