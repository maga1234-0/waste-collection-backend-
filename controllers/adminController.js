import { supabase } from '../config/supabase.js';

export const getUsers = async (req, res) => {
  try {
    const { role, is_active } = req.query;

    let query = supabase
      .from('users')
      .select('id, email, name, role, phone, address, is_active, created_at')
      .order('created_at', { ascending: false });

    if (role) {
      query = query.eq('role', role);
    }

    if (is_active !== undefined) {
      query = query.eq('is_active', is_active === 'true');
    }

    const { data: users, error } = await query;

    if (error) {
      console.error('Get users error:', error);
      return res.status(500).json({ error: 'Failed to fetch users' });
    }

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getCollectors = async (req, res) => {
  try {
    const { data: collectors, error } = await supabase
      .from('users')
      .select('id, name, email, phone')
      .eq('role', 'collector')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Get collectors error:', error);
      return res.status(500).json({ error: 'Failed to fetch collectors' });
    }

    res.json({ collectors });
  } catch (error) {
    console.error('Get collectors error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (is_active === undefined) {
      return res.status(400).json({ error: 'is_active field is required' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .update({ is_active })
      .eq('id', id)
      .select('id, email, name, role, is_active')
      .single();

    if (error) {
      console.error('Update user status error:', error);
      return res.status(500).json({ error: 'Failed to update user status' });
    }

    res.json({
      message: `User ${is_active ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    // Total reports by status
    const { data: reportsByStatus, error: statusError } = await supabase
      .from('reports')
      .select('status');

    if (statusError) {
      console.error('Analytics error:', statusError);
      return res.status(500).json({ error: 'Failed to fetch analytics' });
    }

    const statusCounts = {
      reported: 0,
      assigned: 0,
      resolved: 0
    };

    reportsByStatus.forEach(report => {
      if (statusCounts[report.status] !== undefined) {
        statusCounts[report.status]++;
      }
    });

    // Reports by problem type
    const { data: reportsByType, error: typeError } = await supabase
      .from('reports')
      .select('problem_type');

    if (typeError) {
      console.error('Analytics error:', typeError);
      return res.status(500).json({ error: 'Failed to fetch analytics' });
    }

    const typeCounts = {
      garbage: 0,
      illegal_dumping: 0,
      blocked_drain: 0
    };

    reportsByType.forEach(report => {
      if (typeCounts[report.problem_type] !== undefined) {
        typeCounts[report.problem_type]++;
      }
    });

    // Total users by role
    const { data: usersByRole, error: userError } = await supabase
      .from('users')
      .select('role');

    if (userError) {
      console.error('Analytics error:', userError);
      return res.status(500).json({ error: 'Failed to fetch analytics' });
    }

    const roleCounts = {
      resident: 0,
      collector: 0,
      admin: 0
    };

    usersByRole.forEach(user => {
      if (roleCounts[user.role] !== undefined) {
        roleCounts[user.role]++;
      }
    });

    // Recent reports for map clustering
    const { data: recentReports, error: reportsError } = await supabase
      .from('reports')
      .select('id, latitude, longitude, problem_type, status, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (reportsError) {
      console.error('Analytics error:', reportsError);
      return res.status(500).json({ error: 'Failed to fetch analytics' });
    }

    // Resolution time (average time from reported to resolved)
    const { data: resolvedReports, error: resolvedError } = await supabase
      .from('reports')
      .select('created_at, resolved_at')
      .eq('status', 'resolved')
      .not('resolved_at', 'is', null);

    let avgResolutionTime = 0;
    if (!resolvedError && resolvedReports && resolvedReports.length > 0) {
      const totalTime = resolvedReports.reduce((sum, report) => {
        const created = new Date(report.created_at);
        const resolved = new Date(report.resolved_at);
        return sum + (resolved - created);
      }, 0);
      avgResolutionTime = Math.round(totalTime / resolvedReports.length / (1000 * 60 * 60 * 24)); // Convert to days
    }

    res.json({
      analytics: {
        reportsByStatus: statusCounts,
        reportsByType: typeCounts,
        usersByRole: roleCounts,
        totalReports: reportsByStatus.length,
        totalUsers: usersByRole.length,
        avgResolutionDays: avgResolutionTime,
        recentReports
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
