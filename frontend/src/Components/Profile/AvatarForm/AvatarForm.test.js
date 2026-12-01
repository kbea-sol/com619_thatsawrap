
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { test, expect, vi, beforeEach, afterEach } from 'vitest';

import AvatarForm from './AvatarForm';
import ProfileService from '../../../api/profile/ProfileService';
import { convertImage } from '../../../utils/convertImage';

// Mock ProfileService
vi.mock('../../../api/profile/ProfileService', () => ({
    default: {
        getAvatar: vi.fn(),
        updateAvatar: vi.fn(),
    },
}));

// Mock image conversion
vi.mock('../../../utils/convertImage', () => ({
    convertImage: vi.fn(),
}));

let mockOnSuccess;
let mockOnError;
let mockOnAttempt;
let mockOnCancel;

const mockUser = {
    user_id: 1,
    username: 'testuser',
};

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();

    mockOnSuccess = vi.fn();
    mockOnError = vi.fn();
    mockOnAttempt = vi.fn();
    mockOnCancel = vi.fn();

    ProfileService.getAvatar.mockRejectedValue(
        new Error('No avatar available')
    );

    ProfileService.updateAvatar.mockResolvedValue({
        detail: 'Avatar updated successfully',
    });

    convertImage.mockImplementation(async (file) => file);

    vi.spyOn(console, 'log').mockImplementation(() => {});
});

// Restore mocks after each test
afterEach(() => {
    vi.restoreAllMocks();
});

// Shared render helper
function renderAvatarForm(user = mockUser) {
    return render(
        <AvatarForm
            user={user}
            onSuccess={mockOnSuccess}
            onError={mockOnError}
            onAttempt={mockOnAttempt}
            onCancel={mockOnCancel}
        />
    );
}

// Shared image selection helper
function selectImage(file = new File(['avatar'], 'avatar.png', {
    type: 'image/png',
})) {
    fireEvent.change(
        document.querySelector('input[type="file"]'),
        {
            target: {
                files: [file],
            },
        }
    );
}

// INITIAL RENDERING

test('renders avatar form', () => {
    renderAvatarForm();

    expect(
        screen.getByRole('heading', {
            name: 'Update Profile Picture',
        })
    ).toBeInTheDocument();

    expect(
        screen.getByRole('button', {
            name: 'Save Picture',
        })
    ).toBeInTheDocument();

    expect(
        screen.getByRole('button', {
            name: 'Cancel',
        })
    ).toBeInTheDocument();
});

test('renders placeholder when no avatar is available', async () => {
    renderAvatarForm();

    expect(
        await screen.findByText('No profile picture')
    ).toBeInTheDocument();
});

// AVATAR LOADING

test('requests current avatar using user ID', async () => {
    renderAvatarForm();

    await waitFor(() => {
        expect(ProfileService.getAvatar).toHaveBeenCalledWith(1);
    });
});

test('displays existing avatar when loading succeeds', async () => {
    const mockBlob = new Blob(['avatar'], {
        type: 'image/png',
    });

    const mockUrl = 'blob:http://localhost/existing-avatar';

    const createObjectURL = vi
        .spyOn(URL, 'createObjectURL')
        .mockReturnValue(mockUrl);

    ProfileService.getAvatar.mockResolvedValue(mockBlob);

    renderAvatarForm();

    const avatar = await screen.findByRole('img', {
        name: 'Profile preview',
    });

    expect(avatar).toHaveAttribute('src', mockUrl);
    expect(createObjectURL).toHaveBeenCalledWith(mockBlob);
});

test('displays placeholder when avatar loading fails', async () => {
    renderAvatarForm();

    expect(
        await screen.findByText('No profile picture')
    ).toBeInTheDocument();
});

// IMAGE SELECTION

test('calls onAttempt when an image is selected', async () => {
    renderAvatarForm();

    selectImage();

    expect(mockOnAttempt).toHaveBeenCalledOnce();
});

test('converts selected image before storing it', async () => {
    const file = new File(['avatar'], 'avatar.png', {
        type: 'image/png',
    });

    renderAvatarForm();

    selectImage(file);

    await waitFor(() => {
        expect(convertImage).toHaveBeenCalledWith(
            file,
            300,
            0.8
        );
    });
});

test('creates preview when an image is selected', async () => {
    const file = new File(['avatar'], 'avatar.png', {
        type: 'image/png',
    });

    const mockUrl = 'blob:http://localhost/preview';

    vi.spyOn(URL, 'createObjectURL').mockReturnValue(mockUrl);

    renderAvatarForm();

    selectImage(file);

    const preview = await screen.findByRole('img', {
        name: 'Profile preview',
    });

    expect(preview).toHaveAttribute('src', mockUrl);
});

test('rejects files that are not images', async () => {
    const file = new File(['document'], 'document.txt', {
        type: 'text/plain',
    });

    renderAvatarForm();

    selectImage(file);

    expect(mockOnAttempt).toHaveBeenCalledOnce();

    expect(mockOnError).toHaveBeenCalledWith(
        'Please select an image file'
    );

    expect(convertImage).not.toHaveBeenCalled();
});

test('reports an error when image conversion fails', async () => {
    convertImage.mockRejectedValue(
        new Error('Conversion failed')
    );

    renderAvatarForm();

    selectImage();

    await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith(
            'Unable to process image'
        );
    });
});

// SUBMISSION VALIDATION

test('calls onAttempt when avatar update is submitted', async () => {
    renderAvatarForm();

    selectImage();

    await waitFor(() => {
        expect(convertImage).toHaveBeenCalled();
    });

    mockOnAttempt.mockClear();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Save Picture',
        })
    );

    expect(mockOnAttempt).toHaveBeenCalledOnce();
});

test('rejects submission when no image has been selected', () => {
    renderAvatarForm();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Save Picture',
        })
    );

    expect(mockOnAttempt).toHaveBeenCalledOnce();

    expect(mockOnError).toHaveBeenCalledWith(
        'Please select an image'
    );

    expect(ProfileService.updateAvatar).not.toHaveBeenCalled();

    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// AVATAR UPDATE

test('successfully uploads avatar and invokes onSuccess', async () => {
    const file = new File(['avatar'], 'avatar.png', {
        type: 'image/png',
    });

    renderAvatarForm();

    selectImage(file);

    await waitFor(() => {
        expect(convertImage).toHaveBeenCalled();
    });

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Save Picture',
        })
    );

    await waitFor(() => {
        expect(ProfileService.updateAvatar).toHaveBeenCalledWith(file);

        expect(mockOnSuccess).toHaveBeenCalledOnce();
    });

    expect(mockOnError).not.toHaveBeenCalled();
});

test('propagates avatar update errors through onError', async () => {
    ProfileService.updateAvatar.mockRejectedValue(
        new Error('Avatar upload failed')
    );

    renderAvatarForm();

    selectImage();

    await waitFor(() => {
        expect(convertImage).toHaveBeenCalled();
    });

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Save Picture',
        })
    );

    await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith(
            'Avatar upload failed'
        );
    });

    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// CANCEL

test('calls onCancel when cancel button is clicked', () => {
    renderAvatarForm();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Cancel',
        })
    );

    expect(mockOnCancel).toHaveBeenCalledOnce();
});

// LOADING

test('disables buttons while avatar upload is processing', async () => {
    let resolveUpload;

    ProfileService.updateAvatar.mockImplementation(
        () => new Promise((resolve) => {
            resolveUpload = resolve;
        })
    );

    renderAvatarForm();

    selectImage();

    await waitFor(() => {
        expect(convertImage).toHaveBeenCalled();
    });

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Save Picture',
        })
    );

    const uploadButton = await screen.findByRole('button', {
        name: 'Uploading...',
    });

    const cancelButton = screen.getByRole('button', {
        name: 'Cancel',
    });

    expect(uploadButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();

    await act(async () => {
        resolveUpload({
            detail: 'Avatar updated successfully',
        });
    });

    await waitFor(() => {
        expect(
            screen.getByRole('button', {
                name: 'Save Picture',
            })
        ).not.toBeDisabled();
    });

    expect(mockOnSuccess).toHaveBeenCalledOnce();
});

// DEFAULT CALLBACKS

test('renders without optional callbacks', async () => {
    render(<AvatarForm user={mockUser} />);

    expect(
        screen.getByRole('heading', {
            name: 'Update Profile Picture',
        })
    ).toBeInTheDocument();

    expect(
        await screen.findByText('No profile picture')
    ).toBeInTheDocument();
});

test('handles image selection without optional callbacks', async () => {
    render(<AvatarForm user={mockUser} />);

    selectImage();

    await waitFor(() => {
        expect(convertImage).toHaveBeenCalled();
    });
});

test('handles validation errors without an onError callback', () => {
    render(<AvatarForm user={mockUser} />);

    const file = new File(['document'], 'document.txt', {
        type: 'text/plain',
    });

    selectImage(file);

    expect(convertImage).not.toHaveBeenCalled();
});

test('handles submission without optional callbacks', async () => {
    render(<AvatarForm user={mockUser} />);

    selectImage();

    await waitFor(() => {
        expect(convertImage).toHaveBeenCalled();
    });

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Save Picture',
        })
    );

    await waitFor(() => {
        expect(ProfileService.updateAvatar).toHaveBeenCalledOnce();
    });
});

test('handles cancellation without an onCancel callback', () => {
    render(<AvatarForm user={mockUser} />);

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Cancel',
        })
    );

    expect(
        screen.getByRole('button', {
            name: 'Cancel',
        })
    ).toBeInTheDocument();
});
