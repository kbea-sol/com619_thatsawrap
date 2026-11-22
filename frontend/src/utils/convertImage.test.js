import { convertImage } from './convertImage';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';

let mockImage;
let mockCanvas;
let mockContext;
let mockReader;
let mockBlob;

// Mock FileReader
class MockFileReader {
    readAsDataURL(file) {
        this.file = file;
        this.result = 'data:image/png;base64,test';
        this.onload?.({ target: { result: this.result } });
    }
}

// Mock Image
class MockImage {
    constructor() {
        this.width = 1000;
        this.height = 500;
    }

    set src(value) {
        this._src = value;

        if (this.shouldFail) {
            this.onerror?.();
        } else {
            this.onload?.();
        }
    }

    get src() {
        return this._src;
    }
}

beforeEach(() => {
    vi.stubGlobal('FileReader', MockFileReader);
    vi.stubGlobal('Image', MockImage);

    mockContext = {
        drawImage: vi.fn(),
    };

    mockBlob = new Blob(['converted image'], {
        type: 'image/jpeg',
    });

    mockCanvas = {
        width: 0,
        height: 0,
        getContext: vi.fn(() => mockContext),
        toBlob: vi.fn((callback) => callback(mockBlob)),
    };

    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
            return mockCanvas;
        }

        return document.createElement(tag);
    });
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

// BASIC CONVERSION

test('converts image into JPEG file', async () => {
    const file = new File(['original'], 'original.png', {
        type: 'image/png',
    });

    const result = await convertImage(file, 500);

    expect(result).toBeInstanceOf(File);
    expect(result.name).toBe('image.jpg');
    expect(result.type).toBe('image/jpeg');
});

// RESIZING

test('resizes image to maximum dimension', async () => {
    const file = new File(['original'], 'original.png');

    await convertImage(file, 500);

    expect(mockCanvas.width).toBe(500);
    expect(mockCanvas.height).toBe(250);
});

test('does not enlarge images smaller than maximum dimension', async () => {
    const file = new File(['original'], 'original.png');

    class SmallImage extends MockImage {
        constructor() {
            super();
            this.width = 200;
            this.height = 100;
        }
    }

    vi.stubGlobal('Image', SmallImage);

    await convertImage(file, 500);

    expect(mockCanvas.width).toBe(200);
    expect(mockCanvas.height).toBe(100);
});

test('maintains aspect ratio when resizing portrait images', async () => {
    const file = new File(['original'], 'original.png');

    class PortraitImage extends MockImage {
        constructor() {
            super();
            this.width = 500;
            this.height = 1000;
        }
    }

    vi.stubGlobal('Image', PortraitImage);

    await convertImage(file, 400);

    expect(mockCanvas.width).toBe(200);
    expect(mockCanvas.height).toBe(400);
});

// CANVAS

test('draws image onto canvas', async () => {
    const file = new File(['original'], 'original.png');

    await convertImage(file, 500);

    expect(mockContext.drawImage).toHaveBeenCalledOnce();
});

test('converts canvas to JPEG using specified quality', async () => {
    const file = new File(['original'], 'original.png');

    await convertImage(file, 500, 0.6);

    expect(mockCanvas.toBlob).toHaveBeenCalledWith(
        expect.any(Function),
        'image/jpeg',
        0.6
    );
});

// ERROR HANDLING

test('rejects when image is invalid', async () => {
    class InvalidImage extends MockImage {
        set src(value) {
            this.onerror?.();
        }
    }

    vi.stubGlobal('Image', InvalidImage);

    const file = new File(['invalid'], 'invalid.png');

    await expect(
        convertImage(file, 500)
    ).rejects.toThrow('Invalid image');
});

test('rejects when canvas conversion fails', async () => {
    mockCanvas.toBlob.mockImplementation((callback) => {
        callback(null);
    });

    const file = new File(['original'], 'original.png');

    await expect(
        convertImage(file, 500)
    ).rejects.toThrow('Image conversion failed');
});

test('rejects when file cannot be read', async () => {
    class FailedReader {
        readAsDataURL() {
            this.onerror?.();
        }
    }

    vi.stubGlobal('FileReader', FailedReader);

    const file = new File(['original'], 'original.png');

    await expect(
        convertImage(file, 500)
    ).rejects.toThrow('Unable to read image');
});