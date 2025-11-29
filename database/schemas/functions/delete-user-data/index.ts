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
    const { userId } = await req.json();

    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID is required.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    // Create a Supabase client with the service role key for secure backend operations
    // This client bypasses Row Level Security (RLS) and can delete auth.users records.
    const supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Delete user's avatar from storage if exists
    const { data: profileData, error: profileError } = await supabaseAdminClient
      .from('profiles')
      .select('avatar_url')
      .eq('id', userId)
      .single();

    if (profileError && profileError.code !== 'PGRST116') { // PGRST116 means no rows found
      console.error('Error fetching profile for avatar deletion:', profileError.message);
      // Continue with user deletion even if avatar fetch fails
    } else if (profileData?.avatar_url) {
      const pathSegments = profileData.avatar_url.split("avatars/");
      if (pathSegments.length > 1) {
        const filePathInStorage = pathSegments[1];
        const { error: storageError } = await supabaseAdminClient.storage
          .from("avatars")
          .remove([filePathInStorage]);
        if (storageError) {
          console.error('Error deleting avatar from storage:', storageError.message);
          // Log the error but continue with database deletion
        } else {
          console.log(`Avatar for user ${userId} deleted from storage.`);
        }
      }
    }

    // 2. Delete records from tables that directly reference auth.users or profiles
    // Note: If you have RLS policies that prevent deletion by service_role_key,
    // or if foreign key constraints are not set to CASCADE DELETE,
    // these operations might fail. Ensure your database schema is set up for cascading deletes
    // or handle each table explicitly if needed.

    // Tables with direct user_id reference:
    const tablesToDeleteFrom = [
      'guard_bank_details',
      'incidents',
      'shifts',
      'timesheets',
      'panic_alerts',
      'support_chats', // support_messages should cascade from support_chats
      'client_inquiries', // client_inquiry_comments should cascade from client_inquiries
      'incident_comments',
      'timesheet_comments',
      'salary_payments',
      'invoices', // payments should cascade from invoices
      'subscriptions', // subscription_invoices should cascade from subscriptions
      'tasks',
    ];

    for (const tableName of tablesToDeleteFrom) {
      let columnToMatch = 'user_id';
      if (tableName === 'client_inquiries' || tableName === 'invoices') {
        columnToMatch = 'client_id';
      } else if (tableName === 'tasks') {
        // Tasks can have user_id (assigned to) and created_by (field officer)
        // We should delete tasks where the user is either the assignee or the creator.
        // For simplicity, we'll delete tasks where the user is the assignee.
        // A more robust solution might involve reassigning tasks if the creator is deleted.
        columnToMatch = 'user_id';
      }

      const { error: deleteError } = await supabaseAdminClient
        .from(tableName)
        .delete()
        .eq(columnToMatch, userId);

      if (deleteError) {
        console.error(`Error deleting from ${tableName} for user ${userId}:`, deleteError.message);
        // Continue to try deleting from other tables
      } else {
        console.log(`Records from ${tableName} for user ${userId} deleted.`);
      }
    }

    // 3. Delete the user from auth.users
    // This should also cascade delete the entry in the 'profiles' table if configured.
    const { error: deleteUserError } = await supabaseAdminClient.auth.admin.deleteUser(userId);

    if (deleteUserError) {
      console.error('Error deleting user from auth.users:', deleteUserError.message);
      return new Response(JSON.stringify({ error: `Failed to delete user account: ${deleteUserError.message}` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    } else {
      console.log(`User ${userId} deleted from auth.users.`);
    }

    // 4. Invalidate the user's session (optional, as deleting the user should invalidate it)
    // This is more for client-side cleanup if the user is still logged in.
    // The client-side AuthContext will handle redirection after the session changes.
    await supabaseAdminClient.auth.admin.signOut(userId);

    return new Response(JSON.stringify({ message: 'User and all associated data deleted successfully.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in delete-user-data function:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});