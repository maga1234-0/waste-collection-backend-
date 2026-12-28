import { supabase } from '../config/supabase.js';

export const createRecyclingPoint = async (req, res) => {
  try {
    const { name, address, latitude, longitude, accepted_materials, opening_hours } = req.body;

    if (!name || !latitude || !longitude) {
      return res.status(400).json({ error: 'Name and GPS coordinates are required' });
    }

    const { data: point, error } = await supabase
      .from('recycling_points')
      .insert([
        {
          name,
          address,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          accepted_materials,
          opening_hours,
          is_active: true
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Create recycling point error:', error);
      return res.status(500).json({ error: 'Failed to create recycling point' });
    }

    res.status(201).json({
      message: 'Recycling point created successfully',
      point
    });
  } catch (error) {
    console.error('Create recycling point error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getRecyclingPoints = async (req, res) => {
  try {
    const { is_active } = req.query;

    let query = supabase
      .from('recycling_points')
      .select('*')
      .order('name', { ascending: true });

    if (is_active !== undefined) {
      query = query.eq('is_active', is_active === 'true');
    }

    const { data: points, error } = await query;

    if (error) {
      console.error('Get recycling points error:', error);
      return res.status(500).json({ error: 'Failed to fetch recycling points' });
    }

    res.json({ points });
  } catch (error) {
    console.error('Get recycling points error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateRecyclingPoint = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, latitude, longitude, accepted_materials, opening_hours, is_active } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (address !== undefined) updateData.address = address;
    if (latitude !== undefined) updateData.latitude = parseFloat(latitude);
    if (longitude !== undefined) updateData.longitude = parseFloat(longitude);
    if (accepted_materials !== undefined) updateData.accepted_materials = accepted_materials;
    if (opening_hours !== undefined) updateData.opening_hours = opening_hours;
    if (is_active !== undefined) updateData.is_active = is_active;

    const { data: point, error } = await supabase
      .from('recycling_points')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update recycling point error:', error);
      return res.status(500).json({ error: 'Failed to update recycling point' });
    }

    res.json({ message: 'Recycling point updated successfully', point });
  } catch (error) {
    console.error('Update recycling point error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteRecyclingPoint = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('recycling_points')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete recycling point error:', error);
      return res.status(500).json({ error: 'Failed to delete recycling point' });
    }

    res.json({ message: 'Recycling point deleted successfully' });
  } catch (error) {
    console.error('Delete recycling point error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
