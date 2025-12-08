# PowerShell script to make time-based stats section collapsible in teacher.js

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# 1. Add state for expanded/collapsed
$oldState = @'
    const [stats, setStats] = useState({
        total: 0,
        meetings: 0,
        reports: 0,
        events: 0,
        classActivities: 0,
        others: 0,
        today: 0,
        week: 0,
        month: 0,
        year: 0
    });
'@

$newState = @'
    const [stats, setStats] = useState({
        total: 0,
        meetings: 0,
        reports: 0,
        events: 0,
        classActivities: 0,
        others: 0,
        today: 0,
        week: 0,
        month: 0,
        year: 0
    });
    const [timeStatsExpanded, setTimeStatsExpanded] = useState(false);
'@

$content = $content.Replace($oldState, $newState)

# 2. Update the time-based stats UI to be collapsible
$oldTimeStatsUI = @'
                    {/* Time-Based Stats */}
                    <View style={styles.statsContainer}>
                        <Text style={styles.sectionTitle}>Reports by Time Period</Text>
                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.today}</Text>
                                <Text style={styles.statLabel}>Today</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.week}</Text>
                                <Text style={styles.statLabel}>Past Week</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.month}</Text>
                                <Text style={styles.statLabel}>Past Month</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{stats.year}</Text>
                                <Text style={styles.statLabel}>Past Year</Text>
                            </View>
                        </View>
                    </View>
'@

$newTimeStatsUI = @'
                    {/* Time-Based Stats - Collapsible */}
                    <View style={styles.statsContainer}>
                        <TouchableOpacity 
                            style={styles.sectionHeader}
                            onPress={() => setTimeStatsExpanded(!timeStatsExpanded)}
                        >
                            <Text style={styles.sectionTitle}>Reports by Time Period</Text>
                            <Text style={styles.dropdownIcon}>{timeStatsExpanded ? '▼' : '▶'}</Text>
                        </TouchableOpacity>
                        
                        {timeStatsExpanded && (
                            <View style={styles.statsGrid}>
                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{stats.today}</Text>
                                    <Text style={styles.statLabel}>Today</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{stats.week}</Text>
                                    <Text style={styles.statLabel}>Past Week</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{stats.month}</Text>
                                    <Text style={styles.statLabel}>Past Month</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{stats.year}</Text>
                                    <Text style={styles.statLabel}>Past Year</Text>
                                </View>
                            </View>
                        )}
                    </View>
'@

$content = $content.Replace($oldTimeStatsUI, $newTimeStatsUI)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Made time-based stats section collapsible successfully!" -ForegroundColor Green
