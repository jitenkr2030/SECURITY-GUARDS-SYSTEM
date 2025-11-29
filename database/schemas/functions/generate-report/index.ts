import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { reportType, filters } = await req.json();

    if (!reportType) {
      return new Response(JSON.stringify({ error: 'Report type is required.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    let query;
    let selectString = '*'; // Default select all columns

    switch (reportType) {
      case 'incidents':
        selectString = `
          *,
          profiles (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('incidents').select(selectString);
        break;
      case 'timesheets':
        selectString = `
          *,
          profiles (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('timesheets').select(selectString);
        break;
      case 'shifts':
        selectString = `
          *,
          profiles (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('shifts').select(selectString);
        break;
      case 'client_inquiries':
        selectString = `
          *,
          profiles (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('client_inquiries').select(selectString);
        break;
      case 'tasks':
        selectString = `
          *,
          profiles!tasks_user_id_fkey (
            first_name,
            last_name
          ),
          creator_profile:profiles!tasks_created_by_fkey (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('tasks').select(selectString);
        break;
      case 'panic_alerts':
        selectString = `
          *,
          profiles (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('panic_alerts').select(selectString);
        break;
      case 'salary_payments':
        selectString = `
          *,
          profiles (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('salary_payments').select(selectString);
        break;
      case 'invoices': // Added invoices report type
        selectString = `
          *,
          services (
            name
          ),
          profiles (
            first_name,
            last_name
          )
        `;
        query = supabaseClient.from('invoices').select(selectString);
        break;
      default:
        return new Response(JSON.stringify({ error: 'Invalid report type.' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        });
    }

    // Apply filters dynamically
    if (filters) {
      if (filters.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }
      if (filters.userId && filters.userId !== 'all') {
        // Handle different user_id column names for different tables
        if (reportType === 'client_inquiries') {
          query = query.eq('client_id', filters.userId);
        } else if (reportType === 'tasks') {
          query = query.eq('user_id', filters.userId); // Assigned guard
        } else if (reportType === 'salary_payments') {
          query = query.eq('user_id', filters.userId); // Guard receiving payment
        } else if (reportType === 'invoices') { // For invoices, filter by client_id
          query = query.eq('client_id', filters.userId);
        } else {
          query = query.eq('user_id', filters.userId);
        }
      }
      if (filters.startDate) {
        query = query.gte('created_at', filters.startDate);
      }
      if (filters.endDate) {
        query = query.lte('created_at', filters.endDate);
      }
      if (filters.priority && filters.priority !== 'all' && reportType === 'tasks') {
        query = query.eq('priority', filters.priority);
      }
      if (filters.serviceId && filters.serviceId !== 'all' && reportType === 'invoices') {
        query = query.eq('service_id', filters.serviceId);
      }
    }

    // Default ordering
    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error(`Error fetching ${reportType} data:`, error.message);
      return new Response(JSON.stringify({ error: error.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in generate-report function:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});