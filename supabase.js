import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://ialvgfvprjvlisgondwj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlhbHZnZnZwcmp2bGlzZ29uZHdqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwMzc5NTcsImV4cCI6MjA4ODYxMzk1N30._wNBNQg4S0weAPYMgTGrMYSWs8Dz4UM-7midX1ddhDQ'
);