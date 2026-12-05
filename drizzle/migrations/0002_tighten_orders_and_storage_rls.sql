-- Orders and order_items are created exclusively via the validated server function
DROP POLICY IF EXISTS "Anyone can submit order requests" ON public.orders;
REVOKE INSERT ON public.orders FROM anon, authenticated;

DROP POLICY IF EXISTS "Anyone can add order items" ON public.order_items;
REVOKE INSERT ON public.order_items FROM anon, authenticated;

-- Product images live in a private bucket and are served via short-lived signed URLs from the server
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
