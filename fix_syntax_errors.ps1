# Fix critical syntax errors in teacher.js

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# Fix the broken closing brace and styles indentation
$brokenStyles = @'
                );
}

                const styles = StyleSheet.create({
                    container: {
                    flex: 1,
                backgroundColor: '#F5F8FC', // Light blue-grey background
    },
'@

$fixedStyles = @'
                );
            }

            const styles = StyleSheet.create({
                container: {
                    flex: 1,
                    backgroundColor: '#F5F8FC', // Light blue-grey background
                },
'@

$content = $content.Replace($brokenStyles, $fixedStyles)

# Fix all the other broken indentations in styles
$content = $content -replace '(\r\n\s{4})loadingContainer: \{(\r\n\s{8})flex: 1,(\r\n\s{4})backgroundColor', '$1loadingContainer: {$2flex: 1,$2backgroundColor'
$content = $content -replace '(\r\n\s{4})centerContent: \{(\r\n\s{8})flex: 1,(\r\n\s{4})justifyContent', '$1centerContent: {$2flex: 1,$2justifyContent'

# Save
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Fixed syntax errors!" -ForegroundColor Green
