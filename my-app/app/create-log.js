import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Image
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import Header from '../components/Header';
import Navigation from '../components/Navigation';

import { API_BASE_URL, fetchWithTimeout } from '../config/api';

const CATEGORIES = ["Meeting", "Report", "Class Activity", "Events", "Others"];

export default function CreateLogScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const isEditMode = params.mode === 'edit';

    const [title, setTitle] = useState(params.initialTitle || '');
    const [description, setDescription] = useState(params.initialDescription || '');
    const [category, setCategory] = useState(params.initialCategory || 'Report');
    const [status, setStatus] = useState(params.initialStatus || 'Published');
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const userDataString = await AsyncStorage.getItem('userData');
            if (userDataString) {
                setUserData(JSON.parse(userDataString));
            } else {
                Alert.alert('Error', 'User session expired. Please login again.');
                router.replace('/');
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    };

    const pickImage = async () => {
        try {
            // Request permission
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('Permission Required', 'Please allow access to your photo library to add images.');
                return;
            }

            // Launch image picker
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsMultipleSelection: true,
                quality: 0.5, // Reduced quality to minimize size
                base64: true,
                aspect: [4, 3],
                allowsEditing: false,
            });

            if (!result.canceled && result.assets) {
                // Convert images to base64 strings
                const newPhotos = result.assets.map(asset => `data:image/jpeg;base64,${asset.base64}`);
                setPhotos([...photos, ...newPhotos]);
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'Failed to pick image. Please try again.');
        }
    };

    const removePhoto = (index) => {
        const updatedPhotos = photos.filter((_, i) => i !== index);
        setPhotos(updatedPhotos);
    };

    const handleSubmit = async () => {
        if (!title.trim() || !description.trim()) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        if (!userData) {
            Alert.alert('Error', 'User data not found');
            return;
        }

        setLoading(true);

        try {
            const token = await AsyncStorage.getItem('userToken');
            let response;

            if (isEditMode) {
                response = await fetchWithTimeout(`${API_BASE_URL}/logs/${params.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title,
                        description,
                        category,
                        status,
                        photos
                    }),
                });
            } else {
                // Ensure we have proper user identification
                const creatorName = userData.fullName || userData.name;
                if (!creatorName) {
                    Alert.alert('Error', 'User profile incomplete. Please update your profile with your full name.');
                    setLoading(false);
                    return;
                }

                response = await fetchWithTimeout(`${API_BASE_URL}/logs`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title,
                        description,
                        category,
                        status,
                        createdBy: creatorName,
                        createdByEmail: userData.email,
                        photos
                    }),
                });
            }

            const data = await response.json();

            if (data.success) {
                Alert.alert('Success', `Log ${isEditMode ? 'updated' : 'created'} successfully!`, [
                    { text: 'OK', onPress: () => router.replace('/logs') }
                ]);
            } else {
                Alert.alert('Error', data.error || `Failed to ${isEditMode ? 'update' : 'create'} log`);
            }
        } catch (error) {
            console.error('Error creating/updating log:', error);
            Alert.alert('Error', 'Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Header />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                            <Text style={styles.backButtonText}>← Back</Text>
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>{isEditMode ? 'Edit Report' : 'Create New Report'}</Text>
                    </View>

                    <View style={styles.formCard}>
                        {/* Title Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Title <Text style={styles.required}>*</Text></Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter report title"
                                value={title}
                                onChangeText={setTitle}
                                placeholderTextColor="#999"
                            />
                        </View>

                        {/* Category Selection */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Category</Text>
                            <View style={styles.categoryContainer}>
                                {CATEGORIES.map((cat) => (
                                    <TouchableOpacity
                                        key={cat}
                                        style={[
                                            styles.categoryChip,
                                            category === cat && styles.categoryChipSelected
                                        ]}
                                        onPress={() => setCategory(cat)}
                                    >
                                        <Text style={[
                                            styles.categoryChipText,
                                            category === cat && styles.categoryChipTextSelected
                                        ]}>
                                            {cat}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Description Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Description <Text style={styles.required}>*</Text></Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Enter detailed description..."
                                value={description}
                                onChangeText={setDescription}
                                multiline
                                numberOfLines={6}
                                textAlignVertical="top"
                                placeholderTextColor="#999"
                            />
                        </View>

                        {/* Status Selection */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Status</Text>
                            <View style={styles.statusContainer}>
                                <TouchableOpacity
                                    style={[
                                        styles.statusButton,
                                        status === 'Published' && styles.statusButtonPublished
                                    ]}
                                    onPress={() => setStatus('Published')}
                                >
                                    <Text style={[
                                        styles.statusButtonText,
                                        status === 'Published' && styles.statusButtonTextActive
                                    ]}>Published</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[
                                        styles.statusButton,
                                        status === 'Draft' && styles.statusButtonDraft
                                    ]}
                                    onPress={() => setStatus('Draft')}
                                >
                                    <Text style={[
                                        styles.statusButtonText,
                                        status === 'Draft' && styles.statusButtonTextActive
                                    ]}>Draft</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Photos Section */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Photos (Optional)</Text>

                            {/* Photo Grid */}
                            {photos.length > 0 && (
                                <View style={styles.photoGrid}>
                                    {photos.map((photo, index) => (
                                        <View key={index} style={styles.photoContainer}>
                                            <Image
                                                source={{ uri: photo }}
                                                style={styles.photoPreview}
                                            />
                                            <TouchableOpacity
                                                style={styles.removePhotoButton}
                                                onPress={() => removePhoto(index)}
                                            >
                                                <Text style={styles.removePhotoText}>✕</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </View>
                            )}

                            {/* Add Photo Button */}
                            <TouchableOpacity
                                style={styles.addPhotoButton}
                                onPress={pickImage}
                            >
                                <Text style={styles.addPhotoIcon}>📷</Text>
                                <Text style={styles.addPhotoText}>
                                    {photos.length > 0 ? 'Add More Photos' : 'Add Photos'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Submit Button */}
                        <TouchableOpacity
                            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                            onPress={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitButtonText}>
                                    {isEditMode ? 'Update Report' : 'Submit Report'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <Navigation currentPage="logs" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F8FC', // Light blue-grey background
    },
    content: {
        flex: 1,
        padding: 20,
    },
    contentContainer: {
        paddingBottom: 100, // Space for bottom navigation
    },
    header: {
        marginBottom: 20,
    },
    backButton: {
        marginBottom: 10,
    },
    backButtonText: {
        color: '#003DA5', // Formal blue
        fontSize: 16,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#003DA5', // Formal blue
    },
    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#003DA5',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#E3F2FD',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#003DA5', // Formal blue
        marginBottom: 8,
    },
    required: {
        color: '#ff3b30',
    },
    input: {
        backgroundColor: '#F5F8FC',
        borderWidth: 1,
        borderColor: '#E3F2FD',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        color: '#003DA5',
    },
    textArea: {
        height: 120,
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F5F8FC',
        borderWidth: 1,
        borderColor: '#E3F2FD',
    },
    categoryChipSelected: {
        backgroundColor: '#003DA5', // Formal blue
        borderColor: '#003DA5',
    },
    categoryChipText: {
        fontSize: 14,
        color: '#546E7A',
        fontWeight: '500',
    },
    categoryChipTextSelected: {
        color: '#FFFFFF',
    },
    statusContainer: {
        flexDirection: 'row',
        backgroundColor: '#F5F8FC',
        borderRadius: 10,
        padding: 4,
        borderWidth: 1,
        borderColor: '#E3F2FD',
    },
    statusButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    statusButtonPublished: {
        backgroundColor: '#34C759',
    },
    statusButtonDraft: {
        backgroundColor: '#FF9500',
    },
    statusButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#546E7A',
    },
    statusButtonTextActive: {
        color: '#FFFFFF',
    },
    submitButton: {
        backgroundColor: '#003DA5', // Formal blue
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#003DA5',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    submitButtonDisabled: {
        backgroundColor: '#B0BEC5',
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    photoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 10,
    },
    photoContainer: {
        position: 'relative',
        width: 100,
        height: 100,
        borderRadius: 10,
        overflow: 'hidden',
    },
    photoPreview: {
        width: '100%',
        height: '100%',
        borderRadius: 10,
    },
    removePhotoButton: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: '#FF3B30',
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removePhotoText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    addPhotoButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#E3F2FD',
        borderWidth: 2,
        borderColor: '#003DA5',
        borderStyle: 'dashed',
        borderRadius: 10,
        paddingVertical: 15,
        paddingHorizontal: 20,
    },
    addPhotoIcon: {
        fontSize: 24,
        marginRight: 10,
    },
    addPhotoText: {
        color: '#003DA5',
        fontSize: 16,
        fontWeight: '600',
    },
});
