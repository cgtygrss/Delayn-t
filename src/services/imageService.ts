import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
    getStorageInstance,
    getAuthInstance,
    getConfiguredStorageBucket
} from '../config/firebase';
import { Alert } from 'react-native';

export const ImageService = {
    formatUploadError(error: unknown): string {
        const firebaseError = error as {
            code?: string;
            message?: string;
            status_?: number;
            customData?: { serverResponse?: string };
        };

        const parts: string[] = [];
        if (firebaseError.code) parts.push(`code=${firebaseError.code}`);
        if (typeof firebaseError.status_ === 'number') parts.push(`http=${firebaseError.status_}`);
        if (firebaseError.customData?.serverResponse) {
            parts.push(`serverResponse=${firebaseError.customData.serverResponse}`);
        }

        return parts.length > 0 ? ` (${parts.join(', ')})` : '';
    },

    /**
     * Prompts the user to pick an image from their library
     * @param aspect Ratio for cropping (e.g., [1, 1] for avatar, [16, 9] for banner)
     * @returns Local URI of the selected image or null if canceled/failed
     */
    async pickImage(aspect: [number, number] = [1, 1]): Promise<string | null> {
        try {
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (permissionResult.granted === false) {
                Alert.alert('Permission Required', 'Permission to access camera roll is required to upload photos!');
                return null;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect,
                quality: 0.7,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                return result.assets[0].uri;
            }

            return null;
        } catch (error) {
            console.error('Error picking image:', error);
            return null;
        }
    },

    /**
     * Uploads a local image URI to Firebase Storage
     * @param uri Local URI from ImagePicker
     * @param type 'avatar' or 'banner' 
     * @returns Download URL of the uploaded image
     */
    async uploadProfileImage(uri: string, type: 'avatar' | 'banner'): Promise<string | null> {
        try {
            const auth = getAuthInstance();
            const user = auth.currentUser;
            if (!user) {
                console.error('User must be logged in to upload images');
                return null;
            }

            const storage = getStorageInstance();
            // Generate a unique filename using timestamp to prevent caching issues
            const filename = `${type}_${Date.now()}.jpg`;
            const storageRef = ref(storage, `users/${user.uid}/${filename}`);

            // Convert URI to Blob
            const response = await fetch(uri);
            const blob = await response.blob();

            // Upload Blob to Firebase Storage
            await uploadBytes(storageRef, blob, {
                contentType: 'image/jpeg'
            });

            // Get download URL
            const downloadUrl = await getDownloadURL(storageRef);
            return downloadUrl;
        } catch (error) {
            const firebaseError = error as {
                code?: string;
                message?: string;
                status_?: number;
            };
            const details = ImageService.formatUploadError(error);
            const bucket = getConfiguredStorageBucket();
            const bucketInfo = bucket ? ` (bucket=${bucket})` : ' (bucket=unset)';

            if (firebaseError.code === 'storage/unknown' && firebaseError.status_ === 404) {
                console.error(
                    `Error uploading ${type} image: Firebase Storage bucket not found. ` +
                    'Enable Firebase Storage in the Firebase Console for this project and verify FIREBASE_STORAGE_BUCKET.' +
                    bucketInfo +
                    details,
                    error
                );
            } else {
                console.error(`Error uploading ${type} image:${details}`, error);
            }
            return null;
        }
    }
};

export default ImageService;
