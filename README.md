# Fast Frosty Supplies

Online grocery ordering site for Fast Frosty Supplies, Eldoret. Customers browse products, fill a cart, enter their delivery details, and the finished order opens in WhatsApp addressed to the shop.

It is a single file: `index.html`. No build step and no backend.

## Settings

Open `index.html` and search for `SETTINGS`:

- `WHATSAPP_NUMBER`: the number orders are sent to (country code, digits only).
- `DELIVERY_FEE`: a flat fee in Ksh, or `null` while the fee depends on location.
- `OPEN_HOUR` / `CLOSE_HOUR`: opening hours used for the "Open now" status.

## Products

Search for `PRODUCTS` in `index.html`. Each product has a name, category, price, optional `discountPrice`, `stock` (0 shows "Out of stock"), and more.

## Hosting

Turn on GitHub Pages (Settings, Pages, Deploy from a branch, `main`, `/ (root)`) to publish it for free.
