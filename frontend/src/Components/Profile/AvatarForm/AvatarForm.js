
import { useState } from 'react';
import { convertImage } from '../../../utils/convertImage';
import './AvatarForm.css'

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
            //also, make it a JPEG so that we can retrieve easier later.
            const resizedImg = await convertImage(file, 300, 0.8);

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
        <div className="profile-form-layout">
            <form className="profile-form" onSubmit={handleSubmit}>
                <h2>Update Profile Picture</h2>

                <div className="profile-image-layout">
                    {preview && (
                        <img
                            src={preview}
                            alt="Profile image preview"
                            className="profile-image"
                        />
                    )}
                    {/*File select input. Only allow image types*/}
                    <input 
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                </div>

                <div className="profile-actions">
                    <button type="submit" className="submit">Save Picture</button>
                    <button type="button" className="submit" onClick={onCancel}>
                        Cancel
                    </button>
                </div>

            </form>
        </div>
        
    );
}

export default AvatarForm;

