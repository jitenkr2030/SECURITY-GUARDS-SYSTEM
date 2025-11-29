import { PostgrestError } from '@supabase/supabase-js';
import { toast } from 'sonner';

export const handleSupabaseError = (error: PostgrestError | null, defaultMessage: string = "An unexpected error occurred.") => {
  if (error) {
    console.error("Supabase Error:", error);
    let userMessage = defaultMessage;

    if (error.code) {
      switch (error.code) {
        case '22P02': // invalid text representation
          userMessage = "Invalid input provided. Please check your data.";
          break;
        case '23502': // not-null violation
          userMessage = "Missing required information. Please fill in all necessary fields.";
          break;
        case '23503': // foreign key violation
          userMessage = "Related data not found or cannot be deleted due to existing dependencies.";
          break;
        case '23505': // unique violation
          userMessage = "This entry already exists. Please provide a unique value.";
          break;
        case 'PGRST116': // No rows found (often not an error for user, but for internal logic)
          userMessage = "No data found for your request.";
          break;
        case '42501': // insufficient privilege
          userMessage = "You do not have permission to perform this action.";
          break;
        default:
          userMessage = `Error: ${error.message}`;
          break;
      }
    } else if (error.message) {
      userMessage = `Error: ${error.message}`;
    }
    toast.error(userMessage);
  } else {
    toast.error(defaultMessage);
  }
};