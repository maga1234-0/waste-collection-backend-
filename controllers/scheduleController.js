import { supabase } from '../config/supabase.js';
import { sendScheduleEmail } from '../utils/emailService.js';

export const createSchedule = async (req, res) => {
  try {
    const { zone, area, day_of_week, time, description } = req.body;

    if (!zone || !day_of_week || !time) {
      return res.status(400).json({ error: 'Zone, day and time are required' });
    }

    const { data: schedule, error } = await supabase
      .from('schedules')
      .insert([{ zone, area, day_of_week, time, description, is_active: true }])
      .select()
      .single();

    if (error) {
      console.error('Create schedule error:', error);
      return res.status(500).json({ error: 'Failed to create schedule' });
    }

    // Send email notifications to residents in that zone
    await notifyResidentsInZone(zone, schedule);

    res.status(201).json({
      message: 'Schedule created successfully',
      schedule
    });
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getSchedules = async (req, res) => {
  try {
    const { zone, is_active } = req.query;

    let query = supabase
      .from('schedules')
      .select('*')
      .order('day_of_week', { ascending: true });

    if (zone) {
      query = query.eq('zone', zone);
    }

    if (is_active !== undefined) {
      query = query.eq('is_active', is_active === 'true');
    }

    const { data: schedules, error } = await query;

    if (error) {
      console.error('Get schedules error:', error);
      return res.status(500).json({ error: 'Failed to fetch schedules' });
    }

    res.json({ schedules });
  } catch (error) {
    console.error('Get schedules error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getMySchedules = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's address to determine zone
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('address')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Extract zone from address (this is simplified - you may need better logic)
    // For now, we'll return all active schedules
    const { data: schedules, error } = await supabase
      .from('schedules')
      .select('*')
      .eq('is_active', true)
      .order('day_of_week', { ascending: true });

    if (error) {
      console.error('Get my schedules error:', error);
      return res.status(500).json({ error: 'Failed to fetch schedules' });
    }

    res.json({ schedules });
  } catch (error) {
    console.error('Get my schedules error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { zone, area, day_of_week, time, description, is_active } = req.body;

    const updateData = {};
    if (zone !== undefined) updateData.zone = zone;
    if (area !== undefined) updateData.area = area;
    if (day_of_week !== undefined) updateData.day_of_week = day_of_week;
    if (time !== undefined) updateData.time = time;
    if (description !== undefined) updateData.description = description;
    if (is_active !== undefined) updateData.is_active = is_active;

    const { data: schedule, error } = await supabase
      .from('schedules')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update schedule error:', error);
      return res.status(500).json({ error: 'Failed to update schedule' });
    }

    // Notify residents of the update
    if (zone || updateData.zone) {
      await notifyResidentsInZone(updateData.zone || zone, schedule, true);
    }

    res.json({ message: 'Schedule updated successfully', schedule });
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('schedules')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete schedule error:', error);
      return res.status(500).json({ error: 'Failed to delete schedule' });
    }

    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Helper function to notify residents
async function notifyResidentsInZone(zone, schedule, isUpdate = false) {
  try {
    // Get all residents (we'll send to all for MVP, can filter by zone later)
    const { data: residents, error } = await supabase
      .from('users')
      .select('email, name')
      .eq('role', 'resident')
      .eq('is_active', true);

    if (error || !residents || residents.length === 0) {
      console.log('No residents to notify');
      return;
    }

    // Send emails asynchronously
    const emailPromises = residents.map(resident =>
      sendScheduleEmail(
        resident.email,
        resident.name,
        schedule,
        isUpdate
      ).catch(err => console.error(`Failed to send email to ${resident.email}:`, err))
    );

    await Promise.all(emailPromises);
    console.log(`Sent ${residents.length} schedule notification emails`);
  } catch (error) {
    console.error('Error notifying residents:', error);
  }
}
