import './RecipeImage.css'

function RecipeImage({ imageBlob, title }) {
    return (
        <div className="RecipeImage">
            {imageBlob ? (
                <img src={imageBlob} alt={title} />
            ) : (
                <div className="ImagePlaceholder">
                    No image available
                </div>
            )}
        </div>
    );
}

export default RecipeImage;