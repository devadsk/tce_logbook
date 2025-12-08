# PowerShell script to add time-based stats to teacher.js

$teacherFile = "e:\Logbook\my-app\app\teacher.js"
$content = Get-Content $teacherFile -Raw

# 1. Update stats state to include time-based data
$oldStatsState = @'
    const [stats, setStats] = useState({
        total: 0,
        meetings: 0,
        reports: 0,
        events: 0,
        classActivities: 0,
        others: 0
    });
'@

$newStatsState = @'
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

$content = $content.Replace($oldStatsState, $newStatsState)

# 2. Update fetchStats to calculate time-based stats
$oldStatsCalc = @'
            const newStats = {
                total: userLogs.length,
                meetings: userLogs.filter(l => l.category === 'Meeting').length,
                reports: userLogs.filter(l => l.category === 'Report').length,
                events: userLogs.filter(l => l.category === 'Events').length, // Updated to 'Events'
                classActivities: userLogs.filter(l => l.category === 'Class Activity').length, // Added Class Activity
                others: userLogs.filter(l => l.category === 'Others' || !['Meeting', 'Report', 'Events', 'Class Activity'].includes(l.category)).length
            };
'@

$newStatsCalc = @'
            // Calculate time-based stats
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const weekAgo = new Date(today);
            weekAgo.setDate(weekAgo.getDate() - 7);
            const monthAgo = new Date(today);
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            const yearAgo = new Date(today);
            yearAgo.setFullYear(yearAgo.getFullYear() - 1);

            const newStats = {
                total: userLogs.length,
                meetings: userLogs.filter(l => l.category === 'Meeting').length,
                reports: userLogs.filter(l => l.category === 'Report').length,
                events: userLogs.filter(l => l.category === 'Events').length,
                classActivities: userLogs.filter(l => l.category === 'Class Activity').length,
                others: userLogs.filter(l => l.category === 'Others' || !['Meeting', 'Report', 'Events', 'Class Activity'].includes(l.category)).length,
                today: userLogs.filter(l => new Date(l.createdAt) >= today).length,
                week: userLogs.filter(l => new Date(l.createdAt) >= weekAgo).length,
                month: userLogs.filter(l => new Date(l.createdAt) >= monthAgo).length,
                year: userLogs.filter(l => new Date(l.createdAt) >= yearAgo).length
            };
'@

$content = $content.Replace($oldStatsCalc, $newStatsCalc)

# Save the updated content
$content | Set-Content $teacherFile -NoNewline

Write-Host "✅ Updated teacher.js with time-based stats successfully!" -ForegroundColor Green
