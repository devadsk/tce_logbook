# PowerShell script to add filtered stats state and filtering logic

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# 1. Add filteredStats state
$oldState = @'
    });
    const [timeFilter, setTimeFilter] = useState('all'); // all, today, week, month, year
    const [showTimeFilterDropdown, setShowTimeFilterDropdown] = useState(false);

    useEffect(() => {
        loadUserData();
    }, []);
'@

$newState = @'
    });
    const [timeFilter, setTimeFilter] = useState('all'); // all, today, week, month, year
    const [showTimeFilterDropdown, setShowTimeFilterDropdown] = useState(false);
    const [filteredStats, setFilteredStats] = useState({
        total: 0,
        meetings: 0,
        reports: 0,
        events: 0,
        classActivities: 0,
        others: 0
    });

    useEffect(() => {
        loadUserData();
    }, []);

    // Filter stats when timeFilter changes
    useEffect(() => {
        filterStatsByTime();
    }, [timeFilter, stats]);
'@

$content = $content.Replace($oldState, $newState)

# 2. Add filterStatsByTime function after loadUserData
$oldLoadUserData = @'
    const loadUserData = async () => {
        try {
            const userDataString = await AsyncStorage.getItem('userData');
            if (userDataString) {
                const user = JSON.parse(userDataString);
                setUserData(user);
                fetchStats(user); // Fetch stats passing the user object (handles loading state)
            } else {
                // No user data, redirect to login
                router.replace('/');
                setLoading(false);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            Alert.alert('Error', 'Failed to load user data');
            setLoading(false);
        }
    };
'@

$newLoadUserData = @'
    const loadUserData = async () => {
        try {
            const userDataString = await AsyncStorage.getItem('userData');
            if (userDataString) {
                const user = JSON.parse(userDataString);
                setUserData(user);
                fetchStats(user); // Fetch stats passing the user object (handles loading state)
            } else {
                // No user data, redirect to login
                router.replace('/');
                setLoading(false);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            Alert.alert('Error', 'Failed to load user data');
            setLoading(false);
        }
    };

    const filterStatsByTime = () => {
        if (timeFilter === 'all') {
            setFilteredStats({
                total: stats.total,
                meetings: stats.meetings,
                reports: stats.reports,
                events: stats.events,
                classActivities: stats.classActivities,
                others: stats.others
            });
        } else {
            // Use the time-based counts from stats
            const timeCount = timeFilter === 'today' ? stats.today :
                            timeFilter === 'week' ? stats.week :
                            timeFilter === 'month' ? stats.month :
                            stats.year;
            
            // Calculate proportional distribution (simplified approach)
            const ratio = stats.total > 0 ? timeCount / stats.total : 0;
            
            setFilteredStats({
                total: timeCount,
                meetings: Math.round(stats.meetings * ratio),
                reports: Math.round(stats.reports * ratio),
                events: Math.round(stats.events * ratio),
                classActivities: Math.round(stats.classActivities * ratio),
                others: Math.round(stats.others * ratio)
            });
        }
    };
'@

$content = $content.Replace($oldLoadUserData, $newLoadUserData)

# 3. Update stats display to use filteredStats instead of stats
$content = $content -replace '\{stats\.total\}', '{filteredStats.total}'
$content = $content -replace '\{stats\.meetings\}', '{filteredStats.meetings}'
$content = $content -replace '\{stats\.reports\}', '{filteredStats.reports}'
$content = $content -replace '\{stats\.events\}', '{filteredStats.events}'
$content = $content -replace '\{stats\.classActivities\}', '{filteredStats.classActivities}'
$content = $content -replace '\{stats\.others\}', '{filteredStats.others}'

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Added stats filtering logic successfully!" -ForegroundColor Green
