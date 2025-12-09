// app/logs.js
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    Image,
    ScrollView,
    Modal,
    Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from '../components/Header';
import Navigation from '../components/Navigation';

import { API_BASE_URL, fetchWithTimeout } from '../config/api';

export default function LogsScreen() {
    const router = useRouter();
    const [logs, setLogs] = useState([]);
    const [filteredLogs, setFilteredLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [userData, setUserData] = useState(null);
    const [selectedLog, setSelectedLog] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [loadingPhotos, setLoadingPhotos] = useState(false);
    const [dateFilter, setDateFilter] = useState('all'); // all, today, week, month, year
    const [teacherFilter, setTeacherFilter] = useState('all'); // all or specific teacher name
    const [teachers, setTeachers] = useState([]); // List of unique teachers

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        filterLogs();
    }, [searchQuery, logs, dateFilter, teacherFilter]);

    const checkAuth = async () => {
        try {
            const userDataString = await AsyncStorage.getItem('userData');
            if (!userDataString) {
                router.replace('/');
                return;
            }
            const user = JSON.parse(userDataString);
            setUserData(user);
            fetchLogs(user);
        } catch (error) {
            console.error('Auth check error:', error);
            router.replace('/');
        }
    };

    const fetchLogs = async (user = userData) => {
        try {
            if (!user) return;

            const token = await AsyncStorage.getItem('userToken');

            // 1. Fetch Users for Dept Mapping (Resilient)
            let emailToDept = {};
            try {
                const usersRes = await fetchWithTimeout(`${API_BASE_URL}/all-users`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (usersRes.ok) {
                    const usersData = await usersRes.json();
                    if (usersData.success && usersData.users) {
                        usersData.users.forEach(u => {
                            if (u.email) emailToDept[u.email.toLowerCase().trim()] = u.department;
                        });
                    }
                } else {
                    console.log("Server responded with error for /all-users (verify server restart)");
                }
            } catch (err) {
                console.log("Could not fetch user map (server might need restart):", err);
            }

            // 2. Fetch Logs
            const response = await fetchWithTimeout(`${API_BASE_URL}/logs?includePhotos=false`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (data.success) {
                const allLogs = data.logs || [];
                const myDept = user.department;
                const myEmail = user.email.toLowerCase().trim();

                const visibleLogs = allLogs.filter(log => {
                    const logEmail = (log.email || log.createdByEmail)?.toLowerCase().trim();
                    const creatorDept = emailToDept[logEmail];

                    // Filter: Show if creator is in same department OR if I am the owner
                    // If no department assigned to me or creator, only show if owner
                    // If creatorDept is undefined (mapping failed), isSameDept is undefined/false.
                    const isSameDept = myDept && creatorDept && (myDept.toLowerCase().trim() === creatorDept.toLowerCase().trim());
                    const isOwner = myEmail === logEmail;

                    const isPublished = log.status === 'Published';

                    return (isSameDept && isPublished) || isOwner;
                });

                // 3. Extract unique teachers
                const uniqueTeachers = [...new Set(visibleLogs.map(log => log.createdBy).filter(Boolean))];
                setTeachers(uniqueTeachers);

                setLogs(visibleLogs);
                await AsyncStorage.setItem('cachedLogs', JSON.stringify(visibleLogs));
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
            if (loading) {
                Alert.alert('Error', 'Network error. Showing cached data if available.');
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleDelete = async (logId) => {
        Alert.alert(
            'Delete Log',
            'Are you sure you want to delete this log?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const token = await AsyncStorage.getItem('userToken');
                            const response = await fetchWithTimeout(`${API_BASE_URL}/logs/${logId}`, {
                                method: 'DELETE',
                                headers: {
                                    'Authorization': `Bearer ${token}`,
                                },
                            });

                            const data = await response.json();
                            if (data.success) {
                                Alert.alert('Success', 'Log deleted successfully');
                                fetchLogs(); // Refresh logs
                            } else {
                                Alert.alert('Error', data.message || 'Failed to delete log');
                            }
                        } catch (error) {
                            console.error('Error deleting log:', error);
                            Alert.alert('Error', 'Failed to delete log');
                        }
                    },
                },
            ]
        );
    };

    const handleEdit = (log) => {
        router.push({
            pathname: '/create-log',
            params: {
                id: log.id,
                mode: 'edit',
                initialTitle: log.title,
                initialDescription: log.description,
                initialCategory: log.category,
                initialStatus: log.status
            }
        });
    };

    const handleViewLog = async (log) => {
        try {
            setSelectedLog(log);
            setModalVisible(true);
            setLoadingPhotos(true);

            // Always fetch full log details to ensure we have photos
            const token = await AsyncStorage.getItem('userToken');
            const response = await fetchWithTimeout(`${API_BASE_URL}/logs/${log.id}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (data.success && data.log) {
                setSelectedLog(data.log);
                console.log('Photos in log:', data.log.photos?.length || 0);
            }
        } catch (error) {
            console.error('Error fetching log details:', error);
        } finally {
            setLoadingPhotos(false);
        }
    };

    const filterLogs = () => {
        let filtered = [...logs];

        // 1. Filter by date range
        if (dateFilter !== 'all') {
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

            filtered = filtered.filter(log => {
                const logDate = new Date(log.createdAt);

                if (dateFilter === 'today') {
                    return logDate >= today;
                } else if (dateFilter === 'week') {
                    const weekAgo = new Date(today);
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return logDate >= weekAgo;
                } else if (dateFilter === 'month') {
                    const monthAgo = new Date(today);
                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                    return logDate >= monthAgo;
                } else if (dateFilter.includes('-')) {
                    // Academic Year Logic 
                    // August 1st - July 31st
                    const [startYearStr, endYearStr] = dateFilter.split('-');
                    const startYear = parseInt(startYearStr);
                    const endYear = parseInt(endYearStr);

                    const fullStartYear = startYear < 100 ? 2000 + startYear : startYear;
                    const fullEndYear = endYear < 100 ? 2000 + endYear : endYear;

                    const academicStart = new Date(fullStartYear, 7, 1); // August 1st (Month 7)
                    const academicEnd = new Date(fullEndYear, 6, 31, 23, 59, 59); // July 31st (Month 6)

                    return logDate >= academicStart && logDate <= academicEnd;
                }
                return true;
            });
        }

        // 2. Filter by teacher
        if (teacherFilter !== 'all') {
            filtered = filtered.filter(log => log.createdBy === teacherFilter);
        }

        // 3. Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (log) =>
                    log.title?.toLowerCase().includes(query) ||
                    log.description?.toLowerCase().includes(query) ||
                    log.createdBy?.toLowerCase().includes(query) ||
                    log.category?.toLowerCase().includes(query)
            );
        }

        setFilteredLogs(filtered);
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchLogs();
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        };
        return date.toLocaleDateString('en-US', options);
    };

    const getCategoryColor = (category) => {
        const colors = {
            Meeting: '#007AFF',
            Report: '#34C759',
            'Class Activity': '#FF9500',
            Events: '#AF52DE',
            Others: '#666',
        };
        return colors[category] || '#666';
    };

    const getStatusColor = (status) => {
        return status === 'Published' ? '#34C759' : '#FF9500';
    };

    const handleDownload = async (photoUri) => {
        try {
            // Check if it's a base64 image
            if (photoUri.startsWith('data:')) {
                const base64Code = photoUri.split('base64,')[1];
                const filename = FileSystem.documentDirectory + `photo_${Date.now()}.jpg`;

                await FileSystem.writeAsStringAsync(filename, base64Code, {
                    encoding: FileSystem.EncodingType ? FileSystem.EncodingType.Base64 : 'base64',
                });

                await Sharing.shareAsync(filename);
            } else {
                // Handle remote URL
                const filename = FileSystem.documentDirectory + `photo_${Date.now()}.jpg`;
                const result = await FileSystem.downloadAsync(photoUri, filename);

                if (result.status === 200) {
                    await Sharing.shareAsync(result.uri);
                } else {
                    Alert.alert('Error', 'Failed to download photo from server');
                }
            }
        } catch (error) {
            console.error('Download error:', error);
            Alert.alert('Error', 'Failed to download photo: ' + error.message);
        }
    };

    const renderLogItem = ({ item }) => (
        <TouchableOpacity
            style={styles.logCard}
            onPress={() => handleViewLog(item)}
        >
            <View style={styles.logHeader}>
                <View style={styles.logTitleRow}>
                    <Text style={styles.logTitle} numberOfLines={2}>
                        {item.title}
                    </Text>
                    <View
                        style={[
                            styles.statusBadge,
                            { backgroundColor: getStatusColor(item.status) },
                        ]}
                    >
                        <Text style={styles.statusText}>{item.status}</Text>
                    </View>
                </View>

                {item.category && (
                    <View
                        style={[
                            styles.categoryBadge,
                            { backgroundColor: getCategoryColor(item.category) + '20' },
                        ]}
                    >
                        <Text
                            style={[
                                styles.categoryText,
                                { color: getCategoryColor(item.category) },
                            ]}
                        >
                            {item.category}
                        </Text>
                    </View>
                )}
            </View>
            <Text style={styles.logDescription} numberOfLines={2}>
                {item.description}
            </Text>

            {/* Photos Display or Badge */}
            {item.photos && item.photos.length > 0 ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.photosScroll}
                >
                    {item.photos.map((photo, index) => (
                        <Image
                            key={index}
                            source={{ uri: photo }}
                            style={styles.logPhoto}
                        />
                    ))}
                </ScrollView>
            ) : item.photoCount > 0 ? (
                <View style={styles.photoBadge}>
                    <Text style={styles.photoBadgeText}>📷 {item.photoCount} Photos attached</Text>
                </View>
            ) : null}

            <View style={styles.logFooter}>
                <View style={styles.logMeta}>
                    <Text style={styles.logAuthor}>{item.createdBy || 'Unknown'}</Text>
                    <Text style={styles.logDate}>{formatDate(item.createdAt)}</Text>
                </View>

                {((item.email === userData?.email) || (item.createdByEmail === userData?.email)) && (
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionButton, styles.editButton]}
                            onPress={() => handleEdit(item)}
                        >
                            <Text style={styles.editButtonText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton, styles.deleteButton]}
                            onPress={() => handleDelete(item.id)}
                        >
                            <Text style={styles.deleteButtonText}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );

    const renderEmptyList = () => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No Logs Found</Text>
            <Text style={styles.emptySubtitle}>
                {searchQuery
                    ? 'Try adjusting your search'
                    : 'No logs available for your department or query'}
            </Text>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <View style={styles.container}>
                <Header />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Loading logs...</Text>
                </View>
                <Navigation currentPage="logs" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header />

            <View style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>All Logs</Text>
                    <Text style={styles.headerSubtitle}>
                        {filteredLogs.length} {filteredLogs.length === 1 ? 'log' : 'logs'} found
                    </Text>
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search logs..."
                        placeholderTextColor="#999"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Text style={styles.clearButton}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Filter Controls */}
                <View style={styles.filterContainer}>
                    {/* Date Filter */}
                    <View style={styles.filterGroup}>
                        <Text style={styles.filterLabel}>Date Range:</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                            {[
                                { label: 'All', value: 'all' },
                                { label: 'Today', value: 'today' },
                                { label: 'Past Week', value: 'week' },
                                { label: 'Past Month', value: 'month' },
                                { label: '2025-2026', value: '2025-2026' },
                            ].map((filter) => (
                                <TouchableOpacity
                                    key={filter.value}
                                    style={[
                                        styles.filterChip,
                                        dateFilter === filter.value && styles.filterChipActive
                                    ]}
                                    onPress={() => setDateFilter(filter.value)}
                                >
                                    <Text style={[
                                        styles.filterChipText,
                                        dateFilter === filter.value && styles.filterChipTextActive
                                    ]}>
                                        {filter.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Teacher Filter (Optional/Secondary) */}
                    {teachers.length > 0 && (
                        <View style={styles.filterGroup}>
                            <Text style={styles.filterLabel}>Filter by Teacher:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                                <TouchableOpacity
                                    style={[
                                        styles.filterChip,
                                        teacherFilter === 'all' && styles.filterChipActive
                                    ]}
                                    onPress={() => setTeacherFilter('all')}
                                >
                                    <Text style={[
                                        styles.filterChipText,
                                        teacherFilter === 'all' && styles.filterChipTextActive
                                    ]}>
                                        All
                                    </Text>
                                </TouchableOpacity>
                                {teachers.map((teacher, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={[
                                            styles.filterChip,
                                            teacherFilter === teacher && styles.filterChipActive
                                        ]}
                                        onPress={() => setTeacherFilter(teacher)}
                                    >
                                        <Text style={[
                                            styles.filterChipText,
                                            teacherFilter === teacher && styles.filterChipTextActive
                                        ]}>
                                            {teacher}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}
                </View>

                <FlatList
                    data={filteredLogs}
                    renderItem={renderLogItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                    ListEmptyComponent={renderEmptyList}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                />
            </View>

            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/create-log')}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>

            <Navigation currentPage="logs" />

            {/* Log Details Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Log Details</Text>
                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                                style={styles.closeButton}
                            >
                                <Text style={styles.closeButtonText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {selectedLog && (
                            <ScrollView style={styles.modalBody}>
                                <Text style={styles.detailTitle}>{selectedLog.title}</Text>

                                <View style={styles.detailMetaRow}>
                                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedLog.status) }]}>
                                        <Text style={styles.statusText}>{selectedLog.status}</Text>
                                    </View>
                                    <Text style={styles.detailDate}>{formatDate(selectedLog.createdAt)}</Text>
                                </View>

                                <Text style={styles.detailLabel}>Author:</Text>
                                <Text style={styles.detailValue}>{selectedLog.createdBy}</Text>

                                <Text style={styles.detailLabel}>Department:</Text>
                                {/* Since logs don't have dept directly, we just show createdBy. Can't show dept unless mapped. */}
                                <Text style={styles.detailValue}>
                                    {/* Try to show dept if mapped? Not critical */}
                                    {selectedLog.category}
                                </Text>

                                <Text style={styles.detailLabel}>Description:</Text>
                                <Text style={styles.detailDescription}>{selectedLog.description}</Text>

                                {loadingPhotos ? (
                                    <View style={styles.photoLoading}>
                                        <ActivityIndicator color="#003DA5" size="small" />
                                        <Text style={styles.photoLoadingText}>Loading photos...</Text>
                                    </View>
                                ) : (
                                    selectedLog.photos && selectedLog.photos.length > 0 && (
                                        <View style={styles.detailPhotos}>
                                            <Text style={styles.detailLabel}>Attached Photos:</Text>
                                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                                {selectedLog.photos.map((photo, index) => (
                                                    <View key={index} style={styles.photoContainer}>
                                                        <Image
                                                            source={{ uri: photo }}
                                                            style={styles.detailPhoto}
                                                            resizeMode="cover"
                                                        />
                                                        {((userData?.email || '').toLowerCase() === (selectedLog.createdByEmail || '').toLowerCase()) && (
                                                            <TouchableOpacity
                                                                style={styles.downloadButton}
                                                                onPress={() => handleDownload(photo)}
                                                            >
                                                                <Text style={styles.downloadText}>Download</Text>
                                                            </TouchableOpacity>
                                                        )}
                                                    </View>
                                                ))}
                                            </ScrollView>
                                        </View>
                                    )
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    photoLoading: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    photoLoadingText: {
        marginLeft: 10,
        color: '#666',
        fontSize: 14,
    },
    photoContainer: {
        marginRight: 12,
        alignItems: 'center',
    },
    downloadButton: {
        marginTop: 8,
        backgroundColor: '#E3F2FD',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    downloadText: {
        color: '#007AFF',
        fontSize: 12,
        fontWeight: '600',
    },
    fab: {
        position: 'absolute',
        width: 56,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        right: 20,
        bottom: 90,
        backgroundColor: '#003DA5',
        borderRadius: 28,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        zIndex: 1000,
    },
    fabText: {
        fontSize: 32,
        color: 'white',
        fontWeight: 'bold',
        marginTop: -4,
    },
    container: {
        flex: 1,
        backgroundColor: '#F5F8FC',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        color: '#666',
    },
    content: {
        flex: 1,
        padding: 16,
        paddingBottom: 80, // Space for navigation
    },
    header: {
        marginBottom: 16,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#003DA5',
    },
    headerSubtitle: {
        color: '#666',
        marginTop: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    searchIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    },
    clearButton: {
        fontSize: 18,
        color: '#999',
        padding: 4,
    },
    filterContainer: {
        marginBottom: 16,
    },
    filterGroup: {
        marginBottom: 12,
    },
    filterLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginBottom: 8,
    },
    filterScroll: {
        flexGrow: 0,
    },
    filterChip: {
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#E3F2FD',
    },
    filterChipActive: {
        backgroundColor: '#003DA5',
        borderColor: '#003DA5',
    },
    filterChipText: {
        color: '#666',
        fontSize: 14,
        fontWeight: '500',
    },
    filterChipTextActive: {
        color: '#FFF',
    },
    listContainer: {
        paddingBottom: 20,
    },
    logCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    logHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    logTitleRow: {
        flex: 1,
        marginRight: 8,
    },
    logTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 6,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    categoryBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
    },
    logDescription: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
        marginBottom: 12,
    },
    photoBadge: {
        backgroundColor: '#F5F5F5',
        padding: 8,
        borderRadius: 8,
        marginBottom: 12,
        alignSelf: 'flex-start',
    },
    photoBadgeText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
    },
    photosScroll: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    logPhoto: {
        width: 60,
        height: 60,
        borderRadius: 8,
        marginRight: 8,
        backgroundColor: '#EEE',
    },
    logFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    logMeta: {
        flex: 1,
    },
    logAuthor: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    logDate: {
        fontSize: 12,
        color: '#999',
        marginTop: 2,
    },
    actionButtons: {
        flexDirection: 'row',
    },
    actionButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        marginLeft: 8,
    },
    editButton: {
        backgroundColor: '#E3F2FD',
    },
    editButtonText: {
        color: '#007AFF',
        fontSize: 12,
        fontWeight: '600',
    },
    deleteButton: {
        backgroundColor: '#FFEBEE',
    },
    deleteButtonText: {
        color: '#FF3B30',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        maxHeight: '80%',
        overflow: 'hidden',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    closeButton: {
        padding: 4,
    },
    closeButtonText: {
        fontSize: 20,
        color: '#666',
    },
    modalBody: {
        padding: 20,
    },
    detailTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    detailMetaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    detailDate: {
        color: '#666',
        fontSize: 14,
    },
    detailLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginBottom: 4,
        marginTop: 12,
    },
    detailValue: {
        fontSize: 16,
        color: '#333',
        marginBottom: 8,
    },
    detailDescription: {
        fontSize: 16,
        color: '#333',
        lineHeight: 24,
        marginTop: 4,
    },
    detailPhotos: {
        marginTop: 20,
    },
    detailPhoto: {
        width: 200,
        height: 200,
        borderRadius: 8,
        marginRight: 12,
        backgroundColor: '#EEE',
    },
});
