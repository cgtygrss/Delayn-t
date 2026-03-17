import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getStorageInstance, getAuthInstance } from '../config/firebase';
import { Alert } from 'react-native';

export const ImageService = {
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
            await uploadBytes(storageRef, blob);

            // Get download URL
            const downloadUrl = await getDownloadURL(storageRef);
            return downloadUrl;
        } catch (error) {
            console.error(`Error uploading ${type} image:`, error);
            return null;
        }
    }
};

export default ImageService;
