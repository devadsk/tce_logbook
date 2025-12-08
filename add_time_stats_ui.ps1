# PowerShell script to add time-based stats UI to teacher.js

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# Find the insertion point (after the stats grid closing tag)
$searchPoint = @'
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* User Details */}
'@

$timeStatsUI = @'
                        </View>
                    </View>

                    <View style={styles.divider} />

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

                    <View style={styles.divider} />

                    {/* User Details */}
'@

$content = $content.Replace($searchPoint, $timeStatsUI)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Added time-based stats UI to teacher dashboard successfully!" -ForegroundColor Green
