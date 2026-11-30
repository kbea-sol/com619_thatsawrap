
import { useState, useEffect } from 'react';
import { convertImage } from '../../../utils/convertImage';
import ProfileService from '../../../api/profile/ProfileService';
import './AvatarForm.css'

function AvatarForm({ 
    user, 
    onSuccess = () => {},
    onCancel = () => {},
    onAttempt = () => {},
    onError = () => {}
}) {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    //load current avatar if it exists
    useEffect(() => {
        let previewUrl;
        
        async function loadAvatar() {
            
            try {
                const avatar = await ProfileService.getAvatar(user.user_id);

                console.log('Retrieved avatar:', avatar);
                console.log('Is Blob:', avatar instanceof Blob);
                console.log('Blob size:', avatar.size);
                console.log('Blob type:', avatar.type);
                
                previewUrl = URL.createObjectURL(avatar);
                setPreview(previewUrl);
            } catch (err) {
                console.log(`Exception: ${err}`)
                setPreview(null);
            }
        }

        loadAvatar();

        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [user.user_id]);

    //cleanup on change
    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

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
            console.log(`Exception: ${err}`)
            onError("Unable to process image");
        }
    }

    //handle image submission
    async function handleSubmit(event) {
        event.preventDefault();

        //exit if loading in progress from previous attempt
        if(loading) return

        //clear previous error when submitting
        onAttempt();

        //invalid image
        if (!image) {
            onError('Please select an image');
            return;
        }

        //and enable loading
        setLoading(true)
        
        //upload the new profile picture
        try {
            await ProfileService.updateAvatar(image);
            onSuccess();
        } catch (err) {
            console.log(`Exception: ${err}`)
            onError(err.message || 'Unable to update avatar');
        }
        //disable loading state regardless of result
        finally{
            setLoading(false)
        }
    }

    return (
        <div className="profile-form-layout">
            <form className="profile-form" onSubmit={handleSubmit}>

                <h2>Update Profile Picture</h2>

                <div className="profile-form-fields">

                    <div className="avatar-preview">
                        {preview ? (
                            <img
                                alt="Profile preview"
                                src={preview}
                                className="avatar-preview-image"
                            />
                        ) : (
                            <div className="avatar-preview-placeholder">
                                No profile picture
                            </div>
                        )}
                    </div>

                    <div className="avatar-file-input">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                    </div>

                </div>

                <div className="profile-actions">
                    <button
                        type="submit"
                        className="submit"
                        disabled={loading}
                    >
                        {loading ? 'Uploading...' : 'Save Picture'}
                    </button>

                    <button
                        type="button"
                        className="submit"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
}

export default AvatarForm;

