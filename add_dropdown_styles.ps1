# PowerShell script to add dropdown styles to teacher.js

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# Find the sectionTitle style and add sectionHeader and dropdownIcon styles after it
$oldSectionTitle = @'
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#003DA5', // Formal blue
        marginBottom: 15,
    },
'@

$newSectionStyles = @'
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

$content = $content.Replace($oldSectionTitle, $newSectionStyles)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Added dropdown styles successfully!" -ForegroundColor Green
