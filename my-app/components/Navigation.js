// components/Navigation.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function Navigation({ currentPage }) {
    const router = useRouter();

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: '🏠', route: '/teacher' },
        { id: 'logs', label: 'Logs', icon: '📋', route: '/logs' },
        { id: 'settings', label: 'Settings', icon: '⚙️', route: '/settings' },
    ];

    return (
        <View style={styles.container}>
            <View style={styles.navBar}>
                {navItems.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        style={[
                            styles.navItem,
                            currentPage === item.id && styles.navItemActive,
                        ]}
                        onPress={() => router.push(item.route)}
                    >
                        <Text
                            style={[
                                styles.navIcon,
                                currentPage === item.id && styles.navIconActive,
                            ]}
                        >
                            {item.icon}
                        </Text>
                        <Text
                            style={[
                                styles.navLabel,
                                currentPage === item.id && styles.navLabelActive,
                            ]}
                        >
                            {item.label}
                        </Text>
                        {currentPage === item.id && <View style={styles.activeIndicator} />}
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 2,
        borderTopColor: '#E3F2FD',
        shadowColor: '#003DA5',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
        elevation: 10,
    },
    navBar: {
        flexDirection: 'row',
        paddingVertical: 10,
        paddingHorizontal: 10,
        paddingBottom: 20, // Extra padding for safe area
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 15,
        marginHorizontal: 5,
        borderRadius: 12,
        position: 'relative',
    },
    navItemActive: {
        backgroundColor: '#E3F2FD', // Light blue background
    },
    navIcon: {
        fontSize: 24,
        marginBottom: 5,
        opacity: 0.5,
    },
    navIconActive: {
        opacity: 1,
    },
    navLabel: {
        fontSize: 12,
        color: '#546E7A',
        fontWeight: '500',
    },
    navLabelActive: {
        color: '#003DA5', // Formal blue
        fontWeight: '700',
    },
    activeIndicator: {
        position: 'absolute',
        top: 0,
        left: '25%',
        right: '25%',
        height: 3,
        backgroundColor: '#003DA5', // Formal blue
        borderRadius: 2,
    },
});

