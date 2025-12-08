# Filter Implementation Guide

## Changes Needed for Logs Page

### 1. Add State Variables (Already Done ✅)
```javascript
const [dateFilter, setDateFilter] = useState('all');
const [teacherFilter, setTeacherFilter] = useState('all');
const [teachers, setTeachers] = useState([]);
```

### 2. Update filterLogs Function

Replace the existing `filterLogs` function (around line 200) with:

```javascript
const filterLogs = () => {
    let filtered = [...logs];

    // 1. Filter by date range
    if (dateFilter !== 'all') {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        filtered = filtered.filter(log => {
            const logDate = new Date(log.createdAt);
            
            switch (dateFilter) {
                case 'today':
                    return logDate >= today;
                case 'week':
                    const weekAgo = new Date(today);
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return logDate >= weekAgo;
                case 'month':
                    const monthAgo = new Date(today);
                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                    return logDate >= monthAgo;
                case 'year':
                    const yearAgo = new Date(today);
                    yearAgo.setFullYear(yearAgo.getFullYear() - 1);
                    return logDate >= yearAgo;
                default:
                    return true;
            }
        });
    }

    // 2. Filter by teacher
    if (teacherFilter !== 'all') {
        filtered = filtered.filter(log => log.createdBy === teacherFilter);
    }

    // 3. Filter by search query
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(
            (log) =>
                log.title?.toLowerCase().includes(query) ||
                log.description?.toLowerCase().includes(query) ||
                log.createdBy?.toLowerCase().includes(query) ||
                log.category?.toLowerCase().includes(query)
        );
    }

    setFilteredLogs(filtered);
};
```

### 3. Add Filter UI Components

Add this after the search bar (around line 390):

```javascript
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
```

### 4. Add Styles

Add these styles to the StyleSheet:

```javascript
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
```

## Changes for Dashboard Page

### Add Time-Based Stats

Update the stats calculation in teacher.js to show day/week/month/year breakdowns:

```javascript
const calculateTimeBasedStats = (logs) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    
    const yearAgo = new Date(today);
    yearAgo.setFullYear(yearAgo.getFullYear() - 1);
    
    return {
        today: logs.filter(l => new Date(l.createdAt) >= today).length,
        week: logs.filter(l => new Date(l.createdAt) >= weekAgo).length,
        month: logs.filter(l => new Date(l.createdAt) >= monthAgo).length,
        year: logs.filter(l => new Date(l.createdAt) >= yearAgo).length,
    };
};
```

Add a new stats section showing these time-based breakdowns.
