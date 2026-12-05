-- Adds the Gobik technical tees and tri suits to the apparel store (socks_store).
-- Run once in the Supabase SQL editor. Safe to re-run: existing names are skipped.
--
-- Images live in the public "images" bucket under shop/.
-- product_id 513 and 514 (the tri suits) get the bib-length selector, like the
-- bibs (53) and the Aerosuite (54), in
-- src/components/socks-product-card.tsx (BIBS_LENGTH_PRODUCT_IDS).
-- variant_id 556-559 were free in socks_store, endurance_store and vittoria_store.

insert into socks_store (
  name,
  product_item_info,
  price,
  currency,
  available_bool,
  product_id,
  variant_id,
  gender,
  sizes,
  img_reference
)
select p.*
from (
  values
    ('Technical Tee Prism Kids', 'Technical Tee Prism Kids', 28.00, 'EUR', true, 511, 556,
      array['unisex'],
      array['4', '6', '8', '10', '12', '14'],
      'https://osefawvokdseqiosdivb.supabase.co/storage/v1/object/public/images/shop/technical-tee.png'),
    ('Technical Tee Flash', 'Technical Tee Flash', 40.00, 'EUR', true, 512, 557,
      array['male', 'female'],
      array['2XS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
      'https://osefawvokdseqiosdivb.supabase.co/storage/v1/object/public/images/shop/technical-tee.png'),
    ('Tri Suit Caymen', 'Tri Suit Caymen', 230.00, 'EUR', true, 513, 558,
      array['male', 'female'],
      array['2XS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
      'https://osefawvokdseqiosdivb.supabase.co/storage/v1/object/public/images/shop/tri-suit-caymen.png'),
    ('Tri Suit Alligator', 'Tri Suit Alligator', 135.00, 'EUR', true, 514, 559,
      array['male', 'female'],
      array['2XS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
      'https://osefawvokdseqiosdivb.supabase.co/storage/v1/object/public/images/shop/tri-suit-alligator.png')
) as p (name, product_item_info, price, currency, available_bool, product_id, variant_id, gender, sizes, img_reference)
where not exists (select 1 from socks_store s where s.name = p.name);

-- Check the result
select name, price, product_id, variant_id, gender, sizes, available_bool
from socks_store
where product_id between 511 and 514
order by product_id;
