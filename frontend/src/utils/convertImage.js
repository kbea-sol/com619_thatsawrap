//ripped, assuming this works fine. Will crop longer images to the correct size. (Square)
//also turns images to JPEG format for normalisation


function convertToJpeg(img, maxDimension, quality) {
    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));

    const canvas = document.createElement('canvas');
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;

    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (!blob) return reject(new Error('Image conversion failed'));

            resolve(new File([blob], 'image.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', quality);
    });
}

export function convertImage(file, maxDimension, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = async () => {
            const img = new Image();

            img.onload = async () => {
                try {
                    resolve(await convertToJpeg(img, maxDimension, quality));
                } catch (err) {
                    reject(err);
                }
            };

            img.onerror = () => reject(new Error('Invalid image'));
            img.src = reader.result;
        };

        reader.onerror = () => reject(new Error('Unable to read image'));
        reader.readAsDataURL(file);
    });
}

