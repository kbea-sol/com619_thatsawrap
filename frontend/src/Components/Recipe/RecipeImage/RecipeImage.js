import './RecipeImage.css'

function RecipeImage({ imageBlob, title }) {
    return (
        <div className="RecipeImage">
            {imageBlob ? (
                <img src={`data:image/jpeg;base64,${imageBlob}`} alt={title} />
            ) : (
                <div className="ImagePlaceholder">
                    No image available
                </div>
            )}
        </div>
    );
}

export default RecipeImage;