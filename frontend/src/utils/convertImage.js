//ripped, assuming this works fine. Will crop longer images to the correct size. (Square)
//also turns images to JPEG format for normalisation
export function convertImage(file, maxDimension, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (event) => {
            const img = new Image();

            img.onload = () => {
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(img.width, img.height)
                );

                const canvas = document.createElement('canvas');

                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);

                const context = canvas.getContext('2d');

                context.drawImage(
                    img,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            reject(new Error('Image conversion failed'));
                            return;
                        }

                        resolve(new File(
                            [blob],
                            'image.jpg',
                            { type: 'image/jpeg' }
                        ));
                    },
                    'image/jpeg',
                    quality
                );
            };

            img.onerror = () => reject(new Error('Invalid image'));

            img.src = event.target.result;
        };

        reader.onerror = () => reject(new Error('Unable to read image'));

        reader.readAsDataURL(file);
    });
}