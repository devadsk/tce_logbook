# PowerShell script to add filter UI to logs.js

$logsFile = "e:\Logbook\my-app\app\logs.js"
$content = Get-Content $logsFile -Raw

# Find the insertion point (after the Search Bar closing tag)
$searchPoint = @'
                </View>

                {/* Logs List */}
'@

$filterUI = @'
                </View>

                {/* Filter Controls */}
                <View style={styles.filterContainer}>
                    {/* Date Filter */}
                    <View style={styles.filterGroup}>
                        <Text style={styles.filterLabel}>Date Range:</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                            {[
                                { label: 'All', value: 'all' },
                                { label: 'Today', value: 'today' },
                                { label: 'Past Week', value: 'week' },
                                { label: 'Past Month', value: 'month' },
                                { label: 'Past Year', value: 'year' },
                            ].map((filter) => (
                                <TouchableOpacity
                                    key={filter.value}
                                    style={[
                                        styles.filterChip,
                                        dateFilter === filter.value && styles.filterChipActive
                                    ]}
                                    onPress={() => setDateFilter(filter.value)}
                                >
                                    <Text style={[
                                        styles.filterChipText,
                                        dateFilter === filter.value && styles.filterChipTextActive
                                    ]}>
                                        {filter.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Teacher Filter */}
                    {teachers.length > 1 && (
                        <View style={styles.filterGroup}>
                            <Text style={styles.filterLabel}>Teacher:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                                <TouchableOpacity
                                    style={[
                                        styles.filterChip,
                                        teacherFilter === 'all' && styles.filterChipActive
                                    ]}
                                    onPress={() => setTeacherFilter('all')}
                                >
                                    <Text style={[
                                        styles.filterChipText,
                                        teacherFilter === 'all' && styles.filterChipTextActive
                                    ]}>
                                        All Teachers
                                    </Text>
                                </TouchableOpacity>
                                {teachers.map((teacher) => (
                                    <TouchableOpacity
                                        key={teacher}
                                        style={[
                                            styles.filterChip,
                                            teacherFilter === teacher && styles.filterChipActive
                                        ]}
                                        onPress={() => setTeacherFilter(teacher)}
                                    >
                                        <Text style={[
                                            styles.filterChipText,
                                            teacherFilter === teacher && styles.filterChipTextActive
                                        ]}>
                                            {teacher}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}
                </View>

                {/* Logs List */}
'@

$content = $content.Replace($searchPoint, $filterUI)

# Save the updated content
$content | Set-Content $logsFile -NoNewline

Write-Host "✅ Added filter UI components successfully!" -ForegroundColor Green
