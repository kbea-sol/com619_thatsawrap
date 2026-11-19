
import { useState } from 'react';
import { resizeImage } from '../../../utils/resizeImage';

function AvatarForm({ user, onSuccess, onCancel, onError, onAttempt }) {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(user.avatar || null);

    async function handleImageChange(event) {
        //clear previous error when image changes
        onAttempt();

        //target is an array, always grab idx 0
        const file = event.target.files[0];

        //failure, no file found
        if (!file) return;

        // Only allow image files
        if (!file.type.startsWith('image/')) {
            onError('Please select an image file');
            return;
        }

        try{
            //resize the image before processing. 300x300, quality 80%
            const resizedImg = await resizeImage(file, 300, 0.8);

            //store selected image
            setImage(resizedImg);

            //show preview
            setPreview(URL.createObjectURL(resizedImg));
        }
        catch(err){
            onError("Unable to process image");
        }
    }

    //handle image submission
    async function handleSubmit(event) {
        event.preventDefault();

        //clear previous error when submitting
        onAttempt();

        if (!image) {
            onError('Please select an image');
            return;
        }

        //api call here
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Update Profile Picture</h2>

            {preview && (
                <img
                    src={preview}
                    alt="Profile image preview"
                    className="profile-avatar"
                />
            )}
            {/*File select input. Only allow image types*/}
            <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
            />

            <button type="submit">Save Picture</button>
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}

export default AvatarForm;
