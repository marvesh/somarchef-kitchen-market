ALTER TABLE public.orders ADD COLUMN receipt_path text, ADD COLUMN payment_method text NOT NULL DEFAULT '', ADD COLUMN payment_reference text NOT NULL DEFAULT '', ADD COLUMN delivery_city text NOT NULL DEFAULT '', ADD COLUMN delivery_state text NOT NULL DEFAULT '';
CREATE OR REPLACE FUNCTION public.require_order_receipt() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.receipt_path IS NULL OR length(trim(NEW.receipt_path)) = 0 THEN RAISE EXCEPTION 'Attach a payment receipt before submitting your order.'; END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER require_receipt_before_order_insert BEFORE INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.require_order_receipt();
CREATE POLICY "Admin reads order receipts" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'order-receipts' AND public.has_role(auth.uid(), 'admin'));