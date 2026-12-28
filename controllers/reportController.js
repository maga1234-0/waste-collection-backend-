import { supabase } from '../config/supabase.js';
import sharp from 'sharp';

export const createReport = async (req, res) => {
  try {
    const { description, problem_type, latitude, longitude, address } = req.body;
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ error: 'Photo is required' });
    }

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'GPS coordinates are required' });
    }

    // Optimize image using sharp (compress for low-bandwidth users)
    const optimizedImage = await sharp(req.file.buffer)
      .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Upload to Supabase Storage
    const fileName = `${Date.now()}-${userId}.jpg`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('report-photos')
      .upload(fileName, optimizedImage, {
        contentType: 'image/jpeg',
        cacheControl: '3600'
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload photo' });
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('report-photos')
      .getPublicUrl(fileName);

    // Create report in database
    const { data: report, error: dbError } = await supabase
      .from('reports')
      .insert([
        {
          user_id: userId,
          description,
          problem_type: problem_type || 'garbage',
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          address,
          photo_url: publicUrl,
          status: 'reported'
        }
      ])
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      return res.status(500).json({ error: 'Failed to create report' });
    }

    res.status(201).json({
      message: 'Report created successfully',
      report
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getReports = async (req, res) => {
  try {
    const { status, problem_type, limit = 100 } = req.query;
    
    let query = supabase
      .from('reports')
      .select(`
        *,
        user:users(name, email),
        assigned_to_user:users!reports_assigned_to_fkey(name, email)
      `)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (status) {
      query = query.eq('status', status);
    }

    if (problem_type) {
      query = query.eq('problem_type', problem_type);
    }

    const { data: reports, error } = await query;

    if (error) {
      console.error('Get reports error:', error);
      return res.status(500).json({ error: 'Failed to fetch reports' });
    }

    res.json({ reports });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getMyReports = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: reports, error } = await supabase
      .from('reports')
      .select(`
        *,
        assigned_to_user:users!reports_assigned_to_fkey(name, email)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get my reports error:', error);
      return res.status(500).json({ error: 'Failed to fetch reports' });
    }

    res.json({ reports });
  } catch (error) {
    console.error('Get my reports error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: report, error } = await supabase
      .from('reports')
      .select(`
        *,
        user:users(name, email, phone),
        assigned_to_user:users!reports_assigned_to_fkey(name, email, phone)
      `)
      .eq('id', id)
      .single();

    if (error || !report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ report });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['reported', 'assigned', 'resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const { data: report, error } = await supabase
      .from('reports')
      .update({ 
        status,
        resolved_at: status === 'resolved' ? new Date().toISOString() : null
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update status error:', error);
      return res.status(500).json({ error: 'Failed to update status' });
    }

    res.json({ message: 'Status updated successfully', report });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const assignReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { collector_id } = req.body;

    if (!collector_id) {
      return res.status(400).json({ error: 'Collector ID is required' });
    }

    // Verify collector exists and has correct role
    const { data: collector, error: collectorError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', collector_id)
      .single();

    if (collectorError || !collector || collector.role !== 'collector') {
      return res.status(400).json({ error: 'Invalid collector' });
    }

    const { data: report, error } = await supabase
      .from('reports')
      .update({ 
        assigned_to: collector_id,
        status: 'assigned'
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Assign report error:', error);
      return res.status(500).json({ error: 'Failed to assign report' });
    }

    res.json({ message: 'Report assigned successfully', report });
  } catch (error) {
    console.error('Assign report error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
