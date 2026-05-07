import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { uploadService } from '@/lib/services';
import { colors, radii, spacing, fontSize } from '@/lib/theme';
import ImageZoomModal from './ImageZoomModal';

interface ProductImagePickerProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export default function ProductImagePicker({
  images,
  onChange,
}: ProductImagePickerProps) {
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [zoomUri, setZoomUri] = useState<string | null>(null);

  const pickAndUpload = async () => {
    // SDK 54: requestMediaLibraryPermissionsAsync still works the same way
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow photo library access in your device settings.'
      );
      return;
    }

    // SDK 54: mediaTypes uses array of strings ('images' | 'videos' | 'livePhotos')
    // instead of MediaTypeOptions enum.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) return;

    const asset = result.assets[0];
    if (!asset.base64) {
      Alert.alert('Error', 'Could not read image data.');
      return;
    }

    // Build a data URL exactly as the backend expects (per API contract).
    const mime = asset.mimeType || 'image/jpeg';
    const dataUrl = `data:${mime};base64,${asset.base64}`;

    setUploading(true);
    try {
      const response = await uploadService.uploadImage(dataUrl);
      onChange([...images, response.url]);
    } catch (err) {
      const error = err as { message?: string };
      Alert.alert(
        'Upload Failed',
        error.message ||
          'Could not upload image. Make sure Cloudinary is configured on your backend, or use the URL option instead.'
      );
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('protocol');
      }
    } catch {
      Alert.alert(
        'Invalid URL',
        'Please enter a valid image URL starting with http:// or https://'
      );
      return;
    }
    if (images.includes(trimmed)) {
      Alert.alert('Duplicate', 'That image is already added.');
      return;
    }
    onChange([...images, trimmed]);
    setImageUrl('');
  };

  const remove = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Product Images <Text style={styles.required}>*</Text>
      </Text>

      {images.length > 0 ? (
        <View style={styles.grid}>
          {images.map((img, idx) => (
            <View key={`${img}-${idx}`} style={styles.imageWrapper}>
              <TouchableOpacity
                onPress={() => setZoomUri(img)}
                activeOpacity={0.8}
                style={styles.imageTouch}
              >
                <Image source={{ uri: img }} style={styles.image} />
                <View style={styles.zoomHint}>
                  <Ionicons name="search" size={12} color="#fff" />
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => remove(idx)}
                style={styles.removeButton}
              >
                <Ionicons name="close" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ) : null}

      <ImageZoomModal
        visible={zoomUri !== null}
        uri={zoomUri}
        onClose={() => setZoomUri(null)}
      />

      <TouchableOpacity
        style={styles.uploadButton}
        onPress={pickAndUpload}
        disabled={uploading}
        activeOpacity={0.7}
      >
        {uploading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
            <Text style={styles.uploadText}>Pick from Gallery</Text>
            <Text style={styles.uploadHint}>(uploads to Cloudinary)</Text>
          </>
        )}
      </TouchableOpacity>

      <Text style={styles.orText}>— OR —</Text>

      <View style={styles.urlRow}>
        <TextInput
          value={imageUrl}
          onChangeText={setImageUrl}
          placeholder="Paste image URL"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={styles.urlInput}
        />
        <TouchableOpacity
          onPress={addUrl}
          style={styles.addUrlButton}
          activeOpacity={0.7}
        >
          <Text style={styles.addUrlText}>Add</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  required: { color: colors.error },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  imageWrapper: {
    position: 'relative',
    width: 90,
    height: 90,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  imageTouch: { width: '100%', height: '100%' },
  image: { width: '100%', height: '100%' },
  zoomHint: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.error,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButton: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: radii.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  uploadText: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.primary,
    marginTop: spacing.xs,
  },
  uploadHint: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  orText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: fontSize.xs,
    marginVertical: spacing.md,
  },
  urlRow: { flexDirection: 'row', gap: spacing.sm },
  urlInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.base,
    color: colors.text,
    minHeight: 48,
  },
  addUrlButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  addUrlText: { color: '#fff', fontWeight: '600', fontSize: fontSize.sm },
});
