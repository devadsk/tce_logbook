# PowerShell script to make Account Details section also collapsible

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# 1. Add state for Account Details expanded/collapsed
$oldState = @'
    const [activityStatsExpanded, setActivityStatsExpanded] = useState(true);
    const [timeStatsExpanded, setTimeStatsExpanded] = useState(false);
'@

$newState = @'
    const [activityStatsExpanded, setActivityStatsExpanded] = useState(true);
    const [timeStatsExpanded, setTimeStatsExpanded] = useState(false);
    const [accountDetailsExpanded, setAccountDetailsExpanded] = useState(false);
'@

$content = $content.Replace($oldState, $newState)

# 2. Update Account Details UI to be collapsible
$oldAccountUI = @'
                    {/* User Details */}
                    <View style={styles.detailsSection}>
                        <Text style={styles.sectionTitle}>Account Details</Text>
'@

$newAccountUI = @'
                    {/* User Details - Collapsible */}
                    <View style={styles.detailsSection}>
                        <TouchableOpacity 
                            style={styles.sectionHeader}
                            onPress={() => setAccountDetailsExpanded(!accountDetailsExpanded)}
                        >
                            <Text style={styles.sectionTitle}>Account Details</Text>
                            <Text style={styles.dropdownIcon}>{accountDetailsExpanded ? '▼' : '▶'}</Text>
                        </TouchableOpacity>
                        
                        {accountDetailsExpanded && (
                            <View>
'@

$content = $content.Replace($oldAccountUI, $newAccountUI)

# 3. Close the conditional rendering for Account Details (before the closing of detailsSection)
$oldAccountClose = @'
                        </View>
                    </View>
                </View>
            </ScrollView>
'@

$newAccountClose = @'
                        </View>
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>
'@

$content = $content.Replace($oldAccountClose, $newAccountClose)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Made Account Details section collapsible successfully!" -ForegroundColor Green
