# PowerShell script to add dropdown styles and update stats filtering logic

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# 1. Add dropdown styles
$oldStyles = @'
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#003DA5', // Formal blue
        marginBottom: 15,
        flex: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    dropdownIcon: {
        fontSize: 16,
        color: '#003DA5',
        fontWeight: 'bold',
    },
'@

$newStyles = @'
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#003DA5',
        marginBottom: 15,
        flex: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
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
        zIndex: 1000,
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
'@

$content = $content.Replace($oldStyles, $newStyles)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Added dropdown styles successfully!" -ForegroundColor Green
