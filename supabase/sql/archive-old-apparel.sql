-- Hides retired products from the apparel store without deleting them.
-- Archived rows stay in socks_store so their past orders still match a
-- variant_id and keep showing on the Apparel Store page (order list, revenue).
-- The shop and the admin product list filter on archived = false.
-- Safe to re-run.

alter table socks_store
  add column if not exists archived boolean not null default false;

update socks_store
set archived = true
where name in ('NRC Pullover', 'NRC T-Shirt', 'Ankle Socks White');

-- Check the result
select name, variant_id, available_bool, archived
from socks_store
order by archived desc, name;
