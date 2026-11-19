//ripped, assuming this works fine. Will crop longer images to the correct size. (Square)
export function resizeImage(file, size = 300, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const objectUrl = URL.createObjectURL(file);

        image.onload = () => {
            URL.revokeObjectURL(objectUrl);

            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;

            const context = canvas.getContext('2d');

            // Calculate square crop dimensions
            const cropSize = Math.min(image.width, image.height);

            const sourceX = (image.width - cropSize) / 2;
            const sourceY = (image.height - cropSize) / 2;

            // Draw a centred square crop
            context.drawImage(
                image,
                sourceX,
                sourceY,
                cropSize,
                cropSize,
                0,
                0,
                size,
                size
            );

            canvas.toBlob(blob => {
                if (!blob) {
                    reject(new Error('Image resizing failed'));
                    return;
                }

                resolve(new File(
                    [blob],
                    'avatar.jpg',
                    {
                        type: 'image/jpeg',
                        lastModified: Date.now()
                    }
                ));
            }, 'image/jpeg', quality);
        };

        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Unable to load image'));
        };

        image.src = objectUrl;
    });
}
