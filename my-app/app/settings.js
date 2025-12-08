// app/settings.js
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import { API_BASE_URL, fetchWithTimeout } from '../config/api';

export default function Settings() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // User Data State
    const [userData, setUserData] = useState({
        id: '',
        fullName: '',
        email: '',
        role: '',
        department: '',
    });

    // Password Change State
    const [changePassword, setChangePassword] = useState(false);
    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
    });

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const userDataString = await AsyncStorage.getItem('userData');
            if (userDataString) {
                const user = JSON.parse(userDataString);
                setUserData({
                    id: user._id || user.id,
                    fullName: user.fullName || user.name || '',
                    email: user.email || '',
                    role: user.role || 'Assistant Professor',
                    department: user.department || '',
                });
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    };

    const handleUpdate = async () => {
        if (!userData.fullName || !userData.email) {
            Alert.alert('Error', 'Name and Email are required.');
            return;
        }

        if (changePassword && !passwords.current) {
            Alert.alert('Error', 'Please enter your current password to set a new one.');
            return;
        }

        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('userToken');
            const userId = userData.id;

            const payload = {
                userId: userId,
                fullName: userData.fullName,
                email: userData.email,
                // Role and Dept are NOT sent nicely if they shouldn't be updated. 
                // But the backend will just update them to the same value if we send them. 
                // Or we can omit them. For safety, we can send them (they are read-only in UI so user didn't change them).
                role: userData.role,
                department: userData.department,
            };

            // Add password fields if changing
            if (changePassword && passwords.new) {
                payload.currentPassword = passwords.current;
                payload.newPassword = passwords.new;
            }

            const response = await fetchWithTimeout(`${API_BASE_URL}/update-profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (data.success) {
                await AsyncStorage.setItem('userData', JSON.stringify(data.user));
                Alert.alert('Success', 'Profile updated successfully!');
                setIsEditing(false);
                setChangePassword(false);
                setPasswords({ current: '', new: '' });
            } else {
                Alert.alert('Error', data.error || 'Failed to update profile');
            }
        } catch (error) {
            console.error('Update error:', error);
            Alert.alert('Error', 'Network request failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await AsyncStorage.removeItem('userToken');
                        await AsyncStorage.removeItem('userData');
                        router.replace('/');
                    } catch (error) {
                        console.error('Error logging out:', error);
                    }
                }
            }
        ]);
    };

    const renderField = (label, value) => (
        <View style={styles.viewField}>
            <Text style={styles.viewLabel}>{label}</Text>
            <Text style={styles.viewValue}>{value || 'Not set'}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <Header />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardAvoidingView}
            >
                <ScrollView
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.title}>
                                {isEditing ? 'Edit Profile' : 'Profile Details'}
                            </Text>
                            {!isEditing && (
                                <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.editIconBtn}>
                                    <Text style={styles.editIconText}>✎ Edit</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {!isEditing ? (
                            // VIEW MODE
                            <View>
                                {renderField('Full Name', userData.fullName)}
                                {renderField('Role', userData.role)}
                                {renderField('Department', userData.department)}
                                {renderField('Email', userData.email)}

                                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                                    <Text style={styles.logoutButtonText}>Logout</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            // EDIT MODE
                            <View>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Full Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={userData.fullName}
                                        onChangeText={(text) => setUserData({ ...userData, fullName: text })}
                                        placeholder="Full Name"
                                    />
                                </View>

                                {/* Role - Read Only */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Role (Read-Only)</Text>
                                    <View style={[styles.input, styles.readOnlyInput]}>
                                        <Text style={styles.readOnlyText}>{userData.role || 'Not Assigned'}</Text>
                                    </View>
                                </View>

                                {/* Department - Read Only */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Department (Read-Only)</Text>
                                    <View style={[styles.input, styles.readOnlyInput]}>
                                        <Text style={styles.readOnlyText}>{userData.department || 'Not Assigned'}</Text>
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Email (Read-Only)</Text>
                                    <View style={[styles.input, styles.readOnlyInput]}>
                                        <Text style={styles.readOnlyText}>{userData.email}</Text>
                                    </View>
                                </View>

                                {/* Password Section */}
                                <View style={styles.passwordSection}>
                                    <View style={styles.passwordHeader}>
                                        <Text style={styles.passwordLabel}>Change Password</Text>
                                        <Switch
                                            value={changePassword}
                                            onValueChange={setChangePassword}
                                            trackColor={{ false: "#767577", true: "#81b0ff" }}
                                            thumbColor={changePassword ? "#003DA5" : "#f4f3f4"}
                                        />
                                    </View>

                                    {changePassword && (
                                        <View style={styles.passwordInputs}>
                                            <View style={styles.inputGroup}>
                                                <Text style={styles.label}>Current Password *</Text>
                                                <TextInput
                                                    style={styles.input}
                                                    value={passwords.current}
                                                    onChangeText={(text) => setPasswords({ ...passwords, current: text })}
                                                    placeholder="Enter current password"
                                                    secureTextEntry
                                                />
                                            </View>
                                            <View style={styles.inputGroup}>
                                                <Text style={styles.label}>New Password</Text>
                                                <TextInput
                                                    style={styles.input}
                                                    value={passwords.new}
                                                    onChangeText={(text) => setPasswords({ ...passwords, new: text })}
                                                    placeholder="Enter new password"
                                                    secureTextEntry
                                                />
                                            </View>
                                        </View>
                                    )}
                                </View>

                                <View style={styles.actionButtons}>
                                    <TouchableOpacity
                                        style={[styles.button, styles.cancelButton]}
                                        onPress={() => {
                                            setIsEditing(false);
                                            loadUserData(); // Reset changes
                                        }}
                                        disabled={loading}
                                    >
                                        <Text style={styles.cancelButtonText}>Cancel</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.button, styles.saveButton]}
                                        onPress={handleUpdate}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color="#FFFFFF" />
                                        ) : (
                                            <Text style={styles.buttonText}>Save Changes</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <Navigation currentPage="settings" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F8FC',
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    contentContainer: {
        padding: 20,
        paddingBottom: 100,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#E3F2FD',
        shadowColor: '#003DA5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        marginBottom: 20,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        paddingBottom: 15,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#003DA5',
    },
    editIconBtn: {
        backgroundColor: '#E3F2FD',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    editIconText: {
        color: '#003DA5',
        fontWeight: '600',
        fontSize: 14,
    },
    viewField: {
        marginBottom: 16,
    },
    viewLabel: {
        fontSize: 12,
        color: '#78909C',
        textTransform: 'uppercase',
        marginBottom: 4,
        fontWeight: '600',
    },
    viewValue: {
        fontSize: 16,
        color: '#263238',
        fontWeight: '500',
    },
    inputGroup: {
        marginBottom: 15,
        position: 'relative',
    },
    label: {
        fontSize: 14,
        color: '#546E7A',
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F5F8FC',
        borderWidth: 1,
        borderColor: '#CFD8DC',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#263238',
    },
    readOnlyInput: {
        backgroundColor: '#ECEFF1', // Darker gray for read-only
        borderColor: '#E0E0E0',
    },
    readOnlyText: {
        color: '#546E7A',
        fontSize: 16,
    },
    passwordSection: {
        marginTop: 10,
        marginBottom: 15,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: 15,
    },
    passwordHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    passwordLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#003DA5',
    },
    passwordInputs: {
        marginTop: 10,
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    button: {
        borderRadius: 8,
        padding: 15,
        alignItems: 'center',
        flex: 1,
    },
    saveButton: {
        backgroundColor: '#003DA5',
        marginLeft: 10,
    },
    cancelButton: {
        backgroundColor: '#ECEFF1',
        marginRight: 10,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelButtonText: {
        color: '#546E7A',
        fontSize: 16,
        fontWeight: 'bold',
    },
    logoutButton: {
        marginTop: 20,
        padding: 15,
        backgroundColor: '#FFEBEE',
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FFCDD2',
    },
    logoutButtonText: {
        color: '#D32F2F',
        fontSize: 16,
        fontWeight: '600',
    },
});
