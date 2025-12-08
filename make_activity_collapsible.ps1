# PowerShell script to make Activity Overview section also collapsible

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# 1. Add state for Activity Overview expanded/collapsed
$oldState = @'
    });
    const [timeStatsExpanded, setTimeStatsExpanded] = useState(false);
'@

$newState = @'
    });
    const [activityStatsExpanded, setActivityStatsExpanded] = useState(true);
    const [timeStatsExpanded, setTimeStatsExpanded] = useState(false);
'@

$content = $content.Replace($oldState, $newState)

# 2. Update Activity Overview UI to be collapsible
$oldActivityUI = @'
                    {/* Stats Grid */}
                    <View style={styles.statsContainer}>
                        <Text style={styles.sectionTitle}>Activity Overview</Text>
                        <View style={styles.statsGrid}>
'@

$newActivityUI = @'
                    {/* Stats Grid - Collapsible */}
                    <View style={styles.statsContainer}>
                        <TouchableOpacity 
                            style={styles.sectionHeader}
                            onPress={() => setActivityStatsExpanded(!activityStatsExpanded)}
                        >
                            <Text style={styles.sectionTitle}>Activity Overview</Text>
                            <Text style={styles.dropdownIcon}>{activityStatsExpanded ? '▼' : '▶'}</Text>
                        </TouchableOpacity>
                        
                        {activityStatsExpanded && (
                            <View style={styles.statsGrid}>
'@

$content = $content.Replace($oldActivityUI, $newActivityUI)

# 3. Close the conditional rendering for Activity Overview
$oldActivityClose = @'
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Time-Based Stats - Collapsible */}
'@

$newActivityClose = @'
                            </View>
                            </View>
                        )}
                    </View>

                    <View style={styles.divider} />

                    {/* Time-Based Stats - Collapsible */}
'@

$content = $content.Replace($oldActivityClose, $newActivityClose)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Made Activity Overview section collapsible successfully!" -ForegroundColor Green
