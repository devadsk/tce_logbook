// app/teacher.js
import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    Alert,
    ActivityIndicator,
    TouchableOpacity,
    RefreshControl,
    Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import { API_BASE_URL, fetchWithTimeout } from '../config/api';

export default function TeacherDashboard() {
    const router = useRouter();
    const [userData, setUserData] = useState(null);
    const [allLogs, setAllLogs] = useState([]); // Store all logs for filtering
    const [stats, setStats] = useState({
        total: 0,
        meetings: 0,
        reports: 0,
        events: 0,
        classActivities: 0,
        others: 0,
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [timeFilter, setTimeFilter] = useState('all');
    const [showTimeFilterDropdown, setShowTimeFilterDropdown] = useState(false);

    // Refresh when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadUserData();
        }, [])
    );

    // Filter stats whenever timeFilter or allLogs changes
    useEffect(() => {
        calculateStats();
    }, [timeFilter, allLogs]);

    const loadUserData = async () => {
        try {
            const userDataString = await AsyncStorage.getItem('userData');
            if (userDataString) {
                const user = JSON.parse(userDataString);
                setUserData(user);
                fetchLogs(user);
            } else {
                router.replace('/');
                setLoading(false);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            Alert.alert('Error', 'Failed to load user data');
            setLoading(false);
        }
    };

    const fetchLogs = async (user) => {
        try {
            if (!user) return;

            const token = await AsyncStorage.getItem('userToken');
            const response = await fetchWithTimeout(`${API_BASE_URL}/logs?includePhotos=false`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (data.success && data.logs) {
                const userLogs = data.logs.filter(log => {
                    const userEmail = user?.email?.toLowerCase().trim();
                    const logEmail = (log.email || log.createdByEmail)?.toLowerCase().trim();
                    return userEmail && logEmail && userEmail === logEmail;
                });

                setAllLogs(userLogs);
                setLoading(false);
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
            // Try loading from cache if network fails
            setLoading(false);
        }
    };

    const calculateStats = () => {
        let filteredLogs = [...allLogs];
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (timeFilter !== 'all') {
            filteredLogs = filteredLogs.filter(log => {
                const logDate = new Date(log.createdAt);

                if (timeFilter === 'today') {
                    return logDate >= today;
                } else if (timeFilter === 'week') {
                    const weekAgo = new Date(today);
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return logDate >= weekAgo;
                } else if (timeFilter === 'month') {
                    const monthAgo = new Date(today);
                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                    return logDate >= monthAgo;
                } else if (timeFilter.includes('-')) {
                    // Academic Year Logic (e.g., "2024-2025")
                    // Format: "YYYY-YYYY"
                    // User Request: "August 25 to july 26"
                    // Start: August 1st of Start Year (MonthIndex 7)
                    // End: July 31st of End Year (MonthIndex 6)
                    const [startYearStr, endYearStr] = timeFilter.split('-');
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

        setStats({
            total: filteredLogs.length,
            meetings: filteredLogs.filter(l => l.category === 'Meeting').length,
            reports: filteredLogs.filter(l => l.category === 'Report').length,
            events: filteredLogs.filter(l => l.category === 'Events').length,
            classActivities: filteredLogs.filter(l => l.category === 'Class Activity').length,
            others: filteredLogs.filter(l => l.category === 'Others' || !['Meeting', 'Report', 'Events', 'Class Activity'].includes(l.category)).length,
        });
    };

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        loadUserData().then(() => setRefreshing(false));
    }, []);

    const getFilterLabel = (filter) => {
        switch (filter) {
            case 'all': return 'All Time';
            case 'today': return 'Today';
            case 'week': return 'Past Week';
            case 'month': return 'Past Month';
            case '2025-2026': return '2025-2026';
            default: return filter;
        }
    };

    if (loading && !userData) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#003DA5" />
                <Text style={styles.loadingText}>Loading Dashboard...</Text>
            </View>
        );
    }

    if (!userData) return null;

    return (
        <View style={styles.container}>
            <Header />

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.contentContainer}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#003DA5" />
                }
            >
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Welcome Back!</Text>
                    <Text style={styles.headerSubtitle}>Here's your activity summary</Text>
                </View>

                {/* Profile Card */}
                <View style={styles.card}>
                    <View style={styles.profileHeader}>
                        {userData.picture ? (
                            <Image
                                source={{ uri: userData.picture }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <Text style={styles.profileImageText}>
                                    {userData.fullName?.charAt(0) || userData.name?.charAt(0) || 'T'}
                                </Text>
                            </View>
                        )}
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>
                                {userData.fullName || userData.name || 'Teacher'}
                            </Text>
                            <Text style={styles.profileEmail}>
                                {userData.email || 'No email'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Stats Grid with Time Filter */}
                    <View style={styles.statsContainer}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Activity Overview</Text>
                            <TouchableOpacity
                                style={styles.filterDropdownButton}
                                onPress={() => setShowTimeFilterDropdown(!showTimeFilterDropdown)}
                            >
                                <Text style={styles.filterDropdownText}>
                                    {getFilterLabel(timeFilter)}
                                </Text>
                                <Text style={styles.dropdownIcon}>▼</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Dropdown Menu */}
                        {showTimeFilterDropdown && (
                            <View style={styles.dropdownMenu}>
                                {[
                                    { label: 'All Time', value: 'all' },
                                    { label: 'Today', value: 'today' },
                                    { label: 'Past Week', value: 'week' },
                                    { label: 'Past Month', value: 'month' },
                                    // Academic Years
                                    { label: '2025-2026', value: '2025-2026' },
                                ].map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={[
                                            styles.dropdownItem,
                                            timeFilter === option.value && styles.dropdownItemActive
                                        ]}
                                        onPress={() => {
                                            setTimeFilter(option.value);
                                            setShowTimeFilterDropdown(false);
                                        }}
                                    >
                                        <Text style={[
                                            styles.dropdownItemText,
                                            timeFilter === option.value && styles.dropdownItemTextActive
                                        ]}>
                                            {option.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.total}</Text>
                                <Text style={styles.statLabel}>Total Logs</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.reports}</Text>
                                <Text style={styles.statLabel}>Reports</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.meetings}</Text>
                                <Text style={styles.statLabel}>Meetings</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.classActivities}</Text>
                                <Text style={styles.statLabel}>Class Activities</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.events}</Text>
                                <Text style={styles.statLabel}>Events</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.others}</Text>
                                <Text style={styles.statLabel}>Others</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* User Details */}
                    <View style={styles.detailsSection}>
                        <Text style={styles.sectionTitle}>Account Details</Text>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Role:</Text>
                            <Text style={styles.detailValue}>
                                {userData.role || 'Teacher'}
                            </Text>
                        </View>

                        {userData.department && (
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Department:</Text>
                                <Text style={styles.detailValue}>{userData.department}</Text>
                            </View>
                        )}
                    </View>

                    <TouchableOpacity
                        style={styles.createButton}
                        onPress={() => router.push('/create-log')}
                    >
                        <Text style={styles.createButtonText}>+ Create New Report</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Navigation currentPage="dashboard" />
        </View>
    );
}

const styles = StyleSheet.create({
    createButton: {
        backgroundColor: '#003DA5',
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 10,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    container: {
        flex: 1,
        backgroundColor: '#F5F8FC',
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#F5F8FC',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#546E7A',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    contentContainer: {
        paddingBottom: 100,
    },
    header: {
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#003DA5',
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#546E7A',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#003DA5',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#E3F2FD',
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    profileImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginRight: 15,
        borderWidth: 3,
        borderColor: '#E3F2FD',
    },
    profileImagePlaceholder: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#003DA5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        borderWidth: 3,
        borderColor: '#E3F2FD',
    },
    profileImageText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#003DA5',
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: '#546E7A',
    },
    divider: {
        height: 1,
        backgroundColor: '#E3F2FD',
        marginVertical: 20,
    },
    statsContainer: {
        marginBottom: 20,
        zIndex: 2000,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        zIndex: 2001,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#003DA5',
        flex: 1,
    },
    filterDropdownButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E3F2FD',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#003DA5',
    },
    filterDropdownText: {
        fontSize: 14,
        color: '#003DA5',
        fontWeight: '600',
        marginRight: 5,
    },
    dropdownIcon: {
        fontSize: 12,
        color: '#003DA5',
        fontWeight: 'bold',
    },
    dropdownMenu: {
        position: 'absolute',
        top: 50,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E3F2FD',
        shadowColor: '#003DA5',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
        zIndex: 3000,
        minWidth: 150,
    },
    dropdownItem: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F8FC',
    },
    dropdownItemActive: {
        backgroundColor: '#E3F2FD',
    },
    dropdownItemText: {
        fontSize: 14,
        color: '#546E7A',
        fontWeight: '500',
    },
    dropdownItemTextActive: {
        color: '#003DA5',
        fontWeight: '700',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statItem: {
        width: '48%',
        backgroundColor: '#F5F8FC',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#003DA5',
        marginBottom: 5,
    },
    statLabel: {
        fontSize: 12,
        color: '#546E7A',
        fontWeight: '600',
    },
    detailsSection: {
        marginBottom: 10,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F8FC',
    },
    detailLabel: {
        fontSize: 14,
        color: '#546E7A',
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 14,
        color: '#263238',
        fontWeight: '600',
    },
});
