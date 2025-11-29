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
    const { email, firstName, lastName, role, organizationId } = await req.json();

    if (!email || !firstName || !lastName || !role || !organizationId) {
      return new Response(JSON.stringify({ error: 'Missing required user details or organization ID.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    // Create a Supabase client with the service role key for secure backend operations
    const supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Create the user in auth.users
    // We use a dummy password here, as the user will set their own via a reset email.
    const { data: newUser, error: signUpError } = await supabaseAdminClient.auth.admin.createUser({
      email: email,
      password: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15), // Generate a random password
      email_confirm: true, // Automatically confirm email
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        role: role,
        organization_id: organizationId, // Pass organization_id to raw_user_meta_data
      },
    });

    if (signUpError) {
      console.error('Error creating user:', signUpError.message);
      return new Response(JSON.stringify({ error: signUpError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    // Send a password reset email to the newly created user
    const { error: resetError } = await supabaseAdminClient.auth.admin.generateLink({
      type: 'password_reset',
      email: email,
      options: {
        redirectTo: `${Deno.env.get('SITE_URL')}/login?reset=true`, // Redirect to login page after reset
      },
    });

    if (resetError) {
      console.error('Error sending password reset email:', resetError.message);
      // Even if email fails, user is created. Consider logging this for admin follow-up.
      return new Response(JSON.stringify({ message: 'User created, but failed to send password reset email.', user: newUser.user }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    return new Response(JSON.stringify({ message: 'User invited successfully. Password reset email sent.', user: newUser.user }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in invite-user function:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});