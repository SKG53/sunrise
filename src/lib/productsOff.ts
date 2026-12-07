// PRODUCTS OFF (founder, Dec 7 2026): "We need to deactivate the products page
// and all PDPs temporarily. Remove the PRODUCTS link in the header. Break any
// links to the products page. The PDPs should not be accessible either. So the
// website will still be up, just no products viewable or accessible."
// Founder's calls (Dec 7): home keeps its can cards and tier cards with no
// links and no buttons; the cart and the buying pages (Build Your Box, free
// can) go dark too; old product links land on the home page.
//
// true = off. Every place it touches checks this one flag:
//   /products and /products/<slug>  → 302 to home (query string kept)
//   /box/<deal>, /freecan, /tryfreecan, /webfreecan → 302 to home (lib/sale.ts)
//   header: no Products link, no cart button (SiteHeader.tsx)
//   footer: no Shop column (SiteFooter.tsx)
//   top bar: free-shipping line is plain text (AnnouncementBar.tsx)
//   home: can + tier cards are not links, no Buy Now / Explore / See the Full
//     Lineup, no free-can section (routes/index.tsx)
//   About, Find, Contact, Wholesale, review page: no "shop" buttons
//   /hbe and /event-signup: product cards are not links
//   sitemap: no product, box or free-can URLs
// false brings all of it back exactly as it was.
export const PRODUCTS_OFF = true;

/** Where a products / buying URL goes while PRODUCTS_OFF: home, keeping the
 *  query string (UTMs, ?code=) so ad and email tracking still lands. */
export const productsOffHref = (searchStr = "") => `/${searchStr}`;
