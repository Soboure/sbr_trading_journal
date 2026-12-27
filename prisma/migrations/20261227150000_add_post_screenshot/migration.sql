-- Photo APRÈS le trade (le résultat). IF NOT EXISTS : sans danger si la colonne a déjà
-- été ajoutée à la main dans l'éditeur SQL de Supabase.
ALTER TABLE "Trade" ADD COLUMN IF NOT EXISTS "postScreenshotUrl" TEXT;
