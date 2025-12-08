# PowerShell script to add filter styles to logs.js

$logsFile = "e:\Logbook\my-app\app\logs.js"
$content = Get-Content $logsFile -Raw

# Find the insertion point (before the closing of StyleSheet)
$searchPoint = @'
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: '#546E7A',
        textAlign: 'center',
    },
});
'@

$filterStyles = @'
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: '#546E7A',
        textAlign: 'center',
    },
    filterContainer: {
        marginBottom: 15,
    },
    filterGroup: {
        marginBottom: 10,
    },
    filterLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#003DA5',
        marginBottom: 8,
    },
    filterScroll: {
        flexGrow: 0,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F5F8FC',
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#E3F2FD',
    },
    filterChipActive: {
        backgroundColor: '#003DA5',
        borderColor: '#003DA5',
    },
    filterChipText: {
        fontSize: 13,
        color: '#546E7A',
        fontWeight: '500',
    },
    filterChipTextActive: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
});
'@

$content = $content.Replace($searchPoint, $filterStyles)

# Save the updated content
$content | Set-Content $logsFile -NoNewline

Write-Host "✅ Added filter styles successfully!" -ForegroundColor Green
