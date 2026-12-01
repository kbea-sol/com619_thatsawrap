import { callApi } from "../../../api/api";

export async function interactWithComment(comment_id, method_str, requestBody=null) {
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
        throw new Error(response.message || "Failed to process comment");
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