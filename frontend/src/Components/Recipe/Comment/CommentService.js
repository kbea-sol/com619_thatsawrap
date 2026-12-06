import { callApi } from "../../../api/api";


export async function interactWithComment(comment_id, method_str, requestBody = null) {
    console.log(`${method_str} /api/comments/${comment_id}`);

    const response = await callApi(`/api/comments/${comment_id}`, {
        method: method_str,
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        ...(requestBody && {
            body: JSON.stringify(requestBody)
        })
    });

    if (!response.success) {
        let errorMessage;

        switch (method_str) {
            case "DELETE":
                errorMessage = "Failed to delete comment:";
                break;
            case "PUT":
                errorMessage = "Failed to edit comment:";
                break;
            case "POST":
                errorMessage = "Failed to create comment:";
                break;
            default:
                errorMessage = "Failed to process comment:";
        }

        throw new Error(
            `${errorMessage} ${response.message || "Unknown error"}`
        );
    }

    return response;
}


export async function deleteComment(comment_id) {
    return await interactWithComment(
        comment_id,
        "DELETE"
    )
}

export async function editComment(comment_id, comment_text) {
    return await interactWithComment(
        comment_id,
        "PUT",
        { comment_text: comment_text }
    )
}