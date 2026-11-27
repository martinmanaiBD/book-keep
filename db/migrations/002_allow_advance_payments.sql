alter table public.payments
  drop constraint if exists payments_payment_month_check;

alter table public.payments
  add constraint payments_payment_month_check check (
    payment_month >= date '2026-05-01'
    and payment_month = date_trunc('month', payment_month)::date
  );
