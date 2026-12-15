REVOKE ALL ON public.enquiries FROM anon;
REVOKE INSERT, TRUNCATE, REFERENCES, TRIGGER ON public.enquiries FROM authenticated;