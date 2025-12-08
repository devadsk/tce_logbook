# PowerShell script to add time filter dropdown to Activity Overview in teacher.js

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# 1. Add state for time filter (replace the collapsible states)
$oldState = @'
    });
    const [activityStatsExpanded, setActivityStatsExpanded] = useState(true);
    const [timeStatsExpanded, setTimeStatsExpanded] = useState(false);
    const [accountDetailsExpanded, setAccountDetailsExpanded] = useState(false);
'@

$newState = @'
    });
    const [timeFilter, setTimeFilter] = useState('all'); // all, today, week, month, year
    const [showTimeFilterDropdown, setShowTimeFilterDropdown] = useState(false);
'@

$content = $content.Replace($oldState, $newState)

# 2. Revert Activity Overview to simple header with dropdown on the right
$oldActivityHeader = @'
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

$newActivityHeader = @'
                    {/* Stats Grid with Time Filter */}
                    <View style={styles.statsContainer}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Activity Overview</Text>
                            <TouchableOpacity 
                                style={styles.filterDropdownButton}
                                onPress={() => setShowTimeFilterDropdown(!showTimeFilterDropdown)}
                            >
                                <Text style={styles.filterDropdownText}>
                                    {timeFilter === 'all' ? 'All Time' : 
                                     timeFilter === 'today' ? 'Today' :
                                     timeFilter === 'week' ? 'Past Week' :
                                     timeFilter === 'month' ? 'Past Month' : 'Past Year'}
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
                                    { label: 'Past Year', value: 'year' },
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
'@

$content = $content.Replace($oldActivityHeader, $newActivityHeader)

# 3. Remove the closing conditional for Activity Overview
$oldActivityClose = @'
                            </View>
                            </View>
                        )}
                    </View>
'@

$newActivityClose = @'
                        </View>
                    </View>
'@

$content = $content.Replace($oldActivityClose, $newActivityClose)

# 4. Remove Time-Based Stats section entirely (since we're filtering Activity Overview instead)
$oldTimeStats = @'
                    <View style={styles.divider} />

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

                    <View style={styles.divider} />

                    {/* User Details - Collapsible */}
'@

$newTimeStats = @'
                    <View style={styles.divider} />

                    {/* User Details */}
'@

$content = $content.Replace($oldTimeStats, $newTimeStats)

# 5. Revert Account Details to simple header
$oldAccountHeader = @'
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

$newAccountHeader = @'
                    {/* User Details */}
                    <View style={styles.detailsSection}>
                        <Text style={styles.sectionTitle}>Account Details</Text>
'@

$content = $content.Replace($oldAccountHeader, $newAccountHeader)

# 6. Revert Account Details closing
$oldAccountClose2 = @'
                        </View>
                            </View>
                        )}
                    </View>
'@

$newAccountClose2 = @'
                        </View>
                    </View>
'@

$content = $content.Replace($oldAccountClose2, $newAccountClose2)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Added time filter dropdown to Activity Overview successfully!" -ForegroundColor Green
