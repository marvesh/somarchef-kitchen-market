CREATE OR REPLACE FUNCTION public.grant_owner_role_on_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF lower(COALESCE(NEW.email, '')) = 'wobokalagbor@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
  INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT (user_id, role) DO NOTHING;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER grant_designated_admin_on_confirmation AFTER UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.grant_owner_role_on_signup();
DELETE FROM public.user_roles WHERE role = 'admin' AND user_id IN (SELECT id FROM auth.users WHERE lower(email) = 'somarchefproduct@gmail.com');
INSERT INTO public.user_roles(user_id, role) SELECT id, 'admin'::public.app_role FROM auth.users WHERE lower(email) = 'wobokalagbor@gmail.com' AND email_confirmed_at IS NOT NULL ON CONFLICT (user_id, role) DO NOTHING;