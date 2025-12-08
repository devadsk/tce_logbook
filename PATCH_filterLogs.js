// PATCH FOR logs.js - Enhanced filterLogs function
// Replace lines 200-215 with this:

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
