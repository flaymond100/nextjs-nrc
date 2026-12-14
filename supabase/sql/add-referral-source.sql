-- "How did you hear about us?" on the sign-up form.
-- The register form sends referralSource (and referralSourceOther when
-- "Other" is picked) as auth user metadata; handle_new_rider copies them
-- into private.riders when the account is created.
-- Safe to re-run.

alter table private.riders
  add column if not exists referral_source text,
  add column if not exists referral_source_other text;

create or replace function public.handle_new_rider()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'private'
as $function$
begin
  insert into private.riders (
    uuid,
    email,
    "firstName",
    "lastName",
    ftp,
    weight,
    instagram,
    strava,
    bio,
    "updateAt",
    "avatarUrl",
    is_admin,
    "isEmailConfirmed",
    "isPaid",
    referral_source,
    referral_source_other
  )
  values (
    new.id,
    new.email,
    (new.raw_user_meta_data->>'firstName')::text,
    (new.raw_user_meta_data->>'lastName')::text,
    null,
    null,
    null,
    null,
    null,
    now(),
    null,
    false,
    (new.email_confirmed_at is not null),
    false,
    nullif(btrim(new.raw_user_meta_data->>'referralSource'), ''),
    nullif(btrim(new.raw_user_meta_data->>'referralSourceOther'), '')
  );

  return new;
end;
$function$;
